/**
 * Nudge distances: how far an arrow key moves the selection (Settings → Input). Pure, no store.
 *
 * Three steps, as in TraceDraw, Illustrator and Inkscape: the arrow alone, Shift+arrow (large)
 * and Ctrl/Cmd+arrow (fine). Stored in world px, the canvas's own unit, and shown in the user's
 * measurement unit by the Settings dialog.
 */
export type NudgeKind = 'normal' | 'large' | 'fine';

export const NUDGE_DEFAULTS: Readonly<Record<NudgeKind, number>> = { normal: 1, large: 10, fine: 0.1 };
export const NUDGE_MIN = 0.001;
export const NUDGE_MAX = 1000;

/** The settings keys that hold each step. */
export const NUDGE_KEYS = { normal: 'nudgeStep', large: 'nudgeStepLarge', fine: 'nudgeStepFine' } as const;

/** A positive, finite step in [NUDGE_MIN, NUDGE_MAX]; anything else gives the default. */
export function clampNudge(n: unknown, kind: NudgeKind): number {
    const v = typeof n === 'number' ? n : typeof n === 'string' && n.trim() !== '' ? Number(n) : NaN;
    if (!Number.isFinite(v) || v <= 0) return NUDGE_DEFAULTS[kind];
    return Math.min(NUDGE_MAX, Math.max(NUDGE_MIN, v));
}

/** The step for `kind` from the settings (missing or invalid → the default). */
export function nudgeStep(settings: Partial<Record<(typeof NUDGE_KEYS)[NudgeKind], number>> | undefined, kind: NudgeKind): number {
    return clampNudge(settings?.[NUDGE_KEYS[kind]], kind);
}

/**
 * The move an arrow key asks for: Shift = large, Ctrl/Cmd = fine, otherwise the normal step.
 * Null for any other key, and with Alt held (Alt+arrow is taken elsewhere).
 */
export function arrowNudge(
    e: { key: string; shiftKey: boolean; ctrlKey: boolean; metaKey: boolean; altKey: boolean },
    settings: Parameters<typeof nudgeStep>[0],
): { dx: number; dy: number } | null {
    const dir = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key];
    if (!dir || e.altKey) return null;
    const step = nudgeStep(settings, e.ctrlKey || e.metaKey ? 'fine' : e.shiftKey ? 'large' : 'normal');
    return { dx: dir[0] * step + 0, dy: dir[1] * step + 0 };   // + 0: no -0
}
