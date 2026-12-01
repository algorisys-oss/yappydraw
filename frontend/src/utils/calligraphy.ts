/**
 * Calligraphic nib for the ink brush — Illustrator's Calligraphic brush (angle + roundness) and
 * Inkscape's Calligraphy tool. A flat nib held at `nibAngle` draws its full width when the stroke
 * runs across the nib and only `roundness` of it when the stroke runs along the nib's edge.
 *
 * Off unless `nibRoundness` is set below 100, so every existing stroke draws as before.
 */

/** Width multiplier (roundness…1) for a stroke heading (dx, dy) with the nib at `angleDeg`. */
export function nibFactor(dx: number, dy: number, angleDeg: number | undefined, roundnessPct: number | undefined): number {
    const round = roundnessPct === undefined || !Number.isFinite(roundnessPct) ? 1 : Math.max(0, Math.min(100, roundnessPct)) / 100;
    if (round >= 1) return 1;
    const len = Math.hypot(dx, dy);
    if (len < 1e-9) return 1;
    // Screen angles: y points down, so a nib "at 45°" leans up-right like a pen held for writing.
    const nib = -((Number(angleDeg) || 0) * Math.PI) / 180;
    const dir = Math.atan2(dy, dx);
    return round + (1 - round) * Math.abs(Math.sin(dir - nib));
}

/** True when the element has a nib that changes how it draws. */
export const hasNib = (el: { nibRoundness?: number }): boolean =>
    typeof el.nibRoundness === 'number' && Number.isFinite(el.nibRoundness) && el.nibRoundness < 100;
