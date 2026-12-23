/**
 * Repeat (Ctrl+R): do the last move, turn, resize or style change again, to whatever is
 * selected now. TraceDraw's Edit ▸ Repeat; Inkscape and CorelDRAW have the same command.
 *
 * Unlike Transform Again (Ctrl+Shift+D), which makes a COPY and moves that, Repeat changes the
 * selection itself: select another shape and press Ctrl+R to give it the same nudge, turn, size
 * change or colour. Each press is one undo step.
 */
import { store, pushToHistory, setElementTransform, moveSelectedElements, applyLastStyleEditTo, hasRepeatableStyleEdit } from './app-store';
import { lastRepeat, recordRepeat, withRepeatMuted, type RepeatAction } from './repeat-record';
import { selectionBounds, rotatePatches, scalePatches, type FramePatch } from '../workspace-modes/pro-vector/selection-math';
import type { DrawingElement } from '../types';
import { showToast } from '../components/toast';
import { t } from '../i18n';

export type RepeatResult = 'done' | 'nothing-recorded' | 'no-selection' | 'no-change';

const selected = (): DrawingElement[] => {
    const ids = new Set(store.selection);
    return store.elements.filter(e => ids.has(e.id) && !e.locked);
};

const apply = (patches: FramePatch[]): boolean => {
    if (!patches.length) return false;
    pushToHistory();
    for (const p of patches) setElementTransform(p.id, p.patch);
    return true;
};

/** What Repeat would do now, for menus and tooltips. Null when there is nothing to repeat. */
export const repeatableAction = (): RepeatAction | null => {
    const a = lastRepeat();
    if (a?.kind === 'style' && !hasRepeatableStyleEdit()) return null;
    return a;
};

/** Repeat the last action on the current selection. */
export function repeatLastAction(): RepeatResult {
    const a = repeatableAction();
    if (!a) return 'nothing-recorded';
    const els = selected();
    if (!els.length) return 'no-selection';
    return withRepeatMuted(() => {
        switch (a.kind) {
            case 'move':
                moveSelectedElements(a.dx, a.dy, true);
                return 'done';
            case 'rotate': {
                const b = selectionBounds(els as any);
                return b && apply(rotatePatches(els as any, b, a.angle)) ? 'done' : 'no-change';
            }
            case 'scale': {
                const b = selectionBounds(els as any);
                if (!b) return 'no-change';
                const size = {
                    width: b.width > 0 ? b.width * a.sx : undefined,
                    height: b.height > 0 ? b.height * a.sy : undefined,
                };
                return apply(scalePatches(els as any, b, size, false, { fx: a.fx, fy: a.fy })) ? 'done' : 'no-change';
            }
            case 'style':
                return applyLastStyleEditTo(els.map(e => e.id)) > 0 ? 'done' : 'no-change';
        }
    });
}

// ── Canvas gestures: work out what a drag did ─────────────────────────────────────────────

interface Frame { id: string; x: number; y: number; width: number; height: number; angle?: number }
const frameOf = (e: DrawingElement): Frame => ({ id: e.id, x: e.x, y: e.y, width: e.width, height: e.height, angle: e.angle || 0 });
const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));

/**
 * What a drag did to the selection, from its frames before and after: a move (every frame
 * shifted by one amount), a turn (every frame turned by one angle, sizes kept) or a resize
 * (sizes changed, angles kept). Null for anything else (a node edit, a curve handle, a mix),
 * so Repeat never replays a gesture it would get wrong.
 */
export function classifyGesture(before: Frame[], after: Frame[]): RepeatAction | null {
    if (!before.length || before.length !== after.length) return null;
    const byId = new Map(after.map(f => [f.id, f]));
    const pairs = before.map(b => [b, byId.get(b.id)] as const);
    if (pairs.some(([, a]) => !a)) return null;
    const P = pairs as ReadonlyArray<readonly [Frame, Frame]>;
    const sameSize = P.every(([b, a]) => near(a.width, b.width) && near(a.height, b.height));
    const dAngle = (a: Frame, b: Frame) => (a.angle || 0) - (b.angle || 0);
    const sameAngle = P.every(([b, a]) => near(dAngle(a, b), 0, 1e-9));
    if (sameSize && sameAngle) {
        const dx = P[0][1].x - P[0][0].x, dy = P[0][1].y - P[0][0].y;
        if (!P.every(([b, a]) => near(a.x - b.x, dx, 1e-6) && near(a.y - b.y, dy, 1e-6))) return null;
        return Math.hypot(dx, dy) > 1e-6 ? { kind: 'move', dx, dy } : null;
    }
    if (sameSize) {
        const turn = dAngle(P[0][1], P[0][0]);
        return P.every(([b, a]) => near(dAngle(a, b), turn, 1e-9)) ? { kind: 'rotate', angle: turn } : null;
    }
    if (!sameAngle) return null;
    const b0 = selectionBounds(before as any), b1 = selectionBounds(after as any);
    if (!b0 || !b1 || !(b0.width > 0) || !(b0.height > 0)) return null;
    const sx = b1.width / b0.width, sy = b1.height / b0.height;
    if (![sx, sy].every(v => Number.isFinite(v) && v > 0)) return null;
    // The reference point is the side that stayed put: the left edge for a drag on the right
    // handle, the right edge for the left handle, the centre when both moved (Alt-resize).
    const tol = 0.5;
    const ref = (lo0: number, hi0: number, lo1: number, hi1: number): 0 | 0.5 | 1 =>
        Math.abs(lo1 - lo0) <= tol ? 0 : Math.abs(hi1 - hi0) <= tol ? 1 : 0.5;
    return {
        kind: 'scale', sx, sy,
        fx: ref(b0.x, b0.x + b0.width, b1.x, b1.x + b1.width),
        fy: ref(b0.y, b0.y + b0.height, b1.y, b1.y + b1.height),
    };
}

const RESIZE_HANDLES = new Set(['tl', 'tr', 'br', 'bl', 'tm', 'rm', 'bm', 'lm']);
let gestureStart: { frames: Frame[]; expect: RepeatAction['kind'] } | null = null;

/**
 * Canvas pointer-down on the Select tool, after it has updated the selection. `handle` is the
 * handle grabbed (null for the body of the selection). Only a body drag (move), the rotate
 * handle (turn) and the eight box handles (resize) are recorded; anchors, curve handles, table
 * edges and the rest are not, so a node edit never replays as a "resize".
 */
export function beginRepeatGesture(handle: string | null | undefined): void {
    const expect: RepeatAction['kind'] | null = !handle ? 'move' : handle === 'rotate' ? 'rotate'
        : RESIZE_HANDLES.has(handle) ? 'scale' : null;
    gestureStart = expect ? { frames: selected().map(frameOf), expect } : null;
}

/** Canvas pointer-up: record the drag for Repeat if it moved, turned or resized the selection. */
export function endRepeatGesture(): void {
    const g = gestureStart; gestureStart = null;
    if (!g?.frames.length) return;
    const ids = new Set(store.selection);
    // The selection changed (an Alt-drag copy, a click elsewhere): not a repeatable edit.
    if (g.frames.length !== ids.size || g.frames.some(f => !ids.has(f.id))) return;
    const a = classifyGesture(g.frames, selected().map(frameOf));
    if (a && a.kind === g.expect) recordRepeat(a);
}

/** Ctrl+R, the command palette and the context menu: Repeat, saying why when it does nothing. */
export function runRepeatLastAction(): RepeatResult {
    const r = repeatLastAction();
    if (r === 'nothing-recorded') showToast(t('commands.action-repeat-last-nothing'), 'info');
    else if (r === 'no-change') showToast(t('commands.action-repeat-last-no-change'), 'info');
    return r;
}
