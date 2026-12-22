/**
 * Live corner rounding for polygonal shapes: triangles, the regular polygons, parallelograms,
 * trapezoids, stars and bursts.
 *
 * `cornerRoundness` is a PERCENT of the shorter side, like a rectangle's `borderRadius`, so a
 * rounded star keeps its look when resized. It is a field of its own, not `borderRadius`:
 * every new element copies the default styles, which carry `borderRadius: 9`, so existing
 * drawings are full of polygons with that value set and sharp corners on screen. Reading it
 * here would round them all on the next open.
 *
 * The rounding is the Live Corners fillet (`path-corners`), applied to the shape's own
 * points, in the corner shape `cornerStyle` picks. Absent or 0 means sharp, exactly as before.
 */
import type { CornerStyle, DrawingElement, PathAnchor } from '../types';
import { rectCornerStyle } from './corner-radius';
import { anchorsToPathData } from './math/path-utils';
import { filletAnchors } from './path-corners';

/** Shapes whose corners `cornerRoundness` rounds. */
export const ROUNDABLE_POLYGON_TYPES: ReadonlySet<string> = new Set([
    'triangle', 'rightTriangle', 'hexagon', 'octagon', 'pentagon', 'septagon', 'polygon',
    'parallelogram', 'trapezoid', 'star', 'burst',
]);

/** The corner size in px for this element, or 0 when it is not rounded. */
export function polygonCornerPx(el: Partial<DrawingElement> | null | undefined): number {
    if (!el || !el.type || !ROUNDABLE_POLYGON_TYPES.has(el.type)) return 0;
    const pct = el.cornerRoundness;
    if (!(typeof pct === 'number' && pct > 0)) return 0;
    const shorter = Math.min(Math.abs(el.width ?? 0), Math.abs(el.height ?? 0));
    return shorter * Math.min(50, pct) / 100;
}

/** The polygon's corners as Live Corner anchors: each carries the radius and the shape. */
export function polygonCornerAnchors(points: { x: number; y: number }[], radius: number, style: CornerStyle): PathAnchor[] {
    return points.map(p => {
        const a: PathAnchor = { x: p.x, y: p.y, kind: 'corner', cornerRadius: radius };
        if (style !== 'round') a.cornerStyle = style;
        return a;
    });
}

/** SVG path of the rounded polygon, or null when the element is not rounded. */
export function roundedPolygonPath(el: Partial<DrawingElement>, points: { x: number; y: number }[]): string | null {
    const r = polygonCornerPx(el);
    if (!(r > 0) || points.length < 3) return null;
    return anchorsToPathData(polygonCornerAnchors(points, r, rectCornerStyle(el)), true);
}

/** The rounded outline as plain anchors (curves explicit), for renderers that trace it. */
export function roundedPolygonOutline(el: Partial<DrawingElement>, points: { x: number; y: number }[]): PathAnchor[] | null {
    const r = polygonCornerPx(el);
    if (!(r > 0) || points.length < 3) return null;
    return filletAnchors(polygonCornerAnchors(points, r, rectCornerStyle(el)), true);
}
