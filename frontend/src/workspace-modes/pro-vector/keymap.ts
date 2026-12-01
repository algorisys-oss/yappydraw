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
import { store, bringToFront, sendToBack, moveSelectionZIndex } from "../../store/app-store";
import type { WorkspaceKeyBinding } from "../types";
import { rotateSelection, scaleSelectionBy, alignSelectedNodes, ROTATE_STEP, SCALE_STEP_PX } from "./actions";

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
];
