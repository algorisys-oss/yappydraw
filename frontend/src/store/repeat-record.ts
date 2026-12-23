/**
 * What Repeat (Ctrl+R) would do: the last move, turn, resize or style change made to a
 * selection. Import-free, so the store, the canvas and the Pro Vector actions can all record
 * into it without an import cycle. `store/repeat.ts` replays it.
 *
 * Only the KIND and the amounts are kept, never ids: Repeat applies them to whatever is
 * selected when it is pressed (TraceDraw's Edit ▸ Repeat, Inkscape's "repeat last").
 */
export type RepeatAction =
    /** Moved by (dx, dy) world units. */
    | { kind: 'move'; dx: number; dy: number }
    /** Turned by `angle` radians (clockwise on screen) about the selection's centre. */
    | { kind: 'rotate'; angle: number }
    /** Scaled by (sx, sy) about a reference point of the selection's box (fx/fy 0, 0.5 or 1). */
    | { kind: 'scale'; sx: number; sy: number; fx: 0 | 0.5 | 1; fy: 0 | 0.5 | 1 }
    /** A style change; the keys and values come from the store's last style edit. */
    | { kind: 'style' };

let last: RepeatAction | null = null;
let muted = 0;

/** Remember `a` as the action Repeat replays (ignored while Repeat itself is running). */
export function recordRepeat(a: RepeatAction): void {
    if (muted > 0) return;
    if (a.kind === 'move' && !(Math.abs(a.dx) > 1e-6 || Math.abs(a.dy) > 1e-6)) return;
    if (a.kind === 'rotate' && !(Math.abs(a.angle) > 1e-9)) return;
    if (a.kind === 'scale' && Math.abs(a.sx - 1) < 1e-6 && Math.abs(a.sy - 1) < 1e-6) return;
    last = a;
}

export const lastRepeat = (): RepeatAction | null => last;

/** Run `fn` without recording: Repeat replaying a move must not re-record it as a new one. */
export function withRepeatMuted<T>(fn: () => T): T {
    muted++;
    try { return fn(); } finally { muted--; }
}

/** Forget the last action (a new document, or tests). */
export function clearRepeat(): void { last = null; }
