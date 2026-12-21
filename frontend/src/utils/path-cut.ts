/**
 * Cutting a path *where you clicked*.
 *
 * The Scissors tool used to split at the nearest existing **anchor**, which is why cuts
 * "didn't follow the path": click halfway along a curve and the cut jumps to whichever
 * anchor happened to be closest, often a long way off and always in a place you didn't
 * choose. A path drawn with four anchors could only be cut in four places.
 *
 * This finds the closest point on the actual outline — including the interior of Bézier
 * segments — and subdivides that segment there with de Casteljau, which is exact: the two
 * halves reproduce the original curve, so nothing about the shape moves when you cut it.
 * Everything here is pure so it can be tested without a store, a canvas, or a pointer.
 */

import type { PathAnchor } from '../types';

export interface CutSubpath {
    anchors: PathAnchor[];
    closed: boolean;
}

/** Where on a path a point lands: which subpath, which segment, and how far along it. */
export interface PathLocation {
    sub: number;
    seg: number;
    /** Parameter along the segment's cubic, 0..1. */
    t: number;
    /** Distance from the query point to the outline, in the same units as the input. */
    distance: number;
    /** The point on the outline itself. */
    x: number;
    y: number;
}

const clone = (a: PathAnchor): PathAnchor => ({ ...a });

/** The four control points of the cubic from `a` to `b` (a straight run is a degenerate cubic). */
function controlPoints(a: PathAnchor, b: PathAnchor) {
    return [
        { x: a.x, y: a.y },
        { x: a.x + (a.outX ?? 0), y: a.y + (a.outY ?? 0) },
        { x: b.x + (b.inX ?? 0), y: b.y + (b.inY ?? 0) },
        { x: b.x, y: b.y },
    ] as const;
}

/** Point on a cubic at parameter t. */
export function cubicAt(a: PathAnchor, b: PathAnchor, t: number): { x: number; y: number } {
    // A straight segment is parameterised linearly, as `splitSegmentAt` splits it. As a
    // degenerate cubic (handles on the anchors) t runs fast-slow-fast along the line, so a
    // location found here was cut somewhere else: up to a few percent of the segment away.
    if (a.outX === undefined && a.outY === undefined && b.inX === undefined && b.inY === undefined) {
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    const [p0, p1, p2, p3] = controlPoints(a, b);
    const mt = 1 - t;
    const w0 = mt * mt * mt, w1 = 3 * mt * mt * t, w2 = 3 * mt * t * t, w3 = t * t * t;
    return {
        x: w0 * p0.x + w1 * p1.x + w2 * p2.x + w3 * p3.x,
        y: w0 * p0.y + w1 * p1.y + w2 * p2.y + w3 * p3.y,
    };
}

/** How many segments a subpath has (a closed one has the extra wrap-around segment). */
export const segmentCount = (sp: CutSubpath): number =>
    sp.anchors.length < 2 ? 0 : (sp.closed ? sp.anchors.length : sp.anchors.length - 1);

/**
 * Closest point on a set of subpaths to (`px`, `py`), in the same (element-local) frame.
 *
 * Coarse sample then refine. The coarse pass alone — which is all the anchor-insertion code
 * did — quantises the answer to 1/24th of a segment, so on a long segment the cut can land
 * several pixels from where you clicked. The refinement is a few golden-section iterations
 * around the best sample, which costs nothing and takes the error to well under a pixel.
 */
export function closestPointOnSubpaths(
    subs: CutSubpath[], px: number, py: number, coarse = 24, refineIters = 24,
): PathLocation | null {
    let best: PathLocation | null = null;

    for (let s = 0; s < subs.length; s++) {
        const sp = subs[s];
        const n = sp.anchors.length;
        const segs = segmentCount(sp);
        for (let g = 0; g < segs; g++) {
            const a = sp.anchors[g], b = sp.anchors[(g + 1) % n];
            const distAt = (t: number) => {
                const p = cubicAt(a, b, t);
                return Math.hypot(p.x - px, p.y - py);
            };

            // Coarse scan for the basin containing the minimum.
            let bt = 0, bd = Infinity;
            for (let k = 0; k <= coarse; k++) {
                const t = k / coarse, d = distAt(t);
                if (d < bd) { bd = d; bt = t; }
            }

            // Golden-section search inside the neighbouring samples. The distance function
            // along a cubic can have several minima, but not inside one coarse cell, so
            // bracketing to the cell either side of the best sample is safe.
            let lo = Math.max(0, bt - 1 / coarse), hi = Math.min(1, bt + 1 / coarse);
            const phi = (Math.sqrt(5) - 1) / 2;
            let c = hi - phi * (hi - lo), d2 = lo + phi * (hi - lo);
            let fc = distAt(c), fd = distAt(d2);
            for (let i = 0; i < refineIters && hi - lo > 1e-9; i++) {
                if (fc < fd) { hi = d2; d2 = c; fd = fc; c = hi - phi * (hi - lo); fc = distAt(c); }
                else { lo = c; c = d2; fc = fd; d2 = lo + phi * (hi - lo); fd = distAt(d2); }
            }
            const t = (lo + hi) / 2;
            const dist = distAt(t);
            if (!best || dist < best.distance) {
                const p = cubicAt(a, b, t);
                best = { sub: s, seg: g, t, distance: dist, x: p.x, y: p.y };
            }
        }
    }
    return best;
}

/**
 * Split the segment between `a` and `b` at `t`, de Casteljau.
 *
 * Mutates `a.out` and `b.in` to the shortened tangents and returns the new anchor sitting
 * between them. The two resulting curves are exactly the original one, so the outline does
 * not shift by a pixel when a cut is made. A straight segment stays straight, and gets a
 * plain corner anchor rather than handles that would make it subtly bend later.
 */
export function splitSegmentAt(a: PathAnchor, b: PathAnchor, t: number): PathAnchor {
    const curved = a.outX !== undefined || a.outY !== undefined || b.inX !== undefined || b.inY !== undefined;
    const lerp = (p: { x: number; y: number }, q: { x: number; y: number }) =>
        ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });

    if (!curved) {
        const m = lerp({ x: a.x, y: a.y }, { x: b.x, y: b.y });
        return { x: m.x, y: m.y, kind: 'corner' };
    }

    const [p0, p1, p2, p3] = controlPoints(a, b);
    const A = lerp(p0, p1), B = lerp(p1, p2), C = lerp(p2, p3);
    const D = lerp(A, B), E = lerp(B, C);
    const F = lerp(D, E); // the point on the curve at t

    a.outX = A.x - a.x; a.outY = A.y - a.y;
    b.inX = C.x - b.x; b.inY = C.y - b.y;
    return { x: F.x, y: F.y, inX: D.x - F.x, inY: D.y - F.y, outX: E.x - F.x, outY: E.y - F.y, kind: 'smooth' };
}

/**
 * How close to an existing anchor counts as "at" it. Splitting at t≈0 or t≈1 would insert a
 * duplicate anchor a fraction of a unit from one that already exists, leaving a zero-length
 * segment that every downstream consumer then has to defend against.
 */
const T_EPSILON = 1e-6;

/**
 * Cut a subpath at (`seg`, `t`), returning the resulting **open** anchor lists.
 *
 * A closed subpath opens up at the cut and becomes one open path that starts and ends there
 * (the cut point appears at both ends). An open subpath becomes two. Returns `null` when
 * the cut wouldn't actually divide anything — cutting an open path at its very first or
 * last anchor would just hand back the original with an orphaned single point.
 */
export function cutSubpathAt(
    anchors: PathAnchor[], closed: boolean, seg: number, t: number,
): PathAnchor[][] | null {
    if (anchors.length < 2) return null;
    const out = anchors.map(clone);
    const n = out.length;

    // Where the cut lands in the anchor list, inserting a new anchor unless it coincides
    // with one that is already there.
    let k: number;
    if (t <= T_EPSILON) {
        k = seg;
    } else if (t >= 1 - T_EPSILON) {
        k = (seg + 1) % n;
    } else {
        const a = out[seg], b = out[(seg + 1) % n];
        const mid = splitSegmentAt(a, b, t);
        out.splice(seg + 1, 0, mid);
        k = seg + 1;
    }

    if (closed) {
        // Reopen the ring at k: walk all the way round and come back to the cut point, which
        // therefore appears at both ends. `out.length` is re-read because the split above may
        // have grown the array.
        const m = out.length;
        const rotated: PathAnchor[] = [];
        for (let i = 0; i <= m; i++) rotated.push(clone(out[(k + i) % m]));
        return rotated.length >= 2 ? [rotated] : null;
    }

    // Open path: cutting at an endpoint doesn't divide it.
    if (k <= 0 || k >= out.length - 1) return null;
    const first = out.slice(0, k + 1).map(clone);
    const second = out.slice(k).map(clone);
    if (first.length < 2 || second.length < 2) return null;
    return [first, second];
}

// ── Cutting a path where it is DRAWN ─────────────────────────────────────────────────────
//
// An element's anchors are stored untransformed; the renderer then applies rotation, flip,
// slant and scale about the frame centre. Every cut tool has to work on what the user sees,
// so the tools map the subpaths into drawn space first. That mapping is affine, and an affine
// map sends a cubic Bézier to the cubic whose control points are the mapped control points,
// with the SAME parameter t. So a (sub, seg, t) found on the drawn copy names exactly the
// same place on the stored anchors, and the cut itself can be made on those, untouched.

type Pt = { x: number; y: number };

/** Map subpaths through an affine point map, handles included. Exact for Béziers. */
export function mapSubpaths(subs: CutSubpath[], f: (p: Pt) => Pt): CutSubpath[] {
    return subs.map(sp => ({
        closed: sp.closed,
        anchors: sp.anchors.map(a => {
            const p = f({ x: a.x, y: a.y });
            const m: PathAnchor = { ...a, x: p.x, y: p.y };
            if (a.outX !== undefined || a.outY !== undefined) {
                const q = f({ x: a.x + (a.outX ?? 0), y: a.y + (a.outY ?? 0) });
                m.outX = q.x - p.x; m.outY = q.y - p.y;
            }
            if (a.inX !== undefined || a.inY !== undefined) {
                const q = f({ x: a.x + (a.inX ?? 0), y: a.y + (a.inY ?? 0) });
                m.inX = q.x - p.x; m.inY = q.y - p.y;
            }
            return m;
        }),
    }));
}

/** A cut location, and whether it was pulled onto an existing anchor. */
export interface CutLocation extends PathLocation {
    snapped: boolean;
}

/** Can the Scissors cut at anchor `i`? Not at the two ends of an open subpath: nothing to divide. */
const anchorCuttable = (sp: CutSubpath, i: number) => sp.closed || (i > 0 && i < sp.anchors.length - 1);

/**
 * Where a Scissors click at (`px`, `py`) cuts.
 *
 * The nearest point on the outline, unless a cuttable anchor lies within `snapRadius` of the
 * click: then the anchor wins, even over a nearer point on a segment. Hitting an anchor by
 * hand otherwise needs a click within a hair of it, and a near miss leaves a second anchor a
 * fraction of a pixel away. The ends of an open path are not snap targets, because a cut there
 * divides nothing; a click near one keeps the plain projection instead.
 */
export function pickCutLocation(subs: CutSubpath[], px: number, py: number, snapRadius = 0): CutLocation | null {
    const hit = closestPointOnSubpaths(subs, px, py);
    if (!hit) return null;
    if (snapRadius > 0) {
        let best: CutLocation | null = null;
        for (let s = 0; s < subs.length; s++) {
            const sp = subs[s];
            for (let i = 0; i < sp.anchors.length; i++) {
                if (!anchorCuttable(sp, i)) continue;
                const a = sp.anchors[i];
                const d = Math.hypot(a.x - px, a.y - py);
                if (d <= snapRadius && (!best || d < best.distance)) {
                    best = { sub: s, seg: i, t: 0, distance: d, x: a.x, y: a.y, snapped: true };
                }
            }
        }
        if (best) return best;
    }
    return { ...hit, snapped: false };
}

/**
 * Where the straight segment `k0`→`k1` crosses the subpaths, on the actual curves.
 *
 * Each segment is sampled for a change of side of the line, and every change is bisected to
 * the crossing. Testing the chord between two anchors instead, as the Knife once did, misses
 * a curve that bulges across the line and puts the cut off the line where it does cross.
 */
export function lineCrossingsOnSubpaths(subs: CutSubpath[], k0: Pt, k1: Pt, samples = 48): (PathLocation)[] {
    const dx = k1.x - k0.x, dy = k1.y - k0.y;
    const len2 = dx * dx + dy * dy;
    if (len2 < 1e-12) return [];
    const side = (p: Pt) => dx * (p.y - k0.y) - dy * (p.x - k0.x);
    const along = (p: Pt) => ((p.x - k0.x) * dx + (p.y - k0.y) * dy) / len2;
    const out: PathLocation[] = [];

    for (let s = 0; s < subs.length; s++) {
        const sp = subs[s];
        const n = sp.anchors.length;
        for (let g = 0; g < segmentCount(sp); g++) {
            const a = sp.anchors[g], b = sp.anchors[(g + 1) % n];
            let t0 = 0, f0 = side(cubicAt(a, b, 0));
            for (let k = 1; k <= samples; k++) {
                const t1 = k / samples, f1 = side(cubicAt(a, b, t1));
                // A crossing exactly on a sample counts once: on the sample where it lands (f1 = 0),
                // not again as the start of the next interval.
                if ((f0 < 0 && f1 >= 0) || (f0 > 0 && f1 <= 0)) {
                    let lo = t0, hi = t1, flo = f0;
                    for (let i = 0; i < 50; i++) {
                        const mid = (lo + hi) / 2, fm = side(cubicAt(a, b, mid));
                        if ((flo < 0) === (fm < 0) && fm !== 0) { lo = mid; flo = fm; } else hi = mid;
                    }
                    const t = hi, p = cubicAt(a, b, t);
                    const u = along(p);
                    if (u >= -1e-9 && u <= 1 + 1e-9) out.push({ sub: s, seg: g, t, distance: 0, x: p.x, y: p.y });
                }
                t0 = t1; f0 = f1;
            }
        }
    }
    return out;
}

/**
 * Cut an OPEN subpath at several locations at once, returning the pieces in order.
 *
 * The cuts are made from the last one back, so each cut leaves the earlier anchors (and so
 * the earlier locations) where they were. The one adjustment is a second cut on a segment
 * that was already cut further along: that segment now ends at the earlier cut, so its `t`
 * is rescaled into the shortened segment.
 */
export function splitOpenSubpathAt(anchors: PathAnchor[], locs: { seg: number; t: number }[]): PathAnchor[][] {
    const sorted = [...locs].sort((p, q) => q.seg - p.seg || q.t - p.t);
    const pieces: PathAnchor[][] = [];
    let head = anchors.map(clone);
    let lastSeg = -1, lastT = 1;
    for (const loc of sorted) {
        let t = loc.t;
        if (loc.seg === lastSeg && lastT > T_EPSILON) t = t / lastT;
        const cut = cutSubpathAt(head, false, loc.seg, t);
        if (!cut) continue;
        pieces.unshift(cut[1]);
        head = cut[0];
        lastSeg = loc.seg; lastT = loc.t;
    }
    pieces.unshift(head);
    return pieces;
}

/**
 * Remove the parts of an open subpath that lie inside a region, keeping the rest.
 *
 * `inside` is tested along the curve in `drawn` space; the cuts are then made on `anchors`
 * (the same subpath, untransformed) at the same parameters. Every change of inside/outside is
 * bisected to where the boundary is crossed, so the kept ends stop at the region's edge rather
 * than at the nearest sample. When nothing is inside, the result is `[anchors]` itself.
 */
export function eraseFromOpenSubpath(
    anchors: PathAnchor[], drawn: PathAnchor[], inside: (p: Pt) => boolean, samples = 48,
): PathAnchor[][] {
    const n = drawn.length;
    if (n < 2) return [anchors.map(clone)];
    const locs: { seg: number; t: number }[] = [];
    let anyInside = false;
    for (let g = 0; g < n - 1; g++) {
        const a = drawn[g], b = drawn[g + 1];
        let t0 = 0, in0 = inside(cubicAt(a, b, 0));
        if (in0) anyInside = true;
        for (let k = 1; k <= samples; k++) {
            const t1 = k / samples, in1 = inside(cubicAt(a, b, t1));
            if (in1) anyInside = true;
            if (in1 !== in0) {
                let lo = t0, hi = t1;
                for (let i = 0; i < 40; i++) {
                    const mid = (lo + hi) / 2;
                    if (inside(cubicAt(a, b, mid)) === in0) lo = mid; else hi = mid;
                }
                locs.push({ seg: g, t: (lo + hi) / 2 });
            }
            t0 = t1; in0 = in1;
        }
    }
    // Untouched: hand back the very same array, so a caller can tell by identity.
    if (!anyInside) return [anchors];

    // Cut at every boundary, then keep the pieces whose middle is outside. The test runs on
    // the drawn copy, cut the same way, so it sees what the user sees.
    const kept: PathAnchor[][] = [];
    const pieces = splitOpenSubpathAt(anchors, locs);
    const drawnPieces = splitOpenSubpathAt(drawn, locs);
    for (let i = 0; i < pieces.length; i++) {
        const dp = drawnPieces[i];
        if (!dp || dp.length < 2) continue;
        const mid = cubicAt(dp[Math.floor((dp.length - 1) / 2)], dp[Math.floor((dp.length - 1) / 2) + 1], 0.5);
        if (!inside(mid)) kept.push(pieces[i]);
    }
    return kept;
}
