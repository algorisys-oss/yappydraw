/**
 * Pro Vector's transform actions on the current selection — shared by the selection controls
 * bar and the keyboard, so a button and its key always do the same thing. Component-free, so
 * the keymap (and its tests) can use them without a DOM.
 *
 * Each action is one undo step.
 */
import { store, pushToHistory, setElementTransform } from "../../store/app-store";
import {
    selectionBounds, rotatePatches, rotate90Patches, scaleAboutCentrePatches, stepScaleFactor,
    type Box, type FramePatch,
} from "./selection-math";

/** The keyboard's rotation step: 15°. */
export const ROTATE_STEP = Math.PI / 12;
/** The keyboard's scale step: the selection's larger side grows or shrinks by this many px. */
export const SCALE_STEP_PX = 2;

export function selectedElements() {
    const ids = new Set(store.selection);
    return store.elements.filter(e => ids.has(e.id));
}

export function currentBounds(): Box | null {
    return selectionBounds(selectedElements() as any);
}

/** Apply patches as ONE undo step. False when there was nothing to do. */
export function applyPatches(patches: FramePatch[]): boolean {
    if (!patches.length) return false;
    pushToHistory();
    for (const p of patches) setElementTransform(p.id, p.patch);
    return true;
}

/** Turn the selection about its centre. `angle` in radians, positive = clockwise on screen. */
export function rotateSelection(angle: number): boolean {
    const b = currentBounds();
    return !!b && applyPatches(rotatePatches(selectedElements() as any, b, angle));
}

/** Quarter turn — exact, so four of them land back where they started. */
export function rotateSelection90(dir: 1 | -1): boolean {
    const b = currentBounds();
    return !!b && applyPatches(rotate90Patches(selectedElements() as any, b, dir));
}

/** Grow (`stepPx` > 0) or shrink the selection about its centre, keeping its proportions. */
export function scaleSelectionBy(stepPx: number): boolean {
    const b = currentBounds();
    const f = b ? stepScaleFactor(b, stepPx) : null;
    return !!b && f !== null && applyPatches(scaleAboutCentrePatches(selectedElements() as any, b, f));
}
