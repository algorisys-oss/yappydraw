/**
 * Preview bounds — whether Pro Vector's X/Y/W/H (and its Align/Distribute) count the stroke.
 * Off = geometric bounds (the outline only, Illustrator's default). A preference of this
 * browser in localStorage, never part of the .yappy file.
 */
import { createSignal } from "solid-js";

const KEY = 'yappy.pv.previewBounds';

const read = (): boolean => {
    try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
};

const [previewBounds, setSignal] = createSignal<boolean>(read());

export { previewBounds };

/** Turn preview bounds on or off. */
export function setPreviewBounds(on: boolean) {
    const v = !!on;
    setSignal(v);
    try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* ignore */ }
}
