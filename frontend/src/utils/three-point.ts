/**
 * 3-point rectangle and ellipse (TraceDraw's tools): drag a base line, then click a third point.
 * Pure: points in world space, result as the element's unrotated box + rotation (radians,
 * about the box centre, as every element stores it).
 *
 * - Rectangle: the base is one side; the third point sets the height (either side of it).
 * - Ellipse: the base is an axis from end to end, through the centre; the third point sets
 *   half the other axis, so the ellipse grows to both sides of the base alike.
 */
export interface Pt { x: number; y: number }
export interface Box { x: number; y: number; width: number; height: number; angle: number }

/** The base end, turned to steps of `stepDeg` about `a` (Ctrl while dragging the base). */
export function constrainBase(a: Pt, b: Pt, stepDeg = 15): Pt {
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const step = (stepDeg * Math.PI) / 180;
    const ang = Math.round(Math.atan2(b.y - a.y, b.x - a.x) / step) * step;
    return { x: a.x + len * Math.cos(ang), y: a.y + len * Math.sin(ang) };
}

/** Signed distance of `c` from the base line a→b (positive on the side +90° from the base, y down). */
function offsetFromBase(a: Pt, b: Pt, c: Pt): { u: Pt; n: Pt; len: number; h: number } {
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const u = len > 0 ? { x: (b.x - a.x) / len, y: (b.y - a.y) / len } : { x: 1, y: 0 };
    const n = { x: -u.y, y: u.x };
    return { u, n, len, h: (c.x - a.x) * n.x + (c.y - a.y) * n.y };
}

const boxAt = (cx: number, cy: number, w: number, h: number, angle: number): Box =>
    ({ x: cx - w / 2, y: cy - h / 2, width: w, height: h, angle });

/** The rectangle with side a→b and its opposite side through the line of `c`. */
export function threePointRect(a: Pt, b: Pt, c: Pt): Box {
    const { u, n, len, h } = offsetFromBase(a, b, c);
    const cx = (a.x + b.x) / 2 + (n.x * h) / 2, cy = (a.y + b.y) / 2 + (n.y * h) / 2;
    return boxAt(cx, cy, len, Math.abs(h), Math.atan2(u.y, u.x));
}

/** The ellipse with axis a→b and the other half-axis reaching the line of `c`. */
export function threePointEllipse(a: Pt, b: Pt, c: Pt): Box {
    const { u, len, h } = offsetFromBase(a, b, c);
    return boxAt((a.x + b.x) / 2, (a.y + b.y) / 2, len, Math.abs(h) * 2, Math.atan2(u.y, u.x));
}

/** Ctrl with the 3-point ellipse: a circle round `a`, the base its radius. */
export function circleAround(a: Pt, b: Pt): Box {
    const r = Math.hypot(b.x - a.x, b.y - a.y);
    return boxAt(a.x, a.y, r * 2, r * 2, Math.atan2(b.y - a.y, b.x - a.x));
}

/** The corners of a box in world space (for tests and previews), clockwise from top-left. */
export function boxCorners(bx: Box): Pt[] {
    const cx = bx.x + bx.width / 2, cy = bx.y + bx.height / 2, cos = Math.cos(bx.angle), sin = Math.sin(bx.angle);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => {
        const lx = (sx * bx.width) / 2, ly = (sy * bx.height) / 2;
        return { x: cx + lx * cos - ly * sin, y: cy + lx * sin + ly * cos };
    });
}
