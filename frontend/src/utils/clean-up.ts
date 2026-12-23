import type { DrawingElement } from '../types';

/**
 * What Object ▸ Path ▸ Clean Up removes. Pure, no store.
 *
 * A stray point is an element with no extent, or a path/polyline with fewer than two vertices.
 * Vertices are counted from WHERE THE SHAPE KEEPS THEM: a Pen path keeps anchors
 * (`pathAnchors`, or `pathSubpaths` for a compound path) and has no `points` at all, and
 * `points` may be `{x,y}` objects or a flat `[x, y, x, y…]` list. Counting `points` alone
 * deleted every Pen path (#533).
 */
export function vertexCount(e: DrawingElement): number {
    const pts = e.points as unknown[] | undefined;
    const fromPoints = !pts ? 0 : (typeof pts[0] === 'number' || e.pointsEncoding === 'flat') ? Math.floor(pts.length / 2) : pts.length;
    const fromAnchors = e.pathSubpaths?.length
        ? e.pathSubpaths.reduce((n, sp) => n + (sp.anchors?.length ?? 0), 0)
        : (e.pathAnchors?.length ?? 0);
    return Math.max(fromPoints, fromAnchors);
}

export function isStrayPoint(e: DrawingElement): boolean {
    if (Math.abs(e.width) < 0.5 && Math.abs(e.height) < 0.5) return true;
    return (e.type === 'path' || e.type === 'polyline') && vertexCount(e) < 2;
}

export function isEmptyText(e: DrawingElement): boolean {
    return e.type === 'text' && !(e.containerText && e.containerText.trim()) && !(e.text && String(e.text).trim());
}

/**
 * Shapes drawn only by their fill and stroke. "Unpainted" is judged for these alone: an image,
 * video, chart, table, symbol instance or icon draws its own content, so no fill and no stroke
 * does not make it invisible, and Clean Up must not delete it.
 */
const PAINT_ONLY = new Set<string>([
    'rectangle', 'circle', 'ellipse', 'diamond', 'triangle', 'rightTriangle', 'pentagon', 'hexagon',
    'septagon', 'octagon', 'parallelogram', 'trapezoid', 'polygon', 'star', 'capsule',
    'path', 'line', 'arrow', 'polyline', 'bezier', 'freehand', 'pencil',
]);

/** A plain shape with no fill, no stroke, no image fill and no text: nothing of it is drawn. */
export function isUnpainted(e: DrawingElement): boolean {
    if (!PAINT_ONLY.has(e.type)) return false;
    const noFill = !e.backgroundColor || e.backgroundColor === 'transparent' || e.backgroundColor === 'none';
    const noStroke = !e.strokeColor || e.strokeColor === 'transparent' || e.strokeColor === 'none' || (e.strokeWidth ?? 0) <= 0;
    const noImage = !e.backgroundImage;
    const noText = !(e.containerText && e.containerText.trim()) && !(e.text && String(e.text).trim());
    return noFill && noStroke && noImage && noText;
}

export const isCleanUpTarget = (e: DrawingElement): boolean =>
    !e.locked && (isEmptyText(e) || isStrayPoint(e) || isUnpainted(e));
