/**
 * Bend a path segment by dragging it (the Node tool): the point of the segment you grabbed
 * follows the pointer, and the segment's two handles move to make that so. Pure, no store.
 *
 * The weighting is Inkscape's (`CurveDragPoint::dragged`, "Magic Bezier Drag Equations"): a
 * grab near one end moves mostly that end's handle, a grab in the middle shares the move
 * between both. Moving P1 by o0 and P2 by o1 moves B(t) by 3t(1-t)²·o0 + 3t²(1-t)·o1, and the
 * offsets below make that exactly the drag: (1-w)·d + w·d = d.
 */
export interface Pt { x: number; y: number }

/** Keep the grab away from the very ends, where the offsets would grow without bound. */
export const BEND_T_MIN = 0.1;
export const BEND_T_MAX = 0.9;

/** How much of the drag the far handle (P2) takes: 0 near P0, 1 near P3, ½ in the middle. */
export function bendWeight(t: number): number {
    if (t <= 1 / 6) return 0;
    if (t <= 0.5) return Math.pow((6 * t - 1) / 2, 3) / 2;
    if (t <= 5 / 6) return (1 - Math.pow((6 * (1 - t) - 1) / 2, 3)) / 2 + 0.5;
    return 1;
}

/**
 * New control points for the cubic P0 P1 P2 P3 so that its point at `t` moves by (dx, dy).
 * The end points do not move. A straight segment is a cubic with P1 = P0 and P2 = P3.
 */
export function bendSegment(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number, dx: number, dy: number): { p1: Pt; p2: Pt } {
    void p0; void p3;
    const tt = Math.min(BEND_T_MAX, Math.max(BEND_T_MIN, Number.isFinite(t) ? t : 0.5));
    const w = bendWeight(tt);
    const k0 = (1 - w) / (3 * tt * (1 - tt) * (1 - tt));
    const k1 = w / (3 * tt * tt * (1 - tt));
    return {
        p1: { x: p1.x + k0 * dx, y: p1.y + k0 * dy },
        p2: { x: p2.x + k1 * dx, y: p2.y + k1 * dy },
    };
}

/** The point of a cubic at t. */
export function cubicAt(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
    const mt = 1 - t;
    const a = mt * mt * mt, b = 3 * mt * mt * t, c = 3 * mt * t * t, d = t * t * t;
    return { x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c * p2.y + d * p3.y };
}
