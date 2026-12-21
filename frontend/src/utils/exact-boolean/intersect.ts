/**
 * Exact segment–segment intersections, for pre-cutting operands before they are flattened.
 *
 * Cubic pairs are found by recursive subdivision on control-hull bounding boxes down to nearly
 * flat pieces, then refined with Newton on A(s) = B(t). Coincident curves (infinitely many
 * "intersections") blow the candidate budget and report none — the polygon clipper merges
 * coincident edges itself, and their vertices already coincide.
 */

import { at, deriv, segBBox, splitAt, type Pt, type Seg } from './cubic';

export interface Hit { s: number; t: number; p: Pt }

type Q = [Pt, Pt, Pt, Pt];
const END = 1e-9;

function bbox(q: Q) {
    return {
        minX: Math.min(q[0].x, q[1].x, q[2].x, q[3].x), maxX: Math.max(q[0].x, q[1].x, q[2].x, q[3].x),
        minY: Math.min(q[0].y, q[1].y, q[2].y, q[3].y), maxY: Math.max(q[0].y, q[1].y, q[2].y, q[3].y),
    };
}

function flatness(q: Q): number {
    const dx = q[3].x - q[0].x, dy = q[3].y - q[0].y, len = Math.hypot(dx, dy);
    if (len < 1e-12) return Math.max(Math.hypot(q[1].x - q[0].x, q[1].y - q[0].y), Math.hypot(q[2].x - q[0].x, q[2].y - q[0].y));
    const d1 = Math.abs((q[1].x - q[0].x) * dy - (q[1].y - q[0].y) * dx) / len;
    const d2 = Math.abs((q[2].x - q[0].x) * dy - (q[2].y - q[0].y) * dx) / len;
    return Math.max(d1, d2);
}

/** Line–line parameters, or null when parallel. Unclamped. */
function lineParams(a0: Pt, a1: Pt, b0: Pt, b1: Pt): [number, number] | null {
    const rx = a1.x - a0.x, ry = a1.y - a0.y, sx = b1.x - b0.x, sy = b1.y - b0.y;
    const den = rx * sy - ry * sx;
    const scale = Math.hypot(rx, ry) * Math.hypot(sx, sy);
    if (Math.abs(den) <= 1e-12 * scale || scale === 0) return null;
    const qx = b0.x - a0.x, qy = b0.y - a0.y;
    return [(qx * sy - qy * sx) / den, (qx * ry - qy * rx) / den];
}

/** Roots in [0, 1] of the cubic with Bernstein coefficients d0..d3 (polished by Newton). */
export function bernsteinRoots(d0: number, d1: number, d2: number, d3: number): number[] {
    // Power basis: a t³ + b t² + c t + e.
    const a = -d0 + 3 * d1 - 3 * d2 + d3, b = 3 * d0 - 6 * d1 + 3 * d2, c = -3 * d0 + 3 * d1, e = d0;
    const scale = Math.max(Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(e));
    if (scale === 0) return [];
    let roots: number[];
    const eps = 1e-12 * scale;
    if (Math.abs(a) < eps) {
        if (Math.abs(b) < eps) roots = Math.abs(c) < eps ? [] : [-e / c];
        else {
            const disc = c * c - 4 * b * e;
            roots = disc < 0 ? [] : [(-c + Math.sqrt(disc)) / (2 * b), (-c - Math.sqrt(disc)) / (2 * b)];
        }
    } else {
        // Cardano on the depressed cubic.
        const B = b / a, C = c / a, E = e / a;
        const p = C - B * B / 3, q = 2 * B * B * B / 27 - B * C / 3 + E;
        const disc = q * q / 4 + p * p * p / 27;
        if (disc > 0) {
            const sq = Math.sqrt(disc);
            roots = [Math.cbrt(-q / 2 + sq) + Math.cbrt(-q / 2 - sq) - B / 3];
        } else if (disc === 0) {
            const u = Math.cbrt(-q / 2);
            roots = [2 * u - B / 3, -u - B / 3];
        } else {
            const r = Math.sqrt(-p * p * p / 27), phi = Math.acos(Math.max(-1, Math.min(1, -q / (2 * r))));
            const m = 2 * Math.cbrt(r);
            roots = [0, 1, 2].map(k => m * Math.cos((phi + 2 * Math.PI * k) / 3) - B / 3);
        }
    }
    const f = (t: number) => ((a * t + b) * t + c) * t + e, fp = (t: number) => (3 * a * t + 2 * b) * t + c;
    const out: number[] = [];
    for (let t of roots) {
        for (let i = 0; i < 4; i++) { const g = fp(t); if (Math.abs(g) < 1e-18) break; t -= f(t) / g; }
        if (t >= -1e-9 && t <= 1 + 1e-9 && !out.some(o => Math.abs(o - t) < 1e-9)) out.push(Math.max(0, Math.min(1, t)));
    }
    return out;
}

/** Newton on A(s) − B(t) = 0. Returns refined (s, t) or null if it does not converge. */
export function refine(A: Seg, B: Seg, s: number, t: number): [number, number] | null {
    for (let i = 0; i < 30; i++) {
        const pa = at(A, s), pb = at(B, t);
        const fx = pa.x - pb.x, fy = pa.y - pb.y;
        if (Math.hypot(fx, fy) < 1e-11 * (1 + Math.abs(pa.x) + Math.abs(pa.y))) return [s, t];
        const da = deriv(A, s), db = deriv(B, t);
        // J = [da, −db]; solve J·[ds, dt] = −f.
        const det = da.x * -db.y - da.y * -db.x;
        if (Math.abs(det) < 1e-18) return null;
        const ds = (-fx * -db.y - -fy * -db.x) / det;
        const dt = (da.x * -fy - da.y * -fx) / det;
        s = Math.max(-1e-6, Math.min(1 + 1e-6, s + ds));
        t = Math.max(-1e-6, Math.min(1 + 1e-6, t + dt));
    }
    const pa = at(A, s), pb = at(B, t);
    return Math.hypot(pa.x - pb.x, pa.y - pb.y) < 1e-7 * (1 + Math.abs(pa.x) + Math.abs(pa.y)) ? [s, t] : null;
}

const sameQ = (a: Seg, b: Seg) => {
    const eq = (p: Pt, q: Pt) => Math.abs(p.x - q.x) < 1e-9 && Math.abs(p.y - q.y) < 1e-9;
    return (eq(a.p0, b.p0) && eq(a.p1, b.p1) && eq(a.p2, b.p2) && eq(a.p3, b.p3))
        || (eq(a.p0, b.p3) && eq(a.p1, b.p2) && eq(a.p2, b.p1) && eq(a.p3, b.p0));
};

/** All crossings of A and B with s, t in [0, 1]. */
export function intersectSegs(A: Seg, B: Seg): Hit[] {
    if (sameQ(A, B)) return [];
    let raw: [number, number][] = [];
    if (A.line && B.line) {
        const r = lineParams(A.p0, A.p3, B.p0, B.p3);
        if (r) raw.push(r);
    } else if (A.line || B.line) {
        // Line × cubic: the cubic's signed distance from the line is a cubic in t — solve it.
        const [L, C] = A.line ? [A, B] : [B, A];
        const dx = L.p3.x - L.p0.x, dy = L.p3.y - L.p0.y, len2 = dx * dx + dy * dy;
        if (len2 === 0) return [];
        const d = [C.p0, C.p1, C.p2, C.p3].map(p => (p.x - L.p0.x) * dy - (p.y - L.p0.y) * dx);
        for (const t of bernsteinRoots(d[0], d[1], d[2], d[3])) {
            const p = at(C, t);
            const u = ((p.x - L.p0.x) * dx + (p.y - L.p0.y) * dy) / len2;
            raw.push(A.line ? [u, t] : [t, u]);
        }
    } else {
        // Subdivision, breadth-first, with a budget against coincident curves.
        let work: { a: Q; a0: number; a1: number; b: Q; b0: number; b1: number }[] =
            [{ a: [A.p0, A.p1, A.p2, A.p3], a0: 0, a1: 1, b: [B.p0, B.p1, B.p2, B.p3], b0: 0, b1: 1 }];
        const size = Math.max(1, ...[A.p0, A.p3, B.p0, B.p3].map(p => Math.abs(p.x) + Math.abs(p.y)));
        // Coarse on purpose: Newton does the refining. Only crossings closer together than
        // this could merge, and those are tangencies the clipper treats as one point anyway.
        const FLAT = 1e-2 * Math.max(1, size / 1000);
        for (let depth = 0; depth < 40 && work.length; depth++) {
            if (work.length > 256) return [];   // coincident / overlapping: leave it to the clipper
            const next: typeof work = [];
            for (const w of work) {
                const ba = bbox(w.a), bb = bbox(w.b);
                if (ba.maxX < bb.minX - FLAT || bb.maxX < ba.minX - FLAT || ba.maxY < bb.minY - FLAT || bb.maxY < ba.minY - FLAT) continue;
                const fa = flatness(w.a) <= FLAT, fb = flatness(w.b) <= FLAT;
                if (fa && fb) {
                    const r = lineParams(w.a[0], w.a[3], w.b[0], w.b[3]);
                    if (r && r[0] > -0.01 && r[0] < 1.01 && r[1] > -0.01 && r[1] < 1.01) {
                        raw.push([w.a0 + (w.a1 - w.a0) * r[0], w.b0 + (w.b1 - w.b0) * r[1]]);
                    }
                    continue;
                }
                const am = (w.a0 + w.a1) / 2, bm = (w.b0 + w.b1) / 2;
                const [aL, aR] = fa ? [w.a, w.a] : splitAt(w.a, 0.5);
                const [bL, bR] = fb ? [w.b, w.b] : splitAt(w.b, 0.5);
                const as = fa ? [{ q: w.a, r0: w.a0, r1: w.a1 }] : [{ q: aL, r0: w.a0, r1: am }, { q: aR, r0: am, r1: w.a1 }];
                const bs = fb ? [{ q: w.b, r0: w.b0, r1: w.b1 }] : [{ q: bL, r0: w.b0, r1: bm }, { q: bR, r0: bm, r1: w.b1 }];
                for (const x of as) for (const y of bs) next.push({ a: x.q, a0: x.r0, a1: x.r1, b: y.q, b0: y.r0, b1: y.r1 });
            }
            work = next;
        }
    }
    const hits: Hit[] = [];
    for (let [s, t] of raw) {
        if (!(A.line && B.line)) {
            const r = refine(A, B, s, t);
            if (!r) continue;
            [s, t] = r;
        }
        if (s < -END || s > 1 + END || t < -END || t > 1 + END) continue;
        s = s < END ? 0 : s > 1 - END ? 1 : s;
        t = t < END ? 0 : t > 1 - END ? 1 : t;
        if (hits.some(h => Math.abs(h.s - s) < 1e-7 && Math.abs(h.t - t) < 1e-7)) continue;
        // A crossing at an end keeps that end's exact coordinates, so both rings share it.
        const p = s === 0 ? A.p0 : s === 1 ? A.p3 : t === 0 ? B.p0 : t === 1 ? B.p3 : at(A, s);
        hits.push({ s, t, p });
    }
    return hits;
}

/**
 * Every crossing between segments of different contours (or operands), as forced cuts per
 * segment index. A sweep on x keeps it near-linear for shapes that barely overlap.
 */
export function precut(segs: Seg[]): Map<number, { t: number; p: Pt }[]> {
    const cuts = new Map<number, { t: number; p: Pt }[]>();
    const add = (i: number, t: number, p: Pt) => {
        if (t <= 0 || t >= 1) return;
        const list = cuts.get(i) || [];
        if (!list.some(c => Math.abs(c.t - t) < 1e-9)) list.push({ t, p });
        cuts.set(i, list);
    };
    const boxes = segs.map((s, i) => ({ i, ...segBBox(s) })).sort((a, b) => a.minX - b.minX);
    for (let x = 0; x < boxes.length; x++) {
        const A = boxes[x];
        for (let y = x + 1; y < boxes.length && boxes[y].minX <= A.maxX; y++) {
            const B = boxes[y];
            if (B.maxY < A.minY || A.maxY < B.minY) continue;
            const sa = segs[A.i], sb = segs[B.i];
            if (sa.op === sb.op && sa.contour === sb.contour) continue;
            for (const h of intersectSegs(sa, sb)) { add(A.i, h.s, h.p); add(B.i, h.t, h.p); }
        }
    }
    return cuts;
}
