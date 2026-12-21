/**
 * Outline-stroke and offset-path operations for vector paths / shapes.
 *
 * - **Outline stroke** turns a stroked centerline into a filled outline: the Minkowski
 *   sum of the polyline with a disk of radius strokeWidth/2 — built as the union of a
 *   rectangle per segment plus a disk per vertex (round joins/caps), via polygon-clipping.
 *   Works for open and closed paths (a closed path's inner hole is dropped — single-
 *   subpath limitation).
 * - **Offset path** moves the outline in/out by a distance (miter join with a bevel
 *   clamp), cleaned of self-intersections with a polygon-clipping union.
 *
 * Both flatten curves to a polyline first (corner-anchor results), like the booleans.
 */

import polygonClipping from 'polygon-clipping';
import type { DrawingElement, PathAnchor, PathSubpath } from '../types';
import { elementContours, elementAffine, lineSeg, type Seg } from './exact-boolean';
import { pathContoursWithClosure } from './exact-boolean/source';
import { at } from './exact-boolean/cubic';
import { cubicExtremes } from './exact-boolean/rebuild';
import { elementToMultiPolygon } from './path-boolean';
import { simplifySubpath } from './path-simplify';
import { getCentredShapeGeometry, TOPLEFT_POINT_TYPES } from './shape-geometry';
import { PathUtils } from './math/path-utils';
import { connectorGeometry } from './connector-geometry';
import { elementMatrix, isIdentityTransform, toDrawn } from './element-matrix';

type Pt = { x: number; y: number };
type Ring = [number, number][];
type Poly = Ring[];

/** Line-like elements, sampled from their connector geometry (straight, elbow or curve). */
const CONNECTORS = new Set(['line', 'arrow', 'bezier']);

/**
 * Sample an element's outline to a world-space polyline (+ closed flag), as DRAWN: through the
 * element's rotate / flip / shear (`elementMatrix`), so a turned shape's outline or offset comes
 * out turned. Lines, arrows and curves are open — sampled from `connectorGeometry`, which also
 * covers a line stored without `points` (every API-made line) and curves/elbows. Point strokes
 * are open unless their geometry says closed or they are filled silhouettes.
 */
export function samplePathPolyline(el: DrawingElement): { pts: Pt[]; closed: boolean } | null {
    const raw = sampleUntransformed(el);
    if (!raw || isIdentityTransform(el as any)) return raw;
    const m = elementMatrix(el as any);
    return { pts: raw.pts.map(p => toDrawn(el as any, p, m)), closed: raw.closed };
}

function sampleConnector(el: DrawingElement): { pts: Pt[]; closed: boolean } | null {
    const g = connectorGeometry(el as any);
    if (g.cp1 && g.cp2) {
        const [p0, q] = [g.start, g.end];
        const [c1, c2] = g.quadratic
            ? [{ x: p0.x + (2 / 3) * (g.cp1.x - p0.x), y: p0.y + (2 / 3) * (g.cp1.y - p0.y) },
               { x: q.x + (2 / 3) * (g.cp1.x - q.x), y: q.y + (2 / 3) * (g.cp1.y - q.y) }]
            : [g.cp1, g.cp2];
        const N = 48, pts: Pt[] = [];
        for (let i = 0; i <= N; i++) {
            const t = i / N, u = 1 - t;
            pts.push({
                x: u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * q.x,
                y: u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * q.y,
            });
        }
        return { pts, closed: false };
    }
    const pts = (g.points ?? [g.start, g.end]).map(p => ({ x: p.x, y: p.y }));
    return pts.length >= 2 ? { pts, closed: false } : null;
}

function sampleUntransformed(el: DrawingElement): { pts: Pt[]; closed: boolean } | null {
    if (CONNECTORS.has(el.type)) return sampleConnector(el);
    const geo = getCentredShapeGeometry(el);
    if (!geo) return null;
    const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
    const W = (x: number, y: number): Pt => ({ x: cx + x, y: cy + y });
    let pts: Pt[] = [];
    let closed = true;
    if (geo.type === 'points') {
        pts = geo.points.map((p: any) => W(p.x, p.y));
        // A pencil/brush stroke is an open line unless it says otherwise (or is a filled
        // silhouette); reading it as closed added a phantom segment from its end to its start.
        closed = TOPLEFT_POINT_TYPES.has(el.type)
            ? (geo as any).isClosed === true || !!(el as any).fillSilhouette
            : (geo as any).isClosed !== false;
    } else if (geo.type === 'rect') {
        const { x, y, w, h } = geo;
        pts = [W(x, y), W(x + w, y), W(x + w, y + h), W(x, y + h)];
    } else {
        const path = geo.type === 'path' ? geo.path
            : geo.type === 'ellipse'
                ? `M ${geo.cx - geo.rx} ${geo.cy} C ${geo.cx - geo.rx} ${geo.cy - geo.ry * 0.5523} ${geo.cx - geo.rx * 0.5523} ${geo.cy - geo.ry} ${geo.cx} ${geo.cy - geo.ry} C ${geo.cx + geo.rx * 0.5523} ${geo.cy - geo.ry} ${geo.cx + geo.rx} ${geo.cy - geo.ry * 0.5523} ${geo.cx + geo.rx} ${geo.cy} C ${geo.cx + geo.rx} ${geo.cy + geo.ry * 0.5523} ${geo.cx + geo.rx * 0.5523} ${geo.cy + geo.ry} ${geo.cx} ${geo.cy + geo.ry} C ${geo.cx - geo.rx * 0.5523} ${geo.cy + geo.ry} ${geo.cx - geo.rx} ${geo.cy + geo.ry * 0.5523} ${geo.cx - geo.rx} ${geo.cy} Z`
                : undefined;
        if (!path) return null;
        const cmds = PathUtils.parsePath(path);
        if (!cmds.length) return null;
        const N = 80;
        for (let i = 0; i <= N; i++) { const p = PathUtils.getPointOnPath(cmds, i / N); pts.push(W(p.x, p.y)); }
        // Drop a duplicated closing sample.
        if (pts.length > 1 && Math.hypot(pts[0].x - pts[pts.length - 1].x, pts[0].y - pts[pts.length - 1].y) < 0.01) pts.pop();
        closed = el.type === 'path' ? (el.pathClosed ?? false) : true;
    }
    return pts.length >= 2 ? { pts, closed } : null;
}

/**
 * Snap a polygon's coordinates to 1e-6 before a union. polygon-clipping throws ("Unable to
 * complete output ring") on edges that meet with float dust — a disc's cos(π) sample at
 * y = 6e-16 against a segment edge at y = 0 — which the callers' catch turned into "nothing
 * to outline" for every right-angled line (#491).
 */
const snapPoly = (poly: Ring[]): Ring[] => poly.map(ring => ring.map(([x, y]) => [Math.round(x * 1e6) / 1e6, Math.round(y * 1e6) / 1e6] as [number, number]));

/** One outline contour as exact segments, in drawn coordinates. */
interface StrokeContour { segs: Seg[]; closed: boolean }

/**
 * The stroked centre line(s) of `el` as exact segments, as drawn. Shapes and closed paths are
 * their exact contours; open pen paths keep their curves without a closing segment; connectors
 * and point strokes use the sampled polyline (connectors are curves the renderer itself samples,
 * and point strokes are polylines to begin with).
 */
function strokeContours(el: DrawingElement): StrokeContour[] {
    const poly = samplePathPolyline(el);
    if (!poly) return [];
    const geo: any = CONNECTORS.has(el.type) ? null : getCentredShapeGeometry(el);
    if (geo && geo.type === 'path' && el.type === 'path') {
        const cs = pathContoursWithClosure(geo.path, elementAffine(el));
        // Closed-ness from the element's own subpaths when they line up with the contours (the
        // serialized path data does not always carry a Z), else from the Z / pathClosed.
        const subs = (el as any).pathSubpaths as { closed?: boolean }[] | undefined;
        const flag = (i: number, z: boolean) => subs && subs.length === cs.length ? !!subs[i].closed || z
            : z || (cs.length === 1 && !!el.pathClosed);
        return cs.map((c, i) => ({ segs: c.segs, closed: flag(i, c.closed) }))
            .map(c => c.closed && !closesItself(c.segs) ? { segs: [...c.segs, lineSeg(c.segs[c.segs.length - 1].p3, c.segs[0].p0, 0, 0)], closed: true } : c);
    }
    if (geo && poly.closed && geo.type !== 'points') return elementContours(el).map(segs => ({ segs, closed: true }));
    const pts = poly.pts;
    const segs: Seg[] = [];
    const n = poly.closed ? pts.length : pts.length - 1;
    for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if (Math.hypot(b.x - a.x, b.y - a.y) > 1e-9) segs.push(lineSeg(a, b, 0, 0));
    }
    return segs.length ? [{ segs, closed: poly.closed }] : [];
}

const closesItself = (segs: Seg[]) => {
    const a = segs[0].p0, b = segs[segs.length - 1].p3;
    return Math.hypot(a.x - b.x, a.y - b.y) < 1e-9;
};

/** A contour flattened within `tol`, with the vertices where the outline has a real corner. */
function flattenStroke(c: StrokeContour, tol: number): { pts: Pt[]; corner: boolean[] } {
    const pts: Pt[] = [], corner: boolean[] = [];
    const tangentIn = (s: Seg) => { const d = { x: s.p3.x - s.p2.x, y: s.p3.y - s.p2.y }; return Math.hypot(d.x, d.y) > 1e-9 ? d : { x: s.p3.x - s.p0.x, y: s.p3.y - s.p0.y }; };
    const tangentOut = (s: Seg) => { const d = { x: s.p1.x - s.p0.x, y: s.p1.y - s.p0.y }; return Math.hypot(d.x, d.y) > 1e-9 ? d : { x: s.p3.x - s.p0.x, y: s.p3.y - s.p0.y }; };
    const isCorner = (u: Pt, v: Pt) => {
        const lu = Math.hypot(u.x, u.y), lv = Math.hypot(v.x, v.y);
        if (lu < 1e-12 || lv < 1e-12) return true;
        return (u.x * v.x + u.y * v.y) / (lu * lv) < Math.cos(1 * Math.PI / 180);
    };
    c.segs.forEach((s, k) => {
        const prev = k > 0 ? c.segs[k - 1] : (c.closed ? c.segs[c.segs.length - 1] : null);
        pts.push(s.p0);
        corner.push(prev ? isCorner(tangentIn(prev), tangentOut(s)) : true);
        if (!s.line) {
            const N = Math.max(2, Math.min(256, Math.ceil(Math.sqrt(curveDeviation(s) / tol) * 2)));
            for (let i = 1; i < N; i++) { pts.push(at(s, i / N)); corner.push(false); }
        }
    });
    if (!c.closed) { pts.push(c.segs[c.segs.length - 1].p3); corner.push(true); }
    return { pts, corner };
}

/** How far a cubic's controls stray from its chord (bounds the flattening error). */
function curveDeviation(s: Seg): number {
    const dx = s.p3.x - s.p0.x, dy = s.p3.y - s.p0.y, L = Math.hypot(dx, dy);
    const d = (p: Pt) => L < 1e-12 ? Math.hypot(p.x - s.p0.x, p.y - s.p0.y) : Math.abs((p.x - s.p0.x) * dy - (p.y - s.p0.y) * dx) / L;
    return Math.max(d(s.p1), d(s.p2), 1e-9);
}

function diskPoly(c: Pt, r: number, tol: number): Ring {
    const n = Math.max(16, Math.min(256, Math.ceil(Math.PI / Math.acos(Math.max(-1, 1 - tol / r)))));
    const ring: Ring = [];
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; ring.push([c.x + Math.cos(a) * r, c.y + Math.sin(a) * r]); }
    return ring;
}

export type StrokeJoin = 'round' | 'bevel' | 'miter';
export type StrokeCap = 'butt' | 'round' | 'square';

/**
 * The area a stroke of half-width `r` covers: per-edge quads, a join at every vertex and caps
 * at open ends — the shapes a canvas stroke draws, unioned. Joins at real corners follow
 * `join` (a miter past `miterLimit` falls back to a bevel, as canvas does); the tiny turns
 * between flattened pieces of one curve are closed with a wedge, which is exact to the
 * flattening tolerance.
 */
export function strokeRegion(contours: StrokeContour[], r: number, join: StrokeJoin, cap: StrokeCap, tol: number, miterLimit = 4): Poly[] {
    const parts: Ring[][] = [];
    for (const c of contours) {
        const { pts, corner } = flattenStroke(c, tol);
        const n = pts.length;
        if (n < 2) { if (n === 1 && cap === 'round') parts.push([diskPoly(pts[0], r, tol)]); continue; }
        const edgeCount = c.closed ? n : n - 1;
        const normals: Pt[] = [];
        for (let i = 0; i < edgeCount; i++) {
            const a = pts[i], b = pts[(i + 1) % n];
            const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
            normals.push(len < 1e-12 ? { x: 0, y: 0 } : { x: -dy / len, y: dx / len });
        }
        // The cross-section at vertex i seen from edge e: at a corner (or an open end) it is the
        // edge's own normal; inside a smooth run it is the mitred average of the two edges, so
        // neighbouring pieces share exactly the same cross-section and tile with no gaps and no
        // overlaps — which is what keeps the union robust (overlapping slivers made it throw).
        const section = (i: number, e: number): [Pt, Pt] => {
            const v = pts[i];
            const inE = c.closed ? (i - 1 + edgeCount) % edgeCount : i - 1, outE = i;
            let nx = normals[e].x, ny = normals[e].y, scale = r;
            if (!corner[i] && inE >= 0 && outE < edgeCount) {
                const mx = normals[inE].x + normals[outE].x, my = normals[inE].y + normals[outE].y, ml = Math.hypot(mx, my);
                if (ml > 1e-9) { nx = mx / ml; ny = my / ml; scale = r / Math.max(0.5, nx * normals[e].x + ny * normals[e].y); }
            }
            return [{ x: v.x + nx * scale, y: v.y + ny * scale }, { x: v.x - nx * scale, y: v.y - ny * scale }];
        };
        for (let e = 0; e < edgeCount; e++) {
            if (normals[e].x === 0 && normals[e].y === 0) continue;
            const j = (e + 1) % n;
            const [aL, aR] = section(e, e), [bL, bR] = section(j, e);
            parts.push([convexHull([aL, bL, bR, aR])]);
        }
        // Joins, at real corners only.
        for (let i = 0; i < n; i++) {
            if (!corner[i]) continue;
            const inE = c.closed ? (i - 1 + edgeCount) % edgeCount : i - 1, outE = i;
            if (inE < 0 || outE >= edgeCount) continue;
            const n1 = normals[inE], n2 = normals[outE], v = pts[i];
            const turn = n1.x * n2.y - n1.y * n2.x;
            if (Math.abs(turn) < 1e-9 && n1.x * n2.x + n1.y * n2.y > 0) continue;   // straight on
            if (join === 'round') { parts.push([diskPoly(v, r, tol)]); continue; }
            const side = turn > 0 ? -1 : 1;   // the outer side of the bend
            const a = { x: v.x + side * n1.x * r, y: v.y + side * n1.y * r };
            const b = { x: v.x + side * n2.x * r, y: v.y + side * n2.y * r };
            if (join === 'miter') {
                const mx = n1.x + n2.x, my = n1.y + n2.y, ml = Math.hypot(mx, my);
                const cosHalf = ml / 2;
                if (ml > 1e-9 && 1 / cosHalf <= miterLimit) {
                    const m = { x: v.x + side * (mx / ml) * (r / cosHalf), y: v.y + side * (my / ml) * (r / cosHalf) };
                    parts.push([convexHull([v, a, m, b])]);
                    continue;
                }
            }
            parts.push([convexHull([v, a, b])]);
        }
        // Caps.
        if (!c.closed) {
            for (const [end, dirFrom] of [[0, 1], [n - 1, n - 2]] as const) {
                const e = pts[end], f = pts[dirFrom];
                if (cap === 'round') parts.push([diskPoly(e, r, tol)]);
                else if (cap === 'square') {
                    const dx = e.x - f.x, dy = e.y - f.y, len = Math.hypot(dx, dy) || 1;
                    const ux = dx / len * r, uy = dy / len * r, nx = -uy, ny = ux;
                    parts.push([[[e.x + nx, e.y + ny], [e.x + ux + nx, e.y + uy + ny], [e.x + ux - nx, e.y + uy - ny], [e.x - nx, e.y - ny], [e.x + nx, e.y + ny]]]);
                }
            }
        }
    }
    if (!parts.length) return [];
    // Drop degenerate (zero-area) pieces, which polygon-clipping can choke on.
    const good = parts.filter(p => Math.abs(ringArea(p[0])) > 1e-12).map(snapPoly);
    if (!good.length) return [];
    let result: any;
    try { result = polygonClipping.union(good[0] as any, ...(good.slice(1) as any)); } catch { return []; }
    return dropDegenerate(result || []);
}

/** Convex hull of a few points as a closed ring (counter-clockwise), via monotone chain. */
function convexHull(pts: Pt[]): Ring {
    const p = pts.slice().sort((a, b) => a.x - b.x || a.y - b.y);
    const cross = (o: Pt, a: Pt, b: Pt) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lower: Pt[] = [], upper: Pt[] = [];
    for (const q of p) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop(); lower.push(q); }
    for (const q of p.reverse()) { while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop(); upper.push(q); }
    const hull = lower.slice(0, -1).concat(upper.slice(0, -1));
    const ring: Ring = hull.map(q => [q.x, q.y]);
    if (ring.length) ring.push([ring[0][0], ring[0][1]]);
    return ring;
}

/** Drop zero-area rings (the clipper can leave a "hole" of four identical points) and any
 *  polygon whose outer ring is gone. */
function dropDegenerate(polys: Poly[]): Poly[] {
    const out: Poly[] = [];
    for (const poly of polys) {
        if (!poly || !poly[0] || poly[0].length < 4 || Math.abs(ringArea(poly[0])) < 0.01) continue;   // slivers: invisible, and they become stray paths
        out.push([poly[0], ...poly.slice(1).filter(r => r.length >= 4 && Math.abs(ringArea(r)) >= 0.01)]);
    }
    return out;
}

function ringArea(ring: Ring): number {
    let a = 0;
    for (let i = 0; i + 1 < ring.length; i++) a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
    return a / 2;
}

/** Flattening tolerance for an outline of half-width r: fine enough that the later fit has room. */
export const outlineTolerance = (r: number) => Math.max(0.005, Math.min(0.05, r * 0.01));

/**
 * Outline Stroke: the area the element's stroke covers, with its own joins and caps
 * (`strokeLineJoin`, `strokeLineCap`, both 'round' by default as the renderer draws them).
 * Returns polygons (outer ring + holes, e.g. the inside edge of a closed loop's stroke).
 */
export function computeOutlineStroke(el: DrawingElement, radius?: number): Poly[] {
    const r = radius ?? Math.max(0.5, (el.strokeWidth || 1) / 2);
    const join = (el.strokeLineJoin as StrokeJoin) || 'round';
    const cap = (el.strokeLineCap as StrokeCap) || 'round';
    return strokeRegion(strokeContours(el), r, join, cap, outlineTolerance(r));
}

/**
 * Offset the outline by `d` (outward +, inward −), with mitred corners (Illustrator's default).
 * Built as the shape's fill grown by a stroke of width 2|d| (outward), or with that stroke
 * taken away (inward) — so holes, concave corners and inward offsets that pinch a shape in two
 * all come out right without trimming self-intersections by hand.
 * An OPEN path has no inside, so (as in Illustrator) a positive offset is the closed shape
 * running `d` away from it all round, and a negative one gives nothing.
 */
export function computeOffsetPath(el: DrawingElement, d: number, join: StrokeJoin = 'miter'): Poly[] {
    const contours = strokeContours(el);
    if (!contours.length || d === 0) return [];
    const r = Math.abs(d), tol = outlineTolerance(r);
    if (contours.every(c => !c.closed)) return d > 0 ? strokeRegion(contours, r, 'round', 'round', tol) : [];
    const closed = contours.filter(c => c.closed);
    const fill = elementToMultiPolygon(el);
    if (!fill.length) return [];
    const band = strokeRegion(closed, r, join, 'butt', tol);
    if (!band.length) return [];
    const snap = (m: Poly[]) => m.map(snapPoly);
    try {
        const res = d > 0
            ? polygonClipping.union(snap(fill) as any, snap(band) as any)
            : polygonClipping.difference(snap(fill) as any, snap(band) as any);
        return dropDegenerate((res as any) || []);
    } catch { return []; }
}

/**
 * A result polygon from Outline Stroke / Offset Path as smooth curves: each ring is fitted
 * within `tol` (Schneider), breaking at real corners (a turn over 35°: miters, bevels, cap
 * corners, where two parts of the outline meet). Offset curves of Béziers are not Béziers, so
 * a fit within a tolerance is what "exact" can mean here.
 */
export function polyToFittedSubpaths(poly: Poly, tol: number): { subpaths: PathSubpath[]; minX: number; minY: number; width: number; height: number } | null {
    const rings: PathAnchor[][] = [];
    for (const ring of poly) {
        const pts = ring.slice();
        if (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
        if (pts.length < 3) continue;
        const anchors: PathAnchor[] = pts.map(([x, y]) => ({ x, y, kind: 'corner' as const }));
        rings.push(simplifySubpath(anchors, true, tol));
    }
    if (!rings.length) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const anchors of rings) for (let i = 0; i < anchors.length; i++) {
        const a = anchors[i], b = anchors[(i + 1) % anchors.length];
        for (const p of cubicExtremes([a, { x: a.x + (a.outX ?? 0), y: a.y + (a.outY ?? 0) }, { x: b.x + (b.inX ?? 0), y: b.y + (b.inY ?? 0) }, b])) {
            minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
        }
    }
    return {
        subpaths: rings.map(anchors => ({ anchors: anchors.map(a => ({ ...a, x: a.x - minX, y: a.y - minY })), closed: true })),
        minX, minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY),
    };
}
