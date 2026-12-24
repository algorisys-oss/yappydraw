/**
 * Connects `draw-snap.ts` to the editor: which elements count, when the snap scene is rebuilt,
 * the reach in screen pixels, the on/off switch, and the marker the canvas draws.
 *
 * The scene (every outline segment and centre) is built on the first query after the document
 * changes and reused while it doesn't: about 20 ms at 5,000 shapes. A pointer move then searches
 * only the segments near the pointer, under a millisecond. "Changes" is
 * read from the element array, its length, the undo/redo stack lengths and the excluded ids: every
 * edit that goes through history moves one of those. The Pen's own path is excluded, so drawing
 * it does not invalidate the scene.
 */

import { createSignal } from 'solid-js';
import { store, isLayerVisible } from '../store/app-store';
import { buildDrawSnapScene, findDrawSnap, type DrawSnap, type DrawSnapScene, type SnapGuide } from './draw-snap';
import { gridSnap, isAngledGrid } from './grid-lattice';

/** Reach, in screen pixels. Wider than the selection drag's 5 px: a click has to land on it. */
export const DRAW_SNAP_PX = 8;

const [marker, setMarker] = createSignal<DrawSnap | null>(null);
/** The snap the canvas marks, if any. */
export const drawSnapMarker = marker;
export const clearDrawSnapMarker = () => { if (marker()) setMarker(null); };

let cache: { elements: unknown; length: number; undo: number; redo: number; exclude: string; scene: DrawSnapScene } | null = null;

function sceneFor(exclude: readonly string[]): DrawSnapScene {
    const key = [...exclude].sort().join('\u0001');
    const els = store.elements;
    if (cache && cache.elements === els && cache.length === els.length && cache.undo === store.undoStackLength
        && cache.redo === store.redoStackLength && cache.exclude === key) return cache.scene;
    const visible = els.filter(el => isLayerVisible(el.layerId));
    const scene = buildDrawSnapScene(visible, { exclude });
    cache = { elements: els, length: els.length, undo: store.undoStackLength, redo: store.redoStackLength, exclude: key, scene };
    return scene;
}

/** Forget the cached scene (after an edit that bypassed history). */
export const invalidateDrawSnap = () => { cache = null; };

/** Whether drawing snaps are on: the Smart Snapping setting. */
export const drawSnapEnabled = () => store.gridSettings.objectSnapping !== false;

/**
 * The ruler guides that pull: only shown ones (Ctrl+; hides them, and so do hidden rulers, which
 * hide the guides with them). A guide you cannot see should not grab a point.
 */
export const activeSnapGuides = (): readonly SnapGuide[] =>
    (store.guidesVisible && store.showRulers ? store.guides : []);

/**
 * Snap world point (x, y), mark it on the canvas, and return it; null (and no marker) when
 * nothing is in reach or snapping is off. `from` is the previous point, for perpendicular and
 * tangent. A point caught by one ruler guide keeps the pointer's other coordinate, put on the
 * grid when Snap to Grid is on (callers skip the grid for a snapped point).
 */
export function snapDrawPoint(x: number, y: number, opts: { exclude?: readonly string[]; from?: { x: number; y: number } | null } = {}): DrawSnap | null {
    if (!drawSnapEnabled()) { clearDrawSnapMarker(); return null; }
    let s = findDrawSnap(sceneFor(opts.exclude ?? []), { x, y }, DRAW_SNAP_PX / store.viewState.scale, opts.from, activeSnapGuides());
    if (s?.kind === 'guide' && (s.guideX === undefined) !== (s.guideY === undefined)) s = withGridOnFreeAxis(s);
    setMarker(s);
    return s;
}

/**
 * A one-guide snap's free coordinate on the grid. Only for a square, unturned grid: on a turned
 * or angled (diagonal, isometric) grid a single coordinate has no grid line of its own to go to.
 */
function withGridOnFreeAxis(s: DrawSnap): DrawSnap {
    const g = store.gridSettings;
    if (!g.snapToGrid || (Number.isFinite(g.angle) && g.angle) || isAngledGrid(g.style ?? 'lines')) return s;
    const q = gridSnap(s.x, s.y, g);
    return s.guideX !== undefined ? { ...s, y: q.y } : { ...s, x: q.x };
}
