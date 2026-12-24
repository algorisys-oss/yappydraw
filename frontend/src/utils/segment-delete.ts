/**
 * Segment Delete (TraceDraw's virtual segment delete): remove the stretch of a path between the
 * places where it crosses another outline or itself.
 *
 * A **stretch** (virtual segment) of a subpath runs between two neighbouring crossings, or a
 * crossing and an open end. A closed subpath nothing crosses is one stretch. Pure: the caller
 * passes the target's subpaths where they are DRAWN (world space) and the other outlines as
 * polylines; positions along a subpath are "global parameters" s = segment index + t, which
 * name the same place on the stored anchors (see `mapSubpaths` in path-cut.ts).
 */
import type { PathAnchor } from '../types';
import { cubicAt, segmentCount, splitSegmentAt, closestPointOnSubpaths, type CutSubpath } from './path-cut';

export interface Pt { x: number; y: number }
interface Sample { x: number; y: number; s: number }

/** Chords per segment when flattening (TraceDraw uses 48 for self crossings; 32 is ample here). */
export const STEPS = 32;

/** A subpath as a polyline, each point with its global parameter. */
export function flatten(sp: CutSubpath, steps = STEPS): Sample[] {
    const n = segmentCount(sp), m = sp.anchors.length, out: Sample[] = [];
    if (n === 0) return out;
    for (let i = 0; i < n; i++) {
        const a = sp.anchors[i], b = sp.anchors[(i + 1) % m];
        for (let k = 0; k < steps; k++) { const t = k / steps, p = cubicAt(a, b, t); out.push({ x: p.x, y: p.y, s: i + t }); }
    }
    const last = sp.closed ? sp.anchors[0] : sp.anchors[m - 1];
    out.push({ x: last.x, y: last.y, s: n });
    return out;
}

/** Where chords p1p2 and p3p4 cross: the fractions along each, or null. */
function chordCross(p1: Pt, p2: Pt, p3: Pt, p4: Pt): { u: number; v: number } | null {
    const d1x = p2.x - p1.x, d1y = p2.y - p1.y, d2x = p4.x - p3.x, d2y = p4.y - p3.y;
    const den = d1x * d2y - d1y * d2x;
    if (Math.abs(den) < 1e-12) return null;
    const u = ((p3.x - p1.x) * d2y - (p3.y - p1.y) * d2x) / den;
    const v = ((p3.x - p1.x) * d1y - (p3.y - p1.y) * d1x) / den;
    if (u < -1e-9 || u > 1 + 1e-9 || v < -1e-9 || v > 1 + 1e-9) return null;
    return { u: Math.min(1, Math.max(0, u)), v: Math.min(1, Math.max(0, v)) };
}

/** A polyline reached a hair past its ends, so a piece that ends ON an outline still cuts it. */
function reach(poly: Pt[], by: number): Pt[] {
    if (poly.length < 2) return poly;
    const ext = (p: Pt, q: Pt) => { const l = Math.hypot(p.x - q.x, p.y - q.y) || 1; return { x: p.x + ((p.x - q.x) / l) * by, y: p.y + ((p.y - q.y) / l) * by }; };
    const n = poly.length;
    return [ext(poly[0], poly[1]), ...poly.slice(1, -1), ext(poly[n - 1], poly[n - 2])];
}

const bounds = (pts: Pt[]) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of pts) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
    return { x0, y0, x1, y1 };
};

/**
 * The global parameters where subpath `self` (index `selfIndex` in `subs`) is crossed: by the
 * `cutters` (other objects' outlines, world polylines), by the object's other subpaths, and by
 * itself (any two chords that are not neighbours). Sorted, merged within `eps` (parameter),
 * the open ends left out (they bound a stretch anyway).
 */
export function crossingsOf(subs: CutSubpath[], selfIndex: number, cutters: Pt[][], reachBy = 0.01, steps = STEPS): number[] {
    const self = subs[selfIndex];
    const flat = flatten(self, steps);
    if (flat.length < 2) return [];
    const nSeg = segmentCount(self);
    const found: number[] = [];
    const sb = bounds(flat);
    const pad = reachBy * 2;
    const others: Pt[][] = [...cutters.map(c => reach(c, reachBy))];
    subs.forEach((sp, i) => {
        if (i === selfIndex) return;
        const f = flatten(sp, steps).map(p => ({ x: p.x, y: p.y }));
        others.push(sp.closed ? f : reach(f, reachBy));
    });
    for (const poly of others) {
        const b = bounds(poly);
        if (b.x1 < sb.x0 - pad || b.x0 > sb.x1 + pad || b.y1 < sb.y0 - pad || b.y0 > sb.y1 + pad) continue;
        for (let j = 0; j + 1 < poly.length; j++) {
            const p3 = poly[j], p4 = poly[j + 1];
            for (let i = 0; i + 1 < flat.length; i++) {
                const c = chordCross(flat[i], flat[i + 1], p3, p4);
                if (c) found.push(flat[i].s + c.u * (flat[i + 1].s - flat[i].s));
            }
        }
    }
    // Itself: chords that are not neighbours (a closed ring's first and last chord are).
    const nc = flat.length - 1;
    for (let i = 0; i < nc; i++) {
        for (let j = i + 2; j < nc; j++) {
            if (self.closed && i === 0 && j === nc - 1) continue;
            const c = chordCross(flat[i], flat[i + 1], flat[j], flat[j + 1]);
            if (!c) continue;
            found.push(flat[i].s + c.u * (flat[i + 1].s - flat[i].s));
            found.push(flat[j].s + c.v * (flat[j + 1].s - flat[j].s));
        }
    }
    // Refine each onto the curve (a chord's fraction is not the curve's parameter).
    const refined = found.map(s => refine(self, s, steps));
    refined.sort((a, b) => a - b);
    const eps = 1e-4;
    const out: number[] = [];
    for (const s of refined) {
        if (!self.closed && (s <= eps || s >= nSeg - eps)) continue;
        const v = self.closed ? ((s % nSeg) + nSeg) % nSeg : s;
        if (!out.some(o => Math.abs(o - v) < eps || (self.closed && Math.abs(Math.abs(o - v) - nSeg) < eps))) out.push(v);
    }
    return out.sort((a, b) => a - b);
}

/** The parameter of the point on the curve nearest the chord point at `s` (within its segment). */
function refine(sp: CutSubpath, s: number, steps: number): number {
    const n = segmentCount(sp);
    const seg = Math.min(n - 1, Math.floor(s));
    const m = sp.anchors.length;
    const a = sp.anchors[seg], b = sp.anchors[(seg + 1) % m];
    const t0 = s - seg;
    const chord = (() => {
        const k = Math.min(steps - 1, Math.floor(t0 * steps));
        const p = cubicAt(a, b, k / steps), q = cubicAt(a, b, (k + 1) / steps), f = t0 * steps - k;
        return { x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f };
    })();
    // Golden-section search for the nearest t in the chord's own step.
    let lo = Math.max(0, t0 - 1 / steps), hi = Math.min(1, t0 + 1 / steps);
    const d = (t: number) => { const p = cubicAt(a, b, t); return (p.x - chord.x) ** 2 + (p.y - chord.y) ** 2; };
    const g = (Math.sqrt(5) - 1) / 2;
    for (let k = 0; k < 30; k++) {
        const x1 = hi - g * (hi - lo), x2 = lo + g * (hi - lo);
        if (d(x1) < d(x2)) hi = x2; else lo = x1;
    }
    return seg + (lo + hi) / 2;
}

/** The stretches of a subpath as [from, to] parameters; a closed one's last runs past the end (to > n). */
export function stretches(sp: CutSubpath, crossings: number[]): [number, number][] {
    const n = segmentCount(sp);
    if (n === 0) return [];
    if (!sp.closed) {
        const b = [0, ...crossings, n];
        return b.slice(0, -1).map((v, i) => [v, b[i + 1]] as [number, number]);
    }
    if (crossings.length === 0) return [[0, n]];
    if (crossings.length === 1) return [[crossings[0], crossings[0] + n]];
    const out: [number, number][] = crossings.slice(0, -1).map((v, i) => [v, crossings[i + 1]] as [number, number]);
    out.push([crossings[crossings.length - 1], crossings[0] + n]);
    return out;
}

/** Which stretch holds parameter `s`. */
export function stretchAt(sp: CutSubpath, crossings: number[], s: number): number {
    const n = segmentCount(sp), list = stretches(sp, crossings);
    for (let i = 0; i < list.length; i++) {
        const [a, b] = list[i];
        if ((s >= a && s <= b) || (sp.closed && s + n >= a && s + n <= b)) return i;
    }
    return 0;
}

/**
 * The subpath without the stretches in `remove`: open pieces (a closed ring that loses a
 * stretch opens; what is left runs on over its start as one piece). All kept: the subpath as it
 * was. The ends a cut leaves lose their handle on the removed side.
 */
export function removeStretches(sp: CutSubpath, crossings: number[], remove: Set<number>): CutSubpath[] {
    const list = stretches(sp, crossings);
    if (remove.size === 0) return [sp];
    if (list.every((_, i) => remove.has(i))) return [];
    // Insert an anchor at every crossing; map each crossing to its anchor index.
    const { anchors, index } = insertAt(sp, crossings);
    const m = anchors.length;
    const at = (s: number) => {
        if (!sp.closed && s <= 1e-9) return 0;
        if (!sp.closed && s >= segmentCount(sp) - 1e-9) return m - 1;
        const k = crossings.findIndex(c => Math.abs(c - (s % segmentCount(sp))) < 1e-9 || Math.abs(c - s) < 1e-9);
        return index[k];
    };
    // Kept stretches as index runs; neighbouring kept stretches join up.
    const runs: [number, number][] = [];
    const order = list.map((_, i) => i);
    // On a closed ring, start right after a removed stretch so a kept run never splits at index 0.
    if (sp.closed) { const r = order.findIndex(i => remove.has(i)); order.push(...order.splice(0, r + 1)); }
    for (const i of order) {
        if (remove.has(i)) continue;
        const [a, b] = list[i];
        const ia = at(a), ib = at(b);
        const last = runs[runs.length - 1];
        if (last && last[1] === ia) last[1] = ib; else runs.push([ia, ib]);
    }
    return runs.map(([ia, ib]) => {
        const out: PathAnchor[] = [];
        for (let k = ia; ; k = (k + 1) % m) { out.push({ ...anchors[k] }); if (k === ib || out.length > m + 1) break; }
        const f = out[0], l = out[out.length - 1];
        delete f.inX; delete f.inY; delete l.outX; delete l.outY;
        return { anchors: out, closed: false };
    }).filter(p => p.anchors.length >= 2);
}

/** The subpath with an anchor at each parameter in `params` (sorted); the anchor index of each. */
function insertAt(sp: CutSubpath, params: number[]): { anchors: PathAnchor[]; index: number[] } {
    const n = segmentCount(sp), m = sp.anchors.length;
    const bySeg = new Map<number, { s: number; k: number }[]>();
    params.forEach((s, k) => { const seg = Math.min(n - 1, Math.floor(s)); (bySeg.get(seg) ?? bySeg.set(seg, []).get(seg)!).push({ s, k }); });
    const out: PathAnchor[] = [{ ...sp.anchors[0] }];
    const index: number[] = new Array(params.length).fill(0);
    for (let i = 0; i < n; i++) {
        const wrap = sp.closed && i === m - 1;
        let a = out[out.length - 1];
        const b = wrap ? out[0] : { ...sp.anchors[i + 1] };
        let done = 0;                                  // the part of this segment already split off
        for (const { s, k } of (bySeg.get(i) ?? []).sort((p, q) => p.s - q.s)) {
            const t = s - i;
            if (t <= 1e-6) { index[k] = out.length - 1; continue; }
            if (t >= 1 - 1e-6) { index[k] = wrap ? 0 : out.length; continue; }
            const local = (t - done) / (1 - done);
            const mid = splitSegmentAt(a, b, local);
            out.push(mid);
            index[k] = out.length - 1;
            a = mid; done = t;
        }
        if (!wrap) out.push(b);
    }
    return { anchors: out, index };
}

/** Nearest place on any subpath to `p` (world): subpath, parameter and distance. */
export function locate(subs: CutSubpath[], p: Pt): { sub: number; s: number; distance: number } | null {
    const hit = closestPointOnSubpaths(subs, p.x, p.y);
    return hit ? { sub: hit.sub, s: hit.seg + hit.t, distance: hit.distance } : null;
}

/** The points of a stretch (world), for the hover preview. */
export function stretchPolyline(sp: CutSubpath, from: number, to: number, steps = STEPS): Pt[] {
    const n = segmentCount(sp), m = sp.anchors.length, out: Pt[] = [];
    const total = Math.max(1, Math.ceil((to - from) * steps));
    for (let k = 0; k <= total; k++) {
        const s = from + ((to - from) * k) / total;
        const w = sp.closed ? s % n : s;
        const seg = Math.min(n - 1, Math.floor(w));
        out.push(cubicAt(sp.anchors[seg], sp.anchors[(seg + 1) % m], w - seg));
    }
    return out;
}

/** Whether any part of a polyline is inside `r` or crosses its edges. A flat `r` (a line) counts. */
export function polylineTouchesRect(poly: Pt[], r: { x0: number; y0: number; x1: number; y1: number }): boolean {
    const inside = (p: Pt) => p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1;
    if (poly.some(inside)) return true;
    const c = [{ x: r.x0, y: r.y0 }, { x: r.x1, y: r.y0 }, { x: r.x1, y: r.y1 }, { x: r.x0, y: r.y1 }];
    for (let i = 0; i + 1 < poly.length; i++) for (let k = 0; k < 4; k++) if (chordCross(poly[i], poly[i + 1], c[k], c[(k + 1) % 4])) return true;
    return false;
}

/** Whether two polylines cross anywhere. */
export function polylinesCross(a: Pt[], b: Pt[]): boolean {
    for (let i = 0; i + 1 < a.length; i++) for (let j = 0; j + 1 < b.length; j++) if (chordCross(a[i], a[i + 1], b[j], b[j + 1])) return true;
    return false;
}
