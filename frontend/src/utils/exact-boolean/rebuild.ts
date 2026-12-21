/**
 * Turn a clipped polygon back into the exact curves it came from (livarot's `ConvertToForme`,
 * VectorCraft's `exact_merge`).
 *
 * Each result vertex is looked up in the back data: a vertex the flattener emitted (curve
 * points, segment joins, pre-cut intersections) maps to `(segment, t)` directly; a point the
 * clipper made itself is placed on the chords it lies on and refined onto the true curve(s).
 * Consecutive edges on one segment with continuous t become a single sub-curve of it, so a
 * result edge that lies on an input curve *is* that curve. A run with no source (a cutter that
 * was only ever a polygon, or a lookup that failed) is fitted within the flattening tolerance —
 * never worse than the polygon it replaces.
 */

import type { PathAnchor, PathSubpath } from '../../types';
import { at, dist, nearestT, subCubic, type Pt } from './cubic';
import { refine } from './intersect';
import { FLATTEN_TOLERANCE, type BackRef, type Ring, type Trace } from './trace';
import { fitCubics } from '../path-simplify';

type Poly = Ring[];
type Piece = { q: [Pt, Pt, Pt, Pt]; line: boolean };

export interface RebuildStats { edges: number; exact: number; fitted: number }

/** Place a point the flattener did not emit, from the chords it lies on. */
function placeLoose(trace: Trace, x: number, y: number): { refs: BackRef[]; p: Pt } | null {
    const tol = 1e-6 * (1 + Math.abs(x) + Math.abs(y));
    const found: BackRef[] = [];
    for (const c of trace.chords) {
        if (x < Math.min(c.ax, c.bx) - tol || x > Math.max(c.ax, c.bx) + tol || y < Math.min(c.ay, c.by) - tol || y > Math.max(c.ay, c.by) + tol) continue;
        const dx = c.bx - c.ax, dy = c.by - c.ay, L2 = dx * dx + dy * dy;
        if (L2 === 0) continue;
        const u = Math.max(0, Math.min(1, ((x - c.ax) * dx + (y - c.ay) * dy) / L2));
        if (Math.hypot(c.ax + u * dx - x, c.ay + u * dy - y) > tol) continue;
        if (!found.some(f => f.seg === c.seg)) found.push({ seg: c.seg, t: c.ta + (c.tb - c.ta) * u });
    }
    if (!found.length) return null;
    // Two curves: the exact crossing near here.
    for (let i = 0; i < found.length; i++) for (let j = i + 1; j < found.length; j++) {
        const A = trace.segs[found[i].seg], B = trace.segs[found[j].seg];
        const r = refine(A, B, found[i].t, found[j].t);
        if (r && dist(at(A, r[0]), { x, y }) < 2 * FLATTEN_TOLERANCE) {
            return { refs: [{ seg: found[i].seg, t: r[0] }, { seg: found[j].seg, t: r[1] }], p: at(A, r[0]) };
        }
    }
    // One curve: the nearest point on it.
    const f = found[0], s = trace.segs[f.seg];
    const t = nearestT(s, { x, y }, f.t);
    return { refs: found.map(g => g.seg === f.seg ? { seg: f.seg, t } : { seg: g.seg, t: nearestT(trace.segs[g.seg], { x, y }, g.t) }), p: at(s, t) };
}

/** Distance from p to the segment a–b. */
function distToChord(p: Pt, a: Pt, b: Pt): number {
    const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy;
    const u = L2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2));
    return Math.hypot(a.x + u * dx - p.x, a.y + u * dy - p.y);
}

/** One closed result ring → pieces (exact sub-curves, lines, or fitted runs). */
function rebuildRing(ring: Ring, trace: Trace, stats: RebuildStats): Piece[] | null {
    const pts = ring.slice();
    if (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
    const n = pts.length;
    if (n < 3) return null;

    const verts = pts.map(([x, y]) => trace.index.find(x, y) ?? placeLoose(trace, x, y));
    const pos: Pt[] = pts.map(([x, y], i) => verts[i]?.p ?? { x, y });

    // Each edge's source: the segment both ends lie on whose curve runs along this edge.
    type E = { seg: number; t0: number; t1: number } | null;
    const edges: E[] = [];
    // Edges on a stand-in outline (`Seg.fit`): fitted, and loosely — the polygon is itself
    // only an approximation of the round thing it stands for.
    const onStandIn: boolean[] = [];
    for (let i = 0; i < n; i++) {
        const a = verts[i], b = verts[(i + 1) % n];
        let best: E = null, bestD = Infinity;
        onStandIn.push(!!a && !!b && a.refs.some(ra => trace.segs[ra.seg].fit && b.refs.some(rb => rb.seg === ra.seg)));
        if (a && b) {
            for (const ra of a.refs) for (const rb of b.refs) {
                if (ra.seg !== rb.seg || Math.abs(ra.t - rb.t) < 1e-12) continue;
                const s = trace.segs[ra.seg];
                if (s.fit) continue;
                // The curve between the two parameters must follow this edge (within the
                // flattening tolerance), or the pair is a coincidence — e.g. both ends of a
                // segment, which an edge across a hole would also match.
                const mid = at(s, (ra.t + rb.t) / 2);
                const d = distToChord(mid, pos[i], pos[(i + 1) % n]);
                const score = d + 1e-9 * Math.abs(rb.t - ra.t);
                if (d <= FLATTEN_TOLERANCE * 1.05 && score < bestD) { bestD = score; best = { seg: ra.seg, t0: ra.t, t1: rb.t }; }
            }
        }
        edges.push(best);
    }
    stats.edges += n;

    // Start at an edge boundary so no group wraps around the ring's seam.
    const cont = (e: E, f: E) => !!e && !!f && e.seg === f.seg && Math.abs(e.t1 - f.t0) < 1e-9 && Math.sign(e.t1 - e.t0) === Math.sign(f.t1 - f.t0);
    const unk = (e: E, f: E) => !e && !f;
    let start = 0;
    for (let i = 0; i < n; i++) {
        const prev = edges[(i - 1 + n) % n], cur = edges[i];
        if (!(cont(prev, cur) || unk(prev, cur))) { start = i; break; }
    }

    const pieces: Piece[] = [];
    let i = 0;
    while (i < n) {
        const k = (start + i) % n, e = edges[k];
        let j = i + 1;
        if (e) {
            let last = e;
            while (j < n && cont(last, edges[(start + j) % n])) { last = edges[(start + j) % n]!; j++; }
            const s = trace.segs[e.seg];
            const q = subCubic(s, e.t0, last.t1);
            // Pin the ends to the vertex positions, so neighbouring pieces meet exactly.
            q[0] = pos[k]; q[3] = pos[(start + j) % n];
            if (s.line) {
                q[1] = { x: q[0].x + (q[3].x - q[0].x) / 3, y: q[0].y + (q[3].y - q[0].y) / 3 };
                q[2] = { x: q[0].x + (2 * (q[3].x - q[0].x)) / 3, y: q[0].y + (2 * (q[3].y - q[0].y)) / 3 };
            }
            pieces.push({ q, line: s.line });
            stats.exact += j - i;
        } else {
            while (j < n && !edges[(start + j) % n]) j++;
            const run: Pt[] = [];
            for (let m = i; m <= j; m++) run.push(pos[(start + m) % n]);
            stats.fitted += j - i;
            if (run.length === 2) {
                const [a, b] = run;
                pieces.push({ q: [a, { x: a.x + (b.x - a.x) / 3, y: a.y + (b.y - a.y) / 3 }, { x: a.x + (2 * (b.x - a.x)) / 3, y: a.y + (2 * (b.y - a.y)) / 3 }, b], line: true });
            } else {
                let tol = FLATTEN_TOLERANCE;
                if (onStandIn[k]) {
                    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
                    for (const p of run) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
                    tol = Math.max(tol, 0.03 * Math.hypot(x1 - x0, y1 - y0));
                }
                for (const c of fitCubics(run, tol)) pieces.push({ q: c as any, line: false });
            }
        }
        i = j;
    }
    return pieces.length >= 2 || (pieces.length === 1 && !pieces[0].line) ? pieces : null;
}

/** The end points of a cubic plus its axis extrema: everything its bounding box can touch. */
export function cubicExtremes(q: [Pt, Pt, Pt, Pt]): Pt[] {
    const out: Pt[] = [q[0], q[3]];
    const seg = { p0: q[0], p1: q[1], p2: q[2], p3: q[3], line: false, op: 0, contour: 0 };
    for (const k of ['x', 'y'] as const) {
        // Derivative / 3 = a t² + b t + c.
        const a = -q[0][k] + 3 * q[1][k] - 3 * q[2][k] + q[3][k];
        const b = 2 * (q[0][k] - 2 * q[1][k] + q[2][k]);
        const c = q[1][k] - q[0][k];
        const ts: number[] = [];
        if (Math.abs(a) < 1e-12) { if (Math.abs(b) > 1e-12) ts.push(-c / b); }
        else {
            const disc = b * b - 4 * a * c;
            if (disc >= 0) { const r = Math.sqrt(disc); ts.push((-b + r) / (2 * a), (-b - r) / (2 * a)); }
        }
        for (const t of ts) if (t > 0 && t < 1) out.push(at(seg, t));
    }
    return out;
}

/** Pieces of a closed ring → anchors with relative handles; smooth where tangents line up. */
function piecesToAnchors(pieces: Piece[]): PathAnchor[] {
    const n = pieces.length;
    return pieces.map((pc, i) => {
        const prev = pieces[(i - 1 + n) % n];
        const p = pc.q[0];
        const outH = pc.line ? null : { x: pc.q[1].x - p.x, y: pc.q[1].y - p.y };
        const inH = prev.line ? null : { x: prev.q[2].x - p.x, y: prev.q[2].y - p.y };
        const a: PathAnchor = { x: p.x, y: p.y, kind: 'corner' };
        if (outH && Math.hypot(outH.x, outH.y) > 1e-12) { a.outX = outH.x; a.outY = outH.y; }
        if (inH && Math.hypot(inH.x, inH.y) > 1e-12) { a.inX = inH.x; a.inY = inH.y; }
        if (a.outX !== undefined && a.inX !== undefined) {
            const lo = Math.hypot(a.outX, a.outY!), li = Math.hypot(a.inX, a.inY!);
            const cross = (a.outX * a.inY! - a.outY! * a.inX) / (lo * li);
            const dot = (a.outX * a.inX + a.outY! * a.inY!) / (lo * li);
            if (Math.abs(cross) < 1e-3 && dot < 0) a.kind = 'smooth';
        }
        return a;
    });
}

/**
 * A clipped polygon (outer ring + holes) → exact subpaths relative to their bbox (handles
 * included), the same shape `polyToRefitSubpaths` returns. Null when nothing is left.
 */
export function rebuildPoly(poly: Poly, trace: Trace, stats: RebuildStats = { edges: 0, exact: 0, fitted: 0 }):
    { subpaths: PathSubpath[]; minX: number; minY: number; width: number; height: number } | null {
    const rings: PathAnchor[][] = [];
    for (const ring of poly) {
        const pieces = rebuildRing(ring, trace, stats);
        if (pieces) rings.push(piecesToAnchors(pieces));
    }
    if (!rings.length) return null;
    // The curves' true bounds (not the handle hull): the frame then matches what is drawn, and
    // stays within the flattening tolerance of the polygon's own bounds, which compound shapes
    // compare against to tell whether they were moved.
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const anchors of rings) for (let i = 0; i < anchors.length; i++) {
        const a = anchors[i], b = anchors[(i + 1) % anchors.length];
        const q: [Pt, Pt, Pt, Pt] = [a, { x: a.x + (a.outX ?? 0), y: a.y + (a.outY ?? 0) }, { x: b.x + (b.inX ?? 0), y: b.y + (b.inY ?? 0) }, b];
        for (const p of cubicExtremes(q)) {
            minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
            minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
        }
    }
    return {
        subpaths: rings.map(anchors => ({ anchors: anchors.map(a => ({ ...a, x: a.x - minX, y: a.y - minY })), closed: true })),
        minX, minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY),
    };
}
