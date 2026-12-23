/**
 * Shapes for the Select tool group's area selections. Pure, no store.
 *
 * Every non-box shape becomes a polygon and goes through the same "centre inside" test the
 * freehand lasso always used, so Ellipse, Lasso and Polygon lasso agree about what they catch.
 */
export interface Pt { x: number; y: number }

/**
 * The ellipse marquee dragged from (x0, y0) to (x1, y1), as a polygon. `circle` (Shift) makes it
 * round, using the larger side; `fromCentre` (Alt) grows it out from the press point.
 */
export function ellipsePolygon(x0: number, y0: number, x1: number, y1: number,
    opts: { circle?: boolean; fromCentre?: boolean; segments?: number } = {}): Pt[] {
    let dx = x1 - x0, dy = y1 - y0;
    if (opts.circle) {
        const m = Math.max(Math.abs(dx), Math.abs(dy));
        dx = Math.sign(dx || 1) * m; dy = Math.sign(dy || 1) * m;
    }
    const cx = opts.fromCentre ? x0 : x0 + dx / 2;
    const cy = opts.fromCentre ? y0 : y0 + dy / 2;
    const rx = Math.abs(opts.fromCentre ? dx : dx / 2);
    const ry = Math.abs(opts.fromCentre ? dy : dy / 2);
    const n = Math.max(8, opts.segments ?? 64);
    const out: Pt[] = [];
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        out.push({ x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) });
    }
    return out;
}

/**
 * The polygon lasso in progress: one vertex per click. Kept here, outside the pointer state,
 * because it spans several presses (the pointer state is reset on every release).
 */
let poly: Pt[] | null = null;
export const polygonLassoActive = (): boolean => poly !== null;
export const polygonLassoVertices = (): Pt[] => (poly ? [...poly] : []);
export const startPolygonLasso = (p: Pt): void => { poly = [p]; };
export const addPolygonLassoVertex = (p: Pt): void => { if (poly) poly.push(p); };
/** Drop the last vertex (Backspace). Dropping the only one cancels. */
export const undoPolygonLassoVertex = (): void => {
    if (!poly) return;
    poly.pop();
    if (poly.length === 0) poly = null;
};
/** End the polygon and hand back its vertices (empty when none was in progress). */
export const takePolygonLasso = (): Pt[] => { const v = poly ?? []; poly = null; return v; };
export const cancelPolygonLasso = (): void => { poly = null; };

/** True when `p` is within `tol` of the first vertex: a click there closes the polygon. */
export const closesPolygon = (p: Pt, tol: number): boolean =>
    !!poly && poly.length >= 3 && Math.hypot(p.x - poly[0].x, p.y - poly[0].y) <= tol;

/** What to draw while placing points: the vertices so far, then the pointer. */
export const polygonLassoPreview = (cursor: Pt): Pt[] => (poly ? [...poly, cursor] : []);
