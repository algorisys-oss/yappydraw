import { digPick } from '../selection-commands';
import { unitKeyOf } from '../../store/select-commands';
import { lineHeightPx } from '../text-line-height';
/**
 * Selection Handler
 * Handles selection tool logic: hit testing, group selection, move, resize,
 * rotate, control point dragging, snapping, and selection box.
 * Extracted from canvas.tsx handlePointerDown/Move/Up.
 */

import { caseText } from '../text-case';
import { batch } from 'solid-js';
import type { DrawingElement } from '../../types';
import type { PointerState } from '../pointer-state';
import type { PointerHelpers, PointerSignals } from '../pointer-helpers';
import { store, updateElement, setStore, pushToHistory, isLayerVisible, toggleCollapse, addChildNode, setShowCanvasProperties, bumpDirtyRevision, deleteElements, exitGroupIsolationAll, selectSimilar } from '../../store/app-store';
import { ellipsePolygon, polygonLassoActive, startPolygonLasso, addPolygonLassoVertex, takePolygonLasso, closesPolygon, polygonLassoPreview, cancelPolygonLasso, undoPolygonLassoVertex, polygonLassoVertices, type Pt } from '../select-shapes';
import { setTransformPivot, getElementPivot, getCustomPivot } from '../transform-pivot';
import { hitTestElement } from '../hit-testing';
import { getHandleAtPosition, getSelectionBoundingBox } from '../handle-detection';
import { getDescendants } from '../hierarchy';
import { gridSnap, gridSnapDelta } from '../grid-lattice';
import { confirmAndReparent } from '../reparent';
import { isPointInPolygon, rotatePoint } from '../geometry';
import { refreshConnectors } from '../binding-logic';
import { simplifyElbowPath } from '../routing';
import { snapWaypoint } from '../waypoint-snap';
import { getWarpGrid, defaultWarpGrid } from '../envelope-warp';
import { cylinderCapRatioForDistance } from '../shape-geometry';
import { getSnappingGuides, type SnappingGuide } from '../object-snapping';
import { snapBoxToGuides, snapResizeToGuides } from '../guide-snapping';
import { activeSnapGuides, drawSnapEnabled, DRAW_SNAP_PX } from '../draw-snap-store';
import { getSpacingGuides } from '../spacing';
import { getPointSnap } from '../point-snapping';
import { getIntersectionPoints } from '../path-intersection';
import { shapeToPath } from '../shape-to-path';
import { snapAngleRad, constrainToAngle } from '../angle-constrain';
import { keepRotatedGeometryFixed } from '../rotated-bbox';
import { calculateAllAnimatedStates } from '../animation-utils';
import { animPosedElements, animFrameOverrides, splitTweenAtPlayhead } from '../../store/anim-ops';
import { computeResizeBox } from '../resize-box';
import { getGroupsSortedByPriority, isPointInGroupBounds, unitGroupId, isInIsolatedGroup } from '../group-utils';
import { normalizePoints } from '../render-element';
import { connectorHandleOnDown } from './minor-handlers';
import { constrainHandleVec } from './pen-path-handler';
import { setAnchorHandle } from '../anchor-handle';
import { computeCellRects, defaultColWidths, defaultRowHeights, defaultTableData, hitTestColEdge, hitTestRowEdge, hitTestTableCell, sortTableData, reorderColumns } from '../table-utils';
import { measureWrappedTextHeight } from '../text-utils';
import { hitTestPoolLane, assignToPoolLane, unassignFromPool } from '../pool-containment';
import { calculateUmlClassLayout, calculateUml2SectionLayout } from '../uml-layout-utils';
import { CanvasRenderer } from '../../rendering/CanvasRenderer';

// 2-section UML shape types that share scroll/divider logic
const TWO_SECTION_UML = new Set(['umlInterface', 'umlEnum', 'umlState']);

// The bbox transform handles — grabbing one of these means "resize/rotate this
// shape", which is what makes it safe to split an animation tween span on
// pointer-down (a plain click to select must never mutate the timeline).
const TRANSFORM_HANDLES = new Set(['tl', 'tr', 'br', 'bl', 'tm', 'rm', 'bm', 'lm', 'rotate']);

// Lazy measurement renderer for UML layout calculation
let _measureCanvas: HTMLCanvasElement | null = null;
function getMeasureRenderer(): CanvasRenderer | null {
    if (!_measureCanvas) {
        _measureCanvas = document.createElement('canvas');
    }
    const ctx = _measureCanvas.getContext('2d');
    return ctx ? new CanvasRenderer(ctx) : null;
}

// ─── Helper: Capture initial positions for move/resize ──────────────

function captureInitialPositions(
    pState: PointerState,
    idsToCapture: Set<string>
): void {
    pState.initialPositions.clear();
    store.elements.forEach(el => {
        if (idsToCapture.has(el.id)) {
            pState.initialPositions.set(el.id, {
                x: el.x,
                y: el.y,
                width: el.width,
                height: el.height,
                fontSize: el.fontSize,
                points: el.points ? [...el.points] : undefined,
                controlPoints: el.controlPoints ? el.controlPoints.map(cp => ({ ...cp })) : undefined,
                pathAnchors: el.pathAnchors ? el.pathAnchors.map(a => ({ ...a })) : undefined,
                pathSubpaths: cloneSubpaths(el.pathSubpaths),
                eraseStrokes: el.eraseStrokes ? el.eraseStrokes.map(s => ({ points: [...s.points], radius: s.radius })) : undefined
            });
        }
    });
}

/**
 * Scale erase-mask strokes proportionally with a resize so holes track the shape.
 * Points are element-local; radius scales by the geometric mean (area-preserving)
 * since the data model stores a single circular radius per dab.
 */
function scaleEraseStrokes(
    strokes: { points: number[]; radius: number }[] | undefined,
    scaleX: number,
    scaleY: number
): { points: number[]; radius: number }[] | undefined {
    if (!strokes) return undefined;
    const rScale = Math.sqrt(Math.abs(scaleX * scaleY)) || 1;
    return strokes.map(s => {
        const pts = s.points;
        const np = new Array(pts.length);
        for (let i = 0; i + 1 < pts.length; i += 2) {
            np[i] = pts[i] * scaleX;
            np[i + 1] = pts[i + 1] * scaleY;
        }
        return { points: np, radius: s.radius * rScale };
    });
}

/**
 * Scale an editable path's anchors (and their Bézier handles) with a resize so the
 * vector geometry tracks the bounding box. Anchors/handles are origin-relative, so a
 * straight per-axis multiply is correct.
 */
function scalePathAnchors(anchors: any[] | undefined, scaleX: number, scaleY: number): any[] | undefined {
    if (!anchors) return undefined;
    return anchors.map((a: any) => ({
        ...a,
        x: a.x * scaleX,
        y: a.y * scaleY,
        ...(a.inX !== undefined ? { inX: a.inX * scaleX } : {}),
        ...(a.inY !== undefined ? { inY: a.inY * scaleY } : {}),
        ...(a.outX !== undefined ? { outX: a.outX * scaleX } : {}),
        ...(a.outY !== undefined ? { outY: a.outY * scaleY } : {}),
    }));
}

function scalePathSubpaths(subpaths: any[] | undefined, scaleX: number, scaleY: number): any[] | undefined {
    if (!subpaths) return undefined;
    return subpaths.map((sp: any) => ({ ...sp, anchors: scalePathAnchors(sp.anchors, scaleX, scaleY) }));
}

function cloneSubpaths(subpaths: any[] | undefined): any[] | undefined {
    return subpaths ? subpaths.map((sp: any) => ({ ...sp, anchors: sp.anchors.map((a: any) => ({ ...a })) })) : undefined;
}

/** Snapshot everything the current selection drags along with it. Split out of
 *  `initMoveState` because an animation tween split mid-gesture replaces the
 *  selected elements with a new cel's copies, and the drag has to re-snapshot
 *  against those without restarting the gesture. */
function captureMoveSet(pState: PointerState): void {
    pState.initialPositions.clear();
    const idsToMove = new Set<string>(store.selection);

    // Include descendants in the move set
    store.selection.forEach(id => {
        getDescendants(id, store.elements).forEach(d => idsToMove.add(d.id));
    });

    // Include pool-contained elements when moving a pool
    store.selection.forEach(id => {
        const el = store.elements.find(e => e.id === id);
        if (el?.type === 'bpmnPool') {
            store.elements.forEach(child => {
                if (child.poolContainerId === id) idsToMove.add(child.id);
            });
        }
    });

    captureInitialPositions(pState, idsToMove);
}

function initMoveState(
    pState: PointerState,
    x: number,
    y: number
): void {
    pushToHistory();
    pState.isDragging = true;
    pState.draggingHandle = null;
    pState.startX = x;
    pState.startY = y;
    captureMoveSet(pState);
}

// ─── Pointer Down: Selection ────────────────────────────────────────

// ─── Select tool group: shared area-select rules ───────────────────────

/**
 * What an area-select may pick: the same gate the narrow-phase hit test uses. Without it a
 * sweep reaches locked elements, hidden/locked layers and — in Animation mode — the cels of
 * OTHER frames (onion-skin ghosts). Inside an isolated group it stays inside the group.
 */
function areaSelectable(el: DrawingElement, helpers: PointerHelpers): boolean {
    return helpers.canInteractWithElement(el) && isLayerVisible(el.layerId)
        && isInIsolatedGroup(el, store.isolatedGroupIds);
}

/**
 * Grow an area-select to whole groups — the Figma/Illustrator standard, and what clicking
 * already did. Inside an isolated group the unit is one level in, so a marquee there still
 * picks individual members.
 */
function expandToWholeGroups(ids: string[], helpers: PointerHelpers): string[] {
    const out = new Set<string>();
    for (const id of ids) {
        const el = store.elements.find(x => x.id === id);
        const groupId = el ? unitGroupId(el, store.isolatedGroupIds) : null;
        if (!groupId) { out.add(id); continue; }
        for (const member of store.elements) {
            // Locked members / hidden layers stay out: unselectable by every other route.
            if (member.groupIds?.includes(groupId) && areaSelectable(member, helpers)) out.add(member.id);
        }
    }
    return [...out];
}

/** Lasso, polygon lasso and ellipse marquee: select what has its centre inside `pts`. */
function selectInsidePolygon(pts: Pt[], additive: boolean, helpers: PointerHelpers): void {
    if (pts.length < 3) return;
    const ids: string[] = [];
    store.elements.forEach(el => {
        if (!areaSelectable(el, helpers)) return;
        if (isPointInPolygon({ x: el.x + el.width / 2, y: el.y + el.height / 2 }, pts)) ids.push(el.id);
    });
    const units = expandToWholeGroups(ids, helpers);
    setStore('selection', additive ? [...new Set([...store.selection, ...units])] : units);
}

/** The area-select drawn as a polygon (freehand lasso, or the ellipse marquee). */
const lassoShaped = () => store.selectedTool === 'lasso'
    || (store.selectedTool === 'selection' && store.selectVariant === 'ellipse');
const polygonMode = () => store.selectedTool === 'lasso' && store.selectVariant === 'polygon';

/** The polygon lasso's last click, kept so Enter can finish it without a pointer event. */
let polygonHelpers: PointerHelpers | null = null;
let polygonSignals: PointerSignals | null = null;
let polygonAdditive = false;

/** Close the polygon lasso and select inside it. Returns false if none was in progress. */
export function finishPolygonLasso(): boolean {
    if (!polygonLassoActive()) return false;
    const pts = takePolygonLasso();
    if (polygonHelpers) selectInsidePolygon(pts, polygonAdditive, polygonHelpers);
    polygonSignals?.setLassoPoints(null);
    return true;
}
/** Drop the polygon lasso without selecting (Esc, or the tool changed). */
export function abandonPolygonLasso(): boolean {
    if (!polygonLassoActive()) return false;
    cancelPolygonLasso();
    polygonSignals?.setLassoPoints(null);
    return true;
}
/** Drop the polygon lasso's last vertex (Backspace) and redraw. Returns false if none was in progress. */
export function backPolygonLasso(): boolean {
    if (!polygonLassoActive()) return false;
    undoPolygonLassoVertex();
    polygonSignals?.setLassoPoints(polygonLassoActive() ? polygonLassoVertices() : null);
    return true;
}

export function selectionOnDown(
    e: PointerEvent,
    x: number,
    y: number,
    pState: PointerState,
    helpers: PointerHelpers,
    signals: PointerSignals
): void {
    // Polygon lasso in progress: every click is a vertex, wherever it lands (over a shape
    // too). A double-click or a click on the first point closes it.
    if (polygonLassoActive()) {
        if (!polygonMode()) { abandonPolygonLasso(); }
        else {
            polygonHelpers = helpers; polygonSignals = signals;
            if (e.detail >= 2 || closesPolygon({ x, y }, 8 / store.viewState.scale)) finishPolygonLasso();
            else { addPolygonLassoVertex({ x, y }); signals.setLassoPoints(polygonLassoPreview({ x, y })); }
            return;
        }
    }

    // Hit-test the POSED elements — inside an animation tween span the canvas
    // draws the shape (and therefore its handles) at the interpolated pose, so
    // testing the raw store finds nothing where the user can plainly see a handle.
    let hitHandle = getHandleAtPosition(x, y, animPosedElements(), store.selection, store.viewState.scale, true);

    // Grabbing a transform handle is an unambiguous intent to edit, and mid-span
    // the cel under the pointer belongs to the span's LEFT keyframe — editing it
    // would make the shape slide out from under the cursor. Split the span here
    // so the drag lands on a cel holding exactly the pose that was on screen.
    // After this the playhead sits ON a keyframe, so store == what's drawn and
    // every capture/drag path below needs no further awareness of animation.
    if (hitHandle && TRANSFORM_HANDLES.has(hitHandle.handle)) {
        const remap = splitTweenAtPlayhead(store.selection);
        if (remap.size > 0) {
            setStore('selection', store.selection.map(id => remap.get(id) ?? id));
            const movedId = remap.get(hitHandle.id);
            if (movedId) hitHandle = { ...hitHandle, id: movedId };
        }
    }

    if (hitHandle) {
        // Floating quick-delete button — delete the whole selection in one tap
        // (touch-friendly; no keyboard needed). deleteElements snapshots history
        // and clears the selection itself.
        if (hitHandle.handle === 'delete-action') {
            deleteElements(store.selection);
            return;
        }

        // Mindmap toggle logic
        if (hitHandle.handle === 'mindmap-toggle') {
            toggleCollapse(hitHandle.id);
            return;
        }

        // Mindmap add-child "＋" handle — mouse parity with Tab.
        if (hitHandle.handle === 'mindmap-add-child') {
            addChildNode(hitHandle.id);
            return;
        }

        // Vector path: Alt-click an anchor converts it corner ↔ smooth (no drag).
        const anchorMatch = hitHandle.handle.match(/^path-anchor-(\d+)-(\d+)$/);
        if (anchorMatch && e.altKey) {
            convertPathAnchor(hitHandle.id, parseInt(anchorMatch[1], 10), parseInt(anchorMatch[2], 10));
            return;
        }
        // Vector path: Ctrl/Cmd-click an anchor deletes it.
        if (anchorMatch && (e.ctrlKey || e.metaKey)) {
            deletePathAnchor(hitHandle.id, parseInt(anchorMatch[1], 10), parseInt(anchorMatch[2], 10));
            return;
        }
        // Touch/pen tap on an anchor (no modifier): arm tap-to-toggle. We still set
        // up the drag below so a real drag moves the node, but defer the history
        // push (see handlePathNodeDrag) so a pure tap yields one clean undo step.
        const tappingAnchor = !!anchorMatch && (e.pointerType === 'touch' || e.pointerType === 'pen');
        pState.penTapAnchor = tappingAnchor
            ? { id: hitHandle.id, sub: parseInt(anchorMatch![1], 10), i: parseInt(anchorMatch![2], 10) }
            : null;

        // Check if it's a connector handle
        if (hitHandle.handle.startsWith('connector-')) {
            // No push here: the arrow's addElement opens the step. Pushing as well left an empty
            // step behind every connector drawn from a port (the second Ctrl+Z did nothing).
            connectorHandleOnDown(hitHandle, pState);
            pState.connectorTap = { x, y, undoLength: store.undoStackLength };
            pState.lastRawEndX = x;
            pState.lastRawEndY = y;
            return;
        }

        // Table move handle — enter move mode (not resize)
        if (hitHandle.handle === 'table-move') {
            initMoveState(pState, x, y);
            return;
        }

        // Draggable in-shape label — reposition the text within the shape.
        if (hitHandle.handle === 'text-move') {
            pushToHistory();
            const el = store.elements.find(e => e.id === hitHandle.id);
            pState.isDragging = true;
            pState.draggingHandle = 'text-move';
            pState.textMoveId = hitHandle.id;
            pState.textOffsetStartX = el?.textOffsetX || 0;
            pState.textOffsetStartY = el?.textOffsetY || 0;
            pState.startX = x;
            pState.startY = y;
            return;
        }

        // Rotation pivot — drag to reposition the rotation centre. Pure UI state, so
        // no history entry (unlike rotate/resize, which mutate the document).
        if (hitHandle.handle === 'pivot') {
            pState.isDragging = true;
            pState.draggingHandle = 'pivot';
            pState.startX = x;
            pState.startY = y;
            return;
        }

        if (!pState.penTapAnchor) pushToHistory(); // deferred for anchor taps
        pState.isDragging = true;
        pState.draggingHandle = hitHandle.handle;
        pState.startX = x;
        pState.startY = y;

        // Free Transform: Ctrl/Cmd + drag a SIDE handle shears the element about its
        // centre (Illustrator parity) instead of resizing. Single element only.
        pState.shearing = false;
        if (hitHandle.id !== 'multi' && (e.ctrlKey || e.metaKey) &&
            (hitHandle.handle === 'tm' || hitHandle.handle === 'bm' || hitHandle.handle === 'lm' || hitHandle.handle === 'rm')) {
            const sel = store.elements.find(el => el.id === hitHandle.id);
            pState.shearing = true;
            pState.shearInitialX = sel?.shearX || 0;
            pState.shearInitialY = sel?.shearY || 0;
        }

        // Free Transform DISTORT: Ctrl/Cmd + drag a CORNER handle moves that corner ALONE,
        // leaving the other three where they are (Illustrator's Free Distort, Photoshop's
        // Ctrl-drag in Free Transform). The same modifier already means "deform rather than
        // resize" on the side handles above, so the corner case completes the pair.
        //
        // This is the one thing the bbox handles genuinely could not do. Dragging a side
        // handle already stretches that side alone, and W/H in Properties are already
        // independent — but there was no way to say "three corners are right, this one needs
        // to move", which is exactly what was asked for (user feedback, Aug 2026).
        pState.distortCorner = null;
        if (hitHandle.id !== 'multi' && (e.ctrlKey || e.metaKey) && !pState.shearing &&
            (hitHandle.handle === 'tl' || hitHandle.handle === 'tr' || hitHandle.handle === 'bl' || hitHandle.handle === 'br')) {
            pState.distortCorner = hitHandle.handle;
        }

        if (hitHandle.id === 'multi') {
            const box = getSelectionBoundingBox(store.elements, store.selection);
            if (box) {
                pState.initialElementX = box.x;
                pState.initialElementY = box.y;
                pState.initialElementWidth = box.width;
                pState.initialElementHeight = box.height;

                pState.initialPositions.clear();
                const toCapture = new Set(store.selection);

                // Add descendants to capture list
                store.selection.forEach(selId => {
                    getDescendants(selId, store.elements).forEach(d => toCapture.add(d.id));
                });

                // Add pool-contained elements
                store.selection.forEach(selId => {
                    const sel = store.elements.find(e => e.id === selId);
                    if (sel?.type === 'bpmnPool') {
                        store.elements.forEach(child => {
                            if (child.poolContainerId === selId) toCapture.add(child.id);
                        });
                    }
                });

                store.elements.forEach(el => {
                    if (toCapture.has(el.id)) {
                        pState.initialPositions.set(el.id, {
                            x: el.x,
                            y: el.y,
                            width: el.width,
                            height: el.height,
                            angle: el.angle || 0,
                            fontSize: el.fontSize,
                            points: el.points ? [...el.points] : undefined,
                            pathAnchors: el.pathAnchors ? el.pathAnchors.map(a => ({ ...a })) : undefined,
                pathSubpaths: cloneSubpaths(el.pathSubpaths),
                            eraseStrokes: el.eraseStrokes ? el.eraseStrokes.map(s => ({ points: [...s.points], radius: s.radius })) : undefined
                        });
                    }
                });
            }
        } else {
            const el = store.elements.find(e => e.id === hitHandle.id);
            if (el) {
                pState.initialElementX = el.x;
                pState.initialElementY = el.y;
                pState.initialElementWidth = el.width;
                pState.initialElementHeight = el.height;
                pState.initialElementFontSize = el.fontSize || 28;

                // Capture initial position for the single element to support point scaling
                pState.initialPositions.clear();
                pState.initialPositions.set(el.id, {
                    x: el.x,
                    y: el.y,
                    width: el.width,
                    height: el.height,
                    fontSize: el.fontSize,
                    textScaleX: el.textScaleX,
                    letterSpacing: el.letterSpacing,
                    richText: el.richText ? el.richText.map(sp => ({ ...sp })) : undefined,
                    points: el.points ? [...el.points] : undefined,
                    pathAnchors: el.pathAnchors ? el.pathAnchors.map(a => ({ ...a })) : undefined,
                pathSubpaths: cloneSubpaths(el.pathSubpaths),
                    eraseStrokes: el.eraseStrokes ? el.eraseStrokes.map(s => ({ points: [...s.points], radius: s.radius })) : undefined
                });

                // Also capture contained children so pool resize can reposition them
                if (el.type === 'bpmnPool') {
                    store.elements.forEach(child => {
                        if (child.poolContainerId === el.id) {
                            pState.initialPositions.set(child.id, {
                                x: child.x,
                                y: child.y,
                                width: child.width,
                                height: child.height,
                                fontSize: child.fontSize,
                            });
                        }
                    });
                }
            }
        }
        return;
    }

    // Vector path: Alt-click on a segment (not a node) inserts an anchor there.
    if (e.altKey && store.selection.length === 1) {
        const selEl = store.elements.find(el => el.id === store.selection[0]);
        if (selEl?.type === 'path' && insertPathAnchorAt(selEl.id, x, y, store.viewState.scale)) {
            return;
        }
    }

    // Table column/row resize and header sort detection (on already-selected table)
    if (store.selection.length === 1) {
        const selEl = store.elements.find(e => e.id === store.selection[0]);
        if (selEl && selEl.type === 'table') {
            const cols = selEl.tableCols ?? 3;
            const rows = selEl.tableRows ?? 3;
            const hasHeader = selEl.tableHeaders !== false;
            const totalVisualRows = hasHeader ? rows + 1 : rows;
            const colWidths = selEl.tableColWidths ?? defaultColWidths(cols);
            const rowHeights = selEl.tableRowHeights ?? defaultRowHeights(totalVisualRows);
            const cellRects = computeCellRects(selEl.x, selEl.y, selEl.width, selEl.height, colWidths, rowHeights, selEl.tableColOrder, hasHeader);
            const edgeThreshold = 6 / store.viewState.scale;

            // Check column edge
            const colEdge = hitTestColEdge(x, y, cellRects, edgeThreshold);
            if (colEdge) {
                pushToHistory();
                pState.tableResizeCol = colEdge.colIndex;
                pState.tableResizeRow = -1;
                pState.tableResizeElementId = selEl.id;
                pState.tableResizeStartX = x;
                pState.tableResizeInitialWidths = [...colWidths];
                pState.tableResizeInitialHeights = null;
                pState.isDragging = true;
                return;
            }

            // Check row edge
            const rowEdge = hitTestRowEdge(x, y, cellRects, edgeThreshold);
            if (rowEdge) {
                pushToHistory();
                pState.tableResizeRow = rowEdge.rowIndex;
                pState.tableResizeCol = -1;
                pState.tableResizeElementId = selEl.id;
                pState.tableResizeStartY = y;
                pState.tableResizeInitialHeights = [...rowHeights];
                pState.tableResizeInitialWidths = null;
                pState.isDragging = true;
                return;
            }

            // Check header cell for sort or column reorder drag
            if (hasHeader) {
                const hitCell = hitTestTableCell(x, y, cellRects);
                if (hitCell && hitCell.row === 0 && !e.shiftKey && e.button !== 2) {
                    // Start potential column drag — will decide sort vs drag on up/move
                    pState.tableDragCol = hitCell.dataCol;
                    pState.tableDragElementId = selEl.id;
                    pState.tableResizeElementId = selEl.id;
                    pState.startX = x;
                    pState.startY = y;
                    pState.isDragging = true;
                    return;
                }
            }

            // Cell selection for merge operations (Shift+click or drag start)
            const hitCell = hitTestTableCell(x, y, cellRects);
            if (hitCell) {
                if (e.shiftKey && pState.tableCellSelection) {
                    // Shift+click on header cell: extend as full-column selection
                    if (hasHeader && hitCell.row === 0) {
                        pState.tableCellSelection = {
                            startRow: 0,
                            startCol: pState.tableCellSelection.startCol,
                            endRow: totalVisualRows - 1,
                            endCol: hitCell.col
                        };
                        pState.tableCellSelectionDragging = false;
                        helpers.setTableCellSelection({ ...pState.tableCellSelection });
                        return;
                    }
                    // Extend existing selection with Shift+click on body cell
                    pState.tableCellSelection = {
                        ...pState.tableCellSelection,
                        endRow: hitCell.row,
                        endCol: hitCell.col
                    };
                    pState.tableCellSelectionDragging = false;
                    helpers.setTableCellSelection({ ...pState.tableCellSelection });
                    return;
                } else if (e.shiftKey || e.ctrlKey || e.metaKey) {
                    // Start new selection with modifier key
                    pState.tableCellSelection = {
                        startRow: hitCell.row,
                        startCol: hitCell.col,
                        endRow: hitCell.row,
                        endCol: hitCell.col
                    };
                    pState.tableCellSelectionElementId = selEl.id;
                    pState.tableCellSelectionDragging = true;
                    pState.isDragging = true;
                    helpers.setTableCellSelection({ ...pState.tableCellSelection });
                    return;
                } else if (e.button !== 2) {
                    // Record intent — defer cell selection to mouseUp so that
                    // click-without-drag selects cell, but click+drag moves the table.
                    pState.pendingCellClick = { row: hitCell.row, col: hitCell.col, elementId: selEl.id };
                    // Don't return — fall through to normal drag/selection flow
                }
            }
        }
    }

    // BPMN Pool divider resize detection (on already-selected pool)
    if (store.selection.length === 1) {
        const selEl = store.elements.find(e => e.id === store.selection[0]);
        if (selEl && selEl.type === 'bpmnPool') {
            const laneCount = selEl.bpmnLaneCount ?? 1;
            const isVertical = selEl.bpmnOrientation === 'vertical';
            const dividerThreshold = 6 / store.viewState.scale;
            const poolLabelW = selEl.bpmnPoolLabelSize ?? Math.min(selEl.width * 0.06, 35);
            const laneLabelW = selEl.bpmnLaneLabelSize ?? Math.min(selEl.width * 0.05, 28);
            const poolLabelH = selEl.bpmnPoolLabelSize ?? Math.min(selEl.height * 0.08, 30);
            const laneLabelH = selEl.bpmnLaneLabelSize ?? Math.min(selEl.height * 0.06, 25);

            // Header divider detection (pool label column / lane label column)
            if (isVertical) {
                // Vertical: pool label divider is horizontal at y + poolLabelH
                const poolDivY = selEl.y + poolLabelH;
                if (Math.abs(y - poolDivY) < dividerThreshold &&
                    x >= selEl.x && x <= selEl.x + selEl.width) {
                    pushToHistory();
                    pState.poolHeaderResizeType = 'pool';
                    pState.poolHeaderResizeElementId = selEl.id;
                    pState.poolHeaderResizeStartPos = y;
                    pState.poolHeaderResizeInitialSize = poolLabelH;
                    pState.isDragging = true;
                    return;
                }
                // Lane label divider is horizontal at y + poolLabelH + laneLabelH
                if (laneCount > 1) {
                    const laneDivY = selEl.y + poolLabelH + laneLabelH;
                    if (Math.abs(y - laneDivY) < dividerThreshold &&
                        x >= selEl.x && x <= selEl.x + selEl.width) {
                        pushToHistory();
                        pState.poolHeaderResizeType = 'lane';
                        pState.poolHeaderResizeElementId = selEl.id;
                        pState.poolHeaderResizeStartPos = y;
                        pState.poolHeaderResizeInitialSize = laneLabelH;
                        pState.isDragging = true;
                        return;
                    }
                }
            } else {
                // Horizontal: pool label divider is vertical at x + poolLabelW
                const poolDivX = selEl.x + poolLabelW;
                if (Math.abs(x - poolDivX) < dividerThreshold &&
                    y >= selEl.y && y <= selEl.y + selEl.height) {
                    pushToHistory();
                    pState.poolHeaderResizeType = 'pool';
                    pState.poolHeaderResizeElementId = selEl.id;
                    pState.poolHeaderResizeStartPos = x;
                    pState.poolHeaderResizeInitialSize = poolLabelW;
                    pState.isDragging = true;
                    return;
                }
                // Lane label divider is vertical at x + poolLabelW + laneLabelW
                if (laneCount > 1) {
                    const laneDivX = selEl.x + poolLabelW + laneLabelW;
                    if (Math.abs(x - laneDivX) < dividerThreshold &&
                        y >= selEl.y && y <= selEl.y + selEl.height) {
                        pushToHistory();
                        pState.poolHeaderResizeType = 'lane';
                        pState.poolHeaderResizeElementId = selEl.id;
                        pState.poolHeaderResizeStartPos = x;
                        pState.poolHeaderResizeInitialSize = laneLabelW;
                        pState.isDragging = true;
                        return;
                    }
                }
            }

            // Lane content divider resize detection
            if (laneCount > 1) {
                const heights = selEl.bpmnLaneHeights ?? Array.from({ length: laneCount }, () => 1 / laneCount);
                const totalSize = isVertical ? selEl.width : selEl.height;
                const sum = heights.reduce((a, b) => a + b, 0);
                const normalizedHeights = heights.map(h => (h / sum) * totalSize);

                if (isVertical) {
                    let laneX = selEl.x;
                    for (let i = 0; i < laneCount - 1; i++) {
                        laneX += normalizedHeights[i];
                        if (Math.abs(x - laneX) < dividerThreshold &&
                            y >= selEl.y + poolLabelH && y <= selEl.y + selEl.height) {
                            pushToHistory();
                            pState.poolLaneResizeIndex = i;
                            pState.poolLaneResizeElementId = selEl.id;
                            pState.poolLaneResizeStartPos = x;
                            pState.poolLaneResizeInitialHeights = [...heights];
                            pState.isDragging = true;
                            return;
                        }
                    }
                } else {
                    let laneY = selEl.y;
                    for (let i = 0; i < laneCount - 1; i++) {
                        laneY += normalizedHeights[i];
                        if (Math.abs(y - laneY) < dividerThreshold &&
                            x >= selEl.x + poolLabelW && x <= selEl.x + selEl.width) {
                            pushToHistory();
                            pState.poolLaneResizeIndex = i;
                            pState.poolLaneResizeElementId = selEl.id;
                            pState.poolLaneResizeStartPos = y;
                            pState.poolLaneResizeInitialHeights = [...heights];
                            pState.isDragging = true;
                            return;
                        }
                    }
                }
            }
        }
    }

    // UML Class scroll arrow click + section divider resize detection
    if (store.selection.length === 1) {
        const selEl = store.elements.find(e => e.id === store.selection[0]);
        if (selEl && selEl.type === 'umlClass') {
            const measureRenderer = getMeasureRenderer();
            if (measureRenderer) {
                const layout = calculateUmlClassLayout(measureRenderer, selEl);
                const SCROLL_STEP = 30;
                const btnSize = 10;
                const btnX = selEl.x + selEl.width - btnSize - 4;

                // Scroll arrow click detection for attributes section
                if (layout.attrOverflows) {
                    const sectionTop = selEl.y + layout.headerHeight;
                    const sectionHeight = layout.attrHeight;
                    const scrollY = selEl.umlAttrScrollY || 0;
                    const maxScroll = Math.max(0, layout.attrContentHeight - sectionHeight);

                    // Up arrow area
                    if (scrollY > 0.5 &&
                        x >= btnX - 1 && x <= btnX + btnSize + 1 &&
                        y >= sectionTop + 2 && y <= sectionTop + 2 + btnSize + 2) {
                        updateElement(selEl.id, { umlAttrScrollY: Math.max(0, scrollY - SCROLL_STEP) });
                        return;
                    }
                    // Down arrow area
                    const downBtnY = sectionTop + sectionHeight - btnSize - 5;
                    if (scrollY < maxScroll - 0.5 &&
                        x >= btnX - 1 && x <= btnX + btnSize + 1 &&
                        y >= downBtnY - 1 && y <= downBtnY + btnSize + 1) {
                        updateElement(selEl.id, { umlAttrScrollY: Math.min(maxScroll, scrollY + SCROLL_STEP) });
                        return;
                    }
                }

                // Scroll arrow click detection for methods section
                if (layout.methodsOverflows) {
                    const sectionTop = selEl.y + layout.headerHeight + layout.attrHeight;
                    const sectionHeight = layout.methodsHeight;
                    const scrollY = selEl.umlMethodsScrollY || 0;
                    const maxScroll = Math.max(0, layout.methodsContentHeight - sectionHeight);

                    // Up arrow area
                    if (scrollY > 0.5 &&
                        x >= btnX - 1 && x <= btnX + btnSize + 1 &&
                        y >= sectionTop + 2 && y <= sectionTop + 2 + btnSize + 2) {
                        updateElement(selEl.id, { umlMethodsScrollY: Math.max(0, scrollY - SCROLL_STEP) });
                        return;
                    }
                    // Down arrow area
                    const downBtnY = sectionTop + sectionHeight - btnSize - 5;
                    if (scrollY < maxScroll - 0.5 &&
                        x >= btnX - 1 && x <= btnX + btnSize + 1 &&
                        y >= downBtnY - 1 && y <= downBtnY + btnSize + 1) {
                        updateElement(selEl.id, { umlMethodsScrollY: Math.min(maxScroll, scrollY + SCROLL_STEP) });
                        return;
                    }
                }

                // Header-Attributes divider
                const dividerThreshold = 6 / store.viewState.scale;
                const divider1Y = selEl.y + layout.headerHeight;
                if (Math.abs(y - divider1Y) < dividerThreshold &&
                    x >= selEl.x && x <= selEl.x + selEl.width) {
                    pushToHistory();
                    pState.umlDividerType = 'header';
                    pState.umlDividerElementId = selEl.id;
                    pState.umlDividerStartPos = y;
                    pState.umlDividerInitialHeaderHeight = layout.headerHeight;
                    pState.umlDividerInitialAttrHeight = layout.attrHeight;
                    pState.isDragging = true;
                    return;
                }

                // Attributes-Methods divider
                if (layout.hasAttributes && layout.hasMethods) {
                    const divider2Y = selEl.y + layout.headerHeight + layout.attrHeight;
                    if (Math.abs(y - divider2Y) < dividerThreshold &&
                        x >= selEl.x && x <= selEl.x + selEl.width) {
                        pushToHistory();
                        pState.umlDividerType = 'attr';
                        pState.umlDividerElementId = selEl.id;
                        pState.umlDividerStartPos = y;
                        pState.umlDividerInitialHeaderHeight = layout.headerHeight;
                        pState.umlDividerInitialAttrHeight = layout.attrHeight;
                        pState.isDragging = true;
                        return;
                    }
                }
            }
        }

        // 2-section UML shapes: umlInterface, umlEnum, umlState — scroll arrows + header divider
        if (selEl && TWO_SECTION_UML.has(selEl.type)) {
            const measureRenderer = getMeasureRenderer();
            if (measureRenderer) {
                const bodyProp = selEl.type === 'umlInterface' ? 'methodsText' : 'attributesText';
                const scrollProp = selEl.type === 'umlInterface' ? 'umlMethodsScrollY' : 'umlAttrScrollY';
                const layout = calculateUml2SectionLayout(measureRenderer, selEl, bodyProp as any);
                const SCROLL_STEP = 30;
                const btnSize = 10;
                const btnX = selEl.x + selEl.width - btnSize - 4;

                // Scroll arrow click detection for body section
                if (layout.bodyOverflows) {
                    const sectionTop = selEl.y + layout.headerHeight;
                    const sectionHeight = layout.bodyHeight;
                    const scrollY = (selEl as any)[scrollProp] || 0;
                    const maxScroll = Math.max(0, layout.bodyContentHeight - sectionHeight);

                    // Up arrow area
                    if (scrollY > 0.5 &&
                        x >= btnX - 1 && x <= btnX + btnSize + 1 &&
                        y >= sectionTop + 2 && y <= sectionTop + 2 + btnSize + 2) {
                        updateElement(selEl.id, { [scrollProp]: Math.max(0, scrollY - SCROLL_STEP) });
                        return;
                    }
                    // Down arrow area
                    const downBtnY = sectionTop + sectionHeight - btnSize - 5;
                    if (scrollY < maxScroll - 0.5 &&
                        x >= btnX - 1 && x <= btnX + btnSize + 1 &&
                        y >= downBtnY - 1 && y <= downBtnY + btnSize + 1) {
                        updateElement(selEl.id, { [scrollProp]: Math.min(maxScroll, scrollY + SCROLL_STEP) });
                        return;
                    }
                }

                // Header divider
                const dividerThreshold = 6 / store.viewState.scale;
                const dividerY = selEl.y + layout.headerHeight;
                if (Math.abs(y - dividerY) < dividerThreshold &&
                    x >= selEl.x && x <= selEl.x + selEl.width) {
                    pushToHistory();
                    pState.umlDividerType = 'header';
                    pState.umlDividerElementId = selEl.id;
                    pState.umlDividerStartPos = y;
                    pState.umlDividerInitialHeaderHeight = layout.headerHeight;
                    pState.umlDividerInitialAttrHeight = 0; // not used for 2-section
                    pState.isDragging = true;
                    return;
                }
            }
        }
    }

    // Hit Test Body
    let hitId: string | null = null;
    const threshold = 10 / store.viewState.scale;

    // NOTE: the group-bounding-box hit (select a whole group by clicking its area)
    // is handled as a FALLBACK further down — only when the per-element hit-test
    // below finds nothing. Doing it pre-emptively here would shadow an on-top
    // element sitting in the gap between members (e.g. a connector between two
    // grouped shapes), making it un-clickable.

    const elementMap = new Map<string, DrawingElement>();
    for (const el of store.elements) elementMap.set(el.id, el);

    const sortedElements = store.elements.map((el, index) => {
        const layer = store.layers.find(l => l.id === el.layerId);
        return { el, index, layerOrder: layer?.order ?? 999, layerVisible: isLayerVisible(el.layerId) };
    }).sort((a, b) => {
        if (a.layerOrder !== b.layerOrder) return b.layerOrder - a.layerOrder;
        return b.index - a.index;
    });

    // Hit Testing must respect Animation
    const currentTime = (window as any).yappyGlobalTime || 0;
    const shouldAnimate = store.appMode === 'presentation' || store.isPreviewing;
    const animatedStates = calculateAllAnimatedStates(store.elements, currentTime, shouldAnimate);
    // …including Animation mode's FRAME timeline, which is a separate spine from
    // the seconds-based one above and applies while authoring, not just while
    // presenting. Without it a click mid-tween picks the shape at its keyframe
    // pose rather than where it is drawn.
    //
    // Layer order matters and is the renderer's (canvas.tsx Object.assigns the
    // frame overrides OVER the composition state): orbit/spin first, frame
    // override last. The other order looks equivalent and is not — the spine
    // above reports STATIC x/y for EVERY element when nothing is orbiting or
    // spinning, so applying it last quietly puts the shape back at its keyframe.
    const frameOverrides = animFrameOverrides();

    // Alt+click (Select tool, no other modifier): collect every hit, top first, to dig.
    const digging = e.altKey && !e.shiftKey && !e.ctrlKey && !e.metaKey
        && store.selectedTool === 'selection' && store.selectVariant !== 'wand';
    const digHits: string[] = [];

    for (const { el, layerVisible } of sortedElements) {
        if (!layerVisible) continue;
        if (!helpers.canInteractWithElement(el)) continue;

        const animState = animatedStates.get(el.id);
        const frameOv = frameOverrides?.[el.id];
        const testEl = helpers.applyMasterProjection(animState || frameOv ? {
            ...el,
            ...(animState ? { x: animState.x, y: animState.y, angle: animState.angle } : {}),
            ...(frameOv ?? {}),
        } as DrawingElement : el);

        if (hitTestElement(testEl, x, y, threshold, store.elements, elementMap)) {
            if (!digging) { hitId = el.id; break; }
            digHits.push(el.id);
        }
    }
    // Alt+click digs: the object beneath the selected one under the pointer, round to the top
    // again after the bottom (with none of them selected, the one beneath the front one).
    if (digging) hitId = digPick(digHits, store.selection, unitKeyOf);

    if (hitId && store.selectedTool === 'selection' && store.selectVariant === 'wand') {
        // Magic Wand: the click picks everything that looks like this object — same fill,
        // or same stroke for an object with no fill. Shift/Ctrl adds to the selection.
        const ref = store.elements.find(el => el.id === hitId);
        const filled = !!ref?.backgroundColor && ref.backgroundColor !== 'transparent' && ref.backgroundColor !== 'none';
        const before = [...store.selection];
        const got = selectSimilar(hitId, filled ? 'fill' : 'stroke');
        if (e.shiftKey || e.ctrlKey || e.metaKey) setStore('selection', [...new Set([...before, ...got])]);
        pState.isDragging = false;
        return;
    }

    if (hitId) {
        const hitEl = store.elements.find(e => e.id === hitId);
        let idsToSelect = [hitId];

        // Clicking outside the isolated group leaves isolation (Illustrator), so
        // the click that follows selects normally rather than being trapped.
        if (hitEl && store.isolatedGroupIds.length > 0 && !isInIsolatedGroup(hitEl, store.isolatedGroupIds)) {
            exitGroupIsolationAll();
        }

        // Grouped elements select as their group — but only down to the level
        // we've stepped into, so inside an isolated group a click picks the one
        // object (or the one nested group) under the cursor.
        if (hitEl) {
            const unitId = unitGroupId(hitEl, store.isolatedGroupIds);
            if (unitId) {
                idsToSelect = store.elements
                    .filter(el => el.groupIds && el.groupIds.includes(unitId))
                    .map(el => el.id);
            }
        }

        const isAllSelected = idsToSelect.every(id => store.selection.includes(id));

        if (e.shiftKey || e.ctrlKey || e.metaKey) {
            if (isAllSelected) {
                // Keep it selected for now so a modifier+DRAG moves it (Shift also
                // constrains to an axis). If this turns out to be a click (no drag),
                // pointer-up toggles it out. Without this, Shift+drag-to-move a
                // selected element instantly deselected it and nothing moved.
                pState.pendingShiftDeselect = idsToSelect;
            } else {
                setStore('selection', s => [...new Set([...s, ...idsToSelect])]);
            }
        } else {
            if (!isAllSelected) {
                setStore('selection', idsToSelect);
            } else if (store.alignToKeyObject && store.selection.length > idsToSelect.length) {
                // Align-to-key: clicking an already-selected object promotes it to
                // the key (Illustrator's gesture), which here means moving it to
                // the end of the selection — that's where alignment reads the key
                // from. Only in key mode, so ordinary clicks don't quietly reorder
                // a selection other features read in order.
                const promoted = new Set(idsToSelect);
                setStore('selection', s => [...s.filter(id => !promoted.has(id)), ...idsToSelect]);
            }
        }

        if (store.selection.length > 0) {
            initMoveState(pState, x, y);
        }
    } else {
        // Clicked empty space - Check if hit selection bounding box
        if (store.selection.length > 0) {
            const box = getSelectionBoundingBox(store.elements, store.selection);
            if (box) {
                const threshold = 10 / store.viewState.scale;
                if (x >= box.x - threshold && x <= box.x + box.width + threshold &&
                    y >= box.y - threshold && y <= box.y + box.height + threshold) {

                    pushToHistory();
                    pState.isDragging = true;
                    pState.draggingHandle = null;
                    pState.startX = x;
                    pState.startY = y;

                    pState.initialPositions.clear();
                    store.elements.forEach(el => {
                        if (store.selection.includes(el.id)) {
                            pState.initialPositions.set(el.id, {
                                x: el.x,
                                y: el.y,
                                width: el.width,
                                height: el.height,
                                fontSize: el.fontSize,
                                points: el.points ? [...el.points] : undefined,
                                controlPoints: el.controlPoints ? el.controlPoints.map(cp => ({ ...cp })) : undefined
                            });
                        }
                    });
                    return;
                }
            }
        }

        // Fallback group hit: the click missed every element but lands inside a
        // group's bounding box (e.g. empty space between members) → select that
        // group. Runs after the per-element test so connectors/elements in the gap
        // win when actually clicked.
        const sortedGroups = getGroupsSortedByPriority(store.elements, store.layers);
        for (const { groupId } of sortedGroups) {
            // While isolated, empty space inside the group we're editing must not
            // re-select the whole group — that would undo stepping into it.
            if (store.isolatedGroupIds.includes(groupId)) continue;
            const groupElements = store.elements.filter(el => el.groupIds && el.groupIds.includes(groupId));
            const hasInteractable = groupElements.some(el => helpers.canInteractWithElement(el) && isLayerVisible(el.layerId));
            if (!hasInteractable) continue;
            if (isPointInGroupBounds(x, y, groupId, store.elements)) {
                const idsToSelect = groupElements.map(el => el.id);
                const isAllSelected = idsToSelect.every(id => store.selection.includes(id));
                if (e.shiftKey || e.ctrlKey || e.metaKey) {
                    if (isAllSelected) setStore('selection', s => s.filter(id => !idsToSelect.includes(id)));
                    else setStore('selection', s => [...new Set([...s, ...idsToSelect])]);
                } else if (!isAllSelected) {
                    setStore('selection', idsToSelect);
                }
                if (store.selection.length > 0) initMoveState(pState, x, y);
                return;
            }
        }

        // Polygon lasso: the first click starts it; it lives across presses (select-shapes.ts).
        // Before the empty-click deselect below: the selection stays until the polygon closes
        // (finishing replaces it), so Esc on a half-placed polygon loses nothing.
        if (polygonMode()) {
            polygonHelpers = helpers; polygonSignals = signals;
            polygonAdditive = e.shiftKey || e.ctrlKey || e.metaKey;
            startPolygonLasso({ x, y });
            signals.setLassoPoints([{ x, y }]);
            return;
        }
        if (!e.shiftKey && !e.ctrlKey && !e.metaKey) {
            // A click on genuinely empty canvas steps back out of the group.
            if (store.isolatedGroupIds.length > 0) exitGroupIsolationAll();
            setStore('selection', []);
            setShowCanvasProperties(false);
        }
        // Start Selection Box, Lasso or Ellipse
        pState.isSelecting = true;
        pState.startX = x;
        pState.startY = y;
        if (lassoShaped()) {
            pState.lassoPoints = [{ x, y }];
            signals.setLassoPoints([{ x, y }]);
        } else {
            signals.setSelectionBox({ x, y, w: 0, h: 0 });
        }
    }
}

// ─── Pointer Move: Cursor, selection box, resize, rotate, move ──────

export function selectionOnMove(
    e: PointerEvent,
    x: number,
    y: number,
    pState: PointerState,
    helpers: PointerHelpers,
    signals: PointerSignals,
    SNAPPING_THROTTLE_MS: number
): void {
    // Cursor updates (when not dragging)
    if (!pState.isDragging) {
        const hit = getHandleAtPosition(x, y, animPosedElements(), store.selection, store.viewState.scale);
        const prevHover = pState.hoveredConnector;

        if (hit) {
            if (hit.handle === 'rotate') helpers.setCursor('grab');
            else if (hit.handle === 'tl' || hit.handle === 'br') helpers.setCursor('nwse-resize');
            else if (hit.handle === 'tr' || hit.handle === 'bl') helpers.setCursor('nesw-resize');
            else if (hit.handle === 'tm' || hit.handle === 'bm') helpers.setCursor('ns-resize');
            else if (hit.handle === 'lm' || hit.handle === 'rm') helpers.setCursor('ew-resize');
            else if (hit.handle.startsWith('segment-')) {
                // Determine segment direction for cursor
                const segEl = store.elements.find(e => e.id === hit.id);
                if (segEl && segEl.points) {
                    const segIdx = parseInt(hit.handle.replace('segment-', ''), 10);
                    const segPts = normalizePoints(segEl.points);
                    if (segIdx >= 0 && segIdx < segPts.length - 1) {
                        const isHoriz = Math.abs(segPts[segIdx].y - segPts[segIdx + 1].y) < 1;
                        helpers.setCursor(isHoriz ? 'ns-resize' : 'ew-resize');
                    } else {
                        helpers.setCursor('move');
                    }
                } else {
                    helpers.setCursor('move');
                }
                pState.hoveredConnector = null;
            } else if (hit.handle.startsWith('polypoint-')) {
                helpers.setCursor('move');
                pState.hoveredConnector = null;
            } else if (hit.handle.startsWith('control-')) {
                helpers.setCursor('move');
                pState.hoveredConnector = null;
            } else if (hit.handle.startsWith('path-')) {
                helpers.setCursor('move');
                pState.hoveredConnector = null;
            } else if (hit.handle === 'table-move' || hit.handle === 'text-move') {
                helpers.setCursor('move');
                pState.hoveredConnector = null;
            } else if (hit.handle.startsWith('connector-')) {
                helpers.setCursor('crosshair');
                pState.hoveredConnector = { elementId: hit.id, handle: hit.handle };
            } else if (hit.handle === 'mindmap-toggle' || hit.handle === 'mindmap-add-child') {
                helpers.setCursor('pointer');
                pState.hoveredConnector = null;
            } else {
                pState.hoveredConnector = null;
            }
        } else {
            helpers.setCursor('default');
            pState.hoveredConnector = null;
        }

        // Redraw if hover connector changed
        const isChanged = (prevHover && !pState.hoveredConnector) ||
            (!prevHover && pState.hoveredConnector) ||
            (prevHover && pState.hoveredConnector && (prevHover.elementId !== pState.hoveredConnector.elementId || prevHover.handle !== pState.hoveredConnector.handle));

        if (isChanged) {
            requestAnimationFrame(helpers.draw);
        }
    }

    // Polygon lasso: the outline follows the pointer to the next vertex.
    if (polygonLassoActive()) {
        if (polygonMode()) signals.setLassoPoints(polygonLassoPreview({ x, y }));
        else abandonPolygonLasso();
    }

    // Selection box / lasso drag
    if (pState.isSelecting) {
        if (store.selectedTool === 'selection' && store.selectVariant === 'ellipse') {
            const pts = ellipsePolygon(pState.startX, pState.startY, x, y, { circle: e.shiftKey, fromCentre: e.altKey });
            pState.lassoPoints = pts;
            signals.setLassoPoints(pts);
        } else if (store.selectedTool === 'lasso') {
            const pts = pState.lassoPoints;
            const last = pts[pts.length - 1];
            if (Math.hypot(x - last.x, y - last.y) > 3 / store.viewState.scale) {
                pts.push({ x, y });
                signals.setLassoPoints([...pts]);
            }
        } else {
            const w = x - pState.startX;
            const h = y - pState.startY;
            signals.setSelectionBox({
                x: w > 0 ? pState.startX : pState.startX + w,
                y: h > 0 ? pState.startY : pState.startY + h,
                w: Math.abs(w),
                h: Math.abs(h)
            });
        }
        return;
    }

    // Table column/row resize drag
    if (pState.isDragging && pState.tableResizeElementId) {
        const el = store.elements.find(e => e.id === pState.tableResizeElementId);
        if (!el) return;

        if (pState.tableResizeCol >= 0 && pState.tableResizeInitialWidths) {
            // Column resize: adjust fractional widths of col and col+1
            const dx = x - pState.tableResizeStartX;
            const fracDx = dx / el.width;
            const ci = pState.tableResizeCol;
            const order = el.tableColOrder ?? Array.from({ length: (el.tableCols ?? 3) }, (_, i) => i);
            const dataCi = order[ci];
            const dataNext = order[ci + 1];
            if (dataCi === undefined || dataNext === undefined) return;

            const newWidths = [...pState.tableResizeInitialWidths];
            const minFrac = 30 / el.width; // minimum ~30px
            const total = newWidths[dataCi] + newWidths[dataNext];
            let w1 = pState.tableResizeInitialWidths[dataCi] + fracDx;
            let w2 = total - w1;
            if (w1 < minFrac) { w1 = minFrac; w2 = total - w1; }
            if (w2 < minFrac) { w2 = minFrac; w1 = total - w2; }
            newWidths[dataCi] = w1;
            newWidths[dataNext] = w2;
            updateElement(el.id, { tableColWidths: newWidths });
            requestAnimationFrame(helpers.draw);
            return;
        }

        if (pState.tableResizeRow >= 0 && pState.tableResizeInitialHeights) {
            // Row resize: adjust fractional heights of row and row+1
            const dy = y - pState.tableResizeStartY;
            const fracDy = dy / el.height;
            const ri = pState.tableResizeRow;
            const heights = pState.tableResizeInitialHeights;
            if (ri + 1 >= heights.length) return;

            const newHeights = [...heights];
            const minFrac = 20 / el.height; // minimum ~20px
            const total = newHeights[ri] + newHeights[ri + 1];
            let h1 = heights[ri] + fracDy;
            let h2 = total - h1;
            if (h1 < minFrac) { h1 = minFrac; h2 = total - h1; }
            if (h2 < minFrac) { h2 = minFrac; h1 = total - h2; }
            newHeights[ri] = h1;
            newHeights[ri + 1] = h2;
            updateElement(el.id, { tableRowHeights: newHeights });
            requestAnimationFrame(helpers.draw);
            return;
        }

        // Cell selection drag
        if (pState.tableCellSelectionDragging && pState.tableCellSelection) {
            const cols = el.tableCols ?? 3;
            const rows = el.tableRows ?? 3;
            const hasHeader = el.tableHeaders !== false;
            const totalVisualRows = hasHeader ? rows + 1 : rows;
            const colWidths = el.tableColWidths ?? defaultColWidths(cols);
            const rowHeights = el.tableRowHeights ?? defaultRowHeights(totalVisualRows);
            const cellRects = computeCellRects(el.x, el.y, el.width, el.height, colWidths, rowHeights, el.tableColOrder, hasHeader);

            const hitCell = hitTestTableCell(x, y, cellRects);
            if (hitCell) {
                pState.tableCellSelection = {
                    ...pState.tableCellSelection,
                    endRow: hitCell.row,
                    endCol: hitCell.col
                };
                helpers.setTableCellSelection({ ...pState.tableCellSelection });
                requestAnimationFrame(helpers.draw);
            }
            return;
        }
    }

    // Table column drag-and-drop reorder
    if (pState.isDragging && pState.tableDragCol >= 0 && pState.tableDragElementId) {
        // If dragging significantly horizontally, it's a column reorder — cursor
        // feedback + a live drop indicator so the reorder isn't a blind drag.
        const dragDist = Math.abs(x - pState.startX);
        if (dragDist > 5 / store.viewState.scale) {
            helpers.setCursor('grabbing');
            const el = store.elements.find(e => e.id === pState.tableDragElementId);
            if (el && el.type === 'table') {
                const cols = el.tableCols ?? 3;
                const rows = el.tableRows ?? 3;
                const hasHeader = el.tableHeaders !== false;
                const totalVisualRows = hasHeader ? rows + 1 : rows;
                const colWidths = el.tableColWidths ?? defaultColWidths(cols);
                const rowHeights = el.tableRowHeights ?? defaultRowHeights(totalVisualRows);
                const cellRects = computeCellRects(el.x, el.y, el.width, el.height, colWidths, rowHeights, el.tableColOrder, hasHeader);
                const dropCell = hitTestTableCell(x, y, cellRects);
                signals.setTableColumnDrop(dropCell ? { elementId: el.id, sourceCol: pState.tableDragCol, targetCol: dropCell.dataCol } : null);
                requestAnimationFrame(helpers.draw);
            }
        }
        return;
    }

    // BPMN Pool header/lane-label column divider resize drag
    if (pState.isDragging && pState.poolHeaderResizeElementId && pState.poolHeaderResizeType) {
        const el = store.elements.find(e => e.id === pState.poolHeaderResizeElementId);
        if (!el) return;
        const isVertical = el.bpmnOrientation === 'vertical';
        const dPos = (isVertical ? y : x) - pState.poolHeaderResizeStartPos;
        let newSize = pState.poolHeaderResizeInitialSize + dPos;
        newSize = Math.max(15, Math.min(newSize, (isVertical ? el.height : el.width) * 0.3));
        const prop = pState.poolHeaderResizeType === 'pool' ? 'bpmnPoolLabelSize' : 'bpmnLaneLabelSize';
        updateElement(el.id, { [prop]: newSize });
        helpers.setCursor(isVertical ? 'row-resize' : 'col-resize');
        requestAnimationFrame(helpers.draw);
        return;
    }

    // BPMN Pool lane divider resize drag
    if (pState.isDragging && pState.poolLaneResizeElementId && pState.poolLaneResizeInitialHeights) {
        const el = store.elements.find(e => e.id === pState.poolLaneResizeElementId);
        if (!el) return;

        const isVertical = el.bpmnOrientation === 'vertical';
        const totalSize = isVertical ? el.width : el.height;
        const dPos = (isVertical ? x : y) - pState.poolLaneResizeStartPos;
        const fracD = dPos / totalSize;
        const idx = pState.poolLaneResizeIndex;
        const initial = pState.poolLaneResizeInitialHeights;

        const newHeights = [...initial];
        const minFrac = 20 / totalSize; // minimum ~20px
        const total = newHeights[idx] + newHeights[idx + 1];
        let h1 = initial[idx] + fracD;
        let h2 = total - h1;
        if (h1 < minFrac) { h1 = minFrac; h2 = total - h1; }
        if (h2 < minFrac) { h2 = minFrac; h1 = total - h2; }
        newHeights[idx] = h1;
        newHeights[idx + 1] = h2;
        updateElement(el.id, { bpmnLaneHeights: newHeights });
        helpers.setCursor(isVertical ? 'col-resize' : 'row-resize');
        requestAnimationFrame(helpers.draw);
        return;
    }

    // UML Class section divider drag
    if (pState.isDragging && pState.umlDividerElementId && pState.umlDividerType) {
        const el = store.elements.find(e => e.id === pState.umlDividerElementId);
        if (!el) return;

        const dy = y - pState.umlDividerStartPos;
        const MIN_SECTION = 25;

        if (pState.umlDividerType === 'header') {
            // Dragging header-attr divider: changes headerHeight
            let newHeaderH = pState.umlDividerInitialHeaderHeight + dy;
            newHeaderH = Math.max(MIN_SECTION, Math.min(newHeaderH, el.height - MIN_SECTION * 2));
            let newAttrH = pState.umlDividerInitialAttrHeight;
            const methodsH = el.height - newHeaderH - newAttrH;
            if (methodsH < MIN_SECTION) {
                newAttrH = el.height - newHeaderH - MIN_SECTION;
            }
            newAttrH = Math.max(MIN_SECTION, newAttrH);
            updateElement(el.id, { umlHeaderHeight: newHeaderH, umlAttrHeight: newAttrH });
        } else {
            // Dragging attr-methods divider: changes attrHeight
            const headerH = pState.umlDividerInitialHeaderHeight;
            let newAttrH = pState.umlDividerInitialAttrHeight + dy;
            newAttrH = Math.max(MIN_SECTION, Math.min(newAttrH, el.height - headerH - MIN_SECTION));
            updateElement(el.id, { umlAttrHeight: newAttrH });
        }

        helpers.setCursor('row-resize');
        requestAnimationFrame(helpers.draw);
        return;
    }

    // Table column/row edge cursor on hover (non-dragging)
    if (!pState.isDragging && store.selection.length === 1) {
        const selEl = store.elements.find(e => e.id === store.selection[0]);
        if (selEl && selEl.type === 'table') {
            const cols = selEl.tableCols ?? 3;
            const rows = selEl.tableRows ?? 3;
            const hasHeader = selEl.tableHeaders !== false;
            const totalVisualRows = hasHeader ? rows + 1 : rows;
            const colWidths = selEl.tableColWidths ?? defaultColWidths(cols);
            const rowHeights = selEl.tableRowHeights ?? defaultRowHeights(totalVisualRows);
            const cellRects = computeCellRects(selEl.x, selEl.y, selEl.width, selEl.height, colWidths, rowHeights, selEl.tableColOrder, hasHeader);
            const edgeThreshold = 6 / store.viewState.scale;

            if (hitTestColEdge(x, y, cellRects, edgeThreshold)) {
                helpers.setCursor('col-resize');
            } else if (hitTestRowEdge(x, y, cellRects, edgeThreshold)) {
                helpers.setCursor('row-resize');
            }
        }

        // BPMN Pool divider hover cursors
        if (selEl && selEl.type === 'bpmnPool') {
            const laneCount = selEl.bpmnLaneCount ?? 1;
            const isVertical = selEl.bpmnOrientation === 'vertical';
            const dividerThreshold = 6 / store.viewState.scale;
            const poolLabelW = selEl.bpmnPoolLabelSize ?? Math.min(selEl.width * 0.06, 35);
            const laneLabelW = selEl.bpmnLaneLabelSize ?? Math.min(selEl.width * 0.05, 28);
            const poolLabelH = selEl.bpmnPoolLabelSize ?? Math.min(selEl.height * 0.08, 30);
            const laneLabelH = selEl.bpmnLaneLabelSize ?? Math.min(selEl.height * 0.06, 25);

            // Header divider hover
            if (isVertical) {
                if (Math.abs(y - (selEl.y + poolLabelH)) < dividerThreshold &&
                    x >= selEl.x && x <= selEl.x + selEl.width) {
                    helpers.setCursor('row-resize');
                } else if (laneCount > 1 && Math.abs(y - (selEl.y + poolLabelH + laneLabelH)) < dividerThreshold &&
                    x >= selEl.x && x <= selEl.x + selEl.width) {
                    helpers.setCursor('row-resize');
                }
            } else {
                if (Math.abs(x - (selEl.x + poolLabelW)) < dividerThreshold &&
                    y >= selEl.y && y <= selEl.y + selEl.height) {
                    helpers.setCursor('col-resize');
                } else if (laneCount > 1 && Math.abs(x - (selEl.x + poolLabelW + laneLabelW)) < dividerThreshold &&
                    y >= selEl.y && y <= selEl.y + selEl.height) {
                    helpers.setCursor('col-resize');
                }
            }

            // Lane divider hover
            if (laneCount > 1) {
                const heights = selEl.bpmnLaneHeights ?? Array.from({ length: laneCount }, () => 1 / laneCount);
                const totalSize = isVertical ? selEl.width : selEl.height;
                const sum = heights.reduce((a, b) => a + b, 0);
                const normalizedHeights = heights.map(h => (h / sum) * totalSize);

                if (isVertical) {
                    let laneX = selEl.x;
                    for (let i = 0; i < laneCount - 1; i++) {
                        laneX += normalizedHeights[i];
                        if (Math.abs(x - laneX) < dividerThreshold &&
                            y >= selEl.y + poolLabelH && y <= selEl.y + selEl.height) {
                            helpers.setCursor('col-resize');
                            break;
                        }
                    }
                } else {
                    let laneY = selEl.y;
                    for (let i = 0; i < laneCount - 1; i++) {
                        laneY += normalizedHeights[i];
                        if (Math.abs(y - laneY) < dividerThreshold &&
                            x >= selEl.x + poolLabelW && x <= selEl.x + selEl.width) {
                            helpers.setCursor('row-resize');
                            break;
                        }
                    }
                }
            }
        }

        // UML Class divider hover cursors
        if (selEl && selEl.type === 'umlClass') {
            const dividerThreshold = 6 / store.viewState.scale;
            const measureRenderer = getMeasureRenderer();
            if (measureRenderer) {
                const layout = calculateUmlClassLayout(measureRenderer, selEl);
                const divider1Y = selEl.y + layout.headerHeight;
                if (Math.abs(y - divider1Y) < dividerThreshold &&
                    x >= selEl.x && x <= selEl.x + selEl.width) {
                    helpers.setCursor('row-resize');
                } else if (layout.hasAttributes && layout.hasMethods) {
                    const divider2Y = selEl.y + layout.headerHeight + layout.attrHeight;
                    if (Math.abs(y - divider2Y) < dividerThreshold &&
                        x >= selEl.x && x <= selEl.x + selEl.width) {
                        helpers.setCursor('row-resize');
                    }
                }
            }
        }

        // 2-section UML divider hover cursors
        if (selEl && TWO_SECTION_UML.has(selEl.type)) {
            const dividerThreshold = 6 / store.viewState.scale;
            const measureRenderer = getMeasureRenderer();
            if (measureRenderer) {
                const bodyProp = selEl.type === 'umlInterface' ? 'methodsText' : 'attributesText';
                const layout = calculateUml2SectionLayout(measureRenderer, selEl, bodyProp as any);
                const dividerY = selEl.y + layout.headerHeight;
                if (Math.abs(y - dividerY) < dividerThreshold &&
                    x >= selEl.x && x <= selEl.x + selEl.width) {
                    helpers.setCursor('row-resize');
                }
            }
        }
    }

    if (pState.isDragging && store.selection.length > 0) {
        const id = store.selection[0];
        const el = store.elements.find(e => e.id === id);
        if (!el) return;

        if (pState.draggingHandle && !helpers.canInteractWithElement(el)) {
            return;
        }

        if (pState.draggingHandle) {
            handleResize(e, x, y, id, el, pState, helpers, signals);
        } else {
            // Minimum drag threshold to prevent accidental moves on click
            const dragDist = Math.hypot(x - pState.startX, y - pState.startY);
            if (dragDist < 3 / store.viewState.scale) return;

            // Past the threshold this is a real drag rather than a click, which is
            // what makes it safe to split an animation tween span here — a plain
            // pointer-down on a shape body is also just "select it" and must never
            // mutate the timeline, so unlike a handle grab this cannot happen on
            // down. Without the split the move edits the span's LEFT keyframe and
            // the tween re-interpolates, so the shape crawls after the cursor at
            // (1−p) of the drag distance instead of following it.
            //
            // The new cel holds the pose that was already on screen, so re-snapshotting
            // against it while KEEPING startX/startY gives exact 1:1 tracking with no
            // jump and no dead zone. Idempotent, so no per-gesture flag is needed.
            const remap = splitTweenAtPlayhead(store.selection);
            if (remap.size > 0) {
                setStore('selection', store.selection.map(sid => remap.get(sid) ?? sid));
                captureMoveSet(pState);
            }
            // The selection may now point at the new cel's copies — re-resolve.
            const moveId = store.selection[0];
            const moveEl = store.elements.find(me => me.id === moveId);
            if (!moveEl) return;

            // Alt+drag on 3D shapes: change viewAngle instead of moving
            // Once 3D mode is entered, stay in it for the entire drag (prevents
            // accidental panning if Alt key state flickers between move events)
            const is3DShape = ['solidBlock', 'perspectiveBlock', 'openBox', 'cylinder', 'isometricCube'].includes(moveEl.type);
            const already3DMode = pState.initial3DViewAngle !== undefined;
            if ((e.altKey || already3DMode) && is3DShape && store.selection.length === 1) {
                handle3DViewAngle(e, x, y, moveId, moveEl, pState, helpers);
                return;
            }

            handleMove(e, x, y, pState, helpers, signals, SNAPPING_THROTTLE_MS);
        }
    }
}

// ─── Resize/Rotate logic ────────────────────────────────────────────

function handleResize(
    e: PointerEvent,
    x: number,
    y: number,
    id: string,
    el: DrawingElement,
    pState: PointerState,
    helpers: PointerHelpers,
    signals: PointerSignals
): void {
    // Binding Logic for connectors only (arrows/organicBranch) — not plain lines
    if ((el.type === 'arrow' || el.type === 'organicBranch') && (pState.draggingHandle === 'tl' || pState.draggingHandle === 'br')) {
        const match = helpers.checkBinding(x, y, el.id);
        if (match) {
            signals.setSuggestedBinding({ elementId: match.element.id, px: match.snapPoint.x, py: match.snapPoint.y, position: match.position });
            x = match.snapPoint.x;
            y = match.snapPoint.y;
        } else {
            signals.setSuggestedBinding(null);
        }
    } else {
        signals.setSuggestedBinding(null);
    }

    // Move the rotation pivot. Pure UI state — no element mutation, no history.
    if (pState.draggingHandle === 'pivot') {
        setTransformPivot(x, y, store.selection);
        bumpDirtyRevision();
        return;
    }

    // Draggable in-shape label — apply the world drag delta in the element's local
    // (unrotated) frame, so `textOffsetX/Y` tracks the pointer even for rotated shapes.
    if (pState.draggingHandle === 'text-move' && pState.textMoveId) {
        const t = store.elements.find(e => e.id === pState.textMoveId);
        if (t) {
            const dx = x - pState.startX, dy = y - pState.startY;
            const a = -(t.angle || 0);
            const lx = dx * Math.cos(a) - dy * Math.sin(a);
            const ly = dx * Math.sin(a) + dy * Math.cos(a);
            updateElement(t.id, {
                textOffsetX: Math.round(pState.textOffsetStartX + lx),
                textOffsetY: Math.round(pState.textOffsetStartY + ly),
            }, false);
        }
        return;
    }

    // Multi-selection / group rotate — spin every selected element around the group centre.
    // Uses the initial positions captured on pointer-down (so it's drift-free / absolute).
    if (pState.draggingHandle === 'rotate' && store.selection.length > 1) {
        const pivot = { x: pState.initialElementX + pState.initialElementWidth / 2, y: pState.initialElementY + pState.initialElementHeight / 2 };
        const startA = Math.atan2(pState.startY - pivot.y, pState.startX - pivot.x);
        const delta = Math.atan2(y - pivot.y, x - pivot.x) - startA;
        const cosd = Math.cos(delta), sind = Math.sin(delta);
        pState.initialPositions.forEach((init: any, elId: string) => {
            const cx = init.x + init.width / 2, cy = init.y + init.height / 2;
            const rx = cx - pivot.x, ry = cy - pivot.y;
            const ncx = pivot.x + rx * cosd - ry * sind;
            const ncy = pivot.y + rx * sind + ry * cosd;
            updateElement(elId, { x: ncx - init.width / 2, y: ncy - init.height / 2, angle: (init.angle || 0) + delta }, false);
        });
        bumpDirtyRevision();
        return;
    }

    // Rotate — about the (possibly custom) reference point, not always the centre.
    if (pState.draggingHandle === 'rotate') {
        const pivot = getElementPivot(el, store.selection);
        let newAngle = Math.atan2(y - pivot.y, x - pivot.x) + Math.PI / 2;
        // Shift constrains rotation to clean 15° increments.
        if (e.shiftKey) newAngle = snapAngleRad(newAngle, 15);
        const custom = getCustomPivot(store.selection);
        if (custom) {
            // Rotating about an off-centre pivot also orbits the element's centre:
            // rotate the centre around the pivot by this move's angle delta.
            const d = newAngle - (el.angle || 0);
            const cosd = Math.cos(d), sind = Math.sin(d);
            const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
            const rx = cx - pivot.x, ry = cy - pivot.y;
            const ncx = pivot.x + rx * cosd - ry * sind;
            const ncy = pivot.y + rx * sind + ry * cosd;
            updateElement(id, { angle: newAngle, x: ncx - el.width / 2, y: ncy - el.height / 2 });
        } else {
            updateElement(id, { angle: newAngle });
        }
        return;
    }

    // Envelope / mesh warp — drag one grid control point. The pointer is mapped into the
    // element's centred-local frame (un-rotate, then subtract centre) where the points live.
    if (pState.draggingHandle && pState.draggingHandle.startsWith('warp-')) {
        const wi = parseInt(pState.draggingHandle.slice(5), 10);
        const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
        const ur = rotatePoint(x, y, cx, cy, -(el.angle || 0));
        const grid = getWarpGrid(el.warp) || defaultWarpGrid(el.width, el.height, 2, 2);
        const points = grid.points.map(p => ({ ...p }));
        if (wi >= 0 && wi < points.length) points[wi] = { x: ur.x - cx, y: ur.y - cy };
        updateElement(id, { warp: { rows: grid.rows, cols: grid.cols, points } }, false);
        return;
    }

    // Free Transform DISTORT — Ctrl/Cmd + drag a corner handle. That corner follows the
    // pointer; the other three stay put.
    //
    // Implemented as a 2×2 *projective* envelope cage rather than as new geometry, which is
    // what makes it cheap and complete: `getShapeGeometry` already applies `el.warp` to
    // whatever geometry a shape has, so rendering (both styles), hit-testing, SVG export and
    // undo all work with no further code. Projective (a homography) rather than the default
    // bilinear map because pulling one corner of a quad is a perspective change — bilinear
    // would bow the two adjacent edges instead of keeping them straight.
    //
    // The cage is created lazily HERE and not on pointer-down, so a Ctrl-click that never
    // becomes a drag leaves the element exactly as it was.
    if (pState.distortCorner) {
        const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
        const ur = rotatePoint(x, y, cx, cy, -(el.angle || 0));
        const grid = getWarpGrid(el.warp) ?? { ...defaultWarpGrid(el.width, el.height, 2, 2), projective: true };
        // Only a 2×2 cage has "corners" in this sense. On a finer mesh warp, fall through
        // to an ordinary resize rather than silently moving one mesh node.
        if (grid.rows === 2 && grid.cols === 2) {
            const CORNER_INDEX = { tl: 0, tr: 1, bl: 2, br: 3 } as const;
            const points = grid.points.map(p => ({ ...p }));
            points[CORNER_INDEX[pState.distortCorner]] = { x: ur.x - cx, y: ur.y - cy };
            updateElement(id, { warp: { rows: 2, cols: 2, points, projective: true } } as Partial<DrawingElement>, false);
            return;
        }
    }

    // Free Transform shear — Ctrl/Cmd + drag a side handle. Drag the top/bottom handle
    // horizontally to shear X, the left/right handle vertically to shear Y. The drag delta
    // is projected into the element's local frame (rotation-aware) and converted to a shear
    // factor: moving an edge at local distance ±h/2 (or ±w/2) by `d` ⇒ factor 2·d/h.
    if (pState.shearing) {
        const a = el.angle || 0;
        let ddx = x - pState.startX;
        let ddy = y - pState.startY;
        if (a) {
            const c = Math.cos(a), s = Math.sin(a);
            const lx = ddx * c + ddy * s, ly = -ddx * s + ddy * c;
            ddx = lx; ddy = ly;
        }
        const h = pState.initialElementHeight || 1;
        const w = pState.initialElementWidth || 1;
        const updates: Record<string, number> = {};
        switch (pState.draggingHandle) {
            case 'tm': updates.shearX = pState.shearInitialX - 2 * ddx / h; break;
            case 'bm': updates.shearX = pState.shearInitialX + 2 * ddx / h; break;
            case 'lm': updates.shearY = pState.shearInitialY - 2 * ddy / w; break;
            case 'rm': updates.shearY = pState.shearInitialY + 2 * ddy / w; break;
        }
        updateElement(id, updates, false);
        return;
    }

    // RESIZING
    let resizeX = x;
    let resizeY = y;

    // Snap handle position to grid if enabled
    if (store.gridSettings.snapToGrid) {
        const snapped = gridSnap(x, y, store.gridSettings);
        resizeX = snapped.x;
        resizeY = snapped.y;
    }

    // Rotation-aware resize: for a single rotated element, project the world-space
    // drag delta into the element's local (un-rotated) frame so corner/edge handles
    // scale along the element's own axes. newX/newY are recomputed below from a pinned
    // anchor. (Multi-selection group resize stays world-axis-aligned, like Illustrator.)
    const isMultiResize = store.selection.length > 1;
    const resizeAngle = (!isMultiResize && el) ? (el.angle || 0) : 0;
    let dx = resizeX - pState.startX;
    let dy = resizeY - pState.startY;
    if (resizeAngle) {
        const c = Math.cos(resizeAngle), s = Math.sin(resizeAngle);
        const ldx = dx * c + dy * s;   // Rot(-angle) · worldDelta
        const ldy = -dx * s + dy * c;
        dx = ldx; dy = ldy;
    }

    // Apply Constraints (Proportional Resizing)
    const isMulti = store.selection.length > 1;
    const firstEl = store.elements.find(e => e.id === store.selection[0]);
    // pState.secondaryContact = Procreate "second finger" while dragging with a
    // stylus → proportional resize, just like holding Shift.
    let isConstrained = e.shiftKey || pState.secondaryContact || (store.selection.length === 1 && firstEl?.constrained);

    // Text/richtext: side handles resize the box (width re-wraps, no aspect lock). CORNERS scale
    // the text itself (see applyResize), and there Shift means what it means everywhere else:
    // proportional.
    if (store.selection.length === 1 && (firstEl?.type === 'text' || firstEl?.type === 'richtext')
        && !isTextCornerHandle(pState.draggingHandle)) {
        isConstrained = false;
    }

    // Alt+Shift scales about the centre (grows equally on all sides) instead of
    // pinning the opposite anchor. Alt+Shift rather than plain Alt because Alt on
    // its own is already the 3D view-angle drag (below) and the path-handle break.
    const fromCenter = e.altKey && !!isConstrained;

    // Ruler guides pull the edge(s) the handle moves, ahead of the grid on that axis. Measured
    // from the raw pointer, so the grid's rounding can't push an edge out of a guide's reach.
    // Only on an unturned box (a turned one's edges are not vertical or horizontal), and not on a
    // proportional corner. Off with snapping (Alt+Q), like every other snap.
    if (!resizeAngle && drawSnapEnabled() && pState.draggingHandle !== 'rotate' && TRANSFORM_HANDLES.has(pState.draggingHandle ?? '')) {
        const raw = snapResizeToGuides(pState.draggingHandle!, {
            x: pState.initialElementX, y: pState.initialElementY,
            width: pState.initialElementWidth, height: pState.initialElementHeight,
        }, x - pState.startX, y - pState.startY, activeSnapGuides(), DRAW_SNAP_PX / store.viewState.scale, !isConstrained);
        if (raw.x !== null) dx = raw.dx;
        if (raw.y !== null) dy = raw.dy;
        signals.setSnappingGuides([
            ...(raw.x !== null ? [{ type: 'vertical' as const, coordinate: raw.x, elementIds: [] }] : []),
            ...(raw.y !== null ? [{ type: 'horizontal' as const, coordinate: raw.y, elementIds: [] }] : []),
        ]);
    }

    const resized = computeResizeBox({
        handle: pState.draggingHandle!,
        dx, dy,
        initial: {
            x: pState.initialElementX,
            y: pState.initialElementY,
            width: pState.initialElementWidth,
            height: pState.initialElementHeight,
        },
        constrain: !!isConstrained,
        fromCenter,
        angle: resizeAngle,
    });
    const { x: newX, y: newY, width: newWidth, height: newHeight } = resized;

    // Bends, waypoints and control handles are stored in the element's UNROTATED frame and
    // hit-tested there, so the drag gets the pointer in that frame too — else a turned curve's
    // bend runs off at the element's angle to the pointer (#490).
    const own = () => {
        const cur = store.elements.find(e => e.id === id) ?? el; // live: a waypoint drag reshapes the frame
        const a = cur.angle || 0;
        if (!a) return { x, y };
        const cx = cur.x + cur.width / 2, cy = cur.y + cur.height / 2;
        const dx = x - cx, dy = y - cy, c = Math.cos(-a), s = Math.sin(-a);
        return { x: cx + dx * c - dy * s, y: cy + dx * s + dy * c };
    };
    if (pState.draggingHandle && pState.draggingHandle.startsWith('segment-')) {
        const p = own(); handleSegmentDrag(p.x, p.y, id, pState, e, signals);
    } else if (pState.draggingHandle && pState.draggingHandle.startsWith('polypoint-')) {
        const p = own(); handlePolypointDrag(p.x, p.y, id, pState, e, signals);
    } else if (pState.draggingHandle && pState.draggingHandle.startsWith('control-')) {
        const p = own(); handleControlPointDrag(p.x, p.y, id, pState, helpers);
    } else if (pState.draggingHandle && pState.draggingHandle.startsWith('path-')) {
        // Clock-Method constrain: Shift, the Procreate second-finger contact, or the
        // on-screen pen-constrain toggle snaps handles to 45°/90° while editing.
        // Alt breaks the handle pair (Alt on an *anchor* is already convert/insert, so
        // this only claims Alt over the in/out handles themselves — no collision).
        handlePathNodeDrag(x, y, id, pState, e.shiftKey || pState.secondaryContact || store.penConstrain, e.altKey);
    } else {
        // Shift on a text element's SIDE handle scales the letters along that axis (Illustrator's
        // horizontal / vertical scale). Without Shift the side handles keep their meaning — set
        // the wrap width, resize the box — and Shift was otherwise unused there (see above).
        const h = pState.draggingHandle;
        pState.textAxisScale = !isMulti && e.shiftKey && (el.type === 'text' || el.type === 'richtext')
            && (h === 'lm' || h === 'rm' || h === 'tm' || h === 'bm');
        // APPLY RESIZE (Single or Group)
        applyResize(id, el, isMulti, newX, newY, newWidth, newHeight, pState, helpers);
    }
}

// ─── Text corner scaling ─────────────────────────────────────────────

function isTextCornerHandle(handle: string | null | undefined): boolean {
    return handle === 'tl' || handle === 'tr' || handle === 'bl' || handle === 'br';
}

/**
 * The text-attribute updates for a corner drag that scaled the box by (kx, ky) from its
 * starting state. Font size (and tracking, and any per-span sizes) scale with the HEIGHT;
 * the horizontal scale absorbs the remaining kx / ky, so the glyphs fill the new box exactly.
 * A proportional (Shift) drag has kx === ky and leaves the horizontal scale untouched.
 */
export function textCornerScaleUpdates(
    init: { fontSize?: number; textScaleX?: number; letterSpacing?: number; richText?: { fontSize?: number }[] },
    kx: number, ky: number,
): Partial<DrawingElement> {
    const k = Math.max(0.01, ky);
    const round = (n: number) => Math.round(n * 100) / 100;
    const fontSize = Math.max(1, round((init.fontSize || 28) * k));
    const scaleX = Math.min(20, Math.max(0.05, (init.textScaleX || 1) * (Math.max(0.01, kx) / k)));
    const out: Partial<DrawingElement> = {
        fontSize,
        // 1 is the default; store nothing rather than a float that is 1 to within rounding.
        textScaleX: Math.abs(scaleX - 1) < 0.005 ? undefined : Math.round(scaleX * 1000) / 1000,
    };
    if (init.letterSpacing) out.letterSpacing = round(init.letterSpacing * k);
    if (init.richText?.some(sp => sp.fontSize)) {
        out.richText = init.richText.map(sp => sp.fontSize ? { ...sp, fontSize: Math.max(1, round(sp.fontSize * k)) } : { ...sp }) as DrawingElement['richText'];
    }
    return out;
}

// ─── Control Point Dragging ─────────────────────────────────────────

function handleControlPointDrag(
    x: number,
    y: number,
    id: string,
    pState: PointerState,
    helpers: PointerHelpers
): void {
    const index = parseInt(pState.draggingHandle!.replace('control-', ''), 10);
    const element = store.elements.find(e => e.id === id);

    if (element) {
        let newControlPoints = element.controlPoints ? [...element.controlPoints] : [];

        while (newControlPoints.length <= index) {
            newControlPoints.push({ x: x, y: y });
        }

        if (element.controlPoints && element.controlPoints.length === 1 && index === 0) {
            // Curve Handle Logic
            let start = { x: element.x, y: element.y };
            let end = { x: element.x + element.width, y: element.y + element.height };
            if (element.points && element.points.length >= 2) {
                const pts = normalizePoints(element.points);
                if (pts.length > 0) {
                    start = { x: element.x + pts[0].x, y: element.y + pts[0].y };
                    end = { x: element.x + pts[pts.length - 1].x, y: element.y + pts[pts.length - 1].y };
                }
            }
            const cpX = 2 * x - 0.5 * start.x - 0.5 * end.x;
            const cpY = 2 * y - 0.5 * start.y - 0.5 * end.y;
            newControlPoints[0] = { x: cpX, y: cpY };
        } else {
            newControlPoints[index] = { x: x, y: y };
        }
        // Auto-convert straight to bezier when user drags a control point
        const updates: any = { controlPoints: newControlPoints };
        if ((element.curveType === 'straight' || !element.curveType) &&
            (element.type === 'line' || element.type === 'arrow')) {
            updates.curveType = 'bezier';
        }
        updateElement(element.id, updates);
        requestAnimationFrame(helpers.draw);
    }

    // Handle Custom Control Handles (Virtual handles like Top Control for Cube)
    const el = store.elements.find(e => e.id === id);
    if (el) {
        if (el.type === 'isometricCube' && pState.draggingHandle === 'control-1') {
            let newVRatio = (y - el.y) / el.height;
            newVRatio = Math.max(0.1, Math.min(0.9, newVRatio));
            const shapeRatio = Math.round(newVRatio * 100);

            let newHRatio = (x - el.x) / el.width;
            newHRatio = Math.max(0, Math.min(1, newHRatio));
            const sideRatio = Math.round(newHRatio * 100);

            updateElement(el.id, { shapeRatio, sideRatio }, false);
        } else if (el.type === 'cylinder' && pState.draggingHandle === 'control-1') {
            // Angle from the centre sets the axis direction; distance sets how open
            // the caps are (pull out → flatter, push in → rounder). Both caps follow.
            const dx = x - (el.x + el.width / 2);
            const dy = y - (el.y + el.height / 2);
            let angleDeg = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
            if (angleDeg < 0) angleDeg += 360;
            const capRatio = Math.round(cylinderCapRatioForDistance(el, angleDeg, Math.hypot(dx, dy)));
            updateElement(el.id, { viewAngle: angleDeg, capRatio }, false);
        } else if (el.type === 'solidBlock' && pState.draggingHandle === 'control-1') {
            const centerX = el.x + el.width / 2;
            const centerY = el.y + el.height / 2;
            const dx = x - centerX;
            const dy = y - centerY;

            let newDepth = Math.sqrt(dx * dx + dy * dy);
            newDepth = Math.round(newDepth);

            let angleRad = Math.atan2(dy, dx);
            let angleDeg = Math.round((angleRad * 180) / Math.PI);
            if (angleDeg < 0) angleDeg += 360;

            updateElement(el.id, { depth: newDepth, viewAngle: angleDeg }, false);
        } else if (el.type === 'perspectiveBlock') {
            handlePerspectiveBlockControl(x, y, el, pState);
        } else if ((el.type === 'star' || el.type === 'burst') && pState.draggingHandle === 'control-1') {
            let newRatio = (y - el.y) / el.height;
            newRatio = Math.max(0.1, Math.min(0.9, newRatio));
            const shapeRatio = Math.round(newRatio * 100);
            updateElement(el.id, { shapeRatio }, false);
        } else if (el.type === 'speechBubble' && pState.draggingHandle === 'control-1') {
            let newTailX = (x - el.x) / el.width;
            let newTailY = (y - el.y) / el.height;
            newTailX = Math.max(-0.5, Math.min(1.5, newTailX));
            newTailY = Math.max(-0.5, Math.min(1.5, newTailY));
            updateElement(el.id, { tailX: newTailX, tailY: newTailY }, false);
        }
    }
}

// ─── Perspective Block Control Points ───────────────────────────────

function handlePerspectiveBlockControl(
    x: number,
    y: number,
    el: DrawingElement,
    pState: PointerState
): void {
    if (pState.draggingHandle === 'control-1') {
        const centerX = el.x + el.width / 2;
        const centerY = el.y + el.height / 2;
        const dx = x - centerX - (el.skewX || 0) * el.width;
        const dy = y - centerY - (el.skewY || 0) * el.height;

        let newDepth = Math.sqrt(dx * dx + dy * dy);
        let angleRad = Math.atan2(dy, dx);
        let angleDeg = Math.round((angleRad * 180) / Math.PI);
        if (angleDeg < 0) angleDeg += 360;

        updateElement(el.id, { depth: Math.round(newDepth), viewAngle: angleDeg }, false);
    } else if (pState.draggingHandle === 'control-2' || pState.draggingHandle === 'control-3' || pState.draggingHandle === 'control-4' || pState.draggingHandle === 'control-5') {
        // Back Vertices (TL, TR, BR, BL)
        const mw = el.width / 2;
        const mh = el.height / 2;
        const centerX = el.x + mw;
        const centerY = el.y + mh;
        const angle = (el.viewAngle || 45) * Math.PI / 180;
        const depth = el.depth || 50;
        const baseBackCenterX = centerX + depth * Math.cos(angle);
        const baseBackCenterY = centerY + depth * Math.sin(angle);

        const imx = x - baseBackCenterX;
        const imy = y - baseBackCenterY;

        const sx = (pState.draggingHandle === 'control-3' || pState.draggingHandle === 'control-4') ? 1 : -1;
        const sy = (pState.draggingHandle === 'control-4' || pState.draggingHandle === 'control-5') ? 1 : -1;

        const distToCenter = Math.sqrt(imx * imx + imy * imy);
        const predictedDist = Math.sqrt((mw * mw) + (mh * mh));
        const newTaper = Math.max(0, Math.min(1, 1 - (distToCenter / predictedDist)));

        const newSkewX = (imx - sx * mw * (1 - newTaper)) / el.width;
        const newSkewY = (imy - sy * mh * (1 - newTaper)) / el.height;

        updateElement(el.id, { taper: newTaper, skewX: newSkewX, skewY: newSkewY }, false);
    } else if (pState.draggingHandle === 'control-6' || pState.draggingHandle === 'control-7' || pState.draggingHandle === 'control-8' || pState.draggingHandle === 'control-9') {
        // Front Vertices (TL, TR, BR, BL)
        const mw = el.width / 2;
        const mh = el.height / 2;
        const centerX = el.x + mw;
        const centerY = el.y + mh;

        const imx = x - centerX;
        const imy = y - centerY;

        const sx = (pState.draggingHandle === 'control-7' || pState.draggingHandle === 'control-8') ? 1 : -1;
        const sy = (pState.draggingHandle === 'control-8' || pState.draggingHandle === 'control-9') ? 1 : -1;

        const distToCenter = Math.sqrt(imx * imx + imy * imy);
        const predictedDist = Math.sqrt((mw * mw) + (mh * mh));
        const newTaper = Math.max(0, Math.min(1, 1 - (distToCenter / predictedDist)));

        const newSkewX = (imx - sx * mw * (1 - newTaper)) / el.width;
        const newSkewY = (imy - sy * mh * (1 - newTaper)) / el.height;

        updateElement(el.id, { frontTaper: newTaper, frontSkewX: newSkewX, frontSkewY: newSkewY }, false);
    }
}

// ─── Polyline Point Dragging ─────────────────────────────────────────

function handlePolypointDrag(
    x: number,
    y: number,
    id: string,
    pState: PointerState,
    e?: PointerEvent,
    signals?: PointerSignals,
): void {
    const index = parseInt(pState.draggingHandle!.replace('polypoint-', ''), 10);
    const element = store.elements.find(e => e.id === id);
    if (!element || !element.points) return;

    const pts = normalizePoints(element.points).map(p => ({ x: p.x, y: p.y }));
    if (index < 0 || index >= pts.length) return;
    // A bend snaps on both axes; the guide shown is the last axis that snapped.
    const sx = snapWaypoint('x', x, element, store.elements, { threshold: 6 / (store.viewState.scale || 1), grid: store.gridSettings });
    const sy = snapWaypoint('y', y, element, store.elements, { threshold: 6 / (store.viewState.scale || 1), grid: store.gridSettings });
    const shift = !!e?.shiftKey;
    const guides = shift ? [] : [sx.guide, sy.guide].filter((g): g is NonNullable<typeof g> => !!g);
    signals?.setSnappingGuides(guides);
    const nx = (shift ? x : sx.value) - element.x, ny = (shift ? y : sy.value) - element.y;

    // An unbound polyline is a free shape: the point just moves.
    const bound = !!(element.startBinding || element.endBinding);
    if (!bound || element.curveType !== 'elbow' || index === 0 || index === pts.length - 1) {
        pts[index] = { x: nx, y: ny };
        updateElement(id, { points: pts }, false);
        return;
    }

    // A bend of a bound elbow stays a right angle: the two segments it joins slide with
    // it. A neighbour that is a bound END cannot slide, so a new bend is inserted beside
    // it instead, keeping that end's segment on its original axis (square to the side).
    const prevVertical = Math.abs(pts[index - 1].x - pts[index].x) < 1;
    const nextVertical = Math.abs(pts[index + 1].x - pts[index].x) < 1;
    let i = index;
    if (i - 1 === 0 && element.startBinding) {
        pts.splice(1, 0, prevVertical ? { x: pts[0].x, y: ny } : { x: nx, y: pts[0].y });
        i++;
    } else if (prevVertical) pts[i - 1].x = nx; else pts[i - 1].y = ny;
    const last = pts.length - 1;
    if (i + 1 === last && element.endBinding) {
        pts.splice(last, 0, nextVertical ? { x: pts[last].x, y: ny } : { x: nx, y: pts[last].y });
    } else if (nextVertical) pts[i + 1].x = nx; else pts[i + 1].y = ny;
    pts[i] = { x: nx, y: ny };
    pState.draggingHandle = `polypoint-${i}`;   // the bend may have shifted index
    commitElbowPoints(element, pts);
}

// ─── Vector Path Node Dragging (anchor move / handle reshape) ────────

// ── Compound-path editing helpers (work for both legacy single-subpath paths and
//    multi-subpath compound paths). Anchors are addressed by (subpath, index). ──

export type EditSub = { anchors: any[]; closed: boolean };

/** Deep-copy a path's subpaths for editing. Legacy `pathAnchors` → one subpath. */
export function editableSubpaths(el: DrawingElement): EditSub[] {
    if (el.pathSubpaths && el.pathSubpaths.length) {
        return el.pathSubpaths.map(sp => ({ closed: sp.closed, anchors: sp.anchors.map(a => ({ ...a })) }));
    }
    if (el.pathAnchors && el.pathAnchors.length) {
        return [{ closed: el.pathClosed ?? false, anchors: el.pathAnchors.map(a => ({ ...a })) }];
    }
    return [];
}

/**
 * Re-normalize ALL subpaths to their shared bbox and write them back. `baseX/baseY` is
 * the frame the input anchors are relative to (the element's current origin). World
 * positions stay invariant. Writes `pathSubpaths` when >1 subpath remains, else collapses
 * to the node-editable legacy `pathAnchors`/`pathClosed`.
 */
export function writeEditableSubpaths(id: string, baseX: number, baseY: number, subs: EditSub[]): void {
    const kept = subs.filter(sp => sp.anchors.length >= 2);
    if (kept.length === 0) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const sp of kept) for (const an of sp.anchors) {
        const pts = [
            [an.x, an.y],
            [an.x + (an.outX ?? 0), an.y + (an.outY ?? 0)],
            [an.x + (an.inX ?? 0), an.y + (an.inY ?? 0)],
        ];
        for (const [px, py] of pts) {
            minX = Math.min(minX, px); minY = Math.min(minY, py);
            maxX = Math.max(maxX, px); maxY = Math.max(maxY, py);
        }
    }
    if (!isFinite(minX)) return;
    const normSubs = kept.map(sp => ({ closed: sp.closed, anchors: sp.anchors.map(an => ({ ...an, x: an.x - minX, y: an.y - minY })) }));
    const base = { x: baseX + minX, y: baseY + minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
    // Re-normalizing moves the element's centre, and a rotated element is drawn about that
    // centre — so without this the anchors the user did NOT touch swing to a new position.
    const cur = store.elements.find(e => e.id === id);
    if (cur?.angle) Object.assign(base, keepRotatedGeometryFixed(cur.angle, cur, base));
    if (normSubs.length > 1) {
        updateElement(id, { ...base, pathSubpaths: normSubs, pathAnchors: undefined, pathClosed: undefined }, false);
    } else {
        updateElement(id, { ...base, pathAnchors: normSubs[0].anchors, pathClosed: normSubs[0].closed, pathSubpaths: undefined }, false);
    }
}

function handlePathNodeDrag(x: number, y: number, id: string, pState: PointerState, constrain = false, breakMirror = false): void {
    const el = store.elements.find(e => e.id === id);
    if (!el) return;
    const m = pState.draggingHandle!.match(/^path-(anchor|in|out)-(\d+)-(\d+)$/);
    if (!m) return;
    const kind = m[1] as 'anchor' | 'in' | 'out';
    const sub = parseInt(m[2], 10);
    const i = parseInt(m[3], 10);
    const subs = editableSubpaths(el);
    if (sub < 0 || sub >= subs.length) return;
    const anchors = subs[sub].anchors;
    if (i < 0 || i >= anchors.length) return;

    // Tap-to-toggle armed: ignore micro-jitter so a finger tap stays a tap. Once
    // movement passes the slop it's a real drag — commit the deferred history and
    // disarm so the lift no longer toggles smooth/corner.
    if (pState.penTapAnchor) {
        if (Math.hypot(x - pState.startX, y - pState.startY) < 4 / store.viewState.scale) return;
        pushToHistory();
        pState.penTapAnchor = null;
    }

    let tx = x, ty = y;
    if (store.gridSettings.snapToGrid) {
        const s = gridSnap(x, y, store.gridSettings);
        tx = s.x; ty = s.y;
    }
    // Anchors live in the element's UN-rotated local frame, so map the world pointer back
    // through the element's rotation before computing local coords (else dragging a node on
    // a rotated path edits the wrong one).
    if (el.angle) { const ur = rotatePoint(tx, ty, el.x + el.width / 2, el.y + el.height / 2, -el.angle); tx = ur.x; ty = ur.y; }

    const a = anchors[i];
    if (kind === 'anchor') {
        // Move the anchor; its handles are relative, so they travel with it.
        a.x = tx - el.x;
        a.y = ty - el.y;
    } else {
        let hx = tx - (el.x + a.x);
        let hy = ty - (el.y + a.y);
        if (constrain) { const c = constrainHandleVec(hx, hy); hx = c.x; hy = c.y; }
        setAnchorHandle(a, kind, hx, hy, { breakPair: breakMirror });
    }

    writeEditableSubpaths(id, el.x, el.y, subs);
}

/**
 * Convert a path anchor between corner and smooth. Smoothing derives collinear
 * handles from the neighbour tangent (1/3 of the spans); corner-ing drops the handles.
 */
export function convertPathAnchor(id: string, sub: number, i: number): void {
    const el = store.elements.find(e => e.id === id);
    if (!el) return;
    const subs = editableSubpaths(el);
    if (sub < 0 || sub >= subs.length) return;
    const anchors = subs[sub].anchors;
    if (i < 0 || i >= anchors.length) return;
    const a = anchors[i];
    if (a.kind === 'smooth') {
        delete a.inX; delete a.inY; delete a.outX; delete a.outY;
        a.kind = 'corner';
    } else {
        const n = anchors.length;
        const prev = anchors[(i - 1 + n) % n];
        const next = anchors[(i + 1) % n];
        let tx = next.x - prev.x, ty = next.y - prev.y;
        const len = Math.hypot(tx, ty) || 1;
        tx /= len; ty /= len;
        const dOut = Math.hypot(next.x - a.x, next.y - a.y) / 3 || 20;
        const dIn = Math.hypot(a.x - prev.x, a.y - prev.y) / 3 || 20;
        a.outX = tx * dOut; a.outY = ty * dOut;
        a.inX = -tx * dIn; a.inY = -ty * dIn;
        a.kind = 'smooth';
    }
    pushToHistory();
    writeEditableSubpaths(id, el.x, el.y, subs);
}

/** Delete a path anchor (its subpath needs > 2 to remain valid). */
export function deletePathAnchor(id: string, sub: number, i: number): void {
    const el = store.elements.find(e => e.id === id);
    if (!el) return;
    const subs = editableSubpaths(el);
    if (sub < 0 || sub >= subs.length) return;
    const anchors = subs[sub].anchors;
    if (anchors.length <= 2 || i < 0 || i >= anchors.length) return;
    anchors.splice(i, 1);
    pushToHistory();
    writeEditableSubpaths(id, el.x, el.y, subs);
}

/**
 * Find the path segment nearest a world point — across all subpaths — and the parameter
 * t along it. Returns null if the nearest point is farther than `tol`. Segments are the
 * cubic between consecutive anchors (plus the closing segment for closed subpaths).
 */
export function findClosestPathSegment(el: DrawingElement, subs: EditSub[], wx: number, wy: number, tol: number):
    { sub: number; seg: number; t: number } | null {
    const lx = wx - el.x, ly = wy - el.y; // element-local
    let best: { sub: number; seg: number; t: number; d: number } | null = null;
    const N = 24;
    for (let su = 0; su < subs.length; su++) {
        const A = subs[su].anchors;
        const n = A.length;
        if (n < 2) continue;
        const segCount = subs[su].closed ? n : n - 1;
        for (let s = 0; s < segCount; s++) {
            const a = A[s], b = A[(s + 1) % n];
            const p0x = a.x, p0y = a.y;
            const p1x = a.x + (a.outX ?? 0), p1y = a.y + (a.outY ?? 0);
            const p2x = b.x + (b.inX ?? 0), p2y = b.y + (b.inY ?? 0);
            const p3x = b.x, p3y = b.y;
            for (let k = 0; k <= N; k++) {
                const t = k / N, mt = 1 - t;
                const bx = mt * mt * mt * p0x + 3 * mt * mt * t * p1x + 3 * mt * t * t * p2x + t * t * t * p3x;
                const by = mt * mt * mt * p0y + 3 * mt * mt * t * p1y + 3 * mt * t * t * p2y + t * t * t * p3y;
                const d = Math.hypot(bx - lx, by - ly);
                if (!best || d < best.d) best = { sub: su, seg: s, t, d };
            }
        }
    }
    if (!best || best.d > tol) return null;
    return { sub: best.sub, seg: best.seg, t: best.t };
}

/**
 * Insert an anchor on a path segment at parameter t, preserving the curve via a
 * de Casteljau split (straight segments stay straight as a plain corner anchor).
 */
/** True when a world point lies close enough to a selected path's outline that
 *  `insertPathAnchorAt` would succeed — used to gate the touch "Insert point" menu. */
export function canInsertPathAnchor(id: string, wx: number, wy: number, scale: number): boolean {
    const el = store.elements.find(e => e.id === id);
    if (!el || el.type !== 'path') return false;
    const subs = editableSubpaths(el);
    if (subs.length === 0) return false;
    return findClosestPathSegment(el, subs, wx, wy, 12 / scale) !== null;
}

export function insertPathAnchorAt(id: string, wx: number, wy: number, scale: number): boolean {
    const el = store.elements.find(e => e.id === id);
    if (!el) return false;
    const subs = editableSubpaths(el);
    if (subs.length === 0) return false;
    const hit = findClosestPathSegment(el, subs, wx, wy, 10 / scale);
    if (!hit) return false;
    const { sub, seg: s, t } = hit;
    const anchors = subs[sub].anchors;
    const n = anchors.length;
    const a = anchors[s], b = anchors[(s + 1) % n];
    const curved = a.outX !== undefined || a.outY !== undefined || b.inX !== undefined || b.inY !== undefined;

    const lerp = (px: number, py: number, qx: number, qy: number) => ({ x: px + (qx - px) * t, y: py + (qy - py) * t });

    let newAnchor: any;
    if (!curved) {
        const m = lerp(a.x, a.y, b.x, b.y);
        newAnchor = { x: m.x, y: m.y, kind: 'corner' };
    } else {
        const p0 = { x: a.x, y: a.y };
        const p1 = { x: a.x + (a.outX ?? 0), y: a.y + (a.outY ?? 0) };
        const p2 = { x: b.x + (b.inX ?? 0), y: b.y + (b.inY ?? 0) };
        const p3 = { x: b.x, y: b.y };
        const A1 = lerp(p0.x, p0.y, p1.x, p1.y);
        const B1 = lerp(p1.x, p1.y, p2.x, p2.y);
        const C1 = lerp(p2.x, p2.y, p3.x, p3.y);
        const D1 = lerp(A1.x, A1.y, B1.x, B1.y);
        const E1 = lerp(B1.x, B1.y, C1.x, C1.y);
        const F = lerp(D1.x, D1.y, E1.x, E1.y); // split point
        // Adjust neighbour handles to the split tangents.
        a.outX = A1.x - a.x; a.outY = A1.y - a.y;
        b.inX = C1.x - b.x; b.inY = C1.y - b.y;
        newAnchor = { x: F.x, y: F.y, inX: D1.x - F.x, inY: D1.y - F.y, outX: E1.x - F.x, outY: E1.y - F.y, kind: 'smooth' };
    }
    anchors.splice(s + 1, 0, newAnchor);
    pushToHistory();
    writeEditableSubpaths(id, el.x, el.y, subs);
    return true;
}

// ─── Elbow Segment Dragging ─────────────────────────────────────────

/**
 * Snap one world coordinate of a dragged waypoint (Shift bypasses), and show the guide.
 * Candidates: other connectors' parallel runs, shape edges and centre lines, the grid.
 */
function snapDraggedCoordinate(axis: 'x' | 'y', value: number, el: DrawingElement, e: PointerEvent | undefined, signals: PointerSignals | undefined): number {
    if (e?.shiftKey) { signals?.setSnappingGuides([]); return value; }
    const r = snapWaypoint(axis, value, el, store.elements, { threshold: 6 / (store.viewState.scale || 1), grid: store.gridSettings });
    signals?.setSnappingGuides(r.guide ? [r.guide] : []);
    return r.value;
}

function handleSegmentDrag(
    x: number,
    y: number,
    id: string,
    pState: PointerState,
    e?: PointerEvent,
    signals?: PointerSignals,
): void {
    let segIdx = parseInt(pState.draggingHandle!.replace('segment-', ''), 10);
    const element = store.elements.find(e => e.id === id);
    if (!element || !element.points) return;

    const pts = normalizePoints(element.points).map(p => ({ x: p.x, y: p.y }));
    if (segIdx < 0 || segIdx >= pts.length - 1) return;

    // A bound end stays on its shape. Dragging the first or last segment of a bound
    // elbow therefore grows a short stub out of the anchor, in the segment's own
    // direction, and the dragged segment moves beyond it — the exit stays square to the
    // side. (On an unbound polyline the end simply moves with its segment.)
    const stubFrom = (a: { x: number; y: number }, b: { x: number; y: number }) => {
        const dx = b.x - a.x, dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const reach = Math.min(ELBOW_STUB, len / 2);
        return { x: a.x + (dx / len) * reach, y: a.y + (dy / len) * reach };
    };
    // Each stub is two points: the stub's far end, and a copy of it that becomes the
    // dragged segment's new corner. Moving a single inserted point would tilt the stub.
    if (segIdx === 0 && element.startBinding) {
        const stub = stubFrom(pts[0], pts[1]);
        pts.splice(1, 0, stub, { ...stub });
        segIdx = 2;
    }
    if (segIdx === pts.length - 2 && element.endBinding) {
        const n = pts.length;
        const stub = stubFrom(pts[n - 1], pts[n - 2]);
        pts.splice(n - 1, 0, { ...stub }, stub);
    }
    // The drag continues on the SAME segment next move — which is now at a new index.
    pState.draggingHandle = `segment-${segIdx}`;

    const p1 = pts[segIdx];
    const p2 = pts[segIdx + 1];
    const isHoriz = Math.abs(p1.y - p2.y) < 1;
    if (isHoriz) {
        const newY = snapDraggedCoordinate('y', y, element, e, signals) - element.y;
        pts[segIdx].y = newY;
        pts[segIdx + 1].y = newY;
    } else {
        const newX = snapDraggedCoordinate('x', x, element, e, signals) - element.x;
        pts[segIdx].x = newX;
        pts[segIdx + 1].x = newX;
    }
    commitElbowPoints(element, pts);
}

/** Pointer-up after a segment/bend drag: drop zero-length and collinear leftovers. */
function finishElbowEdit(pState: PointerState, signals?: PointerSignals): void {
    const h = pState.draggingHandle;
    if (!h || !(h.startsWith('segment-') || h.startsWith('polypoint-'))) return;
    signals?.setSnappingGuides([]);
    if (store.selection.length !== 1) return;
    const el = store.elements.find(e => e.id === store.selection[0]);
    if (!el || el.curveType !== 'elbow' || !el.points) return;
    const clean = simplifyElbowPath(normalizePoints(el.points).map(p => ({ x: p.x, y: p.y })));
    updateElement(el.id, { points: clean.flatMap(p => [p.x, p.y]) }, false);
}

/** Length of the stub left at a bound end when its segment is dragged away (px, world). */
const ELBOW_STUB = 20;

/**
 * Store hand-edited elbow points: flat and relative — the one storage format every
 * reader of connector points expects — and, when the elbow is bound, marked
 * `manualRoute` so the next shape move keeps them. Not tidied here: merging collinear
 * points mid-drag would renumber the segment being dragged. `finishElbowEdit` tidies
 * once on pointer-up.
 */
function commitElbowPoints(element: DrawingElement, pts: { x: number; y: number }[]): void {
    const bound = !!(element.startBinding || element.endBinding);
    const updates: Partial<DrawingElement> = { points: pts.flatMap(p => [p.x, p.y]) };
    if (bound && element.curveType === 'elbow' && !element.manualRoute) updates.manualRoute = true;
    updateElement(element.id, updates, false);
}

// ─── Apply Resize (Single or Group) ─────────────────────────────────

function applyResize(
    id: string,
    _el: DrawingElement,
    isMulti: boolean,
    newX: number,
    newY: number,
    newWidth: number,
    newHeight: number,
    pState: PointerState,
    helpers: PointerHelpers
): void {
    if (isMulti) {
        // GROUP RESIZING
        const scaleX = pState.initialElementWidth === 0 ? 1 : newWidth / pState.initialElementWidth;
        const scaleY = pState.initialElementHeight === 0 ? 1 : newHeight / pState.initialElementHeight;

        store.selection.forEach(selId => {
            const init = pState.initialPositions.get(selId);
            if (!init) return;

            const relX = init.x - pState.initialElementX;
            const relY = init.y - pState.initialElementY;

            const updates: any = {
                x: newX + relX * scaleX,
                y: newY + relY * scaleY,
                width: init.width * scaleX,
                height: init.height * scaleY
            };

            if (init.points) {
                if (typeof init.points[0] === 'number') {
                    const pts = init.points as number[];
                    const newPts = [];
                    for (let i = 0; i < pts.length; i += 2) {
                        newPts.push(pts[i] * scaleX, pts[i + 1] * scaleY);
                    }
                    updates.points = newPts;
                } else {
                    updates.points = (init.points as any[]).map((p: any) => ({
                        x: p.x * scaleX,
                        y: p.y * scaleY
                    }));
                }
            }

            if (init.eraseStrokes) {
                updates.eraseStrokes = scaleEraseStrokes(init.eraseStrokes, scaleX, scaleY);
            }

            if (init.pathAnchors) {
                updates.pathAnchors = scalePathAnchors(init.pathAnchors, scaleX, scaleY);
            }
            if (init.pathSubpaths) {
                updates.pathSubpaths = scalePathSubpaths(init.pathSubpaths, scaleX, scaleY);
            }

            const element = store.elements.find(e => e.id === selId);
            if (element && (element.type === 'text' || element.type === 'richtext')) {
                updates.fontSize = Math.max(8, (init.fontSize || 28) * scaleY);
            }

            updateElement(selId, updates, false);
        });
    } else {
        // SINGLE ELEMENT RESIZING
        const singleEl = store.elements.find(e => e.id === id);
        if (singleEl) {
            const updates: any = { x: newX, y: newY, width: newWidth, height: newHeight };

            const scaleX = pState.initialElementWidth === 0 ? 1 : newWidth / pState.initialElementWidth;
            const scaleY = pState.initialElementHeight === 0 ? 1 : newHeight / pState.initialElementHeight;

            // Text/richtext elements:
            // - Corner resize (tl, tr, bl, br): SCALE the text. Font size follows the height; any
            //   extra width becomes horizontal scale (textScaleX), so a free drag stretches the
            //   letters and a Shift-drag scales them proportionally. It used to resize only the
            //   box around unchanged text, so there was no way to size text by hand
            //   (Anshika's review, Sep 2026).
            // - Horizontal resize (lm, rm): recalculate height based on wrapped text
            // - Vertical resize (tm, bm): allow free height adjustment
            const init = pState.initialPositions.get(id);
            if ((singleEl.type === 'text' || singleEl.type === 'richtext') && isTextCornerHandle(pState.draggingHandle) && init
                && pState.initialElementWidth > 0 && pState.initialElementHeight > 0) {
                Object.assign(updates, textCornerScaleUpdates(init, newWidth / pState.initialElementWidth, newHeight / pState.initialElementHeight));
            } else if (pState.textAxisScale && init && pState.initialElementWidth > 0 && pState.initialElementHeight > 0) {
                // One axis only: left/right → horizontal scale (font size unchanged); top/bottom →
                // vertical scale (font size follows the height, horizontal scale compensates so
                // the width holds). Same arithmetic as a corner drag with the other axis fixed.
                const sideways = pState.draggingHandle === 'lm' || pState.draggingHandle === 'rm';
                const kx = sideways ? newWidth / pState.initialElementWidth : 1;
                const ky = sideways ? 1 : newHeight / pState.initialElementHeight;
                Object.assign(updates, textCornerScaleUpdates(init, kx, ky));
            } else if ((singleEl.type === 'text' || singleEl.type === 'richtext') && singleEl.text) {
                const fontSize = singleEl.fontSize || 28;
                const isHorizontalOnly = pState.draggingHandle === 'lm' || pState.draggingHandle === 'rm';

                if (isHorizontalOnly) {
                    // Dragging a side handle means "I want this width" — so an auto-width box becomes
                    // fixed-width, as in Figma. Without this the width wouldn't stick: the renderer
                    // keeps refusing to wrap and commitText re-hugs the box on the next edit. It also
                    // makes the wrapped-height measurement below true rather than contradicting the
                    // (non-wrapping) renderer.
                    if (singleEl.autoResize) updates.autoResize = false;
                    // Horizontal resize: recalculate height based on wrapped text
                    // Text lays out in the UNSCALED width when it is horizontally scaled.
                    const layoutWidth = newWidth / (singleEl.textScaleX || 1);
                    const calculatedHeight = measureWrappedTextHeight(caseText(singleEl, singleEl.text ?? ''), layoutWidth, fontSize, singleEl.fontFamily, singleEl.letterSpacing, singleEl.lineHeight);
                    updates.height = Math.max(calculatedHeight, lineHeightPx(fontSize, singleEl));
                }
                // For all other handles (corners and vertical), allow free resize
                // Don't scale font size - keep it constant
            }

            // Scale points for pen tools
            if ((singleEl.type === 'fineliner' || singleEl.type === 'inkbrush' || singleEl.type === 'marker') && singleEl.points) {
                const init = pState.initialPositions.get(id);
                if (init && init.points) {
                    // Detect encoding by the actual runtime type, NOT el.pointsEncoding:
                    // normalizePencil() rewrites finalized strokes to {x,y} objects but
                    // leaves pointsEncoding === 'flat' stale, so trusting the flag here
                    // multiplied objects as numbers → NaN points → invisible stroke.
                    if (init.points.length > 0 && typeof init.points[0] === 'number') {
                        const pts = init.points as number[];
                        const newPts = [];
                        for (let i = 0; i < pts.length; i += 2) {
                            newPts.push(pts[i] * scaleX, pts[i + 1] * scaleY);
                        }
                        updates.points = newPts;
                    } else {
                        updates.points = (init.points as any[]).map((p: any) => ({
                            x: p.x * scaleX,
                            y: p.y * scaleY,
                            ...(p.p !== undefined ? { p: p.p } : {})
                        }));
                    }
                }
            }

            // Scale editable vector path anchors + handles with the bbox.
            if (singleEl.type === 'path') {
                const init = pState.initialPositions.get(id);
                if (init?.pathAnchors) {
                    updates.pathAnchors = scalePathAnchors(init.pathAnchors, scaleX, scaleY);
                }
                if (init?.pathSubpaths) {
                    updates.pathSubpaths = scalePathSubpaths(init.pathSubpaths, scaleX, scaleY);
                }
            }

            if (singleEl.type === 'line' || singleEl.type === 'arrow' || singleEl.type === 'bezier') {
                // For unbound polylines (elbow with user-defined points), scale proportionally
                if (singleEl.curveType === 'elbow' && !singleEl.startBinding && !singleEl.endBinding) {
                    const init = pState.initialPositions.get(id);
                    if (init && init.points && Array.isArray(init.points) && init.points.length > 0) {
                        updates.points = (init.points as any[]).map((p: any) => ({
                            x: p.x * scaleX,
                            y: p.y * scaleY
                        }));
                    }
                } else {
                    updates.points = helpers.refreshLinePoints(singleEl, newX, newY, newX + newWidth, newY + newHeight);
                }
            }

            if (singleEl.type === 'organicBranch') {
                updates.points = [0, 0, newWidth, newHeight];
                const newStartX = newX;
                const newStartY = newY;
                const newEndX = newX + newWidth;
                const newEndY = newY + newHeight;
                const newCp1 = { x: newStartX + newWidth * 0.5, y: newStartY };
                const newCp2 = { x: newEndX - newWidth * 0.5, y: newEndY };
                updates.controlPoints = [newCp1, newCp2];
            }

            // Scale erase-mask holes proportionally (any shape type)
            if (singleEl.eraseStrokes && singleEl.eraseStrokes.length > 0) {
                const init = pState.initialPositions.get(id);
                if (init && init.eraseStrokes) {
                    updates.eraseStrokes = scaleEraseStrokes(init.eraseStrokes, scaleX, scaleY);
                }
            }

            updateElement(id, updates, false);

            // Reposition pool-contained elements proportionally on resize
            if (singleEl.type === 'bpmnPool') {
                const initPool = pState.initialPositions.get(id);
                if (initPool) {
                    const finalX = updates.x ?? newX;
                    const finalY = updates.y ?? newY;
                    const finalW = updates.width ?? newWidth;
                    const finalH = updates.height ?? newHeight;
                    const sx = initPool.width === 0 ? 1 : finalW / initPool.width;
                    const sy = initPool.height === 0 ? 1 : finalH / initPool.height;

                    store.elements.forEach(child => {
                        if (child.poolContainerId !== id) return;
                        const childInit = pState.initialPositions.get(child.id);
                        if (!childInit) return;
                        const relX = childInit.x - initPool.x;
                        const relY = childInit.y - initPool.y;
                        updateElement(child.id, {
                            x: finalX + relX * sx,
                            y: finalY + relY * sy,
                        }, false);
                    });
                }
            }
        }
    }
}

// ─── 3D View Angle Control (Alt+Drag) ────────────────────────────────

function handle3DViewAngle(
    e: PointerEvent,
    _x: number,
    _y: number,
    id: string,
    el: DrawingElement,
    pState: PointerState,
    helpers: PointerHelpers
): void {
    // Store initial values on first call during this drag
    if (pState.initial3DViewAngle === undefined) {
        pState.initial3DViewAngle = el.viewAngle ?? 45;
        pState.initial3DDepth = el.depth ?? 50;
        pState.initial3DStartX = e.clientX;
        pState.initial3DStartY = e.clientY;
    }

    // Use screen-space coordinates for consistent feel at any zoom level
    const dx = e.clientX - (pState.initial3DStartX ?? e.clientX);
    const dy = e.clientY - (pState.initial3DStartY ?? e.clientY);

    // Horizontal drag → viewAngle (rotation direction)
    const angleSensitivity = 0.8; // screen pixels per degree (lower = faster rotation)
    const angleDelta = dx / angleSensitivity;
    let newAngle = pState.initial3DViewAngle + angleDelta;
    newAngle = ((newAngle % 360) + 360) % 360;

    // Vertical drag → depth (drag down = more depth, drag up = less)
    const depthSensitivity = 1; // screen pixels per depth unit
    const depthDelta = dy / depthSensitivity;
    let newDepth = (pState.initial3DDepth ?? 0) + depthDelta;
    newDepth = Math.max(0, Math.min(300, newDepth));

    // Snap to 5-unit increments if Shift is held
    if (e.shiftKey) {
        newAngle = Math.round(newAngle / 5) * 5;
        newDepth = Math.round(newDepth / 5) * 5;
    }

    updateElement(id, { viewAngle: newAngle, depth: newDepth }, false);
    helpers.setCursor('move');
    requestAnimationFrame(helpers.draw);
}

// ─── Move logic ─────────────────────────────────────────────────────

function handleMove(
    e: PointerEvent,
    x: number,
    y: number,
    pState: PointerState,
    helpers: PointerHelpers,
    signals: PointerSignals,
    SNAPPING_THROTTLE_MS: number
): void {
    let dx = x - pState.startX;
    let dy = y - pState.startY;

    // Throttled Object Snapping
    if (store.gridSettings.objectSnapping && !e.shiftKey) {
        const now = performance.now();

        if (now - pState.lastSnappingTime >= SNAPPING_THROTTLE_MS) {
            const threshold = 5 / store.viewState.scale;
            let pointSnapped = false;
            // Anchor-point snapping first: a corner/centre/path-anchor landing on a
            // target anchor (both axes) is an intentional "snap to point" and wins
            // over 1-D edge/centre alignment. Only when no point snaps do we fall
            // back to axis + equal-spacing guides (unchanged behaviour).
            //
            // Feed getPointSnap the ORIGINAL (pre-drag) positions of the active
            // elements: `updateElement` mutates the store every frame, so passing the
            // live store would double-count (moved-position + full dx) and only snap
            // on the first frame. Targets are static, so the live store is fine there.
            const snapEls = store.elements.map(el => {
                const ip = pState.initialPositions.get(el.id);
                return ip ? { ...el, x: ip.x, y: ip.y, width: ip.width, height: ip.height } : el;
            });
            // Path-intersection targets (Phase 4c): crossing points of the *static*
            // (non-active, same-layer) outlines. They don't move during the drag, so
            // compute once and cache for the gesture.
            if (pState.intersectionSnapPoints === undefined) {
                const layer = store.elements.find(e => store.selection.includes(e.id))?.layerId ?? null;
                const statics = store.elements.filter(e => !store.selection.includes(e.id) && (e.layerId ?? null) === layer);
                // True outlines for concave/rotated shapes (triangle/star/diamond…): map
                // shapeToPath's origin-relative anchors to world. null → default bbox edges.
                const outlineOf = (el: any) => {
                    if (el.type === 'circle' || el.type === 'line' || el.type === 'arrow' || el.type === 'path') return null;
                    const sp = shapeToPath(el as any);
                    if (!sp || sp.anchors.length < 2) return null;
                    const c = Math.cos(el.angle ?? 0), s = Math.sin(el.angle ?? 0);
                    const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
                    return sp.anchors.map(an => {
                        const wx = el.x + an.x, wy = el.y + an.y;              // origin-relative → world
                        if (!el.angle) return { x: wx, y: wy };
                        const dx = wx - cx, dy = wy - cy;                     // apply element rotation
                        return { x: cx + dx * c - dy * s, y: cy + dx * s + dy * c };
                    });
                };
                pState.intersectionSnapPoints = getIntersectionPoints(statics as any, outlineOf);
            }
            const ps = getPointSnap(store.selection, snapEls, dx, dy, threshold, pState.intersectionSnapPoints);
            if (ps.snapped) {
                pointSnapped = true;
                dx = ps.dx;
                dy = ps.dy;
                signals.setPointSnap(ps.marker);
                signals.setSnappingGuides([]);
                signals.setSpacingGuides([]);
            } else {
                signals.setPointSnap(null);
                const snap = getSnappingGuides(store.selection, store.elements, dx, dy, threshold);
                dx = snap.dx;
                dy = snap.dy;
                signals.setSnappingGuides(snap.guides);

                const spacing = getSpacingGuides(store.selection, store.elements, dx, dy, threshold);
                dx = spacing.dx;
                dy = spacing.dy;
                signals.setSpacingGuides(spacing.guides);
            }

            // Ruler guides (incl. Rows & Columns layout guides), on whichever axis nothing
            // above claimed — an element edge in reach still wins over a guide. Only visible
            // guides pull: a guide you've hidden with Ctrl+; shouldn't grab things unseen.
            if (store.guides.length && store.guidesVisible && store.showRulers) {
                const taken = signals.snappingGuides();
                const axes = {
                    x: !pointSnapped && !taken.some(g => g.type === 'vertical'),
                    y: !pointSnapped && !taken.some(g => g.type === 'horizontal'),
                };
                const starts = store.selection.map(id => pState.initialPositions.get(id)).filter(Boolean) as { x: number; y: number; width: number; height: number }[];
                if ((axes.x || axes.y) && starts.length) {
                    const box = {
                        minX: Math.min(...starts.map(p => p.x)), minY: Math.min(...starts.map(p => p.y)),
                        maxX: Math.max(...starts.map(p => p.x + p.width)), maxY: Math.max(...starts.map(p => p.y + p.height)),
                    };
                    const gs = snapBoxToGuides(box, dx, dy, store.guides, threshold, axes);
                    dx = gs.dx;
                    dy = gs.dy;
                    const extra: SnappingGuide[] = [];
                    if (gs.x !== null) extra.push({ type: 'vertical', coordinate: gs.x, elementIds: [] });
                    if (gs.y !== null) extra.push({ type: 'horizontal', coordinate: gs.y, elementIds: [] });
                    if (extra.length) signals.setSnappingGuides([...taken, ...extra]);
                }
            }

            pState.lastSnappingTime = now;
        }
    } else {
        signals.setSnappingGuides([]);
        signals.setSpacingGuides([]);
        signals.setPointSnap(null);
    }

    // Snap delta to grid if enabled and no object snapping guides
    if (store.gridSettings.snapToGrid && !e.shiftKey && signals.snappingGuides().length === 0) {
        // Whole cells along the grid's own directions, so a rotated or angled grid keeps the
        // object on the lines it started on (plain per-axis rounding only suits a square grid).
        const d = gridSnapDelta(dx, dy, store.gridSettings);
        dx = d.x;
        dy = d.y;
    }

    // Shift constrains the move to a clean axis — horizontal / vertical / 45° — keeping
    // the drag length. Great for logos & precise alignment (Illustrator/Figma parity).
    if (e.shiftKey) {
        const c = constrainToAngle(0, 0, dx, dy, 45);
        dx = c.x;
        dy = c.y;
    }

    const skipHierarchy = !e.altKey;

    // Batch all position updates so reactive effects (e.g. refreshBoundLine in
    // canvas createEffect) only fire after every element has its final position.
    // Without batch, moving shape A triggers refreshBoundLine on a connected arrow
    // before the arrow (or shape B) has been moved, corrupting its width/height.
    // Build set of pool-contained element IDs so they always move with their pool
    const poolContainedIds = new Set<string>();
    store.selection.forEach(id => {
        const el = store.elements.find(e => e.id === id);
        if (el?.type === 'bpmnPool') {
            pState.initialPositions.forEach((_, childId) => {
                const child = store.elements.find(e => e.id === childId);
                if (child?.poolContainerId === id) poolContainedIds.add(childId);
            });
        }
    });

    batch(() => {
        pState.initialPositions.forEach((initPos, selId) => {
            // Skip hierarchy descendants when Alt is not pressed, but always move
            // directly selected elements and pool-contained elements
            if (skipHierarchy && !store.selection.includes(selId) && !poolContainedIds.has(selId)) return;

            const el = store.elements.find(e => e.id === selId);
            if (el && helpers.canInteractWithElement(el)) {
                const updates: any = { x: initPos.x + dx, y: initPos.y + dy };

                // Update Absolute Control Points
                if (initPos.controlPoints) {
                    updates.controlPoints = initPos.controlPoints.map((cp: any) => ({
                        x: cp.x + dx,
                        y: cp.y + dy
                    }));
                }

                updateElement(selId, updates, false);
            }
        });

        // Refresh bound lines AFTER all positions are updated.
        // Skip lines that are also in the selection — they've already been translated
        // by the same delta, so their relative binding geometry is preserved.
        const toRefresh: string[] = [];
        pState.initialPositions.forEach((_, selId) => {
            if (skipHierarchy && !store.selection.includes(selId) && !poolContainedIds.has(selId)) return;
            const el = store.elements.find(e => e.id === selId);
            if (el?.boundElements) {
                el.boundElements.forEach(b => {
                    if (!pState.initialPositions.has(b.id)) toRefresh.push(b.id);
                });
            }
        });
        // Port groups, id order and the avoidance cascade all live in refreshConnectors.
        // (Elbows the dragged shapes now sit on are picked up by the canvas effect.)
        refreshConnectors(toRefresh, () => store.elements, (id, upd) => updateElement(id, upd, false));
    });

    // Detect reparent drop target during drag
    if (store.selection.length === 1) {
        const selEl = store.elements.find(e => e.id === store.selection[0]);
        if (selEl && selEl.type !== 'line' && selEl.type !== 'arrow' && selEl.type !== 'organicBranch' && selEl.type !== 'bezier') {
            const selCX = selEl.x + selEl.width / 2;
            const selCY = selEl.y + selEl.height / 2;

            // Pool lane drop detection (takes priority over mindmap reparent)
            let poolDrop: { poolId: string; laneIndex: number } | null = null;
            if (selEl.type !== 'bpmnPool') {
                for (const el of store.elements) {
                    if (el.type !== 'bpmnPool') continue;
                    if (store.selection.includes(el.id)) continue;
                    const laneIdx = hitTestPoolLane(el, selCX, selCY, true);
                    if (laneIdx >= 0) {
                        poolDrop = { poolId: el.id, laneIndex: laneIdx };
                        break;
                    }
                }
            }
            signals.setPoolLaneDropTarget(poolDrop);

            // Mindmap reparent detection (suppress if pool lane detected).
            // Only mindmap/hierarchy NODES participate — a node either already has a
            // parentId, or is itself a parent of some node. This stops the
            // "Reparent Node?" prompt from firing for ordinary shapes dropped over
            // each other (e.g. a BPMN event moved onto a rectangle).
            const parentIds = new Set(store.elements.map(e => e.parentId).filter(Boolean) as string[]);
            const isHierarchyNode = (el: DrawingElement) => !!el.parentId || parentIds.has(el.id);
            if (poolDrop || !isHierarchyNode(selEl)) {
                signals.setReparentDropTarget(null);
            } else {
                let dropId: string | null = null;
                for (const el of store.elements) {
                    if (el.id === selEl.id) continue;
                    if (el.type === 'line' || el.type === 'arrow' || el.type === 'organicBranch' || el.type === 'bezier') continue;
                    if (store.selection.includes(el.id)) continue;
                    if (!isHierarchyNode(el)) continue;   // target must also be a mindmap node
                    if (hitTestElement(el, selCX, selCY, 0, store.elements)) {
                        dropId = el.id;
                        break;
                    }
                }
                signals.setReparentDropTarget(dropId);
            }
        } else {
            signals.setReparentDropTarget(null);
            signals.setPoolLaneDropTarget(null);
        }
    } else {
        signals.setReparentDropTarget(null);
        signals.setPoolLaneDropTarget(null);
    }
}

// ─── Pointer Up: Selection finalization ─────────────────────────────

export function selectionOnUp(
    e: PointerEvent,
    x: number,
    y: number,
    pState: PointerState,
    helpers: PointerHelpers,
    signals: PointerSignals
): void {
    // Anchor tapped (no drag past slop) by finger/stylus → toggle smooth↔corner.
    // convertPathAnchor records its own history, so this is one clean undo step.
    if (pState.penTapAnchor) {
        const { id, sub, i } = pState.penTapAnchor;
        pState.penTapAnchor = null;
        pState.isDragging = false;
        pState.draggingHandle = null;
        convertPathAnchor(id, sub, i);
        return;
    }

    // Deferred modifier-toggle: a Shift/Ctrl/Cmd press on an already-selected element
    // was kept selected so a drag could move it. If it didn't actually drag, it was a
    // modifier-click → toggle those ids out of the selection now.
    if (pState.pendingShiftDeselect) {
        const ids = pState.pendingShiftDeselect;
        pState.pendingShiftDeselect = undefined;
        const moved = Math.hypot(x - pState.startX, y - pState.startY);
        if (moved < 4 / store.viewState.scale) {
            setStore('selection', s => s.filter(id => !ids.includes(id)));
        }
    }

    if (pState.isSelecting) {
        // Both area-selects sweep every element, so they need the same gate the
        // narrow-phase hit test uses. Without it they reach things you cannot see or
        // touch: locked elements, elements on hidden/locked layers, and — in Animation
        // mode — the cels of OTHER frames, which aren't on the stage at all. The last one
        // is the visible one: with onion skinning on, the neighbouring frames' ghosts sit
        // right there under the marquee, so a drag would grab them and the selection
        // bounds would stretch across a pose the playhead isn't even on.
        // Inside an isolated group, an area-select stays inside it — sweeping up
        // the artwork you deliberately stepped into would defeat the mode.
        const selectable = (el: DrawingElement) => areaSelectable(el, helpers);

        const expandToGroups = (ids: string[]): string[] => expandToWholeGroups(ids, helpers);

        if (lassoShaped()) {
            // Lasso / ellipse marquee: the elements whose centre is inside the outline.
            selectInsidePolygon(pState.lassoPoints, e.shiftKey || e.ctrlKey || e.metaKey, helpers);
            pState.lassoPoints = [];
            signals.setLassoPoints(null);
        } else {
            // Rectangle selection: AABB intersection test. A pure click (no meaningful
            // drag) is NOT a marquee — it already missed narrow-phase hit-testing on
            // pointer-down, so it must clear, not bbox-select. Otherwise clicking inside a
            // shape's bbox but outside its actual fill (a path hole, a triangle's empty
            // corner) would wrongly select it. Real drag marquees keep AABB selection.
            const box = signals.selectionBox();
            const minDrag = 3 / store.viewState.scale;
            if (box && (box.w > minDrag || box.h > minDrag)) {
                const selectedIds: string[] = [];
                const bx = box.x;
                const by = box.y;
                const bw = box.w;
                const bh = box.h;

                store.elements.forEach(el => {
                    if (!selectable(el)) return;
                    const elX = el.x;
                    const elY = el.y;
                    const elW = el.width;
                    const elH = el.height;

                    const ex1 = Math.min(elX, elX + elW);
                    const ex2 = Math.max(elX, elX + elW);
                    const ey1 = Math.min(elY, elY + elH);
                    const ey2 = Math.max(elY, elY + elH);

                    if (bx < ex2 && bx + bw > ex1 &&
                        by < ey2 && by + bh > ey1) {
                        selectedIds.push(el.id);
                    }
                });

                const units = expandToGroups(selectedIds);
                if (e.shiftKey || e.ctrlKey || e.metaKey) {
                    const existing = new Set(store.selection);
                    units.forEach(id => existing.add(id));
                    setStore('selection', Array.from(existing));
                } else {
                    setStore('selection', units);
                }
            }
            signals.setSelectionBox(null);
        }
        pState.isSelecting = false;
    }

    if (pState.isDragging) {
        const binding = signals.suggestedBinding();
        if (binding && store.selection.length === 1 && pState.draggingHandle) {
            const elId = store.selection[0];
            const el = store.elements.find(e => e.id === elId);
            // Binding only for connectors (arrows/organicBranch) — not plain lines
            if (el && (el.type === 'arrow' || el.type === 'organicBranch')) {
                const isStart = pState.draggingHandle === 'tl';
                const bindingData = {
                    elementId: binding.elementId,
                    focus: 0,
                    gap: 5,
                    position: binding.position
                };

                // A freshly attached end gets an automatic route; hand-placed bends were
                // for the old pair of shapes.
                updateElement(elId, isStart ? { startBinding: bindingData, manualRoute: false } : { endBinding: bindingData, manualRoute: false });

                const target = store.elements.find(e => e.id === binding.elementId);
                if (target) {
                    const existing = target.boundElements || [];
                    if (!existing.find(b => b.id === elId)) {
                        updateElement(target.id, { boundElements: [...existing, { id: elId, type: el.type as any }] });
                    }
                }
            }
        } else if (!binding && store.selection.length === 1
            && (pState.draggingHandle === 'tl' || pState.draggingHandle === 'br')) {
            // An end dropped away from any shape is no longer attached, so let go of the old
            // binding. Keeping it left the end visually free but still bound: the next
            // refresh of the old shape's connectors (e.g. drawing another arrow into it)
            // dragged the end back across the canvas.
            const elId = store.selection[0];
            const el = store.elements.find(e => e.id === elId);
            const isStart = pState.draggingHandle === 'tl';
            const old = el && (isStart ? el.startBinding : el.endBinding);
            // Only an end that actually moved: pressing a handle and letting go is not a detach.
            const moved = el && (isStart
                ? Math.hypot(el.x - pState.initialElementX, el.y - pState.initialElementY)
                : Math.hypot(el.x + el.width - (pState.initialElementX + pState.initialElementWidth),
                    el.y + el.height - (pState.initialElementY + pState.initialElementHeight))) > 0.5;
            if (el && old && moved) {
                updateElement(elId, isStart ? { startBinding: undefined } : { endBinding: undefined });
                const otherEnd = isStart ? el.endBinding : el.startBinding;
                const prev = store.elements.find(e => e.id === old.elementId);
                // A connector with both ends on one shape keeps its entry for the other end.
                if (prev?.boundElements && otherEnd?.elementId !== prev.id) {
                    updateElement(prev.id, { boundElements: prev.boundElements.filter(b => b.id !== elId) });
                }
            }
        }
        signals.setSuggestedBinding(null);
    }

    // Pool lane auto-assign/unassign on drop
    const poolDrop = signals.poolLaneDropTarget();
    if (poolDrop && store.selection.length === 1 && pState.isDragging) {
        const childId = store.selection[0];
        const childEl = store.elements.find(e => e.id === childId);
        if (childEl && childEl.type !== 'bpmnPool') {
            assignToPoolLane(childId, poolDrop.poolId, poolDrop.laneIndex);
        }
    } else if (!poolDrop && store.selection.length === 1 && pState.isDragging) {
        // Element was dragged out of a pool — unassign
        const childId = store.selection[0];
        const childEl = store.elements.find(e => e.id === childId);
        if (childEl?.poolContainerId) {
            unassignFromPool(childId);
        }
    }
    signals.setPoolLaneDropTarget(null);

    // Drag-to-reparent: show confirmation if drop target detected
    const dropTarget = signals.reparentDropTarget();
    if (dropTarget && store.selection.length === 1 && pState.isDragging) {
        const childId = store.selection[0];
        const childEl = store.elements.find(e => e.id === childId);
        const targetEl = store.elements.find(e => e.id === dropTarget);
        if (childEl && targetEl && childEl.parentId !== dropTarget) {
            confirmAndReparent(childId, dropTarget);
        }
    }
    signals.setReparentDropTarget(null);

    // Table column drag-and-drop reorder or sort on up
    if (pState.tableDragCol >= 0 && pState.tableDragElementId) {
        const el = store.elements.find(e => e.id === pState.tableDragElementId);
        if (el) {
            const dragDist = Math.abs(x - pState.startX);
            if (dragDist > 5 / store.viewState.scale) {
                // Column reorder: determine drop target column
                const cols = el.tableCols ?? 3;
                const rows = el.tableRows ?? 3;
                const hasHeader = el.tableHeaders !== false;
                const totalVisualRows = hasHeader ? rows + 1 : rows;
                const colWidths = el.tableColWidths ?? defaultColWidths(cols);
                const rowHeights = el.tableRowHeights ?? defaultRowHeights(totalVisualRows);
                const cellRects = computeCellRects(el.x, el.y, el.width, el.height, colWidths, rowHeights, el.tableColOrder, hasHeader);
                const dropCell = hitTestTableCell(x, y, cellRects);
                const sourceCol = pState.tableDragCol;

                if (dropCell && dropCell.dataCol !== sourceCol) {
                    pushToHistory();
                    const data = el.tableData ?? defaultTableData(rows + (hasHeader ? 1 : 0), cols);
                    // Build new column order
                    const order = Array.from({ length: cols }, (_, i) => i);
                    const srcIdx = order.indexOf(sourceCol);
                    const dstIdx = order.indexOf(dropCell.dataCol);
                    if (srcIdx >= 0 && dstIdx >= 0) {
                        order.splice(srcIdx, 1);
                        order.splice(dstIdx, 0, sourceCol);
                        // Reorder data and widths
                        const reordered = reorderColumns(data, colWidths, order);
                        updateElement(el.id, {
                            tableData: reordered.data,
                            tableColWidths: reordered.colWidths,
                            tableColOrder: undefined, // reset order since data is now reordered
                            tableSortCol: -1, // reset sort after reorder
                        });
                    }
                }
            } else {
                // Short click on header cell — only sort if click was on the sort icon area
                const cols = el.tableCols ?? 3;
                const rows = el.tableRows ?? 3;
                const hasHeader = el.tableHeaders !== false;
                if (hasHeader) {
                    const totalVisualRows2 = hasHeader ? rows + 1 : rows;
                    const colWidths2 = el.tableColWidths ?? defaultColWidths(cols);
                    const rowHeights2 = el.tableRowHeights ?? defaultRowHeights(totalVisualRows2);
                    const cellRects2 = computeCellRects(el.x, el.y, el.width, el.height, colWidths2, rowHeights2, el.tableColOrder, hasHeader);
                    const clickedCell = cellRects2.find(c => c.row === 0 && c.dataCol === pState.tableDragCol);

                    // Check if click is within the sort icon area (right side of header cell)
                    const iconPadding = 6;
                    const iconFontSize = el.fontSize ?? 14;
                    const indicatorSize = clickedCell ? Math.min(iconFontSize * 0.6, clickedCell.h * 0.3) : 0;
                    const iconHitWidth = indicatorSize + iconPadding * 2;
                    // No arrows shown, nothing to click: the header then just selects.
                    const isOnSortIcon = el.tableSortArrows !== false && clickedCell && x >= (clickedCell.x + clickedCell.w - iconHitWidth);

                    if (isOnSortIcon) {
                        const currentSortCol = el.tableSortCol ?? -1;
                        const currentSortDir = el.tableSortDir ?? 'asc';
                        const data = el.tableData ?? [Array.from({ length: cols }, (_, i) => `Col ${i + 1}`), ...defaultTableData(rows, cols)];
                        const sortCol = pState.tableDragCol;

                        let newSortCol: number;
                        let newSortDir: 'asc' | 'desc';

                        if (currentSortCol === sortCol) {
                            if (currentSortDir === 'asc') {
                                newSortCol = sortCol;
                                newSortDir = 'desc';
                            } else {
                                newSortCol = -1;
                                newSortDir = 'asc';
                            }
                        } else {
                            newSortCol = sortCol;
                            newSortDir = 'asc';
                        }

                        pushToHistory();
                        const updates: any = { tableSortCol: newSortCol, tableSortDir: newSortDir };

                        if (newSortCol >= 0 && data.length > 1) {
                            const headerRow = data[0];
                            const bodyRows = data.slice(1);
                            const sorted = sortTableData(bodyRows, newSortCol, newSortDir);
                            updates.tableData = [headerRow, ...sorted];
                        }

                        updateElement(el.id, updates);
                    } else if (clickedCell) {
                        // Non-sort-icon header click: select entire column
                        pState.tableCellSelection = {
                            startRow: 0,
                            startCol: clickedCell.col,
                            endRow: totalVisualRows2 - 1,
                            endCol: clickedCell.col
                        };
                        pState.tableCellSelectionElementId = el.id;
                        helpers.setTableCellSelection({ ...pState.tableCellSelection });
                        requestAnimationFrame(helpers.draw);
                    }
                }
            }
        }
        pState.tableDragCol = -1;
        pState.tableDragElementId = null;
        signals.setTableColumnDrop(null);
    }

    // Table resize cleanup
    if (pState.tableResizeElementId) {
        pState.tableResizeCol = -1;
        pState.tableResizeRow = -1;
        pState.tableResizeElementId = null;
        pState.tableResizeInitialWidths = null;
        pState.tableResizeInitialHeights = null;
    }

    // BPMN Pool lane resize cleanup
    if (pState.poolLaneResizeElementId) {
        pState.poolLaneResizeIndex = -1;
        pState.poolLaneResizeElementId = null;
        pState.poolLaneResizeInitialHeights = null;
    }

    // BPMN Pool header divider resize cleanup
    if (pState.poolHeaderResizeElementId) {
        pState.poolHeaderResizeType = null;
        pState.poolHeaderResizeElementId = null;
        pState.poolHeaderResizeInitialSize = 0;
    }

    // UML Class divider resize cleanup
    if (pState.umlDividerElementId) {
        pState.umlDividerType = null;
        pState.umlDividerElementId = null;
    }

    // Cell selection drag cleanup (keep selection, just stop dragging)
    if (pState.tableCellSelectionDragging) {
        pState.tableCellSelectionDragging = false;
    }

    // Deferred cell selection: if user clicked a body cell without dragging, select it now
    if (pState.pendingCellClick) {
        const dragDist = Math.hypot(x - pState.startX, y - pState.startY);
        if (dragDist < 3 / store.viewState.scale) {
            const { row, col, elementId } = pState.pendingCellClick;
            pState.tableCellSelection = { startRow: row, startCol: col, endRow: row, endCol: col };
            pState.tableCellSelectionElementId = elementId;
            helpers.setTableCellSelection({ ...pState.tableCellSelection });
            requestAnimationFrame(helpers.draw);
        }
        pState.pendingCellClick = null;
    }

    pState.isDragging = false;
    finishElbowEdit(pState, signals);
    pState.draggingHandle = null;
    pState.initialPositions.clear();
    pState.initial3DViewAngle = undefined;
    pState.initial3DDepth = undefined;
    pState.initial3DStartX = undefined;
    pState.initial3DStartY = undefined;
    signals.setSnappingGuides([]);
    signals.setSpacingGuides([]);   // else the magenta spacing badges linger after a drag that ended on a spacing match
    signals.setPointSnap(null);
    pState.intersectionSnapPoints = undefined;
}
