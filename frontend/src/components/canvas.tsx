import { withEditingHints } from '../utils/editing-hints';
import { threePointOnDown, threePointOnMove, threePointOnUp, cancelThreePoint } from '../utils/tool-handlers/three-point-handler';
import { threePointMode } from '../store/three-point-mode';
import { type Component, onMount, createEffect, onCleanup, createSignal, Show, untrack, batch, on } from "solid-js";
import { printPreviewFrame, registerPrintPreviewOverlay, printPreviewActive, printPreviewProfile, setPrintPreview } from '../utils/print-preview';
import { t } from '../i18n';
import './print-preview.css';
import { isPagedDocType } from '../types/slide-types';
import { calculateAllAnimatedStates } from "../utils/animation-utils";
import { applyCompositionOverrides } from "../utils/animation/composition-evaluator";
import { evaluateTinyflyClips, ensureTinyflyEngine } from "../utils/animation/tinyfly-clips";
import { sceneTime, startScenePlayback } from "../utils/animation/scene-clock";
import { evaluateTimelineAt, evaluateCameraAt } from "../utils/animation/frame-timeline-evaluator";
import { animVisibleIds, reconcileTimelineElements, setPeg } from "../store/anim-ops";
import { pegAt } from "../utils/animation/frame-timeline-ops";
import { IDENTITY_PEG } from "../types/anim-types";
import { renderOnionSkins } from "../utils/onion-skin";
import { unitGroupId } from "../utils/group-utils";
import { renderDimensions } from "../utils/dimension-renderer";
import { projectMasterPosition, ownerSlideIndex } from "../utils/slide-utils";
import { animationEngine } from "../utils/animation/animation-engine";
import rough from 'roughjs'; // Hand-drawn style
import { store, markHistory, updateElement, setActiveLayer, zoomToFitSlide, isLayerLocked, setCursorPosition, pushToHistory, setSelectedTool, enterCropMode, exitCropMode, updateCropRect, toggleVideoPlayback, startInkCleanupIfNeeded, setViewState, setStore, undo, redo, zoomToFit, toggleZenMode, normalizeRotation, resetRotation, enterSymbolEdit, enterCompoundEdit, enterGroupIsolation, isLayerVisible, applyEyedropperFrom, cancelEyedropper, resolveColorEyedropper, elementPickColor, setEyedropperHover, deleteElements, setPenConstrain, syncLiveSymmetry, setPenResumeHint, toggleNodeTool, exitAllToolModes, darkenElementColors, discardLastSnapshot, duplicateSelectionBy, dropEmptyHistoryStep } from "../store/app-store";
import { copyToClipboard } from "../utils/object-context-actions";
import { normalizePoints } from "../utils/render-element";
import { canvasViewport, publishDockVars, dockInsets } from "../utils/dock-layout";
import { screenToWorld } from "../utils/viewport-transforms";
import { isPalmTouch } from "../utils/input/palm-rejection";
import { allFingerTouches, contactCount, pickFingerTouches, twoFingerMetrics } from "../utils/input/touch-geometry";
import { installPencilHover } from "../utils/input/pencil-hover";
import { recognizeStrokeShape } from "../utils/shape-recognition";
import type { DrawingElement } from "../types";
import ContextMenu from "./context-menu";
import { setImageLoadCallback } from "../utils/image-cache";
import type { SnappingGuide } from "../utils/object-snapping";
import type { SpacingGuide } from "../utils/spacing";
import { createPointerState } from "../utils/pointer-state";
import {
    presentationOnDown, presentationOnMove, presentationOnUp,
    panOnDown, panOnMove, panOnUp,
    laserOnDown, laserOnMove, laserOnUp,
    textOnDown, textOnMove, textOnUp,
    richTextOnDown, richTextOnMove, richTextOnUp,
    inkOnDown,
    eraserOnDown, eraserOnMove, eraserOnUp,
    connectorHandleOnUp,
    handleAutoScroll
} from "../utils/tool-handlers/minor-handlers";
import { drawOnDown, drawOnMove, drawOnUp, acceptsDragLabel, POINT_SNAP_TOOLS } from "../utils/tool-handlers/draw-handler";
import { penOnMove } from "../utils/tool-handlers/pen-handler";
import { polylineOnDown, polylineOnMove, polylineOnUp, polylineFinalize, polylineUndo } from "../utils/tool-handlers/polyline-handler";
import { setPointUndoHandler, tryPointUndo } from "../utils/point-undo";
import { findPenEditTarget, applyPenEditTarget } from "../utils/tool-handlers/pen-edit-target";
import { penCursor } from "../utils/pen-cursor";
import { snapDrawPoint, clearDrawSnapMarker, drawSnapMarker } from "../utils/draw-snap-store";
import { mindmapChromeHidden, quickConnectHidden } from "../utils/mindmap-chrome";
import { penOnDown as penPathDown, penOnMove as penPathMove, penOnUp as penPathUp, penFinalize as penPathFinalize, penUndo as penPathUndo, findPenResumeTarget } from "../utils/tool-handlers/pen-path-handler";
import { beginRepeatGesture, endRepeatGesture } from "../store/repeat";
import { selectionOnDown, selectionOnMove, selectionOnUp, convertPathAnchor, deletePathAnchor, insertPathAnchorAt, canInsertPathAnchor } from "../utils/tool-handlers/selection-handler";
import { getSelectionBoundingBox, getPathHandleAtPosition } from "../utils/handle-detection";
import { RESIZE_ANCHOR_SIGNS } from "../utils/resize-box";
import { animPosedElements } from "../store/anim-ops";
import { getPathSubpaths } from "../utils/math/path-utils";
import { renderPenConstruction } from "../rendering/pen-construction";
import type { MenuItem } from "./context-menu";
import { checkBinding as checkBindingUtil, refreshLinePoints as refreshLinePointsUtil, refreshBoundLine as refreshBoundLineUtil, refreshConnectors as refreshConnectorsUtil, elbowsCrossing, ROUTE_CLEARANCE } from "../utils/binding-logic";
import {
    computeViewportBounds, cullElementsForAnimation, decayLaserTrail,
    renderWorkspaceBackground, renderSlideBoundaries, renderCanvasTexture,
    renderGrid, renderLayersAndElements, renderSelectionOverlays,
    renderConnectionAnchors, renderLaserTrail
} from "../utils/canvas-renderer";
import { Minimap } from "./minimap";
import { getContextMenuItems } from "../utils/context-menu-builder";
import { mergePathMenu } from "../utils/path-menu-merge";
import PathEditorOverlay from "./path-editor-overlay";
import PenOptionsBar from "./pen-options-bar";
import { commitText as commitTextHandler, commitRichText as commitRichTextHandler, handleDoubleClick as handleDoubleClickHandler, type TextEditingContext } from "../utils/tool-handlers/text-editing-handler";
import { computeCellRects, defaultColWidths, defaultRowHeights, defaultTableData, hitTestColEdge, measureColumnOptimalWidth, getNextCell } from "../utils/table-utils";
import { measureUnit, measureScale, scaleAt } from "../utils/measure-settings";
import { handleDragOver, handleDrop as handleDropHandler, handleWheel, applyAssetAtClientPoint, type CanvasEventContext, type WheelContext } from "../utils/tool-handlers/canvas-event-handlers";
import { registerColorDropCommit } from "../utils/color-drop";
import { pushStabilizedSample } from "../utils/stroke-stabilizer";
import { showToast } from "./toast";
import { hitTestElement } from "../utils/hit-testing";
import { getMeasureSegments, type MeasureSegment, type Rect } from "../utils/measure-gap";
import { renderCropOverlay, hitTestCropHandle, applyCropDrag, constrainCropToAspect, getCropHandleCursor, type CropHandle } from "../utils/image-crop-utils";
import { perfMonitor } from "../utils/performance-monitor";
import { fitShapeToText, fitUmlClassToContent } from "../utils/text-utils";
import { focusBranchSet, setFocusFilter, spotlightSet, dimExemptSet } from "../utils/mindmap-focus";
import { plainTextToSpans } from "../utils/rich-text-utils";
import { CanvasRenderer } from "../rendering/CanvasRenderer";
import { effectiveTime } from "../utils/animation/animation-engine";
import RecordingOverlay from "./recording-overlay";
import TimelapseOverlay from "./timelapse-overlay";
import TimelapsePlayer from "./timelapse-player";
import VideoOverlay from "./video-overlay";
import { setupRecording, pageVideoExporting, gifCapturing, stopCanvasGif, gifElapsedMs, gifSizeText } from "../utils/recording-manager";
import { setupTimelapse } from "../utils/timelapse-manager";
export { requestRecording, setRequestRecording } from "../utils/recording-manager";
import ScrollBackButton from "./scroll-back-button";
import TextEditingOverlay from "./text-editing-overlay";
import RichTextEditingOverlay from "./rich-text-editing-overlay";
import TextEditorModal from "./text-editor-modal";
import type { RichTextSpan } from "../types";

const Canvas: Component = () => {

    // Auto-switch Active Layer based on Selection
    createEffect(() => {
        const selection = store.selection;
        if (selection.length > 0) {
            // Find element with highest layer order
            let topLayerId: string | null = null;
            let maxOrder = -Infinity;

            selection.forEach(id => {
                const el = store.elements.find(e => e.id === id);
                if (el) {
                    const layer = store.layers.find(l => l.id === el.layerId);
                    if (layer && layer.order > maxOrder) {
                        maxOrder = layer.order;
                        topLayerId = layer.id;
                    }
                }
            });

            if (topLayerId && topLayerId !== untrack(() => store.activeLayerId)) {
                setActiveLayer(topLayerId);
            }
        }
    });

    // Reactive Auto-Resize for property changes (fontSize, fontFamily, etc)
    createEffect(() => {
        if (!canvasRef) return;
        const ctx = canvasRef.getContext("2d");
        if (!ctx) return;
        const renderer = new CanvasRenderer(ctx);

        // We track font properties and text of selected elements
        store.elements.forEach(el => {
            const isLine = el.type === 'line' || el.type === 'arrow';

            // UML class: auto-grow only when NOT in fixed-size mode (no persisted section heights)
            if (el.type === 'umlClass' && store.selection.includes(el.id)) {
                el.fontSize; el.fontFamily; el.fontWeight; el.fontStyle;
                el.containerText; el.attributesText; el.methodsText;

                if (el.umlHeaderHeight === undefined && el.umlAttrHeight === undefined) {
                    const dims = fitUmlClassToContent(renderer, el);
                    if (dims.height > el.height + 2) {
                        untrack(() => updateElement(el.id, { height: dims.height }));
                    }
                }
            }
            // Regular shapes with autoResize
            else if (store.selection.includes(el.id) && el.autoResize && el.containerText && !isLine) {
                // Tracking these properties
                el.fontSize;
                el.fontFamily;
                el.fontWeight;
                el.fontStyle;
                el.containerText;

                const dims = fitShapeToText(renderer, el, el.containerText);
                if (Math.abs(dims.width - el.width) > 2 || Math.abs(dims.height - el.height) > 2) {
                    untrack(() => updateElement(el.id, {
                        width: dims.width,
                        height: dims.height
                    }));
                }
            }

            // NOTE: Auto-resize for standalone text elements is disabled
            // Text elements should have complete manual control like Excalidraw
            // Auto-height adjustment happens only via left/right middle handles in selection-handler.ts
        });
    });

    // Monitor Presentation Mode to force animation ticker
    createEffect(() => {
        if (store.appMode === 'presentation') {
            animationEngine.setForceTicker(true);
        } else {
            // Keep the ticker alive for flow (marching-ants), any playing stick-rig
            // figure (the stickRig renderer re-poses from the clock each repaint),
            // while an offline page-video export needs the clock, and while the
            // Scene Timeline is playing.
            //
            // `storyPlaying` matters even with nothing else animating: the timeline's
            // play controller advances its playhead from this clock, so a scene made
            // purely of composition keyframes (every API-authored scene — no stick
            // figures on canvas) would render correctly but never move.
            const needsTicker = pageVideoExporting() || store.storyPlaying || store.elements.some(el =>
                el.flowAnimation || (el.type === 'stickRig' && el.stickRig?.playing !== false));
            animationEngine.setForceTicker(needsTicker);
        }
    });

    let canvasRef: HTMLCanvasElement | undefined;
    let rcInstance: ReturnType<typeof rough.canvas> | null = null;

    // Recording & thumbnail capture (effects created within this component's reactive scope)
    const { handleStopRecording } = setupRecording(() => canvasRef);

    // Time-lapse (process) recording — captures one frame per committed edit
    setupTimelapse();


    // Pointer handler shared mutable state
    const pState = createPointerState();

    // Text Editing State
    const [editingId, setEditingIdRaw] = createSignal<string | null>(null);
    // The scene playhead's driver: runs with every timeline panel closed (scene-clock.ts).
    startScenePlayback();
    // tinyfly's engine is a lazy chunk: load it the first time the document has clips.
    const [tinyflyReady, setTinyflyReady] = createSignal(false);
    createEffect(() => {
        if (store.tinyflyClips.length > 0 && !tinyflyReady()) {
            ensureTinyflyEngine().then(() => setTinyflyReady(true), err => console.warn('tinyfly engine failed to load', err));
        }
    });
    // Text-editing DOM overlays (rich-text, UML section bounds, table-cell grids)
    // assume an axis-aligned layout and aren't rotation-correct yet, so block
    // *entering* edit while the canvas is rotated — clears (null) always pass.
    // One Shift+0 returns to upright. This is the deliberate scoped-mode boundary
    // (see docs/canvas-rotation-research.md).
    const setEditingId = (v: string | null) => {
        if (v && store.viewState.rotation) {
            showToast('Reset canvas rotation (Shift+0) to edit text', 'info', 1800);
            return;
        }
        setEditingIdRaw(v);
    };
    const [editingProperty, setEditingProperty] = createSignal<import("../utils/tool-handlers/text-editing-handler").EditingPropertyType>('containerText');
    const [editText, setEditText] = createSignal("");
    const [tableEditingCell, setTableEditingCell] = createSignal<import("../utils/tool-handlers/text-editing-handler").TableEditingCell | null>(null);
    const [tableCellSelectionSignal, setTableCellSelection] = createSignal<import("../types").TableCellSelection | null>(null);
    const [richTextSpans, setRichTextSpans] = createSignal<RichTextSpan[]>([]);
    const [expandedEditorOpen, setExpandedEditorOpen] = createSignal(false);
    let textInputRef: HTMLTextAreaElement | undefined;

    // Selection/Move State
    const [selectionBox, setSelectionBox] = createSignal<{ x: number, y: number, w: number, h: number } | null>(null);
    const [lassoPoints, setLassoPoints] = createSignal<{ x: number; y: number }[] | null>(null);
    const [suggestedBinding, setSuggestedBinding] = createSignal<{ elementId: string; px: number; py: number; position?: string } | null>(null);
    const [snappingGuides, setSnappingGuides] = createSignal<SnappingGuide[]>([]);
    const [spacingGuides, setSpacingGuides] = createSignal<SpacingGuide[]>([]);
    // Anchor-point snap marker (world point the dragged anchor locked onto) — transient.
    const [pointSnap, setPointSnap] = createSignal<{ x: number; y: number } | null>(null);
    // Measure-to-neighbor (Alt-hover) dimension lines — transient, no history.
    const [measureGuides, setMeasureGuides] = createSignal<MeasureSegment[]>([]);
    const [reparentDropTarget, setReparentDropTarget] = createSignal<string | null>(null);
    const [poolLaneDropTarget, setPoolLaneDropTarget] = createSignal<{ poolId: string; laneIndex: number } | null>(null);
    const [tableColumnDrop, setTableColumnDrop] = createSignal<{ elementId: string; sourceCol: number; targetCol: number } | null>(null);

    // Crop mode drag state (mutable, not reactive — same pattern as pState)
    let cropDragHandle: CropHandle = null;
    let cropDragStartX = 0;
    let cropDragStartY = 0;
    let cropDragStartRect: { x: number; y: number; width: number; height: number } | null = null;

    // Heuristic: PointerEvent.width/height on iPad Safari report the contact
    // area in CSS pixels. Apple Pencil's tip is ~1-2 px; finger ~25-40 px;
    // palm 50+ px. iPad sometimes reports a quick consecutive Pencil tap as
    // pointerType='touch' with the small Pencil-tip area — this distinguishes
    // a misclassified pen from real palm contact.
    // Throttle constants
    const SNAPPING_THROTTLE_MS = 16; // ~60 FPS
    const LASER_THROTTLE_MS = 8; // ~120fps for smooth trail
    const LASER_DECAY_MS = 800;
    const LASER_MAX_POINTS = 100;
    const PEN_UPDATE_THROTTLE_MS = 16; // ~60fps store updates

    const flushPenPoints = () => {
        if (!pState.currentId || pState.penPointsBuffer.length === 0) return;
        const el = store.elements.find(e => e.id === pState.currentId);
        if (el && el.points) {
            const existingPoints = el.points as number[];
            const newPoints = [...existingPoints, ...pState.penPointsBuffer];
            const updates: Partial<DrawingElement> = { points: newPoints };
            // Persist per-point pressure aligned 1:1 with points. Pad any
            // pre-existing points (e.g. the initial [0,0]) with a neutral value
            // so element.pressures stays the same length as the point list.
            if (pState.penPressureBuffer.length > 0) {
                const existingCount = existingPoints.length / 2;
                const prev = (el.pressures as number[] | undefined) ?? [];
                const padded = prev.length >= existingCount
                    ? prev.slice(0, existingCount)
                    : [...prev, ...Array(existingCount - prev.length).fill(0.5)];
                updates.pressures = [...padded, ...pState.penPressureBuffer];
            }
            // For ink tool, also update ttl
            if (el.type === 'ink') {
                updates.ttl = Date.now() + 3000;
                startInkCleanupIfNeeded();
            }
            updateElement(pState.currentId, updates, false);
            pState.penPointsBuffer = [];
            pState.penPressureBuffer = [];
        }
    };

    const handleResize = () => {
        if (canvasRef) {
            // The canvas is the window MINUS docked chrome — a docked toolbar reserves
            // its edge rather than covering the drawing surface. Pointer->world needs no
            // change: getWorldCoordinates already subtracts the canvas bounding rect.
            publishDockVars(); // keep the CSS vars in step with the canvas
            const vp = canvasViewport();
            // MARGIN, not left/top: the canvas is `position: static` inside
            // .canvas-drop-zone, so offsets are ignored but margins shift it.
            canvasRef.style.marginLeft = `${vp.x}px`;
            canvasRef.style.marginTop = `${vp.y}px`;
            canvasRef.width = vp.width;
            canvasRef.height = vp.height;
            canvasRef.style.width = `${vp.width}px`;
            canvasRef.style.height = `${vp.height}px`;

            // Re-fit the slide to the new window size
            // (important after entering/exiting fullscreen and window resizes)
            if (isPagedDocType(store.docType)) {
                zoomToFitSlide();
                // Sometimes browsers need a tiny extra moment for layout to settle
                // after fullscreen or URL bar shifts
                setTimeout(zoomToFitSlide, 50);
            }

            draw();
        }
    };

    // Cursor Management
    const [cursor, setCursor] = createSignal<string>('default');
    // A handler-set cursor belongs to the tool that set it. Without this reset the Pan
    // tool's 'grab' outlived the switch to Pen/Rectangle (canvasCursor lets any
    // non-default value win), until the Select tool's hover happened to clear it.
    createEffect(on(() => store.selectedTool, () => setCursor('default'), { defer: true }));
    // A snap marker belongs to the tool that showed it.
    createEffect(on(() => [store.selectedTool, store.nodeToolActive], () => clearDrawSnapMarker(), { defer: true }));

    // ── Canvas pointer style (Settings → Pen & Input) ──
    // A concentric-circle cursor, as an inline SVG data URI. Drawn as a CSS
    // cursor rather than a DOM element that tracks the pointer: that keeps it
    // scoped to the canvas (no ring floating over panels), costs nothing per
    // frame, and can't lag behind the pointer. White strokes over dark ones so
    // it stays legible on any background, hotspot dead centre.
    const CIRCLE_CURSOR_SVG = encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 26 26">`
        + `<g fill="none"><circle cx="13" cy="13" r="10.5" stroke="rgba(0,0,0,.85)" stroke-width="3"/>`
        + `<circle cx="13" cy="13" r="10.5" stroke="rgba(255,255,255,.95)" stroke-width="1.5"/>`
        + `<circle cx="13" cy="13" r="3.5" stroke="rgba(0,0,0,.85)" stroke-width="3"/>`
        + `<circle cx="13" cy="13" r="3.5" stroke="rgba(255,255,255,.95)" stroke-width="1.5"/></g></svg>`
    );
    // `crosshair` is the keyword fallback for browsers that reject the data URI
    // (and for the moment before it decodes) — never leave the canvas cursorless.
    const CIRCLE_CURSOR = `url("data:image/svg+xml,${CIRCLE_CURSOR_SVG}") 13 13, crosshair`;

    // Tools whose cursor is meaningful on its own: Select needs the arrow (and
    // the contextual move/resize cursors the selection handler sets), pan needs
    // the grab hand. The pointer-style preference is about aiming a drawing
    // tool, so it deliberately doesn't touch these.
    const POINTER_STYLE_EXEMPT = ['selection', 'lasso', 'pan'];

    // Space held while the Pen is placing an anchor → move that anchor (Illustrator). The global
    // shortcut chain already ignores Space mid-drag (no Hand tool can take over one pointer), so
    // the canvas can own the key for the duration of the drag.
    let penSpaceHeld = false;

    const canvasCursor = () => {
        const c = cursor();
        // Only ever replace the idle cursor. Anything else was set deliberately
        // by a handler (resize, move, grab, crop) and outranks a global default.
        if (c !== 'default') return c;
        if (store.selectedTool === 'path') {
            if (store.penCloseHint) return penCursor('close');
            if (store.penResumeHint) return penCursor('continue');
            if (store.penEditHint) return penCursor(store.penEditHint);
        }
        // Pan shows its hand before the first pointer move, not just after it.
        if (store.selectedTool === 'pan') return 'grab';
        if (POINTER_STYLE_EXEMPT.includes(store.selectedTool)) return c;
        const style = store.globalSettings.pointerStyle ?? 'crosshair';
        return style === 'circle' ? CIRCLE_CURSOR : style === 'arrow' ? 'default' : 'crosshair';
    };

    // Context Menu State
    const [contextMenuOpen, setContextMenuOpen] = createSignal(false);
    const [contextMenuPos, setContextMenuPos] = createSignal({ x: 0, y: 0 });
    // When a long-press lands on a vector-path anchor/segment, the context menu
    // shows these path-editing actions instead of the generic element menu —
    // giving keyboard-less tablets the Alt/Ctrl-click operations (convert /
    // delete / insert anchor). null → fall back to the generic menu.
    const [anchorMenuItems, setAnchorMenuItems] = createSignal<MenuItem[] | null>(null);
    /** The Move Here / Copy Here / Cancel menu shown after a right-button drag; replaces the
     *  context menu's items while it is open. */
    const [dragMenuItems, setDragMenuItems] = createSignal(null as MenuItem[] | null);
    /** A right-button press with the Select tool (mouse only): where it began, the history
     *  length before it, and the selection's positions when it first moved. */
    let rightDrag: { cx: number; cy: number; undoBefore: number; start: Map<string, { x: number; y: number }> | null; menuWanted: boolean } | null = null;
    /** When a right-button drag that moved something ended (Windows fires `contextmenu` after
     *  the release; that one must not open the ordinary menu over the drag menu). */
    let rightDragMovedAt = 0;
    /** History length when a Select/Lasso press began: a step that press opened and that ended
     *  up changing nothing (a click) is dropped at the release. */
    let selectPressUndo: number | null = null;
    /** Set by a drag-menu item, so closing the menu any other way counts as Cancel. */
    let dragMenuChosen = false;
    /** Put the history back to before the right-drag: the move is undone, with no redo entry. */
    const revertRightDrag = (undoBefore: number) => {
        while (store.undoStackLength > undoBefore) {
            const n = store.undoStackLength;
            discardLastSnapshot();
            if (store.undoStackLength >= n) break;          // nothing more to drop
        }
    };
    /** The ordinary right-click menu at a screen point (path actions first, then the rest). */
    const openCanvasContextMenu = (clientX: number, clientY: number) => {
        const w = getWorldCoordinates(clientX, clientY);
        setDragMenuItems(null);
        setAnchorMenuItems(buildAnchorMenu(w.x, w.y));
        setContextMenuPos({ x: clientX, y: clientY });
        setContextMenuOpen(true);
    };
    /**
     * A right-button drag ended. If it moved the selection, offer Move Here / Copy Here / Cancel
     * at the release point (CorelDRAW's right-drag menu). If it did not move, it was a right-click:
     * open the ordinary menu here when the browser asked for it at the press (Linux, macOS).
     */
    const finishRightDrag = (rd: NonNullable<typeof rightDrag>, e: PointerEvent) => {
        const first = rd.start ? [...rd.start.entries()].find(([id]) => store.elements.some(el => el.id === id)) : undefined;
        const now = first ? store.elements.find(el => el.id === first[0]) : undefined;
        const dx = now && first ? now.x - first[1].x : 0, dy = now && first ? now.y - first[1].y : 0;
        const moved = Math.hypot(e.clientX - rd.cx, e.clientY - rd.cy) > 4 && (dx !== 0 || dy !== 0)
            && store.undoStackLength > rd.undoBefore;
        if (!moved) {
            if (rd.menuWanted && Math.hypot(e.clientX - rd.cx, e.clientY - rd.cy) <= 4) openCanvasContextMenu(e.clientX, e.clientY);
            return;
        }
        rightDragMovedAt = performance.now();
        const ids = [...rd.start!.keys()];
        const undoBefore = rd.undoBefore;
        dragMenuChosen = false;
        const choose = (f: () => void) => () => { dragMenuChosen = true; f(); scheduleDraw(); };
        setAnchorMenuItems(null);
        setDragMenuItems([
            { label: t('rightDrag.moveHere'), onClick: choose(() => { /* already there */ }) },
            { label: t('rightDrag.copyHere'), onClick: choose(() => {
                revertRightDrag(undoBefore);
                setStore('selection', ids.filter(id => store.elements.some(el => el.id === id)));
                duplicateSelectionBy(dx, dy);
            }) },
            { separator: true } as MenuItem,
            { label: t('rightDrag.cancel'), onClick: choose(() => revertRightDrag(undoBefore)) },
        ]);
        dragMenuUndoBefore = undoBefore;
        setContextMenuPos({ x: e.clientX, y: e.clientY });
        setContextMenuOpen(true);
    };
    let dragMenuUndoBefore = 0;

    /**
     * Build a path-editing context menu for a long-press at world point (wx, wy),
     * or null when the press isn't on a selected path's anchor or outline.
     */
    const buildAnchorMenu = (wx: number, wy: number): MenuItem[] | null => {
        if (store.selection.length !== 1) return null;
        const el = store.elements.find(e => e.id === store.selection[0]);
        if (!el || el.type !== 'path') return null;
        const scale = store.viewState.scale;
        // Anchors are hit-tested explicitly: `getHandleAtPosition` stopped returning them
        // when the Selection tool gave up node editing. A long-press / right-click is
        // deliberate and shows nothing until invoked, so it keeps the node ops without
        // putting a single square back on the canvas.
        const posed = animPosedElements().find(e => e.id === el.id) ?? el;
        const handle = getPathHandleAtPosition(posed, wx, wy, scale);
        const m = handle?.match(/^path-anchor-(\d+)-(\d+)$/);
        if (m) {
            const sub = parseInt(m[1], 10), i = parseInt(m[2], 10);
            const anchor = getPathSubpaths(el)[sub]?.anchors[i];
            const isSmooth = anchor?.kind === 'smooth';
            const items: MenuItem[] = [
                { label: isSmooth ? 'Make Corner' : 'Make Smooth', icon: isSmooth ? '⌟' : '⌣', onClick: () => { convertPathAnchor(el.id, sub, i); draw(); } },
                { label: 'Delete Anchor', icon: '🗑', onClick: () => { deletePathAnchor(el.id, sub, i); draw(); } },
                { separator: true },
                { label: 'Constrain Handles (90°/45°)', icon: '⊾', checked: store.penConstrain, onClick: () => { setPenConstrain(); } },
            ];
            return items;
        }
        // Not on an anchor — offer to insert a point if the press is on the outline.
        if (canInsertPathAnchor(el.id, wx, wy, scale)) {
            return [
                { label: 'Insert Point Here', icon: '＋', onClick: () => { insertPathAnchorAt(el.id, wx, wy, scale); draw(); } },
                { separator: true },
                { label: 'Constrain Handles (90°/45°)', icon: '⊾', checked: store.penConstrain, onClick: () => { setPenConstrain(); } },
            ];
        }
        return null;
    };

    let eyedropperEndedByRightClickAt = -Infinity;

    /** Topmost element under a window point, for the eyedropper's click and hover. */
    const eyedropperHitAt = (clientX: number, clientY: number): DrawingElement | null => {
        const { x: wx, y: wy } = getWorldCoordinates(clientX, clientY);
        const threshold = 6 / store.viewState.scale;
        const emap = new Map<string, DrawingElement>();
        for (const el of store.elements) emap.set(el.id, el);
        for (let i = store.elements.length - 1; i >= 0; i--) {
            const el = store.elements[i];
            if (hitTestElement(el, wx, wy, threshold, store.elements, emap)) return el;
        }
        return null;
    };

    /**
     * The rendered colour at a window point, as sRGB hex — the eyedropper's fallback for things
     * with no single authored colour (images, pattern/mesh fills, bare canvas).
     *
     * Reads our own backing store rather than the composited screen, so it is colour-managed:
     * the context is sRGB, so the bytes are already sRGB and need no conversion. Returns null on
     * a transparent pixel, so the caller can leave the colour untouched rather than picking black.
     */
    const samplePixelHex = (clientX: number, clientY: number): string | null => {
        if (!canvasRef) return null;
        const ctx = canvasRef.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D | null;
        if (!ctx) return null;
        const rect = canvasRef.getBoundingClientRect();
        // The backing store is devicePixelRatio-scaled; CSS px → device px.
        const sx = Math.round((clientX - rect.left) * (canvasRef.width / rect.width));
        const sy = Math.round((clientY - rect.top) * (canvasRef.height / rect.height));
        if (sx < 0 || sy < 0 || sx >= canvasRef.width || sy >= canvasRef.height) return null;
        try {
            const d = ctx.getImageData(sx, sy, 1, 1, { colorSpace: 'srgb' } as any).data;
            if (d[3] === 0) return null;
            return '#' + [d[0], d[1], d[2]].map(n => n.toString(16).padStart(2, '0')).join('');
        } catch { return null; }
    };

    // Coalesced repaint. Every tracked store change and most pointer handlers ask for a
    // frame; without a pending-frame guard a burst of N changes in one task painted the
    // whole scene N times in the same frame (redraw-coalescing.spec.ts). draw() reads the
    // store when it runs, so one paint per frame shows exactly what N would have.
    // Synchronous `draw()` calls (context-menu actions etc.) are unaffected.
    let drawRaf = 0;
    function scheduleDraw() {
        if (drawRaf) return;
        drawRaf = requestAnimationFrame(() => { drawRaf = 0; draw(); });
    }
    onCleanup(() => { if (drawRaf) cancelAnimationFrame(drawRaf); });

    function draw() {
        if (!canvasRef) return;
        const ctx = canvasRef.getContext("2d");
        if (!ctx) return;

        const startTime = performance.now();
        const currentTime = effectiveTime();
        (window as any).yappyGlobalTime = currentTime;
        // Paint counter: the redraw-coalescing and perf-budget specs read it.
        (window as any).yappyDrawCount = ((window as any).yappyDrawCount ?? 0) + 1;

        const { scale, panX, panY } = store.viewState;
        const isDarkMode = store.resolvedTheme === 'dark' || store.resolvedTheme === 'focus';
        // Elements (and their dimension labels) follow the surface they sit on; the chrome
        // around them (grid, selection, overlays) follows the theme.
        const elementsDark = darkenElementColors();
        if (!rcInstance) rcInstance = rough.canvas(canvasRef);
        const rc = rcInstance;
        const shouldAnimate = store.appMode === 'presentation' || store.isPreviewing;

        // 1. Compute viewport & animated states
        const vp = computeViewportBounds(canvasRef, scale, panX, panY);
        const elementsToAnimate = cullElementsForAnimation(store.elements, store.slides, store.layers, store.docType, store.activeSlideIndex, vp);
        const animatedStates = calculateAllAnimatedStates(elementsToAnimate, currentTime, shouldAnimate);
        // AE-mode absolute-time overrides (Phase 0 spine). Driven by the scrubbable
        // playhead (storyTime) when EITHER the Scene Timeline or the Keyframes dope
        // sheet is open, else the free-running clock — same convention as the stick-rig
        // renderer. Merged INTO animatedStates so the render spread, hit-testing, and
        // export all consume the same override map. (Transform parenting is composed
        // inside applyCompositionOverrides when any element has a transformParentId.)
        if (store.compositionTracks.length > 0 || store.tinyflyClips.length > 0 || store.elements.some(e => e.transformParentId)) {
            // Playhead when a timeline is open or the scene is playing; else the free-running
            // clock, wrapped at the scene length when looping (scene-clock.ts).
            const compTime = sceneTime(currentTime);
            // tinyfly clips share the playhead and join the keyframe overrides before
            // parenting resolves. Empty until the engine chunk has loaded (see below).
            const clipOverrides = store.tinyflyClips.length > 0 ? evaluateTinyflyClips(compTime, store.tinyflyClips, elementsToAnimate) : undefined;
            applyCompositionOverrides(animatedStates, elementsToAnimate, compTime, store.compositionTracks, clipOverrides);
        }
        // Animation mode (frame timeline): resolve the current frame's cel — which
        // elements exist right now, plus motion-tween pose overrides. Overrides
        // merge INTO animatedStates (same contract as the composition spine);
        // visibility becomes a render filter below. The in-progress drawing
        // element stays visible even before the reconciler assigns it to a cel.
        let animVisible: Set<string> | null = null;
        if (store.docType === 'animation' && store.animTimeline) {
            const ev = evaluateTimelineAt(store.animCurrentFrame, store.animTimeline, store.elements);
            animVisible = ev.visible;
            for (const id in ev.overrides) {
                const existing = animatedStates.get(id);
                if (existing) Object.assign(existing, ev.overrides[id]);
                // Partial override objects are the composition-spine contract too
                // (applyCompositionOverrides stores partials into this same map).
                else animatedStates.set(id, { ...ev.overrides[id] } as any);
            }
        }
        const sceneElements = animVisible
            ? store.elements.filter(e => animVisible!.has(e.id) || e.id === pState.currentId)
            : store.elements;

        // 2. Clear canvas & decay laser
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvasRef.width, canvasRef.height);
        decayLaserTrail(pState.laserTrailData, LASER_DECAY_MS);

        // 3. Render backgrounds & grids
        renderWorkspaceBackground(ctx, canvasRef, store.resolvedTheme, store.docType, store.canvasBackgroundColor);
        // Focus theme darkens the page surface itself — the one thing that sets
        // it apart from Dark, which only darkens the workspace around the page.
        // Not while presenting: an audience should see the deck as authored, and
        // Focus is an authoring aid.
        const focusDim = store.resolvedTheme === 'focus' && store.appMode !== 'presentation';
        renderSlideBoundaries(ctx, rc, store.slides, store.docType, store.activeSlideIndex, scale, panX, panY, store.resolvedTheme, focusDim);
        renderCanvasTexture(ctx, canvasRef, store.canvasTexture, scale, panX, panY, isDarkMode, store.canvasBackgroundColor);

        // 4. Enter world-space for elements
        ctx.save();
        // Canvas (view) rotation: spin everything in world-space about the
        // viewport centre. Applied OUTERMOST (before pan/scale) so the CTM is
        // Rot(θ,C)·translate(pan)·scale — matching the Rot(θ,C)·(world·scale+pan)
        // model that utils/viewport-transforms.ts inverts for hit-testing. Pivot
        // must stay in sync with viewportTransform()'s centreX/centreY.
        const viewRotation = store.viewState.rotation || 0;
        if (viewRotation) {
            const cx = canvasRef.width / 2;
            const cy = canvasRef.height / 2;
            ctx.translate(cx, cy);
            ctx.rotate(viewRotation);
            ctx.translate(-cx, -cy);
        }
        ctx.translate(panX, panY);
        ctx.scale(scale, scale);

        // Grid under the artwork by default; `onTop` draws it after the elements instead.
        if (!store.gridSettings.onTop) renderGrid(ctx, canvasRef, store.gridSettings, scale, panX, panY, isDarkMode);

        // 5. What stays at full opacity. Two sources feed the renderer's dimming: mind-map focus
        // mode and the presentation spotlight. Only focus also makes the rest INERT — a
        // spotlight is emphasis, not a mode, so it must not quietly disable half the canvas.
        const focusIds = focusBranchSet(store.focusBranchId, store.elements);
        setFocusFilter(focusIds);
        const focusBranchIds = dimExemptSet(focusIds, spotlightSet(store.spotlightIds, store.elements));

        // Onion skin (Animation mode, paused only): ghost neighboring frames
        // UNDER the current cel — red past, green future.
        if (animVisible && store.animOnion.enabled && !store.animPlaying && store.animTimeline) {
            renderOnionSkins(ctx, {
                canvas: canvasRef,
                timeline: store.animTimeline,
                elements: store.elements,
                currentFrame: store.animCurrentFrame,
                before: store.animOnion.before,
                after: store.animOnion.after,
                renderOpts: {
                    layers: store.layers, slides: store.slides,
                    docType: store.docType, activeSlideIndex: store.activeSlideIndex,
                    selection: [], selectedTool: store.selectedTool,
                    activeLayerId: store.activeLayerId,
                    viewportBounds: vp, scale, isDarkMode: elementsDark,
                    currentDrawingId: null,
                    hoveredConnector: null,
                    editingId: null,
                    canInteractWithElement,
                    appMode: store.appMode,
                    focusBranchIds: null,
                },
            });
        }

        // Camera layer (Animation mode, during playback): zoom/pan the stage
        // content through the keyframed camera — the Ken Burns move. Editing
        // while paused keeps the free view.
        if (animVisible && store.animPlaying && store.animTimeline?.camera?.length) {
            const cam = evaluateCameraAt(store.animCurrentFrame, store.animTimeline);
            const slide = store.slides[store.activeSlideIndex];
            if (cam && slide) {
                const scx = slide.spatialPosition.x + slide.dimensions.width / 2;
                const scy = slide.spatialPosition.y + slide.dimensions.height / 2;
                ctx.translate(scx, scy);
                ctx.scale(cam.zoom, cam.zoom);
                ctx.translate(-(slide.spatialPosition.x + cam.x), -(slide.spatialPosition.y + cam.y));
            }
        }

        // Render layers & elements
        const totalRendered = withEditingHints(store.appMode !== 'presentation', () => renderLayersAndElements(ctx, rc, {
            elements: sceneElements, layers: store.layers, slides: store.slides,
            docType: store.docType, activeSlideIndex: store.activeSlideIndex,
            selection: store.selection, selectedTool: store.selectedTool,
            activeLayerId: store.activeLayerId,
            animatedStates, viewportBounds: vp, scale, isDarkMode: elementsDark,
            currentDrawingId: pState.currentId,
            hoveredConnector: pState.hoveredConnector,
            editingId: editingId(),
            canInteractWithElement,
            appMode: store.appMode,
            focusBranchIds,
            nodeToolActive: store.nodeToolActive,
        }));

        // Persistent dimension annotations (Phase 5): a world-space overlay that reads
        // each target's current (animated) bounds, so it auto-updates on move/resize/anim.
        if (store.dimensionAnnotations.length > 0) {
            renderDimensions(ctx, store.dimensionAnnotations, store.elements, animatedStates, scale, elementsDark, measureUnit(), scaleAt);
        }

        // Grid over the artwork (GridSettings.onTop) — above every element, below the
        // selection chrome, so handles stay readable on a dense grid.
        if (store.gridSettings.onTop) renderGrid(ctx, canvasRef, store.gridSettings, scale, panX, panY, isDarkMode);

        // 6. Overlays
        // Live W × H chip: only while an actual bbox handle is being dragged
        // (RESIZE_ANCHOR_SIGNS is keyed by exactly those 8 handles, so rotate,
        // path nodes, warp points and the rest are excluded for free).
        //
        // Deliberately NOT gated on globalSettings.showDimensions: that badge
        // (TransformHud) is always-on while selected, which is why it defaults
        // off — "handy while resizing, in the way the rest of the time". This
        // one only exists during the drag, so it can just be on. When the badge
        // IS enabled it already reports W × H plus position and angle, so step
        // aside rather than stacking two readouts on the same edge.
        let sizeReadout: { x: number; y: number; width: number; height: number; angle: number } | null = null;
        if (pState.isDragging && pState.draggingHandle && pState.draggingHandle in RESIZE_ANCHOR_SIGNS
            && !store.globalSettings.showDimensions
            && store.appMode !== 'presentation') {
            if (store.selection.length > 1) {
                const b = getSelectionBoundingBox(store.elements, store.selection);
                if (b) sizeReadout = { ...b, angle: 0 };
            } else {
                const sel = store.elements.find(el => el.id === store.selection[0]);
                if (sel) sizeReadout = { x: sel.x, y: sel.y, width: sel.width, height: sel.height, angle: sel.angle || 0 };
            }
        }

        renderSelectionOverlays(ctx, {
            elements: store.elements, selection: store.selection, scale,
            nodeToolActive: store.nodeToolActive,
            alignToKeyObject: store.alignToKeyObject,
            selectionBox: selectionBox(), lassoPoints: lassoPoints(),
            suggestedBinding: suggestedBinding(),
            snappingGuides: snappingGuides(), spacingGuides: spacingGuides(),
            pointSnap: pointSnap() ?? drawSnapMarker(),
            measureGuides: measureGuides(),
            measureUnit: measureUnit(), measureScale: measureScale(),
            tableCellSelection: tableCellSelectionSignal(),
            isDarkMode, appMode: store.appMode,
            reparentDropTarget: reparentDropTarget(),
            poolLaneDropTarget: poolLaneDropTarget(),
            tableColumnDrop: tableColumnDrop(),
            sizeReadout,
        });

        renderConnectionAnchors(ctx, {
            elements: store.elements, selectedTool: store.selectedTool,
            currentDrawingId: pState.currentId, isDrawing: pState.isDrawing,
            activeLayerId: store.activeLayerId, scale,
            canInteractWithElement,
        });

        renderLaserTrail(ctx, pState.laserTrailData, scale, LASER_DECAY_MS);

        // Pen construction guide — the blue path-under-construction, drawn regardless of
        // what the element's own stroke and fill are set to. With the stroke set to None
        // (what you do when the goal is a filled shape with no outline) the Pen used to
        // give no feedback at all: see rendering/pen-construction.ts.
        if (pState.isPenBuilding && pState.currentId) {
            const penEl = store.elements.find(e => e.id === pState.currentId);
            if (penEl) renderPenConstruction(ctx, penEl, scale, pState.penDragging ? pState.penActiveIdx : -1);
        }

        // Pen "continue from here" ring — the end anchor of an open path under the idle
        // Pen cursor. Sized in screen px (divided by scale) so it stays legible at any zoom.
        const resumeHint = store.penResumeHint;
        if (resumeHint && store.selectedTool === 'path') {
            ctx.save();
            ctx.beginPath();
            ctx.arc(resumeHint.x, resumeHint.y, 7 / scale, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(76, 141, 255, 0.22)';
            ctx.fill();
            ctx.lineWidth = 2 / scale;
            ctx.strokeStyle = '#4c8dff';
            ctx.stroke();
            ctx.restore();
        }

        // Pen "click here to close" ring — shown while building once the cursor is inside the
        // close tolerance of the FIRST anchor. Hollow, to read as "snap to this point" rather
        // than the filled "continue from here" dot above. Illustrator's ○ pen cursor badge.
        const closeHint = store.penCloseHint;
        if (closeHint && store.selectedTool === 'path') {
            ctx.save();
            ctx.beginPath();
            ctx.arc(closeHint.x, closeHint.y, 7 / scale, 0, Math.PI * 2);
            ctx.lineWidth = 2 / scale;
            ctx.strokeStyle = '#4c8dff';
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(closeHint.x, closeHint.y, 2.5 / scale, 0, Math.PI * 2);
            ctx.fillStyle = '#4c8dff';
            ctx.fill();
            ctx.restore();
        }

        // 7. Crop mode overlay
        if (store.cropModeElementId && store.cropRect) {
            const cropEl = store.elements.find(e => e.id === store.cropModeElementId);
            if (cropEl) {
                renderCropOverlay(ctx, cropEl, store.cropRect, scale);
            }
        }

        ctx.restore();

        printPreviewFrame(canvasRef);

        const drawMs = performance.now() - startTime;
        (window as any).yappyLastDrawMs = drawMs; // read by perf-budget.spec.ts
        perfMonitor.measureFrame(drawMs, store.elements.length, totalRendered);
    }

    createEffect(() => {
        effectiveTime(); // Track global animation clock
        // The AE composition playhead. Scrubbing while PAUSED moves `storyTime` without
        // ticking the animation clock, so without these two deps the canvas kept showing
        // whatever frame it last painted: `seekScene(t)` returned correct values from
        // `evaluateComposition` while the canvas silently disagreed with them. Same class
        // of bug as the `setDocType` note below — a state change that redraws nothing.
        store.storyTime;
        store.compositionTracks;
        store.tinyflyClips;
        tinyflyReady(); // the engine chunk arriving is itself a reason to repaint
        store.appMode; // Track mode changes explicitly
        store.isPreviewing; // Track preview state
        store.theme; // Track theme changes
        store.elements.length;
        // Coarse "something on an element changed" counter, bumped by
        // updateElement / addElement / deleteElements / etc. Replaces the
        // previous 80+ per-element property reads that ran on every store
        // mutation — at Apple Pencil's ~120 Hz, that iteration dominated
        // per-frame cost on iPad and produced visible stroke lag. A single
        // counter dep is O(1) and gives the same redraw triggering.
        store.dirtyRevision;
        // Track slide background changes for real-time updates
        store.slides.forEach(s => {
            s.backgroundColor; s.fillStyle; s.gradientStops; s.gradientDirection;
            s.backgroundImage; s.backgroundOpacity; s.drawingScale;
        });
        store.viewState.scale;
        store.viewState.panX;
        store.viewState.panY;
        store.viewState.rotation;
        store.selection.length;
        selectionBox();
        lassoPoints();
        tableCellSelectionSignal();
        // Note: pState.laserTrailData is mutable (not reactive) for performance
        // Track layer changes
        store.layers.length;
        store.layers.forEach(l => {
            l.visible; l.order; l.opacity; l.backgroundColor;
        });
        // Track artboard frames + the doc type and view modes that change how the
        // scene renders. These were previously only redrawn via bumpDirtyRevision,
        // so e.g. setDocType (which doesn't bump) left a stale canvas.
        store.docType;
        store.artboards.length;
        store.artboards.forEach(a => { a.x; a.y; a.width; a.height; a.background; });
        store.outlineView;
        store.trimView;
        store.globalSettings.bleed;
        // Dimension labels are part of the picture: a new unit or scale redraws them.
        store.globalSettings.measurementUnit;
        store.globalSettings.drawingScale;
        store.dimensionAnnotations;
        // Track grid settings changes
        store.gridSettings.enabled;
        store.gridSettings.gridSize;
        store.gridSettings.gridColor;
        store.gridSettings.gridOpacity;
        store.gridSettings.style;
        store.gridSettings.angle;
        store.gridSettings.originX;
        store.gridSettings.originY;
        store.gridSettings.majorEvery;
        store.gridSettings.onTop;
        store.gridSettings.showAxes;
        store.gridSettings.axisColor;
        store.canvasBackgroundColor;
        store.canvasTexture;
        store.theme;
        store.activeSlideIndex; // Track slide switches for redraw (e.g., after duplicateSlide)
        store.focusBranchId;
        store.spotlightIds;
        // Animation mode: playhead scrub/play + timeline edits + onion settings
        store.animCurrentFrame;
        store.animTimeline;
        store.animPlaying; // ghosts hide during playback, return on pause
        store.animOnion.enabled; store.animOnion.before; store.animOnion.after;
        // Crop mode
        store.cropModeElementId;
        store.cropRect;
        snappingGuides();
        pointSnap();
        drawSnapMarker();
        mindmapChromeHidden();   // a workspace switch shows or hides the mind-map handles
        quickConnectHidden();
        measureGuides();
        // Redraw on reactive changes
        scheduleDraw();
    });

    // Animation mode bookkeeping: an element created by ANY code path (draw,
    // paste, duplicate, API…) joins the active cel of its layer's row; refs to
    // deleted elements are pruned. Untracked call — reconciling reads the
    // playhead, but moving the playhead must NOT re-assign elements.
    createEffect(() => {
        if (store.docType !== 'animation' || !store.animTimeline) return;
        store.elements.length;
        store.dirtyRevision;
        store.undoStackLength;
        untrack(() => reconcileTimelineElements());
    });

    // Auto-refresh connectors when shapes change.
    //
    // Tracks every non-connector box of every shape. On each run it diffs against the boxes
    // it saw last time and refreshes (a) the connectors bound to shapes that moved or
    // resized, or that it has not seen before, and (b) any bound elbow whose route meets
    // the old or new box of a changed shape (padded by the router's clearance) — so a shape
    // dragged, resized, nudged by the API or restored by undo onto the path of a connector
    // re-routes that connector too. The previous version only watched shapes that had
    // connectors and refreshed every bound connector in the document on any change.
    //
    // Everything about connectors themselves is read inside untrack: this effect writes
    // connector points, and tracking them would re-trigger it on its own writes.
    type Box = { x1: number; y1: number; x2: number; y2: number };
    const CONNECTOR_TYPES = new Set(['line', 'arrow', 'bezier', 'organicBranch']);
    const seenBoxes: Record<string, Box> = {};
    function stringSet() { return new Set<string>(); }
    const seenConnectors = stringSet();
    createEffect(() => {
        const pending: string[] = [];
        const changedBoxes: Box[] = [];
        const alive = stringSet();
        const aliveConnectors = stringSet();
        store.elements.forEach(el => {
            if (CONNECTOR_TYPES.has(el.type)) { aliveConnectors.add(el.id); return; }
            alive.add(el.id);
            // Reactive trigger: the geometry of this shape.
            const box: Box = {
                x1: Math.min(el.x, el.x + el.width), y1: Math.min(el.y, el.y + el.height),
                x2: Math.max(el.x, el.x + el.width), y2: Math.max(el.y, el.y + el.height),
            };
            const prev = seenBoxes[el.id];
            const moved = !prev || prev.x1 !== box.x1 || prev.y1 !== box.y1 || prev.x2 !== box.x2 || prev.y2 !== box.y2;
            if (moved) {
                seenBoxes[el.id] = box;
                if (prev) changedBoxes.push(pad(prev), pad(box));
            }
            // Reactive trigger: which connectors are bound here.
            const bound = el.boundElements;
            if (bound && bound.length > 0) {
                untrack(() => {
                    for (const b of bound) {
                        if (moved || !seenConnectors.has(b.id)) pending.push(b.id);
                        seenConnectors.add(b.id);
                    }
                });
            }
        });
        // Prune both memories, or ids reused after Clear / New (the generators restart)
        // would read as already seen and a rebuilt diagram would never get routed.
        for (const id of Object.keys(seenBoxes)) if (!alive.has(id)) delete seenBoxes[id];
        for (const id of seenConnectors) if (!aliveConnectors.has(id)) seenConnectors.delete(id);
        untrack(() => {
            const exclude = new Set(pending);
            for (const id of elbowsCrossing(changedBoxes, store.elements, exclude)) pending.push(id);
            if (pending.length) refreshConnectorsUtil(pending, () => store.elements, updateElement);
        });
    });
    function pad(b: Box): Box {
        return { x1: b.x1 - ROUTE_CLEARANCE, y1: b.y1 - ROUTE_CLEARANCE, x2: b.x2 + ROUTE_CLEARANCE, y2: b.y2 + ROUTE_CLEARANCE };
    }

    // The viewport transform for screen↔world conversions, including the
    // rotation pivot (viewport centre, in canvas-local px). Rotation is read
    // from store.viewState; when 0/undefined the helpers reduce to plain
    // pan/zoom math. Keep the pivot in sync with the render block below.
    const viewportTransform = () => ({
        scale: store.viewState.scale,
        panX: store.viewState.panX,
        panY: store.viewState.panY,
        rotation: store.viewState.rotation,
        centerX: canvasRef ? canvasRef.width / 2 : 0,
        centerY: canvasRef ? canvasRef.height / 2 : 0,
    });

    const getWorldCoordinates = (clientX: number, clientY: number) => {
        if (!canvasRef) return { x: 0, y: 0 };
        const rect = canvasRef.getBoundingClientRect();
        return screenToWorld(clientX - rect.left, clientY - rect.top, viewportTransform());
    };

    // Lazily-initialized wheel context for UML section scroll
    let _wheelMeasureCanvas: HTMLCanvasElement | null = null;
    const getWheelCtx = (): WheelContext => {
        if (!_wheelMeasureCanvas) _wheelMeasureCanvas = document.createElement('canvas');
        const ctx2d = _wheelMeasureCanvas.getContext('2d')!;
        return { getWorldCoordinates, renderer: new CanvasRenderer(ctx2d) };
    };

    const onWheel = (e: WheelEvent) => handleWheel(e, getWheelCtx());

    // Helper: Normalize pencil points to be relative to bounding box
    const normalizePencil = (el: DrawingElement) => {
        if (!el.points || el.points.length === 0) return null;

        const pts = normalizePoints(el.points);
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        pts.forEach(p => {
            minX = Math.min(minX, p.x);
            minY = Math.min(minY, p.y);
            maxX = Math.max(maxX, p.x);
            maxY = Math.max(maxY, p.y);
        });

        const newWidth = maxX - minX;
        const newHeight = maxY - minY;

        // Pad slightly? No, exact bounds.
        const newPoints = pts.map(p => ({ x: p.x - minX, y: p.y - minY }));

        return {
            x: el.x + minX,
            y: el.y + minY,
            width: newWidth,
            height: newHeight,
            points: newPoints,
            // newPoints is an {x,y} object array — clear the stale 'flat' flag so
            // resize / SVG export / clone (which branch on pointsEncoding) don't
            // treat these objects as a flat number[] (→ NaN coords → invisible).
            pointsEncoding: undefined,
        };
    };


    /**
     * Return element with projected position if it's on a master layer in slides mode.
     * Used to make hit testing match the rendered (projected) position.
     */
    const applyMasterProjection = (el: DrawingElement): DrawingElement => {
        if (!isPagedDocType(store.docType)) return el;
        const layer = store.layers.find(l => l.id === el.layerId);
        if (!layer?.isMaster) return el;
        const activeSlide = store.slides[store.activeSlideIndex];
        if (!activeSlide) return el;
        const projected = projectMasterPosition(el, activeSlide, store.slides);
        return { ...el, x: projected.x, y: projected.y };
    };

    const canInteractWithElement = (el: DrawingElement): boolean => {
        if (el.locked) return false;
        // Hidden in the object tree: not drawn, so it must not be clickable or
        // marquee-able either — an invisible object you can still grab and drag
        // is indistinguishable from a haunted canvas.
        if (el.visible === false) return false;
        // Animation mode: elements on other frames' cels don't exist right now.
        const vis = animVisibleIds();
        if (vis && !vis.has(el.id) && el.id !== pState.currentId) return false;
        // Paged docs: one page owns each element and only that page draws it (see the
        // page clip in canvas-renderer), so another page's artwork must not be
        // clickable here either — same reason as the `visible === false` case above.
        // Master layers are exempt: they repeat on every page by design.
        // The part of an OWNED element hanging past its page edge stays clickable even
        // though it is clipped out of the drawing — it is over bare pasteboard, nothing
        // else is there to hit, and it is how you grab an element to pull it back on.
        if (isPagedDocType(store.docType) && store.slides.length > 0) {
            const layer = store.layers.find(l => l.id === el.layerId);
            // Pasteboard artwork (owned by no page) is drawn beside the pages, so it is
            // clickable there too.
            const owner = ownerSlideIndex(el, store.slides);
            if (!layer?.isMaster && owner >= 0 && owner !== store.activeSlideIndex) return false;
        }
        return !isLayerLocked(el.layerId);
    };

    // Binding helpers — thin wrappers closing over store
    const checkBinding = (x: number, y: number, excludeId: string) =>
        checkBindingUtil(x, y, excludeId, store.elements, store.viewState.scale, store.activeLayerId, canInteractWithElement);

    const refreshLinePoints = (line: DrawingElement, overrideStartX?: number, overrideStartY?: number, overrideEndX?: number, overrideEndY?: number) =>
        refreshLinePointsUtil(line, store.elements, overrideStartX, overrideStartY, overrideEndX, overrideEndY);

    const refreshBoundLine = (lineId: string) =>
        refreshBoundLineUtil(lineId, () => store.elements, updateElement);

    // Helpers & signals bundles for extracted handler modules
    const textEditCtx: TextEditingContext = {
        editingId, setEditingId, editingProperty, setEditingProperty,
        editText, setEditText,
        richTextSpans, setRichTextSpans,
        tableEditingCell, setTableEditingCell,
        get textInputRef() { return textInputRef; },
        get canvasRef() { return canvasRef; },
        getWorldCoordinates, canInteractWithElement, applyMasterProjection,
        redrawFn: draw
    };

    const canvasEventCtx: CanvasEventContext = {
        getWorldCoordinates, canInteractWithElement, applyMasterProjection
    };

    const commitText = () => {
        // Route to rich text commit when rich text editing is active
        if (richTextSpans().length > 0) {
            commitRichTextHandler(textEditCtx);
        } else {
            commitTextHandler(textEditCtx);
        }
    };
    const commitRichText = () => commitRichTextHandler(textEditCtx);

    const pHelpers: import("../utils/pointer-helpers").PointerHelpers = {
        getWorldCoordinates, canInteractWithElement, checkBinding,
        refreshLinePoints, refreshBoundLine, flushPenPoints,
        applyMasterProjection, normalizePencil, commitText,
        draw, setCursor, setTableCellSelection
    };
    const pSignals: import("../utils/pointer-helpers").PointerSignals = {
        editingId, setEditingId, setEditText, setRichTextSpans,
        selectionBox, setSelectionBox,
        lassoPoints, setLassoPoints,
        suggestedBinding, setSuggestedBinding,
        snappingGuides, setSnappingGuides,
        spacingGuides, setSpacingGuides,
        setPointSnap,
        reparentDropTarget, setReparentDropTarget,
        poolLaneDropTarget, setPoolLaneDropTarget,
        tableColumnDrop, setTableColumnDrop,
        get textInputRef() { return textInputRef; }
    };

    // True while a TouchEvent is driving a pen-tool stroke. iPad Safari's
    // PointerEvent delivery for Apple Pencil is unreliable on rapid lift +
    // recontact (alternate strokes get dropped); TouchEvents are reliable.
    // For pen-drawing tools we bind both event families and let TouchEvents
    // win when both fire — this flag lets pointer handlers skip cleanly.
    let touchDrivingPenStroke = false;
    let activeTouchIdentifier = -1; // identifier of the Touch we're tracking

    /**
     * Pointer ids currently held down on the canvas — the ground truth for "is a gesture
     * in flight", used by the __canvasPointerBusy probe the single-key shortcut chain in
     * app.tsx reads. Deliberately NOT derived from pState's isDrawing/isDragging/isSelecting:
     * those are owned by the tool handlers, and a gesture that ends on one of the early
     * returns in handlePointerUp leaves one set with no owner to clear it, which would make
     * the probe answer "busy" for the rest of the session. A pointer id, by contrast, is
     * added and removed by the browser's own events, including the window-level listeners
     * below that catch a release the canvas never sees (pointer capture lost, the button
     * let go outside the window, a drag that ends over devtools).
     */
    const activePointerIds = new Set<number>();
    /** Fingers on the canvas: only the first drives a tool. */
    const fingersDown = new Set([] as number[]);

    /** "Only Pencil draws": with a drawing tool, one finger moves the canvas instead. */
    const FINGER_TOOLS = ['selection', 'lasso', 'pan', 'laser', 'text', 'richtext'];
    const fingerPans = () => !!store.globalSettings.pencilOnly && store.appMode === 'design'
        && !FINGER_TOOLS.includes(store.selectedTool) && !store.eyedropper.active && !store.cropModeElementId
        && !(store.animPegEdit && store.docType === 'animation');
    let fingerPan: { id: number; x: number; y: number } | null = null;
    const isPenDrawingTool = (): boolean => {
        const t = store.selectedTool;
        return t === 'fineliner' || t === 'inkbrush' || t === 'marker' || t === 'ink';
    };

    // When palm + pen are both on the screen, `e.touches` has length 2. We need
    // to pick the stylus touch specifically — Apple Pencil reports
    // `touchType: 'stylus'`, finger reports `'direct'`. If `touchType` isn't
    // set (older devices/contexts), fall back to the first changedTouch.
    const pickStylusTouch = (e: TouchEvent): Touch | null => {
        for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            if ((t as any).touchType === 'stylus') return t;
        }
        return e.changedTouches[0] ?? null;
    };

    const findTouchById = (e: TouchEvent, id: number): Touch | null => {
        for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === id) return e.changedTouches[i];
        }
        return null;
    };

    // Force-finalize the current touch-driven stroke. Always safe to call.
    const finalizeTouchStroke = () => {
        cancelShapeHold();
        if (!touchDrivingPenStroke && !pState.isDrawing) return;
        try {
            flushPenPoints();
            drawOnUp(pState, pHelpers, pSignals);
        } catch { /* noop */ }
        touchDrivingPenStroke = false;
        activeTouchIdentifier = -1;
        // drawOnUp already clears these, but be defensive — a stuck flag is
        // exactly what blocks the next stroke from starting.
        pState.isDrawing = false;
        pState.currentId = null;
    };

    // ─── Smart shape (hold-to-correct) ──────────────────────────────────
    // While drawing with a pen tool, dwelling (holding the tip nearly still)
    // for HOLD_MS snaps the freehand stroke to a clean primitive — like
    // happypaint's quick-shape. The recognizer is JS-only and runs once per
    // dwell, not on the per-point path.
    const SHAPE_HOLD_MS = 600;
    const SHAPE_MOVE_EPS = 4; // CSS px dead-zone for pen jitter while holding
    let shapeHoldTimer: ReturnType<typeof setTimeout> | null = null;
    let shapeHoldId: string | null = null;
    let shapeLastClient: { x: number; y: number } | null = null;
    // After a successful snap the pen is usually still in contact; this blocks
    // the heal-on-move paths from immediately opening a fresh stroke until the
    // pen actually lifts (touchend / pointerup).
    let smartShapeSuppress = false;

    const smartShapeEnabled = () =>
        store.globalSettings.smartShape !== false &&
        (store.selectedTool === 'fineliner' || store.selectedTool === 'inkbrush' || store.selectedTool === 'marker');

    const cancelShapeHold = () => {
        if (shapeHoldTimer !== null) { clearTimeout(shapeHoldTimer); shapeHoldTimer = null; }
        shapeHoldId = null;
        shapeLastClient = null;
    };

    // Reset all stroke state without re-running pen normalization (used after a
    // smart-shape conversion, which has already set the element's geometry).
    const resetActiveStroke = () => {
        touchDrivingPenStroke = false;
        activeTouchIdentifier = -1;
        pState.isDrawing = false;
        pState.currentId = null;
        pState.penPointsBuffer = [];
        pState.penPressureBuffer = [];
        pState.penUpdatePending = false;
        pState.stabilizer = null;
    };

    const fireShapeHold = () => {
        shapeHoldTimer = null;
        const id = shapeHoldId;
        cancelShapeHold();
        if (!id || pState.currentId !== id || !pState.isDrawing) return;
        if (!smartShapeEnabled()) return;
        flushPenPoints();
        const el = store.elements.find(e => e.id === id);
        if (!el || !el.points || el.points.length < 6) return;
        const pts = normalizePoints(el.points);
        const shape = recognizeStrokeShape(pts);
        if (!shape) return; // ambiguous — keep the freehand ink

        const clearStroke = {
            points: undefined, pointsEncoding: undefined,
            pressures: undefined, smoothing: undefined,
        } as Partial<DrawingElement>;

        if (shape.kind === 'line') {
            const minX = Math.min(shape.a.x, shape.b.x);
            const minY = Math.min(shape.a.y, shape.b.y);
            const maxX = Math.max(shape.a.x, shape.b.x);
            const maxY = Math.max(shape.a.y, shape.b.y);
            updateElement(id, {
                type: 'line', curveType: 'straight',
                x: el.x + minX, y: el.y + minY,
                width: maxX - minX, height: maxY - minY,
                points: [{ x: shape.a.x - minX, y: shape.a.y - minY }, { x: shape.b.x - minX, y: shape.b.y - minY }],
                pointsEncoding: undefined, pressures: undefined, smoothing: undefined,
            });
        } else {
            const typeMap = { rect: 'rectangle', ellipse: 'circle', triangle: 'triangle', diamond: 'diamond' } as const;
            updateElement(id, {
                type: typeMap[shape.kind],
                x: el.x + shape.minX, y: el.y + shape.minY,
                width: shape.maxX - shape.minX, height: shape.maxY - shape.minY,
                strokeStyle: 'solid',
                ...clearStroke,
            });
        }

        // End the stroke and leave NOTHING selected. The pen tool stays active
        // (hold-to-correct is used mid-flow while sketching, and switching to
        // Select would cost a tool round-trip before every following stroke), so
        // a leftover selection is pure visual noise: its handles hover over the
        // drawing you are still working on, and with a pen tool active they
        // aren't even interactive. Press V to select the shape if you want it.
        // Suppress unconditionally, not just for touch: the pen tool used to be
        // swapped for Select here, which is what stopped the still-in-contact
        // stylus from re-opening a stroke via the heal-on-move path. With the
        // tool kept, this flag is the only thing holding that trailing contact
        // back until the pen actually lifts. Cleared on the next pointerdown.
        smartShapeSuppress = true;
        resetActiveStroke();
        setStore('selection', []);
        draw();
    };

    const armShapeHold = (id: string | null) => {
        cancelShapeHold();
        if (!id || !smartShapeEnabled()) return;
        shapeHoldId = id;
        shapeLastClient = null;
        shapeHoldTimer = setTimeout(fireShapeHold, SHAPE_HOLD_MS);
    };

    const noteShapeMove = (clientX: number, clientY: number) => {
        if (shapeHoldId === null) return;
        if (shapeLastClient === null) { shapeLastClient = { x: clientX, y: clientY }; return; }
        if (Math.hypot(clientX - shapeLastClient.x, clientY - shapeLastClient.y) < SHAPE_MOVE_EPS) return;
        // Moved beyond jitter — restart the dwell timer from here.
        shapeLastClient = { x: clientX, y: clientY };
        if (shapeHoldTimer !== null) clearTimeout(shapeHoldTimer);
        shapeHoldTimer = setTimeout(fireShapeHold, SHAPE_HOLD_MS);
    };

    const smartShape = { arm: armShapeHold, note: noteShapeMove, cancel: cancelShapeHold };

    // Begin a touch-driven pen stroke for the given stylus Touch. Returns true
    // if a stroke actually started (false if the active layer is hidden/locked).
    // Shared by handleTouchStart and the heal-on-move path so both set up the
    // stroke identically.
    const beginTouchPenStroke = (t: Touch): boolean => {
        activeTouchIdentifier = t.identifier;
        touchDrivingPenStroke = true;
        pState.penUpdatePending = false;
        pState.penPointsBuffer = [];
        pState.penPressureBuffer = [];
        const { x, y } = getWorldCoordinates(t.clientX, t.clientY);
        // Layer-visibility / lock checks mirror handlePointerDown's guards.
        const activeLayer = store.layers.find(l => l.id === store.activeLayerId);
        if (!activeLayer?.visible || activeLayer?.locked) {
            touchDrivingPenStroke = false;
            activeTouchIdentifier = -1;
            return false;
        }
        drawOnDown(x, y, pState, pHelpers);
        smartShape.arm(pState.currentId);
        draw();
        return true;
    };

    const handleTouchStart = (e: TouchEvent) => {
        if (store.appMode === 'embed') return;
        // 2-finger gesture owns the canvas; pen stroke must not start.
        if (gestureActive || gestureCooldown) return;
        if (pickFingerTouches(e).length >= 2) return;
        if (!isPenDrawingTool()) return;
        // Palm rejection: a finger/palm landing while the Apple Pencil is mid
        // stroke arrives as a touchstart with no 'stylus' touch. Ignore it
        // rather than finalizing — otherwise resting your hand cuts the stroke
        // short. (iPadOS also rejects palm at the system level when a Pencil is
        // paired; this is the in-app safety net for unpaired / edge cases.)
        const hasStylus = Array.from(e.changedTouches).some(
            t => (t as { touchType?: string }).touchType === 'stylus'
        );
        if (touchDrivingPenStroke && !hasStylus) { e.preventDefault(); return; }
        if (!hasStylus && fingerPans()) return;
        // Self-heal: if a previous stroke is somehow still in flight (touchend
        // was missed, fired out of order, or its changedTouches didn't carry
        // our tracked identifier on iPad), finalize it before starting the
        // new one. Without this, a stuck `pState.isDrawing=true` blocks every
        // subsequent stroke — exactly the alternate-empty-stroke pattern the
        // user kept seeing.
        if (touchDrivingPenStroke || pState.isDrawing) {
            finalizeTouchStroke();
        }
        const t = pickStylusTouch(e);
        if (!t) return;
        smartShapeSuppress = false; // fresh deliberate stroke
        e.preventDefault();
        beginTouchPenStroke(t);
    };

    const handleTouchMove = (e: TouchEvent) => {
        if (gestureActive) return;
        if (!touchDrivingPenStroke) {
            // A smart-shape snap just ended this stroke while the pen is still
            // on the glass — swallow moves until the pen lifts so we don't
            // immediately heal a brand-new stroke out of the trailing contact.
            if (smartShapeSuppress) { e.preventDefault(); return; }
            // Heal a DROPPED touchstart: iPadOS Safari drops touchstart (and
            // pointerdown) on fast Apple Pencil taps, so the first event we see
            // for a stroke can be a move. Without this, that whole stroke is
            // lost — the "alternate strokes go missing" pattern. Begin the
            // stroke here from the stylus's current position instead.
            //
            // Guards mirror handleTouchStart so we never start a phantom
            // stroke: no active/cooling gesture, a pen-drawing tool, not a
            // 2-finger contact, and a REAL stylus touch (touchType 'stylus') —
            // the fallback-to-finger of pickStylusTouch is intentionally
            // excluded here so a resting finger jiggling after a legit touchend
            // can't re-open a stroke.
            if (gestureCooldown) return;
            if (!isPenDrawingTool()) return;
            if (pickFingerTouches(e).length >= 2) return;
            const st = pickStylusTouch(e);
            if (!st || (st as { touchType?: string }).touchType !== 'stylus') return;
            if (pState.isDrawing) finalizeTouchStroke();
            e.preventDefault();
            beginTouchPenStroke(st);
            return; // stroke started at this point; subsequent moves extend it
        }
        // Only react to the move of OUR tracked touch — palm shifting fires
        // touchmove events too, and we don't want them adding points.
        const t = findTouchById(e, activeTouchIdentifier);
        if (!t) return;
        e.preventDefault();
        const { x: ex, y: ey } = getWorldCoordinates(t.clientX, t.clientY);
        // Apple Pencil reports tip force in touch.force (0–1). Capture it when
        // pressure mode is on so inkbrush width can follow it. Finger touches
        // report 0 → neutral 0.5 (constant width). Route through the stabilizer
        // so the pulled-string lazy-brush applies on the iPad touch path too.
        let pressure: number | null = null;
        if (store.globalSettings.penPressure !== false) {
            const f = (t as Touch & { force?: number }).force;
            pressure = f && f > 0 ? f : 0.5;
        }
        pushStabilizedSample(pState, ex - pState.startX, ey - pState.startY, pressure);
        smartShape.note(t.clientX, t.clientY);
        // Sync flush + sync draw — match the reference demo's latency profile.
        // With v0.27.12's O(1) reactive cascade this fits inside a frame at
        // typical doc sizes; the compositor picks up the canvas at next vsync.
        flushPenPoints();
        draw();
    };

    const handleTouchEnd = (e: TouchEvent) => {
        if (gestureActive) return;
        // Pen lifted — clear the post-snap suppression regardless of stroke state.
        smartShapeSuppress = false;
        if (!touchDrivingPenStroke) { cancelShapeHold(); return; }
        // Always finalize on touchend when we're driving a stroke. The
        // previous "find tracked touch in changedTouches" gate was dropping
        // legitimate ends on iPad when the changedTouches list didn't carry
        // our identifier, leaving the stroke stuck and blocking the next one.
        // System-level palm rejection means non-pen touches don't reach us
        // when an Apple Pencil is paired, so this is safe.
        e.preventDefault();
        finalizeTouchStroke();
        draw();
    };

    // ─── Two-finger pan + pinch-zoom (iPad / touch) ──────────────────────
    // When two fingers land on the canvas, we take over for the duration of
    // the gesture: pan by the centroid delta, zoom by the pinch distance
    // ratio (centered on the centroid). Coexists with single-finger pen
    // drawing by hard-cancelling any in-flight stroke or pointer drag the
    // moment a 2nd finger touches down.
    let gestureActive = false;
    let gestureLastDist = 0;
    let gestureLastCx = 0;
    let gestureLastCy = 0;
    let gestureLastAngle = 0;       // finger-vector angle (rad) at the last frame
    let gRotActive = false;         // canvas rotation broke past the deadzone
    let gRotAccum = 0;              // cumulative raw finger rotation (for deadzone)
    // After a gesture ends with fingers still down, block any
    // single-finger interaction (pen stroke, pointer drag) until ALL
    // fingers lift. Otherwise the leftover finger immediately starts a
    // stray stroke at gesture-release.
    let gestureCooldown = false;
    // When the cooldown was last (re)armed. The cooldown normally clears when all
    // fingers lift, but a dropped/out-of-order `touchend` (common on iPadOS Safari)
    // could otherwise strand it `true` forever, killing single-finger select/marquee.
    // A stale cooldown older than this window self-heals on the next touch.
    let gestureCooldownAt = 0;
    const GESTURE_COOLDOWN_MAX_MS = 1500;
    // True when a touch pointer should be ignored because a 2-finger gesture owns
    // (or just owned) the canvas. Self-heals a stranded cooldown so marquee/select
    // can't get permanently stuck.
    const isTouchBlockedByGesture = (pointerType: string): boolean => {
        if (pointerType !== 'touch') return false;
        if (gestureActive) return true;
        if (gestureCooldown) {
            if (Date.now() - gestureCooldownAt > GESTURE_COOLDOWN_MAX_MS) { gestureCooldown = false; return false; }
            return true;
        }
        return false;
    };

    // ─── Long-press → context menu (touch/pen) ───────────────────────────
    // iPad/Android don't reliably fire a `contextmenu` event on a touch/pen
    // long-press (and we suppress it anyway to avoid the OS callout), so we
    // detect the hold ourselves: press-and-hold still for LONG_PRESS_MS on the
    // selection/lasso tool opens the same canvas context menu a mouse
    // right-click would. Gives keyboard-less tablets a Delete/Duplicate/Copy
    // menu. Cancelled the moment the finger travels past LONG_PRESS_SLOP.
    const LONG_PRESS_MS = 500;
    const LONG_PRESS_SLOP = 10; // client px
    let longPressTimer: number | null = null;
    let longPressOrigin: { x: number; y: number } | null = null;
    const cancelLongPress = () => {
        if (longPressTimer !== null) { clearTimeout(longPressTimer); longPressTimer = null; }
        longPressOrigin = null;
    };

    // ─── Procreate-style multi-finger gesture vocabulary ─────────────────
    // Layered on top of the 2-finger pan/zoom above. We DON'T commit to
    // panning until a finger crosses TAP_SLOP, so a quick multi-finger tap
    // (which moves <slop) is recognised as a discrete command instead of
    // nudging the canvas. Mapping (matches HappyPaint / Procreate):
    //   two-finger tap          → undo  (hold still → repeat undo)
    //   three-finger tap        → redo
    //   four-finger tap         → toggle zen mode (hide chrome)
    //   three-finger swipe ↓    → copy selection
    //   three-finger scrub ↔    → delete selection (Procreate "scrub to erase")
    //   quick pinch-in flick    → zoom to fit
    // Plus a stylus modifier: a finger landing during a pen-driven resize acts
    // like Shift (proportional) — pState.secondaryContact.
    const TAP_MAX_MS = 350;
    const TAP_SLOP = 14;            // px of finger travel that disqualifies a tap
    const SWIPE_DOWN_DIST = 60;     // px downward for a 3-finger swipe
    const SCRUB_STEP = 24;          // px of horizontal centroid travel per scrub sample
    const SCRUB_FLIPS = 2;          // direction reversals to count as a "scrub" (erase)
    const QUICK_PINCH_MS = 320;     // a pinch-in faster than this …
    const QUICK_PINCH_SCALE = 0.6;  // … and below this cumulative scale = fit
    const ROT_DEADZONE_RAD = (5 * Math.PI) / 180; // twist past 5° to start rotating
    const ROT_END_SNAP_RAD = (3 * Math.PI) / 180; // settle to upright within ±3°
    const UNDO_REPEAT_DELAY_MS = 600;
    const UNDO_REPEAT_MS = 150;

    let gStartT = 0;                // gesture start time (ms, event timeStamp)
    let gMaxFingers = 0;            // most simultaneous fingers seen this gesture
    let gFingerCount = 0;           // fingers as of the last move
    let gMoved = false;             // travelled past TAP_SLOP → not a tap
    let gCommitted = false;         // committed to pan/zoom transform
    let gSwipeFired = false;        // 3-finger swipe already triggered
    // 3-finger horizontal scrub (Procreate "scrub to erase") → delete selection.
    let gScrubInit = false;         // first horizontal sample captured?
    let gScrubLastCx = 0;           // last horizontal centroid we sampled
    let gScrubDir = 0;              // -1 left / +1 right / 0 none
    let gScrubFlips = 0;            // direction reversals so far
    let gScrubFired = false;        // scrub-delete already triggered this gesture
    let gCumScale = 1;              // cumulative pinch scale while committed
    const gStarts = new Map<number, { x: number; y: number }>(); // touch id → start
    let gUndoRepeatTimer: number | null = null;
    let gUndoRepeatInterval: number | null = null;

    const clearUndoRepeat = () => {
        if (gUndoRepeatTimer !== null) { clearTimeout(gUndoRepeatTimer); gUndoRepeatTimer = null; }
        if (gUndoRepeatInterval !== null) { clearInterval(gUndoRepeatInterval); gUndoRepeatInterval = null; }
    };

    const fitView = () => { isPagedDocType(store.docType) ? zoomToFitSlide() : zoomToFit(); };

    // Two fingers held stationary keep undoing (Procreate). Armed on a 2-finger
    // start; fires only if the gesture stays a still, uncommitted 2-finger hold.
    const armUndoRepeat = () => {
        clearUndoRepeat();
        gUndoRepeatTimer = window.setTimeout(() => {
            gUndoRepeatTimer = null;
            if (!gestureActive || gMoved || gCommitted || gMaxFingers !== 2) return;
            gMoved = true; // the release must not fire another tap-undo
            undo();
            gUndoRepeatInterval = window.setInterval(() => {
                if (!gestureActive || gMaxFingers !== 2) { clearUndoRepeat(); return; }
                undo();
            }, UNDO_REPEAT_MS);
        }, UNDO_REPEAT_DELAY_MS);
    };

    /** What the document was when the first finger landed, in case that finger turns out to be
     *  part of a pinch or a tap with several fingers. */
    let touchMark: { at: number; rollBack: () => boolean; selection: string[]; anchors: number } | null = null;
    const markFirstTouch = () => {
        touchMark = {
            at: performance.now(), rollBack: markHistory(), selection: [...store.selection],
            anchors: pState.isPenBuilding ? pState.penAnchors.length : pState.isPolylineBuilding ? pState.polylinePoints.length : 0,
        };
    };
    /** A drag this old was meant: a second finger ends it where it is instead of taking it back. */
    const DRAG_MEANT_MS = 500;

    // Hard-cancel the interaction the first finger started, as if it had never touched: the
    // stroke, shape or move it began, the selection it changed, and its undo step (which would
    // otherwise be what a two-finger tap undoes, and which has cleared Redo). Returns true when
    // it ended a deliberate drag instead, which stays where it is.
    const cancelInflightForGesture = (): boolean => {
        const mark = touchMark;
        let kept = pState.isDragging;
        touchMark = null;
        cancelShapeHold();
        const drawing = touchDrivingPenStroke || (pState.isDrawing && !pState.isDragging);
        touchDrivingPenStroke = false;
        activeTouchIdentifier = -1;
        pState.penPointsBuffer = [];
        pState.penPressureBuffer = [];
        if (mark && (drawing || performance.now() - mark.at < DRAG_MEANT_MS)) {
            // The anchor this finger placed on the path being built.
            if (pState.isPenBuilding && pState.penAnchors.length > mark.anchors) penPathUndo(pState);
            if (pState.isPolylineBuilding && pState.polylinePoints.length > mark.anchors) polylineUndo(pState);
            kept = false;
            mark.rollBack();
            const ids = new Set(store.elements.map(el => el.id));
            setStore('selection', mark.selection.filter(id => ids.has(id)));
        }

        pState.isDrawing = false;
        pState.isDragging = false;
        pState.isSelecting = false;
        if (!pState.isPenBuilding && !pState.isPolylineBuilding) pState.currentId = null; // a pinch mid-path keeps the path
        pState.draggingHandle = null;
        pState.penTapAnchor = null; // a gesture took over — don't fire tap-to-toggle on lift
        pState.draggingFromConnector = null;
        pState.hoveredConnector = null;
        pState.initialPositions.clear();
        pState.stabilizer = null;
        return kept;
    };

    const beginGesture = (e: TouchEvent) => {
        const m = twoFingerMetrics(e);
        if (!m) return;
        cancelLongPress(); // a second finger landed — not a long-press
        fingerPan = null;
        const endedDrag = cancelInflightForGesture();
        gestureLastDist = m.dist;
        gestureLastCx = m.cx;
        gestureLastCy = m.cy;
        gestureLastAngle = m.angle;
        gRotActive = false;
        gRotAccum = 0;
        gestureActive = true;
        // Reset multi-finger recognition state for this gesture.
        const fingers = allFingerTouches(e);
        gStartT = e.timeStamp;
        gMaxFingers = fingers.length;
        gFingerCount = fingers.length;
        gMoved = endedDrag; // lifting off after a drag is not a tap, which would undo it
        gCommitted = false;
        gSwipeFired = false;
        gScrubInit = false;
        gScrubLastCx = 0;
        gScrubDir = 0;
        gScrubFlips = 0;
        gScrubFired = false;
        gCumScale = 1;
        gStarts.clear();
        for (const t of fingers) gStarts.set(t.identifier, { x: t.clientX, y: t.clientY });
        if (fingers.length === 2) armUndoRepeat();
    };

    const updateGesture = (e: TouchEvent) => {
        if (!canvasRef) return;
        const m = twoFingerMetrics(e);
        if (!m) return;
        const rect = canvasRef.getBoundingClientRect();
        const vp = viewportTransform();
        const cx = vp.centerX;
        const cy = vp.centerY;

        // Pinch: scale ratio per-frame. Guard against zero/near-zero start dist.
        const ratio = gestureLastDist > 1 ? m.dist / gestureLastDist : 1;
        gCumScale *= ratio;
        const newScale = Math.min(Math.max(vp.scale * ratio, 0.1), 10);

        // Twist → canvas rotation. Accumulate the raw finger-vector rotation and
        // only engage past a deadzone, so a pure pinch/pan doesn't drift. Once
        // engaged, apply 1:1 from the break point (no sudden jump).
        gRotAccum += normalizeRotation(m.angle - gestureLastAngle);
        let newRot = vp.rotation || 0;
        if (!gRotActive && Math.abs(gRotAccum) > ROT_DEADZONE_RAD) {
            gRotActive = true;
            newRot += gRotAccum - Math.sign(gRotAccum) * ROT_DEADZONE_RAD;
        } else if (gRotActive) {
            newRot += normalizeRotation(m.angle - gestureLastAngle);
        }
        newRot = normalizeRotation(newRot);

        // Keep the world point under the previous centroid pinned under the
        // current centroid, across the new scale AND rotation. Solve pan from
        // the inverse render transform: screen = Rot(θ,C)·(world·scale + pan),
        // so pan = Rot(θ,C)⁻¹(centroidNow) − world·scale.
        const prevX = gestureLastCx - rect.left;
        const prevY = gestureLastCy - rect.top;
        const { x: worldX, y: worldY } = screenToWorld(prevX, prevY, vp);
        const curX = (m.cx - rect.left) - cx;
        const curY = (m.cy - rect.top) - cy;
        const cos = Math.cos(-newRot);
        const sin = Math.sin(-newRot);
        const unrotX = cx + (curX * cos - curY * sin);
        const unrotY = cy + (curX * sin + curY * cos);
        const newPanX = unrotX - worldX * newScale;
        const newPanY = unrotY - worldY * newScale;

        setViewState({ scale: newScale, panX: newPanX, panY: newPanY, rotation: newRot });

        gestureLastDist = m.dist;
        gestureLastCx = m.cx;
        gestureLastCy = m.cy;
        gestureLastAngle = m.angle;
    };

    const endGesture = () => {
        gestureActive = false;
        gFingerCount = 0;
        clearUndoRepeat();
    };

    // Fire a discrete multi-finger tap command (no canvas movement).
    const fireTap = (fingers: number) => {
        if (fingers === 2) { if (!tryPointUndo()) undo(); showToast('Undo', 'info', 900); }
        else if (fingers === 3) { redo(); showToast('Redo', 'info', 900); }
        else if (fingers >= 4) { toggleZenMode(); }
    };

    const handleTouchStartGesture = (e: TouchEvent) => {
        // Fires before the pen-drawing touchstart handler (registered
        // first). When 2+ FINGERS are on the canvas (stylus contacts
        // excluded), we own the gesture — even if finger 1's touchstart
        // already started a pen stroke a moment ago. cancelInflightForGesture
        // (via beginGesture) discards the stray stroke.
        if (store.appMode === 'embed') return;
        const fingers = allFingerTouches(e);
        // Procreate "second finger" constrain: a single finger landing while a
        // stylus owns a selection drag/resize acts like Shift (proportional
        // resize). The pen keeps the stroke; the finger only flips the modifier.
        if (fingers.length === 1 && !gestureActive && pState.lastPointerType === 'pen'
            && (pState.isDragging || pState.isSelecting || pState.isPenBuilding) && !pState.secondaryContact) {
            pState.secondaryContact = true;
            e.preventDefault();
            scheduleDraw();
            return;
        }
        if (fingers.length >= 2) {
            e.preventDefault();
            if (!gestureActive) {
                beginGesture(e);
            } else {
                // Another finger joined an active gesture (e.g. 2→3 for redo).
                // Track the higher count and the new finger's start position; a
                // 3rd/4th finger also cancels the held-undo repeat.
                if (fingers.length > gMaxFingers) gMaxFingers = fingers.length;
                if (gMaxFingers !== 2) clearUndoRepeat();
                for (const t of fingers) {
                    if (!gStarts.has(t.identifier)) gStarts.set(t.identifier, { x: t.clientX, y: t.clientY });
                }
            }
        }
    };

    const handleTouchMoveGesture = (e: TouchEvent) => {
        if (!gestureActive) return;
        const fingers = allFingerTouches(e);
        const count = fingers.length;
        if (count < 2) return; // a single leftover finger: wait for it to lift
        e.preventDefault();

        // How far has any finger drifted from where it landed?
        let maxMove = 0;
        for (const t of fingers) {
            const s = gStarts.get(t.identifier);
            if (s) maxMove = Math.max(maxMove, Math.hypot(t.clientX - s.x, t.clientY - s.y));
        }
        if (maxMove > TAP_SLOP && !gMoved) { gMoved = true; clearUndoRepeat(); }

        // Three-finger swipe down → copy. Detected before we commit to panning.
        if (count >= 3 && !gSwipeFired && !gCommitted) {
            const allDown = fingers.every(t => {
                const s = gStarts.get(t.identifier);
                return !!s && (t.clientY - s.y) > SWIPE_DOWN_DIST && Math.abs(t.clientX - s.x) < SWIPE_DOWN_DIST;
            });
            if (allDown) {
                gSwipeFired = true;
                gMoved = true; // disqualify the tap
                clearUndoRepeat();
                void copyToClipboard();
                showToast('Copied', 'info', 900);
                return;
            }
        }

        // Three-finger horizontal scrub → delete the selection (Procreate's
        // "scrub to erase", retargeted to vector selections so it's undoable and
        // non-destructive when nothing is selected). Counts horizontal direction
        // reversals of the finger centroid; SCRUB_FLIPS reversals fire it once.
        if (count >= 3 && !gScrubFired && !gSwipeFired && !gCommitted) {
            const cxNow = fingers.reduce((s, t) => s + t.clientX, 0) / fingers.length;
            if (!gScrubInit) { gScrubInit = true; gScrubLastCx = cxNow; }
            else {
                const ddx = cxNow - gScrubLastCx;
                if (Math.abs(ddx) >= SCRUB_STEP) {
                    const dir = ddx > 0 ? 1 : -1;
                    if (gScrubDir !== 0 && dir !== gScrubDir) gScrubFlips++;
                    gScrubDir = dir;
                    gScrubLastCx = cxNow;
                    if (gScrubFlips >= SCRUB_FLIPS) {
                        gScrubFired = true;
                        gMoved = true; // disqualify the tap
                        clearUndoRepeat();
                        if (store.selection.length > 0) {
                            const n = store.selection.length;
                            deleteElements(store.selection);
                            showToast(`Deleted ${n} item${n > 1 ? 's' : ''}`, 'info', 900);
                        }
                        return;
                    }
                }
            }
        }

        // Pan/zoom only with exactly two fingers — 3+ fingers are reserved for
        // discrete commands (Procreate: 2 = navigate, 3+ = actions).
        if (count !== 2) { gFingerCount = count; return; }

        // Re-baseline when transitioning back to two fingers so the pan doesn't
        // jump by the centroid shift that happened while a 3rd finger was down.
        if (gFingerCount !== 2) {
            const m = twoFingerMetrics(e);
            if (m) { gestureLastDist = m.dist; gestureLastCx = m.cx; gestureLastCy = m.cy; gestureLastAngle = m.angle; }
            gFingerCount = 2;
            return;
        }
        gFingerCount = 2;

        if (!gCommitted) {
            if (maxMove <= TAP_SLOP) return; // still could be a tap — don't move
            // Commit to navigation; re-baseline to avoid a jump on first frame.
            gCommitted = true;
            const m = twoFingerMetrics(e);
            if (m) { gestureLastDist = m.dist; gestureLastCx = m.cx; gestureLastCy = m.cy; gestureLastAngle = m.angle; }
            return;
        }
        updateGesture(e);
    };

    const handleTouchEndGesture = (e: TouchEvent) => {
        if (!gestureActive) {
            if (contactCount(e) === 0) gestureCooldown = false;
            // The system took the touch away (a notification, an edge swipe): take back what the
            // finger started. A Pencil stroke is kept, since Safari also cancels those by mistake.
            if (e.type === 'touchcancel' && !Array.from(e.changedTouches).some(t => (t as { touchType?: string }).touchType === 'stylus')) {
                cancelLongPress();
                cancelInflightForGesture();
                scheduleDraw();
            }
            // The "second finger" constrain finger lifted (stylus may still be
            // down) — drop the modifier so resize stops constraining.
            if (pState.secondaryContact && allFingerTouches(e).length === 0) {
                pState.secondaryContact = false;
                scheduleDraw();
            }
            return;
        }
        // Drop the lifted touches from our start tracking.
        for (let i = 0; i < e.changedTouches.length; i++) {
            gStarts.delete(e.changedTouches[i].identifier);
        }

        if (contactCount(e) === 0) {
            // All contacts gone — finalize. A still, quick gesture is a tap;
            // otherwise a fast pinch-in becomes zoom-to-fit.
            e.preventDefault();
            const dur = e.timeStamp - gStartT;
            const cancelled = e.type === 'touchcancel';
            if (cancelled) {
                // System aborted the gesture — don't fire any command.
            } else if (!gMoved && !gSwipeFired && dur <= TAP_MAX_MS + 120) {
                fireTap(gMaxFingers);
            } else if (gCommitted && dur < QUICK_PINCH_MS && gCumScale < QUICK_PINCH_SCALE) {
                fitView();
                showToast('Fit to screen', 'info', 900);
            }
            // Settle a barely-twisted canvas back to upright so a near-zero
            // rotation doesn't linger after the fingers lift.
            if (gRotActive && Math.abs(store.viewState.rotation || 0) < ROT_END_SNAP_RAD) {
                resetRotation();
            }
            endGesture();
            gestureCooldown = false;
        } else {
            // Some contacts remain. Keep the gesture alive (so the final tap can
            // still be decided and a leftover finger can't start a stroke), but
            // block single-finger drawing until everything lifts.
            e.preventDefault();
            gestureCooldown = true;
            gestureCooldownAt = Date.now();
        }
    };

    const handlePointerDown = (e: PointerEvent) => {
        // Before every early return below: the matching release must always be able to
        // clear this, so the set is keyed on the raw event, not on whether a tool claimed it.
        activePointerIds.add(e.pointerId);
        if (store.appMode === 'embed') return;
        // Only the first finger drives a tool. The next one is a gesture, but its pointerdown
        // comes before the touchstart that says so, and it used to start a shape of its own.
        if (e.pointerType === 'touch') {
            // (Not isPrimary alone: a finger holding a touch-bar key may be the primary one.)
            if (e.isPrimary) fingersDown.clear();
            fingersDown.add(e.pointerId);
            if (fingersDown.size !== 1) return;
            if (fingerPans() && !gestureActive) {
                // A hand resting while the Pencil draws moves nothing.
                if (touchDrivingPenStroke || pState.activePenPointerId !== null || isPalmTouch(pState, e, Date.now())) return;
                fingerPan = { id: e.pointerId, x: e.clientX, y: e.clientY };
                try { (e.currentTarget as Element).setPointerCapture(e.pointerId); } catch { /* noop */ }
                return;
            }
            markFirstTouch();
        } else {
            fingerPan = null; // the stylus landed: the canvas holds still under it
        }
        // TouchEvent path is handling this stroke — skip pointer duplicate.
        if (touchDrivingPenStroke) return;
        // 2-finger gesture in progress (or cooling down with a finger still
        // resting on the canvas) — don't let synthetic touch-pointers drive
        // the tool. Only touch-derived pointers are blocked; mouse + pen
        // continue to work (e.g. user palms while pinching with stylus). A
        // stranded cooldown self-heals so single-finger select/marquee can't
        // get permanently stuck.
        if (isTouchBlockedByGesture(e.pointerType)) return;

        // Out of pegs armed: the drag moves that cel's onion GHOST — never the
        // drawing, never the selection. Consumes the gesture entirely.
        // Plain drag = slide, Alt = rotate, Shift = scale.
        if (store.animPegEdit && store.docType === 'animation' && store.animTimeline) {
            e.preventDefault();
            const { layerId, frame } = store.animPegEdit;
            const base = pegAt(store.animTimeline, layerId, frame) ?? IDENTITY_PEG;
            const mode = e.altKey ? 'rotate' : e.shiftKey ? 'scale' : 'move';
            const start = getWorldCoordinates(e.clientX, e.clientY);
            pushToHistory(); // one entry per gesture; the stream below skips history
            const move = (ev: PointerEvent) => {
                const p = getWorldCoordinates(ev.clientX, ev.clientY);
                const dx = p.x - start.x;
                const dy = p.y - start.y;
                const next =
                    mode === 'move' ? { ...base, x: base.x + dx, y: base.y + dy }
                        : mode === 'rotate' ? { ...base, angle: base.angle + dx * 0.005 }
                            : { ...base, scale: Math.max(0.1, Math.min(10, base.scale * (1 + dx * 0.004))) };
                setPeg(layerId, frame, next, false);
            };
            const up = () => {
                window.removeEventListener('pointermove', move);
                window.removeEventListener('pointerup', up);
            };
            window.addEventListener('pointermove', move);
            window.addEventListener('pointerup', up);
            return;
        }

        // Eyedropper armed: each click copies the clicked object's style to the armed targets
        // (or reports a colour), and it STAYS armed for the next sample — Esc, Enter or a
        // right-click ends it, as does clicking empty canvas in style mode. Consumes the click.
        if (store.eyedropper.active) {
            e.preventDefault();
            if (e.button === 2) { eyedropperEndedByRightClickAt = performance.now(); cancelEyedropper(); scheduleDraw(); return; }
            const hit = eyedropperHitAt(e.clientX, e.clientY);
            if (store.eyedropper.mode === 'color') {
                // Colour pick: read the value off the DOCUMENT, not the screen. The exact
                // authored colour of the shape under the pointer, so what you pick is bit-for-bit
                // what the shape is (see startColorEyedropper for why not the EyeDropper API).
                //
                // The rendered pixel is sampled up front and handed to elementPickColor, which
                // prefers it for GRADIENTS — those have no single authored colour, so the pixel
                // under the cursor is the honest answer (see the note there). It is also the
                // fallback for anything with no authored colour at all: an image, a pattern or
                // mesh fill, or bare canvas. Our canvas context is sRGB, so this is
                // colour-managed correctly, unlike sampling the composited screen.
                const rendered = samplePixelHex(e.clientX, e.clientY);
                const hex = (hit ? elementPickColor(hit, e.altKey, rendered) : null) ?? rendered;
                resolveColorEyedropper(hex, true);
                scheduleDraw();
                return;
            }
            if (hit) applyEyedropperFrom(hit.id, e.shiftKey, true); else cancelEyedropper();
            scheduleDraw();
            return;
        }

        // Palm rejection (iPad / Apple Pencil): only block touch while a pen is
        // CURRENTLY in contact. The previous "pen recent (700ms)" window was
        // dropping legitimate Apple Pencil pointerdowns between fast strokes —
        // iPad Safari sometimes ships the next stroke's down as a misclassified
        // touch event, and the 700ms window blocked it. Without the window,
        // every Pencil-down between strokes lands; only palm contact during an
        // ongoing pen stroke is filtered. iPadOS also does its own system-level
        // palm rejection when Apple Pencil is paired, so this is a safety net,
        // not the primary defense.
        // A fresh pointerdown of any kind starts a new stroke, so it clears the
        // post-snap suppression. Mouse included: a mouse-driven smart-shape snap
        // now sets the flag too, and nothing else would ever clear it.
        smartShapeSuppress = false;
        if (e.pointerType === 'pen') {
            pState.activePenPointerId = e.pointerId;
            pState.lastPenInputAt = Date.now();
        } else if (e.pointerType === 'touch') {
            if (isPalmTouch(pState, e, Date.now())) return;
        }
        pState.lastPointerType = (e.pointerType as 'mouse' | 'pen' | 'touch') || null;
        selectPressUndo = store.selectedTool === 'selection' || store.selectedTool === 'lasso' ? store.undoStackLength : null;
        rightDrag = e.button === 2 && e.pointerType === 'mouse' && store.selectedTool === 'selection' && !store.nodeToolActive
            ? { cx: e.clientX, cy: e.clientY, undoBefore: store.undoStackLength, start: null, menuWanted: false }
            : null;

        // Reset RAF flush flag in case a previous stroke's RAF didn't fire by
        // the time this stroke starts. Prevents the new stroke's pointermoves
        // from skipping their flush schedule.
        pState.penUpdatePending = false;
        pState.penPointsBuffer = [];

        if (presentationOnDown(e, pState, pHelpers)) return;
        // setPointerCapture can throw InvalidStateError on iPad when the
        // previous pointer hasn't been fully released. Don't let that abort
        // the rest of handlePointerDown — drawOnDown still needs to run.
        try { (e.currentTarget as Element).setPointerCapture(e.pointerId); } catch { /* noop */ }
        const { x, y } = getWorldCoordinates(e.clientX, e.clientY);

        // Crop mode interception
        if (store.cropModeElementId && store.cropRect) {
            const cropEl = store.elements.find(el => el.id === store.cropModeElementId);
            if (cropEl) {
                const handle = hitTestCropHandle(x, y, cropEl, store.cropRect, store.viewState.scale);
                if (handle) {
                    cropDragHandle = handle;
                    cropDragStartX = x;
                    cropDragStartY = y;
                    cropDragStartRect = { ...store.cropRect };
                    return;
                }
                // Clicked outside crop area — apply and exit.
                // exitCropMode(true) is the single apply path: it converts the
                // rect to source pixels AND shrinks the frame to match, so the
                // image keeps its shape. Doing the conversion inline here (as
                // this did) silently skipped the resize.
                exitCropMode(true);
                scheduleDraw();
                return;
            }
        }

        if (editingId()) {
            commitText();
            // Switch back to selection if text tool was active (blur handler won't fire in time)
            if (store.selectedTool === 'text') {
                setSelectedTool('selection');
            }
            return;
        }



        // Crop tool: click on image → enter crop mode
        if (store.selectedTool === 'crop') {
            const threshold = 10 / store.viewState.scale;
            const elementMap = new Map<string, DrawingElement>();
            for (const el of store.elements) elementMap.set(el.id, el);

            // Find top-most element under cursor
            let hitEl: DrawingElement | null = null;
            for (let i = store.elements.length - 1; i >= 0; i--) {
                const el = store.elements[i];
                if (hitTestElement(el, x, y, threshold, store.elements, elementMap)) {
                    hitEl = el;
                    break;
                }
            }

            if (hitEl && hitEl.type === 'image' && hitEl.dataURL) {
                enterCropMode(hitEl.id);
                scheduleDraw();
            } else if (hitEl) {
                showToast('Crop only works on image elements', 'info');
            }
            return;
        }

        if (store.selectedTool === 'selection' || store.selectedTool === 'lasso') {
            cancelLongPress();
            if (e.pointerType === 'touch' || e.pointerType === 'pen') {
                const cx = e.clientX, cy = e.clientY;
                longPressOrigin = { x: cx, y: cy };
                longPressTimer = window.setTimeout(() => {
                    longPressTimer = null;
                    if (gestureActive || gestureCooldown) return;
                    // A long-press on a selected path's anchor/outline opens the
                    // path-editing menu (convert/delete/insert) — the keyboard-free
                    // equivalent of Alt/Ctrl-click. pState.penTapAnchor is cleared so
                    // the lift doesn't also fire the tap-to-toggle.
                    const w = getWorldCoordinates(cx, cy);
                    const anchorMenu = buildAnchorMenu(w.x, w.y);
                    setAnchorMenuItems(anchorMenu);
                    if (anchorMenu) pState.penTapAnchor = null;
                    setContextMenuPos({ x: cx, y: cy });
                    setContextMenuOpen(true);
                }, LONG_PRESS_MS);
            }
            selectionOnDown(e, x, y, pState, pHelpers, pSignals);
            // Remember the selection's frames, so the drag can be repeated with Ctrl+R.
            if (!store.nodeToolActive && e.button === 0 && pState.isDragging) beginRepeatGesture(pState.draggingHandle);
            return;
        }

        // Pan and Laser change nothing in the document, so a hidden or locked ACTIVE layer
        // must not block them — they are dispatched above the guard below for that reason.
        // Pan especially: it is a view operation with no relationship to any layer, and
        // space-hold pan works by selecting the 'pan' tool, so gating it here made a locked
        // layer freeze the whole canvas in place (reported by Anshika, Sep 2026). No editor
        // — Illustrator, Affinity, Figma, Krita — gates the Hand tool on layer lock.
        if (store.selectedTool === 'pan') { panOnDown(pState, pHelpers); return; }
        if (store.selectedTool === 'laser') { laserOnDown(x, y, pState); return; }

        // ... existing creation logic for text/shapes ...
        // Check if active layer is visible and unlocked
        const activeLayer = store.layers.find(l => l.id === store.activeLayerId);
        if (!activeLayer?.visible) {
            showToast('Cannot draw on a hidden layer. Please show the layer first or select a visible layer.', 'error');
            return;
        }
        if (activeLayer?.locked) {
            showToast('Cannot draw on a locked layer. Please unlock the layer first or select an unlocked layer.', 'error');
            return;
        }

        if (store.selectedTool === 'text') { textOnDown(x, y, pState, pSignals); return; }
        if (store.selectedTool === 'richtext') { richTextOnDown(x, y, pState, pSignals); return; }
        if (store.selectedTool === 'ink') { inkOnDown(x, y, pState); return; }
        if (store.selectedTool === 'eraser') { eraserOnDown(x, y, pState, pHelpers); return; }
        if (store.selectedTool === 'polyline' || pState.isPolylineBuilding) { polylineOnDown(x, y, pState, pHelpers); return; }
        // Idle Pen over the selected path: add an anchor on a segment / delete the one under the
        // pointer. Resuming from an END anchor still wins, so it is checked first; any modifier
        // leaves the click to the Pen (Alt converts, Ctrl finishes/edits, Shift constrains).
        if (store.selectedTool === 'path' && !pState.isPenBuilding && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey
            && !findPenResumeTarget(x, y, 12 / store.viewState.scale)) {
            const edit = findPenEditTarget(x, y, store.viewState.scale);
            if (edit) { applyPenEditTarget(edit, x, y, store.viewState.scale); setStore('penEditHint', null); scheduleDraw(); return; }
        }
        if (store.selectedTool === 'path' || pState.isPenBuilding) { penPathDown(x, y, pState, pHelpers, e.shiftKey || pState.secondaryContact || store.penConstrain, e.altKey, e.ctrlKey || e.metaKey, e.altKey); scheduleDraw(); return; }

        // 3-point rectangle / ellipse: the press starts the base, or is the third click.
        if (threePointOnDown(x, y, pState, pHelpers, pSignals)) { scheduleDraw(); return; }
        drawOnDown(x, y, pState, pHelpers);
        smartShape.arm(pState.currentId); // no-op unless a pen tool + enabled
    };

    // ── Measure-to-neighbor (Alt-hover) helpers ──
    // Axis-aligned bbox of the current selection (v1 ignores rotation, consistent
    // with the transform HUD / dimension annotations).
    const selectionRect = (): Rect | null => {
        const els = store.elements.filter(el => store.selection.includes(el.id));
        if (!els.length) return null;
        const minX = Math.min(...els.map(el => el.x));
        const minY = Math.min(...els.map(el => el.y));
        const maxX = Math.max(...els.map(el => el.x + el.width));
        const maxY = Math.max(...els.map(el => el.y + el.height));
        return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
    };
    // The artboard/page rect enclosing a point, for edge-distance measuring.
    // Explicit artboards win; else the active slide for paged docs; else none.
    const artboardForRect = (r: Rect): Rect | null => {
        const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
        if (store.artboards && store.artboards.length) {
            const ab = store.artboards.find(a => cx >= a.x && cx <= a.x + a.width && cy >= a.y && cy <= a.y + a.height);
            return ab ? { x: ab.x, y: ab.y, width: ab.width, height: ab.height } : null;
        }
        if (isPagedDocType(store.docType)) {
            const slide = store.slides?.[store.activeSlideIndex];
            if (slide) {
                const sp = slide.spatialPosition || { x: 0, y: 0 };
                return { x: sp.x, y: sp.y, width: slide.dimensions.width, height: slide.dimensions.height };
            }
        }
        return null;
    };
    const updateMeasureHover = (x: number, y: number) => {
        const sel = selectionRect();
        if (!sel) { if (measureGuides().length) setMeasureGuides([]); return; }
        // Topmost visible, unlocked, non-selected element under the cursor.
        let target: Rect | null = null;
        for (let i = store.elements.length - 1; i >= 0; i--) {
            const el = store.elements[i];
            if (store.selection.includes(el.id) || el.locked) continue;
            if (hitTestElement(el, x, y, 0, store.elements)) {
                target = { x: el.x, y: el.y, width: el.width, height: el.height };
                break;
            }
        }
        setMeasureGuides(getMeasureSegments(sel, target, artboardForRect(sel)));
    };

    const handlePointerMove = (e: PointerEvent) => {
        // A right-button drag: note where the selection was before this move applies.
        if (rightDrag && !rightDrag.start && store.selection.length) {
            rightDrag.start = new Map(store.elements.filter(el => store.selection.includes(el.id)).map(el => [el.id, { x: el.x, y: el.y }]));
        }
        // Finger travelled — it's a drag/marquee, not a long-press. Stand down.
        if (longPressOrigin && (Math.abs(e.clientX - longPressOrigin.x) > LONG_PRESS_SLOP || Math.abs(e.clientY - longPressOrigin.y) > LONG_PRESS_SLOP)) {
            cancelLongPress();
        }
        if (touchDrivingPenStroke) return;
        if (isTouchBlockedByGesture(e.pointerType)) return;
        if (e.pointerType === 'touch' && fingerPans()) {
            if (fingerPan?.id !== e.pointerId) return;
            const dx = e.clientX - fingerPan.x, dy = e.clientY - fingerPan.y, a = -(store.viewState.rotation || 0);
            fingerPan.x = e.clientX; fingerPan.y = e.clientY;
            setViewState({
                panX: store.viewState.panX + dx * Math.cos(a) - dy * Math.sin(a),
                panY: store.viewState.panY + dx * Math.sin(a) + dy * Math.cos(a),
            });
            return;
        }
        // A pen move with no button down is the stylus HOVERING (Apple Pencil on a recent iPad
        // reports hover as pointermoves). If we still think a pen contact is open, its release
        // never reached the canvas (pointer capture can fail on iPad, and a lift over a panel
        // delivers pointerup there), so the selection kept following the hovering pencil.
        // Finish the gesture now instead.
        // (Zero pressure too, so a real contact can never be mistaken for hover; and the open id
        // is cleared first, since a hover may carry a different pointerId than the contact did.)
        if (e.pointerType === 'pen' && e.buttons === 0 && !(e.pressure > 0) && pState.activePenPointerId !== null) {
            pState.activePenPointerId = null;
            handlePointerUp(e);
            return;
        }
        // Palm rejection on move: only block palm-sized touch while a pen is
        // currently in contact. Misclassified pencil-tip touches pass through.
        if (e.pointerType === 'pen') {
            pState.lastPenInputAt = Date.now();
        } else if (e.pointerType === 'touch') {
            if (isPalmTouch(pState, e, Date.now())) return;
        }

        if (presentationOnMove(e, pState, pHelpers)) return;
        let { x, y } = getWorldCoordinates(e.clientX, e.clientY);
        setCursorPosition({ x: Math.round(x), y: Math.round(y) });
        // A 3-point shape follows the pointer with or without a button held.
        if (threePointOnMove(x, y, e.ctrlKey || e.metaKey)) { scheduleDraw(); return; }

        // Armed eyedropper: preview what a click here would pick — the exact colour in colour
        // mode (same rules as the click), the fill + stroke it would copy in style mode.
        if (store.eyedropper.active) {
            const hit = eyedropperHitAt(e.clientX, e.clientY);
            if (store.eyedropper.mode === 'color') {
                const rendered = samplePixelHex(e.clientX, e.clientY);
                const hex = (hit ? elementPickColor(hit, e.altKey, rendered) : null) ?? rendered;
                setEyedropperHover({ x: e.clientX, y: e.clientY, fill: hex, stroke: null });
            } else {
                setEyedropperHover({ x: e.clientX, y: e.clientY, fill: hit ? elementPickColor(hit, false) : null, stroke: hit ? elementPickColor(hit, true) : null });
            }
            return;
        }

        // Crop mode drag
        if (store.cropModeElementId && store.cropRect) {
            const cropEl = store.elements.find(el => el.id === store.cropModeElementId);
            if (cropEl) {
                if (cropDragHandle && cropDragStartRect) {
                    const dx = x - cropDragStartX;
                    const dy = y - cropDragStartY;
                    let newRect = applyCropDrag(cropDragHandle, cropDragStartRect, dx, dy, cropEl.width, cropEl.height);
                    if (store.cropAspect) {
                        newRect = constrainCropToAspect(newRect, cropDragHandle, store.cropAspect, cropEl.width, cropEl.height);
                    }
                    updateCropRect(newRect);
                    scheduleDraw();
                    return;
                }
                // Update cursor based on hovered handle
                const handle = hitTestCropHandle(x, y, cropEl, store.cropRect, store.viewState.scale);
                if (canvasRef) canvasRef.style.cursor = getCropHandleCursor(handle);
                return;
            }
        }

        if (store.selectedTool === 'pan') { panOnMove(e, pState, pHelpers); return; }

        // Measure-to-neighbor (Alt-hover): with something selected, hold Alt and
        // hover another object to see the pixel gaps to it + the artboard edges.
        // Idle hover only (no button held) so it never clashes with Alt+drag.
        if (store.selectedTool === 'selection' && e.buttons === 0 && e.altKey && store.selection.length > 0) {
            updateMeasureHover(x, y);
            return;
        } else if (measureGuides().length) {
            setMeasureGuides([]);
        }

        if ((store.selectedTool === 'selection' || store.selectedTool === 'lasso') && !pState.draggingFromConnector) {
            selectionOnMove(e, x, y, pState, pHelpers, pSignals, SNAPPING_THROTTLE_MS);
            return;
        }


        if (store.selectedTool === 'laser') {
            laserOnMove(e, pState, pHelpers, LASER_THROTTLE_MS, LASER_MAX_POINTS);
        }

        if (store.selectedTool === 'text' && pState.isDrawing) {
            textOnMove(x, y, pState);
            scheduleDraw();
            return;
        }

        if (store.selectedTool === 'richtext' && pState.isDrawing) {
            richTextOnMove(x, y, pState);
            scheduleDraw();
            return;
        }

        if (pState.isPolylineBuilding) {
            polylineOnMove(x, y, pState, pHelpers, pSignals);
            scheduleDraw();
            return;
        }

        // Pen idle: ring the end anchor of an open path the next click would CONTINUE,
        // so "click here to pick this path back up" is visible before committing to it.
        // Without the ring the difference between resuming and starting a fresh path is
        // a few invisible pixels.
        if (store.selectedTool === 'path' && !pState.isPenBuilding) {
            const t = findPenResumeTarget(x, y, 12 / store.viewState.scale);
            const had = !!store.penResumeHint;
            setPenResumeHint(t ? { x: t.x, y: t.y } : null);
            if (t || had) scheduleDraw();
            // Pen+ / Pen− cursor over the selected path (same precedence as the click).
            const edit = t ? null : findPenEditTarget(x, y, store.viewState.scale);
            const hint = edit ? edit.kind : null;
            if (hint !== store.penEditHint) setStore('penEditHint', hint);
            // Where the first click would land, when it would start a new path.
            if (t || edit || e.shiftKey) clearDrawSnapMarker(); else snapDrawPoint(x, y);
        } else if (store.penEditHint) {
            setStore('penEditHint', null);
        }

        // Line, shape and polyline tools: show where the press would land, before it happens.
        if (!pState.isDrawing && !pState.isPolylineBuilding
            && (POINT_SNAP_TOOLS.has(store.selectedTool) || store.selectedTool === 'polyline')) {
            if (e.shiftKey) clearDrawSnapMarker(); else snapDrawPoint(x, y);
        }

        if (pState.isPenBuilding) {
            // Clock-Method constrain: Shift, the Procreate second-finger contact, or
            // the on-screen toggle snaps the dragged handle to 45°/90°. Alt breaks the
            // handle pair so the anchor becomes a cusp mid-draw.
            // Space held mid-drag moves the anchor being placed (see penSpaceHeld below).
            penPathMove(x, y, pState, pHelpers, pSignals, e.shiftKey || pState.secondaryContact || store.penConstrain, e.altKey, e.altKey, penSpaceHeld && pState.penDragging);
            scheduleDraw();
            return;
        }

        // Heal a dropped pointerdown for genuine pointer-driven pens (Surface,
        // Wacom, Chromebook styli). iPad pen tools run on the TouchEvent path —
        // touchDrivingPenStroke short-circuits this handler at the top — so this
        // only fires for real pointer pens. !smartShapeSuppress stops a trailing
        // post-snap contact from re-opening a stroke.
        if (!pState.isDrawing && !smartShapeSuppress && e.pointerType === 'pen'
            && isPenDrawingTool() && ((e.buttons & 1) !== 0 || e.pressure > 0)) {
            const layer = store.layers.find(l => l.id === store.activeLayerId);
            if (layer?.visible && !layer?.locked) {
                drawOnDown(x, y, pState, pHelpers);
                smartShape.arm(pState.currentId);
            }
        }

        if (!pState.isDrawing || !pState.currentId) {
            if (pState.isDrawing && store.selectedTool === 'eraser') {
                eraserOnMove(x, y, pHelpers);
            }
            return;
        }

        if (store.selectedTool === 'fineliner' || store.selectedTool === 'marker' || store.selectedTool === 'inkbrush' || store.selectedTool === 'ink') {
            penOnMove(e, pState, pHelpers, PEN_UPDATE_THROTTLE_MS);
            smartShape.note(e.clientX, e.clientY);
        } else {
            drawOnMove(x, y, pState, pHelpers, pSignals, e.shiftKey, e.altKey);
        }

        // Live symmetry: keep the mirrored copies in step with the growing stroke, so
        // the whole mark is visible while drawing instead of appearing on release.
        // Hooked here rather than in the handlers because freehand and the geometric
        // tools take different move paths above.
        // Not for a connector dragged out of a shape's port: that is wiring, not a mark,
        // and a mandala's worth of mirrored arrows is never what anyone meant.
        if (!pState.draggingFromConnector) syncLiveSymmetry(pState.currentId);

        // Auto-Scroll Check
        handleAutoScroll(e, pState);

        if (pState.isDrawing || pState.isDragging) {
            scheduleDraw();
        }
    };

    const handlePointerUp = (e: PointerEvent) => {
        // First, ahead of every early return below — this must be released even on the
        // paths that decline to finalise the gesture, or the shortcut chain stays gated.
        activePointerIds.delete(e.pointerId); fingersDown.delete(e.pointerId);
        cancelLongPress();
        pState.secondaryContact = false; // stylus drag ended — drop the constrain modifier
        if (touchDrivingPenStroke) return;
        if (fingerPan?.id === e.pointerId) { fingerPan = null; return; }
        // Gesture path consumed this — but DO let the touch pointerup
        // through if we're still mid-gesture's cooldown, so the OS-level
        // pointer capture is released cleanly.
        if (gestureActive && e.pointerType === 'touch') {
            try { (e.currentTarget as Element).releasePointerCapture(e.pointerId); } catch { /* noop */ }
            return;
        }
        // Palm rejection: drop palm-sized touch up if a pen is currently in
        // control. Pencil-sized touch ups pass through.
        if (e.pointerType === 'pen') {
            if (pState.activePenPointerId === e.pointerId) {
                pState.activePenPointerId = null;
            }
            pState.lastPenInputAt = Date.now();
            cancelShapeHold();      // pen lifted — drop any pending dwell
            smartShapeSuppress = false;
        } else if (e.pointerType === 'touch') {
            if (isPalmTouch(pState, e, Date.now(), e.pointerId)) {
                try { (e.currentTarget as Element).releasePointerCapture(e.pointerId); } catch { /* noop */ }
                return;
            }
            if (pState.activePenPointerId === e.pointerId) {
                pState.activePenPointerId = null;
                pState.lastPenInputAt = Date.now();
            }
        }

        try { (e.currentTarget as Element).releasePointerCapture(e.pointerId); } catch { /* noop */ }

        // Crop mode: finish drag
        if (cropDragHandle) {
            cropDragHandle = null;
            cropDragStartRect = null;
            return;
        }

        if (presentationOnUp(e, pState)) return;
        if (threePointOnUp(e.ctrlKey || e.metaKey, pState, pHelpers, pSignals)) { scheduleDraw(); return; }
        if (store.selectedTool === 'pan') { panOnUp(pState, pHelpers); return; }
        if (store.selectedTool === 'laser') { laserOnUp(pState, pHelpers); return; }
        if (store.selectedTool === 'eraser') { eraserOnUp(pState); return; }

        // Handle connector drawing first (before selection tool handling)
        if (pState.draggingFromConnector && pState.isDrawing && pState.currentId) {
            connectorHandleOnUp(pState, pSignals, pHelpers);
            return;
        }

        if (pState.isPolylineBuilding) {
            polylineOnUp(pState);
            return;
        }

        if (pState.isPenBuilding) {
            penPathUp(pState);
            scheduleDraw();
            return;
        }

        if (store.selectedTool === 'selection' || store.selectedTool === 'lasso') {
            const { x: upX, y: upY } = getWorldCoordinates(e.clientX, e.clientY);
            selectionOnUp(e, upX, upY, pState, pHelpers, pSignals);
            endRepeatGesture();
            const rd = rightDrag; rightDrag = null;
            if (rd && e.button === 2) finishRightDrag(rd, e);
            // A click (or a drag that moved nothing) opened a step and edited nothing: drop it,
            // so the next Ctrl+Z undoes the last real edit, and Redo survives the click.
            const pressUndo = selectPressUndo; selectPressUndo = null;
            if (pressUndo !== null && store.undoStackLength > pressUndo) dropEmptyHistoryStep();
            scheduleDraw(); // reflect tap-to-toggle anchor edits immediately
            return;
        }

        if (store.selectedTool === 'text') {
            textOnUp(pState, pSignals);
            return;
        }

        if (store.selectedTool === 'richtext') {
            richTextOnUp(pState, pSignals);
            return;
        }

        drawOnUp(pState, pHelpers, pSignals);
    };

    const handleDoubleClick = (e: MouseEvent) => {
        if (pState.isPolylineBuilding) {
            polylineFinalize(pState, pHelpers, pSignals);
            scheduleDraw();
            return;
        }

        if (pState.isPenBuilding) {
            penPathFinalize(pState);
            scheduleDraw();
            return;
        }

        // Double-click a symbol instance → edit its master in place. Hit-test the
        // point so a cold double-click (no prior selection) works too.
        if (store.selectedTool === 'selection') {
            const { x: wx, y: wy } = getWorldCoordinates(e.clientX, e.clientY);
            const threshold = 8 / store.viewState.scale;
            const elementMap = new Map<string, DrawingElement>();
            for (const el of store.elements) elementMap.set(el.id, el);
            for (let i = store.elements.length - 1; i >= 0; i--) {
                const el = store.elements[i];
                if (el.type === 'symbolInstance' && el.symbolId && hitTestElement(el, wx, wy, threshold, store.elements, elementMap)) {
                    e.preventDefault();
                    enterSymbolEdit(el.id);
                    scheduleDraw();
                    return;
                }
                // Double-click a compound shape → edit its source shapes in place.
                if (el.compoundOperands && el.compoundOperands.length && hitTestElement(el, wx, wy, threshold, store.elements, elementMap)) {
                    e.preventDefault();
                    enterCompoundEdit(el.id);
                    scheduleDraw();
                    return;
                }
            }

            // Double-click a grouped object → step INTO the group and select just
            // that object (Illustrator's group isolation). One level per
            // double-click, so nested groups open one at a time. Text inside a
            // group therefore needs two double-clicks to reach the text editor:
            // the first enters the group, the second starts editing — same as
            // Illustrator, and the alternative (skipping straight to the text)
            // would make objects inside groups unreachable.
            for (let i = store.elements.length - 1; i >= 0; i--) {
                const el = store.elements[i];
                if (!el.groupIds || el.groupIds.length === 0) continue;
                if (!canInteractWithElement(el) || !isLayerVisible(el.layerId)) continue;
                if (!hitTestElement(el, wx, wy, threshold, store.elements, elementMap)) continue;
                if (!enterGroupIsolation(el.id)) break;   // already at the innermost level
                e.preventDefault();
                const unitId = unitGroupId(el, store.isolatedGroupIds);
                setStore('selection', unitId
                    ? store.elements.filter(m => m.groupIds?.includes(unitId)).map(m => m.id)
                    : [el.id]);
                scheduleDraw();
                return;
            }

            // Double-click a vector path → hand it to the Node tool. Select no longer
            // draws anchors (they buried complex artwork), so this is the gesture that
            // gets you to them without knowing the `N` shortcut — the same double-click
            // that opens a group or a symbol, applied to the thing a path contains:
            // its nodes. Illustrator/Inkscape both do this.
            for (let i = store.elements.length - 1; i >= 0; i--) {
                const el = store.elements[i];
                if (el.type !== 'path') continue;
                if (!canInteractWithElement(el) || !isLayerVisible(el.layerId)) continue;
                if (!hitTestElement(el, wx, wy, threshold, store.elements, elementMap)) continue;
                e.preventDefault();
                setStore('selection', [el.id]);
                exitAllToolModes();
                toggleNodeTool(true);
                scheduleDraw();
                return;
            }
        }

        // Check for table column edge double-click (auto-fit column width)
        if (store.selection.length === 1 && store.selectedTool === 'selection') {
            const selEl = store.elements.find(el => el.id === store.selection[0]);
            if (selEl && selEl.type === 'table' && canvasRef) {
                const { x, y } = getWorldCoordinates(e.clientX, e.clientY);
                const cols = selEl.tableCols ?? 3;
                const rows = selEl.tableRows ?? 3;
                const hasHeader = selEl.tableHeaders !== false;
                const totalVisualRows = hasHeader ? rows + 1 : rows;
                const colWidths = selEl.tableColWidths ?? defaultColWidths(cols);
                const rowHeights = selEl.tableRowHeights ?? defaultRowHeights(totalVisualRows);
                const cellRects = computeCellRects(selEl.x, selEl.y, selEl.width, selEl.height, colWidths, rowHeights, selEl.tableColOrder, hasHeader);
                const edgeThreshold = 6 / store.viewState.scale;

                const colEdge = hitTestColEdge(x, y, cellRects, edgeThreshold);
                if (colEdge) {
                    // Auto-fit the column to the right of the edge (colIndex is the left column)
                    const targetCol = colEdge.colIndex;
                    const rawCtx = canvasRef.getContext('2d');
                    if (rawCtx && selEl.tableData) {
                        const renderer = new CanvasRenderer(rawCtx);
                        const fontSize = selEl.fontSize ?? 14;
                        const optimalWidth = measureColumnOptimalWidth(
                            renderer,
                            selEl.tableData,
                            targetCol,
                            fontSize,
                            selEl.width,
                            12,
                            hasHeader
                        );

                        // Update column widths, redistributing remaining space
                        const newWidths = [...colWidths];
                        const oldWidth = newWidths[targetCol];

                        // Distribute the difference proportionally among other columns
                        const otherColsTotal = 1 - oldWidth;
                        if (otherColsTotal > 0) {
                            newWidths[targetCol] = optimalWidth;
                            for (let c = 0; c < cols; c++) {
                                if (c !== targetCol) {
                                    newWidths[c] = newWidths[c] * (1 - optimalWidth) / otherColsTotal;
                                }
                            }
                        }

                        pushToHistory();
                        updateElement(selEl.id, { tableColWidths: newWidths }, false);
                        scheduleDraw();
                        return;
                    }
                }
            }
        }

        // Video element double-click → play video
        if (store.selection.length === 1) {
            const selEl = store.elements.find(el => el.id === store.selection[0]);
            if (selEl?.type === 'video' && selEl.videoURL) {
                toggleVideoPlayback(selEl.id);
                return;
            }
        }

        handleDoubleClickHandler(e, textEditCtx);
    };

    onMount(() => {
        const onPenSpace = (e: KeyboardEvent) => {
            if (e.key !== ' ') return;
            const down = e.type === 'keydown';
            if (down && !pState.penDragging) return;   // only mid-placement; otherwise Space is pan
            penSpaceHeld = down;
            if (down) e.preventDefault();
        };
        window.addEventListener('keydown', onPenSpace, true);
        window.addEventListener('keyup', onPenSpace, true);
        onCleanup(() => {
            window.removeEventListener('keydown', onPenSpace, true);
            window.removeEventListener('keyup', onPenSpace, true);
        });
    });

    onMount(() => {
        // Register callback to trigger redraw when images load
        setImageLoadCallback(() => {
            draw();
        });

        // Redraw when web/custom fonts finish loading. Without this, text using a
        // Google/custom font renders in the fallback face until the next unrelated
        // redraw — so a just-selected font (or a persisted one after reload) looks
        // like it "didn't apply" / lagged. FontFaceSet fires `loadingdone` once the
        // batch of pending faces resolves.
        const onFontsLoaded = () => scheduleDraw();
        const fontSet = (document as any).fonts;
        if (fontSet?.addEventListener) {
            fontSet.addEventListener('loadingdone', onFontsLoaded);
            onCleanup(() => fontSet.removeEventListener('loadingdone', onFontsLoaded));
        }

        // Releasing Alt clears any measure-to-neighbor guides even if the pointer
        // doesn't move (the pointer-move path handles the moving case).
        const clearMeasureOnAltUp = (ev: KeyboardEvent) => {
            if (ev.key === 'Alt' && measureGuides().length) setMeasureGuides([]);
        };
        window.addEventListener('keyup', clearMeasureOnAltUp);
        onCleanup(() => window.removeEventListener('keyup', clearMeasureOnAltUp));

        // TouchEvent listeners for pen-drawing tools. iPad Safari's PointerEvent
        // delivery for Apple Pencil drops alternate strokes on rapid lift +
        // recontact (gesture-detection windows swallow the next pointerdown).
        // TouchEvents are reliable on iPad — the Apple Pencil Safari API exposes
        // pen data through TouchEvents (force, touchType: 'stylus', altitudeAngle,
        // azimuthAngle). We bind both event families and let TouchEvents win for
        // pen-drawing tools via the `touchDrivingPenStroke` flag.
        // Use addEventListener with `passive: false` so preventDefault() works.
        if (canvasRef) {
            // Register gesture handlers FIRST so they observe 2-finger
            // touchstarts before the pen-stroke handler short-circuits on
            // touches.length >= 2.
            onCleanup(installPencilHover(canvasRef));
            canvasRef.addEventListener('touchstart', handleTouchStartGesture, { passive: false });
            canvasRef.addEventListener('touchmove', handleTouchMoveGesture, { passive: false });
            canvasRef.addEventListener('touchend', handleTouchEndGesture, { passive: false });
            canvasRef.addEventListener('touchcancel', handleTouchEndGesture, { passive: false });

            canvasRef.addEventListener('touchstart', handleTouchStart, { passive: false });
            canvasRef.addEventListener('touchmove', handleTouchMove, { passive: false });
            canvasRef.addEventListener('touchend', handleTouchEnd, { passive: false });
            canvasRef.addEventListener('touchcancel', handleTouchEnd, { passive: false });
        }

        // Crop mode keyboard shortcuts (Enter to apply, Escape to cancel)
        const handleCropKeys = (e: KeyboardEvent) => {
            if (!store.cropModeElementId) return;
            if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                exitCropMode(true);   // single apply path — see the click-outside case
                scheduleDraw();
            } else if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                exitCropMode(false);
                scheduleDraw();
            }
        };
        window.addEventListener('keydown', handleCropKeys, true);

        /**
         * Ctrl/Cmd+Z while the Pen or the Polyline is building means "drop the last anchor".
         * Claimed through the `point-undo` registry, which the global shortcut in app.tsx
         * consults before undoing the document — see that module for why this is not another
         * keydown listener. Redo is deliberately not claimed: there is nothing anchor-level
         * to redo, and swallowing it would strand the user mid-path with no way back.
         */
        setPointUndoHandler(() => {
            if (pState.isPolylineBuilding) { polylineUndo(pState); scheduleDraw(); return true; }
            if (pState.isPenBuilding) { penPathUndo(pState); scheduleDraw(); return true; }
            return false;
        });
        onCleanup(() => setPointUndoHandler(null));

        // Polyline keyboard shortcuts (Escape to finish, Backspace to undo last point)
        const handlePolylineKeys = (e: KeyboardEvent) => {
            if (!pState.isPolylineBuilding) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                polylineFinalize(pState, pHelpers, pSignals);
                scheduleDraw();
            } else if (e.key === 'Backspace') {
                e.preventDefault();
                e.stopPropagation();
                polylineUndo(pState);
                scheduleDraw();
            }
        };
        window.addEventListener('keydown', handlePolylineKeys, true);

        // A 3-point shape in progress is dropped when the tool changes or the mode goes off.
        createEffect(on([() => store.selectedTool, threePointMode], () => { if (cancelThreePoint(pState)) scheduleDraw(); }, { defer: true }));

        // Pen (vector path) keyboard shortcuts: Enter/Escape to finish, Backspace to step
        // back one anchor (Ctrl+Z does the same, via the point-undo registry above).
        const handlePenKeys = (e: KeyboardEvent) => {
            if (!pState.isPenBuilding) return;
            if (e.key === 'Escape' || e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                penPathFinalize(pState);
                scheduleDraw();
            } else if (e.key === 'Backspace') {
                e.preventDefault();
                e.stopPropagation();
                penPathUndo(pState);
                scheduleDraw();
            }
        };
        window.addEventListener('keydown', handlePenKeys, true);

        // Type-to-label: while a shape's creation drag is in flight, typing goes into that
        // shape's label instead of nowhere. Press, drag, type "A", release — a labelled
        // shape, in one gesture, without ever leaving the mouse.
        //
        // The element already exists during the drag (`pState.currentId`) and is mutated on
        // every pointermove — that is how the live preview resizes. So a keystroke is just
        // `updateElement(id, { containerText })`, which means the label renders through the
        // ordinary containerText path: live, in the right place, in BOTH sketch and
        // architectural styles, with no drawing code of its own. `updateElement` defaults to
        // recordHistory:false, so the letters do not each become an undo step — the label
        // lands in the same history entry as the shape it belongs to.
        //
        // Capture phase, like the crop/polyline/pen handlers above, and scoped to the drag
        // by the isDrawing guard. Claiming printable keys here is safe because the app-wide
        // single-key chain (app.tsx) is already inert mid-drag — see bug #360, which had to
        // be fixed before this could exist at all.
        const handleDragLabelKeys = (e: KeyboardEvent) => {
            if (!pState.isDrawing || !pState.currentId) return;
            if (e.ctrlKey || e.metaKey || e.altKey) return;   // shortcuts and modifiers stay theirs

            const el = store.elements.find(x => x.id === pState.currentId);
            if (!el || !acceptsDragLabel(el.type)) return;

            if (e.key === 'Backspace') {
                // Deletes a CHARACTER, never the element being dragged.
                if (!pState.dragLabelBuffer) return;
                pState.dragLabelBuffer = pState.dragLabelBuffer.slice(0, -1);
            } else if (e.key.length === 1) {
                // One printable character (this excludes Escape/Enter/Tab/Arrow*/F-keys,
                // whose `key` is a multi-character name). Escape must stay cancel-drag and
                // the arrows must stay available to the drag itself.
                pState.dragLabelBuffer += e.key;
            } else {
                return;
            }

            e.preventDefault();
            e.stopPropagation();
            updateElement(pState.currentId, { containerText: pState.dragLabelBuffer });
            scheduleDraw();
        };
        window.addEventListener('keydown', handleDragLabelKeys, true);

        // Safety net for a release the canvas element never sees: pointer capture can fail
        // (setPointerCapture is in a try/catch for iPad), and a button let go outside the
        // window delivers its pointerup to the window, not to the canvas. Either way the
        // gesture is over, so the id must not stay in the set — it is the only thing
        // standing between a lost pointerup and a dead single-key shortcut chain.
        const releasePointer = (e: PointerEvent) => {
            activePointerIds.delete(e.pointerId); fingersDown.delete(e.pointerId);
            // A pen lifted over something other than the canvas (a panel, a floating bar) while
            // a canvas gesture is open: the canvas never sees this release, so finish it here.
            if (e.pointerType === 'pen' && e.target !== canvasRef && pState.activePenPointerId !== null) {
                pState.activePenPointerId = null;
                handlePointerUp(e);
            }
        };
        window.addEventListener('pointerup', releasePointer, true);
        window.addEventListener('pointercancel', releasePointer, true);
        // A window that loses focus mid-drag (alt-tab, a dialog stealing focus) may never
        // deliver the release at all.
        const releaseAllPointers = () => { activePointerIds.clear(); fingersDown.clear(); fingerPan = null; };
        window.addEventListener('blur', releaseAllPointers);

        // Drag-and-drop for color/URL drops on canvas elements (image file drops handled globally in app.tsx)
        // Attach to parent wrapper div instead of canvas directly — canvas is a weak drop target on Linux/Wayland
        const dropHandler = (e: DragEvent) => handleDropHandler(e, canvasEventCtx);
        const dropZone = canvasRef!.parentElement!;
        dropZone.addEventListener('dragover', handleDragOver);
        dropZone.addEventListener('drop', dropHandler);

        // Touch/pen ColorDrop: the palette swatch drives the drag and calls this
        // on release to fill the shape under the finger (HTML5 DnD doesn't fire
        // on touch, so this is the mobile-friendly path to the same fill logic).
        registerColorDropCommit((cx, cy, color) => {
            applyAssetAtClientPoint(cx, cy, color, canvasEventCtx);
            scheduleDraw();
        });

        window.addEventListener("resize", handleResize);
        document.addEventListener("fullscreenchange", handleResize);
        handleResize();
        // Re-lay-out when the toolbar docks/undocks or changes edge: the reserved space
        // changes, so the canvas has to give it back or take it.
        createEffect(() => {
            // Any change to a docked region resizes the canvas.
            store.globalSettings.toolbarDock;
            store.zenMode;
            store.appMode;
            // Panel docking (open/closed, which zone, zone width) now lives in the dock store,
            // so track it by CALLING the inset computation rather than by naming store fields: it walks
            // every panel's mode/zone and both widths, which is exactly the dependency set.
            // Reading `dockLayout.panels` alone would not work — Solid stores track granularly,
            // and the nested writes (`panels[id].mode`) never touch the `panels` key itself.
            dockInsets();
            // UNTRACKED: handleResize() ends in draw(), which reads store.viewState (and
            // most of the document). Tracking those would make this effect re-run on every
            // zoom/pan — and in a paged doc handleResize() re-fits the slide, so the view
            // snapped straight back to "fit" and zoom/pan looked completely dead (#293).
            untrack(handleResize);
        });

        // Is a pointer interaction mid-flight? Read by the single-key shortcut chain in
        // app.tsx, which is inert while one is. The sharp edge is tool switching:
        // handlePointerUp dispatches on `store.selectedTool` and checks 'pan'/'laser'/
        // 'eraser' BEFORE selectionOnUp and drawOnUp, so a tool change mid-drag makes the
        // release take an early return instead of the branch that finalises the drag —
        // the shape is left uncommitted and `pState.isDrawing` stays stuck true, which
        // blocks every later stroke (see the note further up in this file). Deleting,
        // nudging and opening a text overlay mid-drag are wrong for the same reason.
        // Nothing is lost by refusing: one pointer cannot pan and drag at the same time,
        // and dragging to the viewport edge already auto-scrolls (handleAutoScroll).
        //
        // Gated on a pointer being PHYSICALLY down, not on the three flags alone. Those
        // flags are set by the tool handlers and cleared by whichever pointer-up branch
        // finalises the gesture — so a gesture that never reaches its branch strands one
        // true, and nothing on the mouse path ever heals it: selectionOnUp clears
        // isDragging/isSelecting but never isDrawing, and the self-heals for a stuck
        // isDrawing live only on the touch path (handleTouchStart, cancelInflightForGesture).
        // On the flags alone that stranded bit made this probe answer "busy" forever, which
        // silently deadened the WHOLE single-key chain — Delete, the arrow nudges, every
        // tool letter, F2/Enter/Tab, Space-pan — for the rest of the session, with nothing
        // on screen to explain it. A keyboard lockout is a far worse failure than the
        // mid-drag mix-up this guard exists to prevent, so the guard must not be able to
        // outlive the gesture: no pointer down, no interaction in flight, whatever the
        // flags say. During a real drag a pointer is always down, so #360 stays fixed.
        (window as any).__canvasPointerBusy = () =>
            (activePointerIds.size > 0 || touchDrivingPenStroke) &&
            (pState.isDrawing || pState.isDragging || pState.isSelecting);

        // Expose table cell navigation interface for global keyboard handler (app.tsx)
        (window as any).__tableCellNav = {
            getCellSelection: () => tableCellSelectionSignal(),
            setCellSelection: (sel: import("../types").TableCellSelection | null) => {
                pState.tableCellSelection = sel;
                pState.tableCellSelectionElementId = sel ? store.selection[0] : null;
                setTableCellSelection(sel);
                scheduleDraw();
            },
            startEditingCell: (elementId: string, visualRow: number, visualCol: number, initialText?: string) => {
                const el = store.elements.find(e => e.id === elementId);
                if (!el || el.type !== 'table') return;

                const cols = el.tableCols ?? 3;
                const rows = el.tableRows ?? 3;
                const hasHeader = el.tableHeaders !== false;
                const totalVisualRows = hasHeader ? rows + 1 : rows;
                const colWidths = el.tableColWidths ?? defaultColWidths(cols);
                const rowHeights = el.tableRowHeights ?? defaultRowHeights(totalVisualRows);
                const data = el.tableData ?? defaultTableData(rows, cols);
                const cellRects = computeCellRects(
                    el.x, el.y, el.width, el.height,
                    colWidths, rowHeights, el.tableColOrder, hasHeader
                );

                const cellRect = cellRects.find(r => r.row === visualRow && r.col === visualCol);
                if (!cellRect) return;

                const tableDataRow = hasHeader
                    ? (cellRect.dataRow === -1 ? 0 : cellRect.dataRow + 1)
                    : cellRect.dataRow;

                const currentText = data[tableDataRow]?.[cellRect.dataCol] ?? '';

                batch(() => {
                    setEditingProperty('tableCell');
                    setEditText(initialText !== undefined ? initialText : currentText);
                    setTableEditingCell({
                        dataRow: tableDataRow,
                        dataCol: cellRect.dataCol,
                        cellX: cellRect.x,
                        cellY: cellRect.y,
                        cellW: cellRect.w,
                        cellH: cellRect.h,
                    });
                    setEditingId(el.id);
                });

                setTimeout(() => {
                    textInputRef?.focus();
                    if (initialText !== undefined) {
                        textInputRef?.setSelectionRange(initialText.length, initialText.length);
                    } else {
                        textInputRef?.select();
                    }
                }, 0);
            },
            isEditingTableCell: () => editingId() !== null && editingProperty() === 'tableCell',
            getEditingId: () => editingId(),
        };

        // Expose node text editing for the global keyboard handler (app.tsx).
        // Backs F2 ("edit node text") and auto-edit-on-create for mindmap nodes,
        // mirroring the containerText/text branch of handleDoubleClick so a node
        // can be labelled without the mouse. Returns false if editing couldn't
        // start (missing element, or blocked by the canvas-rotation guard).
        (window as any).__nodeTextEdit = {
            startEditing: (elementId: string, opts?: { selectAll?: boolean }) => {
                const el = store.elements.find(e => e.id === elementId);
                if (!el) return false;
                // Bare connectors aren't node-text editable.
                if (el.type === 'line' || el.type === 'arrow' || el.type === 'bezier'
                    || el.type === 'polyline' || el.type === 'organicBranch') return false;

                const useTextProp = el.type === 'text' || el.type === 'richtext' || el.type === 'codeBlock'
                    || el.type === 'dsArray' || el.type === 'dsStack' || el.type === 'dsQueue'
                    || el.type === 'dsLinkedList' || el.type === 'dsBinaryTree' || el.type === 'dsHashTable';
                const prop: 'text' | 'containerText' = useTextProp ? 'text' : 'containerText';
                const text = useTextProp ? (el.text || '') : (el.containerText || '');

                const existingSpans = useTextProp ? el.richText : el.richContainerText;
                let spans: RichTextSpan[] = existingSpans && existingSpans.length > 0 ? existingSpans : [];
                if (el.type === 'richtext' && spans.length === 0 && text) {
                    spans = plainTextToSpans(text);
                }

                batch(() => {
                    setEditingProperty(prop);
                    setEditText(text);
                    setRichTextSpans(spans);
                    setEditingId(el.id); // last — triggers overlay render; respects the rotation guard
                });

                // Rotation guard (or any block) leaves editingId unchanged — don't focus a stale overlay.
                if (editingId() !== el.id) return false;

                setTimeout(() => {
                    textInputRef?.focus();
                    if (opts?.selectAll) textInputRef?.select();
                    else textInputRef?.setSelectionRange(text.length, text.length);
                }, 0);
                return true;
            },
            getEditingId: () => editingId(),
        };

        onCleanup(() => {
            delete (window as any).__tableCellNav;
            delete (window as any).__nodeTextEdit;
            delete (window as any).__canvasPointerBusy;
            clearUndoRepeat();
            registerColorDropCommit(null);
            dropZone.removeEventListener('dragover', handleDragOver);
            dropZone.removeEventListener('drop', dropHandler);
            window.removeEventListener('keydown', handleCropKeys, true);
            window.removeEventListener('keydown', handlePolylineKeys, true);
            window.removeEventListener('keydown', handlePenKeys, true);
            window.removeEventListener('keydown', handleDragLabelKeys, true);
            window.removeEventListener('pointerup', releasePointer, true);
            window.removeEventListener('pointercancel', releasePointer, true);
            window.removeEventListener('blur', releaseAllPointers);
            window.removeEventListener("resize", handleResize);
            document.removeEventListener("fullscreenchange", handleResize);
            if (canvasRef) {
                canvasRef.removeEventListener('touchstart', handleTouchStartGesture);
                canvasRef.removeEventListener('touchmove', handleTouchMoveGesture);
                canvasRef.removeEventListener('touchend', handleTouchEndGesture);
                canvasRef.removeEventListener('touchcancel', handleTouchEndGesture);
                canvasRef.removeEventListener('touchstart', handleTouchStart);
                canvasRef.removeEventListener('touchmove', handleTouchMove);
                canvasRef.removeEventListener('touchend', handleTouchEnd);
                canvasRef.removeEventListener('touchcancel', handleTouchEnd);
            }
        });
    });




    return (
        <>
            <div class="canvas-drop-zone" style={{ position: "relative", width: "100%", height: "100%" }}>
                <canvas
                    ref={canvasRef}
                    classList={{ 'print-preview-source': printPreviewActive() }}
                    onWheel={onWheel}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    onPointerLeave={() => { if (measureGuides().length) setMeasureGuides([]); if (store.eyedropperHover) setEyedropperHover(null); }}
                    onDblClick={handleDoubleClick}
                    onContextMenu={(e) => {
                        e.preventDefault();
                        // The eyedropper owns the next click on the canvas. Popping the context
                        // menu underneath the picking gesture put a menu over the very colour
                        // being aimed at (reported by Anshika, Sep 2026).
                        // A right-click that just ENDED the eyedropper (pointerdown runs first) is
                        // part of the same gesture, so it doesn't open the menu either.
                        if (store.eyedropper.active || performance.now() - eyedropperEndedByRightClickAt < 500) return;
                        // Suppress context menu when triggered by touch/pen long-press
                        // (e.g. iPad palm rest). Only show on real mouse right-click.
                        // contextmenu MouseEvents from a real right-click report button=2;
                        // touch/pen long-press synthesize button=0.
                        const isMouseRightClick = e.button === 2 && pState.lastPointerType !== 'touch' && pState.lastPointerType !== 'pen';
                        if (!isMouseRightClick) return;
                        // Right button still down (Linux and macOS fire this at the press): it
                        // may become a right-drag, so wait for the release to decide.
                        if (rightDrag) { rightDrag.menuWanted = true; return; }
                        // Windows fires it after the release: a right-drag that moved something
                        // has its own menu open already.
                        if (performance.now() - rightDragMovedAt < 500) return;
                        // Right-click a selected path's anchor/outline → path-editing menu.
                        openCanvasContextMenu(e.clientX, e.clientY);
                    }}
                    style={{
                        display: "block",
                        "touch-action": "none",
                        cursor: store.eyedropper.active ? 'crosshair' : canvasCursor(),
                        "user-select": "none",
                        "-webkit-user-select": "none",
                        "-webkit-touch-callout": "none",
                        // Dark mode is now done per-colour at render time (RenderPipeline.adjustColor,
                        // see docs/design/dark-mode.md) so saturated colours stay true — no global
                        // canvas invert filter. Images therefore render true-colour too.
                        filter: 'none',
                    }}
                />
                {/* Print preview: the frame through the press profile, over a canvas that turns
                    transparent but keeps every pointer event (utils/print-preview). It must come
                    AFTER the drawing canvas in the DOM: code and tests find "the canvas" with
                    querySelector('canvas'), and a hidden first canvas broke them (bug #434). */}
                <canvas ref={registerPrintPreviewOverlay} class="print-preview-overlay" aria-hidden="true"
                    style={{ position: 'absolute', left: '0', top: '0', 'pointer-events': 'none', 'z-index': 1, display: printPreviewActive() ? 'block' : 'none' }} />
                <Show when={printPreviewActive()}>
                    <button class="print-preview-badge" title={t('printPreview.exit')} onClick={() => void setPrintPreview(false)}>
                        {t('printPreview.badge', { profile: printPreviewProfile() === 'gracol' ? 'GRACoL' : 'FOGRA39' })} ✕
                    </button>
                </Show>
            </div>

            {/* Global Texture Overlay */}
            <Show when={store.canvasTexture !== 'none' && store.canvasTexture !== 'grid' && store.canvasTexture !== 'graph' && store.canvasTexture !== 'notebook'}>
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        "pointer-events": "none",
                        "z-index": 0,
                        opacity: 0.4,
                        "background-image": store.canvasTexture === 'paper'
                            ? `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opactiy='0.5'/%3E%3C/svg%3E")`
                            : store.canvasTexture === 'dots'
                                ? `radial-gradient(#000000 1px, transparent 1px)`
                                : 'none',
                        "background-size": store.canvasTexture === 'dots' ? '20px 20px' : 'auto',
                        // Match the canvas filter so the texture overlay reads
                        // correctly against the inverted canvas in dark/focus.
                        filter: (store.resolvedTheme === 'dark' || store.resolvedTheme === 'focus')
                            ? 'invert(93%) hue-rotate(180deg)'
                            : 'none',
                    }}
                />
            </Show>

            <ScrollBackButton canvasRef={canvasRef} />
            <RichTextEditingOverlay
                editingId={() => {
                    if (expandedEditorOpen()) return null;
                    const id = editingId();
                    if (!id) return null;
                    const el = store.elements.find(e => e.id === id);
                    // Show for richtext elements or when rich text spans are present
                    return (el?.type === 'richtext' || richTextSpans().length > 0) ? id : null;
                }}
                setEditingId={setEditingId}
                editingProperty={() => editingProperty() as 'text' | 'containerText'}
                richTextSpans={richTextSpans}
                setRichTextSpans={setRichTextSpans}
                setEditText={setEditText}
                onCommitRichText={commitRichText}
                onExpand={() => setExpandedEditorOpen(true)}
            />
            <TextEditingOverlay
                editingId={() => {
                    if (expandedEditorOpen()) return null;
                    const id = editingId();
                    if (!id) return null;
                    const el = store.elements.find(e => e.id === id);
                    // Only show for plain text elements (not richtext) when no rich spans
                    return (el?.type !== 'richtext' && richTextSpans().length === 0) ? id : null;
                }}
                setEditingId={setEditingId}
                editText={editText}
                setEditText={setEditText}
                editingProperty={editingProperty}
                tableEditingCell={tableEditingCell}
                canvasRef={canvasRef}
                onCommitText={commitText}
                onTextInputRef={(ref) => { textInputRef = ref; }}
                onExpand={() => setExpandedEditorOpen(true)}
                onTableCellNavigate={(direction) => {
                    const sel = pState.tableCellSelection;
                    const elId = pState.tableCellSelectionElementId;
                    if (!sel || !elId) return;

                    const el = store.elements.find(e => e.id === elId);
                    if (!el || el.type !== 'table') return;

                    const cols = el.tableCols ?? 3;
                    const rows = el.tableRows ?? 3;
                    const hasHeader = el.tableHeaders !== false;
                    const totalVisualRows = hasHeader ? rows + 1 : rows;
                    const wrap = direction === 'right' || direction === 'left';

                    const nextCell = getNextCell(
                        sel.startRow, sel.startCol, direction,
                        totalVisualRows, cols, el.tableMergedCells, wrap
                    );

                    if (nextCell) {
                        const newSel = { startRow: nextCell.row, startCol: nextCell.col, endRow: nextCell.row, endCol: nextCell.col };
                        pState.tableCellSelection = newSel;
                        pState.tableCellSelectionElementId = elId;
                        setTableCellSelection(newSel);
                        (window as any).__tableCellNav?.startEditingCell(elId, nextCell.row, nextCell.col);
                    }
                }}
            />
            <TextEditorModal
                isOpen={expandedEditorOpen}
                onClose={() => setExpandedEditorOpen(false)}
                isRichText={() => richTextSpans().length > 0}
                richTextSpans={richTextSpans}
                setRichTextSpans={setRichTextSpans}
                editText={editText}
                setEditText={setEditText}
                onCommit={() => { richTextSpans().length > 0 ? commitRichText() : commitText(); }}
                element={() => store.elements.find(e => e.id === editingId()) || null}
            />

            {/* Pen / path-editing options (Clock-Method constrain toggle) */}
            <PenOptionsBar />

            {/* Context Menu */}
            <Show when={contextMenuOpen()}>
                <ContextMenu
                    x={contextMenuPos().x}
                    y={contextMenuPos().y}
                    items={(() => {
                        const drag = dragMenuItems();
                        if (drag) return drag;
                        const w = getWorldCoordinates(contextMenuPos().x, contextMenuPos().y);
                        const generic = getContextMenuItems(draw, w.x, w.y, tableCellSelectionSignal(), () => setTableCellSelection(null));
                        // Path actions lead, the element menu follows — they must not
                        // replace it, or Ungroup/Pathfinder/Arrange go missing whenever
                        // the press lands on a path (no Ctrl+Shift+G on a tablet).
                        return mergePathMenu(anchorMenuItems(), generic);
                    })()}
                    onClose={() => {
                        // The right-drag menu dismissed without a choice (Esc, a click away)
                        // cancels the drag, as in CorelDRAW.
                        if (dragMenuItems() && !dragMenuChosen) { revertRightDrag(dragMenuUndoBefore); scheduleDraw(); }
                        dragMenuChosen = false;
                        setContextMenuOpen(false); setAnchorMenuItems(null); setDragMenuItems(null);
                    }}
                />
            </Show>

            {/* Recording Overlay */}
            <Show when={store.isRecording}>
                <RecordingOverlay onStop={handleStopRecording} />
            </Show>

            {/* GIF capture indicator. Presentation mode has its own Stop on the
                capture toolbar, but that toolbar is not mounted while editing —
                so without this a capture started from the Export dialog could
                only end by reaching the 60s cap. */}
            <Show when={gifCapturing() && store.appMode !== 'presentation'}>
                <RecordingOverlay
                    label="GIF"
                    accent="#0ea5e9"
                    elapsedMs={gifElapsedMs}
                    detail={gifSizeText}
                    onStop={stopCanvasGif}
                />
            </Show>

            {/* Time-lapse capture indicator + replay player */}
            <Show when={store.timelapseRecording}>
                <TimelapseOverlay />
            </Show>
            <TimelapsePlayer />

            {/* Video Playback Overlay */}
            <VideoOverlay />

            {/* Path Editor Overlay */}
            <Show when={store.pathEditState.isActive}>
                <PathEditorOverlay
                    elementId={store.pathEditState.elementId}
                    animationId={store.pathEditState.animationId}
                    scale={store.viewState.scale}
                    panX={store.viewState.panX}
                    panY={store.viewState.panY}
                />
            </Show>

            {/* Minimap */}
            <Show when={store.minimapVisible}>
                <Minimap
                    canvasWidth={canvasRef?.width || window.innerWidth}
                    canvasHeight={canvasRef?.height || window.innerHeight}
                />
            </Show>
        </>
    );
};

export default Canvas;
