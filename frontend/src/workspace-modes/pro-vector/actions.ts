/**
 * Pro Vector's transform actions on the current selection — shared by the selection controls
 * bar and the keyboard, so a button and its key always do the same thing. Component-free, so
 * the keymap (and its tests) can use them without a DOM.
 *
 * Each action is one undo step.
 */
import { store, pushToHistory, setElementTransform, updateElement, cloneSelectionInPlace, normalizePathElement, setSelectedTool, exitAllToolModes } from "../../store/app-store";
import { alignNodes, type NodeAlignMode } from "./node-align";
import { recordRepeat } from "../../store/repeat-record";
import { currentRefPoint } from "./ref-point";
import { supporting } from "./stroke-props";
import type { DrawingElement } from "../../types";
import { previewBounds } from "./preview-bounds";
import {
    selectionBounds, rotatePatches, rotate90Patches, scaleAboutCentrePatches, stepScaleFactor,
    transformEachPatches, type Box, type FramePatch, type EachSpec,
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
    const ok = !!b && applyPatches(rotatePatches(selectedElements() as any, b, angle));
    if (ok) recordRepeat({ kind: 'rotate', angle });
    return ok;
}

/** Quarter turn — exact, so four of them land back where they started. */
export function rotateSelection90(dir: 1 | -1): boolean {
    const b = currentBounds();
    const ok = !!b && applyPatches(rotate90Patches(selectedElements() as any, b, dir));
    if (ok) recordRepeat({ kind: 'rotate', angle: dir * Math.PI / 2 });
    return ok;
}

/** Grow (`stepPx` > 0) or shrink the selection about its centre, keeping its proportions. */
export function scaleSelectionBy(stepPx: number): boolean {
    const b = currentBounds();
    const f = b ? stepScaleFactor(b, stepPx) : null;
    const ok = !!b && f !== null && applyPatches(scaleAboutCentrePatches(selectedElements() as any, b, f));
    if (ok) recordRepeat({ kind: 'scale', sx: f!, sy: f!, fx: 0.5, fy: 0.5 });
    return ok;
}

/**
 * Transform Each on the selection, as ONE undo step: every object about its own reference point
 * (the bar's 3×3 choice). `copy` transforms duplicates and leaves the originals; `random` varies
 * each value per object between no change and the value given. False when nothing changed.
 */
export function transformEachSelection(spec: EachSpec, opts: { copy?: boolean; random?: boolean; rand?: () => number } = {}): boolean {
    if (!store.selection.length) return false;
    const rand = opts.rand ?? (opts.random ? Math.random : undefined);
    // Work out the patches first, so nothing (not even a copy) happens when they are invalid.
    if (!transformEachPatches(selectedElements() as any, spec, currentRefPoint()).length) return false;
    pushToHistory();
    if (opts.copy && !cloneSelectionInPlace().length) return false;
    const patches = transformEachPatches(selectedElements() as any, spec, currentRefPoint(), { rand, stroke: previewBounds() });
    for (const p of patches) {
        setElementTransform(p.id, p.patch);
        const flips: { flipX?: boolean; flipY?: boolean } = {};
        if (p.flipX !== undefined) flips.flipX = p.flipX;
        if (p.flipY !== undefined) flips.flipY = p.flipY;
        if (Object.keys(flips).length) updateElement(p.id, flips as any, false);
    }
    return patches.length > 0;
}

/**
 * Set one stroke property on every selected object that supports it (see stroke-props.ts), as
 * ONE undo step. False when no selected object supports it or nothing would change.
 */
export function setStrokeProperty(key: string, value: unknown): boolean {
    const targets = supporting(selectedElements() as DrawingElement[], key)
        .filter(el => JSON.stringify((el as any)[key] ?? null) !== JSON.stringify(value ?? null));
    if (!targets.length) return false;
    pushToHistory();
    for (const el of targets) updateElement(el.id, { [key]: value } as Partial<DrawingElement>, false);
    return true;
}

/**
 * Average or align the anchors picked in the Node tool (Illustrator's Object ▸ Path ▸ Average,
 * Inkscape's node align), as ONE undo step. Each changed path's frame is refitted to its new
 * anchors. False with fewer than two anchors, or when nothing moved.
 */
export function alignSelectedNodes(mode: NodeAlignMode): boolean {
    if (store.nodeSelection.length < 2) return false;
    const res = alignNodes(store.elements as any, store.nodeSelection, mode);
    if (!res.size) return false;
    pushToHistory();
    for (const [id, subs] of res) {
        const single = subs.length === 1;
        updateElement(id, {
            pathAnchors: single ? subs[0].anchors : undefined,
            pathClosed: single ? subs[0].closed : undefined,
            pathSubpaths: single ? undefined : subs,
        } as any, false);
        normalizePathElement(id);
    }
    return true;
}


/**
 * Switch a tool mode that sits on the Select tool (Node, Knife, Width…): back to Select, then
 * the mode on, or off if it was on. Shared by the toolbox buttons and the mode's keys.
 */
export function toggleSelectMode(isOn: () => boolean, set: (on: boolean) => void): void {
    const was = isOn();
    if (store.selectedTool !== 'selection') setSelectedTool('selection');
    else exitAllToolModes();
    if (!was) set(true);
}
