/**
 * 3-point rectangle / ellipse drawing, ahead of the normal draw handler (canvas.tsx).
 *
 * 1. Press and drag: the base line (a flat shape follows the pointer). Ctrl: 15° steps.
 * 2. Release: the shape now grows from the base as the pointer moves (no button held).
 *    Ellipse + Ctrl held at release: a circle round the press point, finished at once.
 * 3. Click: done. The shape is finished the normal way (drawOnUp: selection, tool kept).
 * Esc at any point drops the shape. A base shorter than 5 px drops it too.
 *
 * The element is created by drawOnDown at the press, so snapping, layer, styles and the
 * undo step are the normal tool's. The base's end and the third point snap like any drawing
 * point (other shapes' points, ruler guides); Ctrl's 15° steps on the base skip that.
 */
import { createSignal } from 'solid-js';
import { store, updateElement, deleteElements } from '../../store/app-store';
import { threePointMode, THREE_POINT_TOOLS } from '../../store/three-point-mode';
import { threePointRect, threePointEllipse, circleAround, constrainBase, type Pt, type Box } from '../three-point';
import { drawOnDown, drawOnUp } from './draw-handler';
import { snapDrawPoint, clearDrawSnapMarker } from '../draw-snap-store';
import type { PointerState } from '../pointer-state';
import type { PointerHelpers, PointerSignals } from '../pointer-helpers';

type Stage = 'base' | 'height';
interface Gesture { id: string; type: string; a: Pt; b: Pt; stage: Stage }
let g: Gesture | null = null;
/** Which stage is in progress, for the status bar. */
const [stage, setStage] = createSignal<Stage | null>(null);
export const threePointStage = stage;

const MIN_BASE = 5;

const apply = (bx: Box) => { if (g) updateElement(g.id, { x: bx.x, y: bx.y, width: bx.width, height: bx.height, angle: bx.angle }); };
const shapeFor = (c: Pt): Box => (g!.type === 'circle' ? threePointEllipse : threePointRect)(g!.a, g!.b, c);
/** The pointer, snapped as a drawing point; the shape being drawn is not a target. */
const snapped = (x: number, y: number): Pt => {
    const s = snapDrawPoint(x, y, { exclude: g ? [g.id] : [] });
    return s ? { x: s.x, y: s.y } : { x, y };
};

export function threePointActive(): boolean { return g !== null; }

/** A press: starts the base, or (waiting for the third point) finishes the shape. */
export function threePointOnDown(x: number, y: number, pState: PointerState, helpers: PointerHelpers, signals: PointerSignals): boolean {
    if (g && g.stage === 'height') {
        apply(shapeFor(snapped(x, y)));
        finish(pState, helpers, signals);
        return true;
    }
    if (!threePointMode() || !THREE_POINT_TOOLS.has(store.selectedTool)) return false;
    drawOnDown(x, y, pState, helpers);
    if (!pState.currentId) return true;
    const a = { x: pState.startX, y: pState.startY };
    g = { id: pState.currentId, type: store.selectedTool, a, b: a, stage: 'base' };
    setStage('base');
    return true;
}

/** Pointer moves while a 3-point shape is in progress (button held or not). */
export function threePointOnMove(x: number, y: number, ctrl: boolean): boolean {
    if (!g) return false;
    if (g.stage === 'base') {
        if (ctrl) clearDrawSnapMarker();
        g.b = ctrl ? constrainBase(g.a, { x, y }) : snapped(x, y);
        apply(shapeFor(g.b));          // flat: the third point on the base itself
    } else {
        apply(shapeFor(snapped(x, y)));
    }
    return true;
}

/** Release: the end of the base. Returns true when it handled the release. */
export function threePointOnUp(ctrl: boolean, pState: PointerState, helpers: PointerHelpers, signals: PointerSignals): boolean {
    if (!g) return false;
    if (g.stage !== 'base') return true;       // the release of the third click: already finished
    if (Math.hypot(g.b.x - g.a.x, g.b.y - g.a.y) < MIN_BASE) { cancelThreePoint(pState); return true; }
    if (g.type === 'circle' && ctrl) {
        apply(circleAround(g.a, g.b));
        finish(pState, helpers, signals);
        return true;
    }
    g.stage = 'height';
    setStage('height');
    // No button is held while the height is set: the canvas is not "drawing" (hover, the
    // shortcut gate and the Escape-puts-the-tool-down rule all look at this).
    pState.isDrawing = false;
    pState.currentId = null;
    return true;
}

function finish(pState: PointerState, helpers: PointerHelpers, signals: PointerSignals) {
    const id = g!.id;
    g = null;
    setStage(null);
    pState.currentId = id;
    pState.isDrawing = true;
    drawOnUp(pState, helpers, signals);
}

/** Drop the shape in progress (Esc, a too-short base, a tool change). */
export function cancelThreePoint(pState?: PointerState): boolean {
    if (!g) return false;
    const id = g.id;
    g = null;
    setStage(null);
    clearDrawSnapMarker();
    deleteElements([id]);
    if (pState) { pState.isDrawing = false; pState.currentId = null; }
    return true;
}
