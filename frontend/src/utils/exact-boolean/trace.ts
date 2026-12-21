/**
 * Flatten source segments to polygon rings while recording, for every emitted vertex, which
 * segment it lies on and at what parameter — the "back data" (livarot's `ConvertWithBackData`)
 * that lets a clipped polygon be turned back into the exact curves it came from.
 *
 * Forced cuts put a vertex at a known parameter with a known position. The pre-cut uses them
 * for exact curve–curve intersections: both curves get a vertex at the *same* coordinates, so
 * the polygon clipper finds the crossing at an existing vertex instead of inventing a point.
 */

import { at, type Pt, type Seg } from './cubic';

export type Ring = [number, number][];

/** Max distance of the polyline from the true curve. Only topology depends on it now. */
export const FLATTEN_TOLERANCE = 0.25;
const FLATTEN_MAX_DEPTH = 16;

export interface BackRef { seg: number; t: number }
export interface Chord { ax: number; ay: number; bx: number; by: number; seg: number; ta: number; tb: number }

/** Vertex lookup within a small absolute tolerance (covers the clipper's rounding and snap retry). */
export class VertexIndex {
    private cells = new Map<string, { x: number; y: number; ref: BackRef }[]>();
    readonly tol: number;
    constructor(tol = 1e-5) { this.tol = tol; }
    private key(ix: number, iy: number) { return ix + ',' + iy; }
    add(p: Pt, ref: BackRef) {
        const k = this.key(Math.floor(p.x / this.tol), Math.floor(p.y / this.tol));
        const list = this.cells.get(k);
        const e = { x: p.x, y: p.y, ref };
        if (list) list.push(e); else this.cells.set(k, [e]);
    }
    /** All refs at the nearest recorded point within the tolerance (several where segments meet). */
    find(x: number, y: number): { refs: BackRef[]; p: Pt } | null {
        const ix = Math.floor(x / this.tol), iy = Math.floor(y / this.tol);
        let best = Infinity;
        const hits: { d: number; x: number; y: number; ref: BackRef }[] = [];
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
            const list = this.cells.get(this.key(ix + dx, iy + dy));
            if (!list) continue;
            for (const e of list) {
                const d = Math.hypot(e.x - x, e.y - y);
                if (d <= this.tol) { hits.push({ d, ...e }); best = Math.min(best, d); }
            }
        }
        if (!hits.length) return null;
        // Everything within a hair of the nearest: one location, possibly many segments.
        const near = hits.filter(h => h.d <= best + 1e-9);
        const refs: BackRef[] = [];
        for (const h of near) if (!refs.some(r => r.seg === h.ref.seg && Math.abs(r.t - h.ref.t) < 1e-12)) refs.push(h.ref);
        return { refs, p: { x: near[0].x, y: near[0].y } };
    }
}

export interface Trace {
    segs: Seg[];
    index: VertexIndex;
    chords: Chord[];
}

/** A forced vertex on a segment. */
export interface Cut { t: number; p: Pt }

/**
 * Flatten contours (lists of segment indices into `segs`) to closed rings, recording back data
 * into `trace`. `cuts` holds the forced vertices per segment index.
 */
export function flattenContours(contours: number[][], trace: Trace, cuts: Map<number, Cut[]>, tol = FLATTEN_TOLERANCE): Ring[] {
    const rings: Ring[] = [];
    for (const contour of contours) {
        const ring: Ring = [];
        for (const si of contour) {
            const s = trace.segs[si];
            const stops: Cut[] = [{ t: 0, p: s.p0 }, ...(cuts.get(si) || []).filter(c => c.t > 0 && c.t < 1).sort((a, b) => a.t - b.t), { t: 1, p: s.p3 }];
            trace.index.add(s.p0, { seg: si, t: 0 });
            trace.index.add(s.p3, { seg: si, t: 1 });
            ring.push([s.p0.x, s.p0.y]);
            let prev = { t: 0, p: s.p0 };
            for (let k = 1; k < stops.length; k++) {
                const stop = stops[k];
                if (stop.t - prev.t < 1e-12) continue;
                const pts: { t: number; p: Pt }[] = [];
                // On an enormous segment a fixed tolerance means thousands of points for nothing:
                // the polygon only decides topology now, so scale it with the segment's size.
                if (!s.line) flattenRange(s, prev.t, stop.t, pts, 0, Math.max(tol, segExtent(s) * 5e-5));
                for (const q of pts) { ring.push([q.p.x, q.p.y]); trace.index.add(q.p, { seg: si, t: q.t }); }
                if (stop.t < 1) { ring.push([stop.p.x, stop.p.y]); trace.index.add(stop.p, { seg: si, t: stop.t }); }
                // Chords, for placing points the clipper creates on an edge.
                const chain = [prev, ...pts, stop];
                for (let j = 0; j + 1 < chain.length; j++) {
                    const a = chain[j], b = chain[j + 1];
                    trace.chords.push({ ax: a.p.x, ay: a.p.y, bx: b.p.x, by: b.p.y, seg: si, ta: a.t, tb: b.t });
                }
                prev = stop;
            }
        }
        // Drop exact consecutive duplicates (zero-length edges trip the clipper), then close.
        const clean: Ring = [];
        for (const p of ring) {
            const l = clean[clean.length - 1];
            if (!l || l[0] !== p[0] || l[1] !== p[1]) clean.push(p);
        }
        while (clean.length > 1 && clean[0][0] === clean[clean.length - 1][0] && clean[0][1] === clean[clean.length - 1][1]) clean.pop();
        if (clean.length >= 3) { clean.push([clean[0][0], clean[0][1]]); rings.push(clean); }
    }
    return rings;
}

function segExtent(s: Seg): number {
    const xs = [s.p0.x, s.p1.x, s.p2.x, s.p3.x], ys = [s.p0.y, s.p1.y, s.p2.y, s.p3.y];
    return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
}

/** Interior points of `s` on (ta, tb), within `tol` of the curve (the end point is not emitted). */
function flattenRange(s: Seg, ta: number, tb: number, out: { t: number; p: Pt }[], depth: number, tol: number) {
    const a = at(s, ta), b = at(s, tb);
    if (depth < FLATTEN_MAX_DEPTH) {
        // Flatness: the curve at quarter points against the chord, plus the controls' spread.
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
        let worst = 0;
        for (const f of [0.25, 0.5, 0.75]) {
            const q = at(s, ta + (tb - ta) * f);
            const d = len < 1e-12 ? Math.hypot(q.x - a.x, q.y - a.y) : Math.abs((q.x - a.x) * dy - (q.y - a.y) * dx) / len;
            worst = Math.max(worst, d);
        }
        // Always split a curve once: three samples on the chord do not prove an S-bend is flat.
        if (worst > tol || depth < 1) {
            const tm = (ta + tb) / 2;
            flattenRange(s, ta, tm, out, depth + 1, tol);
            out.push({ t: tm, p: at(s, tm) });
            flattenRange(s, tm, tb, out, depth + 1, tol);
        }
    }
}
