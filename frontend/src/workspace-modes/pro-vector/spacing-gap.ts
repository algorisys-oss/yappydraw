/**
 * The gap the Align tab's "Distribute spacing" row packs objects by, in px. A preference, not
 * part of the drawing: kept in localStorage, never in the .yappy file. Shown in the document's
 * measurement unit.
 */
import { createSignal } from "solid-js";

const KEY = 'yappy.pv.spacingGap';
export const DEFAULT_SPACING_GAP = 10;

const read = (): number => {
    try {
        const v = Number(localStorage.getItem(KEY));
        return localStorage.getItem(KEY) !== null && Number.isFinite(v) && v >= 0 ? v : DEFAULT_SPACING_GAP;
    } catch { return DEFAULT_SPACING_GAP; }
};

const [spacingGap, setGapSignal] = createSignal<number>(read());

export { spacingGap };

/** Set the gap (px). False for a negative or non-finite value (nothing changes). */
export function setSpacingGap(px: number): boolean {
    if (typeof px !== 'number' || !Number.isFinite(px) || px < 0) return false;
    setGapSignal(px);
    try { localStorage.setItem(KEY, String(px)); } catch { /* ignore */ }
    return true;
}
