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
import type { DrawingElement } from '../types';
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

function circleRing(c: Pt, r: number, n = 16): Ring {
    const ring: Ring = [];
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; ring.push([c.x + Math.cos(a) * r, c.y + Math.sin(a) * r]); }
    return ring;
}

/** Minkowski stroke outline: union of segment rects + vertex disks. Returns polygons
 *  (outer ring + any holes, e.g. the inner edge of a thin closed-loop stroke). */
export function computeOutlineStroke(el: DrawingElement, radius?: number): Poly[] {
    const poly = samplePathPolyline(el);
    if (!poly) return [];
    const r = radius ?? Math.max(0.5, (el.strokeWidth || 1) / 2);
    const { pts, closed } = poly;
    const parts: Ring[][] = [];
    const segCount = closed ? pts.length : pts.length - 1;
    for (let i = 0; i < segCount; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const dx = b.x - a.x, dy = b.y - a.y; const len = Math.hypot(dx, dy) || 1;
        const nx = (-dy / len) * r, ny = (dx / len) * r;
        parts.push([[[a.x + nx, a.y + ny], [b.x + nx, b.y + ny], [b.x - nx, b.y - ny], [a.x - nx, a.y - ny], [a.x + nx, a.y + ny]]]);
    }
    for (const p of pts) parts.push([circleRing(p, r, 16)]); // round joins + caps
    if (parts.length === 0) return [];
    let result: any;
    const snapped = parts.map(snapPoly);
    try { result = polygonClipping.union(snapped[0] as any, ...(snapped.slice(1) as any)); } catch { return []; }
    return (result || []).filter((poly2: Poly) => poly2 && poly2[0] && poly2[0].length >= 4);
}

/**
 * Offset the outline by `d` (outward +, inward −); cleaned via union. Returns polygons.
 * An OPEN path has no inside, so (as in Illustrator) a positive offset is the closed shape
 * running `d` away from it all round, and a negative one gives nothing.
 */
export function computeOffsetPath(el: DrawingElement, d: number): Poly[] {
    const poly = samplePathPolyline(el);
    if (!poly) return [];
    if (!poly.closed) return d > 0 ? computeOutlineStroke(el, d) : [];
    if (poly.pts.length < 3) return [];
    const pts = poly.pts;
    const n = pts.length;
    const norm = (x: number, y: number) => { const l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l }; };
    // Orient so positive `d` always grows the outline outward, regardless of winding.
    let area = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a.x * b.y - b.x * a.y; }
    const dd = area > 0 ? -d : d;
    const out: Ring = [];
    for (let i = 0; i < n; i++) {
        const prev = pts[(i - 1 + n) % n], cur = pts[i], next = pts[(i + 1) % n];
        const e1 = norm(cur.x - prev.x, cur.y - prev.y); const n1 = { x: -e1.y, y: e1.x };
        const e2 = norm(next.x - cur.x, next.y - cur.y); const n2 = { x: -e2.y, y: e2.x };
        let mx = n1.x + n2.x, my = n1.y + n2.y; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
        const cosHalf = Math.max(0.25, mx * n1.x + my * n1.y); // clamp miter spikes
        const miter = 1 / cosHalf;
        out.push([cur.x + mx * dd * miter, cur.y + my * dd * miter]);
    }
    out.push([out[0][0], out[0][1]]);
    let result: any;
    try { result = polygonClipping.union(snapPoly([out]) as any); } catch { return [[[...out]]]; }
    return (result || []).filter((poly2: Poly) => poly2 && poly2[0] && poly2[0].length >= 4);
}
