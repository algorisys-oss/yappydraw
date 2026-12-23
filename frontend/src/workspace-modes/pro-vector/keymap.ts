/**
 * Pro Vector's keys — the transform keys of the professional-editor genre, on keys that are
 * free in Yappy (bare `[` `]` `,` `.`) or that only mean something here when objects are
 * selected (Home / End / Page Up / Page Down).
 *
 * Every key declines (returns false) when it does not apply, so the shell's own meaning runs:
 * Home with nothing selected still goes to the first slide, and an animation document keeps
 * `,` `.` Home End for its frame timeline. Shift+, / Shift+. still rotate the VIEW, because a
 * mode key matches its modifiers exactly.
 */
import {
    store, bringToFront, sendToBack, moveSelectionZIndex, setElementsVisible, showAllElements,
    makeClippingMask, releaseClippingMask, makeCompoundPath, releaseCompoundPath, joinPaths,
    setSelectedTool, toggleCutTool, toggleWidthTool,
} from "../../store/app-store";
import type { WorkspaceKeyBinding } from "../types";
import { rotateSelection, scaleSelectionBy, alignSelectedNodes, toggleSelectMode, ROTATE_STEP, SCALE_STEP_PX } from "./actions";

/** Objects are selected and no other mode owns the keyboard right now. */
function canTransform(): boolean {
    return store.selection.length > 0
        && store.appMode !== 'presentation'
        && !store.nodeToolActive
        && !store.cropModeElementId
        && !store.compoundEdit;
}

/** The animation timeline uses , . Home End for its transport. */
const timelineOwnsKeys = () => store.docType === 'animation' && !!store.animTimeline;

const ids = () => [...store.selection];

export const proVectorKeymap: WorkspaceKeyBinding[] = [
    {
        code: 'BracketLeft', keys: '[', labelKey: 'workspace.keys.rotateCcw',
        run: () => canTransform() && rotateSelection(-ROTATE_STEP),
    },
    {
        code: 'BracketRight', keys: ']', labelKey: 'workspace.keys.rotateCw',
        run: () => canTransform() && rotateSelection(ROTATE_STEP),
    },
    {
        code: 'Comma', keys: ',', labelKey: 'workspace.keys.shrink',
        run: () => canTransform() && !timelineOwnsKeys() && scaleSelectionBy(-SCALE_STEP_PX),
    },
    {
        code: 'Period', keys: '.', labelKey: 'workspace.keys.grow',
        run: () => canTransform() && !timelineOwnsKeys() && scaleSelectionBy(SCALE_STEP_PX),
    },
    {
        code: 'Home', keys: 'Home', labelKey: 'workspace.keys.raiseTop',
        run: () => { if (!canTransform() || timelineOwnsKeys()) return false; bringToFront(ids()); },
    },
    {
        code: 'End', keys: 'End', labelKey: 'workspace.keys.lowerBottom',
        run: () => { if (!canTransform() || timelineOwnsKeys()) return false; sendToBack(ids()); },
    },
    {
        code: 'PageUp', keys: 'Page Up', labelKey: 'workspace.keys.raise',
        run: () => { if (!canTransform()) return false; moveSelectionZIndex(ids(), 'forward'); },
    },
    {
        code: 'PageDown', keys: 'Page Down', labelKey: 'workspace.keys.lower',
        run: () => { if (!canTransform()) return false; moveSelectionZIndex(ids(), 'backward'); },
    },
    {
        // Illustrator's Average (Alt+Ctrl+J): the Node tool's picked anchors to one point.
        code: 'KeyJ', mod: true, alt: true, keys: 'Ctrl+Alt+J', labelKey: 'workspace.keys.average',
        run: () => store.nodeToolActive && store.nodeSelection.length >= 2 && alignSelectedNodes('average'),
    },
    // ── Illustrator's Object-menu keys (Ctrl+3/7/8/J are free in Yappy) ──────────
    {
        code: 'Digit3', mod: true, keys: 'Ctrl+3', labelKey: 'workspace.keys.hide',
        run: () => { if (!canTransform()) return false; setElementsVisible(ids(), false); },
    },
    {
        code: 'Digit3', mod: true, alt: true, keys: 'Ctrl+Alt+3', labelKey: 'workspace.keys.showAll',
        run: () => { if (store.appMode === 'presentation') return false; showAllElements(); },
    },
    {
        code: 'Digit7', mod: true, keys: 'Ctrl+7', labelKey: 'workspace.keys.clipMake',
        run: () => { if (!canTransform() || store.selection.length < 2) return false; makeClippingMask(); },
    },
    {
        code: 'Digit7', mod: true, alt: true, keys: 'Ctrl+Alt+7', labelKey: 'workspace.keys.clipRelease',
        run: () => { if (!canTransform()) return false; releaseClippingMask(); },
    },
    {
        code: 'Digit8', mod: true, keys: 'Ctrl+8', labelKey: 'workspace.keys.compoundMake',
        run: () => { if (!canTransform() || store.selection.length < 2) return false; makeCompoundPath(ids()); },
    },
    {
        code: 'Digit8', mod: true, alt: true, keys: 'Ctrl+Alt+8', labelKey: 'workspace.keys.compoundRelease',
        run: () => { if (!canTransform()) return false; releaseCompoundPath(ids()); },
    },
    {
        code: 'KeyJ', mod: true, keys: 'Ctrl+J', labelKey: 'workspace.keys.join',
        run: () => { if (!canTransform() || store.selection.length < 2) return false; joinPaths(ids()); },
    },
    // ── Tool keys (Illustrator's letters, where Yappy's are taken or missing) ──────
    {
        // Illustrator's Rectangle key. In the shell M places a mind-map Cloud, a shape this
        // workspace has no button for, so the key picked a tool the toolbox could not show.
        code: 'KeyM', keys: 'M', labelKey: 'workspace.keys.rectangleTool',
        run: () => { if (store.appMode === 'presentation') return false; setSelectedTool('rectangle'); },
    },
    {
        code: 'KeyC', keys: 'C', labelKey: 'workspace.keys.knifeTool',
        run: () => { if (store.appMode === 'presentation') return false; toggleSelectMode(() => store.cutToolActive, (on) => toggleCutTool(on)); },
    },
    {
        code: 'KeyW', shift: true, keys: 'Shift+W', labelKey: 'workspace.keys.widthTool',
        run: () => { if (store.appMode === 'presentation') return false; toggleSelectMode(() => store.widthToolActive, (on) => toggleWidthTool(on)); },
    },
];
