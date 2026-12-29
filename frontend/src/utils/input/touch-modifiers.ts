/**
 * Shift, Alt and Ctrl for hands without a keyboard (the touch bar's keys). Hold one while the other
 * hand draws, or tap it to keep it down until the next tap. While any is down, pointer events are
 * marked with it before any tool sees them, so tools need no code of their own. With none down no
 * listener is attached, so drawing costs nothing extra.
 */
import { createSignal } from 'solid-js';

export type Modifier = 'shift' | 'alt' | 'ctrl';
export const MODIFIERS: Modifier[] = ['shift', 'alt', 'ctrl'];

const [down, setDown] = createSignal<readonly Modifier[]>([]);
export const modifierDown = (m: Modifier): boolean => down().includes(m);

const EVENTS = ['pointerdown', 'pointermove', 'pointerup', 'mousedown', 'mousemove', 'mouseup', 'click', 'dblclick'];
const opts = { capture: true, passive: true } as const;

const mark = (e: Event) => {
    if ((e.target as Element | null)?.closest?.('.touch-bar')) return;
    for (const m of down()) Object.defineProperty(e, `${m}Key`, { value: true, configurable: true });
};

export function setModifier(m: Modifier, on: boolean): void {
    if (modifierDown(m) === on) return;
    const before = down().length;
    setDown(on ? [...down(), m] : down().filter(x => x !== m));
    if (!before) for (const n of EVENTS) window.addEventListener(n, mark, opts);
    else if (!down().length) for (const n of EVENTS) window.removeEventListener(n, mark, opts);
}

export const releaseModifiers = (): void => { for (const m of MODIFIERS) setModifier(m, false); };
