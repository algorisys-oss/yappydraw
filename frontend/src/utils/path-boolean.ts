/**
 * Pathfinder / boolean operations on shapes.
 *
 * Each element is flattened to world-space polygon rings (curves sampled to a
 * tolerance — a quality trade-off noted in the roadmap), the requested boolean is run
 * via `polygon-clipping`, and the result polygons are converted to corner-anchor
 * subpaths for new `path` elements. A polygon's outer ring + any inner rings (holes)
 * become a multi-subpath path rendered with the even-odd fill rule.
 */

import polygonClipping from 'polygon-clipping';
import type { DrawingElement, PathAnchor, PathSubpath } from '../types';
import { catmullRomAnchors } from './curve-fit';
import { refitClosedRing } from './curve-refit';
import { traceOperands, elementContours, geometryContours, ringsToContours } from './exact-boolean';
import type { Trace } from './exact-boolean/trace';
import { rotationAffine } from './exact-boolean/source';

export type BooleanOp = 'union' | 'subtract' | 'intersect' | 'exclude';

export type Ring = [number, number][];
export type Poly = Ring[];
type MultiPoly = Poly[];
/**
 * Flattening and nesting live in `exact-boolean/` now: the same source segments feed both the
 * polygon clipper and the exact rebuild, so what gets clipped is exactly what gets rebuilt.
 */

/**
 * Flatten one shape's geometry into world-space rings (one per contour), turned by `angle`
 * about (cx, cy). Exported for callers that want the raw rings WITHOUT
 * `elementToMultiPolygon`'s containment/hole inference — a multi-face solid's faces overlap
 * each other, and treating one as a hole in another is meaningless there.
 */
export function geometryToRings(geo: any, cx: number, cy: number, angle = 0): Ring[] {
    const contours = geometryContours(geo, rotationAffine(cx, cy, angle));
    return traceOperands([contours], false).multiPolys[0].flat();
}

/**
 * A single element as a MultiPolygon, as drawn: its rotation, flip, slant and render scale all
 * applied (rotation was the only one honoured until the exact-boolean rework, so a flipped or
 * slanted shape was cut, united and extruded as if it were upright).
 *
 * Rings are **nested**: a ring contained by an odd number of others is a hole in its parent
 * (`nestRings`). Knifing a donut used to fill in the middle, because every ring was its own
 * solid polygon.
 */
export function elementToMultiPolygon(el: DrawingElement): MultiPoly {
    return traceOperands([elementContours(el)], false).multiPolys[0];
}

/** Outer-ring of a result polygon → corner anchors (relative to its own bbox). */
export function ringToPathAnchors(ring: Ring): { anchors: PathAnchor[]; minX: number; minY: number; width: number; height: number } | null {
    // Drop the duplicated closing point.
    let pts = ring.slice();
    if (pts.length > 1) {
        const a = pts[0], b = pts[pts.length - 1];
        if (a[0] === b[0] && a[1] === b[1]) pts = pts.slice(0, -1);
    }
    if (pts.length < 3) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const [x, y] of pts) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
    const anchors: PathAnchor[] = pts.map(([x, y]) => ({ x: x - minX, y: y - minY, kind: 'corner' as const }));
    return { anchors, minX, minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
}

/** Drop the duplicated closing point and return a clean ring (≥3 distinct points) or null. */
function cleanRing(ring: Ring): Ring | null {
    let pts = ring.slice();
    if (pts.length > 1) {
        const a = pts[0], b = pts[pts.length - 1];
        if (a[0] === b[0] && a[1] === b[1]) pts = pts.slice(0, -1);
    }
    return pts.length >= 3 ? pts : null;
}

/**
 * A result polygon (outer ring + holes) → multiple corner-anchor subpaths, all relative
 * to the polygon's combined bbox. The outer ring + every inner hole become subpaths;
 * even-odd fill turns the inner rings into holes. Returns null if the outer ring is degenerate.
 */
export function polyToPathSubpaths(poly: Poly): { subpaths: PathSubpath[]; minX: number; minY: number; width: number; height: number } | null {
    const rings = poly.map(cleanRing).filter((r): r is Ring => !!r);
    if (rings.length === 0) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const r of rings) for (const [x, y] of r) {
        minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
    }
    const subpaths: PathSubpath[] = rings.map(r => ({
        anchors: r.map(([x, y]) => ({ x: x - minX, y: y - minY, kind: 'corner' as const })),
        closed: true,
    }));
    return { subpaths, minX, minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
}

/**
 * Like {@link polyToPathSubpaths}, but each ring becomes SMOOTH Bézier anchors (a curved
 * edge) rather than straight corner anchors — used by the Blob Brush so its outline reads as
 * smooth, not faceted. Each ring is RDP-simplified by `simplifyEps` (drops union/scallop
 * noise) then a closed Catmull-Rom spline is fitted through the survivors. Bézier handles are
 * included in the bbox so they aren't clipped.
 */
/**
 * A result polygon → subpaths that are **curves again**, with the shape's real corners kept
 * sharp (see `curve-refit.ts`).
 *
 * Clipping can only return straight-edged rings, so a knifed circle comes back as ~40 corner
 * anchors on the arc: accurate, but not editable as the curve it obviously is. This refits
 * each ring, so a cut across a circle yields two corner anchors at the ends of the straight
 * cut and a handful of smooth ones along the arc. Distinct from `polyToSmoothSubpaths`, which
 * smooths *everything* (right for the Blob Brush, wrong here — it would bow the straight edge
 * the knife just made).
 */
export function polyToRefitSubpaths(poly: Poly): { subpaths: PathSubpath[]; minX: number; minY: number; width: number; height: number } | null {
    const ringAnchors: PathAnchor[][] = [];
    for (const ring of poly) {
        const cleaned = cleanRing(ring);
        if (!cleaned) continue;
        const anchors = refitClosedRing(cleaned.map(([x, y]) => ({ x, y })));
        if (anchors.length >= 3) ringAnchors.push(anchors);
    }
    if (ringAnchors.length === 0) return null;

    // Bound the handle tips too — a curve bulges outside the hull of its anchor points.
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const anchors of ringAnchors) for (const a of anchors) {
        const xs = [a.x, a.x + (a.outX ?? 0), a.x + (a.inX ?? 0)];
        const ys = [a.y, a.y + (a.outY ?? 0), a.y + (a.inY ?? 0)];
        minX = Math.min(minX, ...xs); maxX = Math.max(maxX, ...xs);
        minY = Math.min(minY, ...ys); maxY = Math.max(maxY, ...ys);
    }
    const subpaths: PathSubpath[] = ringAnchors.map(anchors => ({
        anchors: anchors.map(a => ({ ...a, x: a.x - minX, y: a.y - minY })),
        closed: true,
    }));
    return { subpaths, minX, minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
}

export function polyToSmoothSubpaths(poly: Poly, simplifyEps = 0): { subpaths: PathSubpath[]; minX: number; minY: number; width: number; height: number } | null {
    const ringAnchors: PathAnchor[][] = [];
    for (const ring of poly) {
        const cleaned = cleanRing(simplifyEps > 0 ? simplifyRing(ring, simplifyEps) : ring);
        if (!cleaned) continue;
        const anchors = catmullRomAnchors(cleaned.map(([x, y]) => ({ x, y })), true);
        if (anchors.length >= 3) ringAnchors.push(anchors);
    }
    if (ringAnchors.length === 0) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const anchors of ringAnchors) for (const a of anchors) {
        const xs = [a.x, a.x + (a.outX ?? 0), a.x + (a.inX ?? 0)];
        const ys = [a.y, a.y + (a.outY ?? 0), a.y + (a.inY ?? 0)];
        minX = Math.min(minX, ...xs); maxX = Math.max(maxX, ...xs);
        minY = Math.min(minY, ...ys); maxY = Math.max(maxY, ...ys);
    }
    const subpaths: PathSubpath[] = ringAnchors.map(anchors => ({
        anchors: anchors.map(a => ({ ...a, x: a.x - minX, y: a.y - minY })),
        closed: true,
    }));
    return { subpaths, minX, minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
}

type ClipFn = (first: MultiPoly, ...rest: MultiPoly[]) => MultiPoly;
const CLIP: Record<BooleanOp, ClipFn> = {
    union: (a, ...r) => polygonClipping.union(a as any, ...r as any) as MultiPoly,
    intersect: (a, ...r) => polygonClipping.intersection(a as any, ...r as any) as MultiPoly,
    exclude: (a, ...r) => polygonClipping.xor(a as any, ...r as any) as MultiPoly,
    subtract: (a, ...r) => polygonClipping.difference(a as any, ...r as any) as MultiPoly,
};

/** Retry grid: 1e-6 px, far below the 0.25 px flattening tolerance, so the snap is invisible. */
const SNAP = 1e6;
const snapMultiPoly = (mp: MultiPoly): MultiPoly =>
    mp.map(poly => poly.map(ring => ring.map(([x, y]) => [Math.round(x * SNAP) / SNAP, Math.round(y * SNAP) / SNAP] as [number, number])));

/**
 * Run one polygon-clipping op, retrying once on a snapped grid if it throws.
 *
 * polygon-clipping throws (usually "Maximum call stack size exceeded") on edges that nearly
 * coincide: offsets around 1e-10, the float noise a duplicated and transformed shape carries.
 * Snapping to 1e-6 fixed every such input a fuzz run produced (see
 * path-boolean-failure.test.ts). If the retry throws too, `failed` is true. Callers must say so
 * rather than report an empty result, which is a different, legitimate outcome.
 * `clip` is injectable for tests.
 */
export function clipMultiPolys(op: BooleanOp, inputs: MultiPoly[], clip: ClipFn = CLIP[op]): { result: MultiPoly; failed: boolean } {
    if (!inputs.length) return { result: [], failed: false };
    const [first, ...rest] = inputs;
    try {
        return { result: clip(first, ...rest) || [], failed: false };
    } catch (e) {
        try {
            const snapped = inputs.map(snapMultiPoly);
            return { result: clip(snapped[0], ...snapped.slice(1)) || [], failed: false };
        } catch (e2) {
            console.warn(`[path-boolean] ${op} failed, even on a snapped grid:`, e, e2);
            return { result: [], failed: true };
        }
    }
}

/**
 * Run a boolean op over elements (in the given order — `subtract` is first minus the
 * rest). `polys` are the result polygons (world-space; each = outer ring + holes), empty when
 * the op legitimately leaves nothing; `failed` is true when the engine could not compute it.
 */
export function runBooleanOpDetailed(elements: DrawingElement[], op: BooleanOp): { polys: Poly[]; failed: boolean; trace?: Trace } {
    if (elements.length < 2) return { polys: [], failed: false };
    // Traced, with crossings pre-cut: `trace` turns each result polygon back into the exact
    // curves it came from (`rebuildPoly`). The clipper still does all of the topology.
    const traced = traceOperands(elements.map(elementContours));
    const polys = traced.multiPolys.filter(mp => mp.length > 0);
    if (polys.length < 2) return { polys: [], failed: false };
    const { result, failed } = clipMultiPolys(op, polys);
    // Each result polygon keeps its outer ring + any holes (even-odd subpaths downstream).
    return { polys: result.filter(poly => poly && poly.length > 0 && poly[0] && poly[0].length >= 4), failed, trace: traced.trace };
}

/** `runBooleanOpDetailed` for callers with no failure UI: [] for empty OR failed. */
export function runBooleanOp(elements: DrawingElement[], op: BooleanOp): Poly[] {
    return runBooleanOpDetailed(elements, op).polys;
}

// ── Face-level Shape Builder ─────────────────────────────────────────────────
// Decompose a set of (overlapping) shapes into atomic "faces" — the maximal
// regions each bounded by a unique subset of the input shapes. This is what
// Illustrator's Shape Builder operates on: you paint over individual faces (e.g.
// just the lens where two circles overlap) to merge or delete them, rather than
// whole shapes.

/** A maximal region covered by exactly the shapes in `subset` (indices into the input). */
export interface ShapeFace {
    key: string;          // stable id = sorted subset, e.g. "0|2"
    subset: number[];     // indices of input elements covering this face
    region: MultiPoly;    // world-space geometry (outer ring + holes per poly)
    /** Back data for this face computation (shared by all its faces): `rebuildPoly(poly, trace)`
     *  turns any face, or a union of faces, back into the inputs' exact curves. */
    trace?: Trace;
}

function multiPolyArea(mp: MultiPoly): number {
    let area = 0;
    for (const poly of mp) {
        for (const ring of poly) {
            let a = 0;
            for (let i = 0, n = ring.length - 1; i < n; i++) a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
            area += Math.abs(a) / 2;
        }
    }
    return area;
}

/** Point-in-region test honouring holes: inside an odd number of rings of any poly. */
export function pointInMultiPoly(mp: MultiPoly, x: number, y: number): boolean {
    for (const poly of mp) {
        let inside = false;
        for (const ring of poly) {
            for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
                const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
                if (((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-12) + xi)) inside = !inside;
            }
        }
        if (inside) return true;
    }
    return false;
}

/**
 * Compute the atomic faces of `elements`. For every non-empty subset S of the
 * inputs, the face is `(∩ shapes in S) − (∪ shapes not in S)`; empty results are
 * dropped. Bounded to `maxN` shapes (2^N subsets) — callers should fall back to
 * whole-shape union beyond that. Faces are returned largest-first so a stroke
 * point that lands on overlapping faces (it shouldn't, they're disjoint) is stable.
 */
export function computeShapeFaces(elements: DrawingElement[], maxN = 8): ShapeFace[] {
    const n = elements.length;
    if (n < 2 || n > maxN) return [];
    // Traced together, so crossings are pre-cut and every face can be rebuilt exactly. The
    // chained clips below (intersect, then subtract) make points from earlier stages, which the
    // rebuild places on the traced chords.
    const traced = traceOperands(elements.map(elementContours));
    const mps = traced.multiPolys;
    const faces: ShapeFace[] = [];
    for (let mask = 1; mask < (1 << n); mask++) {
        const subset: number[] = [];
        for (let i = 0; i < n; i++) if (mask & (1 << i)) subset.push(i);
        const inside = subset.map(i => mps[i]).filter(mp => mp.length);
        if (inside.length !== subset.length) continue; // some shape had no geometry
        let region: MultiPoly;
        try {
            if (inside.length === 1) region = inside[0];
            else {
                const r = clipMultiPolys('intersect', inside);
                if (r.failed) continue;
                region = r.result;
            }
            if (!region || !region.length) continue;
            const outside = mps.filter((_, i) => !subset.includes(i)).filter(mp => mp.length);
            if (outside.length) {
                const r = clipMultiPolys('subtract', [region, ...outside]);
                if (r.failed) continue;
                region = r.result;
            }
        } catch { continue; }
        region = (region || []).filter(p => p && p[0] && p[0].length >= 4);
        if (!region.length || multiPolyArea(region) < 0.5) continue;
        faces.push({ key: subset.join('|'), subset, region, trace: traced.trace });
    }
    faces.sort((a, b) => multiPolyArea(b.region) - multiPolyArea(a.region));
    return faces;
}

/**
 * Knife — split a region into the two pieces lying on either side of the infinite line
 * through p0→p1. Builds a large half-plane quad per side and intersects. Returns
 * [posSide, negSide]; a side is [] when the line misses the region on that side.
 */
export function splitMultiPolyByLine(mp: MultiPoly, p0: [number, number], p1: [number, number]): [MultiPoly, MultiPoly] {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;   // along line
    const nx = -uy, ny = ux;              // normal
    const L = 1e6;
    const A: [number, number] = [p0[0] - ux * L, p0[1] - uy * L];
    const B: [number, number] = [p1[0] + ux * L, p1[1] + uy * L];
    const posQuad: Poly = [[A, B, [B[0] + nx * L, B[1] + ny * L], [A[0] + nx * L, A[1] + ny * L], A]];
    const negQuad: Poly = [[A, B, [B[0] - nx * L, B[1] - ny * L], [A[0] - nx * L, A[1] - ny * L], A]];
    let pos: MultiPoly = [], neg: MultiPoly = [];
    try { pos = polygonClipping.intersection(mp as any, [posQuad] as any) as MultiPoly; } catch { /* noop */ }
    try { neg = polygonClipping.intersection(mp as any, [negQuad] as any) as MultiPoly; } catch { /* noop */ }
    const clean = (m: MultiPoly) => (m || []).filter(p => p && p[0] && p[0].length >= 4);
    return [clean(pos), clean(neg)];
}

/**
 * The straight Knife on one element, traced: the element and the two half-planes either side of
 * the line are traced together, so the pieces rebuild exactly (`rebuildPoly(poly, trace)`) —
 * the shape's own curves, and a straight cut edge between the exact crossings.
 */
export function splitElementByLine(el: DrawingElement, p0: [number, number], p1: [number, number]): { pos: MultiPoly; neg: MultiPoly; trace: Trace } {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    const L = 1e6;
    const A: [number, number] = [p0[0] - ux * L, p0[1] - uy * L];
    const B: [number, number] = [p1[0] + ux * L, p1[1] + uy * L];
    const posQuad: Ring = [A, B, [B[0] + nx * L, B[1] + ny * L], [A[0] + nx * L, A[1] + ny * L], A];
    const negQuad: Ring = [A, B, [B[0] - nx * L, B[1] - ny * L], [A[0] - nx * L, A[1] - ny * L], A];
    const t = traceOperands([elementContours(el), ringsToContours([posQuad]), ringsToContours([negQuad])]);
    const [mp, pq, nq] = t.multiPolys;
    const clean = (m: MultiPoly) => (m || []).filter(p => p && p[0] && p[0].length >= 4);
    const pos = mp.length && pq.length ? clean(clipMultiPolys('intersect', [mp, pq]).result) : [];
    const neg = mp.length && nq.length ? clean(clipMultiPolys('intersect', [mp, nq]).result) : [];
    return { pos, neg, trace: t.trace };
}

/**
 * Subtract polygon cutters (the freehand Knife's strip, the Eraser's swath) from one element,
 * traced. `fit` marks the cutter as a stand-in outline whose edges should come back as smooth
 * fitted curves (the swath's disks) rather than as the polygon's straight sides.
 */
export function subtractFromElement(el: DrawingElement, cutter: MultiPoly, fit = false): { mp: MultiPoly; result: MultiPoly; trace: Trace } {
    const t = traceOperands([elementContours(el), ringsToContours(cutter.flat(), fit)]);
    const [mp, cut] = t.multiPolys;
    const result = mp.length ? (cut.length ? clipMultiPolys('subtract', [mp, cut]).result : mp) : [];
    return { mp, result: result.filter(p => p && p[0] && p[0].length >= 4), trace: t.trace };
}

/** Chaikin corner-cutting on a closed ring — rounds off the scalloped union-of-disks outline
 *  into a smooth blob edge. Each iteration replaces every corner with two points at 1/4 & 3/4. */
export function chaikinRing(ring: Ring, iterations = 2): Ring {
    let pts: Ring = ring;
    for (let it = 0; it < iterations; it++) {
        const n = pts.length;
        if (n < 4) break;
        const closed = pts[0][0] === pts[n - 1][0] && pts[0][1] === pts[n - 1][1];
        const src = closed ? pts.slice(0, n - 1) : pts;
        const m = src.length;
        const out: Ring = [];
        for (let i = 0; i < m; i++) {
            const a = src[i], b = src[(i + 1) % m];
            out.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]]);
            out.push([0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
        }
        out.push([out[0][0], out[0][1]]); // close
        pts = out;
    }
    return pts;
}

/** Ramer-Douglas-Peucker simplify of a closed ring (drops near-collinear / noise vertices). */
export function simplifyRing(ring: Ring, eps: number): Ring {
    if (ring.length < 5 || eps <= 0) return ring;
    const closed = ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1];
    const src = closed ? ring.slice(0, ring.length - 1) : ring;
    const n = src.length;
    if (n < 4) return ring;
    const keep = new Array(n).fill(false);
    keep[0] = true; keep[n - 1] = true;
    const seg = (lo: number, hi: number) => {
        let maxD = -1, idx = -1;
        const a = src[lo], b = src[hi];
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const len2 = dx * dx + dy * dy || 1;
        for (let i = lo + 1; i < hi; i++) {
            const t = ((src[i][0] - a[0]) * dx + (src[i][1] - a[1]) * dy) / len2;
            const px = a[0] + t * dx, py = a[1] + t * dy;
            const d = Math.hypot(src[i][0] - px, src[i][1] - py);
            if (d > maxD) { maxD = d; idx = i; }
        }
        if (maxD > eps && idx > lo) { keep[idx] = true; seg(lo, idx); seg(idx, hi); }
    };
    seg(0, n - 1);
    const out: Ring = []; for (let i = 0; i < n; i++) if (keep[i]) out.push(src[i]);
    out.push([out[0][0], out[0][1]]); // close
    return out;
}

/** Simplify (optional) then Chaikin-smooth every ring of a polygon (outer + holes). */
export function smoothPoly(poly: Poly, iterations = 2, simplifyEps = 0): Poly {
    return poly.map(ring => chaikinRing(simplifyEps > 0 ? simplifyRing(ring, simplifyEps) : ring, iterations));
}

/** A regular-polygon disk ring (closed) approximating a circle. */
export function diskRing(cx: number, cy: number, r: number, seg = 16): Ring {
    const ring: Ring = [];
    for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI * 2; ring.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return ring;
}

/** Do two MultiPolygons actually overlap (not just bbox)? Used to limit Blob-Brush merging. */
export function polysIntersect(a: Poly[], b: Poly[]): boolean {
    if (!a.length || !b.length) return false;
    try {
        const out = polygonClipping.intersection(a as any, b as any) as MultiPoly;
        return !!(out && out.length && out[0] && out[0][0] && out[0][0].length >= 4);
    } catch { return false; }
}

/** Union a list of single-polygons into a MultiPoly (used by the Blob Brush: union of disks). */
export function unionPolys(polys: Poly[]): Poly[] {
    const valid = polys.filter(p => p && p[0] && p[0].length >= 4);
    if (!valid.length) return [];
    if (valid.length === 1) return [valid[0]];
    try {
        const mps = valid.map(p => [p] as any);
        const out = polygonClipping.union(mps[0], ...mps.slice(1)) as MultiPoly;
        return (out || []).filter(p => p && p[0] && p[0].length >= 4);
    } catch { return [valid[0]]; }
}

/** Subtract `cutters` from a target MultiPoly (Path Eraser carving a swath out of a shape). */
export function subtractPolys(target: Poly[], cutters: Poly[]): Poly[] {
    if (!target.length) return [];
    if (!cutters.length) return target;
    try {
        const out = polygonClipping.difference(target as any, ...cutters.map(c => [c]) as any) as MultiPoly;
        return (out || []).filter(p => p && p[0] && p[0].length >= 4);
    } catch { return target; }
}

/** Union several faces' regions into one MultiPoly (empty → []). */
export function unionFaces(faces: ShapeFace[]): MultiPoly {
    const regions = faces.map(f => f.region).filter(r => r.length);
    if (!regions.length) return [];
    if (regions.length === 1) return regions[0];
    try {
        return polygonClipping.union(regions[0] as any, ...regions.slice(1) as any) as MultiPoly;
    } catch { return regions[0]; }
}

/**
 * Douglas–Peucker on an open polyline. Used to thin a freehand knife stroke before it is turned
 * into geometry: a pointer drag reports a point every few pixels, most of them collinear.
 */
export function simplifyPolyline(points: { x: number; y: number }[], eps: number): { x: number; y: number }[] {
    if (points.length < 3 || eps <= 0) return points.slice();
    const keep = new Uint8Array(points.length);
    keep[0] = keep[points.length - 1] = 1;
    const stack: [number, number][] = [[0, points.length - 1]];
    while (stack.length) {
        const [a, b] = stack.pop()!;
        const pa = points[a], pb = points[b];
        const dx = pb.x - pa.x, dy = pb.y - pa.y, l2 = dx * dx + dy * dy;
        let worst = -1, wi = -1;
        for (let i = a + 1; i < b; i++) {
            const p = points[i];
            const t = l2 > 0 ? Math.max(0, Math.min(1, ((p.x - pa.x) * dx + (p.y - pa.y) * dy) / l2)) : 0;
            const d = Math.hypot(p.x - (pa.x + t * dx), p.y - (pa.y + t * dy));
            if (d > worst) { worst = d; wi = i; }
        }
        if (worst > eps && wi > 0) { keep[wi] = 1; stack.push([a, wi], [wi, b]); }
    }
    return points.filter((_, i) => keep[i]);
}

/**
 * A hairline strip along a polyline, `halfWidth` either side: the cutter a freehand Knife
 * subtracts. Each segment becomes a quad stretched by `halfWidth` past both ends so that
 * neighbours overlap at the joints, and the quads are unioned. Self-crossing strokes are fine:
 * the union resolves them.
 */
export function polylineStrip(points: { x: number; y: number }[], halfWidth: number): Poly[] {
    const quads: Poly[] = [];
    for (let i = 0; i < points.length - 1; i++) {
        const a = points[i], b = points[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy);
        if (l < 1e-9) continue;
        const ux = (dx / l) * halfWidth, uy = (dy / l) * halfWidth; // along, scaled
        const nx = -uy, ny = ux;                                     // normal, scaled
        const a0: [number, number] = [a.x - ux + nx, a.y - uy + ny];
        const a1: [number, number] = [a.x - ux - nx, a.y - uy - ny];
        const b1: [number, number] = [b.x + ux - nx, b.y + uy - ny];
        const b0: [number, number] = [b.x + ux + nx, b.y + uy + ny];
        quads.push([[a0, b0, b1, a1, a0]]);
    }
    return unionPolys(quads);
}
