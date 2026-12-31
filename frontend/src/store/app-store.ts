import { batch, createSignal } from "solid-js";
import { isCleanUpTarget } from '../utils/clean-up';
import { richParagraphSizing } from '../utils/rich-text-utils';
import { changeCase, changeCaseSpans, caseText, type TextCaseMode } from '../utils/text-case';
import { createStore, reconcile, unwrap } from "solid-js/store";
import {
    initHistory, pushToHistory, undo, redo, withoutHistory, withCommandHistory, discardLastSnapshot, dropEmptyHistoryStep,
    getHistoryEntries, jumpToHistory, clearHistory, undoLabel, redoLabel, setHistoryEngine, historyEngine, historyStats,
    historyStep, markHistory,
} from './history';
import { recordRepeat } from './repeat-record';
import { clampNudge, NUDGE_KEYS } from '../utils/nudge';
import { buildRegistry as buildHistoryRegistry } from './history/registry';
import { TIMELINE as TIMELINE_SHAPE } from './history/shapes';
import { getElementsOnSlide, movedBy, nearestSlideIndex, ownerSlideIndex } from "../utils/slide-utils";
// Store-free module (types + pure helpers only), so this edge introduces no cycle.
import { assertReadableVersion, setDocumentExtras } from "../utils/migration";
// Dockable-panel system (Phase D): migrated panels are toggled through the dock store so the
// existing toolbar/menu/hotkey/API entry points keep working. dock-layout has no app-store import,
// so this one-way edge introduces no cycle.
import { setPanelOpen, isPanelOpen, panelState, toggleCollapse as toggleDockCollapse } from "./dock-layout";
import type { DrawingElement, ViewState, ToolType, Layer, BlendMode, GridSettings, AppMode, ElementType, Guide } from "../types";
import { registerLayerBlendResolver } from "../utils/layer-blend";
import { elementsBounds } from "../utils/element-bounds";
import { normalizedLayers, subtreeCopyOrders, keepContentsSurvivor } from "./layer-order";
import { createDefaultSlide, createSlideDocument, DEFAULT_SLIDE_TRANSITION } from '../types/slide-types';
import type { Slide, GlobalSettings, SlideTransition, DocType } from '../types/slide-types';
import { isPagedDocType, isMultiPageDocType } from '../types/slide-types';
import { idbDelete } from '../storage/idb-kv';
import { setActiveDrawingId, documentReplaced } from '../storage/active-drawing';
import type { ElementAnimation, DisplayState, PropertyTrack, BezierEase, TinyflyClip } from "../types/motion-types";
import type { AnimTimeline, OnionSettings } from "../types/anim-types";
import { createDefaultAnimTimeline } from "../types/anim-types";
import { evaluateTimelineAt } from "../utils/animation/frame-timeline-evaluator";
import type { DimensionAnnotation, DimensionDirection, DimensionEnd, DimensionMeasure } from "../utils/dimension-geometry";
import { dimensionsBounds, dimensionShapeIds, withoutShapes } from "../utils/dimension-ends";
import { measureUnit, scaleAt } from "../utils/measure-settings";
import { isMeasurementUnit, normalizeDrawingScale, type MeasurementUnit } from "../utils/units";
import { showToast } from "../components/toast";
import { t } from "../i18n";
import { MindmapLayoutEngine, type LayoutDirection, type OutlineNode, getBranchInfo, mindmapChildren } from "../utils/mindmap-layout";
import { WIDTH_PROFILES, profileToWidthPoints, detectWidthProfile } from "../utils/width-profiles";
import { scribbleStrokes } from "../utils/scribble";
import { rebuildPoly } from "../utils/exact-boolean";
import type { Trace } from "../utils/exact-boolean/trace";
import { runBooleanOp, runBooleanOpDetailed, polyToPathSubpaths, polyToSmoothSubpaths, polyToRefitSubpaths, computeShapeFaces, unionFaces, elementToMultiPolygon, splitElementByLine, subtractFromElement, pointInMultiPoly, diskRing, unionPolys, polysIntersect, simplifyPolyline, polylineStrip, type BooleanOp, type Poly, type ShapeFace } from "../utils/path-boolean";
import { distortPoly, legacyDistortParams, ringDiagonal, type DistortKind, type DistortParams } from "../utils/path-distort";
import { catmullRomAnchors } from "../utils/curve-fit";
import { measureVerticalText, measureMaxLineWidth, measureWrappedTextHeight, getFontString, measureContainerText, containerTextAvailableWidth, inscribedTextFactor, getMeasurementRenderer } from "../utils/text-utils";
import { shapeToPath, shapeDecorationSubpaths } from "../utils/shape-to-path";
// text-to-outlines pulls in opentype.js (~170 kB); loaded on demand by convertTextToOutlines.
import type { textElementToOutline } from "../utils/text-to-outlines";
import { getPathSubpaths, PathUtils } from "../utils/math/path-utils";
import { maxCornerRadius } from "../utils/path-corners";
import { closestPointOnSubpaths, cutSubpathAt, mapSubpaths, pickCutLocation, lineCrossingsOnSubpaths, eraseFromOpenSubpath, type CutLocation, type CutSubpath } from "../utils/path-cut";
import { elementMatrix, toDrawn, fromDrawn } from "../utils/element-matrix";
import { reverseSubpath, reversedIndex, cutSubpathAtAnchors, joinEndsStyled, closeSubpathStyled, endOf, type JoinStyle } from "../utils/path-edit";
import { simplifySubpath } from "../utils/path-simplify";
import { getShapeGeometry } from "../utils/shape-geometry";
import { rasterizeWarpedImage } from "../utils/image-warp";
import { nextIsolationGroup, unitGroupId } from "../utils/group-utils";
import { traceImageData, traceImageDataColor, traceImageCenterline } from "../utils/image-trace";
import type { PathAnchor, CornerStyle, PathSubpath, PaintFill, PaintStroke, SymbolDef, Artboard, MeshGradient, FreeformGradient, FreeformPoint, GraphicStyle, Swatch, PatternFill, PatternType, PatternSwatch, TransformEffect, Extrude3D, Inflate3D, Turntable } from "../types";
import { applyTurntable } from "../utils/turntable";
import type { PerspectiveGrid, PerspectiveGuide } from "../utils/perspective-snap";
import { transformCopy, effectiveCopies } from "../utils/transform-effect";
import { extrudeGeometry } from "../utils/extrude";
import { elementPathSample, sampleAt } from "../library/stick-figures/anim/path-follow";
import { defaultMesh, resizeMesh, meshIndex, meshPoints, constrainNodePos, parseHex, rgbToHex } from "../utils/mesh-gradient";
import { defaultFreeform, isValidFreeform, cleanPoint, freeformColorAt, MAX_FREEFORM_POINTS } from "../utils/freeform-gradient";
import { defaultPatternFill } from "../utils/pattern-fill";
import { isHatch } from "../utils/hatch";
import { DEFAULT_INFLATE, clearInflateCache } from "../utils/inflate";
import { captureElementsToDataURL } from "../utils/pattern-capture";
import { saveAsset, downscaleDataUrl, type AssetMeta } from "../storage/asset-library";
import { isSolidColor, shiftHexHue, adjustHexLightness, adjustHexSaturation } from "../utils/color-adjust";
import { getStyleSnapshot, remapElementBindings } from "../utils/object-context-actions";
import { computeOutlineStroke, computeOffsetPath, polyToFittedSubpaths } from "../utils/path-offset";
import { scalePoints, scalePathAnchors, scalePathSubpaths, scaleEraseStrokes } from "../utils/geometry-scale";
import { mirrorGeometry } from "../utils/geometry-mirror";
import { keepRotatedGeometryFixed } from "../utils/rotated-bbox";
import { lineHeightPx } from "../utils/text-line-height";
import { defaultWarpGrid, getWarpGrid, warpPresetGrid, silhouetteWarpGrid, type WarpPreset } from "../utils/envelope-warp";
import { animationEngine } from "../utils/animation/animation-engine";
import { slideTransitionManager } from "../utils/animation/slide-transition-manager";
import { slideBuildManager } from '../utils/animation/slide-build-manager';
import { generateId, idBatch } from "../utils/id-generator"; // New Import
import { layoutGuidePositions, DEFAULT_LAYOUT_GRID, type LayoutGridSpec } from "../utils/layout-guides";
import { layoutElements, paletteFor, isSlideLayout, type SlideLayoutId, type LayoutText } from '../utils/slide-layouts';
import { firstShowIndex, nextShowIndex, prevShowIndex } from '../utils/show-order';
import { normalizeChart, defaultChartSpec, type ChartSpec } from '../utils/chart/chart-layout';
import { parseLink, targetSlideIndex } from '../utils/slide-links';
import { canvasCenterClient, canvasViewport, SPEAKER_NOTES_H, slideNavigatorRight, statusBarHeight } from "../utils/dock-layout";
import {
    buildSymmetryOps, defaultSymmetryState, MIN_RADIAL_COUNT, MAX_RADIAL_COUNT, MAX_RINGS,
    type SymmetryMode, type SymmetryOp,
} from "../utils/symmetry";
import { refreshBoundLine } from "../utils/binding-logic";
import { getDescendants } from "../utils/hierarchy";
import { loadStrokeFont, layoutStrokeText, strokesToSubpaths, strokesBounds, isStrokeFontId, DEFAULT_STROKE_FONT, type StrokeTextOptions } from "../utils/stroke-fonts";
import { abortDsAlgorithm } from "../utils/ds-operations";
import { getImage } from "../utils/image-cache";
import { defaultPaletteId } from "../config/color-palettes";
import { getElementTextPath, isClosedShapeForText, signedArea, type PathPoint } from "../utils/text-on-path";
import { presetPath, isTextPathPreset, canTakeTextPathPreset, type TextPathPreset } from '../utils/text-path-presets';

export type Theme = 'light' | 'dark' | 'focus' | 'system';
export type ResolvedTheme = 'light' | 'dark' | 'focus';

const systemPrefersDark = (): boolean =>
    typeof window !== 'undefined' &&
    !!window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

export const resolveTheme = (theme: Theme): ResolvedTheme =>
    theme === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : theme;

/**
 * Do element colours get the dark-theme lightness swap (black ↔ white) on the live canvas?
 * Only where they are drawn against a dark surface. The infinite canvas is dark in Dark and
 * Focus. A page (slides, designs, games, animation stages) stays WYSIWYG white — except
 * under Focus while editing, which dims the page too (`focusDim`, bug #193). Swapping
 * colours on a white page turned default black text and strokes white-on-white (bug #460).
 */
export const darkenElementColors = (): boolean => {
    const t = store.resolvedTheme;
    if (t !== 'dark' && t !== 'focus') return false;
    if (!isPagedDocType(store.docType)) return true;
    return t === 'focus' && store.appMode !== 'presentation';
};

// One-time migration: previous focus theme stored white as default stroke.
// With the dark-mode CSS filter inverting black→white at render time,
// stored colors should be canonical (light-mode) so reset white defaults to black.
try {
    if (typeof localStorage !== 'undefined' && !localStorage.getItem('theme-canonical-v1')) {
        const raw = localStorage.getItem('defaultElementStyles');
        if (raw) {
            const parsed = JSON.parse(raw);
            let changed = false;
            if (parsed?.strokeColor === '#ffffff') { parsed.strokeColor = '#000000'; changed = true; }
            if (parsed?.textColor === '#ffffff') { parsed.textColor = '#000000'; changed = true; }
            if (changed) localStorage.setItem('defaultElementStyles', JSON.stringify(parsed));
        }
        localStorage.setItem('theme-canonical-v1', '1');
    }
} catch { /* ignore */ }

/** Perspective-grid settings that are not derived from the viewport. */
const PERSPECTIVE_SNAP_DEFAULTS = { mode: 2 as const, density: 12, snap: true, snapAngle: 8, snapStrength: 0.8, drawPlane: 'off' as const };

const clampNum = (v: unknown, lo: number, hi: number, fallback: number): number =>
    typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback;

/**
 * The grid survives reloads: re-placing two vanishing points every session is exactly
 * the friction that made the old grid a novelty. Geometry is only seeded on first
 * activation (it depends on the viewport), so `null` here is a valid state.
 */
function loadPerspectiveGrid(): PerspectiveGrid | null {
    try {
        if (typeof localStorage === 'undefined') return null;
        const raw = localStorage.getItem('perspectiveGrid');
        if (!raw) return null;
        const p = JSON.parse(raw);
        if (!p || typeof p.horizonY !== 'number') return null;
        const mode = (p.mode === 1 || p.mode === 3) ? p.mode : 2;
        return {
            horizonY: clampNum(p.horizonY, -1e7, 1e7, 0),
            leftVPx: clampNum(p.leftVPx, -1e7, 1e7, -600),
            rightVPx: clampNum(p.rightVPx, -1e7, 1e7, 600),
            mode,
            verticalVPx: clampNum(p.verticalVPx, -1e7, 1e7, 0),
            verticalVPy: clampNum(p.verticalVPy, -1e7, 1e7, 3000),
            density: Math.round(clampNum(p.density, 4, 40, PERSPECTIVE_SNAP_DEFAULTS.density)),
            snap: p.snap !== false,
            snapAngle: clampNum(p.snapAngle, 1, 30, PERSPECTIVE_SNAP_DEFAULTS.snapAngle),
            snapStrength: clampNum(p.snapStrength, 0, 1, PERSPECTIVE_SNAP_DEFAULTS.snapStrength),
            drawPlane: (['left', 'right', 'floor'] as const).includes(p.drawPlane) ? p.drawPlane : 'off',
        };
    } catch { return null; }
}

/**
 * Tool the app opens with. Validated against the allowed set rather than cast,
 * because it seeds `selectedTool` directly — a stale or hand-edited localStorage
 * value would otherwise start the app in a tool that no longer exists.
 */
const DEFAULT_TOOL_CHOICES = ['inkbrush', 'fineliner', 'selection'] as const;
export type DefaultToolChoice = (typeof DEFAULT_TOOL_CHOICES)[number];

/**
 * Selection, not a pen. Opening on the ink brush means the first click on the canvas *draws* —
 * so anyone reloading a diagram to move a box instead left a stray stroke on it, and had to
 * find the undo. Selection is the safe opening state: it does nothing until you aim it.
 * Users who prefer a pen still get one — this is only the fallback when they've expressed no
 * preference (Settings → Pen & Input → Default Tool, persisted in localStorage).
 */
export const DEFAULT_TOOL_FALLBACK: DefaultToolChoice = 'selection';

export const readDefaultTool = (): DefaultToolChoice => {
    try {
        const v = localStorage.getItem('defaultTool') as DefaultToolChoice | null;
        if (v && (DEFAULT_TOOL_CHOICES as readonly string[]).includes(v)) return v;
    } catch { /* ignore */ }
    return DEFAULT_TOOL_FALLBACK;
};

/**
 * The live W x H badge under the selection. **Off unless asked for**: it sits on top of the
 * artwork and the quick-connect handle, so it earns its place during a resize and is clutter
 * the rest of the time. An app-level preference like the ones below — read from localStorage
 * only, never from a loaded document (see loadDocument).
 */
export const readShowDimensions = (): boolean => {
    try { return (localStorage.getItem('showDimensions') ?? '0') !== '0'; } catch { return false; }
};

/**
 * Teaching mode — the app stripped back to the common drawing tools for instructor-led
 * sessions. Like `readShowDimensions`, an app-level preference read from localStorage
 * only and never from a loaded document: a mode that turned itself on because of a file
 * someone sent you would be baffling. Default OFF.
 */
export const readTeachingMode = (): boolean => {
    try { return (localStorage.getItem('teachingMode') ?? '0') !== '0'; } catch { return false; }
};

/**
 * Dev mode — the switch that reveals work-in-progress surfaces (today: the whole Game
 * group; tomorrow whatever is half-built). Same shape as `readTeachingMode`: localStorage
 * only, never from a loaded document, because a document must not be able to unlock
 * unfinished UI on someone else's machine. Default OFF.
 */
export const readDevMode = (): boolean => {
    try { return (localStorage.getItem('devMode') ?? '0') !== '0'; } catch { return false; }
};

/**
 * The gate for work-in-progress features. Call it (don't read the setting directly) so
 * every WIP surface is greppable and flips together:
 *
 *     <Show when={isDevMode()}> …unfinished thing… </Show>
 *
 * It reads the store, so it is reactive — a UI wrapped in it appears and disappears the
 * moment the Settings toggle changes, with no reload.
 */
export const isDevMode = (): boolean => store.globalSettings.devMode === true;

/**
 * What stays reachable in Teaching mode — a WHITELIST, deliberately.
 *
 * `ToolType` is `ElementType | 'lasso' | 'crop'`, so it spans every UML / BPMN / wireframe /
 * cloud-infra shape in the library — hundreds of entries, with more added most releases. A
 * blacklist would silently spring a leak every time a tool was added; a whitelist means a new
 * tool is off in Teaching mode until someone deliberately puts it on this list.
 *
 * The set is the minimal toolbar's tools plus the ones the app itself switches to behind your
 * back (`pan` while space is held, `crop` after placing an image) — blocking those would break
 * ordinary interactions rather than simplify them. `path` is absent on purpose: the vector Pen
 * is exactly the professional surface this mode exists to hide.
 */
export const TEACHING_MODE_TOOLS: readonly ToolType[] = [
    'selection', 'pan', 'lasso', 'crop', 'eraser',
    'fineliner', 'inkbrush', 'marker', 'laser', 'ink',
    'line', 'arrow', 'rectangle', 'diamond', 'circle', 'text', 'image',
];

const TEACHING_MODE_TOOL_SET = new Set<string>(TEACHING_MODE_TOOLS);

/** Is `tool` reachable right now? Always true outside Teaching mode. */
export const isToolAllowed = (tool: ToolType): boolean =>
    !store.globalSettings.teachingMode || TEACHING_MODE_TOOL_SET.has(tool as string);

/**
 * Undo history depth — how many undo states are retained.
 *
 * The bounds live here rather than in the settings dialog's `min`/`max` attributes because
 * three places set this value (the dialog, `Yappy.setHistoryDepth`, and a hand-edited
 * localStorage entry) and they had already drifted: the input advertised a floor of 10 while
 * its own change handler clamped to 1, so typing `3` into the field was accepted and stored.
 * One clamp, one range, no disagreement.
 *
 * The ceiling is memory, not correctness — each state is a full document snapshot, so 500
 * large drawings is already a lot to hold. `pushToHistory` trims to whatever this returns on
 * every push, so lowering it takes effect immediately rather than at the next reload.
 */
export const HISTORY_DEPTH_MIN = 10;
export const HISTORY_DEPTH_MAX = 500;
export const HISTORY_DEPTH_DEFAULT = 50;

export const clampHistoryDepth = (n: number): number => {
    if (!Number.isFinite(n)) return HISTORY_DEPTH_DEFAULT;
    return Math.min(HISTORY_DEPTH_MAX, Math.max(HISTORY_DEPTH_MIN, Math.round(n)));
};

const POINTER_STYLES = ['crosshair', 'circle', 'arrow'] as const;
export type PointerStyle = (typeof POINTER_STYLES)[number];

export /** A persisted pixel gap, defaulted and clamped — localStorage is user-editable and a 0 gap overlaps nodes. */
const clampSpacing = (raw: string | null, fallback: number, min: number, max: number): number => {
    const n = parseInt(raw ?? '', 10);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

const readPointerStyle = (): PointerStyle => {
    try {
        const v = localStorage.getItem('pointerStyle') as PointerStyle | null;
        if (v && (POINTER_STYLES as readonly string[]).includes(v)) return v;
    } catch { /* ignore */ }
    return 'crosshair';
};

/** The two things a shape is painted with. `fill` is `backgroundColor`, `stroke` is `strokeColor`. */
export type PaintChannel = 'fill' | 'stroke';

/** On by default where the main pointer is a finger, unless the user chose. */
function touchBarDefault(): boolean {
    try {
        const saved = localStorage.getItem('yappy:touchBar');
        if (saved !== null) return saved === '1';
    } catch { /* storage blocked */ }
    return typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
}

interface AppState {
    // Current Active Slide properties (for performance and compatibility)
    elements: DrawingElement[];
    viewState: ViewState;
    layers: Layer[];
    activeLayerId: string;
    gridSettings: GridSettings;
    canvasBackgroundColor: string;
    dimensions: { width: number; height: number };

    // Slide Management
    slides: Slide[];
    activeSlideIndex: number;
    docType: DocType;

    // Remaining Global State
    selectedTool: ToolType;
    /**
     * Which selection shape the Select group uses. 'box' / 'ellipse' / 'wand' run on the
     * Select tool, 'lasso' / 'polygon' on the Lasso tool. Picking a tool any other way resets
     * it to that tool's plain variant (see setSelectedTool).
     */
    selectVariant: SelectVariant;
    toolLocked: boolean; // When true, tool stays active after drawing
    selection: string[]; // IDs of selected elements
    defaultElementStyles: Partial<DrawingElement>; // Styles for new elements
    theme: Theme;
    resolvedTheme: ResolvedTheme;
    globalSettings: GlobalSettings;
    showCanvasProperties: boolean;
    outlineView: boolean;
    trimView: boolean;
    undoStackLength: number;
    redoStackLength: number;
    isDirty: boolean; // True when document has unsaved changes
    flowTick: number; // For forcing redraws on flow animations
    /** Pen/vector-path "Clock Method" constrain: when on, Bézier handles snap to
     *  45°/90° increments during creation and editing. Acts as a keyboard-free
     *  stand-in for holding Shift (tablet parity). Also triggered live by Shift or
     *  the Procreate-style second-finger contact. */
    penConstrain: boolean;
    // Panel Visibility
    showLayerPanel: boolean;
    showSymbolsPanel: boolean;
    /** Graphic Styles panel visibility (transient, not persisted). */
    showGraphicStylesPanel: boolean;
    /** Swatches panel visibility (transient, not persisted). */
    showSwatchesPanel: boolean;
    /** Brand Kit panel visibility (transient, not persisted). */
    showBrandKitPanel: boolean;
    /** Elements library panel visibility (transient, not persisted). */
    showElementsPanel: boolean;
    /** Stick-figure library panel visibility (transient, not persisted). */
    showStickFigurePanel: boolean;
    /** Scene Timeline (stick-figure animation director) visibility + playhead state. */
    showSceneTimeline: boolean;
    /** Keyframes dope-sheet (After-Effects–class property timeline) visibility. */
    showKeyframePanel: boolean;
    /** Scene playhead time in seconds (drives animated figures when the timeline is open). */
    storyTime: number;
    storyPlaying: boolean;
    storyLoop: boolean;
    storyDuration: number;
    /** Restart the scene playhead whenever the active slide/page changes. */
    storySyncSlides: boolean;
    /**
     * After-Effects–class absolute-time property tracks (Phase 0 spine). Evaluated
     * by `evaluateCompositionAt(storyTime)` and merged into the render-time
     * override map. Transient/authoring state for now — see `docs/after-effects-plan.md`.
     */
    compositionTracks: PropertyTrack[];
    /**
     * tinyfly animations attached to this document (utils/animation/tinyfly-clips.ts).
     * Evaluated at the same playhead as `compositionTracks` and merged before parenting.
     */
    tinyflyClips: TinyflyClip[];
    /**
     * Persistent dimension annotations (precision-measurement plan, Phase 5). Each
     * attaches to an element and draws an auto-updating CAD-style dimension line.
     * Rendered as a world-space overlay; persisted with the document.
     */
    dimensionAnnotations: DimensionAnnotation[];
    /** Recolor Artwork panel visibility (transient, not persisted). */
    showRecolorPanel: boolean;
    /** Vector Tools palette visibility (persisted in localStorage). */
    showVectorToolsPanel: boolean;
    /** Measure-tool mode: drag on canvas to read distance + angle (transient). */
    measureActive: boolean;
    /** The Dimension tool: click two points to measure between them, and keep the measurement. */
    dimensionToolActive: boolean;
    /** Shape Builder mode: drag across selected shapes to merge / Alt-drag to delete (transient). */
    shapeBuilderActive: boolean;
    /** Knife/Scissors cut mode: drag a line to slice shapes, click a path to split it (transient). */
    cutToolActive: boolean;
    /** Segment Delete mode: click a stretch of a path to remove it up to the crossings (transient). */
    segmentDeleteActive: boolean;
    /** Symbol Sprayer mode + the symbol it sprays (transient). */
    sprayerActive: boolean;
    sprayerSymbolId: string | null;
    /** Live Paint Bucket mode: click an enclosed region to fill it (transient). */
    livePaintActive: boolean;
    /** Width tool mode: drag on a path to vary its stroke width (transient). */
    widthToolActive: boolean;
    /** Touch Type mode: select & transform individual glyphs of a text element (transient). */
    touchTypeActive: boolean;
    /** Type on Path mode: click a line/curve to flow text along it (transient). */
    typeOnPathActive: boolean;
    /** Artboard tool (Shift+O): drag on the canvas to draw an artboard, click for the dialog (transient). */
    artboardToolActive: boolean;
    /** New Artboard dialog; `x`/`y` place the first frame (world), absent = right of existing ones.
     *  `sourceId` = the artboard to make variations of, captured at open time — the live selection
     *  can't be used, since any click outside the artboard overlay (the dialog included) clears it. */
    artboardDialog: { open: boolean; x?: number; y?: number; sourceId?: string };
    /** Effect dialog (Distort & Transform, Scribble) with live preview: which effect, on which
     *  elements. Null when closed. Transient. */
    effectDialog: { kind: DistortKind | 'scribble'; ids: string[] } | null;
    /** Curvature tool mode: click points to draw a smooth curve through them (transient). */
    curveToolActive: boolean;
    /** Reshape tool mode: drag a path/segment to bend it while pinning endpoints (transient). */
    reshapeToolActive: boolean;
    /** Node tool: show every anchor of the selected path(s) and edit them directly. */
    nodeToolActive: boolean;
    /** Anchors picked in the Node tool, across any number of paths. */
    nodeSelection: { id: string; sub: number; i: number }[];
    /** Blob brush mode: paint filled strokes that union into one shape (transient). */
    blobBrushActive: boolean;
    /** Path eraser mode: drag along a path to erase a span of it (transient). */
    pathEraserActive: boolean;
    /** Puppet Warp mode: drop pins, drag one to deform with the others anchored (transient). */
    puppetWarpActive: boolean;
    /** Perspective Grid overlay visibility + settings (transient UI). */
    perspectiveGridActive: boolean;
    /** Slice tool mode: drag a rectangle to export that region as PNG (transient). */
    sliceToolActive: boolean;
    /** Symbolism brush mode + which transform it applies to symbol instances (transient). */
    symbolismActive: boolean;
    symbolismMode: 'sizer' | 'spinner' | 'shifter' | 'screener' | 'stainer' | 'styler';
    /** Perspective grid geometry in WORLD coords + its snap settings (persisted). */
    perspectiveGrid: PerspectiveGrid | null;
    /** The guide the pointer is currently snapping to, so the overlay can highlight it
     *  (transient — written on pointer move, cleared on pointer up). */
    perspectiveSnapGuide: PerspectiveGuide | null;
    /** World position of the open-path end anchor the Pen would resume from, so the canvas
     *  can ring it (transient — written on pointer move while the Pen tool is idle). */
    penResumeHint: { x: number; y: number } | null;
    /** Undo-history panel visibility (transient, not persisted). */
    showHistoryPanel: boolean;
    /** Gradient-mesh on-canvas node editing mode (transient UI flag, not persisted). */
    meshEditActive: boolean;
    /** Freeform-gradient points shown on the canvas for editing (transient). */
    freeformEditActive: boolean;
    /** Artboard currently selected on-canvas for move/resize/delete (transient, not persisted). */
    activeArtboardId: string | null;
    /** Active symbol edit-in-place session (transient, not persisted).
     *  `clipEdit` marks a movie-clip session: the DOC frame timeline is stashed
     *  and swapped for the clip's own, so the timeline panel edits the clip. */
    symbolEdit: { symbolId: string; groupId: string; name: string; x: number; y: number; clipEdit?: boolean } | null;
    /** Active compound-shape edit-in-place session — operands exploded for editing (transient). */
    compoundEdit: { groupId: string; op: BooleanOp; style: Partial<DrawingElement>; original: DrawingElement } | null;
    /** Align to the key (last-selected) object instead of the selection bbox. */
    alignToKeyObject: boolean;
    /** Align / distribute inside an artboard (Illustrator's "Align To: Artboard"). Excludes alignToKeyObject. */
    alignToArtboard: boolean;
    /** Group isolation path, outermost → innermost (transient, not persisted).
     *  While non-empty, clicks select individual objects *inside* the innermost
     *  group instead of the whole group — Illustrator's "enter the group". */
    isolatedGroupIds: string[];
    /** Presentation spotlight: ids kept at full opacity while the rest of the canvas dims. */
    spotlightIds: string[];
    /**
     * Eyedropper mode: the next canvas click either copies that object's style to `targets`
     * ('style'), or reports the exact colour under the pointer to whoever armed it ('color').
     */
    eyedropper: { active: boolean; targets: string[]; mode: 'style' | 'color' };
    /** What the armed eyedropper would pick under the pointer, for the hover preview. `x`/`y`
     *  are WINDOW px (the preview is a fixed overlay). Null when disarmed or off-canvas. */
    eyedropperHover: { x: number; y: number; fill: string | null; stroke: string | null } | null;

    /**
     * While the Pen is building a path and the cursor is within the close tolerance of the FIRST
     * anchor, the world point to draw a "clicking here closes the path" ring at. Null otherwise.
     * The tolerance always existed; nothing drew it, so closing a shape was guesswork.
     */
    penCloseHint: { x: number; y: number } | null;
    /** Idle Pen over the selected path: the next click would add an anchor on the segment or
     *  delete the anchor under it. Drives the Pen+ / Pen− cursor. Null otherwise. */
    penEditHint: 'add' | 'delete' | null;
    /**
     * Which of the two paint channels the Fill & Stroke control is aimed at (Illustrator's
     * X). A swatch click, the palette's eyedropper and the None button all act on this one.
     */
    activePaint: PaintChannel;
    isLayerPanelMinimized: boolean;
    minimapVisible: boolean;
    showRulers: boolean;
    guides: Guide[];
    /** Ids of the currently selected guides — see the "Guide selection" actions. */
    selectedGuideIds: string[];
    /** When true, guides render but can't be dragged, selected, or deleted by pointer. */
    guidesLocked: boolean;
    /** Show/hide every guide (Ctrl+;). Hidden guides don't snap. Persisted per browser. */
    guidesVisible: boolean;
    symmetry: {
        mode: SymmetryMode;
        /** Symmetry centre / axis crossing point, in world coordinates. */
        cx: number;
        cy: number;
        /** Spokes for radial (mandala) symmetry; sectors for kaleidoscope. */
        radialCount: number;
        /** Axis rotation in radians (tilts the mirror lines / offsets radial spokes). */
        angle: number;
        /** Edit mode: canvas drags reposition the axis instead of drawing. */
        editing: boolean;
        /** Concentric guide circles about the centre, for keeping mandala rings even; 0 = none. */
        rings: number;
        /** World-unit gap between consecutive ring guides. */
        ringSpacing: number;
    };
    zenMode: boolean;
    appMode: AppMode;
    showCommandPalette: boolean;
    commandPaletteFilter: string | null;
    selectedPenType: 'fineliner' | 'inkbrush' | 'marker';
    selectedTextType: 'text' | 'richtext';
    selectedConnectorType: 'arrow' | 'line' | 'bezier' | 'elbow' | 'polyline';
    selectedShapeType: 'rectangle' | 'circle' | 'diamond' | 'triangle' | 'hexagon' | 'octagon' | 'parallelogram' | 'star' | 'cloud' | 'heart' | 'cross' | 'checkmark' | 'arrowLeft' | 'arrowRight' | 'arrowUp' | 'arrowDown' | 'capsule' | 'stickyNote' | 'callout' | 'burst' | 'speechBubble' | 'ribbon' | 'bracketLeft' | 'bracketRight' | 'database' | 'document' | 'predefinedProcess' | 'internalStorage' | 'trapezoid' | 'rightTriangle' | 'pentagon' | 'septagon' | 'polygon';
    selectedInfraType: 'server' | 'loadBalancer' | 'firewall' | 'user' | 'messageQueue' | 'lambda' | 'router' | 'browser';
    selectedSketchnoteType: 'starPerson' | 'scroll' | 'wavyDivider' | 'doubleBanner' | 'trophy' | 'clock' | 'gear' | 'target' | 'rocket' | 'flag' | 'key' | 'magnifyingGlass' | 'book' | 'megaphone' | 'eye' | 'thoughtBubble' | 'stickFigure' | 'sittingPerson' | 'presentingPerson' | 'handPointRight' | 'thumbsUp' | 'faceHappy' | 'faceSad' | 'faceConfused';
    selectedStatusType: 'numberedBadge' | 'questionMark' | 'exclamationMark' | 'tag';
    selectedCloudInfraType: 'kubernetes' | 'container' | 'apiGateway' | 'cdn' | 'storageBlob' | 'eventBus' | 'microservice' | 'shield';
    selectedDataMetricsType: 'barChart' | 'pieChart' | 'trendUp' | 'trendDown' | 'funnel' | 'gauge' | 'table';
    selectedConnectionRelType: 'puzzlePiece' | 'chainLink' | 'bridge' | 'magnet' | 'scale' | 'seedling' | 'tree' | 'mountain';
    selectedWireframeType: ElementType;
    layerGroupingModeEnabled: boolean;
    maxLayers: number;
    eraserWidth?: number; // Eraser brush diameter (world units). Undefined = follow stroke width.
    canvasTexture: 'none' | 'dots' | 'grid' | 'graph' | 'paper' | 'notebook';
    isPreviewing: boolean;
    isRecording: boolean;
    // Time-lapse (process) recording — see docs/timelapse-spec.md
    timelapseRecording: boolean;
    activeTimelapseId: string | null;
    timelapseFrameCount: number;
    selectedTechnicalType: 'dfdProcess' | 'dfdDataStore' | 'isometricCube' | 'cylinder' | 'stateStart' | 'stateEnd' | 'stateSync' | 'activationBar' | 'externalEntity' | 'codeBlock';
    // State Morphing
    states: DisplayState[];
    activeStateId?: string;
    showStatePanel: boolean;
    // Reusable symbols (definitions referenced by 'symbolInstance' elements)
    symbols: SymbolDef[];
    artboards: Artboard[];
    // Reusable named appearances applied to objects in one click
    graphicStyles: GraphicStyle[];
    // Document-level named colours; objects link via fill/strokeSwatchId
    swatches: Swatch[];
    // Document-level reusable pattern swatches (named PatternFills)
    patterns: PatternSwatch[];
    showPatternsPanel: boolean;
    showSlideNavigator: boolean;
    showSlideToolbar: boolean;
    /** The speaker-notes strip under the canvas (slides documents). A view toggle, not saved. */
    showSpeakerNotes: boolean;
    /** The page tab strip under the canvas (design documents). */
    showPageTabs: boolean;
    /** The floating undo/redo/delete bar for touch screens. Remembered in this browser. */
    showTouchBar: boolean;
    showMainToolbar: boolean;
    slideToolbarPosition: { x: number, y: number };
    showExportDialog: boolean;
    showUtilityToolbar: boolean;
    showCanvasToolbar: boolean;
    selectedDsType: 'dsArray' | 'dsStack' | 'dsQueue' | 'dsLinkedList' | 'dsBinaryTree' | 'dsHashTable';
    activeDsOpsElementId: string | null;
    selectedUmlType: 'umlClass' | 'umlInterface' | 'umlActor' | 'umlUseCase' | 'umlNote' | 'umlPackage' | 'umlComponent' | 'umlState' | 'umlLifeline' | 'umlFragment' | 'umlSignalSend' | 'umlSignalReceive' | 'umlProvidedInterface' | 'umlRequiredInterface';
    selectedBpmnType: 'bpmnStartEvent' | 'bpmnEndEvent' | 'bpmnIntermediateEvent' | 'bpmnExclusiveGateway' | 'bpmnParallelGateway' | 'bpmnInclusiveGateway' | 'bpmnEventGateway' | 'bpmnTask' | 'bpmnSubProcess' | 'bpmnCallActivity' | 'bpmnDataObject' | 'bpmnAnnotation' | 'bpmnPool' | 'bpmnDataStore' | 'bpmnGroup';

    // Tool-specific styles persistence
    toolStyles: Record<string, Partial<DrawingElement>>;

    // Visual Path Editor State
    pathEditState: {
        isActive: boolean;
        elementId: string | null;
        animationId: string | null;
        // Temporary holding state for points during edit
        // We sync to the element's pathData on every change, but this tracks "Edit Mode"
    };

    focusBranchId: string | null;
    readOnly: boolean;
    cursorPosition: { x: number; y: number };
    welcomeDismissed: boolean;

    // Image Crop Mode
    cropModeElementId: string | null;
    cropRect: { x: number; y: number; width: number; height: number } | null;
    /** Geometry captured when crop mode opened, so Escape can put it back. */
    cropRestore: { x: number; y: number; width: number; height: number; crop: any } | null;
    /** Locked crop aspect ratio (w/h) while dragging; null = freeform. */
    cropAspect: number | null;

    // Arcade (game mode)
    /** True while a game script is running (Play mode). */
    gameActive: boolean;
    /** The document's game script (persisted in SlideDocument.gameScript). */
    gameScript: string;
    /** How the game is authored: 'visual' (blocks → generated script) or 'code' (script is the source). */
    gameAuthoringMode: 'visual' | 'code';
    /** Visual builder: scene-level behaviors (persisted in SlideDocument.sceneBehaviors). */
    sceneBehaviors: import('../types').DrawingElement['behaviors'];
    /** Visual builder: declared game variables with starting values. */
    gameVars: { name: string; initial: number }[];
    /** Blueprint: owner-keyed exec-flow graphs ('' = scene, tag = sprite). Persisted in SlideDocument.blueprints. */
    blueprints: Record<string, import('../game/blueprint-types').Blueprint>;
    /** Visual builder: the floating Behaviors panel is open. */
    showBehaviorsPanel: boolean;
    /** Visual builder: the full-screen node-graph editor is open. */
    showGameGraph: boolean;
    /** Blueprint: the full-screen execution-flow editor is open. */
    showBlueprint: boolean;
    /** The Code (game script) view is open. */
    showGameScript: boolean;

    // Animation mode (frame-based timeline, docType 'animation')
    /** The ACTIVE scene's frame timeline; non-null iff docType === 'animation'. Persisted in SlideDocument.animTimeline. */
    animTimeline: AnimTimeline | null;
    /** INACTIVE scenes' timelines, keyed by their slide id (each slide = one scene).
     *  The active scene's timeline lives in `animTimeline`; switching scenes stashes
     *  and swaps. Persisted (all scenes) in SlideDocument.animScenes. */
    animScenes: Record<string, AnimTimeline>;
    /** Integer playhead frame (0-based). Drives frame-timeline evaluation at render time. */
    animCurrentFrame: number;
    animPlaying: boolean;
    animLoop: boolean;
    /** Onion-skin ghost settings (transient, not persisted). */
    animOnion: OnionSettings;
    /** Frames selected in the timeline grid — a RECTANGLE of (rows × frames), so
     *  every frame op is a loop over rows. `layerIds[0]` is the anchor row and
     *  drives the Frame properties section. */
    animFrameSelection: { layerIds: string[]; frames: number[] } | null;
    /** The bottom timeline panel is open (auto-true when entering an animation doc). */
    showAnimTimeline: boolean;
    /** Which cel's onion ghost is being dragged "out of pegs" (transient). While
     *  set, a canvas drag moves that GHOST instead of drawing or selecting. */
    animPegEdit: { layerId: string; frame: number } | null;

    // Video Playback
    activeVideoElementIds: string[];

    // Monotonic counter bumped by mutations that don't otherwise trigger autosave signals
    dirtyRevision: number;
}

const initialDoc = createSlideDocument();

const initialState: AppState = {
    elements: initialDoc.elements,
    viewState: { scale: 1, panX: 0, panY: 0 },
    layers: initialDoc.layers,
    activeLayerId: initialDoc.layers[0].id,
    gridSettings: initialDoc.gridSettings!,
    canvasBackgroundColor: '#ffffff',
    dimensions: { width: 1920, height: 1080 },
    slides: initialDoc.slides,
    activeSlideIndex: 0,
    docType: 'infinite',

    canvasTexture: 'none',
    isPreviewing: false,
    selectedTool: readDefaultTool(),
    selectVariant: 'box',
    toolLocked: false, // When true, tool stays active after drawing (double-click to lock)
    selectedUmlType: 'umlClass',
    selectedBpmnType: 'bpmnStartEvent',
    selection: [],
    flowTick: 0,
    isRecording: false,
    timelapseRecording: false,
    activeTimelapseId: null,
    timelapseFrameCount: 0,
    focusBranchId: null,
    readOnly: false,
    cursorPosition: { x: 0, y: 0 },
    welcomeDismissed: false,
    defaultElementStyles: (() => {
        const builtinDefaults: Partial<DrawingElement> = {
            strokeColor: '#000000',
            textColor: '#000000',
            backgroundColor: 'transparent',
            fillStyle: 'solid',
            strokeWidth: 4,
            strokeStyle: 'solid',
            roughness: 0,
            renderStyle: 'architectural',
            opacity: 100,
            angle: 0,
            roundness: null,
            borderRadius: 9,
            locked: false,
            fontSize: 28,
            fontFamily: 'hand-drawn',
            fontWeight: false,
            fontStyle: false,
            textAlign: 'center',
            verticalAlign: 'middle',
            startArrowhead: null,
            endArrowhead: null,
            // Unset on purpose: the size follows the stroke width (utils/arrowhead-size.ts)
            // until the user sets one. A stored 28 here used to pin every hand-drawn arrow.
            startArrowheadSize: undefined,
            endArrowheadSize: undefined,
            elbowRadius: 8,
            autoResize: false,
            flowColor: undefined,
            seed: 0,
            shadowEnabled: false,
            shadowColor: 'rgba(0,0,0,0.3)',
            shadowBlur: 10,
            shadowOffsetX: 5,
            shadowOffsetY: 5,
            gradientStart: '#ffffff',
            gradientEnd: '#000000',
            gradientDirection: 45,
            smoothing: 3,
            taperAmount: 0.15,
            velocitySensitivity: 0.5
        };
        try {
            const saved = localStorage.getItem('defaultElementStyles');
            if (saved) return { ...builtinDefaults, ...JSON.parse(saved) };
        } catch { /* ignore parse errors */ }
        return builtinDefaults;
    })(),
    // Initialize per-tool default styles
    toolStyles: {
        fineliner: { strokeWidth: 4 },
        inkbrush: { strokeWidth: 6 },
    } as Record<string, Partial<any>>,
    theme: ((localStorage.getItem('theme') as Theme) || 'light'),
    resolvedTheme: resolveTheme((localStorage.getItem('theme') as Theme) || 'light'),
    globalSettings: {
        theme: ((localStorage.getItem('theme') as Theme) || 'light'),
        animationEnabled: true,
        reducedMotion: false,
        renderStyle: 'architectural',
        showQuickToolbar: true, // Default to showing the toolbar
        connectorJumps: true,   // line jumps where connectors cross
        showDimensions: readShowDimensions(),
        teachingMode: readTeachingMode(),
        devMode: readDevMode(),
        // P3 by default, falling back to sRGB where the browser can't render it
        // (see defaultPaletteId — an unparseable canvas fillStyle is silently
        // ignored, so an unsupported palette draws in the wrong colour).
        colorPalette: (localStorage.getItem('colorPalette') || defaultPaletteId()),
        smartShape: (localStorage.getItem('smartShape') ?? '1') !== '0',
        defaultTool: readDefaultTool(),
        /**
         * Keep the drawing tool active after each shape instead of snapping back to Select.
         *
         * Default ON, which is what every other vector editor does — Illustrator, Affinity,
         * Figma and Inkscape all leave the tool you chose selected until you choose another.
         * Auto-reverting made drawing three rectangles a nine-step job: pick the tool, draw,
         * get thrown into Select, re-open the flyout, pick again ("if i am making shapes and I
         * need to make 2 rectangles and a circle... the process becomes unnecessarily lengthy"
         * — Anshika, Sep 2026, who had raised it once before). The per-tool `toolLocked` flag
         * already existed but the only way to set it was to double-click an item INSIDE a tool
         * flyout, which is documented nowhere. Set this to false for the old snap-back
         * behaviour; Escape and Enter still return to Select.
         */
        keepToolActive: (localStorage.getItem('keepToolActive') ?? '1') !== '0',
        pointerStyle: readPointerStyle(),
        penPressure: (localStorage.getItem('penPressure') ?? '1') !== '0',
        pencilOnly: localStorage.getItem('pencilOnly') === '1',
        penStabilization: (() => { const v = parseFloat(localStorage.getItem('penStabilization') ?? '0'); return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0; })(),
        fillShapeMode: (localStorage.getItem('fillShapeMode') ?? '0') !== '0',
        // Default OFF. It used to appear on any 2+ selection, which is the most routine
        // state in the app — so a floating strip of destructive operations covered the
        // artwork almost every time you selected anything. Pin it open when you're
        // actually doing boolean work.
        showPathfinderBar: (localStorage.getItem('showPathfinderBar') ?? '0') !== '0',
        // Default ON. It shipped OFF on the diagnosis that "the balanced auto-reflow lays out
        // vertically in practice" — but the tall single column that was being seen is what
        // `horizontal-right` DOES, and that was the default direction, so `balanced` never ran
        // unless a root carried an explicit `mindmapDir`. Balanced measures compact and
        // collision-free (see mindmap-layout.test.ts); the default direction is now balanced
        // and the reflow is back on. Existing explicit choices in localStorage still win.
        mindmapAutoLayout: (localStorage.getItem('mindmapAutoLayout') ?? '1') !== '0',
        mindmapLayoutDirection: (localStorage.getItem('mindmapLayoutDirection') as GlobalSettings['mindmapLayoutDirection']) || 'balanced',
        // Spacing was listed as configurable for a long time while `computeMindmapLayout` built
        // the engine with no arguments, so the constructor's options were unreachable. Clamped
        // on read: a 0 here would stack nodes on top of each other, and localStorage is editable.
        mindmapSpacing: clampSpacing(localStorage.getItem('mindmapSpacing'), 100, 20, 400),
        mindmapLeafSpacing: clampSpacing(localStorage.getItem('mindmapLeafSpacing'), 30, 4, 200),
        // Docked LEFT by default (Illustrator/Inkscape): the toolbar reserves its own
        // column so it never covers the drawing surface. 'float' restores the old
        // overlay behaviour.
        toolbarDock: (localStorage.getItem('toolbarDock') as any) || 'left',
        toolbarVertical: (localStorage.getItem('toolbarVertical') ?? '0') !== '0',
        toolbarWrap: parseInt(localStorage.getItem('toolbarWrap') ?? '0', 10) || 0,
        timelapseAutoRecord: (localStorage.getItem('timelapseAutoRecord') ?? '0') !== '0',
        timelapseCaptureWidth: parseInt(localStorage.getItem('timelapseCaptureWidth') ?? '1024', 10) || 1024,
        timelapseTargetDuration: parseInt(localStorage.getItem('timelapseTargetDuration') ?? '30', 10) || 30,
        historyDepth: clampHistoryDepth(parseInt(localStorage.getItem('historyDepth') ?? '', 10) || HISTORY_DEPTH_DEFAULT),
        nudgeStep: clampNudge(localStorage.getItem('nudgeStep'), 'normal'),
        nudgeStepLarge: clampNudge(localStorage.getItem('nudgeStepLarge'), 'large'),
        nudgeStepFine: clampNudge(localStorage.getItem('nudgeStepFine'), 'fine'),
        bleed: parseFloat(localStorage.getItem('bleed') ?? '0') || 0,
        measurementUnit: ((u): MeasurementUnit => isMeasurementUnit(u) ? u : 'px')(localStorage.getItem('measurementUnit')),
        exportIncludeDimensions: (localStorage.getItem('exportIncludeDimensions') ?? '0') !== '0',
    },
    showCanvasProperties: false,
    outlineView: false,
    trimView: false,
    undoStackLength: 0,
    redoStackLength: 0,
    isDirty: false,
    penConstrain: false,
    showLayerPanel: false,
    showSymbolsPanel: false, // dead flag — Symbols panel state now lives in the persisted dock layout (use isPanelOpen('symbols'))
    showGraphicStylesPanel: false,
    showSwatchesPanel: false,
    showBrandKitPanel: false,
    showElementsPanel: false,
    showStickFigurePanel: false,
    showSceneTimeline: false,
    showKeyframePanel: false,
    storyTime: 0,
    storyPlaying: false,
    storyLoop: true,
    storyDuration: 6,
    storySyncSlides: false,
    compositionTracks: [],
    tinyflyClips: [],
    dimensionAnnotations: [],
    showRecolorPanel: false, // dead flag — Recolor panel state now lives in the persisted dock layout (use isPanelOpen('recolor'))
    showVectorToolsPanel: false, // dead flag — Vector Tools panel state now lives in the persisted dock layout
    measureActive: false,
    dimensionToolActive: false,
    shapeBuilderActive: false,
    cutToolActive: false,
    segmentDeleteActive: false,
    sprayerActive: false,
    sprayerSymbolId: null,
    livePaintActive: false,
    widthToolActive: false,
    touchTypeActive: false,
    typeOnPathActive: false,
    artboardToolActive: false,
    artboardDialog: { open: false },
    effectDialog: null,
    curveToolActive: false,
    reshapeToolActive: false,
    nodeToolActive: false,
    nodeSelection: [],
    blobBrushActive: false,
    pathEraserActive: false,
    puppetWarpActive: false,
    perspectiveGridActive: false,
    perspectiveGrid: loadPerspectiveGrid(),
    perspectiveSnapGuide: null,
    penResumeHint: null,
    sliceToolActive: false,
    symbolismActive: false,
    symbolismMode: 'sizer',
    showHistoryPanel: false,
    meshEditActive: false,
    freeformEditActive: false,
    activeArtboardId: null,
    symbolEdit: null,
    compoundEdit: null,
    alignToKeyObject: false,
    alignToArtboard: false,
    isolatedGroupIds: [],
    spotlightIds: [],
    eyedropper: { active: false, targets: [], mode: 'style' as const },
    eyedropperHover: null,
    penCloseHint: null as { x: number; y: number } | null,
    penEditHint: null as 'add' | 'delete' | null,
    activePaint: 'fill' as PaintChannel,
    isLayerPanelMinimized: false,
    minimapVisible: false,
    showRulers: (() => { try { return localStorage.getItem('showRulers') === '1'; } catch { return false; } })(),
    guides: [],
    selectedGuideIds: [],
    guidesLocked: (() => { try { return localStorage.getItem('guidesLocked') === '1'; } catch { return false; } })(),
    guidesVisible: (() => { try { return localStorage.getItem('guidesVisible') !== '0'; } catch { return true; } })(),
    symmetry: defaultSymmetryState(),
    zenMode: false,
    appMode: 'design',
    showCommandPalette: false,
    commandPaletteFilter: null,
    // Kept in step with the startup tool: the pen group's toolbar button renders
    // THIS, not `selectedTool`, so seeding one without the other shows Fineliner
    // as the active pen while the Ink Brush is the tool actually in hand.
    selectedPenType: (() => { const t = readDefaultTool(); return t === 'selection' ? 'fineliner' : t; })(),
    selectedTextType: 'text',
    selectedConnectorType: 'arrow',
    selectedShapeType: 'rectangle',
    selectedInfraType: 'server',
    selectedSketchnoteType: 'starPerson',
    selectedStatusType: 'numberedBadge',
    selectedCloudInfraType: 'kubernetes',
    selectedDataMetricsType: 'barChart',
    selectedConnectionRelType: 'puzzlePiece',
    selectedWireframeType: 'browserWindow',
    layerGroupingModeEnabled: false,
    maxLayers: 20,
    eraserWidth: (() => {
        try {
            const saved = localStorage.getItem('eraserWidth');
            if (saved !== null) { const n = Number(saved); if (n > 0) return n; }
        } catch { /* ignore */ }
        return undefined;
    })(),
    selectedTechnicalType: 'dfdProcess',
    selectedDsType: 'dsArray',
    activeDsOpsElementId: null,
    states: [],
    symbols: [],
    artboards: [],
    graphicStyles: [],
    swatches: [],
    patterns: [],
    showPatternsPanel: false,
    showStatePanel: false,
    showSlideNavigator: true,
    showSlideToolbar: true,
    showSpeakerNotes: false,
    showPageTabs: true,
    showTouchBar: touchBarDefault(),
    showMainToolbar: true,
    slideToolbarPosition: { x: window.innerWidth / 2 - 150, y: window.innerHeight - 80 },
    showExportDialog: false,
    showUtilityToolbar: false,
    showCanvasToolbar: true,
    pathEditState: {
        isActive: false,
        elementId: null,
        animationId: null
    },
    cropModeElementId: null,
    cropRect: null,
    cropRestore: null,
    cropAspect: null,
    gameActive: false,
    gameScript: '',
    gameAuthoringMode: 'visual',
    sceneBehaviors: [],
    gameVars: [],
    blueprints: {},
    showBehaviorsPanel: false, // dead flag — Behaviors panel state now lives in the persisted dock layout (use isPanelOpen('behaviors'))
    showGameGraph: false,
    showBlueprint: false,
    showGameScript: false,

    animTimeline: null,
    animScenes: {},
    animCurrentFrame: 0,
    animPlaying: false,
    animLoop: true,
    animOnion: { enabled: false, before: 2, after: 2 },
    animFrameSelection: null,
    showAnimTimeline: false,
    animPegEdit: null,

    activeVideoElementIds: [],
    dirtyRevision: 0,
};

export const [store, setStore] = createStore<AppState>(initialState);

// Compatibility Getter (can't add getter to solid store directly easily, need to use helper or property access)
// For now, we update call sites. But let's add the export helper I forgot.
export const setAppMode = (mode: AppMode) => {
    setStore('appMode', mode);
};

/** Bump to notify autosave of mutations that don't change array lengths or push history */
export const bumpDirtyRevision = () => {
    setStore('dirtyRevision', store.dirtyRevision + 1);
};

// ---------------------------------------------------------------------------
// Animation timeline writes
// ---------------------------------------------------------------------------

const [animTimelineRevision, bumpAnimTimelineRevision] = createSignal(0);

/**
 * Monotonic counter bumped on every write to `store.animTimeline`.
 *
 * Consumers memoize expensive per-frame evaluation (visibility, tween poses) on
 * the pointermove path and CANNOT key that cache on the timeline's object
 * identity: `setStore` MERGES an object into the existing proxy rather than
 * replacing it, so `store.animTimeline` keeps the same reference across a
 * structural edit. Those caches only ever looked correct because the frame — the
 * other half of their key — normally changes at the same time. Edit the timeline
 * while the playhead stays put (splitting a tween span mid-drag does exactly
 * that) and they hand back the previous frame's answer.
 *
 * It is a SIGNAL, not a plain counter, for the same reason: a reactive consumer
 * that wants to re-run on any timeline edit (the timeline panel's canvas redraw)
 * has nothing else to track — reading `store.animTimeline` tracks a reference
 * that never changes.
 */
export const animTimelineRev = animTimelineRevision;

/** THE write path for `store.animTimeline`. Always use this, never `setStore`
 *  directly, or the per-frame caches above go stale. */
export const setAnimTimeline = (
    next: AnimTimeline | null | ((prev: AnimTimeline | null) => AnimTimeline | null)
) => {
    bumpAnimTimelineRevision(v => v + 1);
    setStore('animTimeline', next as any);
};

// ---------------------------------------------------------------------------
// Undo / redo: see store/history/. Everything is re-exported below, so the ~420
// `pushToHistory()` call sites keep importing it from the store.
// ---------------------------------------------------------------------------

// Frame timelines hold ids only, so a full clone (down to each keyframe's elementIds array) is
// cheap and decouples a copy from keyframe edits. Exported: scene/clip stashes MUST hold clones —
// a stashed store proxy would silently track later setStore merges into the same raw node.
// The depth is defined once, in history/shapes.ts, where history's compare uses it too.
export const cloneAnimTimeline = (tl: AnimTimeline): AnimTimeline => TIMELINE_SHAPE.clone(tl);

/**
 * Ids worth re-selecting after a restore: they must still exist, and be on a visible, unlocked
 * layer. Undoing back to a state where the selection lived in a layer since hidden should not
 * leave an invisible selection the user can nudge by accident; an empty selection is today's
 * behaviour and the safe floor.
 */
const selectableAfterRestore = (ids: string[], elements: DrawingElement[]): string[] => {
    if (!ids.length) return [];
    const byId = new Map(elements.map(e => [e.id, e]));
    return ids.filter(id => {
        const el = byId.get(id);
        if (!el) return false;
        return isLayerVisible(el.layerId) && !isLayerLocked(el.layerId);
    });
};

/**
 * After undo or redo: keep a real page active, and the canvas fields that mirror it in step.
 * `saveActiveSlide` (every autosave) writes those fields back onto the active page, so a stale
 * `dimensions` put an undone page resize straight back.
 */
const syncActivePageAfterRestore = () => {
    if (!store.slides.length) return;
    if (!store.slides[store.activeSlideIndex]) {
        enterSlide(Math.max(0, Math.min(store.activeSlideIndex, store.slides.length - 1)));
    } else {
        const { width, height } = store.slides[store.activeSlideIndex].dimensions;
        if (store.dimensions.width !== width || store.dimensions.height !== height) setStore("dimensions", { width, height });
    }
};

initHistory({
    registry: buildHistoryRegistry({ raw: () => unwrap(store), setStore, setAnimTimeline, reconcile }),
    raw: () => unwrap(store),
    selection: () => store.selection,
    restoreSelection: ids => {
        setStore("selection", selectableAfterRestore(ids, store.elements));
        syncActivePageAfterRestore();
    },
    maxDepth: () => clampHistoryDepth(store.globalSettings.historyDepth ?? HISTORY_DEPTH_DEFAULT),
    batch: fn => batch(fn),
    setLengths: (u, r) => { setStore("undoStackLength", u); setStore("redoStackLength", r); },
    // Development builds (and the history tests) report nested values edited in place. It costs
    // a JSON fingerprint of the document per step, so dev skips it on large documents.
    checkInPlace: () => !!(globalThis as any).__YAPPY_HISTORY_CHECK__
        || (!!(import.meta as any).env?.DEV && store.elements.length <= 2000),
});
export {
    pushToHistory, undo, redo, withoutHistory, withCommandHistory, discardLastSnapshot, dropEmptyHistoryStep,
    getHistoryEntries, jumpToHistory, clearHistory, undoLabel, redoLabel, setHistoryEngine, historyEngine, historyStats, markHistory,
};

export const toggleHistoryPanel = (visible?: boolean) => setPanelOpen('history', visible);

/** Toggle (or set) the pen/vector-path Clock-Method handle constrain. */
export const setPenConstrain = (on?: boolean) => setStore('penConstrain', v => on ?? !v);

export const addElement = (element: DrawingElement) => {
    pushToHistory(); // Save state BEFORE adding
    setStore("elements", (els) => [...els, element]);
};

export const addChildNode = (parentId: string, opts: { recordHistory?: boolean; text?: string; select?: boolean; reflow?: boolean; animate?: boolean } = {}) => {
    const parent = store.elements.find(e => e.id === parentId);
    if (!parent) return;

    if (opts.recordHistory !== false) pushToHistory();
    const newId = generateId(parent.type);
    // Follow the configured spacing, so the slot a new node first appears in matches where the
    // reflow is about to put it (and is still sane when auto layout is off and this IS the slot).
    const hOffset = store.globalSettings.mindmapSpacing ?? 100;
    const vGap = Math.round(hOffset * 0.4);

    // Resolve branch color and depth-based stroke width
    const branch = getBranchInfo(parent.id, store.elements);

    // Check for existing children to avoid overlap
    const existingChildren = store.elements.filter(
        e => e.parentId === parent.id &&
        e.type !== 'organicBranch' && e.type !== 'arrow' && e.type !== 'line' && e.type !== 'bezier'
    );

    let childX = parent.x + parent.width + hOffset;
    let childY = parent.y;

    if (existingChildren.length > 0) {
        // Place below the last existing child
        const lastChild = existingChildren.reduce((a, b) => (a.y + a.height > b.y + b.height) ? a : b);
        childX = lastChild.x;
        childY = lastChild.y + lastChild.height + vGap;
    }

    // Inherit type-specific properties from parent (video, image)
    const typeSpecificProps: Partial<DrawingElement> = {};
    if (parent.type === 'video') {
        typeSpecificProps.videoURL = parent.videoURL;
        typeSpecificProps.videoEmbedURL = parent.videoEmbedURL;
        typeSpecificProps.videoPosterURL = parent.videoPosterURL;
        typeSpecificProps.videoPosterDataURL = parent.videoPosterDataURL;
        typeSpecificProps.videoProvider = parent.videoProvider;
        typeSpecificProps.videoAutoplay = parent.videoAutoplay;
        typeSpecificProps.videoLoop = parent.videoLoop;
        typeSpecificProps.videoMuted = parent.videoMuted ?? true;
        typeSpecificProps.videoLocked = false;
        typeSpecificProps.backgroundColor = parent.backgroundColor || '#1a1a2e';
    } else if (parent.type === 'image') {
        typeSpecificProps.dataURL = parent.dataURL;
        typeSpecificProps.mimeType = parent.mimeType;
        typeSpecificProps.backgroundColor = parent.backgroundColor || 'transparent';
    }

    const newElement: DrawingElement = {
        ...store.defaultElementStyles,
        // Inherit the parent's full visual style — fonts, text alignment/colour, fill, roundness,
        // shadow, gradient, appearance stack — so a new node matches the one it grew from. The cast
        // re-asserts the required style fields (snapshot returns them Partial); parent is a real
        // element, so they are all defined.
        ...(getStyleSnapshot(parent) as DrawingElement),
        strokeStyle: parent.strokeStyle || 'solid',
        // …then re-apply the depth-based branch tapering, which deliberately overrides the
        // inherited stroke colour/width/opacity to keep the mindmap's visual hierarchy.
        strokeColor: branch.color,
        strokeWidth: branch.strokeWidth,
        opacity: branch.opacity,

        id: newId,
        type: (parent.type === 'line' || parent.type === 'arrow') ? 'rectangle' : parent.type,
        x: childX,
        y: childY,
        width: parent.width > 0 ? parent.width : 100,
        height: parent.height > 0 ? parent.height : 60,
        layerId: store.activeLayerId,
        parentId: parent.id,
        text: "",
        ...(opts.text ? { containerText: opts.text } : {}),
        isCollapsed: false,
        angle: 0,
        seed: Math.floor(Math.random() * 2 ** 31),
        locked: false,
        link: null,
        ...typeSpecificProps,
    };

    // Compute organicBranch connector with proper S-curve control points
    const cStartX = parent.x + parent.width;
    const cStartY = parent.y + parent.height / 2;
    const childHeight = parent.height > 0 ? parent.height : 60;
    const cEndX = childX;
    const cEndY = childY + childHeight / 2;
    const cNX = Math.min(cStartX, cEndX), cNY = Math.min(cStartY, cEndY);
    const cNW = Math.abs(cEndX - cStartX), cNH = Math.abs(cEndY - cStartY);
    const cRSX = cStartX - cNX, cRSY = cStartY - cNY, cREX = cEndX - cNX, cREY = cEndY - cNY;
    const cDX = cREX - cRSX;

    const connector: DrawingElement = {
        ...store.defaultElementStyles,
        id: generateId('organicBranch'),
        type: 'organicBranch',
        x: cNX,
        y: cNY,
        width: cNW,
        height: cNH,
        layerId: store.activeLayerId,
        startBinding: { elementId: parent.id, gap: 0, position: 'right', focus: 0 },
        endBinding: { elementId: newId, gap: 0, position: 'left', focus: 0 },
        curveType: 'bezier',
        angle: 0,
        seed: Math.floor(Math.random() * 2 ** 31),
        roundness: null,
        locked: false,
        link: null,
        opacity: branch.opacity,
        renderStyle: parent.renderStyle,
        strokeColor: branch.color,
        backgroundColor: 'transparent',
        fillStyle: parent.fillStyle,
        strokeStyle: parent.strokeStyle,
        strokeWidth: branch.strokeWidth,
        roughness: parent.roughness,
        points: [cRSX, cRSY, cREX, cREY],
        controlPoints: [
            { x: cNX + cRSX + cDX * 0.5, y: cNY + cRSY },
            { x: cNX + cREX - cDX * 0.5, y: cNY + cREY }
        ]
    };

    const connectorId = connector.id;
    setStore("elements", els => [...els, newElement, connector]);

    // Movement sync: Add connector to boundElements of both nodes
    setStore("elements", e => e.id === parentId, "boundElements", b => [...(b || []), { id: connectorId, type: 'organicBranch' as const }]);
    setStore("elements", e => e.id === newId, "boundElements", b => [...(b || []), { id: connectorId, type: 'organicBranch' as const }]);

    // Snap connector endpoints to actual shape boundaries (important for non-rectangular shapes like cloud)
    refreshBoundLine(connectorId, () => store.elements, (id, upd) => updateElement(id, upd, false));

    if (opts.select !== false) setStore("selection", [newId]);
    // Auto-reflow the tree so the new node lands in a tidy slot (unless the caller
    // opts out — e.g. paste builds many nodes then lays out once at the end).
    if (opts.reflow !== false) relayoutMindmap(parent.id, { animate: opts.animate });
    return newId;
};

/**
 * Smart paste: turn an indented / bulleted text outline into a mindmap subtree
 * under `parentId`. Builds every node + connector in a single history step, then
 * runs the layout engine over the whole tree so the result is tidy (no auto-reflow
 * elsewhere, so this is the one place paste cleans up after itself). Returns the
 * ids of the created nodes (empty if the outline was trivial/single-line).
 */
export const pasteMindmapOutline = (parentId: string, outline: OutlineNode[]): string[] => {
    const parent = store.elements.find(e => e.id === parentId);
    if (!parent || outline.length === 0) return [];

    pushToHistory();
    const created: string[] = [];
    const build = (pId: string, nodes: OutlineNode[]) => {
        for (const n of nodes) {
            const id = addChildNode(pId, { recordHistory: false, text: n.text, select: false, reflow: false });
            if (!id) continue;
            created.push(id);
            if (n.children.length) build(id, n.children);
        }
    };
    build(parentId, outline);

    if (created.length === 0) return [];

    // Tidy the whole tree with its resolved direction (balanced by default) so the
    // pasted nodes match the layout auto-reflow uses — no jump on the next edit.
    // Done unconditionally (paste is an explicit bulk action), even if auto-layout
    // is toggled off.
    const rootId = findMindmapRoot(parentId);
    layoutMindmapTree(rootId, resolveMindmapDirection(rootId));

    setStore("selection", created);
    return created;
};

export const addSiblingNode = (siblingId: string, opts: { animate?: boolean } = {}) => {
    const sibling = store.elements.find(e => e.id === siblingId);
    if (!sibling) return;

    const parentId = sibling.parentId;
    if (!parentId) return;

    pushToHistory();
    const newId = generateId(sibling.type);
    // Dynamic spacing based on sibling height
    const vOffset = sibling.height + 40;

    // Resolve branch color — new sibling gets its own branch color from PALETTE
    const branch = getBranchInfo(parentId, store.elements);

    // Inherit type-specific properties from sibling (video, image)
    const siblingTypeProps: Partial<DrawingElement> = {};
    if (sibling.type === 'video') {
        siblingTypeProps.videoURL = sibling.videoURL;
        siblingTypeProps.videoEmbedURL = sibling.videoEmbedURL;
        siblingTypeProps.videoPosterURL = sibling.videoPosterURL;
        siblingTypeProps.videoPosterDataURL = sibling.videoPosterDataURL;
        siblingTypeProps.videoProvider = sibling.videoProvider;
        siblingTypeProps.videoAutoplay = sibling.videoAutoplay;
        siblingTypeProps.videoLoop = sibling.videoLoop;
        siblingTypeProps.videoMuted = sibling.videoMuted ?? true;
        siblingTypeProps.videoLocked = false;
    } else if (sibling.type === 'image') {
        siblingTypeProps.dataURL = sibling.dataURL;
        siblingTypeProps.mimeType = sibling.mimeType;
    }

    const newElement: DrawingElement = {
        ...store.defaultElementStyles,
        // Inherit the sibling's full visual style (fonts, text, fill, roundness, shadow, …) so a
        // new sibling matches its peers. Cast re-asserts required fields (see addChildNode).
        ...(getStyleSnapshot(sibling) as DrawingElement),
        strokeStyle: sibling.strokeStyle || 'solid',
        // …then re-apply depth-based branch tapering (stroke colour/width/opacity per hierarchy).
        strokeColor: branch.color,
        strokeWidth: branch.strokeWidth,
        opacity: branch.opacity,

        id: newId,
        type: sibling.type,
        x: sibling.x,
        y: sibling.y + vOffset,
        width: sibling.width,
        height: sibling.height,
        layerId: store.activeLayerId,
        parentId: parentId,
        text: "",
        isCollapsed: false,
        angle: 0,
        seed: Math.floor(Math.random() * 2 ** 31),
        locked: false,
        link: null,
        ...siblingTypeProps,
    };

    // Compute organicBranch connector from parent to new sibling
    const parentEl = store.elements.find(e => e.id === parentId);
    const cStartX = parentEl ? parentEl.x + parentEl.width : sibling.x - 150;
    const cStartY = parentEl ? parentEl.y + parentEl.height / 2 : sibling.y + vOffset + sibling.height / 2;
    const cEndX = sibling.x;
    const cEndY = sibling.y + vOffset + sibling.height / 2;
    const cNX = Math.min(cStartX, cEndX), cNY = Math.min(cStartY, cEndY);
    const cNW = Math.abs(cEndX - cStartX), cNH = Math.abs(cEndY - cStartY);
    const cRSX = cStartX - cNX, cRSY = cStartY - cNY, cREX = cEndX - cNX, cREY = cEndY - cNY;
    const cDX = cREX - cRSX;

    const connector: DrawingElement = {
        ...store.defaultElementStyles,
        id: generateId('organicBranch'),
        type: 'organicBranch',
        x: cNX,
        y: cNY,
        width: cNW,
        height: cNH,
        layerId: store.activeLayerId,
        startBinding: { elementId: parentId, gap: 0, position: 'right', focus: 0 },
        endBinding: { elementId: newId, gap: 0, position: 'left', focus: 0 },
        curveType: 'bezier',
        angle: 0,
        seed: Math.floor(Math.random() * 2 ** 31),
        roundness: null,
        locked: false,
        link: null,
        opacity: branch.opacity,
        renderStyle: sibling.renderStyle,
        strokeColor: branch.color,
        backgroundColor: 'transparent',
        fillStyle: sibling.fillStyle,
        strokeStyle: sibling.strokeStyle,
        strokeWidth: branch.strokeWidth,
        roughness: sibling.roughness,
        points: [cRSX, cRSY, cREX, cREY],
        controlPoints: [
            { x: cNX + cRSX + cDX * 0.5, y: cNY + cRSY },
            { x: cNX + cREX - cDX * 0.5, y: cNY + cREY }
        ]
    };

    const connectorId = connector.id;
    setStore("elements", els => [...els, newElement, connector]);

    // Movement sync: Add connector to boundElements of both nodes
    setStore("elements", e => e.id === parentId, "boundElements", b => [...(b || []), { id: connectorId, type: 'organicBranch' as const }]);
    setStore("elements", e => e.id === newId, "boundElements", b => [...(b || []), { id: connectorId, type: 'organicBranch' as const }]);

    // Snap connector endpoints to actual shape boundaries (important for non-rectangular shapes like cloud)
    refreshBoundLine(connectorId, () => store.elements, (id, upd) => updateElement(id, upd, false));

    setStore("selection", [newId]);
    relayoutMindmap(parentId, { animate: opts.animate });
    return newId;
};

export const toggleCollapseSelection = () => {
    if (store.selection.length === 0) return;
    pushToHistory();
    const affected = [...store.selection];
    setStore('elements',
        el => store.selection.includes(el.id),
        el => ({ isCollapsed: !el.isCollapsed })
    );
    // Reflow each affected tree so siblings close the gap (collapse) or open up (expand).
    // One shared animation channel, so only animate when a single tree is affected.
    const roots = new Set(affected.map(id => findMindmapRoot(id)));
    const animate = roots.size === 1;
    for (const r of roots) relayoutMindmap(r, { animate });
};

/**
 * Show/hide the floating Pathfinder strip. Sticky rather than modal: Pathfinder acts on a
 * selection you already have, so making it a mode you enter and leave would add an
 * enter/exit step to every operation. Pinned open, it survives selection changes.
 */
export const setShowPathfinderBar = (visible: boolean) =>
    updateGlobalSettings({ showPathfinderBar: visible });

export const togglePathfinderBar = () => {
    if (store.globalSettings.teachingMode) return !!store.globalSettings.showPathfinderBar;
    const next = !store.globalSettings.showPathfinderBar;
    updateGlobalSettings({ showPathfinderBar: next });
    return next;
};

// ── Teaching mode ────────────────────────────────────────────────────────────

/** Where the pro-surface preferences are parked while Teaching mode is on. */
const TEACHING_RESTORE_KEY = 'teachingModeRestore';

/**
 * Turn Teaching mode on or off.
 *
 * Design note — why this SNAPSHOTS the settings it switches off rather than reading around
 * them. `showDimensions` and `showPathfinderBar` are consulted at eleven render sites across
 * four files; gating every one on "…and not teaching mode" is eleven chances to miss one, and
 * a missed one is a leak in exactly the mode whose whole promise is that the clutter is gone.
 * Forcing the settings off instead means every existing check keeps working untouched.
 *
 * The cost of forcing them is that leaving the mode must not eat the user's preferences, so
 * the previous values are parked in localStorage — not just memory — and restored on the way
 * out. localStorage because the mode survives a reload: park it in a signal and a trainer who
 * refreshes mid-session loses the settings they had before the mode, with no way back to them.
 *
 * Transient state (an open Vector Tools panel, an armed Shape Builder, the Pen in hand) is
 * simply cancelled — it is not a preference, so there is nothing to restore.
 */
export const toggleTeachingMode = (on?: boolean) => {
    const next = on ?? !store.globalSettings.teachingMode;
    if (next === !!store.globalSettings.teachingMode) return next;

    if (next) {
        // Park the pro-surface preferences before forcing them off.
        try {
            localStorage.setItem(TEACHING_RESTORE_KEY, JSON.stringify({
                showDimensions: !!store.globalSettings.showDimensions,
                showPathfinderBar: !!store.globalSettings.showPathfinderBar,
            }));
        } catch { /* ignore — restore just falls back to "leave them off" */ }
        updateGlobalSettings({ teachingMode: true, showDimensions: false, showPathfinderBar: false });

        // Cancel the transient professional state, so entering the mode can never leave an
        // overlay armed that the mode has just hidden the only button for.
        setPanelOpen('vectorTools', false);
        setStore('shapeBuilderActive', false);
        setStore('cutToolActive', false);
        setStore('segmentDeleteActive', false);
        setStore('measureActive', false);
        setStore('dimensionToolActive', false);
        if (!isToolAllowed(store.selectedTool)) setSelectedTool('selection');
    } else {
        let restore: { showDimensions?: boolean; showPathfinderBar?: boolean } = {};
        try {
            const raw = localStorage.getItem(TEACHING_RESTORE_KEY);
            if (raw) restore = JSON.parse(raw) || {};
        } catch { /* ignore — absent or corrupt snapshot means "leave them off" */ }
        try { localStorage.removeItem(TEACHING_RESTORE_KEY); } catch { /* ignore */ }
        updateGlobalSettings({
            teachingMode: false,
            showDimensions: !!restore.showDimensions,
            showPathfinderBar: !!restore.showPathfinderBar,
        });
    }
    return next;
};

export const setShowCanvasProperties = (visible: boolean) => {
    setStore("showCanvasProperties", visible);
    if (visible) showPropertiesPanel();
};

/**
 * Select every element on the canvas. Shared by the Ctrl/Cmd+A shortcut and the
 * context menu (the latter gives keyboard-less tablets a "Select all" path).
 */
export const selectAll = () => {
    let els = store.elements;
    // Animation mode: only the current frame's cel contents exist right now.
    if (store.docType === 'animation' && store.animTimeline) {
        const vis = evaluateTimelineAt(store.animCurrentFrame, store.animTimeline, []).visible;
        els = els.filter(e => vis.has(e.id));
    }
    // Inside an isolated group, "all" means that group's members — selecting the
    // whole document would silently drag you back out of the group.
    const iso = store.isolatedGroupIds[store.isolatedGroupIds.length - 1];
    if (iso) els = els.filter(e => e.groupIds?.includes(iso));
    if (els.length === 0) { setStore('selection', []); return; }
    // Select-all is a pure "act on existing objects" command, so it must leave the user
    // able to act: dragging, resizing, marquee, control points and connector handles are
    // all gated on the selection tool (canvas.tsx pointer handlers, selection-renderer).
    // With a brush/shape tool still armed the selection is inert — it can't be grabbed,
    // it sits on the canvas while you keep drawing, and continuous tools never reassign
    // it, so it silently goes stale. Same convention as finishing a pen path/polyline or
    // placing an image. `lasso` is left alone — it is already selection-capable.
    if (store.selectedTool !== 'selection' && store.selectedTool !== 'lasso') {
        setSelectedTool('selection');
    }
    // After the tool switch: setSelectedTool clears the selection for drawing tools.
    setStore('selection', els.map(el => el.id));
};

/**
 * Deleting a node in a hierarchy takes its subtree — and the branches drawn to it — with it.
 *
 * Without this, `deleteElements` removed exactly the ids it was handed: a mid-tree node went
 * away and its children stayed on canvas, each now pointing at a `parentId` that resolved to
 * nothing (so `isElementHiddenByHierarchy` bailed out and they rendered as orphan roots),
 * while the parent→child `organicBranch` was still drawn to the empty space where the parent
 * used to be. The help doc has always promised "Delete — delete node and children".
 *
 * Only `organicBranch` connectors are swept up: they exist solely to draw a tree edge. Plain
 * arrows and lines bound to a deleted shape are a separate question and keep their current
 * behaviour.
 */
const withHierarchyDescendants = (ids: string[]): string[] => {
    const doomed = new Set(ids);
    for (const id of ids) {
        for (const d of getDescendants(id, store.elements)) doomed.add(d.id);
    }
    for (const el of store.elements) {
        if (el.type !== 'organicBranch' || doomed.has(el.id)) continue;
        const from = el.startBinding?.elementId, to = el.endBinding?.elementId;
        if ((from && doomed.has(from)) || (to && doomed.has(to))) doomed.add(el.id);
    }
    return [...doomed];
};

export const deleteElements = (rawIds: string[]) => {
    if (rawIds.length === 0) return;
    const ids = withHierarchyDescendants(rawIds);
    pushToHistory(); // Save state before deletion
    // Uncontain children of deleted pools
    const deletedPoolIds = new Set(
        ids.filter(id => {
            const el = store.elements.find(e => e.id === id);
            return el && el.type === 'bpmnPool';
        })
    );
    if (deletedPoolIds.size > 0) {
        store.elements.forEach(el => {
            if (el.poolContainerId && deletedPoolIds.has(el.poolContainerId)) {
                updateElement(el.id, { poolContainerId: null, poolLaneIndex: undefined }, false);
            }
        });
    }
    // Mindmap: remember surviving parents of deleted nodes so we can reflow their
    // trees (siblings close the gap) after the deletion.
    const deletedSet = new Set(ids);
    const survivingParents = new Set<string>();
    for (const id of ids) {
        const el = store.elements.find(e => e.id === id);
        if (el?.parentId && !deletedSet.has(el.parentId)) survivingParents.add(el.parentId);
    }

    // One batch: removing the elements and clearing the selection must not be observable
    // as two separate states. Between them the selection names elements that are gone, and
    // every reactive reader that pairs the two lists — the Fill & Stroke swatch, the
    // property panel, the selection overlay — sees a selection it cannot resolve. That gap
    // is what crashed the editor on Delete (see `paintColorIsMixed`).
    batch(() => {
        // Drop the dimension annotations of deleted elements, and free an end that was attached to
        // one. Before the elements go: a freed end stays where the shape had it.
        if (store.dimensionAnnotations.some(d => dimensionShapeIds(d).some(id => deletedSet.has(id)))) {
            setStore("dimensionAnnotations", (list) => withoutShapes(list, deletedSet, id => store.elements.find(e => e.id === id)));
        }
        setStore("elements", (els) => els.filter(el => !ids.includes(el.id)));
        setStore("selection", []); // Clear selection
    });

    // A focus id pointing at something just deleted: `focusBranchSet` already treats it as
    // focus-off so the canvas can't dim with no cause, but the flag has to go too or Shift+F
    // reads as "leave focus" and appears to do nothing.
    if (store.focusBranchId && deletedSet.has(store.focusBranchId)) setStore('focusBranchId', null);

    if (survivingParents.size > 0) {
        const roots = new Set([...survivingParents].map(id => findMindmapRoot(id)));
        const animate = roots.size === 1;
        for (const r of roots) relayoutMindmap(r, { animate });
    }

    disarmOrphanedMandalaSymmetry();
};

export const bringToFront = (ids: string[]) => {
    if (ids.length === 0) return;
    pushToHistory();
    setStore("elements", (els) => {
        const selected = els.filter(el => ids.includes(el.id));
        const others = els.filter(el => !ids.includes(el.id));
        return [...others, ...selected];
    });
};

export const sendToBack = (ids: string[]) => {
    if (ids.length === 0) return;
    pushToHistory();
    setStore("elements", (els) => {
        const selected = els.filter(el => ids.includes(el.id));
        const others = els.filter(el => !ids.includes(el.id));
        return [...selected, ...others];
    });
};

/**
 * Step a whole selection one position forward/backward in the stack.
 *
 * Three things this gets right that a per-element `moveElementZIndex` loop did
 * not:
 *  1. **One history entry** for the whole move (a 5-object selection used to
 *     need 5 undos).
 *  2. **No leapfrogging** — selected elements keep their relative order instead
 *     of swapping past each other and netting out to nothing.
 *  3. **Layer-aware, group-aware steps.** Paint order is layer order first, then
 *     array index (see the hit-test sort in selection-handler), so stepping past
 *     an element on another layer was an invisible no-op. We step only within
 *     each layer, and treat a group as a single unit so one press clears the
 *     whole group rather than nudging past one member at a time.
 */
export const moveSelectionZIndex = (ids: string[], direction: 'forward' | 'backward') => {
    if (ids.length === 0) return;
    const sel = new Set(ids);
    /** A group moves as one unit; everything else is its own unit. Inside an
     *  isolated group, its members restack individually. */
    const unitKeyOf = (el: DrawingElement) => unitGroupId(el, store.isolatedGroupIds) ?? el.id;

    let changed = false;
    const next = (() => {
        const els = store.elements;
        // Only layers holding part of the selection get restacked.
        const affected = new Set(els.filter(el => sel.has(el.id)).map(el => el.layerId));
        const perLayer = new Map<string | undefined, DrawingElement[]>();
        for (const el of els) {
            if (!affected.has(el.layerId)) continue;
            const bucket = perLayer.get(el.layerId);
            if (bucket) bucket.push(el); else perLayer.set(el.layerId, [el]);
        }

        const reordered = new Map<string | undefined, DrawingElement[]>();
        for (const [layerId, items] of perLayer) {
            // Bucket into units, keeping first-appearance order. Rebuilding from
            // units also makes a group contiguous in the stack, which is what
            // "the group is one object" means for z-order.
            const units = new Map<string, DrawingElement[]>();
            for (const el of items) {
                const k = unitKeyOf(el);
                const u = units.get(k);
                if (u) u.push(el); else units.set(k, [el]);
            }
            const order = [...units.keys()];
            const isSel = (k: string) => units.get(k)!.some(el => sel.has(el.id));

            if (direction === 'forward') {
                for (let i = order.length - 2; i >= 0; i--) {
                    if (isSel(order[i]) && !isSel(order[i + 1])) {
                        [order[i], order[i + 1]] = [order[i + 1], order[i]];
                        changed = true;
                    }
                }
            } else {
                for (let i = 1; i < order.length; i++) {
                    if (isSel(order[i]) && !isSel(order[i - 1])) {
                        [order[i], order[i - 1]] = [order[i - 1], order[i]];
                        changed = true;
                    }
                }
            }
            reordered.set(layerId, order.flatMap(k => units.get(k)!));
        }

        if (!changed) return els;
        // Splice each rebuilt layer back into the slots its elements occupied,
        // leaving untouched layers exactly where they were.
        const cursors = new Map<string | undefined, number>();
        return els.map(el => {
            if (!affected.has(el.layerId)) return el;
            const i = cursors.get(el.layerId) ?? 0;
            cursors.set(el.layerId, i + 1);
            return reordered.get(el.layerId)![i];
        });
    })();

    if (!changed) return;
    pushToHistory();
    setStore("elements", next);
    bumpDirtyRevision();
};

/**
 * Drop a block of objects immediately above or below another — the object
 * tree's drag-to-reorder.
 *
 * `store.elements` is bottom-to-top, so "above" (nearer the viewer) means a
 * LATER index; the tree displays reversed, which is why the panel's "up" is
 * this function's "above". The dragged ids move as one block in their existing
 * relative order, so dragging a group keeps its internal stacking and lands
 * contiguous.
 */
export const moveElementsNextTo = (ids: string[], targetId: string, place: 'above' | 'below') => {
    const moving = new Set(ids);
    if (moving.size === 0 || moving.has(targetId)) return;
    const target = store.elements.find(e => e.id === targetId);
    if (!target) return;

    // Compute first, then push history, then commit — pushing after the mutation
    // would snapshot the NEW state and make undo a no-op.
    const els = store.elements;
    const block = els.filter(e => moving.has(e.id));
    if (block.length === 0) return;
    const rest = els.filter(e => !moving.has(e.id));
    const at = rest.findIndex(e => e.id === targetId);
    if (at === -1) return;
    const insertAt = place === 'above' ? at + 1 : at;
    const next = [...rest.slice(0, insertAt), ...block, ...rest.slice(insertAt)];

    // Dropped back where it came from — most accidental drags — so no history entry.
    if (!next.some((e, i) => e.id !== els[i]?.id)) return;

    pushToHistory();
    setStore('elements', next);
    bumpDirtyRevision();
};

export const updateGlobalTickerState = () => {
    const hasFlow = store.elements.some(el => el.flowAnimation);
    animationEngine.setForceTicker(hasFlow);
};

/**
 * When a font-affecting property (size/family/spacing/weight/style) changes on a
 * standalone text/richtext element, the element's box must re-fit the glyphs —
 * otherwise the selection/hit rect stays at the old size while the text renders
 * huge, making it hard to select and breaking resize. Mirrors the sizing logic in
 * commitText (utils/tool-handlers/text-editing-handler.ts). Only runs when the
 * caller hasn't already supplied an explicit width/height in the same patch (e.g.
 * setElementTransform, which sizes the box itself).
 */
const FONT_METRIC_KEYS = ['fontSize', 'fontFamily', 'letterSpacing', 'fontWeight', 'fontStyle', 'fontStretch', 'textScaleX', 'allCaps', 'smallCaps', 'fontKerning', 'paragraphIndent', 'paragraphSpaceAfter'] as const;
/**
 * Does this patch require re-fitting a text box? True when it changes font metrics or flips the
 * auto-size mode (switching to auto-width must shrink the box onto the text, since the renderer
 * stops wrapping and a stale box would otherwise overflow) — but never when the caller already
 * supplied an explicit size (e.g. setElementTransform, which sizes the box itself).
 * Single source of truth: updateElement uses this as its cheap gate before the O(n) element
 * lookup, and autoSizeTextUpdates re-checks it. Keep the two from drifting apart.
 */
const needsTextRefit = (updates: Partial<DrawingElement>) =>
    !('width' in updates) && !('height' in updates) &&
    (FONT_METRIC_KEYS.some(k => k in updates) || 'autoResize' in updates);

const autoSizeTextUpdates = (el: DrawingElement, updates: Partial<DrawingElement>): Partial<DrawingElement> => {
    if (el.type !== 'text' && el.type !== 'richtext') return updates;
    if (!needsTextRefit(updates)) return updates;
    const merged = { ...el, ...updates } as DrawingElement;
    const text = merged.text || '';
    if (!text) return updates;
    const fontSize = merged.fontSize || 28;
    if (merged.verticalText) {
        const v = measureVerticalText(merged);
        return { ...updates, width: Math.round(v.width), height: Math.round(v.height) };
    }
    // Horizontal scale stretches the laid-out text to fill the box, so the box is the natural
    // width times the scale, and wrapping happens in the unscaled width.
    const sx = merged.textScaleX && merged.textScaleX > 0 ? merged.textScaleX : 1;
    // Rich text with a first-line indent or space after paragraphs (null otherwise).
    const para = richParagraphSizing(merged, text);
    if (merged.autoResize) {
        const width = (Math.max(measureMaxLineWidth(merged) + 8, fontSize) + (para?.extraWidth ?? 0)) * sx;
        const lineCount = Math.max(1, text.split('\n').length);
        const height = Math.max(lineCount * lineHeightPx(fontSize, merged), lineHeightPx(fontSize, merged)) + (para?.extraHeight ?? 0);
        return { ...updates, width, height };
    }
    // Fixed-width (drag-placed): keep width, re-flow height for the new metrics.
    const width = el.width || 200;
    if (para) return { ...updates, height: Math.max(para.heightForWidth(width / sx), lineHeightPx(fontSize, merged)) };
    const height = Math.max(measureWrappedTextHeight(caseText(merged, text), width / sx, fontSize, merged.fontFamily, merged.letterSpacing, merged.lineHeight), lineHeightPx(fontSize, merged));
    return { ...updates, height };
};

/**
 * Re-fit a text box once the face it was just measured in has actually loaded.
 *
 * A re-fit measures synchronously, and a weight or width nobody has drawn yet isn't loaded: the
 * canvas measures with the nearest face it HAS (Regular), and that width is saved with the box.
 * Only 400/700 are preloaded at boot (utils/font-loading.ts), so picking Light or Black from the
 * Style menu sized the box for Regular. Load the face, then fit again — sizing only, no undo step
 * (the change that caused it already recorded one).
 */
const refitWhenFontLoads = (id: string, merged: DrawingElement) => {
    const fonts = typeof document !== 'undefined' ? (document as any).fonts : null;
    if (!fonts?.load) return;
    const spec = getFontString(merged);
    // No `fonts.check()` shortcut: Chromium answers true for a face that is still UNLOADED
    // (measured: Poppins 100 "unloaded", check → true, measureText 297.7px from a fallback font
    // vs 368px once loaded). `load()` resolves at once for a face that is already there, and the
    // re-fit below only writes when the size actually changes. The text is passed so the faces
    // for its own unicode-range subsets are the ones loaded.
    fonts.load(spec, merged.text || undefined).then(() => {
        const cur = store.elements.find(e => e.id === id);
        // Only if the font is still the one that was requested.
        if (!cur || getFontString(cur) !== spec) return;
        const fit = autoSizeTextUpdates(cur, { fontFamily: cur.fontFamily });
        const size: Partial<DrawingElement> = {};
        if (fit.width !== undefined && Math.abs(fit.width - cur.width) > 0.5) size.width = fit.width;
        if (fit.height !== undefined && Math.abs(fit.height - cur.height) > 0.5) size.height = fit.height;
        if (Object.keys(size).length) setStore('elements', (e) => e.id === id, size);
    }).catch(() => { /* the font can't load; the fallback metrics are the right ones then */ });
};

// ── Repeat on Similar: remember the last style edit ──────────────────────────────────────
/** The keys Copy Style / Paste Style carry: what "style" means for Repeat on Similar. */
const STYLE_KEYS = new Set(Object.keys(getStyleSnapshot({} as DrawingElement)));
/**
 * The last style edit: the element edited first in that undo step, and its style just before.
 * Repeat on Similar compares that with the element's style now to know what changed, and uses
 * the "before" style to find the similar objects. Several updates in one step (a slider, or the
 * same change on a multi-selection) count as one edit.
 */
let lastStyleEdit: { id: string; step: number; type: string; before: Partial<DrawingElement> } | null = null;
let repeatingOnSimilar = false;
const noteStyleEdit = (id: string, updates: Partial<DrawingElement>) => {
    if (repeatingOnSimilar) return;
    let touches = false;
    for (const k in updates) if (STYLE_KEYS.has(k)) { touches = true; break; }
    if (!touches) return;
    // A counter, not `undoStackLength`: the length stops at the depth cap (50), after which
    // every new edit looked like the same step and Repeat on Similar kept a stale edit.
    const step = historyStep();
    if (lastStyleEdit && lastStyleEdit.step === step) return;
    const el = store.elements.find(e => e.id === id);
    if (el) {
        lastStyleEdit = { id, step, type: el.type, before: getStyleSnapshot(el) };
        recordRepeat({ kind: 'style' });
    }
};
const styleKey = (v: unknown) => JSON.stringify(v ?? null);

/** What Repeat on Similar would do now: the style keys that changed and the objects it applies to. */
export const repeatOnSimilarPlan = (): { changes: Partial<DrawingElement>; ids: string[] } | null => {
    const edit = lastStyleEdit;
    const el = edit && store.elements.find(e => e.id === edit.id);
    if (!edit || !el) return null;
    const now = getStyleSnapshot(el) as Record<string, unknown>;
    const before = edit.before as Record<string, unknown>;
    const changes: Record<string, unknown> = {};
    for (const k of STYLE_KEYS) if (styleKey(now[k]) !== styleKey(before[k])) changes[k] = now[k];
    if (!Object.keys(changes).length) return null;
    const want = styleKey(before);
    const hidden = new Set(store.layers.filter(l => !l.visible).map(l => l.id));
    const ids = store.elements
        .filter(e => e.id !== el.id && e.type === edit.type && !e.locked && !hidden.has(e.layerId!)
            && styleKey(getStyleSnapshot(e)) === want)
        .map(e => e.id);
    return { changes: changes as Partial<DrawingElement>, ids };
};

/**
 * Repeat (Ctrl+R) for a style change: apply the last style edit's changes to `ids`, without
 * that counting as a new edit (so pressing Repeat again keeps repeating the same change).
 * Opens one undo step, and only when something changes. Returns how many objects changed.
 */
export const applyLastStyleEditTo = (ids: string[]): number => {
    const plan = repeatOnSimilarPlan();
    if (!plan) return 0;
    let n = 0;
    repeatingOnSimilar = true;
    try {
        for (const id of ids) {
            const el = store.elements.find(e => e.id === id);
            if (!el || el.locked) continue;
            const diff: Record<string, unknown> = {};
            for (const [k, v] of Object.entries(plan.changes)) if (styleKey((el as any)[k]) !== styleKey(v)) diff[k] = v;
            if (!Object.keys(diff).length) continue;
            if (n === 0) pushToHistory();
            updateElement(id, diff as Partial<DrawingElement>);
            n++;
        }
    } finally { repeatingOnSimilar = false; }
    return n;
};

/** Whether the last style edit can still be repeated (its object exists and it changed something). */
export const hasRepeatableStyleEdit = (): boolean => repeatOnSimilarPlan() !== null;

/**
 * Repeat on Similar: apply the last style edit to every other object that looked the way the
 * edited one did before it (same type, same style), in one undo step. Recolour one blue box red,
 * and every other blue box turns red. Only style is repeated (what Copy Style carries); moves and
 * resizes are not, as copying positions would pile the shapes up (Transform Again repeats
 * those). Returns the ids changed.
 */
export const repeatOnSimilar = (): string[] => {
    const plan = repeatOnSimilarPlan();
    if (!plan) { showToast('Repeat on Similar: change the style of an object first', 'info'); return []; }
    if (!plan.ids.length) { showToast('Repeat on Similar: no other object looks like that one did', 'info'); return []; }
    pushToHistory();
    repeatingOnSimilar = true;
    try { for (const id of plan.ids) updateElement(id, plan.changes); }
    finally { repeatingOnSimilar = false; }
    showToast(`Repeat on Similar: ${plan.ids.length} object${plan.ids.length === 1 ? '' : 's'}`, 'success');
    return plan.ids;
};

export const updateElement = (id: string, updates: Partial<DrawingElement>, recordHistory = false) => {
    if (recordHistory) pushToHistory();
    noteStyleEdit(id, updates);

    // If updating text on a richtext element via property panel (without richText), clear richText formatting
    if ('text' in updates && !('richText' in updates)) {
        const el = store.elements.find(e => e.id === id);
        if (el?.type === 'richtext') {
            updates = { ...updates, richText: undefined };
        }
    }

    // Editing fill/stroke colour directly breaks the global-swatch link (unless
    // the swatch id is being set in the same patch, i.e. applySwatch).
    if ('backgroundColor' in updates && !('fillSwatchId' in updates)) updates = { ...updates, fillSwatchId: undefined };
    if ('strokeColor' in updates && !('strokeSwatchId' in updates)) updates = { ...updates, strokeSwatchId: undefined };

    // A shape's text with no colour of its own is drawn in the shape's stroke colour, so restyling
    // the shape used to recolour its text too ("fill and stroke should not affect the fonts").
    // Pin the text to the colour it shows right now, the moment the stroke changes; after that
    // only the text colour control moves it. Text elements are excluded: for them strokeColor IS
    // the text colour.
    if ('strokeColor' in updates && !('textColor' in updates)) {
        const el = store.elements.find(e => e.id === id);
        const hasText = !!el && (!!el.containerText || !!(el.richContainerText && el.richContainerText.length));
        if (el && hasText && el.type !== 'text' && el.type !== 'richtext'
            && !paintedColor(el.textColor) && el.strokeColor !== updates.strokeColor) {
            updates = { ...updates, textColor: paintedColor(el.strokeColor) ? el.strokeColor : '#000000' };
        }
    }

    // Re-fit a text element's box when its font metrics change or its auto-size mode flips
    // (keeps the selection/hit rect matched to the rendered glyphs).
    if (needsTextRefit(updates)) {
        const el = store.elements.find(e => e.id === id);
        if (el) {
            updates = autoSizeTextUpdates(el, updates);
            if (el.type === 'text' || el.type === 'richtext') refitWhenFontLoads(id, { ...el, ...updates } as DrawingElement);
        }
    }

    setStore("elements", (el) => el.id === id, updates);
    // Bump the coarse "something changed" counter so the canvas's big redraw
    // effect can subscribe to a single signal instead of iterating every
    // element × 80+ properties on each mutation. On iPad with Apple Pencil
    // writing at ~120 Hz, that iteration was the dominant per-frame cost.
    bumpDirtyRevision();
    if ('flowAnimation' in updates) {
        updateGlobalTickerState();
    }
    // When arrowAnchorAlign changes, refresh all bound connectors
    if ('arrowAnchorAlign' in updates) {
        const el = store.elements.find(e => e.id === id);
        if (el?.boundElements) {
            for (const b of el.boundElements) {
                refreshBoundLine(b.id, () => store.elements, (bid, upd) => updateElement(bid, upd, false));
            }
        }
    }
};

export const updateAnimation = (elementId: string, animationId: string, updates: Partial<ElementAnimation>, recordHistory = false) => {
    if (recordHistory) pushToHistory();
    setStore("elements",
        (el) => el.id === elementId,
        "animations",
        (anim: ElementAnimation) => anim.id === animationId,
        updates
    );
};

export const reorderAnimation = (elementId: string, animationId: string, direction: 'up' | 'down', recordHistory = true) => {
    const el = store.elements.find(e => e.id === elementId);
    if (!el || !el.animations) return;

    const animations = [...el.animations];
    const index = animations.findIndex(a => a.id === animationId);
    if (index === -1) return;

    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= animations.length) return;

    if (recordHistory) pushToHistory();

    const [removed] = animations.splice(index, 1);
    animations.splice(newIndex, 0, removed);

    setStore("elements", (e) => e.id === elementId, "animations", animations);
};

export const moveSelectedElements = (dx: number, dy: number, recordHistory = false) => {
    if (store.selection.length === 0) return;
    if (recordHistory) pushToHistory();

    setStore("elements", (el) => store.selection.includes(el.id), (el) => ({
        x: el.x + dx,
        y: el.y + dy,
        // A curve's control points are absolute; they move with it, as a mouse drag does (#489).
        ...(el.controlPoints ? { controlPoints: el.controlPoints.map(cp => ({ x: cp.x + dx, y: cp.y + dy })) } : {}),
    }));
    // Remember as the replayable transform for Transform Again (Ctrl+Shift+D), and for Repeat.
    recordTransform({ dx, dy });
    recordRepeat({ kind: 'move', dx, dy });
    bumpDirtyRevision();
};

export const setViewState = (updates: Partial<ViewState>) => {
    setStore("viewState", (vs) => ({ ...vs, ...updates }));
};

// ─── Canvas (view) rotation ──────────────────────────────────────────────
// Rotation is a screen-space spin of the whole canvas about the viewport
// centre (Procreate-style), for comfortable freehand sketching on large
// illustrations. It is orthogonal to pan/zoom: panX/panY/scale are untouched,
// only `rotation` changes, and the render + input chokepoints pivot about the
// viewport centre — so the world point under the screen centre stays put.
const TAU = Math.PI * 2;
const ROTATION_SNAP_RAD = (2 * Math.PI) / 180; // snap to 0 within ±2°

// Wrap to (-π, π] so the readout and snap behave near the 0/360 seam.
export const normalizeRotation = (r: number): number => {
    r = r % TAU;
    if (r > Math.PI) r -= TAU;
    else if (r <= -Math.PI) r += TAU;
    return r;
};

/** Rotate the canvas view by `deltaRadians` about the viewport centre. */
export const rotateView = (deltaRadians: number) => {
    let next = normalizeRotation((store.viewState.rotation || 0) + deltaRadians);
    if (Math.abs(next) < ROTATION_SNAP_RAD) next = 0; // gentle detent at upright
    setViewState({ rotation: next });
};

/** Snap the canvas view back to upright (rotation 0). No-op if already upright. */
export const resetRotation = () => {
    if (!store.viewState.rotation) return;
    setViewState({ rotation: 0 });
};

/**
 * The full viewport transform incl. the rotation pivot, in CANVAS-LOCAL px, for DOM that sits
 * inside the canvas container and positions itself with worldToScreen(). The pivot is the
 * drawing area's centre (canvas.tsx rotates about canvasRef.width/2). It is NOT window space:
 * anything `position: fixed` to the window must use overlay-transform's worldToWindow (#494).
 * Reads store.viewState fields so callers stay reactive.
 */
export const currentViewport = () => {
    const c = viewCentreLocal();
    return {
        scale: store.viewState.scale,
        panX: store.viewState.panX,
        panY: store.viewState.panY,
        rotation: store.viewState.rotation,
        centerX: c.x,
        centerY: c.y,
    };
};

let pendingCursorPos: { x: number; y: number } | null = null;
let cursorRafId: number | null = null;

export const setCursorPosition = (pos: { x: number; y: number }) => {
    pendingCursorPos = pos;
    if (cursorRafId === null) {
        cursorRafId = requestAnimationFrame(() => {
            if (pendingCursorPos) {
                setStore("cursorPosition", pendingCursorPos);
                pendingCursorPos = null;
            }
            cursorRafId = null;
        });
    }
};

/** The Select tool group's shapes: rectangle marquee, ellipse marquee, freehand lasso,
 *  polygon lasso (click to click) and Magic Wand (click an object, get its look-alikes). */
export type SelectVariant = 'box' | 'ellipse' | 'lasso' | 'polygon' | 'wand';
export const SELECT_VARIANTS: SelectVariant[] = ['box', 'ellipse', 'lasso', 'polygon', 'wand'];

/** Pick a shape from the Select group: switches to the Select or Lasso tool and sets the shape. */
export const setSelectVariant = (v: SelectVariant) => {
    const tool = v === 'lasso' || v === 'polygon' ? 'lasso' : 'selection';
    setSelectedTool(tool);
    if (store.selectedTool === tool) setStore('selectVariant', v);   // refused (Teaching mode): leave it
};

export const setSelectedTool = (tool: ToolType) => {
    // Teaching mode: one guard here covers every route to a hidden tool at once — the
    // keyboard shortcuts (P, Shift+M and the rest are bound app-wide), the command
    // palette, the scripting API and any menu that slipped through. Hiding buttons alone
    // would leave the shortcuts live, and a trainee who fat-fingers P would land in the
    // vector Pen with no visible way back out.
    if (!isToolAllowed(tool)) {
        showToast('That tool is off in Teaching mode — turn the mode off in View to use it', 'info');
        return;
    }

    // 0. Picking any tool exits the transient (blocking) overlay modes — otherwise their
    //    full-screen overlay keeps intercepting the canvas and the user feels stuck.
    exitAllToolModes();

    // 1. Save current tool's styles
    const currentTool = store.selectedTool;
    if (currentTool !== 'selection' && currentTool !== 'lasso') {
        const currentStyles = JSON.parse(JSON.stringify(store.defaultElementStyles));
        setStore('toolStyles', currentTool, currentStyles);
    }

    // 2. Switch tool and reset lock
    setStore('selectedTool', tool);
    // The plain variant of the Select group; setSelectVariant sets the others after this.
    setStore('selectVariant', tool === 'lasso' ? 'lasso' : 'box');
    setStore('toolLocked', false);
    // The Pen's "continue from here" ring belongs to the Pen only — leaving the tool must
    // take it with it, or it hangs on the canvas over whatever the next tool is doing.
    if (tool !== 'path') { setStore('penResumeHint', null); setStore('penCloseHint', null); setStore('penEditHint', null); }
    // Picking the Pen with ONE path selected keeps it selected, as Illustrator does: that is how
    // the Pen's add/delete-anchor clicks know which path they edit (pen-edit-target.ts). Any
    // other selection is still cleared; starting a new path clears this one too.
    const keepPenTarget = tool === 'path' && store.selection.length === 1
        && store.elements.find(e => e.id === store.selection[0])?.type === 'path';
    if (tool !== 'selection' && tool !== 'lasso' && tool !== 'pan' && tool !== 'eraser' && !keepPenTarget) {
        setStore('selection', []);
    }

    // 3. Restore new tool's styles (if they exist)
    if (tool !== 'selection' && tool !== 'lasso') {
        const savedStyles = store.toolStyles[tool];
        if (savedStyles) {
            updateDefaultStyles(savedStyles);
        }
        // If no saved styles, we keep the current defaults (inheritance behavior)
    }

    // Adjust default styles based on tool (Tool-specific hard overrides)
    if (tool === 'arrow') {
        updateDefaultStyles({ endArrowhead: 'arrow' });
    } else if (tool === 'line' || tool === 'polyline') {
        updateDefaultStyles({ endArrowhead: null });
    }

    if (tool === 'starPerson' || tool === 'scroll' || tool === 'wavyDivider' || tool === 'doubleBanner' ||
        tool === 'lightbulb' || tool === 'signpost' || tool === 'burstBlob' ||
        tool === 'browserWindow' || tool === 'mobilePhone' || tool === 'ghostButton' || tool === 'inputField') {
        updateDefaultStyles({ autoResize: false });
    } else {
        updateDefaultStyles({ autoResize: false });
    }

    // NOTE: picking a drawing tool deliberately does NOT open the Properties panel.
    // During long brainstorming sessions the panel popping up on every tool switch
    // steals canvas space and attention. It opens only on an explicit request —
    // the toolbar Properties button / shortcut (togglePropertyPanel) or a
    // right-click on a tool group — and stays open once the user has docked it.
};

/**
 * Change the tool the app opens with, and switch to it right away so the
 * toolbar reflects the choice instead of waiting for a reload.
 *
 * Switching means moving `selectedPenType` too when the choice is a pen: the
 * pen group's toolbar button renders that signal, so updating only
 * `selectedTool` leaves the wrong pen showing as active.
 */
export const setDefaultTool = (tool: DefaultToolChoice) => {
    updateGlobalSettings({ defaultTool: tool });
    if (tool !== 'selection') setStore('selectedPenType', tool);
    setSelectedTool(tool);
};

/**
 * Should finishing a shape / a text edit throw the tool away and go back to Select?
 *
 * Only when the user has explicitly turned `keepToolActive` off and the tool is not pinned.
 * One predicate so every finish-path answers this the same way — the draw handler and both
 * text overlays used to each spell out their own `!store.toolLocked` test and could drift.
 */
export const shouldRevertToSelect = (): boolean =>
    !store.toolLocked && store.globalSettings.keepToolActive === false;

export const setToolLocked = (locked: boolean) => {
    setStore('toolLocked', locked);
};

// Keys that are persisted in the settings dialog
const SETTINGS_KEYS = ['fontFamily', 'fontSize', 'strokeColor', 'backgroundColor', 'strokeWidth', 'renderStyle', 'opacity'] as const;

export const updateDefaultStyles = (updates: Partial<DrawingElement>) => {
    setStore("defaultElementStyles", (s) => ({ ...s, ...updates }));
    // Persist user-configurable settings to localStorage
    const hasSettingsKey = SETTINGS_KEYS.some(k => k in updates);
    if (hasSettingsKey) {
        try {
            const current = store.defaultElementStyles;
            const toSave: Record<string, any> = {};
            for (const key of SETTINGS_KEYS) {
                if (current[key] !== undefined) toSave[key] = current[key];
            }
            localStorage.setItem('defaultElementStyles', JSON.stringify(toSave));
        } catch { /* ignore storage errors */ }
    }
};

export const resetDefaultStyles = () => {
    const builtinDefaults: Partial<DrawingElement> = {
        strokeColor: '#000000',
        backgroundColor: 'transparent',
        fillStyle: 'solid',
        strokeWidth: 4,
        strokeStyle: 'solid',
        roughness: 0,
        renderStyle: 'architectural',
        opacity: 100,
        fontSize: 28,
        fontFamily: 'hand-drawn',
        // A mode with its own text defaults (Pro Vector) resets to those.
        ...(modeTextDefaults() as Partial<DrawingElement> | undefined),
    };
    setStore("defaultElementStyles", (s) => ({ ...s, ...builtinDefaults }));
    try { localStorage.removeItem('defaultElementStyles'); } catch { /* ignore */ }
    // Keep the mode's font across a restart: with nothing stored, startup would load the
    // built-in one, which belongs to the other modes.
    const modeText = modeTextDefaults();
    if (modeText) updateDefaultStyles(modeText as Partial<DrawingElement>);
};

export const updateGlobalSettings = (updates: Partial<GlobalSettings>) => {
    // Normalise before anything else. This function writes the store first and persists
    // afterwards, so clamping only at the persistence step would leave the in-memory value
    // and localStorage disagreeing until the next reload.
    if (updates.historyDepth !== undefined) {
        updates = { ...updates, historyDepth: clampHistoryDepth(updates.historyDepth) };
    }
    for (const kind of ['normal', 'large', 'fine'] as const) {
        const key = NUDGE_KEYS[kind];
        if (updates[key] !== undefined) {
            const v = clampNudge(updates[key], kind);
            updates = { ...updates, [key]: v };
            try { localStorage.setItem(key, String(v)); } catch { /* ignore */ }
        }
    }
    setStore("globalSettings", (s) => ({ ...s, ...updates }));

    // Sync renderStyle to default styles and all cached tool styles
    if (updates.renderStyle) {
        updateDefaultStyles({ renderStyle: updates.renderStyle });
        // Propagate to all cached per-tool styles so switching tools doesn't revert
        for (const tool of Object.keys(store.toolStyles)) {
            if ((store.toolStyles as any)[tool]?.renderStyle !== undefined) {
                setStore('toolStyles', tool as any, 'renderStyle' as any, updates.renderStyle);
            }
        }
    }

    // Persist palette across reloads even when no document is saved.
    if (updates.colorPalette !== undefined) {
        try { localStorage.setItem('colorPalette', updates.colorPalette); } catch { /* ignore */ }
    }
    // Persist input-behaviour toggles independently of any saved document.
    if (updates.smartShape !== undefined) {
        try { localStorage.setItem('smartShape', updates.smartShape ? '1' : '0'); } catch { /* ignore */ }
    }
    if (updates.pencilOnly !== undefined) {
        try { localStorage.setItem('pencilOnly', updates.pencilOnly ? '1' : '0'); } catch { /* ignore */ }
    }
    if (updates.penPressure !== undefined) {
        try { localStorage.setItem('penPressure', updates.penPressure ? '1' : '0'); } catch { /* ignore */ }
    }
    if (updates.showDimensions !== undefined) {
        try { localStorage.setItem('showDimensions', updates.showDimensions ? '1' : '0'); } catch { /* ignore */ }
    }
    if (updates.teachingMode !== undefined) {
        try { localStorage.setItem('teachingMode', updates.teachingMode ? '1' : '0'); } catch { /* ignore */ }
    }
    if (updates.devMode !== undefined) {
        try { localStorage.setItem('devMode', updates.devMode ? '1' : '0'); } catch { /* ignore */ }
    }
    if (updates.defaultTool !== undefined) {
        try { localStorage.setItem('defaultTool', updates.defaultTool); } catch { /* ignore */ }
    }
    if (updates.keepToolActive !== undefined) {
        try { localStorage.setItem('keepToolActive', updates.keepToolActive ? '1' : '0'); } catch { /* ignore */ }
    }
    if (updates.pointerStyle !== undefined) {
        try { localStorage.setItem('pointerStyle', updates.pointerStyle); } catch { /* ignore */ }
    }
    if (updates.toolbarDock !== undefined) {
        try { localStorage.setItem('toolbarDock', updates.toolbarDock); } catch { /* ignore */ }
    }
    if (updates.fillShapeMode !== undefined) {
        try { localStorage.setItem('fillShapeMode', updates.fillShapeMode ? '1' : '0'); } catch { /* ignore */ }
    }
    if (updates.showPathfinderBar !== undefined) {
        try { localStorage.setItem('showPathfinderBar', updates.showPathfinderBar ? '1' : '0'); } catch { /* ignore */ }
    }
    if (updates.penStabilization !== undefined) {
        try { localStorage.setItem('penStabilization', String(updates.penStabilization)); } catch { /* ignore */ }
    }
    if (updates.mindmapAutoLayout !== undefined) {
        try { localStorage.setItem('mindmapAutoLayout', updates.mindmapAutoLayout ? '1' : '0'); } catch { /* ignore */ }
    }
    if (updates.mindmapLayoutDirection !== undefined) {
        try { localStorage.setItem('mindmapLayoutDirection', updates.mindmapLayoutDirection); } catch { /* ignore */ }
    }
    if (updates.mindmapSpacing !== undefined) {
        try { localStorage.setItem('mindmapSpacing', String(updates.mindmapSpacing)); } catch { /* ignore */ }
    }
    if (updates.mindmapLeafSpacing !== undefined) {
        try { localStorage.setItem('mindmapLeafSpacing', String(updates.mindmapLeafSpacing)); } catch { /* ignore */ }
    }
    if (updates.toolbarVertical !== undefined) {
        try { localStorage.setItem('toolbarVertical', updates.toolbarVertical ? '1' : '0'); } catch { /* ignore */ }
    }
    if (updates.toolbarWrap !== undefined) {
        try { localStorage.setItem('toolbarWrap', String(updates.toolbarWrap)); } catch { /* ignore */ }
    }
    if (updates.timelapseAutoRecord !== undefined) {
        try { localStorage.setItem('timelapseAutoRecord', updates.timelapseAutoRecord ? '1' : '0'); } catch { /* ignore */ }
    }
    if (updates.timelapseCaptureWidth !== undefined) {
        try { localStorage.setItem('timelapseCaptureWidth', String(updates.timelapseCaptureWidth)); } catch { /* ignore */ }
    }
    if (updates.timelapseTargetDuration !== undefined) {
        try { localStorage.setItem('timelapseTargetDuration', String(updates.timelapseTargetDuration)); } catch { /* ignore */ }
    }
    if (updates.historyDepth !== undefined) {
        try { localStorage.setItem('historyDepth', String(updates.historyDepth)); } catch { /* ignore */ }
    }
    if (updates.bleed !== undefined) {
        try { localStorage.setItem('bleed', String(updates.bleed)); } catch { /* ignore */ }
    }
};

/** Set the print bleed margin (px) drawn around artboards; >0 also shows crop marks. */
export const setBleed = (px: number) => { updateGlobalSettings({ bleed: Math.max(0, px) }); bumpDirtyRevision(); };

// Remembered strength so the quick toggle can restore the user's last setting
// when flipping stabilization back on. Seeded from the persisted value.
let lastStabilizationStrength = (() => {
    const v = store.globalSettings.penStabilization ?? 0;
    return v > 0 ? v : 0.5;
})();

/** Flip stroke stabilization on/off, remembering the last non-zero strength. */
export const togglePenStabilization = () => {
    const cur = store.globalSettings.penStabilization ?? 0;
    if (cur > 0) {
        lastStabilizationStrength = cur;
        updateGlobalSettings({ penStabilization: 0 });
    } else {
        updateGlobalSettings({ penStabilization: lastStabilizationStrength || 0.5 });
    }
};

// --- Path Editor Actions ---
export const setPathEditing = (isActive: boolean, elementId: string | null = null, animationId: string | null = null) => {
    // The path-editor SVG overlay isn't rotation-aware yet; block entry while the
    // canvas is rotated (Shift+0 to reset). Turning OFF is always allowed.
    if (isActive && store.viewState.rotation) {
        showToast('Reset canvas rotation (Shift+0) to edit paths', 'info', 1800);
        return;
    }
    setStore("pathEditState", {
        isActive,
        elementId,
        animationId
    });

    // If turning on, ensure property panel is visible but maybe switch to adequate mode?
    // If turning off, maybe clean up?
    if (isActive) {
        showToast("Path Edit Mode Active", "info");
    }
};

// --- Image Crop Actions ---
/**
 * Rotate a local-space offset into world space. Crop rects are expressed in the
 * element's own unrotated frame, so any repositioning derived from them has to
 * be turned by the element's angle — otherwise a rotated image jumps when
 * cropped (76px at 45 degrees for a 400x200 image).
 */
const rotateOffset = (dx: number, dy: number, angle: number) => {
    if (!angle) return { dx, dy };
    const c = Math.cos(angle), s = Math.sin(angle);
    return { dx: dx * c - dy * s, dy: dx * s + dy * c };
};

export const enterCropMode = (elementId: string) => {
    const el = store.elements.find(e => e.id === elementId);
    if (!el || el.type !== 'image' || !el.dataURL) return;

    // Remember the exact geometry so Escape restores it.
    setStore('cropRestore', { x: el.x, y: el.y, width: el.width, height: el.height, crop: el.crop ?? null });

    // For an already-cropped image, temporarily show the WHOLE picture while
    // cropping. Without this the overlay (which draws the full image into the
    // element's frame) squeezes the entire picture into the cropped frame, and
    // the crop rect — clamped to that frame — can only ever shrink further. You
    // could never widen a crop back out.
    let cropRect = { x: 0, y: 0, width: el.width, height: el.height };
    const img = getImage(el.dataURL);
    // Snapshot first: `el` is a live store proxy, so reading el.crop AFTER the
    // updateElement below (which sets crop: null) throws.
    const prev = el.crop ? { ...el.crop } : null;
    const elX = el.x, elY = el.y, elW = el.width, elH = el.height;
    if (prev && img && prev.width > 0 && prev.height > 0) {
        const pxPerSrc = elW / prev.width;      // display px per source px
        const pyPerSrc = elH / prev.height;
        // Expand the frame around the current crop so the visible region stays put.
        const fullW = img.naturalWidth * pxPerSrc;
        const fullH = img.naturalHeight * pyPerSrc;
        // Where the still-visible region sits inside the new, larger frame.
        const visCx = prev.x * pxPerSrc + elW / 2;
        const visCy = prev.y * pyPerSrc + elH / 2;
        const off = rotateOffset(fullW / 2 - visCx, fullH / 2 - visCy, el.angle || 0);
        const newCx = elX + elW / 2 + off.dx;
        const newCy = elY + elH / 2 + off.dy;
        updateElement(elementId, {
            x: newCx - fullW / 2,
            y: newCy - fullH / 2,
            width: fullW,
            height: fullH,
            crop: null,
        }, false);
        cropRect = {
            x: prev.x * pxPerSrc,
            y: prev.y * pyPerSrc,
            width: prev.width * pxPerSrc,
            height: prev.height * pyPerSrc,
        };
    }

    setStore('cropModeElementId', elementId);
    setStore('cropRect', cropRect);
    setStore('cropAspect', null);
};

export const exitCropMode = (apply: boolean) => {
    if (apply && store.cropModeElementId && store.cropRect) {
        const el = store.elements.find(e => e.id === store.cropModeElementId);
        const img = el?.dataURL ? getImage(el.dataURL) : null;
        const r = store.cropRect;
        // A crop covering the whole frame means "no crop" — clear it rather than
        // storing a full-size rect (matches the old finalizeCropRect behaviour).
        const coversAll = el && r.x <= 0.5 && r.y <= 0.5
            && Math.abs(r.width - el.width) < 1 && Math.abs(r.height - el.height) < 1;
        if (el && coversAll) {
            if (el.crop) { pushToHistory(); updateElement(el.id, { crop: null }); }
        } else if (el && img && el.width > 0 && el.height > 0 && r.width > 0 && r.height > 0) {
            // The frame currently shows this source region (whole image if uncropped).
            const cur = el.crop ?? { x: 0, y: 0, width: img.naturalWidth, height: img.naturalHeight };
            // element-local → source pixels, relative to what is on screen now.
            const sx = cur.width / el.width;
            const sy = cur.height / el.height;
            // Shrink the FRAME to the cropped region too. Without this the
            // renderer stretches the new source rect back over the old frame,
            // so cropping a wide strip out of a tall photo distorted it — the
            // reported "aspect ratio changes after crop". The new position is
            // derived through the element's angle so a ROTATED image doesn't
            // jump: r is in the element's own unrotated frame.
            const off = rotateOffset(
                r.x + r.width / 2 - el.width / 2,
                r.y + r.height / 2 - el.height / 2,
                el.angle || 0,
            );
            const newCx = el.x + el.width / 2 + off.dx;
            const newCy = el.y + el.height / 2 + off.dy;
            pushToHistory();
            updateElement(el.id, {
                crop: {
                    x: cur.x + r.x * sx,
                    y: cur.y + r.y * sy,
                    width: r.width * sx,
                    height: r.height * sy,
                },
                x: newCx - r.width / 2,
                y: newCy - r.height / 2,
                width: r.width,
                height: r.height,
            });
        }
    }
    if (!apply && store.cropModeElementId && store.cropRestore) {
        // Undo the temporary "show the whole image" expansion.
        const r = store.cropRestore;
        updateElement(store.cropModeElementId, { x: r.x, y: r.y, width: r.width, height: r.height, crop: r.crop }, false);
    }
    const wasCropping = store.cropModeElementId;
    setStore('cropModeElementId', null);
    setStore('cropRect', null);
    setStore('cropRestore', null);
    setStore('cropAspect', null);
    // Leave the Crop tool once the edit is finished. Staying armed meant the
    // next click on the image dropped straight back into crop mode — and since
    // crop mode shows the whole picture again, that looks exactly like the crop
    // being undone. Select the element instead so it can be moved or resized.
    if (wasCropping && store.selectedTool === 'crop') {
        setStore('selection', [wasCropping]);
        setSelectedTool('selection');
    }
};

/**
 * Lock the crop to an aspect ratio (w/h) and snap the crop rect to the largest
 * centered rect of that ratio. Pass null to unlock (freeform).
 */
export const setCropAspect = (ratio: number | null) => {
    setStore('cropAspect', ratio);
    if (ratio === null) return;
    const el = store.elements.find(e => e.id === store.cropModeElementId);
    if (!el) return;
    let w = el.width, h = w / ratio;
    if (h > el.height) { h = el.height; w = h * ratio; }
    setStore('cropRect', { x: (el.width - w) / 2, y: (el.height - h) / 2, width: w, height: h });
};

export const updateCropRect = (rect: { x: number; y: number; width: number; height: number }) => {
    setStore('cropRect', { ...rect });
};

export const resetCrop = (elementId: string) => {
    pushToHistory();
    updateElement(elementId, { crop: null });
    setStore('cropModeElementId', null);
    setStore('cropRect', null);
};

// --- Arcade (game mode) ---
export const setGameScript = (script: string) => {
    setStore('gameScript', script);
    bumpDirtyRevision(); // persists via autosave / save
};

/** Replace the scene-level behaviors (visual builder). */
export const setSceneBehaviors = (behaviors: import('../types').DrawingElement['behaviors']) => {
    setStore('sceneBehaviors', behaviors ?? []);
    bumpDirtyRevision();
};

export const toggleBehaviorsPanel = (visible?: boolean) =>
    setPanelOpen('behaviors', visible);

export const toggleGameGraph = (visible?: boolean) =>
    setStore('showGameGraph', v => visible ?? !v);

/** Set a behavior's graph-node position (persists on the behavior). */
export const setBehaviorGraphPos = (owner: string, behaviorId: string, pos: { x: number; y: number }) => {
    if (owner === '') {
        setStore('sceneBehaviors', bs => (bs ?? []).map(b => b.id === behaviorId ? { ...b, graphPos: pos } : b));
    } else {
        const idx = store.elements.findIndex(e => e.tag === owner);
        if (idx >= 0) setStore('elements', idx, 'behaviors', bs => (bs ?? []).map(b => b.id === behaviorId ? { ...b, graphPos: pos } : b));
    }
    bumpDirtyRevision();
};

/** Replace the declared game variables. */
export const setGameVars = (vars: { name: string; initial: number }[]) => {
    setStore('gameVars', vars);
    bumpDirtyRevision();
};

// --- Blueprint (execution-flow graph) ---
// Graphs are keyed by owner: '' = Scene, or a sprite's tag. An empty graph is
// pruned from the map so autosave/`blueprintsProduceCode` stay clean.
type BP = import('../game/blueprint-types').Blueprint;
const emptyGraph = (): BP => ({ nodes: [], edges: [] });
/** The graph for an owner ('' = scene), always a concrete object (never undefined). */
export const blueprintFor = (owner: string): BP => store.blueprints[owner] ?? emptyGraph();
const writeGraph = (owner: string, g: BP) => {
    if (!g.nodes.length && !g.edges.length) {
        if (store.blueprints[owner]) setStore('blueprints', reconcileOmit(owner));
    } else {
        setStore('blueprints', owner, { nodes: g.nodes, edges: g.edges });
    }
    bumpDirtyRevision();
};
/** Build a new blueprints map without `owner` (Solid can't delete a key in place). */
const reconcileOmit = (owner: string) => {
    const next: Record<string, BP> = {};
    for (const [k, v] of Object.entries(store.blueprints)) if (k !== owner) next[k] = v;
    return next;
};
/** Replace an owner's whole graph. */
export const setBlueprint = (owner: string, bp: BP) => writeGraph(owner, { nodes: bp.nodes ?? [], edges: bp.edges ?? [] });
/** Replace an owner's nodes. */
export const setBlueprintNodes = (owner: string, nodes: import('../game/blueprint-types').BPNode[]) =>
    writeGraph(owner, { nodes, edges: blueprintFor(owner).edges });
/** Replace an owner's edges. */
export const setBlueprintEdges = (owner: string, edges: import('../game/blueprint-types').BPEdge[]) =>
    writeGraph(owner, { nodes: blueprintFor(owner).nodes, edges });
/** Move one node (persists its position). */
export const setBlueprintNodePos = (owner: string, id: string, pos: { x: number; y: number }) => {
    const g = blueprintFor(owner);
    writeGraph(owner, { nodes: g.nodes.map(n => n.id === id ? { ...n, x: Math.round(pos.x), y: Math.round(pos.y) } : n), edges: g.edges });
};

export const toggleBlueprint = (visible?: boolean) =>
    setStore('showBlueprint', v => visible ?? !v);

export const toggleGameScript = (visible?: boolean) =>
    setStore('showGameScript', v => visible ?? !v);

/** Switch how the game is authored ('visual' blocks vs hand-written 'code'). */
export const setGameAuthoringMode = (mode: 'visual' | 'code') => {
    setStore('gameAuthoringMode', mode);
    bumpDirtyRevision();
};

// --- Video Playback Actions ---
/**
 * Start every video/audio clip on this slide that plays by itself (videoAutoplay). Only this
 * slide's: every slide's elements share one list, and the old lookup could start a clip from
 * another slide (or only the first of several).
 */
export const autoplaySlideVideos = (index: number) => {
    const els = store.docType === 'infinite' ? store.elements : getElementsOnSlide(index, store.elements, store.slides);
    for (const el of els) if (el.type === 'video' && el.videoAutoplay && el.videoURL) startVideoPlayback(el.id);
};

export const startVideoPlayback = (elementId: string) => {
    const el = store.elements.find(e => e.id === elementId);
    if (!el || el.type !== 'video' || !el.videoURL) return;
    if (!store.activeVideoElementIds.includes(elementId)) {
        setStore('activeVideoElementIds', ids => [...ids, elementId]);
    }
};

export const stopVideoPlayback = (elementId?: string) => {
    if (elementId) {
        setStore('activeVideoElementIds', ids => ids.filter(id => id !== elementId));
    } else {
        setStore('activeVideoElementIds', []);
    }
};

export const toggleVideoPlayback = (elementId: string) => {
    if (store.activeVideoElementIds.includes(elementId)) {
        stopVideoPlayback(elementId);
    } else {
        startVideoPlayback(elementId);
    }
};

export const isVideoPlaying = (elementId: string): boolean => {
    return store.activeVideoElementIds.includes(elementId);
};

// --- Slide Management Actions ---

export const updateSlideThumbnail = (index: number, dataUrl: string) => {
    setStore("slides", index, "thumbnail", dataUrl);
};

/**
 * Make slide `index` the active one, together with the canvas fields that mirror the active
 * slide (background, texture, size), in one step. Setting the index alone left those fields
 * describing the previous slide until a later update; anything that saved in between (the
 * autosave does, through saveActiveSlide) wrote the previous slide's background onto this one.
 */
export const enterSlide = (index: number) => {
    const slide = store.slides[index];
    batch(() => {
        setStore("activeSlideIndex", index);
        if (!slide) return;
        if (slide.backgroundColor) setStore("canvasBackgroundColor", slide.backgroundColor);
        setStore("canvasTexture", slide.canvasTexture ?? 'none');
        setStore("dimensions", JSON.parse(JSON.stringify(slide.dimensions)));
    });
};

export const saveActiveSlide = () => {
    const currentIndex = store.activeSlideIndex;
    if (currentIndex < 0 || currentIndex >= store.slides.length) return;

    const currentSlideValues: Partial<Slide> = {
        backgroundColor: store.canvasBackgroundColor,
        canvasTexture: store.canvasTexture,
        dimensions: JSON.parse(JSON.stringify(store.dimensions)),
        thumbnail: store.slides[store.activeSlideIndex].thumbnail,
    };

    setStore("slides", currentIndex, currentSlideValues);
};

/**
 * Hide reveal elements for closed openBox shapes.
 * Called when entering presentation mode or switching slides to ensure reveal elements start hidden.
 */
const hideOpenBoxRevealElements = () => {
    for (const el of store.elements) {
        if (el.type === 'openBox' && el.enableClickToOpen && el.revealElementId) {
            const isClosed = (el.openAmount ?? 0) <= 50;
            if (isClosed) {
                // Find and hide the reveal element
                const revealIndex = store.elements.findIndex(e => e.id === el.revealElementId);
                if (revealIndex !== -1) {
                    setStore('elements', revealIndex, 'opacity', 0);
                }
            }
        }
    }
};

/**
 * Reset openBox elements to closed state when exiting presentation mode.
 * Closes any open boxes and hides their reveal elements.
 */
const resetOpenBoxElements = () => {
    for (let i = 0; i < store.elements.length; i++) {
        const el = store.elements[i];
        if (el.type === 'openBox' && el.enableClickToOpen) {
            // Close the box if it's open
            if ((el.openAmount ?? 0) > 0) {
                setStore('elements', i, 'openAmount', 0);
            }
            // Hide the reveal element
            if (el.revealElementId) {
                const revealIndex = store.elements.findIndex(e => e.id === el.revealElementId);
                if (revealIndex !== -1) {
                    setStore('elements', revealIndex, 'opacity', 0);
                }
            }
        }
    }
};

/**
 * `buildFully` shows the destination slide in its finished state instead of replaying its build
 * steps — what backward navigation wants (see `slideBuildManager.buildAll`).
 */
export const setActiveSlide = async (index: number, skipAnimation?: boolean, buildFully?: boolean) => {
    if (index < 0 || index >= store.slides.length) return;
    if (index === store.activeSlideIndex && !slideTransitionManager.transitioning) {
        // Still re-center the viewport in case it drifted (e.g. after exiting presentation mode)
        zoomToFitSlide();
        return;
    }

    // Save current viewport state to the slide we are leaving (only in design mode).
    // Bounds-check the index: after a deleteSlide the old activeSlideIndex can be
    // out of range, and writing setStore("slides", staleIndex, …) would re-extend
    // the array (re-adding the slot we just removed).
    if (store.appMode === 'design' && store.activeSlideIndex >= 0 && store.activeSlideIndex < store.slides.length) {
        setStore("slides", store.activeSlideIndex, {
            lastViewState: { ...store.viewState }
        });
    }

    // Clear selection immediately
    setStore("selection", []);

    // Determine if we should animate
    // In presentation mode with transitions enabled, use the transition manager
    const shouldAnimate = store.appMode === 'presentation' && !skipAnimation;

    if (shouldAnimate) {
        // Use transition manager for animated slide switch
        await slideTransitionManager.transitionTo(index);
    } else {
        // Immediate switch (edit mode or skipAnimation)
        await slideTransitionManager.transitionTo(index, { skipAnimation: true });
    }

    // Update background and dimensions from the new slide
    const nextSlide = store.slides[index];
    if (nextSlide) {
        if (nextSlide.backgroundColor) {
            setStore("canvasBackgroundColor", nextSlide.backgroundColor);
        }
        setStore("canvasTexture", nextSlide.canvasTexture ?? 'none');
        setStore("dimensions", JSON.parse(JSON.stringify(nextSlide.dimensions)));

        // Trigger Build Animations in Presentation Mode
        if (store.appMode === 'presentation') {
            hideOpenBoxRevealElements();
            stopVideoPlayback(); // Stop any playing video from previous slide
            slideBuildManager.init(index);
            if (buildFully) slideBuildManager.buildAll();
            else slideBuildManager.playInitial();

            autoplaySlideVideos(index);
            scheduleAutoAdvance();
        }
    }

};

/**
 * Handle the "Next" action in the presentation (states -> builds -> slides)
 */
export const advancePresentation = async () => {
    // 1. Check for State Transitions
    const currentIndex = store.states.findIndex(s => s.id === store.activeStateId);
    if (currentIndex < store.states.length - 1) {
        applyNextState();
        return;
    }

    // 2. Check for Build Animations (On-Click)
    if (slideBuildManager.hasMoreSteps()) {
        await slideBuildManager.playNext();
        scheduleAutoAdvance();
        return;
    }

    // 3. Next slide the show includes: hidden slides are skipped, and a looping deck goes
    // from the last one back to the first.
    const next = nextShowIndex(store.slides, store.activeSlideIndex, !!store.globalSettings.slideShowLoop);
    if (next === store.activeSlideIndex) {
        // A loop of one slide: setActiveSlide ignores the slide already showing, so replay it here.
        slideBuildManager.init(next);
        slideBuildManager.playInitial();
        scheduleAutoAdvance();
    } else if (next !== null) {
        await setActiveSlide(next);
    }
};

/**
 * Handle the "Previous" action in the presentation
 */
export const retreatPresentation = async () => {
    // 1. Check for State Transitions (backwards)
    const currentIndex = store.states.findIndex(s => s.id === store.activeStateId);
    if (currentIndex > 0) {
        applyPreviousState();
        return;
    }

    // 2. Previous Slide — shown fully built. Going back should land on the slide as you last
    // saw it, not replay its reveals from an empty stage. Hidden slides are skipped.
    const prev = prevShowIndex(store.slides, store.activeSlideIndex);
    if (prev !== null) {
        await setActiveSlide(prev, undefined, true);
    }
};

// ─── Auto-advance ───────────────────────────────────────────────────────────────────────────
// A slide with `advanceAfter` moves on by itself that long after it (or its latest build step)
// appears. Every step — a click, a key, the timer itself — goes through setActiveSlide or
// advancePresentation, which re-arm the timer, so a manual click simply restarts the count.
let autoAdvanceTimer: number | undefined;

export const scheduleAutoAdvance = () => {
    if (autoAdvanceTimer !== undefined) window.clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = undefined;
    if (store.appMode !== 'presentation') return;
    const ms = store.slides[store.activeSlideIndex]?.advanceAfter;
    if (!ms || !(ms > 0)) return;
    autoAdvanceTimer = window.setTimeout(() => {
        autoAdvanceTimer = undefined;
        void advancePresentation();
    }, ms);
};

/**
 * Follow an object's link (utils/slide-links.ts): open a web address in a new tab, go to a
 * slide, or run a show action. Returns false when there is nothing to follow — no link, an
 * unsafe one (`javascript:` and the like are never opened), or a slide that has since been
 * deleted — so a click can fall back to its ordinary meaning.
 */
export const followLink = (link: string | null | undefined): boolean => {
    const target = parseLink(link);
    if (target.kind === 'none') return false;
    if (target.kind === 'url') {
        window.open(target.url, '_blank', 'noopener,noreferrer');
        return true;
    }
    if (target.kind === 'action' && target.action === 'end') {
        if (store.appMode === 'presentation') void togglePresentationMode(false);
        return true;
    }
    const index = targetSlideIndex(target, store.activeSlideIndex, store.slides);
    if (index === null) {
        if (target.kind === 'slide') showToast(t('links.missingSlide'), 'info');
        // An action at the end of the deck (Next on the last slide) is a no-op, not a failure.
        return target.kind === 'action';
    }
    // Going back shows the slide finished, as the show's own Back does.
    void setActiveSlide(index, false, index < store.activeSlideIndex);
    return true;
};

/** "Page" in design documents, "Slide" in presentations. */
export const pageNoun = (): 'Page' | 'Slide' => store.docType === 'design' ? 'Page' : 'Slide';

/** Horizontal gap between paged frames on the spatial canvas. */
const PAGE_GAP = 80;

/**
 * Where a new page's left edge goes: right of every page, and right of any artwork parked beside
 * them. The last page in ORDER is not always the rightmost one (pages get reordered, and pages
 * made from artboards keep the artboards' places), and a page that lands on parked artwork
 * adopts it, because a page owns whatever sits on it.
 */
const nextPageX = (): number => {
    if (!store.slides.length) return 0;
    let right = Math.max(...store.slides.map(s => s.spatialPosition.x + s.dimensions.width));
    for (const el of store.elements) {
        if (ownerSlideIndex(el, store.slides) >= 0) continue;
        right = Math.max(right, el.x, el.x + (el.width || 0));
    }
    return right + PAGE_GAP;
};

/** New pages inherit the active page's dimensions in design docs (uniform page size). */
const newPageDimensions = (): { width: number, height: number } | undefined => {
    if (store.docType !== 'design') return undefined;
    const active = store.slides[store.activeSlideIndex] || store.slides[0];
    return active ? { ...active.dimensions } : undefined;
};

/** Layers whose artwork shows on every page. */
const masterLayerIds = () => new Set(store.layers.filter(l => l.isMaster).map(l => l.id));

/**
 * Independent copies of `els`, moved by (dx, dy): fresh element AND group ids (a copy that kept
 * its group ids was selected together with the original), connector bindings remapped within the
 * copy, and absolute control points moved with it. For a duplicated page or artboard.
 */
export const cloneElementsAt = (els: DrawingElement[], dx: number, dy: number, nextId = idBatch()): DrawingElement[] => {
    const idMap = new Map<string, string>();
    for (const e of els) {
        idMap.set(e.id, nextId(e.type));
        for (const gid of e.groupIds ?? []) if (!idMap.has(gid)) idMap.set(gid, nextId('group'));
    }
    const copies = els.map(e => {
        const c = JSON.parse(JSON.stringify(e)) as DrawingElement;
        Object.assign(c, movedBy(c, dx, dy), { id: idMap.get(e.id)! });
        if (c.groupIds) c.groupIds = c.groupIds.map(g => idMap.get(g) ?? g);
        return c;
    });
    return remapElementBindings(copies, idMap);
};

export const addSlide = () => {
    pushToHistory();
    saveActiveSlide();

    const nextIndex = store.slides.length;
    const newX = nextPageX();

    const newSlide = createDefaultSlide(undefined, `${pageNoun()} ${nextIndex + 1}`, newX, 0, newPageDimensions());
    newSlide.order = nextIndex;

    setStore("slides", (prev) => [...prev, newSlide]);
    setActiveSlide(nextIndex);

    showToast(`${pageNoun()} added`, 'success');
};

/**
 * Replace a data chart's spec (no history: callers push their own step). Clears the field before
 * assigning, because a store write of an object MERGES into the existing one: keys the new spec
 * leaves out (an unticked `stacked`) would survive, and the undo snapshot — which shares the old
 * object — would be changed along with it.
 */
export const replaceChart = (id: string, spec: ChartSpec) => {
    const i = store.elements.findIndex(e => e.id === id);
    if (i < 0 || store.elements[i].type !== 'chart') return;
    batch(() => {
        setStore('elements', i, 'chart' as any, undefined);
        setStore('elements', i, 'chart' as any, normalizeChart(spec));
    });
    bumpDirtyRevision();
};

/**
 * Place a data chart: on the current slide or page (centred, 60% of its width), otherwise at the
 * middle of the view. `spec` defaults to a sample column chart. Selects it; one undo step.
 * Returns the new element's id.
 */
export const insertChart = (spec?: Partial<ChartSpec>, box?: { x: number; y: number; width: number; height: number }): string => {
    const slide = isPagedDocType(store.docType) ? store.slides[store.activeSlideIndex] : undefined;
    let b = box;
    if (!b) {
        if (slide) {
            const w = slide.dimensions.width * 0.6, h = Math.min(slide.dimensions.height * 0.6, w * 0.6);
            b = { x: slide.spatialPosition.x + (slide.dimensions.width - w) / 2, y: slide.spatialPosition.y + (slide.dimensions.height - h) / 2, width: w, height: h };
        } else {
            const { x: cx, y: cy } = viewCentreWorld();
            b = { x: cx - 300, y: cy - 180, width: 600, height: 360 };
        }
    }
    const layer = store.layers.find(l => l.id === store.activeLayerId && !l.isMaster) ?? store.layers.find(l => !l.isMaster) ?? store.layers[0];
    const el = {
        id: generateId('chart'), type: 'chart', ...b,
        // Over the sample for the kind asked for: a bubble chart needs sizes, a stock chart its four series.
        chart: normalizeChart({ ...defaultChartSpec(spec?.kind), ...(spec || {}) }),
        strokeColor: '#1f2937', backgroundColor: 'transparent', fillStyle: 'solid', strokeWidth: 1, strokeStyle: 'solid',
        opacity: 100, roughness: 1, angle: 0, renderStyle: store.defaultElementStyles.renderStyle ?? 'architectural',
        seed: Math.floor(Math.random() * 2 ** 31), roundness: null, locked: false, link: null,
        layerId: layer?.id ?? 'default-layer',
    } as unknown as DrawingElement;
    pushToHistory();
    setStore('elements', prev => [...prev, el]);
    setStore('selection', [el.id]);
    bumpDirtyRevision();
    return el.id;
};

/**
 * Insert a slide after the current one, laid out from a layout (utils/slide-layouts.ts) with
 * placeholder text. It takes the current slide's background, and the layout's colours are
 * picked to read on it. One undo step. Returns the new slide's index, or -1 when the document
 * has no slides to add to.
 */
export const insertSlideWithLayout = (layout: SlideLayoutId): number => {
    if (!isMultiPageDocType(store.docType) || !isSlideLayout(layout)) return -1;
    const at = Math.max(0, Math.min(store.activeSlideIndex, store.slides.length - 1));
    const current = store.slides[at];
    const background = current ? {
        backgroundColor: current.backgroundColor, fillStyle: current.fillStyle, gradientStops: current.gradientStops,
        gradientDirection: current.gradientDirection, backgroundImage: current.backgroundImage,
        backgroundOpacity: current.backgroundOpacity, canvasTexture: current.canvasTexture,
    } : {};
    const index = at + 1;
    withCommandHistory('New slide from layout', () => {
        insertNewSlide(at, 'after');
        const slide = store.slides[index];
        if (!slide) return;
        setStore('slides', index, JSON.parse(JSON.stringify(background)));
        // Artwork goes on the active layer, or the first ordinary one if that is the Slide Master
        // (a layout on the master would repeat on every slide).
        const layer = store.layers.find(l => l.id === store.activeLayerId && !l.isMaster)
            ?? store.layers.find(l => !l.isMaster) ?? store.layers[0];
        const batchIds = new Set<string>();
        const els = layoutElements(layout,
            { x: slide.spatialPosition.x, y: slide.spatialPosition.y, w: slide.dimensions.width, h: slide.dimensions.height },
            paletteFor(current?.fillStyle === 'solid' || !current?.fillStyle ? current?.backgroundColor : undefined),
            layoutText(), (type) => generateId(type, batchIds),
        ).map(el => ({ ...el, layerId: layer?.id ?? 'default-layer' }));
        if (els.length) setStore('elements', prev => [...prev, ...els]);
    });
    bumpDirtyRevision();
    return index;
};

/** Placeholder words for a new layout, in the user's language. */
const layoutText = (): LayoutText => ({
    title: t('layouts.text.title'), subtitle: t('layouts.text.subtitle'),
    point: (n) => t('layouts.text.point', { n }), body: t('layouts.text.body'),
    quote: t('layouts.text.quote'), author: t('layouts.text.author'),
    value: t('layouts.text.value'), label: t('layouts.text.label'), year: t('layouts.text.year'),
    optionA: t('layouts.text.optionA'), optionB: t('layouts.text.optionB'), closing: t('layouts.text.closing'),
});

export const insertNewSlide = (targetIndex: number, position: 'before' | 'after') => {
    pushToHistory();
    saveActiveSlide();

    // 1. Determine new slide position (Spatially always at the end to avoid collision)
    const newX = nextPageX();

    const insertionIndex = position === 'before' ? targetIndex : targetIndex + 1;

    // 2. Create and Insert
    const newSlide = createDefaultSlide(undefined, `${pageNoun()} ${store.slides.length + 1}`, newX, 0, newPageDimensions());

    const newSlides = store.slides.map(s => ({ ...s }));
    newSlides.splice(insertionIndex, 0, newSlide);

    // 3. Reorder
    newSlides.forEach((s, i) => s.order = i);

    let currentActiveIndex = store.activeSlideIndex;
    // If we inserted before or at the current active slide, the current slide moved down
    if (insertionIndex <= currentActiveIndex) {
        currentActiveIndex++;
    }

    batch(() => {
        setStore("slides", newSlides);
        // Update active index to point to where the *previous* active slide moved to
        // This ensures the transition starts from the correct physical location
        setStore("activeSlideIndex", currentActiveIndex);
    });

    // Now transition to the new slide
    setActiveSlide(insertionIndex);
    showToast(`${pageNoun()} inserted`, 'success');
};

export const duplicateSlide = (index: number) => {
    if (index < 0 || index >= store.slides.length) return;

    pushToHistory();
    saveActiveSlide();

    const sourceSlide = store.slides[index];
    const { x: sX, y: sY } = sourceSlide.spatialPosition;

    // 1. The page's own artwork. Master artwork already shows on every page, the copy included.
    const masters = masterLayerIds();
    const sourceElements = getElementsOnSlide(index, store.elements, store.slides).filter(el => !masters.has(el.layerId));

    // 2. The copy goes on the top row, to the right of everything
    const newX = nextPageX();

    // 3. Clone the artwork onto it
    const newElements = cloneElementsAt(sourceElements, newX - sX, -sY)
        .map(el => ({ ...el, seed: Math.floor(Math.random() * 2147483647) }));

    // 4. Create new slide frame
    const newSlide: Slide = {
        ...JSON.parse(JSON.stringify(sourceSlide)),
        id: generateId('slide'),
        name: `${sourceSlide.name} (Copy)`,
        spatialPosition: { x: newX, y: 0 },
        order: index + 1,
        thumbnail: undefined,
        lastViewState: undefined  // Clear so viewport is recalculated for the new spatial position
    };

    // 5. Update store
    // 5. Update store
    // Clone slides to avoid mutating store proxies
    const newSlides = store.slides.map(s => ({ ...s }));
    newSlides.splice(index + 1, 0, newSlide);
    newSlides.forEach((s, i) => s.order = i);

    batch(() => {
        setStore("slides", newSlides);
        setStore("elements", els => [...els, ...newElements]);
        setActiveSlide(index + 1);
    });

    showToast(`${pageNoun()} duplicated`, 'success');
};

export const deleteSlide = (index: number) => {
    if (store.slides.length <= 1) {
        showToast(`Cannot delete the last ${pageNoun().toLowerCase()}`, 'error');
        return;
    }

    pushToHistory();

    // The page's own artwork goes with it. Master artwork shows on every page, so it stays: it
    // moves to the same place on a page that remains (off every page, it would show on none).
    const deletedSlide = store.slides[index];
    const heir = store.slides[index + 1] ?? store.slides[index - 1];
    const masters = masterLayerIds();
    const owned = getElementsOnSlide(index, store.elements, store.slides);
    const orphanIds = new Set(owned.filter(el => !masters.has(el.layerId)).map(el => el.id));
    const masterIds = new Set(owned.filter(el => masters.has(el.layerId)).map(el => el.id));
    const masterDx = heir.spatialPosition.x - deletedSlide.spatialPosition.x;
    const masterDy = heir.spatialPosition.y - deletedSlide.spatialPosition.y;

    // Clone distinct from store
    const newSlides = store.slides
        .filter((_, i) => i !== index)
        .map(s => ({ ...s }));

    // Update orders
    newSlides.forEach((s, i) => s.order = i);

    let nextIndex = store.activeSlideIndex;
    if (nextIndex >= newSlides.length) {
        nextIndex = newSlides.length - 1;
    }

    // When deleting the active slide, the slide at nextIndex changes.
    // Force setActiveSlide to run by temporarily setting activeSlideIndex to -1.
    const deletingActive = index === store.activeSlideIndex;

    batch(() => {
        if (masterIds.size > 0) {
            setStore("elements", el => masterIds.has(el.id), el => movedBy(el, masterDx, masterDy));
        }
        if (orphanIds.size > 0) {
            setStore("dimensionAnnotations", list => withoutShapes(list, orphanIds, id => store.elements.find(e => e.id === id)));
            setStore("elements", els => els.filter(el => !orphanIds.has(el.id)));
        }
        // A dimension between two free points belongs to the page it was drawn on.
        const { x: pX, y: pY } = deletedSlide.spatialPosition, { width: pW, height: pH } = deletedSlide.dimensions;
        const onPage = (e: DimensionEnd) => !e.el && e.x >= pX && e.x <= pX + pW && e.y >= pY && e.y <= pY + pH;
        if (store.dimensionAnnotations.some(d => d.a && d.b && onPage(d.a) && onPage(d.b))) {
            setStore("dimensionAnnotations", list => list.filter(d => !(d.a && d.b && onPage(d.a) && onPage(d.b))));
        }
        setStore("slides", newSlides);
        if (deletingActive) {
            setStore("activeSlideIndex", -1);
        }
        setActiveSlide(nextIndex);
    });

    showToast(`${pageNoun()} deleted`, 'info');
};

export const reorderSlides = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    if (fromIndex < 0 || fromIndex >= store.slides.length) return;
    if (toIndex < 0 || toIndex >= store.slides.length) return;

    pushToHistory();
    saveActiveSlide();

    // Clone slides
    const newSlides = store.slides.map(s => ({ ...s }));
    const [moved] = newSlides.splice(fromIndex, 1);
    newSlides.splice(toIndex, 0, moved);

    // Update orders
    newSlides.forEach((s, i) => s.order = i);

    // Update active index if it moved
    let newActiveIndex = store.activeSlideIndex;
    if (store.activeSlideIndex === fromIndex) {
        newActiveIndex = toIndex;
    } else if (fromIndex < store.activeSlideIndex && toIndex >= store.activeSlideIndex) {
        newActiveIndex--;
    } else if (fromIndex > store.activeSlideIndex && toIndex <= store.activeSlideIndex) {
        newActiveIndex++;
    }

    batch(() => {
        setStore("slides", newSlides);
        setStore("activeSlideIndex", newActiveIndex);
    });
};

/** Rename a page or slide. One undo step; a blank name is ignored. */
export const renameSlide = (index: number, name: string) => {
    const next = String(name ?? '').trim().slice(0, 120);
    if (!store.slides[index] || !next || store.slides[index].name === next) return;
    pushToHistory();
    setStore('slides', index, 'name', next);
    bumpDirtyRevision();
};

/**
 * Update the transition settings for a specific slide
 */
/** Hide a slide from the show (it stays in the file, the navigator and exports). One undo step. */
export const setSlideHidden = (slideIndex: number, hidden: boolean) => {
    const s = store.slides[slideIndex];
    if (!s || !!s.hidden === hidden) return;
    pushToHistory();
    setStore('slides', slideIndex, 'hidden', hidden || undefined);
    bumpDirtyRevision();
};

/** Start a named section at this slide; null or '' removes it (the slide joins the section above). */
export const setSlideSection = (slideIndex: number, name: string | null) => {
    const s = store.slides[slideIndex];
    if (!s) return;
    const next = typeof name === 'string' && name.trim() ? name.trim().slice(0, 120) : undefined;
    if (s.section === next) return;
    pushToHistory();
    setStore('slides', slideIndex, 'section', next);
    bumpDirtyRevision();
};

/** Auto-advance after `ms` while presenting; null, 0 or a bad value means "on click". */
export const setSlideAdvanceAfter = (slideIndex: number, ms: number | null) => {
    const s = store.slides[slideIndex];
    if (!s) return;
    const next = typeof ms === 'number' && Number.isFinite(ms) && ms > 0 ? Math.round(Math.min(ms, 24 * 3600 * 1000)) : undefined;
    if (s.advanceAfter === next) return;
    pushToHistory();
    setStore('slides', slideIndex, 'advanceAfter', next);
    bumpDirtyRevision();
    if (slideIndex === store.activeSlideIndex) scheduleAutoAdvance();
};

/** Loop the show until Esc (whole deck). Saved with the document. */
export const setSlideShowLoop = (loop: boolean) => {
    if (!!store.globalSettings.slideShowLoop === loop) return;
    setStore('globalSettings', 'slideShowLoop', loop || undefined);
    bumpDirtyRevision();
};

export const updateSlideTransition = (slideIndex: number, transition: Partial<SlideTransition>) => {
    if (slideIndex < 0 || slideIndex >= store.slides.length) return;

    const currentTransition = store.slides[slideIndex]?.transition || { ...DEFAULT_SLIDE_TRANSITION };

    // Replace the object, never write into it: a store write at the `transition` path merges
    // into the existing object, which the undo snapshot shares — undo then "restored" the edit.
    setStore("slides", slideIndex, { transition: { ...currentTransition, ...transition } });
    bumpDirtyRevision();
};

/**
 * Set a slide's speaker notes. Blank notes are stored as absent, so an emptied notes box
 * leaves no trace in the file or the PowerPoint export. `recordHistory: false` is for a
 * typing session that has already pushed its one undo step (see SpeakerNotesPanel).
 */
export const updateSlideNotes = (slideIndex: number, notes: string, recordHistory = true) => {
    if (slideIndex < 0 || slideIndex >= store.slides.length) return;
    const text = typeof notes === 'string' ? notes.replace(/\r\n?/g, '\n') : '';
    const next = text.trim() ? text : undefined;
    if ((store.slides[slideIndex].notes ?? undefined) === next) return;
    if (recordHistory) pushToHistory();
    setStore("slides", slideIndex, "notes", next);
    bumpDirtyRevision();
};

/**
 * Update the background properties for a specific slide
 */
export const updateSlideBackground = (slideIndex: number, updates: Partial<Slide> | string) => {
    if (slideIndex < 0 || slideIndex >= store.slides.length) return;

    if (typeof updates === 'string') {
        const isColorString = updates.startsWith('#') || updates.startsWith('rgb') || updates.startsWith('hsl') || updates.startsWith('color(') || updates.includes('display-p3');
        if (isColorString) {
            setStore("slides", slideIndex, {
                backgroundColor: updates,
                fillStyle: "solid"
            });
            if (slideIndex === store.activeSlideIndex) {
                setStore("canvasBackgroundColor", updates);
            }
        }
    } else {
        setStore("slides", slideIndex, updates);
        if (slideIndex === store.activeSlideIndex && updates.backgroundColor) {
            setStore("canvasBackgroundColor", updates.backgroundColor);
        }
    }
    bumpDirtyRevision();
};

/**
 * Detach a slide's background image into a regular image element covering the
 * page, so it can be moved/cropped/filtered like any other image. Clears the
 * slide's image fill (reverts to solid background).
 */
export const detachSlideBackgroundImage = (slideIndex: number = store.activeSlideIndex): string | null => {
    const slide = store.slides[slideIndex];
    if (!slide?.backgroundImage || slide.fillStyle !== 'image') return null;

    pushToHistory();
    const el: DrawingElement = {
        id: `image-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
        type: 'image',
        x: slide.spatialPosition.x, y: slide.spatialPosition.y,
        width: slide.dimensions.width, height: slide.dimensions.height,
        dataURL: slide.backgroundImage, status: 'loaded',
        backgroundColor: 'transparent', fillStyle: 'solid',
        strokeColor: 'transparent', strokeWidth: 0, strokeStyle: 'solid',
        // backgroundOpacity is 0–1 (as the canvas draws it); element opacity is 0–100.
        opacity: Math.round((slide.backgroundOpacity ?? 1) * 100), angle: 0, roughness: 0, renderStyle: 'architectural',
        locked: false, layerId: store.activeLayerId || 'default-layer',
        seed: Math.floor(Math.random() * 2 ** 31), roundness: null,
    } as DrawingElement;

    batch(() => {
        setStore('elements', prev => [...prev, el]);
        setStore('slides', slideIndex, { backgroundImage: undefined, fillStyle: 'solid' });
        setStore('selection', [el.id]);
    });
    bumpDirtyRevision();
    return el.id;
};

/**
 * The view a document opens at, set by the active workspace mode (workspace-modes/session.ts
 * registers it; the store cannot import the session, which imports the store). 'saved' = its
 * last view, else the whole page; 'fit' = Pro Vector's open-fitted, as TraceDraw does.
 */
let openViewPolicy: () => 'saved' | 'fit' = () => 'saved';
export const setOpenViewPolicy = (policy: () => 'saved' | 'fit') => { openViewPolicy = policy; };
/** The active mode's own default font and size for new text, if it has one (same registration). */
let modeTextDefaults: () => { fontFamily: string; fontSize: number } | undefined = () => undefined;
export const setModeTextDefaults = (fn: typeof modeTextDefaults) => { modeTextDefaults = fn; };

/**
 * Fit an opened document: the whole page where the document has pages, else all of its
 * artwork — but never magnified past 100%, so a small sketch opens at real size rather than
 * blown up — else (an empty canvas) 100% at the origin.
 */
export const fitOpenedDocument = () => {
    if (isPagedDocType(store.docType)) { zoomToFitSlide(); return; }
    if (!store.elements.length) { setStore('viewState', { scale: 1, panX: 0, panY: 0 }); return; }
    zoomToFit();
    if (store.viewState.scale > 1) {
        // Re-centre at 100% on the same middle.
        const { x: cx, y: cy } = viewCentreLocal();
        const s = store.viewState.scale;
        const midX = (cx - store.viewState.panX) / s, midY = (cy - store.viewState.panY) / s;
        setStore('viewState', { scale: 1, panX: cx - midX, panY: cy - midY });
    }
};

export const loadDocument = (doc: any) => {
    // Refuse a document from a newer Yappy BEFORE touching anything: its unknown shape
    // used to fall into the legacy branch below and open as one empty default slide.
    assertReadableVersion(doc);
    // Unknown top-level keys (a newer build's additions) ride along to the next save.
    setDocumentExtras(doc);
    // Shading buffers belong to the outgoing document's elements. Element ids repeat across
    // documents (`rect-1` in every one of them), and while the cache key covers everything
    // that changes what is drawn, holding a screenful of 384px canvases for artwork that no
    // longer exists is just memory nobody asked for.
    clearInflateCache();
    // Whatever is being loaded is NOT the gallery entry that was open.
    // `openDrawing` re-attaches straight after calling this; every other path
    // (File → New, open from disk / JSON / cloud, template restore) must not
    // stay pointed at the old entry, or the next save overwrites and renames
    // it — which is why the gallery only ever kept the most recent drawing.
    setActiveDrawingId(null);
    // The isolated group belongs to the outgoing document.
    setStore('isolatedGroupIds', []);
    batch(() => {
        // Version Migration Logic
        let elements: DrawingElement[] = [];
        let slides: Slide[] = [];
        let layers: Layer[] = [];
        let gridSettings = doc.gridSettings || initialState.gridSettings;
        let states = doc.states || [];

        if (doc.version === 4) {
            elements = doc.elements;
            slides = doc.slides;
            layers = doc.layers;
            states = doc.states || [];
            gridSettings = doc.gridSettings || gridSettings;
        } else if (doc.version === 3) {
            // Migrate v3 (multi-slides with separate element buckets) to v4 (spatial)
            layers = doc.slides[0]?.layers || initialState.layers;
            const horizontalGap = 2000;

            doc.slides.forEach((oldSlide: any, index: number) => {
                const spatialX = index * horizontalGap;
                const spatialY = 0;

                // Offset elements
                const offsetElements = oldSlide.elements.map((el: DrawingElement) => ({
                    ...el,
                    x: el.x + spatialX,
                    y: el.y + spatialY
                }));
                elements.push(...offsetElements);

                // Create new slide frame
                slides.push({
                    id: oldSlide.id,
                    name: oldSlide.name,
                    spatialPosition: { x: spatialX, y: spatialY },
                    dimensions: oldSlide.dimensions || { width: 1920, height: 1080 },
                    order: index,
                    backgroundColor: oldSlide.backgroundColor,
                    thumbnail: oldSlide.thumbnail
                });

                // Collect states
                if (oldSlide.states) {
                    states.push(...oldSlide.states);
                }
            });
        } else {
            // Legacy v1/v2 or unknown
            elements = doc.elements || [];
            layers = doc.layers || initialState.layers;
            slides = [createDefaultSlide()];
        }

        // Ensure all slides have transition data (migration for older documents)
        // and normalize order property to match array index
        slides.forEach((slide, i) => {
            if (!slide.transition) {
                slide.transition = { ...DEFAULT_SLIDE_TRANSITION };
            }
            slide.order = i;
        });

        // Same normalisation for layers, and for the same reason it exists for slides.
        // A document saved by a build before `reorderedLayers` can carry an `order` that
        // disagrees with its array position: the reorder moved the array and failed to
        // renumber. The array is what the Layers panel showed its author, so taking it as
        // the truth restores the stacking they were looking at, and repairs the document
        // once on open rather than letting it snap the next time they drag a layer.
        layers.forEach((layer: Layer, i: number) => {
            layer.order = i;
        });

        setStore("elements", JSON.parse(JSON.stringify(elements)));
        setStore("slides", JSON.parse(JSON.stringify(slides)));
        setStore("layers", JSON.parse(JSON.stringify(layers)));
        setStore("states", JSON.parse(JSON.stringify(states)));
        setStore("symbols", JSON.parse(JSON.stringify(doc.symbols || [])));
        setStore("artboards", JSON.parse(JSON.stringify(doc.artboards || [])));
        setStore("dimensionAnnotations", JSON.parse(JSON.stringify(doc.dimensionAnnotations || [])));
        setStore("compositionTracks", JSON.parse(JSON.stringify(doc.compositionTracks || [])));
        setStore("tinyflyClips", JSON.parse(JSON.stringify(doc.tinyflyClips || [])));
        setStore("graphicStyles", JSON.parse(JSON.stringify(doc.graphicStyles || [])));
        setStore("swatches", JSON.parse(JSON.stringify(doc.swatches || [])));
        setStore("patterns", JSON.parse(JSON.stringify(doc.patterns || [])));
        repairLibraryIds(); // heal duplicate ids from docs made before the id fix
        setStore("gridSettings", JSON.parse(JSON.stringify(gridSettings)));
        // Guides travel with the document; older files have none, and the previous
        // document's guides must not leak into this one.
        // A missing or repeated id gets a fresh one: guides are moved and deleted by id.
        const guideIds = new Set<string>();
        setStore('guides', Array.isArray(doc.guides)
            ? doc.guides.filter((g: any) => g && (g.axis === 'h' || g.axis === 'v') && Number.isFinite(g.pos))
                .map((g: any) => {
                    const id = g.id != null && !guideIds.has(String(g.id)) ? String(g.id) : generateId('guide', guideIds);
                    guideIds.add(id);
                    return { id, axis: g.axis, pos: g.pos };
                })
            : []);
        setStore('selectedGuideIds', []);
        // Symmetry travels with the document (axis position is drawing-specific).
        // Older files have none — fall back to the pristine defaults rather than
        // leaving the previous document's axis in place.
        setStore('symmetry', doc.symmetry
            ? { ...defaultSymmetryState(), ...JSON.parse(JSON.stringify(doc.symmetry)), editing: false }
            : defaultSymmetryState());

        // Migrate old showMindmapToolbar -> showQuickToolbar
        const gs = doc.globalSettings || initialState.globalSettings;
        if (gs.showMindmapToolbar !== undefined && gs.showQuickToolbar === undefined) {
            gs.showQuickToolbar = gs.showMindmapToolbar;
            delete gs.showMindmapToolbar;
        }
        // App-level UI preferences are persisted in localStorage and must win over whatever
        // globalSettings the loaded document happens to carry — otherwise opening/auto-restoring
        // a doc reverts the toolbar orientation/wrap and pen prefs the user just set.
        try {
            const lsBool = (k: string, cur: any) => { const v = localStorage.getItem(k); return v === null ? cur : v !== '0'; };
            gs.toolbarVertical = lsBool('toolbarVertical', gs.toolbarVertical);
            const tw = localStorage.getItem('toolbarWrap'); if (tw !== null) (gs as any).toolbarWrap = tw === 'true' ? true : tw === 'false' ? false : Number(tw);
            gs.smartShape = lsBool('smartShape', gs.smartShape);
            // Read ONLY from localStorage, never from the document. `lsBool`'s fallback is the
            // document's own value, and a doc autosaved while the badge was on would then turn
            // it back on for good — the setting is an app-level preference (like defaultTool),
            // not a property of the drawing. Absent preference = OFF.
            gs.showDimensions = readShowDimensions();
            gs.teachingMode = readTeachingMode();
            gs.devMode = readDevMode();
            gs.defaultTool = readDefaultTool();
            gs.pointerStyle = readPointerStyle();
            gs.pencilOnly = localStorage.getItem('pencilOnly') === '1'; // of this device, never of the drawing
            gs.penPressure = lsBool('penPressure', gs.penPressure);
            const ps = localStorage.getItem('penStabilization'); if (ps !== null) gs.penStabilization = Number(ps);
        } catch { /* ignore */ }
        // The scale belongs to the drawing. Set even when absent: settings are merged, so the
        // last document's scale would otherwise carry over into this one.
        const drawingScale = normalizeDrawingScale(gs.drawingScale);
        gs.drawingScale = drawingScale === 1 ? undefined : drawingScale;
        setStore("globalSettings", gs);

        // Reset canvas background to default before theme applies
        setStore("canvasBackgroundColor", '#ffffff');

        // Apply theme from document if present, otherwise keep current theme.
        if (gs.theme) {
            setTheme(gs.theme);
        }

        // Determine docType with version-aware defaults:
        // - v4: use stored docType
        // - v3: default to 'slides' (v3 is inherently slide-based)
        // - v1/v2 legacy: default to 'infinite' (pre-slide format)
        const loadedDocType = doc.metadata?.docType || (doc.version >= 3 ? 'slides' : 'infinite');
        setStore("docType", loadedDocType);
        setStore("showSlideNavigator", isPagedDocType(loadedDocType));
        setStore("showSlideToolbar", true);
        // A deck that arrives with notes (an imported .pptx, a colleague's file) opens with the
        // notes strip showing; otherwise they would be invisible until someone went looking.
        // Never closes it: a deck without notes leaves the strip as the user left it.
        if (loadedDocType === 'slides' && (doc.slides || []).some((s: Slide) => !!s.notes?.trim())) {
            toggleSpeakerNotes(true);
        }
        setStore("showUtilityToolbar", false);

        // Animation mode: restore the frame timeline(s) (healing a missing one so
        // an 'animation' doc always has rows for its layers), reset the playhead.
        // Multi-scene docs carry every scene keyed by slide id in `animScenes`;
        // the first slide's scene becomes active, the rest go to the stash.
        if (loadedDocType === 'animation') {
            const scenes: Record<string, AnimTimeline> = doc.animScenes ? JSON.parse(JSON.stringify(doc.animScenes)) : {};
            const firstId = slides[0]?.id;
            const active: AnimTimeline = (firstId && scenes[firstId])
                || (doc.animTimeline ? JSON.parse(JSON.stringify(doc.animTimeline)) : createDefaultAnimTimeline(layers.map((l: Layer) => l.id)));
            if (firstId) delete scenes[firstId];
            setAnimTimeline(active);
            setStore("animScenes", reconcile(scenes));
        } else {
            setAnimTimeline(null);
            setStore("animScenes", reconcile({}));
        }
        setStore("animCurrentFrame", 0);
        setStore("animPlaying", false);
        setStore("animFrameSelection", null);
        setStore("showAnimTimeline", loadedDocType === 'animation');

        setStore("activeSlideIndex", 0);
        setStore("selection", []);
        setStore("gameScript", typeof doc.gameScript === 'string' ? doc.gameScript : '');
        setStore("gameAuthoringMode", doc.gameAuthoringMode === 'code' ? 'code' : 'visual');
        setStore("sceneBehaviors", Array.isArray(doc.sceneBehaviors) ? doc.sceneBehaviors : []);
        setStore("gameVars", Array.isArray(doc.gameVars) ? doc.gameVars : []);
        // Blueprints: owner-keyed map; migrate a legacy single scene graph into blueprints[''].
        const loadedBlueprints: Record<string, import('../game/blueprint-types').Blueprint> = {};
        if (doc.blueprints && typeof doc.blueprints === 'object') {
            for (const [owner, g] of Object.entries(doc.blueprints)) {
                if (g && Array.isArray((g as any).nodes)) loadedBlueprints[owner] = { nodes: (g as any).nodes, edges: (g as any).edges ?? [] };
            }
        } else if (doc.blueprint && Array.isArray(doc.blueprint.nodes)) {
            loadedBlueprints[''] = { nodes: doc.blueprint.nodes, edges: doc.blueprint.edges ?? [] };
        }
        setStore("blueprints", loadedBlueprints);
        setStore("gameActive", false);

        // Apply first slide's explicit background if set (overrides theme default)
        const firstSlideBg = slides.length > 0 ? slides[0].backgroundColor : '';
        if (firstSlideBg) {
            setStore("canvasBackgroundColor", firstSlideBg);
        }
        // Apply first slide's canvas texture (or reset to 'none' if unset)
        setStore("canvasTexture", slides[0]?.canvasTexture ?? 'none');
        // Sync canvas dimensions with the first slide — saveActiveSlide writes
        // store.dimensions back into the slide, so a stale value here would
        // silently overwrite the loaded page size on the first slide action.
        if (slides[0]?.dimensions) {
            setStore("dimensions", { ...slides[0].dimensions });
        }

        if (!layers.some((l: Layer) => l.id === store.activeLayerId)) {
            setStore("activeLayerId", layers[0]?.id || 'default-layer');
        }

        // Initial view focus
        setTimeout(() => {
            const firstSlide = store.slides[0];
            if (store.appMode === 'design' && openViewPolicy() === 'fit') {
                fitOpenedDocument();
            } else if (store.appMode === 'design' && firstSlide?.lastViewState) {
                setViewState(firstSlide.lastViewState);
            } else {
                zoomToFitSlide();
            }
        }, 100);
    });

    // Clear history on new document load
    clearHistory();
    documentReplaced();
    // After the store settles: listeners such as the Missing Fonts check read the new document.
    queueMicrotask(() => { for (const fn of documentLoadedListeners) { try { fn(); } catch (e) { console.error(e); } } });
};

const documentLoadedListeners = new Set<() => void>();
/** Run `fn` after every document load (open, import, autosave restore). Returns an unsubscribe. */
export const onDocumentLoaded = (fn: () => void): (() => void) => {
    documentLoadedListeners.add(fn);
    return () => documentLoadedListeners.delete(fn);
};

// --- Document Type Actions ---

export const setDocType = (type: DocType) => {
    if (type !== store.docType) pushToHistory();
    batch(() => {
        setStore("docType", type);
        setStore("showSlideNavigator", isPagedDocType(type));
    });
};

/**
 * Artwork that fell off its page when the page shrank: the page, and where the object was left.
 * An object that has moved since is ordinary parked artwork. For this session only.
 */
const leftBehindBy = new Map<string, { pageId: string; x: number; y: number }>();

/**
 * Give pages new sizes (`sizeOf` returns null for a page that keeps its own) and lay them out
 * left to right again. Each page's artwork moves with it. One undo step; none if no size changes.
 *
 * Artwork parked beyond a page's right or bottom edge keeps its distance from that edge, so a
 * page that grows does not adopt it. The exception is artwork that was on the page until it
 * shrank: that keeps its place from the page's corner, so growing the page takes it back.
 */
const resizePages = (sizeOf: (s: Slide, i: number) => { width: number; height: number } | null) => {
    // Raw, not reactive: a tracked read costs many times more, over every object and page.
    const before = unwrap(store.slides), elements = unwrap(store.elements);
    const next = before.map((s, i) => {
        const size = sizeOf(s, i);
        const resized = !!size && (size.width !== s.dimensions.width || size.height !== s.dimensions.height);
        return { ...s, dimensions: size ?? { ...s.dimensions }, spatialPosition: { ...s.spatialPosition }, ...(resized && { thumbnail: undefined }) };
    });
    if (next.every((s, i) => s.dimensions.width === before[i].dimensions.width && s.dimensions.height === before[i].dimensions.height)) return;

    pushToHistory();

    // Where each object goes, relative to a page: its owner, or the nearest page if it is parked.
    const masters = masterLayerIds();
    const over = next.map(() => ({ left: 0, right: 0 }));   // how far artwork reaches past each page's sides
    const fallen: number[] = [];
    let newlyFallen = 0;
    const homes = elements.map((el, i) => {
        const owner = ownerSlideIndex(el, before);
        const mark = owner < 0 ? leftBehindBy.get(el.id) : undefined;
        const origin = mark && mark.x === el.x && mark.y === el.y ? before.findIndex(s => s.id === mark.pageId) : -1;
        let page = owner >= 0 ? owner : origin >= 0 ? origin : nearestSlideIndex(el, before);
        if (page < 0) return null;
        const from = before[page];
        const w = el.width || 0, h = el.height || 0;
        const rx = el.x - from.spatialPosition.x, ry = el.y - from.spatialPosition.y;
        const holds = (d: { width: number; height: number }) =>
            rx + w / 2 >= 0 && rx + w / 2 <= d.width && ry + h / 2 >= 0 && ry + h / 2 <= d.height;
        let growX = 0, growY = 0;
        if (origin >= 0) {
            if (!holds(next[page].dimensions)) fallen.push(i);
        } else if (owner < 0) {
            if (rx >= from.dimensions.width) growX = next[page].dimensions.width - from.dimensions.width;
            if (ry >= from.dimensions.height) growY = next[page].dimensions.height - from.dimensions.height;
        } else if (holds(from.dimensions) && !holds(next[page].dimensions)) {
            // Master artwork shows on every page from wherever it is kept, so keep it on a page it fits.
            const fits = masters.has(el.layerId) ? next.findIndex(s => holds(s.dimensions)) : -1;
            if (fits >= 0) page = fits; else { fallen.push(i); newlyFallen++; }
        }
        // Artwork past a page's side must not end up on the page beside it. Artwork that already
        // reached over another page, or is level with none, needs no room made for it.
        const x1 = rx + growX + Math.min(0, w), x2 = rx + growX + Math.max(0, w);
        const right = x2 - next[page].dimensions.width;
        if (x1 < 0 || right > 0) {
            const top = el.y + Math.min(0, h), bottom = el.y + Math.max(0, h);
            const left = el.x + Math.min(0, w), end = el.x + Math.max(0, w);
            const beside = (s: Slide) => top < s.spatialPosition.y + s.dimensions.height && bottom > s.spatialPosition.y;
            const touches = (s: Slide) => beside(s) && left < s.spatialPosition.x + s.dimensions.width && end > s.spatialPosition.x;
            if (next.some((s, j) => j !== page && beside(s)) && !before.some((s, j) => j !== page && touches(s))) {
                over[page].left = Math.max(over[page].left, -x1);
                over[page].right = Math.max(over[page].right, right);
            }
        }
        return { page, dx: growX - from.spatialPosition.x, dy: next[page].spatialPosition.y + growY - from.spatialPosition.y };
    });

    let x = 0;
    next.forEach((s, i) => {
        s.spatialPosition.x = x;
        s.lastViewState = undefined;    // a view saved for the old place
        const reach = over[i].right + (over[i + 1]?.left ?? 0);
        x += s.dimensions.width + Math.max(PAGE_GAP, reach ? reach + 16 : 0);
    });
    const moved = elements.map((el, i) => {
        const home = homes[i];
        if (!home) return el;
        const dx = next[home.page].spatialPosition.x + home.dx;
        return dx || home.dy ? { ...el, ...movedBy(el, dx, home.dy) } : el;
    });

    batch(() => {
        setStore("slides", next);
        setStore("elements", moved);
        const active = next[store.activeSlideIndex];
        if (active) setStore("dimensions", { ...active.dimensions });
    });
    zoomToFitSlide();
    bumpDirtyRevision();
    for (const i of fallen) leftBehindBy.set(moved[i].id, { pageId: next[homes[i]!.page].id, x: moved[i].x, y: moved[i].y });
    if (newlyFallen) showToast(t('pages.leftBehind', { n: newlyFallen }), 'info', 5000);
};

/**
 * Resize every page, or with `applyAll` false one page (`pageIndex`, by default the active one).
 * Artwork that no longer fits stays beside its page, on the pasteboard.
 */
export const setPageSize = (width: number, height: number, applyAll: boolean = true, pageIndex = store.activeSlideIndex) => {
    if (!isPagedDocType(store.docType) || !Number.isFinite(width) || !Number.isFinite(height)) return;
    const size = { width: Math.max(16, Math.round(width)), height: Math.max(16, Math.round(height)) };
    resizePages((_, i) => applyAll || i === pageIndex ? { ...size } : null);
};

/**
 * Turn every page, or one page, to portrait or landscape by swapping its width and height.
 * Square pages have no orientation. Turning a page there and back puts its artwork back on it.
 */
export const setPageOrientation = (orientation: 'portrait' | 'landscape', applyAll: boolean = true, pageIndex = store.activeSlideIndex) => {
    if (!isPagedDocType(store.docType)) return;
    resizePages(({ dimensions: d }, i) =>
        (applyAll || i === pageIndex) && (orientation === 'portrait' ? d.width > d.height : d.height > d.width)
            ? { width: d.height, height: d.width } : null);
};

// --- State Morphing Actions ---

export const toggleStatePanel = (visible?: boolean) => {
    setPanelOpen('state', visible);
};

export const addDisplayState = (name: string) => {
    const id = generateId('state');
    const overrides: Record<string, Partial<any>> = {};

    // Capture current values for all elements
    store.elements.forEach(el => {
        overrides[el.id] = {
            x: el.x,
            y: el.y,
            width: el.width,
            height: el.height,
            opacity: el.opacity,
            angle: el.angle,
            backgroundColor: el.backgroundColor,
            strokeColor: el.strokeColor,
            text: el.text
        };
    });

    const newState: DisplayState = { id, name, overrides: overrides as any };
    setStore("states", (prev) => [...prev, newState]);
    setStore("activeStateId", id);
    bumpDirtyRevision();
    showToast(`State "${name}" captured`, 'success');
};

export const updateDisplayState = (id: string) => {
    const stateIndex = store.states.findIndex(s => s.id === id);
    if (stateIndex === -1) return;

    const overrides: Record<string, Partial<any>> = {};
    store.elements.forEach(el => {
        overrides[el.id] = {
            x: el.x,
            y: el.y,
            width: el.width,
            height: el.height,
            opacity: el.opacity,
            angle: el.angle,
            backgroundColor: el.backgroundColor,
            strokeColor: el.strokeColor,
            text: el.text
        };
    });

    setStore("states", stateIndex, "overrides", overrides as any);
    bumpDirtyRevision();
    showToast(`State updated`, 'success');
};

export const deleteDisplayState = (id: string) => {
    setStore("states", (prev) => prev.filter(s => s.id !== id));
    if (store.activeStateId === id) {
        setStore("activeStateId", undefined);
    }
    bumpDirtyRevision();
    showToast(`State deleted`, 'info');
};

export const applyDisplayState = async (id: string, animate: boolean = true) => {
    const targetState = store.states.find(s => s.id === id);
    if (!targetState) return;

    setStore("activeStateId", id);

    if (animate) {
        const { MorphAnimator } = await import("../utils/animation/morph-animator");
        MorphAnimator.morphTo(targetState);
    } else {
        // Immediate apply
        batch(() => {
            Object.entries(targetState.overrides).forEach(([elId, targetProps]) => {
                updateElement(elId, targetProps, false);
            });
        });
    }
};

export const applyNextState = async () => {
    if (store.states.length === 0) return;
    const currentIndex = store.states.findIndex(s => s.id === store.activeStateId);
    const nextIndex = (currentIndex + 1) % store.states.length;
    await applyDisplayState(store.states[nextIndex].id);
};

export const applyPreviousState = async () => {
    if (store.states.length === 0) return;
    const currentIndex = store.states.findIndex(s => s.id === store.activeStateId);
    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) prevIndex = store.states.length - 1;
    await applyDisplayState(store.states[prevIndex].id);
};


export const resetToNewDocument = (docType: DocType = 'slides', pageSize?: { width: number, height: number }, anim?: { fps?: number, frameCount?: number }) => {
    const doc = createSlideDocument('Untitled', docType, pageSize, anim);
    loadDocument(doc);
    // Clear auto-save data (inline to avoid circular import with storage/auto-save)
    try { localStorage.removeItem('yappy:autosave'); localStorage.removeItem('yappy:autosave:meta'); } catch {}
    void idbDelete('yappy:autosave');
    setStore("isDirty", false);
    setStore("welcomeDismissed", true);
    setStore("showSlideToolbar", true);
    setStore("showUtilityToolbar", false);
    // A new document starts in the same tool a fresh load would — otherwise "New sketch"
    // inherits whatever tool the previous drawing ended in, and the first click on the
    // blank canvas draws with it.
    setStore("selectedTool", readDefaultTool());
    setStore("toolLocked", false);
    // Default to 100% zoom for new documents, centered on the first slide.
    // Design pages are often taller/wider than the window (stories, posters,
    // A4) — fit the page in view instead so the user sees the whole frame.
    // The animation Stage is a fixed frame too: fit it so it's fully visible.
    setTimeout(() => {
        if (docType === 'design' || docType === 'animation') {
            zoomToFitSlide();
            return;
        }
        const firstSlide = store.slides[0];
        if (firstSlide) {
            const { x: sx, y: sy } = firstSlide.spatialPosition;
            const { width: sW, height: sH } = firstSlide.dimensions;
            const area = canvasArea(); // the drawing area, not the window (#495)
            setStore('viewState', {
                scale: 1,
                panX: (area.width - sW) / 2 - sx,
                panY: (area.height - sH) / 2 - sy
            });
        } else {
            setStore('viewState', { scale: 1, panX: 0, panY: 0 });
        }
    }, 120);
    showToast(`New ${docType === 'slides' ? 'presentation' : docType === 'design' ? 'design' : docType === 'animation' ? 'animation' : 'sketch'} created`, 'info');
};

export const duplicateElement = (id: string) => {
    const el = store.elements.find(e => e.id === id);
    if (!el) return;

    pushToHistory();
    const newId = generateId(el.type);
    const offset = 20 / store.viewState.scale;

    // Deep copy objects
    const newElement: DrawingElement = {
        ...el,
        id: newId,
        x: el.x + offset,
        y: el.y + offset,
        points: el.points ? ((el.points.length > 0 && typeof el.points[0] === 'number') ? [...(el.points as number[])] : (el.points as any[]).map(p => ({ ...p }))) : undefined,
        roundness: el.roundness ? { ...el.roundness } : null,
        crop: el.crop ? { ...el.crop } : null,
        // bounds/meta might need attention too but boundElements usually reset or logic specific
        boundElements: null, // Don't copy bindings directly for now
        groupIds: el.groupIds ? [...el.groupIds] : undefined,
        seed: Math.floor(Math.random() * 2147483647)
    };

    setStore("elements", els => [...els, newElement]);
    setStore("selection", [newId]); // Select new
};

export const groupSelected = () => {
    if (store.selection.length < 2) return;

    pushToHistory();
    const groupId = generateId('group');

    setStore("elements",
        (el) => store.selection.includes(el.id),
        "groupIds",
        (ids) => {
            const currentIds = ids || [];
            return [...currentIds, groupId];
        }
    );
};

export const ungroupSelected = () => {
    if (store.selection.length === 0) return;

    // 1. Identify outermost group IDs from selection
    const outerGroupIds = new Set<string>();
    store.elements.forEach(el => {
        if (store.selection.includes(el.id) && el.groupIds && el.groupIds.length > 0) {
            outerGroupIds.add(el.groupIds[el.groupIds.length - 1]);
        }
    });

    if (outerGroupIds.size === 0) return;

    pushToHistory();

    // 2. Remove these IDs from ALL elements that have them as outermost
    setStore("elements",
        (el) => {
            if (!el.groupIds || el.groupIds.length === 0) return false;
            const lastId = el.groupIds[el.groupIds.length - 1];
            return outerGroupIds.has(lastId);
        },
        "groupIds",
        (ids) => {
            if (!ids) return ids;
            return ids.slice(0, -1);
        }
    );

    // Drop the dissolved groups' names too. Not just tidiness: group ids come from a
    // counter that can hand out an id a dissolved group already used, and a leftover
    // `groupNames` entry would then attach the old name to a brand-new, unrelated group
    // — so ungroup → regroup silently resurrected a name the user had just discarded.
    setStore("elements",
        (el) => !!el.groupNames && Object.keys(el.groupNames).some(gid => outerGroupIds.has(gid)),
        (el) => {
            const next = { ...(el.groupNames ?? {}) };
            for (const gid of outerGroupIds) delete next[gid];
            return { groupNames: Object.keys(next).length ? next : undefined } as any;
        }
    );
};

/**
 * Make Clipping Mask (Illustrator Ctrl+7) — the TOP selected object becomes a clip shape
 * that masks the other selected objects to its outline. The mask is hidden (isClipMask) and
 * the clipped objects reference it via clipMaskId; all are grouped so they move together.
 */
export const makeClippingMask = (maskType: 'clip' | 'opacity' = 'clip') => {
    const sel = [...store.selection];
    if (sel.length < 2) { showToast('Mask: select 2+ objects', 'info'); return; }
    const idxOf = (id: string) => store.elements.findIndex(e => e.id === id);
    let maskId = sel[0];
    for (const id of sel) if (idxOf(id) > idxOf(maskId)) maskId = id; // topmost in z-order
    const clippedIds = sel.filter(id => id !== maskId);
    if (clippedIds.length === 0) return;
    pushToHistory();
    const groupId = generateId('clip');
    setStore('elements', (e: DrawingElement) => sel.includes(e.id), 'groupIds', (ids: string[] | undefined) => [...(ids || []), groupId]);
    setStore('elements', (e: DrawingElement) => e.id === maskId, 'isClipMask', () => true);
    setStore('elements', (e: DrawingElement) => clippedIds.includes(e.id), () => ({ clipMaskId: maskId, maskType }));
    setStore('selection', clippedIds);
    bumpDirtyRevision();
    showToast(maskType === 'opacity' ? 'Opacity mask created' : 'Clipping mask created', 'success');
};

/** Make an opacity (luminance) mask — the top object's brightness becomes the others' alpha. */
export const makeOpacityMask = () => makeClippingMask('opacity');

// ── Artboards (named export regions) ─────────────────────────────────────────

export const ARTBOARD_PRESETS: Record<string, [number, number]> = {
    'Square 1080': [1080, 1080], 'A4 Portrait': [794, 1123], 'A4 Landscape': [1123, 794],
    'Instagram Story': [1080, 1920], 'Web 1280': [1280, 800], 'Slide 16:9': [1920, 1080],
};

/** Add an artboard (preset size, or 'selection' to fit the current selection's bounds). */
export const addArtboard = (preset?: string, x?: number, y?: number): string => {
    let w = 1080, h = 1080;
    if (preset === 'selection' && store.selection.length) {
        // Tight to what you see (Inkscape's Ctrl+Shift+R) — this used to add 20px a side, so a
        // 1280 circle got a 1320 frame.
        const b = artworkBounds(store.elements.filter(e => store.selection.includes(e.id)));
        if (b) { x = b.minX; y = b.minY; w = b.maxX - b.minX; h = b.maxY - b.minY; }
    } else if (preset && ARTBOARD_PRESETS[preset]) { [w, h] = ARTBOARD_PRESETS[preset]; }
    const ax = x ?? (store.artboards.length ? Math.max(...store.artboards.map(a => a.x + a.width)) + 40 : 0);
    const ay = y ?? 0;
    const ab: Artboard = { id: generateId('ab' as any), name: (preset && preset !== 'selection' ? preset : `Artboard ${store.artboards.length + 1}`), x: ax, y: ay, width: Math.max(1, w), height: Math.max(1, h), background: '#ffffff' };
    pushToHistory();
    setStore('artboards', list => [...list, ab]);
    bumpDirtyRevision();
    showToast(`Artboard added (${Math.round(ab.width)}×${Math.round(ab.height)})`, 'success');
    return ab.id;
};

/**
 * Where a new frame of `height` should go when the caller didn't say: to the right of every
 * artboard sharing its row band (y overlap), so a new or duplicated frame never lands on top
 * of one that's already there. `fromX` is the frame being copied, if any.
 */
const nextArtboardSlot = (y: number, height: number, gap: number, fromRight?: number): number => {
    let right = fromRight ?? -Infinity;
    for (const a of store.artboards) {
        if (a.y < y + height && a.y + a.height > y) right = Math.max(right, a.x + a.width);
    }
    return Number.isFinite(right) ? right + gap : 0;
};

const clampArtboardSize = (n: number) => Math.max(1, Math.min(100000, Math.round(Number.isFinite(n) ? n : 1080)));

/**
 * Create one or more blank artboards of a custom size in a row (the New Artboard dialog and the
 * Artboard tool). `count` copies are laid out left-to-right with `gap` between them — side-by-
 * side variations of one design. Without x/y they go to the right of existing frames in the top
 * row. One undo step. Returns the new ids, the first one selected.
 */
export const createArtboards = (opts: { width: number; height: number; name?: string; count?: number; gap?: number; x?: number; y?: number; background?: string }): string[] => {
    const width = clampArtboardSize(opts.width), height = clampArtboardSize(opts.height);
    const count = Math.max(1, Math.min(50, Math.floor(opts.count ?? 1)));
    const gap = Math.max(0, opts.gap ?? 40);
    const y = opts.y ?? 0;
    let x = opts.x ?? nextArtboardSlot(y, height, gap);
    const base = (opts.name ?? '').trim();
    const created: Artboard[] = [];
    for (let i = 0; i < count; i++) {
        const n = store.artboards.length + created.length + 1;
        const name = base ? (count > 1 ? `${base} ${i + 1}` : base) : `Artboard ${n}`;
        created.push({ id: generateId('ab' as any), name, x, y, width, height, background: opts.background ?? '#ffffff' });
        x += width + gap;
    }
    pushToHistory();
    setStore('artboards', list => [...list, ...created]);
    setStore('activeArtboardId', created[0].id);
    bumpDirtyRevision();
    showToast(count > 1 ? `${count} artboards added (${width}×${height})` : `Artboard added (${width}×${height})`, 'success');
    return created.map(a => a.id);
};

export const openArtboardDialog = (opts?: { x?: number; y?: number; sourceId?: string }) =>
    setStore('artboardDialog', { open: true, x: opts?.x, y: opts?.y, sourceId: opts?.sourceId });
export const closeArtboardDialog = () => setStore('artboardDialog', { open: false });
export const toggleArtboardTool = (active?: boolean) => {
    const next = active ?? !store.artboardToolActive;
    if (next) exitAllToolModes();
    setStore('artboardToolActive', next);
};

export const setActiveArtboard = (id: string | null) => setStore('activeArtboardId', id);
export const deleteArtboard = (id: string) => { pushToHistory(); setStore('artboards', list => list.filter(a => a.id !== id)); if (store.activeArtboardId === id) setStore('activeArtboardId', null); bumpDirtyRevision(); };
export const renameArtboard = (id: string, name: string) => { setStore('artboards', (a: Artboard) => a.id === id, 'name', () => name); bumpDirtyRevision(); };
export const updateArtboard = (id: string, patch: Partial<Artboard>) => { pushToHistory(); setStore('artboards', (a: Artboard) => a.id === id, () => patch); bumpDirtyRevision(); };
/** Live (no-history) artboard rect update — for drag/resize gestures. Call
 *  pushToHistory() once at the start of the gesture, then this on each move. */
export const updateArtboardLive = (id: string, patch: Partial<Artboard>) => { setStore('artboards', (a: Artboard) => a.id === id, () => patch); bumpDirtyRevision(); };

/**
 * Rearrange All Artboards (Illustrator's grid layout). Lays every artboard out
 * left-to-right, top-to-bottom in `columns` columns (auto ≈ √n when omitted),
 * separated by `gap`. Each row's height is the tallest artboard in it. Artboards
 * are export-region markers, so this only moves the frames, not the artwork.
 */
export const rearrangeArtboards = (columns = 0, gap = 40) => {
    const list = store.artboards;
    if (list.length === 0) return;
    const cols = Math.max(1, columns > 0 ? Math.floor(columns) : Math.ceil(Math.sqrt(list.length)));
    pushToHistory();
    let rowY = 0;
    for (let start = 0; start < list.length; start += cols) {
        const row = list.slice(start, start + cols);
        let colX = 0, rowH = 0;
        for (const ab of row) {
            const id = ab.id, x = colX, y = rowY;
            setStore('artboards', (a: Artboard) => a.id === id, () => ({ x, y }));
            colX += ab.width + gap;
            rowH = Math.max(rowH, ab.height);
        }
        rowY += rowH + gap;
    }
    bumpDirtyRevision();
    showToast(`Arranged ${list.length} artboard${list.length === 1 ? '' : 's'} in ${cols} column${cols === 1 ? '' : 's'}`, 'success');
};

/**
 * Duplicate an artboard and the artwork sitting on it, placed to the right
 * (Illustrator's Alt-drag with the artboard tool). Returns the new artboard id.
 */
export const duplicateArtboard = (id?: string, gap = 40, count = 1): string | null => {
    const src = store.artboards.find(a => a.id === (id ?? store.activeArtboardId ?? store.artboards[0]?.id));
    if (!src) { showToast('No artboard to duplicate', 'error'); return null; }
    const n = Math.max(1, Math.min(50, Math.floor(count)));
    // Clone the elements whose centre lies within the source artboard.
    const inside = store.elements.filter(e => {
        const cx = e.x + e.width / 2, cy = e.y + e.height / 2;
        return cx >= src.x && cx <= src.x + src.width && cy >= src.y && cy <= src.y + src.height;
    });
    // Copies go past every frame already in this row — a second "Duplicate" used to land
    // exactly on top of the first copy, since both measured from the source.
    const firstX = nextArtboardSlot(src.y, src.height, gap, src.x + src.width);
    const nextId = idBatch();
    const newAbs: Artboard[] = [];
    const clones: DrawingElement[] = [];
    for (let i = 0; i < n; i++) {
        const dx = firstX + i * (src.width + gap) - src.x, dy = 0;
        newAbs.push({ ...src, id: nextId('ab'), name: n > 1 ? `${src.name} ${i + 2}` : `${src.name} copy`, x: src.x + dx, y: src.y + dy });
        clones.push(...cloneElementsAt(inside, dx, dy, nextId));
    }
    pushToHistory();
    setStore('artboards', list => [...list, ...newAbs]);
    if (clones.length) setStore('elements', list => [...list, ...clones]);
    setStore('activeArtboardId', newAbs[0].id);
    bumpDirtyRevision();
    const per = inside.length;
    showToast(n > 1
        ? `${n} copies of “${src.name}” (+${per} object${per === 1 ? '' : 's'} each)`
        : `Duplicated artboard (+${per} object${per === 1 ? '' : 's'})`, 'success');
    return newAbs[0].id;
};

/**
 * Visual bounds of `els` (rotation, stroke, effects — utils/element-bounds), or null when there is
 * nothing with a finite, non-empty box to fit to.
 */
const artworkBounds = (els: DrawingElement[]) => {
    if (els.length === 0) return null;
    const b = elementsBounds(els);
    return b.maxX > b.minX || b.maxY > b.minY ? b : null;
};

/** Resize/move artboard `ab` onto bounds `b` grown by `pad`. One undo step. */
const setArtboardToBounds = (ab: Artboard, b: { minX: number; minY: number; maxX: number; maxY: number }, pad: number) => {
    const p = Math.max(0, Number.isFinite(pad) ? pad : 0);
    pushToHistory();
    setStore('artboards', (a: Artboard) => a.id === ab.id, () => ({
        x: b.minX - p, y: b.minY - p,
        width: Math.max(1, (b.maxX - b.minX) + p * 2), height: Math.max(1, (b.maxY - b.minY) + p * 2),
    }));
    bumpDirtyRevision();
};

/** Elements whose centre sits on artboard `ab` — "its artwork". */
const elementsOnArtboard = (ab: Artboard) => store.elements.filter(e => {
    const cx = e.x + e.width / 2, cy = e.y + e.height / 2;
    return cx >= ab.x && cx <= ab.x + ab.width && cy >= ab.y && cy <= ab.y + ab.height;
});

/**
 * Fit an artboard to its artwork bounds (Illustrator's "Fit to Artwork Bounds"). Tight by
 * default — Illustrator adds no margin; pass `pad` for one.
 */
export const fitArtboardToArtwork = (id?: string, pad = 0): boolean => {
    const ab = store.artboards.find(a => a.id === (id ?? store.activeArtboardId ?? store.artboards[0]?.id));
    if (!ab) { showToast('No artboard selected', 'error'); return false; }
    const b = artworkBounds(elementsOnArtboard(ab));
    if (!b) { showToast('Artboard has no artwork to fit', 'info'); return false; }
    setArtboardToBounds(ab, b, pad);
    showToast('Artboard fit to artwork', 'success');
    return true;
};

/**
 * Resize Artboard to Selection — Inkscape's Ctrl+Shift+R ("Resize page to drawing or
 * selection"). The artboard snaps exactly onto the selection's visual bounds (stroke included,
 * so nothing is clipped on export), with `pad` extra a side if asked. Nothing selected → fits
 * the artboard's own artwork instead, as Inkscape does.
 *
 * Which artboard: `id` if given, else the one under the selection's centre, else the active one.
 * No artboard at all → one is created at the selection, so the shortcut never just fails.
 */
export const fitArtboardToSelection = (id?: string, pad = 0): boolean => {
    const sel = store.elements.filter(e => store.selection.includes(e.id));
    if (sel.length === 0) return fitArtboardToArtwork(id, pad);
    const b = artworkBounds(sel);
    if (!b) { showToast('Selection has no size to fit', 'info'); return false; }
    const cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2;
    const ab = (id ? store.artboards.find(a => a.id === id) : undefined)
        ?? store.artboards.find(a => cx >= a.x && cx <= a.x + a.width && cy >= a.y && cy <= a.y + a.height)
        ?? store.artboards.find(a => a.id === store.activeArtboardId)
        ?? store.artboards[0];
    if (!ab) {
        if (id) { showToast('No such artboard', 'error'); return false; }
        addArtboard('selection');
        return true;
    }
    setArtboardToBounds(ab, b, pad);
    setStore('activeArtboardId', ab.id);
    showToast(`Artboard resized to selection (${Math.round(ab.width)} × ${Math.round(ab.height)})`, 'success');
    return true;
};

/**
 * Convert to Shape (Illustrator effect): replace each selected element with a
 * rectangle, rounded rectangle, or ellipse sized to its bounding box, keeping the
 * element's style. Destructive (geometry is baked).
 */
export const convertToShape = (ids: string[], shape: 'rectangle' | 'rounded' | 'ellipse', radius = 20): string[] => {
    const targets = store.elements.filter(e => ids.includes(e.id));
    if (targets.length === 0) { showToast('Convert to Shape: select an object', 'info'); return []; }
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), () => ({
        type: shape === 'ellipse' ? 'circle' : 'rectangle',
        roundness: shape === 'rounded' ? radius : null,
        borderRadius: shape === 'rounded' ? radius : undefined,
        // Drop any path/point geometry so the element renders as the new primitive.
        pathAnchors: undefined, pathSubpaths: undefined, pathClosed: undefined, points: undefined,
        starPoints: undefined, polygonSides: undefined, burstPoints: undefined,
    } as Partial<DrawingElement>));
    bumpDirtyRevision();
    showToast(`Converted to ${shape}`, 'success');
    return targets.map(t => t.id);
};

/**
 * Split Into Grid (Object › Path › Split Into Grid): replace a rectangle with an
 * rows×cols grid of smaller rectangles. Returns the new cell ids.
 */
export const splitIntoGrid = (id: string, rows = 4, cols = 4, gap = 0): string[] => {
    const src = store.elements.find(e => e.id === id) ?? store.elements.find(e => store.selection.includes(e.id));
    if (!src) { showToast('Split Into Grid: select a shape', 'info'); return []; }
    const r = Math.max(1, Math.floor(rows)), c = Math.max(1, Math.floor(cols));
    const cellW = (src.width - gap * (c - 1)) / c;
    const cellH = (src.height - gap * (r - 1)) / r;
    if (cellW <= 0 || cellH <= 0) { showToast('Grid too fine for this shape', 'error'); return []; }
    const batchIds = new Set<string>(store.elements.map(e => e.id));
    const cells: DrawingElement[] = [];
    for (let ri = 0; ri < r; ri++) for (let ci = 0; ci < c; ci++) {
        const nid = generateId(src.type, batchIds); batchIds.add(nid);
        cells.push({
            ...JSON.parse(JSON.stringify(src)),
            id: nid, type: 'rectangle',
            x: src.x + ci * (cellW + gap), y: src.y + ri * (cellH + gap),
            width: cellW, height: cellH,
            pathAnchors: undefined, pathSubpaths: undefined, pathClosed: undefined, points: undefined,
        } as DrawingElement);
    }
    pushToHistory();
    setStore('elements', list => [...list.filter(e => e.id !== src.id), ...cells]);
    setStore('selection', cells.map(c => c.id));
    bumpDirtyRevision();
    showToast(`Split into ${r}×${c} grid`, 'success');
    return cells.map(c => c.id);
};

/**
 * Convert the selected shapes to ruler guides (Illustrator's Cmd+5): drops a
 * horizontal + vertical guide at each element's bounding edges, then removes the
 * shapes. Returns the new guide ids.
 */
export const convertToGuides = (ids?: string[]): string[] => {
    const sel = ids ?? [...store.selection];
    const targets = store.elements.filter(e => sel.includes(e.id));
    if (targets.length === 0) { showToast('Convert to Guides: select shapes', 'info'); return []; }
    pushToHistory();
    const guideIds: string[] = [];
    const seenV = new Set<number>(), seenH = new Set<number>();
    for (const e of targets) {
        for (const x of [Math.round(e.x), Math.round(e.x + e.width)]) {
            if (seenV.has(x)) continue; seenV.add(x);
            const id = generateId('guide'); guideIds.push(id);
            setStore('guides', g => [...g, { id, axis: 'v' as const, pos: x }]);
        }
        for (const y of [Math.round(e.y), Math.round(e.y + e.height)]) {
            if (seenH.has(y)) continue; seenH.add(y);
            const id = generateId('guide'); guideIds.push(id);
            setStore('guides', g => [...g, { id, axis: 'h' as const, pos: y }]);
        }
    }
    deleteElements(targets.map(t => t.id));
    showToast(`Converted to ${guideIds.length} guides`, 'success');
    return guideIds;
};

/** Toggle printer crop marks at each selected element's corners (Crop Marks effect). */
export const toggleObjectCropMarks = (ids?: string[], on?: boolean) => {
    const sel = ids ?? [...store.selection];
    if (sel.length === 0) return;
    const cur = store.elements.find(e => sel.includes(e.id))?.objectCropMarks;
    const next = on ?? !cur;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => sel.includes(e.id), () => ({ objectCropMarks: next }));
    bumpDirtyRevision();
    showToast(next ? 'Crop marks on' : 'Crop marks off', 'info');
};

/** Outline (wireframe) view — render path outlines only, no fills (View > Outline). */
export const toggleOutlineView = (on?: boolean) => {
    const next = on ?? !store.outlineView;
    setStore('outlineView', next);
    bumpDirtyRevision();
    showToast(next ? 'Outline view on' : 'Outline view off', 'info');
};

/** Trim View — temporarily hide everything outside the artboards (View > Trim View). */
export const toggleTrimView = (on?: boolean) => {
    const next = on ?? !store.trimView;
    if (next && (!store.artboards || store.artboards.length === 0)) {
        showToast('Trim View needs at least one artboard', 'error');
        return;
    }
    setStore('trimView', next);
    bumpDirtyRevision();
    showToast(next ? 'Trim view on' : 'Trim view off', 'info');
};

// ── Fill & Stroke (the two paint channels, Illustrator-style) ────────────────

/** Aim the Fill & Stroke control at one channel (Illustrator's X). */
export const setActivePaint = (channel: PaintChannel) => setStore('activePaint', channel);

/** Flip which channel is aimed at. */
export const toggleActivePaint = () =>
    setStore('activePaint', (c) => (c === 'fill' ? 'stroke' : 'fill'));

/** Is this "no paint at all"? Both spellings occur in documents, and neither renders. */
export const isNoPaint = (color?: string) => !color || color === 'transparent' || color === 'none';

/**
 * The colour to SHOW for a channel: the selection's, or the armed default when nothing is
 * selected — which is also exactly what the next shape drawn will use. A mixed selection
 * reports the first selected element's colour rather than nothing, so the swatch still has
 * something to draw and clicking it still means "make them all this".
 */
export const currentPaintColor = (channel: PaintChannel): string => {
    const el = store.selection.length
        ? store.elements.find(e => store.selection.includes(e.id))
        : undefined;
    const src = el ?? store.defaultElementStyles;
    const raw = channel === 'fill'
        ? src.backgroundColor
        // Text draws in `textColor || strokeColor`, so that is the colour to report for it.
        : ((el && (el.type === 'text' || el.type === 'richtext') && el.textColor) || src.strokeColor);
    return raw || (channel === 'fill' ? 'transparent' : '#000000');
};

/**
 * Do the selected elements disagree about this channel? Worth saying, not worth blocking on.
 *
 * The second length check is not redundant with the first. `store.selection` is a list of
 * IDs, and it is briefly allowed to name elements that no longer exist: any operation that
 * removes the selected elements does so in one `setStore('elements', …)` and clears the
 * selection in the next, and Solid runs effects BETWEEN those two writes. In that gap the
 * filter returns fewer elements than the selection claims — empty, for a plain delete — and
 * reading `sel[0].strokeColor` threw. This runs inside a reactive `title` binding, so the
 * throw reached the top-level ErrorBoundary and replaced the whole editor with "Something
 * went wrong", taking the toolbar (and therefore any way to press Ctrl+Z) with it.
 *
 * That is the crash a user hit repeatedly in one session — pressing Delete with two objects
 * selected, and running Pathfinder > Unite. The callers now batch (see `deleteElements`),
 * which closes the gap; this stays as the guard that makes a torn read harmless rather than
 * fatal, because "the selection names a missing element" is a state this function must
 * simply survive.
 */
export const paintColorIsMixed = (channel: PaintChannel): boolean => {
    if (store.selection.length < 2) return false;
    const sel = store.elements.filter(e => store.selection.includes(e.id));
    if (sel.length < 2) return false;
    const of = (e: DrawingElement) => channel === 'fill' ? e.backgroundColor : e.strokeColor;
    const first = of(sel[0]);
    return sel.some(e => of(e) !== first);
};

/**
 * Paint one channel: apply to the selection AND arm it as the default for the next shape.
 *
 * Arming the default matters as much as the apply — it is what makes "pick a colour, then
 * draw" work — and it is why this runs even with nothing selected. Pass `'transparent'` to
 * REMOVE the fill or stroke.
 */
export const setPaintColor = (channel: PaintChannel, color: string, ids?: string[], history = true) => {
    const targets = ids ?? [...store.selection];
    if (targets.length > 0) {
        // `history: false` is for the live drag of a colour picker, which emits on every
        // pointermove — one undo step per frame is not an undo history.
        if (history) pushToHistory();
        targets.forEach(id => {
            const el = store.elements.find(e => e.id === id);
            if (!el) return;
            if (channel === 'fill') {
                // A colour with fillStyle left on 'image'/'pattern'/a gradient would not show,
                // so painting a solid colour also means "become solid" — unless we are clearing
                // it, where the existing fill style is worth keeping for when a colour returns.
                updateElement(id, isNoPaint(color)
                    ? { backgroundColor: 'transparent' }
                    : { backgroundColor: color, fillStyle: 'solid' });
            } else {
                // For text the visible colour is `textColor || strokeColor`, so a baked-in
                // textColor would override strokeColor and the font would never change.
                updateElement(id, (el.type === 'text' || el.type === 'richtext')
                    ? { strokeColor: color, textColor: color }
                    : { strokeColor: color });
            }
        });
    }
    updateDefaultStyles(channel === 'fill'
        ? (isNoPaint(color) ? { backgroundColor: 'transparent' } : { backgroundColor: color, fillStyle: 'solid' })
        : { strokeColor: color, textColor: color });
    bumpDirtyRevision();
};

/** Illustrator's D: black stroke, no fill. */
export const resetPaintToDefaults = (ids?: string[]) => {
    const targets = ids ?? [...store.selection];
    // Snapshot once for the pair: two calls each pushing their own would make one press of
    // Reset take two presses of undo to get back from.
    if (targets.length > 0) pushToHistory();
    setPaintColor('fill', 'transparent', targets, false);
    setPaintColor('stroke', '#000000', targets, false);
};

/**
 * Swap each selected element's fill and stroke colours (Illustrator Shift+X).
 *
 * With nothing selected it swaps the ARMED DEFAULTS instead of doing nothing — the same key
 * on an empty canvas is how you set up the next shape, and returning early there made the
 * shortcut look broken.
 */
export const swapFillStroke = (ids?: string[]) => {
    const targets = ids ?? [...store.selection];
    if (targets.length === 0) {
        const d = store.defaultElementStyles;
        const fill = d.backgroundColor || 'transparent';
        const stroke = d.strokeColor || '#000000';
        setPaintColor('fill', stroke, []);
        setPaintColor('stroke', fill, []);
        return;
    }
    pushToHistory();
    setStore('elements', (e: DrawingElement) => targets.includes(e.id), (e) => ({
        backgroundColor: e.strokeColor,
        strokeColor: e.backgroundColor,
    }));
    bumpDirtyRevision();
};

/**
 * Object > Path > Clean Up — delete stray points, empty text frames and
 * unpainted objects (no fill AND no stroke). Returns the number removed.
 */
export const cleanUpElements = (): number => {
    const doomed = store.elements.filter(isCleanUpTarget).map(e => e.id);
    if (doomed.length === 0) { showToast('Nothing to clean up', 'info'); return 0; }
    deleteElements(doomed);
    showToast(`Cleaned up ${doomed.length} stray object${doomed.length === 1 ? '' : 's'}`, 'success');
    return doomed.length;
};

/** Delete swatches not referenced by any element. Returns the number removed. */
export const deleteUnusedSwatches = (): number => {
    const used = new Set<string>();
    for (const e of store.elements) {
        if (e.fillSwatchId) used.add(e.fillSwatchId);
        if (e.strokeSwatchId) used.add(e.strokeSwatchId);
    }
    const unused = store.swatches.filter(s => !used.has(s.id));
    if (unused.length === 0) { showToast('No unused swatches', 'info'); return 0; }
    pushToHistory();
    setStore('swatches', list => list.filter(s => used.has(s.id)));
    showToast(`Removed ${unused.length} unused swatch${unused.length === 1 ? '' : 'es'}`, 'success');
    return unused.length;
};

/**
 * Paste the current selection onto every other artboard at the same position
 * relative to the artboard the selection currently sits on (Edit > Paste on All
 * Artboards). Returns the number of copies created.
 */
export const pasteOnAllArtboards = (): number => {
    const sel = store.elements.filter(e => store.selection.includes(e.id));
    if (sel.length === 0 || store.artboards.length < 2) {
        showToast('Need a selection and ≥2 artboards', 'error');
        return 0;
    }
    // Selection centre → the artboard it belongs to (else the first artboard).
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const e of sel) { minX = Math.min(minX, e.x); minY = Math.min(minY, e.y); maxX = Math.max(maxX, e.x + e.width); maxY = Math.max(maxY, e.y + e.height); }
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    const home = store.artboards.find(a => cx >= a.x && cx <= a.x + a.width && cy >= a.y && cy <= a.y + a.height) ?? store.artboards[0];

    const batchIds = new Set<string>(store.elements.map(e => e.id));
    const newEls: DrawingElement[] = [];
    for (const ab of store.artboards) {
        if (ab.id === home.id) continue;
        const dx = ab.x - home.x, dy = ab.y - home.y;
        for (const e of sel) {
            const id = generateId(e.type, batchIds);
            batchIds.add(id);
            newEls.push({ ...JSON.parse(JSON.stringify(e)), id, x: e.x + dx, y: e.y + dy });
        }
    }
    if (newEls.length === 0) { showToast('Nothing to paste', 'info'); return 0; }
    pushToHistory();
    setStore('elements', list => [...list, ...newEls]);
    bumpDirtyRevision();
    showToast(`Pasted onto ${store.artboards.length - 1} artboard${store.artboards.length - 1 === 1 ? '' : 's'}`, 'success');
    return newEls.length;
};

// ── Symbols / instances ──────────────────────────────────────────────────────

/**
 * Create a Symbol from the selection: snapshot the selected elements (normalized to a 0,0
 * origin), store it as a reusable definition, and replace the selection with one instance.
 * Editing the symbol (redefineSymbol) updates every instance live.
 */
export const createSymbol = (ids: string[], name?: string, kind?: 'graphic' | 'movieclip'): string | null => {
    const els = store.elements.filter(e => ids.includes(e.id));
    if (els.length === 0) { showToast('Symbol: select objects', 'info'); return null; }
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const e of els) { minX = Math.min(minX, e.x); minY = Math.min(minY, e.y); maxX = Math.max(maxX, e.x + e.width); maxY = Math.max(maxY, e.y + e.height); }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    // Normalize element copies to a 0,0 origin (strip group/mask refs).
    const norm = els.map(e => { const { groupIds, clipMaskId, isClipMask, ...rest } = e as any; return { ...rest, x: e.x - minX, y: e.y - minY } as DrawingElement; });
    const symId = generateId('sym' as any);
    const sym: SymbolDef = {
        id: symId, name: name || `Symbol ${store.symbols.length + 1}`, width: w, height: h, elements: norm,
        // A movie clip carries its own frame timeline; starts as one cel holding
        // everything, at the document's fps. Author it via edit-in-place.
        ...(kind === 'movieclip' && {
            kind: 'movieclip' as const,
            timeline: {
                fps: store.animTimeline?.fps ?? 24,
                frameCount: store.animTimeline?.frameCount ?? 24,
                layers: [{
                    layerId: 'clip',
                    keyframes: [{ frame: 0, elementIds: norm.map(e => e.id) }],
                    endFrame: (store.animTimeline?.frameCount ?? 24) - 1,
                }],
            },
        }),
    };
    const inst: DrawingElement = {
        ...store.defaultElementStyles,
        id: generateId('symi' as any), type: 'symbolInstance', symbolId: symId,
        x: minX, y: minY, width: w, height: h, angle: 0, seed: 1, roundness: null,
        locked: false, link: null, layerId: store.activeLayerId,
    } as DrawingElement;
    pushToHistory();
    setStore('symbols', list => [...list, sym]);
    setStore('elements', list => [...list.filter(e => !ids.includes(e.id)), inst]);
    setStore('selection', [inst.id]);
    bumpDirtyRevision();
    showToast(`Created ${sym.name}`, 'success');
    return symId;
};

/**
 * Expand one symbol instance into detached, positioned copies of the symbol's elements.
 * Pure — returns new elements and touches nothing. Nested instances are expanded too,
 * with a depth cap so a self-referential definition can't recurse forever.
 *
 * Shared by Detach Instance and by the asset library: an asset MUST be self-contained,
 * because a stored `symbolId` refers to a definition that only exists in the document it
 * was saved from — inserted anywhere else it would render as a grey placeholder.
 */
const expandInstance = (inst: DrawingElement, batch: Set<string>, depth = 0): DrawingElement[] => {
    const sym = store.symbols.find(s => s.id === inst.symbolId);
    if (!sym || depth > 8) return [];
    const sx = sym.width ? inst.width / sym.width : 1;
    const sy = sym.height ? inst.height / sym.height : 1;
    const gid = generateId('grp' as any);
    const out: DrawingElement[] = [];
    for (const child of sym.elements) {
        const id = generateId(child.type as any, batch); batch.add(id);
        const copy: any = {
            ...child, id,
            x: inst.x + child.x * sx, y: inst.y + child.y * sy,
            width: child.width * sx, height: child.height * sy,
            groupIds: [gid],
        };
        if (child.points) copy.points = scalePoints(child.points, sx, sy);
        if (child.pathAnchors) copy.pathAnchors = scalePathAnchors(child.pathAnchors as any, sx, sy);
        if (child.pathSubpaths) copy.pathSubpaths = scalePathSubpaths(child.pathSubpaths as any, sx, sy);
        if (copy.type === 'symbolInstance' && copy.symbolId) {
            out.push(...expandInstance(copy as DrawingElement, batch, depth + 1));
        } else {
            out.push(copy);
        }
    }
    return out;
};

/**
 * Save the selection to the cross-document Asset Library (see `storage/asset-library`).
 *
 * Unlike `createSymbol` this does NOT touch the canvas: the selection stays exactly as
 * it is and a normalized copy goes on the shelf. Symbols are per-document because an
 * instance links back to its definition; a library asset is a detached snapshot, so it
 * can cross documents safely.
 */
export const saveSelectionToAssetLibrary = async (ids: string[], name?: string): Promise<AssetMeta | null> => {
    const selected = store.elements.filter(e => ids.includes(e.id));
    if (selected.length === 0) { showToast('Library: select objects first', 'info'); return null; }

    // Flatten any symbol instances — see expandInstance. An instance stored as-is would
    // point at a definition that doesn't exist in whatever document it's inserted into.
    const batch = new Set<string>();
    const els: DrawingElement[] = [];
    for (const e of selected) {
        if (e.type === 'symbolInstance' && e.symbolId) {
            const expanded = expandInstance(e, batch);
            // A missing definition leaves nothing to save — keep the instance out rather
            // than storing a reference that can never resolve.
            if (expanded.length) els.push(...expanded);
        } else {
            els.push(e);
        }
    }
    if (els.length === 0) { showToast('Library: nothing to save', 'info'); return null; }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const e of els) {
        minX = Math.min(minX, e.x, e.x + e.width);
        minY = Math.min(minY, e.y, e.y + e.height);
        maxX = Math.max(maxX, e.x, e.x + e.width);
        maxY = Math.max(maxY, e.y, e.y + e.height);
    }
    if (!Number.isFinite(minX)) { showToast('Library: selection has no size', 'error'); return null; }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);

    // Normalize to a 0,0 origin and drop clip-mask links — the mask partner may not be
    // part of the selection, and a dangling reference would break on re-insert.
    const norm = els.map(e => {
        const { clipMaskId, isClipMask, ...rest } = e as any;
        return { ...rest, x: e.x - minX, y: e.y - minY } as DrawingElement;
    });

    // Bounded thumbnail: the raw capture is the selection's natural size at 2×, and
    // thumbs live in the index that every listing reads in full.
    let thumb: string | undefined;
    try {
        const full = captureElementsToDataURL(els, minX, minY, w, h, store.theme !== 'light');
        if (full) thumb = await downscaleDataUrl(full);
    } catch { /* preview is best-effort — never block the save */ }

    try {
        const meta = await saveAsset(name || `Asset ${new Date().toLocaleDateString()}`, norm, w, h, { thumb });
        showToast(meta ? `Saved "${meta.name}" to library` : 'Library: save failed', meta ? 'success' : 'error');
        return meta;
    } catch (e) {
        console.error('[asset-library] save failed:', e);
        showToast('Library: save failed', 'error');
        return null;
    }
};

/** Place a new instance of a symbol at (x, y). */
export const placeInstance = (symbolId: string, x?: number, y?: number): string | null => {
    const sym = store.symbols.find(s => s.id === symbolId);
    if (!sym) return null;
    // Placing a symbol inside its own edit-in-place session bakes an instance of it into its own
    // definition — which used to be refused outright, because the renderer would then recurse
    // forever. It is now a bounded, supported effect (SymbolDef.recursive), so allow it and turn
    // recursion on: the alternative is that the deliberate act of nesting a symbol in itself
    // renders as the grey "cyclic" placeholder, which just reads as broken.
    const selfNesting = store.symbolEdit?.symbolId === symbolId;
    const inst: DrawingElement = {
        ...store.defaultElementStyles,
        id: generateId('symi' as any), type: 'symbolInstance', symbolId,
        x: x ?? 60, y: y ?? 60, width: sym.width, height: sym.height, angle: 0, seed: 1,
        roundness: null, locked: false, link: null, layerId: store.activeLayerId,
        // Join the edit group, or exitSymbolEdit — which collects the session by groupId —
        // would silently drop the nested instance on Done. Same trick as anim-ops uses for
        // elements born inside a movie-clip session.
        ...(selfNesting && { groupIds: [store.symbolEdit!.groupId] }),
    } as DrawingElement;
    pushToHistory();
    if (selfNesting && !sym.recursive) {
        // Same history entry as the placement — one user action, one undo.
        setStore('symbols', s => s.id === symbolId, () => ({ recursive: true }));
        showToast('Recursive symbol — nesting will be drawn. Adjust Depth in the Symbols panel.', 'info');
    }
    setStore('elements', list => [...list, inst]);
    setStore('selection', [inst.id]);
    bumpDirtyRevision();
    return inst.id;
};

/** Redefine a symbol's contents from a set of elements (normalized) — updates all instances. */
export const redefineSymbol = (symbolId: string, fromIds: string[]) => {
    const sym = store.symbols.find(s => s.id === symbolId);
    const els = store.elements.filter(e => fromIds.includes(e.id));
    if (!sym || els.length === 0) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const e of els) { minX = Math.min(minX, e.x); minY = Math.min(minY, e.y); maxX = Math.max(maxX, e.x + e.width); maxY = Math.max(maxY, e.y + e.height); }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const norm = els.map(e => ({ ...e, x: e.x - minX, y: e.y - minY }));
    pushToHistory();
    setStore('symbols', s => s.id === symbolId, () => ({ width: w, height: h, elements: norm }));
    bumpDirtyRevision();
    showToast('Symbol redefined — instances updated', 'success');
};

/** Detach (break link) — replace selected instances with editable copies of the symbol. */
export const detachInstance = (ids: string[]) => {
    const insts = store.elements.filter(e => ids.includes(e.id) && e.type === 'symbolInstance' && e.symbolId);
    if (insts.length === 0) { showToast('Detach: select an instance', 'info'); return; }
    pushToHistory();
    const additions: DrawingElement[] = [];
    const remove = new Set<string>();
    const batch = new Set<string>();
    for (const inst of insts) {
        // Shared with the asset library so the scaling rules can't drift apart.
        const expanded = expandInstance(inst, batch);
        if (expanded.length === 0) continue;      // definition missing — leave it alone
        remove.add(inst.id);
        additions.push(...expanded);
    }
    setStore('elements', list => [...list.filter(e => !remove.has(e.id)), ...additions]);
    setStore('selection', additions.map(a => a.id));
    bumpDirtyRevision();
    showToast('Instance detached', 'success');
};

/**
 * Edit-in-place: open a symbol's contents for editing from one of its instances.
 * The instance is temporarily expanded into editable copies (grouped) at its
 * place; on exit the edits are written back to the symbol (updating every
 * instance) and the instance is restored.
 */
/** Movie-clip edit session context: the stashed DOC timeline to restore on exit
 *  + the ids that existed before the session (excluded from clip reconciling). */
let clipEditStash: { docTimeline: AnimTimeline; preIds: Set<string> } | null = null;
export const getClipEditStash = () => clipEditStash;

export const enterSymbolEdit = (instanceId: string) => {
    if (store.symbolEdit) return; // one session at a time
    const inst = store.elements.find(e => e.id === instanceId && e.type === 'symbolInstance' && e.symbolId);
    if (!inst) return;
    const sym = store.symbols.find(s => s.id === inst.symbolId);
    if (!sym) return;
    pushToHistory();
    const sx = sym.width ? inst.width / sym.width : 1, sy = sym.height ? inst.height / sym.height : 1;
    const gid = generateId('grp' as any);
    const batch = new Set<string>();
    const additions: DrawingElement[] = [];
    const idMap = new Map<string, string>(); // def child id → session copy id
    for (const child of sym.elements) {
        const id = generateId(child.type as any, batch); batch.add(id);
        idMap.set(child.id, id);
        const copy: any = { ...child, id, x: inst.x + child.x * sx, y: inst.y + child.y * sy, width: child.width * sx, height: child.height * sy, groupIds: [gid], layerId: inst.layerId };
        if (child.points) copy.points = scalePoints(child.points, sx, sy);
        if (child.pathAnchors) copy.pathAnchors = scalePathAnchors(child.pathAnchors as any, sx, sy);
        if (child.pathSubpaths) copy.pathSubpaths = scalePathSubpaths(child.pathSubpaths as any, sx, sy);
        additions.push(copy);
    }
    // Movie clip in an animation doc: stash the DOC timeline and swap in the
    // clip's own (ids remapped to the session copies) — the timeline panel,
    // hotkeys and playback now edit/preview the clip in isolation.
    const isClipEdit = sym.kind === 'movieclip' && !!sym.timeline && store.docType === 'animation' && !!store.animTimeline;
    if (isClipEdit) {
        // Deep-clone the stash: setStore MERGES objects into the existing raw
        // node, so stashing the live proxy would silently track the lifted
        // clip's data instead of snapshotting the document timeline.
        clipEditStash = { docTimeline: cloneAnimTimeline(store.animTimeline!), preIds: new Set(store.elements.map(e => e.id)) };
        const lifted: AnimTimeline = {
            fps: sym.timeline!.fps,
            frameCount: sym.timeline!.frameCount,
            layers: sym.timeline!.layers.map((r, i) => ({
                // First row maps onto the instance's document layer so the panel shows it.
                layerId: i === 0 ? inst.layerId : r.layerId,
                endFrame: r.endFrame,
                keyframes: r.keyframes.map(k => ({ ...k, elementIds: k.elementIds.map(id => idMap.get(id)).filter((v): v is string => !!v) })),
            })),
        };
        setAnimTimeline(lifted);
        setStore('animCurrentFrame', 0);
        setStore('animPlaying', false);
    }
    setStore('elements', list => [...list.filter(e => e.id !== inst.id), ...additions]);
    setStore('selection', additions.map(a => a.id));
    setStore('symbolEdit', { symbolId: sym.id, groupId: gid, name: sym.name, x: inst.x, y: inst.y, ...(isClipEdit && { clipEdit: true }) });
    bumpDirtyRevision();
    showToast(`Editing symbol “${sym.name}”`, 'info');
};

/** Close an edit-in-place session: save (redefine the symbol from the edited
 *  copies, updating all instances) or cancel, then restore a single instance. */
export const exitSymbolEdit = (save = true) => {
    const session = store.symbolEdit;
    if (!session) return;
    const ids = store.elements.filter(e => (e.groupIds || []).includes(session.groupId)).map(e => e.id);
    if (save && ids.length) {
        redefineSymbol(session.symbolId, ids); // pushes its own history + updates instances
    }
    // Movie-clip session: persist the edited clip timeline (redefineSymbol kept
    // the session element ids in the def, so keyframe refs carry over 1:1),
    // then restore the stashed DOC timeline.
    if (session.clipEdit && clipEditStash) {
        if (save && ids.length && store.animTimeline) {
            const idSet = new Set(ids);
            const edited = store.animTimeline;
            setStore('symbols', s => s.id === session.symbolId, () => ({
                timeline: {
                    fps: edited.fps,
                    frameCount: edited.frameCount,
                    layers: edited.layers
                        .map((r, i) => ({
                            layerId: `clip-${i}`,
                            endFrame: r.endFrame,
                            keyframes: r.keyframes.map(k => ({ ...k, elementIds: k.elementIds.filter(id => idSet.has(id)) })),
                        }))
                        // Drop rows that ended up referencing nothing (unless it's the only row).
                        .filter((r, _i, all) => all.length === 1 || r.keyframes.some(k => k.elementIds.length > 0)),
                },
            }));
        }
        setAnimTimeline(clipEditStash.docTimeline);
        setStore('animCurrentFrame', 0);
        setStore('animPlaying', false);
        clipEditStash = null;
    }
    const newInst: DrawingElement = {
        ...store.defaultElementStyles,
        id: generateId('symi' as any), type: 'symbolInstance', symbolId: session.symbolId,
        x: session.x, y: session.y,
        width: store.symbols.find(s => s.id === session.symbolId)?.width ?? 100,
        height: store.symbols.find(s => s.id === session.symbolId)?.height ?? 100,
        angle: 0, seed: 1, roundness: null, locked: false, link: null, layerId: store.activeLayerId,
    } as DrawingElement;
    setStore('elements', list => [...list.filter(e => !ids.includes(e.id)), newInst]);
    setStore('selection', [newInst.id]);
    setStore('symbolEdit', null);
    bumpDirtyRevision();
    showToast(save ? 'Symbol updated' : 'Edit cancelled', save ? 'success' : 'info');
};

/** Select every live instance of a symbol on the canvas (no-op if there are none). */
export const selectInstancesOf = (symbolId: string) => {
    const ids = store.elements.filter(e => e.type === 'symbolInstance' && e.symbolId === symbolId).map(e => e.id);
    setStore('selection', ids);
};

/** Rename a symbol definition. */
/**
 * Turn recursive rendering on/off for a symbol (see SymbolDef.recursive).
 *
 * This only changes how the symbol RENDERS. Nothing stops a definition from containing an
 * instance of itself today — the renderer simply refuses to descend and draws the grey cyclic
 * placeholder. Flipping this on tells it to descend, bounded by a sub-pixel cutoff and a depth
 * cap, which is what turns the placeholder into the Droste/spiral effect.
 */
export const setSymbolRecursive = (symbolId: string, recursive?: boolean, depth?: number) => {
    const sym = store.symbols.find(s => s.id === symbolId);
    if (!sym) return;
    const next = recursive ?? !sym.recursive;
    pushToHistory();
    setStore('symbols', s => s.id === symbolId, () => ({
        recursive: next,
        ...(depth !== undefined ? { recursionDepth: Math.max(1, Math.round(depth)) } : {}),
    }));
    bumpDirtyRevision();
};

/** Whether a symbol's definition contains an instance of itself (directly or via another
 *  symbol). Used to surface the recursive toggle only where it can actually do something. */
export const symbolSelfReferences = (symbolId: string, seen = new Set<string>()): boolean => {
    if (seen.has(symbolId)) return false;
    seen.add(symbolId);
    const sym = store.symbols.find(s => s.id === symbolId);
    if (!sym) return false;
    for (const el of sym.elements) {
        if (el.type !== 'symbolInstance' || !el.symbolId) continue;
        if (el.symbolId === symbolId) return true;
        if (symbolSelfReferences(el.symbolId, seen)) return true;
    }
    return false;
};

export const renameSymbol = (symbolId: string, name: string) => {
    const n = name.trim();
    if (!n) return;
    pushToHistory();
    setStore('symbols', s => s.id === symbolId, () => ({ name: n }));
    bumpDirtyRevision();
};

/** Delete a symbol definition. By default detaches its instances into editable copies first. */
export const deleteSymbol = (symbolId: string, detachInstances = true) => {
    const sym = store.symbols.find(s => s.id === symbolId);
    if (!sym) return;
    const instIds = store.elements.filter(e => e.type === 'symbolInstance' && e.symbolId === symbolId).map(e => e.id);
    if (instIds.length && detachInstances) {
        detachInstance(instIds);
        // detachInstance pushes its own history; remove the now-orphaned def afterward.
        setStore('symbols', list => list.filter(s => s.id !== symbolId));
    } else {
        pushToHistory();
        // Remove the def and any remaining instances of it.
        setStore('elements', list => list.filter(e => !(e.type === 'symbolInstance' && e.symbolId === symbolId)));
        setStore('symbols', list => list.filter(s => s.id !== symbolId));
    }
    bumpDirtyRevision();
    showToast(`Deleted ${sym.name}`, 'info');
};

/** Release Clipping Mask — un-hide the mask shape and drop the clip from its targets. */
export const releaseClippingMask = () => {
    const sel = [...store.selection];
    const masks = new Set<string>();
    store.elements.forEach(e => {
        if (!sel.includes(e.id)) return;
        if (e.clipMaskId) masks.add(e.clipMaskId);
        if (e.isClipMask) masks.add(e.id);
    });
    if (masks.size === 0) { showToast('Release: select a clipped object', 'info'); return; }
    pushToHistory();
    const members = new Set<string>(masks);
    store.elements.forEach(e => { if (e.clipMaskId && masks.has(e.clipMaskId)) members.add(e.id); });
    // Drop the shared clip group (outermost groupId) so they ungroup again.
    setStore('elements', (e: DrawingElement) => members.has(e.id), 'groupIds', (ids: string[] | undefined) => (ids && ids.length ? ids.slice(0, -1) : ids));
    setStore('elements', (e: DrawingElement) => masks.has(e.id), 'isClipMask', () => undefined);
    setStore('elements', (e: DrawingElement) => !!e.clipMaskId && masks.has(e.clipMaskId), () => ({ clipMaskId: undefined, maskType: undefined }));
    setStore('selection', [...members]);
    bumpDirtyRevision();
    showToast('Clipping mask released', 'success');
};

// ── Appearance stack (extra fills/strokes) ───────────────────────────────────

/** Append an extra fill to the appearance stack of each given element. */
export const addAppearanceFill = (ids: string[], fill: PaintFill = { color: '#3b82f6', opacity: 0.5 }) => {
    if (ids.length === 0) return;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), (e: DrawingElement) => ({
        appearance: { ...e.appearance, fills: [...(e.appearance?.fills || []), { ...fill }] },
    }));
    bumpDirtyRevision();
    showToast('Fill added', 'success');
};

/** Append an extra stroke to the appearance stack of each given element. */
export const addAppearanceStroke = (ids: string[], stroke: PaintStroke = { color: '#ef4444', width: 6 }) => {
    if (ids.length === 0) return;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), (e: DrawingElement) => ({
        appearance: { ...e.appearance, strokes: [...(e.appearance?.strokes || []), { ...stroke }] },
    }));
    bumpDirtyRevision();
    showToast('Stroke added', 'success');
};

/** Replace the entire appearance stack of each given element. */
export const setAppearance = (ids: string[], appearance: { fills?: PaintFill[]; strokes?: PaintStroke[] } | undefined) => {
    if (ids.length === 0) return;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), () => ({ appearance }));
    bumpDirtyRevision();
};

/** Remove the appearance stack, leaving only the base fill/stroke. */
export const clearAppearance = (ids: string[]) => setAppearance(ids, undefined);

// ── Gradient mesh fill ────────────────────────────────────────────────────────

/** Apply a gradient-mesh fill to the given elements (seeded from each element's
 *  current fill colour). Sets fillStyle = 'mesh' and a default node grid. */
export const applyMeshGradient = (ids: string[], rows = 3, cols = 3) => {
    if (ids.length === 0) { showToast('Mesh: select an object', 'info'); return; }
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), (e: DrawingElement) => ({
        fillStyle: 'mesh' as const,
        meshGradient: defaultMesh(rows, cols, (e.backgroundColor && e.backgroundColor !== 'transparent') ? e.backgroundColor : '#3b82f6'),
    }));
    bumpDirtyRevision();
    showToast('Gradient mesh applied', 'success');
};

/** Apply a vector pattern fill to the given elements (seeded from each element's
 *  current fill/stroke colour). Sets fillStyle = 'pattern'. Without a type, the motif the
 *  element last had, or stripes. */
export const applyPatternFill = (ids: string[], wanted?: PatternType) => {
    if (ids.length === 0) { showToast('Pattern: select an object', 'info'); return; }
    pushToHistory();
    const solid = (c?: string) => c && c !== 'transparent' ? c : undefined;
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), (e: DrawingElement) => {
        const type = wanted ?? e.patternFill?.type ?? 'stripes', ground = solid(e.backgroundColor), had = e.fillStyle === 'pattern' ? e.patternFill : undefined;
        const patternFill = defaultPatternFill(e.patternFill?.color || (isHatch(type) ? solid(e.strokeColor) ?? '#000000' : ground ?? (e.strokeColor || '#000000')), type);
        // A hatch is drawn over the area's own colour, in the colour of its outline.
        if (isHatch(type)) patternFill.background = had ? had.background : ground ?? 'transparent';
        return { fillStyle: 'pattern' as const, patternFill, patternSwatchId: undefined };
    });
    bumpDirtyRevision();
    showToast('Pattern fill applied', 'success');
};

/** "Make Pattern from Selection" — capture the selected artwork into a raster tile
 *  and spawn a preview rectangle (placed to the right) filled with that custom
 *  pattern, so it tiles visibly. Returns the new rectangle's id. */
export const createPatternFromSelection = (ids: string[]): string | null => {
    const els = store.elements.filter(e => ids.includes(e.id));
    if (els.length === 0) { showToast('Pattern: select objects', 'info'); return null; }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const e of els) {
        const x0 = Math.min(e.x, e.x + e.width), x1 = Math.max(e.x, e.x + e.width);
        const y0 = Math.min(e.y, e.y + e.height), y1 = Math.max(e.y, e.y + e.height);
        minX = Math.min(minX, x0); minY = Math.min(minY, y0);
        maxX = Math.max(maxX, x1); maxY = Math.max(maxY, y1);
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);

    const tile = captureElementsToDataURL(els, minX, minY, w, h, store.theme !== 'light');
    if (!tile) { showToast('Pattern: could not capture selection', 'error'); return null; }

    // Preview rectangle large enough to show a few repeats.
    const previewW = Math.max(240, Math.round(w * 2));
    const previewH = Math.max(240, Math.round(h * 2));
    const rect: DrawingElement = {
        ...store.defaultElementStyles,
        id: generateId('rect' as any), type: 'rectangle',
        x: maxX + 40, y: minY, width: previewW, height: previewH,
        angle: 0, seed: 1, roundness: null, locked: false, link: null, layerId: store.activeLayerId,
        strokeColor: '#333333', backgroundColor: '#ffffff',
        fillStyle: 'pattern',
        patternFill: { type: 'custom', color: '#000000', background: 'transparent', scale: 1, angle: 0, tile, tileWidth: w, tileHeight: h },
    } as DrawingElement;

    pushToHistory();
    setStore('elements', list => [...list, rect]);
    setStore('selection', [rect.id]);
    bumpDirtyRevision();
    showToast('Pattern created from selection', 'success');
    return rect.id;
};

/**
 * Bounds to cover with a full-bleed overlay: the active artboard, else the current
 * page (paged docs), else the artwork bounding box, else the document dimensions.
 */
const compositionBounds = (): { x: number; y: number; width: number; height: number } => {
    const ab = store.artboards.find(a => a.id === store.activeArtboardId)
        ?? (store.artboards.length === 1 ? store.artboards[0] : undefined);
    if (ab && ab.width > 0 && ab.height > 0) return { x: ab.x, y: ab.y, width: ab.width, height: ab.height };

    if (isPagedDocType(store.docType)) {
        const slide: any = store.slides[store.activeSlideIndex];
        const d = slide?.dimensions;
        if (d && d.width > 0 && d.height > 0) {
            const sp = slide.spatialPosition ?? { x: 0, y: 0 };
            return { x: sp.x, y: sp.y, width: d.width, height: d.height };
        }
    }

    const els = store.elements;
    if (els.length > 0) {
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const e of els) {
            minX = Math.min(minX, e.x, e.x + e.width);
            minY = Math.min(minY, e.y, e.y + e.height);
            maxX = Math.max(maxX, e.x, e.x + e.width);
            maxY = Math.max(maxY, e.y, e.y + e.height);
        }
        if (Number.isFinite(minX) && maxX > minX && maxY > minY) {
            const pad = 8; // spill slightly past the art so edges aren't left bare
            return { x: minX - pad, y: minY - pad, width: (maxX - minX) + pad * 2, height: (maxY - minY) + pad * 2 };
        }
    }

    const w = store.dimensions?.width || 1920, h = store.dimensions?.height || 1080;
    return { x: 0, y: 0, width: w, height: h };
};

/**
 * Texture Overlay — drop a full-composition rectangle of procedural grain on top of
 * everything, pre-set to the values that actually read as texture rather than as an
 * object: multiply blend at low opacity, no stroke. This is the "import a grungy
 * texture, lay it over the art, lower the opacity, set multiply" move from flat-colour
 * illustration workflows, minus the texture hunt.
 */
export const addTextureOverlay = (
    kind: 'noise' | 'grunge' = 'noise',
    opts: { opacity?: number; color?: string; scale?: number } = {},
): string | null => {
    const b = compositionBounds();
    if (!(b.width > 0 && b.height > 0)) { showToast('Texture: nothing to cover', 'info'); return null; }

    const pf = defaultPatternFill(opts.color || '#000000', kind);
    if (opts.scale !== undefined) pf.scale = Math.max(0.1, Math.min(8, opts.scale));

    const rect: DrawingElement = {
        ...store.defaultElementStyles,
        id: generateId('rect' as any), type: 'rectangle',
        x: b.x, y: b.y, width: b.width, height: b.height,
        angle: 0, seed: 1, roundness: null, locked: false, link: null,
        layerId: store.activeLayerId,
        fillStyle: 'pattern',
        patternFill: pf,
        backgroundColor: 'transparent',
        strokeColor: 'transparent',
        strokeWidth: 0,
        blendMode: 'multiply',
        opacity: Math.max(1, Math.min(100, opts.opacity ?? 14)),
    } as DrawingElement;

    pushToHistory();
    setStore('elements', list => [...list, rect]);   // always on top
    setStore('selection', [rect.id]);
    bumpDirtyRevision();
    showToast(`${kind === 'grunge' ? 'Grunge' : 'Noise'} texture added — tune opacity in Properties`, 'success');
    return rect.id;
};

/** Merge a partial update into the pattern fill of the given elements. A direct
 *  edit breaks any library-swatch link (the fill no longer follows the swatch). */
export const setPatternFill = (ids: string[], patch: Partial<PatternFill>, history = true) => {
    if (ids.length === 0) return;
    if (history) pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id) && !!e.patternFill, (e: DrawingElement) => ({
        patternFill: { ...(e.patternFill as PatternFill), ...patch },
        patternSwatchId: undefined,
    }));
    bumpDirtyRevision();
};

/** Remove the pattern fill, reverting the element(s) to a solid fill. */
export const clearPatternFill = (ids: string[]) => {
    if (ids.length === 0) return;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), () => ({ fillStyle: 'solid' as const, patternFill: undefined, patternSwatchId: undefined }));
    bumpDirtyRevision();
};

// ── Pattern swatch library (document-level reusable PatternFills) ─────────────

/** Save a PatternFill to the document's pattern-swatch library. Returns its id. */
export const savePatternSwatch = (fill: PatternFill, name?: string): string => {
    const id = generateId('pat' as any);
    const sw: PatternSwatch = { id, name: name || `Pattern ${store.patterns.length + 1}`, fill: { ...fill } };
    pushToHistory();
    setStore('patterns', list => [...list, sw]);
    bumpDirtyRevision();
    showToast(`Saved ${sw.name}`, 'success');
    return id;
};

/** Save the (first) selected element's pattern fill to the library. */
export const savePatternSwatchFromElement = (ids?: string[], name?: string): string | null => {
    const sel = ids ?? store.selection;
    const el = store.elements.find(e => sel.includes(e.id) && !!e.patternFill);
    if (!el || !el.patternFill) { showToast('Pattern: select a shape with a pattern fill', 'info'); return null; }
    return savePatternSwatch(el.patternFill, name);
};

/** Capture the selected artwork into a custom tile and save it as a library swatch
 *  (without spawning a preview rectangle). Returns the swatch id. */
export const addPatternSwatchFromSelection = (ids?: string[], name?: string): string | null => {
    const sel = ids ?? store.selection;
    const els = store.elements.filter(e => sel.includes(e.id));
    if (els.length === 0) { showToast('Pattern: select objects', 'info'); return null; }
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const e of els) {
        const x0 = Math.min(e.x, e.x + e.width), x1 = Math.max(e.x, e.x + e.width);
        const y0 = Math.min(e.y, e.y + e.height), y1 = Math.max(e.y, e.y + e.height);
        minX = Math.min(minX, x0); minY = Math.min(minY, y0); maxX = Math.max(maxX, x1); maxY = Math.max(maxY, y1);
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const tile = captureElementsToDataURL(els, minX, minY, w, h, store.theme !== 'light');
    if (!tile) { showToast('Pattern: could not capture selection', 'error'); return null; }
    return savePatternSwatch({ type: 'custom', color: '#000000', background: 'transparent', scale: 1, angle: 0, tile, tileWidth: w, tileHeight: h }, name);
};

/** Apply a library pattern swatch to the given elements (default: selection). */
export const applyPatternSwatch = (swatchId: string, ids?: string[]) => {
    const sw = store.patterns.find(p => p.id === swatchId);
    const targets = ids ?? store.selection;
    if (!sw || targets.length === 0) { if (!sw) showToast('Pattern not found', 'info'); else showToast('Select a shape first', 'info'); return; }
    pushToHistory();
    // Link the element to the swatch (patternSwatchId) so redefining the swatch
    // updates it live — mirrors fillSwatchId for colour swatches.
    setStore('elements', (e: DrawingElement) => targets.includes(e.id), () => ({ fillStyle: 'pattern' as const, patternFill: { ...sw.fill }, patternSwatchId: sw.id }));
    bumpDirtyRevision();
    showToast(`Applied ${sw.name}`, 'success');
};

/** Redefine a library swatch from the (first) selected element's pattern fill, and
 *  push the new pattern to every element linked to that swatch (live update). */
export const updatePatternSwatch = (swatchId: string, fromId?: string) => {
    const el = store.elements.find(e => e.id === (fromId ?? store.selection.find(id => store.elements.find(x => x.id === id)?.patternFill)));
    if (!el || !el.patternFill) { showToast('Select a shape with a pattern fill', 'info'); return; }
    const fill = { ...el.patternFill };
    pushToHistory();
    setStore('patterns', p => p.id === swatchId, () => ({ fill: { ...fill } }));
    // Propagate to all linked elements (except the source, which already has it).
    setStore('elements', (e: DrawingElement) => e.patternSwatchId === swatchId && e.id !== el.id, () => ({ fillStyle: 'pattern' as const, patternFill: { ...fill } }));
    bumpDirtyRevision();
    showToast('Pattern updated', 'success');
};

export const renamePatternSwatch = (swatchId: string, name: string) => {
    const n = name.trim();
    if (!n) return;
    setStore('patterns', p => p.id === swatchId, () => ({ name: n }));
    bumpDirtyRevision();
};

export const deletePatternSwatch = (swatchId: string) => {
    pushToHistory();
    setStore('patterns', list => list.filter(p => p.id !== swatchId));
    // Drop dangling links; linked elements keep their current pattern fill.
    setStore('elements', (e: DrawingElement) => e.patternSwatchId === swatchId, () => ({ patternSwatchId: undefined }));
    bumpDirtyRevision();
};

export const togglePatternsPanel = (visible?: boolean) => {
    setPanelOpen('patterns', visible);
};

/** Change the node-grid size of a mesh fill, preserving colours where possible. */
export const setMeshSize = (ids: string[], rows: number, cols: number) => {
    if (ids.length === 0) return;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id) && !!e.meshGradient, (e: DrawingElement) => ({
        meshGradient: resizeMesh(e.meshGradient as MeshGradient, rows, cols),
    }));
    bumpDirtyRevision();
};

/** Set the colour of a single mesh node (row, col) on the given elements. */
export const setMeshNodeColor = (ids: string[], row: number, col: number, color: string) => {
    if (ids.length === 0) return;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id) && !!e.meshGradient, (e: DrawingElement) => {
        const m = e.meshGradient as MeshGradient;
        const idx = meshIndex(m, row, col);
        if (idx < 0 || idx >= m.colors.length) return {};
        const colors = m.colors.slice();
        colors[idx] = color;
        return { meshGradient: { ...m, colors } };
    });
    bumpDirtyRevision();
};

/** Move a mesh node to a normalized (0..1) position (warps the mesh). Boundary
 *  nodes are constrained to their edge; interior nodes move freely. */
export const setMeshNodePosition = (ids: string[], row: number, col: number, x: number, y: number, history = true) => {
    if (ids.length === 0) return;
    if (history) pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id) && !!e.meshGradient, (e: DrawingElement) => {
        const m = e.meshGradient as MeshGradient;
        const pts = meshPoints(m);
        const idx = meshIndex(m, row, col);
        if (idx < 0 || idx >= pts.length) return {};
        pts[idx] = constrainNodePos(m, row, col, x, y);
        return { meshGradient: { ...m, points: pts } };
    });
    bumpDirtyRevision();
};

/** Reset all mesh node positions back to the even grid (un-warp). */
export const resetMeshNodes = (ids: string[]) => {
    if (ids.length === 0) return;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id) && !!e.meshGradient, (e: DrawingElement) => {
        const { points, ...rest } = e.meshGradient as MeshGradient;
        return { meshGradient: { ...rest } };
    });
    bumpDirtyRevision();
};

/** Toggle bicubic (smooth) vs bilinear mesh colour interpolation. */
export const setMeshSmooth = (ids: string[], smooth: boolean) => {
    if (ids.length === 0) return;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id) && !!e.meshGradient, (e: DrawingElement) => ({
        meshGradient: { ...(e.meshGradient as MeshGradient), smooth },
    }));
    bumpDirtyRevision();
};

/** Remove a mesh fill, reverting to a solid fill. */
export const clearMeshGradient = (ids: string[]) => {
    if (ids.length === 0) return;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), () => ({ fillStyle: 'solid' as const, meshGradient: undefined }));
    bumpDirtyRevision();
};

// ── Freeform gradient (Illustrator's Freeform Gradient, points mode) ───────────────

/**
 * Give elements a freeform-gradient fill: `gradient`, or four points seeded from each
 * element's own fill colour. Sets fillStyle 'freeform'. One undo step.
 */
export const applyFreeformGradient = (ids: string[], gradient?: FreeformGradient) => {
    if (ids.length === 0) { showToast('Freeform gradient: select an object', 'info'); return; }
    if (gradient && !isValidFreeform(gradient)) { showToast('Freeform gradient: needs 1–32 points', 'info'); return; }
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), (e: DrawingElement) => ({
        fillStyle: 'freeform' as const,
        freeformGradient: gradient
            ? { points: gradient.points.map(cleanPoint) }
            : defaultFreeform((e.backgroundColor && e.backgroundColor !== 'transparent') ? e.backgroundColor : '#3b82f6'),
    }));
    bumpDirtyRevision();
};

/** Change one point (position, colour, spread). `history: false` for the moves of a drag. */
export const setFreeformPoint = (id: string, index: number, patch: Partial<FreeformPoint>, history = true): boolean => {
    const el = store.elements.find(e => e.id === id);
    const pts = el?.freeformGradient?.points;
    if (!pts || !pts[index]) return false;
    if (history) pushToHistory();
    const next = pts.map((p, i) => i === index ? cleanPoint({ ...p, ...patch }) : p);
    setStore('elements', (e: DrawingElement) => e.id === id, { freeformGradient: { points: next } } as any);
    bumpDirtyRevision();
    return true;
};

/**
 * Add a point (default: the centre, in the colour the blend already has there, so adding one
 * changes nothing until you move or recolour it). Returns its index, or -1.
 */
export const addFreeformPoint = (id: string, point?: Partial<FreeformPoint>): number => {
    const el = store.elements.find(e => e.id === id);
    const g = el?.freeformGradient;
    if (!g || g.points.length >= MAX_FREEFORM_POINTS) return -1;
    const x = point?.x ?? 0.5, y = point?.y ?? 0.5;
    const aspect = Math.abs(el!.width) / Math.max(1e-9, Math.abs(el!.height));
    const c = freeformColorAt(g, x, y, aspect);
    pushToHistory();
    const next = [...g.points, cleanPoint({ x, y, color: point?.color ?? rgbToHex(c.r, c.g, c.b), spread: point?.spread })];
    setStore('elements', (e: DrawingElement) => e.id === id, { freeformGradient: { points: next } } as any);
    bumpDirtyRevision();
    return next.length - 1;
};

/** Remove a point. The last point stays (a gradient needs one). */
export const removeFreeformPoint = (id: string, index: number): boolean => {
    const el = store.elements.find(e => e.id === id);
    const pts = el?.freeformGradient?.points;
    if (!pts || !pts[index] || pts.length <= 1) return false;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => e.id === id, { freeformGradient: { points: pts.filter((_, i) => i !== index) } } as any);
    bumpDirtyRevision();
    return true;
};

/** Back to a solid fill. */
export const clearFreeformGradient = (ids: string[]) => {
    if (ids.length === 0) return;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), () => ({ fillStyle: 'solid' as const, freeformGradient: undefined }));
    if (store.freeformEditActive) setStore('freeformEditActive', false);
    bumpDirtyRevision();
};

/** Show (or hide) the freeform-gradient points on the canvas for the selected object. */
export const toggleFreeformEdit = (active?: boolean) => setStore('freeformEditActive', v => active ?? !v);

/**
 * Image Trace — vectorize a selected image into an editable `path` element (threshold trace
 * via marching squares; holes via even-odd). The new path is placed over the image filled
 * black; delete the image to keep just the vector. Returns the new path ids.
 */
export const traceImage = (ids: string[], options: { threshold?: number; simplify?: number; colors?: number; centerline?: boolean } = {}): string[] => {
    const targets = store.elements.filter(e => ids.includes(e.id) && e.type === 'image' && e.dataURL);
    if (targets.length === 0) { showToast('Trace: select an image', 'info'); return []; }
    const newPaths: DrawingElement[] = [];
    const batch = new Set<string>(); // unique ids across all paths created here (not yet in store)
    for (const el of targets) {
        const img = getImage(el.dataURL!);
        if (!img || !img.width) { showToast('Trace: image still loading', 'info'); continue; }
        const maxDim = 256;
        const k = Math.min(1, maxDim / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
        const tw = Math.max(1, Math.round((img.naturalWidth || img.width) * k));
        const th = Math.max(1, Math.round((img.naturalHeight || img.height) * k));
        const canvas = document.createElement('canvas');
        canvas.width = tw; canvas.height = th;
        const cctx = canvas.getContext('2d');
        if (!cctx) continue;
        cctx.drawImage(img, 0, 0, tw, th);
        const data = cctx.getImageData(0, 0, tw, th).data;
        const toWorldSubs = (subs: { points: { x: number; y: number }[]; closed: boolean }[]): WorldSub[] =>
            subs.map(sp => ({ closed: true, anchors: sp.points.map(p => ({ x: el.x + p.x * el.width, y: el.y + p.y * el.height, kind: 'corner' as const })) }));

        if (options.centerline) {
            // Centre-line trace → open stroked polylines of the skeleton.
            const lines = traceImageCenterline(data, tw, th, { threshold: options.threshold ?? 128, simplify: options.simplify ?? 1.2 });
            if (lines.length === 0) { showToast('Trace: no centre-lines found', 'info'); continue; }
            const path = makePathFromWorldSubs(
                lines.map(ln => ({ closed: false, anchors: ln.points.map(p => ({ x: el.x + p.x * el.width, y: el.y + p.y * el.height, kind: 'corner' as const })) })),
                { backgroundColor: 'transparent', strokeColor: '#000000', strokeWidth: 2, fillStyle: 'solid', renderStyle: 'architectural' },
                batch
            );
            if (path) newPaths.push(path);
        } else if (options.colors && options.colors >= 2) {
            // Colour trace → one filled path per quantized colour, grouped & stacked.
            const layers = traceImageDataColor(data, tw, th, { colors: options.colors, simplify: options.simplify ?? 1.0 });
            if (layers.length === 0) { showToast('Trace: nothing found', 'info'); continue; }
            const groupId = generateId('trace');
            for (const layer of layers) {
                const path = makePathFromWorldSubs(toWorldSubs(layer.subpaths), {
                    backgroundColor: layer.color, strokeColor: 'transparent', strokeWidth: 0,
                    fillStyle: 'solid', renderStyle: 'architectural',
                }, batch);
                if (path) { path.groupIds = [groupId]; newPaths.push(path); }
            }
        } else {
            // Monochrome threshold trace → a single even-odd path.
            const subs = traceImageData(data, tw, th, { threshold: options.threshold ?? 128, simplify: options.simplify ?? 1.0 });
            if (subs.length === 0) { showToast('Trace: nothing found (adjust threshold)', 'info'); continue; }
            const path = makePathFromWorldSubs(toWorldSubs(subs), {
                backgroundColor: '#000000', strokeColor: 'transparent', strokeWidth: 0,
                fillStyle: 'solid', renderStyle: 'architectural',
            }, batch);
            if (path) newPaths.push(path);
        }
    }
    if (newPaths.length === 0) return [];
    pushToHistory();
    setStore('elements', list => [...list, ...newPaths]);
    const ids2 = newPaths.map(p => p.id);
    setStore('selection', ids2);
    bumpDirtyRevision();
    showToast(`Traced ${ids2.length} layer${ids2.length > 1 ? 's' : ''}`, 'success');
    return ids2;
};

/**
 * Restack a single element. Kept for the public API and single-element call
 * sites; all four directions delegate to the selection-aware helpers so a lone
 * element and a multi-selection behave identically (one history entry,
 * layer-aware forward/backward steps).
 */
export const moveElementZIndex = (id: string, direction: 'front' | 'back' | 'forward' | 'backward') => {
    if (!store.elements.some(e => e.id === id)) return;
    if (direction === 'front') bringToFront([id]);
    else if (direction === 'back') sendToBack([id]);
    else moveSelectionZIndex([id], direction);
};

export const setTheme = (theme: Theme) => {
    setStore('theme', theme);
    setStore('globalSettings', 'theme', theme);
    localStorage.setItem('theme', theme);

    // Resolve `system` to either light or dark via prefers-color-scheme.
    const resolved = resolveTheme(theme);
    setStore('resolvedTheme', resolved);

    // CSS variables are driven by the *resolved* theme so panels theme correctly
    // when the user picks `system` and the OS is dark.
    document.documentElement.setAttribute('data-theme', resolved);
};

/**
 * Cycle light → dark → (focus) → system.
 *
 * Focus is offered only on paged documents. Its whole distinction from Dark is
 * darkening the PAGE surface, and an infinite canvas has no page — its drawing
 * surface is already darkened by Dark itself. On an infinite canvas the two
 * themes are pixel-identical apart from this button's own icon, so offering
 * both there is offering the same thing twice.
 */
export const toggleTheme = () => {
    const order: Theme[] = isPagedDocType(store.docType)
        ? ['light', 'dark', 'focus', 'system']
        : ['light', 'dark', 'system'];
    // A doc opened while Focus was active isn't in the shortened cycle; step to
    // dark rather than wrapping to the start, so the control still advances.
    const idx = order.indexOf(store.theme);
    const next = idx === -1 ? 'dark' : order[(idx + 1) % order.length];
    setTheme(next);
};

/**
 * The drawing area's size in CANVAS-LOCAL px — what the view transform (`panX/panY/scale`) is
 * defined in. Not the window: docks take real space (a 480px Pro Vector dock is a third of a
 * laptop screen), so anything that centres or fits "on screen" with `window.innerWidth` puts its
 * result partly under a panel. Measured from the canvas element itself; the window is only the
 * fallback before it exists (and in tests).
 */
export const canvasArea = (): { width: number; height: number } => {
    try {
        // Guarded: tests and early boot can have no DOM, or a stub without querySelector.
        const c = typeof document !== 'undefined' && typeof document.querySelector === 'function'
            ? document.querySelector('.canvas-drop-zone canvas') as HTMLCanvasElement | null : null;
        const r = c?.getBoundingClientRect();
        if (r && r.width > 0 && r.height > 0) return { width: r.width, height: r.height };
    } catch { /* fall back to the window */ }
    const w = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const h = typeof window !== 'undefined' ? window.innerHeight : 800;
    return { width: w, height: h };
};
/** Centre of the drawing area in canvas-local px — the pivot for zoom-about-centre and view centring. */
export const viewCentreLocal = (): { x: number; y: number } => {
    const a = canvasArea();
    return { x: a.width / 2, y: a.height / 2 };
};
/** World point at the centre of the drawing area — "where the user is looking", for inserts. */
export const viewCentreWorld = (): { x: number; y: number } => {
    const c = viewCentreLocal();
    const { scale, panX, panY } = store.viewState;
    const s = scale || 1;
    return { x: (c.x - (panX || 0)) / s, y: (c.y - (panY || 0)) / s };
};

/** Fit the view to the whole drawing, or to `ids` when given (e.g. one mind-map branch). */
export const zoomToFit = (ids?: readonly string[]) => {
    const subject = ids
        ? store.elements.filter(el => ids.includes(el.id))
        : store.elements;
    if (subject.length === 0) {
        if (ids) return;   // nothing to fit — leave the view where it is
        setStore("viewState", { scale: 1, panX: 0, panY: 0 });
        return;
    }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    subject.forEach(el => {
        minX = Math.min(minX, el.x);
        maxX = Math.max(maxX, el.x + el.width);
        minY = Math.min(minY, el.y);
        maxY = Math.max(maxY, el.y + el.height);
    });

    if (!ids) {
        // Fitting the whole drawing shows its dimension lines too, which stand outside the shapes.
        const d = dimensionsBounds(store.dimensionAnnotations, subject, measureUnit(), scaleAt);
        if (d) { minX = Math.min(minX, d.minX); minY = Math.min(minY, d.minY); maxX = Math.max(maxX, d.maxX); maxY = Math.max(maxY, d.maxY); }
    }

    const contentW = maxX - minX;
    const contentH = maxY - minY;

    // Safety check for single point
    if (contentW === 0 && contentH === 0) {
        // Just center on the point
        const cx = minX;
        const cy = minY;
        const { x: screenCX, y: screenCY } = viewCentreLocal();
        setStore("viewState", {
            scale: 1,
            panX: -cx + screenCX,
            panY: -cy + screenCY
        });
        return;
    }

    const margin = 50;
    const { width: screenW, height: screenH } = canvasArea();

    // Calculate scale to fit
    const scaleX = (screenW - margin * 2) / contentW;
    const scaleY = (screenH - margin * 2) / contentH;
    let newScale = Math.min(scaleX, scaleY);

    // Clamp scale
    newScale = Math.min(Math.max(newScale, 0.1), 2);

    const contentCX = minX + contentW / 2;
    const contentCY = minY + contentH / 2;

    const screenCX = screenW / 2;
    const screenCY = screenH / 2;

    setStore("viewState", {
        scale: newScale,
        panX: -contentCX * newScale + screenCX,
        panY: -contentCY * newScale + screenCY
    });
};

export const zoomToSelection = () => {
    if (store.selection.length === 0) return;

    const selected = store.elements.filter(el => store.selection.includes(el.id));
    if (selected.length === 0) return;

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    selected.forEach(el => {
        minX = Math.min(minX, el.x);
        maxX = Math.max(maxX, el.x + el.width);
        minY = Math.min(minY, el.y);
        maxY = Math.max(maxY, el.y + el.height);
    });

    const contentW = maxX - minX;
    const contentH = maxY - minY;

    if (contentW === 0 && contentH === 0) {
        const { x: screenCX, y: screenCY } = viewCentreLocal();
        setStore("viewState", { scale: 1, panX: -minX + screenCX, panY: -minY + screenCY });
        return;
    }

    const margin = 80;
    const { width: screenW, height: screenH } = canvasArea();
    const scaleX = (screenW - margin * 2) / contentW;
    const scaleY = (screenH - margin * 2) / contentH;
    let newScale = Math.min(Math.max(Math.min(scaleX, scaleY), 0.1), 5);

    const contentCX = minX + contentW / 2;
    const contentCY = minY + contentH / 2;

    setStore("viewState", {
        scale: newScale,
        panX: -contentCX * newScale + screenW / 2,
        panY: -contentCY * newScale + screenH / 2
    });
};

// Layer Management Functions
export const addLayer = (name?: string, parentId?: string) => {
    if (store.layers.length >= store.maxLayers) {
        console.warn(`Layer limit reached (${store.maxLayers} layers max)`);
        return;
    }
    pushToHistory();
    const newId = generateId('layer');

    // Land the new layer directly ABOVE the active one, in the SAME parent — Illustrator's and
    // Affinity's behaviour. It used to go to the very top of the stack and always at the root,
    // so adding a layer while working inside a group jumped it out of that group and over
    // everything else, and it had to be dragged back every time (reported by Anshika, Sep 2026).
    // An explicit `parentId` from the caller still wins. `+ 0.5` slots between neighbours and
    // normalizedLayers then renumbers and re-sorts the ARRAY, because the panel lists the array:
    // appending left the new layer at the top of the panel until the next drag moved it to the
    // top of the canvas too (reported again after the first fix).
    // Adding while a GROUP is active nests the new layer inside that group, at its top.
    const active = store.layers.find(l => l.id === store.activeLayerId);
    const intoGroup = parentId === undefined && !!active?.isGroup;
    const nestUnder = parentId !== undefined ? parentId : intoGroup ? active!.id : active?.parentId;
    const maxOrder = Math.max(...store.layers.map(l => l.order), -1);
    const order = parentId === undefined && active
        ? (intoGroup ? active.order - 0.5 : active.order + 0.5)
        : maxOrder + 1;

    const newLayer: Layer = {
        id: newId,
        name: name || `Layer ${store.layers.length + 1}`,
        visible: true,
        locked: false,
        opacity: 1,
        order,
        backgroundColor: 'transparent',
        colorTag: undefined,
        parentId: nestUnder,
        isGroup: false,
        expanded: true
    };
    setStore('layers', normalizedLayers([...store.layers, newLayer]));
    setStore('activeLayerId', newId);
    // Animation mode: every layer has a paired timeline row (starts as one blank cel).
    if (store.animTimeline) {
        setAnimTimeline(tl => tl && ({
            ...tl,
            layers: [...tl.layers, { layerId: newId, keyframes: [{ frame: 0, elementIds: [] }], endFrame: tl.frameCount - 1 }],
        }));
    }
    return newId;
};

/** `id` plus every layer nested under it, at any depth. */
export const layerSubtreeIds = (id: string): string[] => {
    const out = [id];
    for (let i = 0; i < out.length; i++) {
        for (const l of store.layers) if (l.parentId === out[i]) out.push(l.id);
    }
    return out;
};

/**
 * Delete a layer. When it holds anything (elements, or child layers for a group) and `contents`
 * isn't given, the user is asked: delete everything inside, keep the contents, or cancel.
 * Resolves true when a layer was deleted.
 */
export const deleteLayer = async (id: string, contents?: 'delete' | 'keep'): Promise<boolean> => {
    // Cannot delete the last layer
    if (store.layers.length <= 1) {
        showToast('Cannot delete the last layer.', 'error');
        return false;
    }

    const layer = store.layers.find(l => l.id === id);
    if (!layer) return false;

    // A GROUP layer holds no elements itself — its artwork lives on its child layers. Counting
    // only `el.layerId === id` therefore reported "0 elements" for a group full of work, skipped
    // the confirm entirely, and deleted just the group row. The children survived in `store.layers`
    // with a `parentId` pointing at nothing, which made them invisible everywhere: the panel's
    // tree walk only descends from parentless roots so they vanished from the list, and
    // isLayerVisible() recurses into the missing parent and returns false, so their artwork
    // disappeared from the canvas AND from every export. Deleting a group was silent data loss.
    // Count the whole subtree, and offer to keep the contents by promoting the children.
    const subtree = layerSubtreeIds(id);
    const subtreeSet = new Set(subtree);
    const childLayers = store.layers.filter(l => l.id !== id && subtreeSet.has(l.id));

    // Check if layer (or anything nested under it) has elements
    const elementsOnLayer = store.elements.filter(el => subtreeSet.has(el.layerId));

    // Animation mode: a plain layer IS its frames — deleting it always deletes its cels'
    // content (Animate semantics; the "move elements" option would orphan them outside every
    // keyframe). The paired timeline row goes with it. A GROUP still takes the normal path
    // below: this branch used to handle groups too, deleting the group row with no prompt and
    // orphaning every child layer.
    if (store.animTimeline && childLayers.length === 0) {
        pushToHistory();
        setStore('elements', store.elements.filter(el => el.layerId !== id));
        setAnimTimeline(tl => tl && ({ ...tl, layers: tl.layers.filter(l => l.layerId !== id) }));
        setStore('layers', normalizedLayers(store.layers.filter(l => l.id !== id)));
        if (store.activeLayerId === id) {
            setStore('activeLayerId', store.layers[0]?.id || 'default-layer');
        }
        return true;
    }

    // Deleting a group that contains every other layer would empty the document.
    if (subtree.length >= store.layers.length) {
        showToast('Cannot delete every layer.', 'error');
        return false;
    }

    if (contents === undefined && (elementsOnLayer.length > 0 || childLayers.length > 0)) {
        // Three answers, so not `confirm()`: it used OK = delete all and Cancel = keep contents,
        // which meant there was no way to back out — dismissing the dialog still deleted.
        const { askChoice } = await import("../components/choice-dialog-state");
        const { t } = await import("../i18n");
        const answer = await askChoice(
            t('layerDelete.title', { name: layer.name }),
            childLayers.length > 0
                ? t('layerDelete.bodyGroup', { layers: childLayers.length, objects: elementsOnLayer.length })
                : t('layerDelete.bodyLayer', { objects: elementsOnLayer.length }),
            [
                { id: 'cancel', label: t('layerDelete.cancel'), variant: 'plain' },
                { id: 'keep', label: t('layerDelete.keep'), variant: 'primary' },
                { id: 'delete', label: t('layerDelete.deleteAll'), variant: 'danger' },
            ],
        );
        if (answer !== 'keep' && answer !== 'delete') return false;
        // The document may have changed while the dialog was open.
        return deleteLayer(id, answer);
    }

    pushToHistory();

    if (contents !== 'keep') {
        // The whole subtree goes: its elements, its nested layers, and the layer itself.
        setStore('elements', store.elements.filter(el => !subtreeSet.has(el.layerId)));
        setAnimTimeline(tl => tl && ({ ...tl, layers: tl.layers.filter(l => !subtreeSet.has(l.layerId)) }));
        setStore('layers', normalizedLayers(store.layers.filter(l => !subtreeSet.has(l.id))));
    } else {
        // Keep the contents: promote the direct children into the deleted layer's own parent
        // (Affinity's behaviour) and move loose elements onto a plain layer that still exists, so
        // nothing is left pointing at a layer that is gone. (A group can't hold artwork, so the
        // survivor is never a group.)
        const survivor = keepContentsSurvivor(store.layers, id);
        setStore('layers', store.layers.map(l => (l.parentId === id ? { ...l, parentId: layer.parentId } : l)));
        if (survivor) {
            store.elements.forEach((el, idx) => {
                if (el.layerId === id) setStore('elements', idx, 'layerId', survivor.id);
            });
        }
        setAnimTimeline(tl => tl && ({ ...tl, layers: tl.layers.filter(l => l.layerId !== id) }));
        setStore('layers', normalizedLayers(store.layers.filter(l => l.id !== id)));
    }

    // Update active layer if needed
    if (!store.layers.some(l => l.id === store.activeLayerId)) {
        setStore('activeLayerId', store.layers[0]?.id || 'default-layer');
    }
    return true;
};

// The render pipeline resolves a layer's blend mode through this (it can't import the store).
registerLayerBlendResolver(layerId => store.layers.find(l => l.id === layerId)?.blendMode);

/** Set a layer's blend mode (applies to its objects that don't set their own). One undo step. */
export const setLayerBlendMode = (id: string, blendMode: BlendMode) => {
    if (!store.layers.some(l => l.id === id)) return;
    pushToHistory();
    updateLayer(id, { blendMode: blendMode === 'normal' ? undefined : blendMode });
    bumpDirtyRevision();
};

/** Change a layer. Pass `recordHistory` for an edit the user should be able to undo. */
export const updateLayer = (id: string, updates: Partial<Layer>, recordHistory = false) => {
    const idx = store.layers.findIndex(l => l.id === id);
    if (idx === -1) return;

    if (recordHistory) pushToHistory(); // not for UI state such as `expanded`
    setStore('layers', idx, updates);
};

export const duplicateLayer = (id: string) => {
    const original = store.layers.find(l => l.id === id);
    if (!original) return;

    // Duplicating a GROUP has to copy what is inside it. This used to copy the one layer row and
    // the elements whose `layerId` was literally this layer — which for a group is none of them,
    // since a group's artwork lives on its child layers. The result was an empty group copy
    // (reported by Anshika, Sep 2026). Duplicate the whole subtree instead, remapping layer ids,
    // parent links, element ids, group ids and bindings together so the copy is fully
    // independent of the original.
    const subtree = layerSubtreeIds(id);                       // root first, then descendants
    if (store.layers.length + subtree.length > store.maxLayers) {
        showToast(`Layer limit reached (${store.maxLayers} layers max)`, 'error');
        return;
    }

    pushToHistory();

    const layerIdMap = new Map<string, string>();
    // One batch across the loop: generateId only sees ids already in the store, so without it
    // every copied layer got the SAME id — a child's parentId then named itself, and walking the
    // copy (delete, visibility) looped forever and froze the page.
    const newLayerIds = new Set<string>();
    for (const lid of subtree) layerIdMap.set(lid, generateId('layer', newLayerIds));
    const newLayerId = layerIdMap.get(id)!;

    const copyOrders = subtreeCopyOrders(store.layers, subtree);
    const newLayers: Layer[] = subtree.map(lid => {
        const src = store.layers.find(l => l.id === lid)!;
        const isRoot = lid === id;
        return {
            ...src,
            id: layerIdMap.get(lid)!,
            name: isRoot ? `${src.name} Copy` : src.name,
            opacity: src.opacity ?? 1,
            // The whole copy stacks above the whole original. Children used to keep their
            // original `order`, tying with the originals, so the copy's art interleaved with them.
            order: copyOrders.get(lid) ?? src.order + 0.5,
            backgroundColor: src.backgroundColor || 'transparent',
            parentId: isRoot ? src.parentId : layerIdMap.get(src.parentId!) ?? src.parentId,
            isGroup: src.isGroup,
            expanded: src.expanded,
        };
    });

    // Duplicate every element across the whole subtree, with binding remapping
    const elementsOnLayer = store.elements.filter(el => layerIdMap.has(el.layerId));
    const layerBatchIds = new Set<string>();
    const idMap = new Map<string, string>();
    elementsOnLayer.forEach(el => idMap.set(el.id, generateId(el.type, layerBatchIds)));

    // Remap group / clip-mask ids too, so the copy's groups are INDEPENDENT of the originals'.
    // Without this the duplicated elements kept the original groupIds, so clicking either copy
    // selected both groups' members at once → "move one, the other moves". Map each distinct
    // original group id to a fresh one, consistently across all members of that group.
    const groupIdMap = new Map<string, string>();
    const newGroupIds = new Set<string>();
    const remapGroupId = (gid: string): string => {
        let next = groupIdMap.get(gid);
        if (!next) { next = generateId('group', newGroupIds); groupIdMap.set(gid, next); } // batched, same reason as newLayerIds
        return next;
    };

    const duplicatedElements = elementsOnLayer.map(el => {
        const newEl: DrawingElement = JSON.parse(JSON.stringify(el));
        newEl.id = idMap.get(el.id)!;
        newEl.layerId = layerIdMap.get(el.layerId) ?? newLayerId;
        newEl.x += 10;
        newEl.y += 10;

        if (newEl.groupIds && newEl.groupIds.length) {
            newEl.groupIds = newEl.groupIds.map(remapGroupId);
        }
        // clipMaskId names the mask ELEMENT, not a group: it was remapped through groupIdMap,
        // so a duplicated masked shape pointed at a mask that did not exist and rendered unclipped.
        if (newEl.clipMaskId) {
            newEl.clipMaskId = idMap.get(newEl.clipMaskId) ?? newEl.clipMaskId;
        }

        // Remap internal bindings (same pattern as duplicateSlide)
        if (newEl.startBinding && idMap.has(newEl.startBinding.elementId)) {
            newEl.startBinding.elementId = idMap.get(newEl.startBinding.elementId)!;
        } else if (newEl.startBinding) {
            newEl.startBinding = undefined;
        }

        if (newEl.endBinding && idMap.has(newEl.endBinding.elementId)) {
            newEl.endBinding.elementId = idMap.get(newEl.endBinding.elementId)!;
        } else if (newEl.endBinding) {
            newEl.endBinding = undefined;
        }

        if (newEl.boundElements) {
            newEl.boundElements = newEl.boundElements
                .filter(b => idMap.has(b.id))
                .map(b => ({ ...b, id: idMap.get(b.id)! }));
        }

        if (newEl.parentId && idMap.has(newEl.parentId)) {
            newEl.parentId = idMap.get(newEl.parentId)!;
        } else if (newEl.parentId) {
            newEl.parentId = undefined;
        }

        return newEl;
    });

    // Add new layers and elements; normalizing keeps the panel's array order and `order` in step.
    setStore('layers', normalizedLayers([...store.layers, ...newLayers]));
    setStore('elements', [...store.elements, ...duplicatedElements]);

    // Set the duplicated layer as active
    setStore('activeLayerId', newLayerId);
    return newLayerId;
};

/**
 * The layer array after moving `fromIndex` to `toIndex`, with `order` renumbered to match.
 *
 * Pure, and returns fresh objects rather than editing the ones passed in. That is the whole
 * point: this used to renumber with `layer.order = idx` over entries taken straight from
 * `store.layers`, which are solid-js/store proxies. Both store builds answer a direct write
 * with `set() { return true }` — accepted and discarded — so the renumbering had never once
 * run. The array moved and `order` did not.
 *
 * `order` is what actually stacks the document: `canvas-renderer` sorts by it before
 * painting, and so do hit-testing, the animation timeline, recording and slide builds. Only
 * the Layers panel looked right, because it reverses the array instead of reading `order` —
 * so a reorder appeared to work everywhere except on the canvas.
 *
 * Kept separate from the store write so it can be tested. Under `bun test`, solid-js/store
 * resolves to its *server* build, where a store is a plain object and the direct write would
 * have succeeded — the environment that could have caught this is the one place the bug does
 * not reproduce. What a test can pin is that this function leaves its input alone.
 */
export const reorderedLayers = (layers: readonly Layer[], fromIndex: number, toIndex: number): Layer[] => {
    const next = [...layers];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    return next.map((layer, idx) => ({ ...layer, order: idx }));
};

/** True when both indices address a real layer. `Yappy.reorderLayers()` is public, so this
 *  is reachable with anything; an out-of-range `from` splices nothing out and then puts
 *  `undefined` into the array, which spreads to `{}` and leaves a layer with no id. */
const canReorder = (layers: readonly Layer[], fromIndex: number, toIndex: number): boolean =>
    Number.isInteger(fromIndex) && Number.isInteger(toIndex) &&
    fromIndex >= 0 && fromIndex < layers.length &&
    toIndex >= 0 && toIndex < layers.length;

export const reorderLayers = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    if (!canReorder(store.layers, fromIndex, toIndex)) return;
    pushToHistory();
    setStore('layers', reorderedLayers(store.layers, fromIndex, toIndex));
};

export const setActiveLayer = (id: string) => {
    const layer = store.layers.find(l => l.id === id);
    if (layer) {
        setStore('activeLayerId', id);
    }
};

export const switchLayerByIndex = (index: number) => {
    const sortedLayers = [...store.layers].sort((a, b) => a.order - b.order).reverse(); // Match UI order (top to bottom)
    const target = sortedLayers[index];
    if (target) {
        setActiveLayer(target.id);
    }
};

export const mergeLayerDown = (id: string) => {
    const idx = store.layers.findIndex(l => l.id === id);
    if (idx <= 0) return; // Top layer in array is bottom visually if reversed, but store order 0 is bottom.

    // In our UI, reversedLayers() shows layers.
    // store.layers index 0 is bottom.
    // mergeLayerDown(id) moves elements from store.layers[idx] to store.layers[idx-1]

    const sourceLayer = store.layers[idx];
    const targetLayer = store.layers[idx - 1];

    pushToHistory();

    // Move elements
    setStore('elements',
        (el) => el.layerId === sourceLayer.id,
        'layerId',
        targetLayer.id
    );

    // Remove source layer
    setStore('layers', (ls) => ls.filter(l => l.id !== sourceLayer.id));

    // Update active layer if needed
    if (store.activeLayerId === sourceLayer.id) {
        setStore('activeLayerId', targetLayer.id);
    }
};

export const flattenLayers = () => {
    if (store.layers.length <= 1) return;

    pushToHistory();

    const bottomLayer = store.layers[0];

    // Move all elements from all other layers to bottom layer
    setStore('elements',
        (el) => el.layerId !== bottomLayer.id,
        'layerId',
        bottomLayer.id
    );

    // Remove all layers except bottom
    setStore('layers', [bottomLayer]);
    setStore('activeLayerId', bottomLayer.id);
};


/**
 * Elements in the order the CANVAS actually draws them: layer by layer in `layer.order`,
 * and within a layer in document order.
 *
 * The canvas renderer buckets elements by `layerId` and walks the buckets in layer order
 * (`renderLayersAndElements`). Every exporter used to iterate `store.elements` in raw array
 * order instead, so as soon as a drawing used more than one layer the exported z-order was
 * whatever order the elements happened to sit in the array — a shape drawn on a lower layer
 * after a shape on a higher one exported ON TOP of it. The canvas looked right and the PNG,
 * JPG, SVG, PDF and PPTX all disagreed with it, which is the single worst thing an export
 * can do. Anything that flattens the document must order it through here.
 *
 * Elements whose layer no longer exists sort last, matching the canvas: it never draws a
 * bucket with no layer, and `isLayerVisible` returns false for a missing layer, so an
 * exporter that filters with `isExportable` has already dropped them.
 */
export const elementsInRenderOrder = <T extends { layerId: string }>(els: readonly T[]): T[] => {
    const rank = new Map<string, number>();
    [...store.layers].sort((a, b) => a.order - b.order).forEach((l, i) => rank.set(l.id, i));
    const orphan = store.layers.length;
    return els
        .map((el, i) => ({ el, i, r: rank.get(el.layerId) ?? orphan }))
        .sort((a, b) => (a.r - b.r) || (a.i - b.i))
        .map(x => x.el);
};

export const isLayerVisible = (layerId: string): boolean => {
    const layer = store.layers.find(l => l.id === layerId);
    if (!layer) return false;
    if (layer.visible === false) return false;
    if (store.layerGroupingModeEnabled && layer.parentId) {
        return isLayerVisible(layer.parentId);
    }
    return true;
};

export const isLayerLocked = (layerId: string): boolean => {
    const layer = store.layers.find(l => l.id === layerId);
    if (!layer) return false;
    if (layer.locked) return true;
    if (store.layerGroupingModeEnabled && layer.parentId) {
        return isLayerLocked(layer.parentId);
    }
    return layer.locked || false;
};

export const isolateLayer = (id: string) => {
    // Hide all other layers
    store.layers.forEach((l, idx) => {
        if (l.id !== id) {
            setStore('layers', idx, 'visible', false);
        } else {
            setStore('layers', idx, 'visible', true);
        }
    });
};

export const showAllLayers = () => {
    store.layers.forEach((_, idx) => {
        setStore('layers', idx, 'visible', true);
    });
};

export const moveElementsToLayer = (elementIds: string[], targetLayerId: string) => {
    const targetLayer = store.layers.find(l => l.id === targetLayerId);
    if (!targetLayer) return;

    pushToHistory();
    elementIds.forEach(elId => {
        const idx = store.elements.findIndex(e => e.id === elId);
        if (idx !== -1) {
            setStore('elements', idx, 'layerId', targetLayerId);
        }
    });
};

//Grid Control Functions
export const toggleGrid = () => {
    setStore('gridSettings', 'enabled', !store.gridSettings.enabled);
};

export const toggleSnapToGrid = () => {
    setStore('gridSettings', 'snapToGrid', !store.gridSettings.snapToGrid);
};

/** Which snapping switches Alt+Q turned off, so the next Alt+Q turns the same ones back on. */
let snappingBeforeOff: { snapToGrid: boolean; objectSnapping: boolean } | null = null;

/** Whether any snapping is on: Snap to Grid, or Smart Snapping (objects, guides, points). */
export const anySnappingOn = (): boolean => !!store.gridSettings.snapToGrid || store.gridSettings.objectSnapping !== false;

/**
 * Alt+Q: all snapping off, or back on (TraceDraw's snapping switch). Off remembers which of Snap
 * to Grid and Smart Snapping were on; on restores exactly those, or Smart Snapping alone (the
 * default) when nothing was remembered, e.g. both were already off when the document opened.
 * Returns whether snapping is on afterwards. Holding Shift while dragging still skips snapping
 * for one drag.
 */
export const toggleAllSnapping = (): boolean => {
    if (anySnappingOn()) {
        snappingBeforeOff = { snapToGrid: !!store.gridSettings.snapToGrid, objectSnapping: store.gridSettings.objectSnapping !== false };
        setStore('gridSettings', { snapToGrid: false, objectSnapping: false });
        return false;
    }
    const restore = snappingBeforeOff ?? { snapToGrid: false, objectSnapping: true };
    snappingBeforeOff = null;
    setStore('gridSettings', restore);
    return true;
};

export const updateGridSettings = (updates: Partial<GridSettings>) => {
    setStore('gridSettings', updates as any);
};

export const setCanvasBackgroundColor = (color: string) => {
    setStore('canvasBackgroundColor', color);
    // In infinite mode, sync to the active slide so the renderer picks it up.
    // In slides mode, each slide manages its own backgroundColor independently.
    if (store.docType === 'infinite') {
        const idx = store.activeSlideIndex;
        if (idx >= 0 && idx < store.slides.length) {
            setStore('slides', idx, 'backgroundColor', color);
        }
    }
};

export const setCanvasTexture = (texture: 'none' | 'dots' | 'grid' | 'graph' | 'paper' | 'notebook') => {
    setStore('canvasTexture', texture);
    // Persist per-slide so each canvas keeps its own texture on reload / slide switch.
    const idx = store.activeSlideIndex;
    if (idx >= 0 && idx < store.slides.length) {
        setStore('slides', idx, 'canvasTexture', texture);
        bumpDirtyRevision();
    }
};

export const setSelectedPenType = (penType: 'fineliner' | 'inkbrush' | 'marker') => {
    setStore('selectedPenType', penType);
};

export const setSelectedConnectorType = (connectorType: 'arrow' | 'line' | 'bezier' | 'elbow' | 'polyline') => {
    setStore('selectedConnectorType', connectorType);
};

export const setSelectedShapeType = (shapeType: AppState['selectedShapeType']) => {
    setStore('selectedShapeType', shapeType);
};

export const setSelectedInfraType = (infraType: 'server' | 'loadBalancer' | 'firewall' | 'user' | 'messageQueue' | 'lambda' | 'router' | 'browser') => {
    setStore('selectedInfraType', infraType);
};

export const setSelectedSketchnoteType = (sketchnoteType: AppState['selectedSketchnoteType']) => {
    setStore('selectedSketchnoteType', sketchnoteType);
};

export const setSelectedStatusType = (statusType: 'numberedBadge' | 'questionMark' | 'exclamationMark' | 'tag') => {
    setStore('selectedStatusType', statusType);
};

export const setSelectedCloudInfraType = (cloudInfraType: 'kubernetes' | 'container' | 'apiGateway' | 'cdn' | 'storageBlob' | 'eventBus' | 'microservice' | 'shield') => {
    setStore('selectedCloudInfraType', cloudInfraType);
};

export const setSelectedDataMetricsType = (dataMetricsType: 'barChart' | 'pieChart' | 'trendUp' | 'trendDown' | 'funnel' | 'gauge' | 'table') => {
    setStore('selectedDataMetricsType', dataMetricsType);
};

export const setSelectedConnectionRelType = (connectionRelType: 'puzzlePiece' | 'chainLink' | 'bridge' | 'magnet' | 'scale' | 'seedling' | 'tree' | 'mountain') => {
    setStore('selectedConnectionRelType', connectionRelType);
};

export const setSelectedWireframeType = (wireframeType: ElementType) => {
    setStore('selectedWireframeType', wireframeType);
};

export const setGridStyle = (style: 'lines' | 'dots' | 'diagonal' | 'isometric') => {
    setStore('gridSettings', 'style', style);
};

export const setMaxLayers = (layers: number) => setStore('maxLayers', layers);

export const setEraserWidth = (width: number) => {
    setStore('eraserWidth', width);
    try { localStorage.setItem('eraserWidth', String(width)); } catch { /* ignore storage errors */ }
};
export const setIsPreviewing = (value: boolean) => setStore('isPreviewing', value);

// Panel Management

/**
 * What the Properties panel would show right now, or null if it has nothing to show
 * (Select/Pan tool, empty selection, no canvas/slide context). Lives here rather than in
 * property-panel.tsx so that consumers which only need *whether* the panel appears —
 * e.g. the top-right controls in menu.tsx, which shift left to clear its header — stay in
 * sync with what the panel itself renders.
 */
export const propertyPanelTarget = () => {
    if (store.selection.length === 1) {
        const el = store.elements.find(e => e.id === store.selection[0]);
        if (el) {
            return { type: 'element' as const, data: el };
        }
        // If element is missing (stale selection), fall through to defaults
    } else if (store.selection.length > 1) {
        return { type: 'multi' as const, data: null };
    }

    // Only show Canvas properties if explicitly requested — an explicit ask beats
    // anything inferred below.
    if (store.showCanvasProperties) {
        return { type: 'canvas' as const, data: null };
    }

    // Eraser tool: show only the eraser-specific controls (width).
    if (store.selectedTool === 'eraser') {
        return { type: 'eraser' as const, data: null };
    }

    // A DRAWING tool is active: show that tool's defaults, filtered to what the
    // tool can actually draw.
    //
    // This used to sit below the slide check, which made it unreachable in a
    // slides or design document — the default doc type. So picking the Polygon
    // tool showed slide Transition and Background, and "Polygon Sides" could not
    // be found at all until you had drawn a polygon and selected it. Reported as
    // "it took me a lot of time to find the polygon sides while making polygons".
    //
    // Slide properties are still one click away: the Selection tool with nothing
    // selected falls through to them, below.
    // Tools that SELECT or navigate rather than draw fall through with the
    // Selection tool: they create nothing, so they have no defaults to set.
    const NON_DRAWING = ['selection', 'pan', 'lasso', 'crop'];
    const tool = store.selectedTool;
    if (tool && !NON_DRAWING.includes(tool)) {
        return { type: 'defaults' as const, data: null };
    }

    // Slide context — the selection tool, with nothing selected.
    if (isPagedDocType(store.docType)) {
        const activeSlide = store.slides[store.activeSlideIndex];
        if (activeSlide) {
            return { type: 'slide' as const, data: activeSlide as Slide };
        }
    }

    return null;
};

/**
 * Whether the Properties panel is on screen. Since the panel migrated onto the dock
 * (`components/dock/`), its placement — docked/floating/hidden, collapsed — lives in the
 * persisted dock layout, not in app state. This is simply "is the dock showing it".
 */
export const isPropertyPanelVisible = () => isPanelOpen('properties');

/**
 * Open the Properties panel, expanding it if the user had collapsed it to its title bar.
 * The many "act on this shape now" entry points (tool-group right-click, mindmap/UML/BPMN
 * inserts, `setShowCanvasProperties`) call this rather than poking panel state directly.
 *
 * Defaults to DOCKED (right edge), not floating: Properties is a persistent inspector, and
 * a floating one would sit over the drawing it describes.
 */
export const showPropertiesPanel = () => {
    setPanelOpen('properties', true, 'docked');
    if (panelState('properties').collapsed) toggleDockCollapse('properties');
};

export const togglePropertyPanel = (visible?: boolean) => {
    // A collapsed-but-open panel counts as "off" for toggling: Alt+Enter on it should give
    // the user their properties back, not hide a panel they can't currently read.
    if (panelState('properties').collapsed && (visible === undefined || visible === true)) {
        showPropertiesPanel();
        return;
    }
    const next = visible ?? !isPanelOpen('properties');
    if (next && propertyPanelTarget() === null) {
        // Nothing selected and no tool defaults to show: the panel would render nothing and
        // the toggle would look like a no-op. Fall back to Canvas properties so there is
        // always something to see. Cleared on close, and by clicking empty canvas
        // (selection-handler) so a later deselect doesn't resurrect it.
        setStore("showCanvasProperties", true);
    } else if (!next) {
        setStore("showCanvasProperties", false);
    }
    if (next) showPropertiesPanel();
    else setPanelOpen('properties', false);
};

export const toggleLayerPanel = (visible?: boolean) => {
    setPanelOpen('layers', visible);
};

export const toggleSymbolsPanel = (visible?: boolean) => {
    setPanelOpen('symbols', visible);
};

export const toggleMeshEdit = (active?: boolean) => {
    setStore('meshEditActive', (v) => active ?? !v);
};

export const toggleSlideToolbar = (visible?: boolean) => {
    setStore('showSlideToolbar', (v) => visible ?? !v);
};

// Where toggleSpeakerNotes moved the slide toolbar to, so hiding the pane can put it back —
// but only if the user hasn't dragged it somewhere else in the meantime.
let toolbarNudgedTo: { x: number; y: number } | null = null;

export const toggleSpeakerNotes = (visible?: boolean) => {
    const next = visible ?? !store.showSpeakerNotes;
    if (next === store.showSpeakerNotes) return;
    // The slide toolbar floats at a user-chosen spot, by default just above the status bar —
    // exactly where the notes pane docks. Lift it with the pane, and drop it back after.
    const { x, y } = store.slideToolbarPosition;
    if (next) {
        const paneTop = (typeof window !== 'undefined' ? window.innerHeight : 0) - statusBarHeight() - SPEAKER_NOTES_H;
        if (y + 48 > paneTop) {
            toolbarNudgedTo = { x, y: y - SPEAKER_NOTES_H };
            setStore('slideToolbarPosition', toolbarNudgedTo);
        }
    } else {
        if (toolbarNudgedTo && toolbarNudgedTo.x === x && toolbarNudgedTo.y === y) {
            setStore('slideToolbarPosition', { x, y: y + SPEAKER_NOTES_H });
        }
        toolbarNudgedTo = null;
    }
    setStore('showSpeakerNotes', next);
};

export const setSlideToolbarPosition = (x: number, y: number) => {
    setStore('slideToolbarPosition', { x, y });
};

export const setIsExportOpen = (open: boolean) => {
    setStore('showExportDialog', open);
};

export const toggleUtilityToolbar = (visible?: boolean) => {
    setStore('showUtilityToolbar', (v) => visible ?? !v);
};

export const toggleCanvasToolbar = (visible?: boolean) => {
    setStore('showCanvasToolbar', (v) => visible ?? !v);
};

export const minimizeLayerPanel = (minimized?: boolean) => {
    setStore('isLayerPanelMinimized', (v) => minimized ?? !v);
};

export const toggleLayerGroupingMode = () => {
    setStore('layerGroupingModeEnabled', prev => !prev);
};

export const createLayerGroup = (name?: string) => {
    pushToHistory();
    const newId = generateId('layer');
    const maxOrder = Math.max(...store.layers.map(l => l.order), -1);
    const newGroup: Layer = {
        id: newId,
        name: name || `Group ${store.layers.filter(l => l.isGroup).length + 1}`,
        visible: true,
        locked: false,
        opacity: 1,
        order: maxOrder + 1,
        backgroundColor: 'transparent',
        isGroup: true,
        expanded: true
    };
    setStore('layers', normalizedLayers([...store.layers, newGroup]));
    setStore('activeLayerId', newId);
    return newId;
};

export const toggleLayerGroupExpansion = (groupId: string) => {
    setStore('layers', l => l.id === groupId, 'expanded', prev => !prev);
};

export const toggleMinimap = (visible?: boolean) => {
    setStore('minimapVisible', (v) => visible ?? !v);
};

// ── Rulers & guides ──────────────────────────────────────────────────────────
export const toggleRulers = (visible?: boolean) => {
    const next = visible ?? !store.showRulers;
    setStore('showRulers', next);
    try { localStorage.setItem('showRulers', next ? '1' : '0'); } catch { /* ignore */ }
};

export const addGuide = (axis: 'h' | 'v', pos: number): string => {
    const id = generateId('guide');
    setStore('guides', g => [...g, { id, axis, pos: Math.round(pos) }]);
    return id;
};

export const updateGuide = (id: string, pos: number) => {
    setStore('guides', g => g.map(gd => gd.id === id ? { ...gd, pos: Math.round(pos) } : gd));
};

export const removeGuide = (id: string) => {
    setStore('guides', g => g.filter(gd => gd.id !== id));
    setStore('selectedGuideIds', ids => ids.filter(i => i !== id));
};

export const clearGuides = () => { setStore('guides', []); setStore('selectedGuideIds', []); };

// ── Guide selection ──────────────────────────────────────────────────────────
// Guides are selected independently of elements: they're workspace furniture, not artwork,
// so they have their own selection list rather than sharing `selectedElementIds` (which the
// whole transform/align/delete machinery reads).

/** Replace the guide selection outright. */
export const setSelectedGuides = (ids: string[]) => setStore('selectedGuideIds', [...new Set(ids)]);

/** Select one guide; `additive` (Shift/Ctrl-click) toggles it in the existing selection. */
export const selectGuide = (id: string, additive = false) => {
    if (!additive) { setStore('selectedGuideIds', [id]); return; }
    setStore('selectedGuideIds', ids => ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id]);
};

export const clearGuideSelection = () => {
    if (store.selectedGuideIds.length) setStore('selectedGuideIds', []);
};

export const selectAllGuides = () => setStore('selectedGuideIds', store.guides.map(g => g.id));

/** Remove every selected guide. Returns how many went. */
export const removeSelectedGuides = (): number => {
    const ids = new Set(store.selectedGuideIds);
    if (!ids.size) return 0;
    setStore('guides', g => g.filter(gd => !ids.has(gd.id)));
    setStore('selectedGuideIds', []);
    return ids.size;
};

/**
 * Move every selected guide by a world-space delta. Each guide slides along its OWN normal —
 * vertical guides take dx, horizontal guides take dy — so a mixed-axis selection drags as a
 * rigid group instead of collapsing onto one axis.
 */
export const moveSelectedGuides = (dx: number, dy: number) => {
    const ids = new Set(store.selectedGuideIds);
    if (!ids.size) return;
    setStore('guides', g => g.map(gd => ids.has(gd.id)
        ? { ...gd, pos: Math.round(gd.pos + (gd.axis === 'v' ? dx : dy)) }
        : gd));
};

/** Lock/unlock guides: locked guides render but can't be dragged or deleted by pointer. */
export const toggleGuidesLocked = (locked?: boolean) => {
    const next = locked ?? !store.guidesLocked;
    setStore('guidesLocked', next);
    if (next) setStore('selectedGuideIds', []);
    try { localStorage.setItem('guidesLocked', next ? '1' : '0'); } catch { /* ignore */ }
};

/**
 * Show/hide guides (Illustrator's Ctrl+;). Guides are drawn by the ruler overlay, so showing
 * them while the rulers are off turns the rulers on — otherwise "show guides" would visibly
 * do nothing.
 */
export const toggleGuidesVisible = (visible?: boolean) => {
    const next = visible ?? !store.guidesVisible;
    setStore('guidesVisible', next);
    if (!next) setStore('selectedGuideIds', []);
    if (next && !store.showRulers) toggleRulers(true);
    try { localStorage.setItem('guidesVisible', next ? '1' : '0'); } catch { /* ignore */ }
};

/** Where Rows & Columns guides go when no rect is given. */
export interface LayoutGuideTarget {
    kind: 'selection' | 'artboard' | 'page';
    label: string;
    rect: { x: number; y: number; width: number; height: number };
}

/**
 * The rectangle a layout grid should divide: the selection's bounds, else the active (or only)
 * artboard, else the current page of a paged document. Null on a bare infinite canvas — the
 * caller decides what to do then (the dialog falls back to the visible area).
 */
export const resolveLayoutGuideTarget = (): LayoutGuideTarget | null => {
    if (store.selection.length) {
        const els = store.elements.filter(e => store.selection.includes(e.id));
        if (els.length) {
            const x0 = Math.min(...els.map(e => e.x)), y0 = Math.min(...els.map(e => e.y));
            const x1 = Math.max(...els.map(e => e.x + e.width)), y1 = Math.max(...els.map(e => e.y + e.height));
            if (x1 > x0 && y1 > y0) return { kind: 'selection', label: 'Selection', rect: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } };
        }
    }
    const ab = store.artboards.find(a => a.id === store.activeArtboardId) ?? (store.artboards.length === 1 ? store.artboards[0] : undefined);
    if (ab) return { kind: 'artboard', label: ab.name || 'Artboard', rect: { x: ab.x, y: ab.y, width: ab.width, height: ab.height } };
    if (isPagedDocType(store.docType)) {
        const s = store.slides[store.activeSlideIndex];
        if (s?.dimensions && s.spatialPosition) {
            return { kind: 'page', label: `Page ${store.activeSlideIndex + 1}`, rect: { x: s.spatialPosition.x, y: s.spatialPosition.y, width: s.dimensions.width, height: s.dimensions.height } };
        }
    }
    return null;
};

/**
 * Rows & Columns layout guides (Affinity's Margins & Guides, Illustrator's Split into Grid →
 * Add Guides): divide `rect` (default: resolveLayoutGuideTarget) into columns and rows with
 * gutters and margins, as ordinary ruler guides. `replace` clears the existing guides first.
 * Returns the new guide ids ([] when there's no target or the spacing leaves no room).
 */
export const addLayoutGuides = (
    spec: Partial<LayoutGridSpec>,
    opts: { rect?: { x: number; y: number; width: number; height: number }; replace?: boolean } = {},
): string[] => {
    const rect = opts.rect ?? resolveLayoutGuideTarget()?.rect;
    if (!rect) { showToast('Rows & Columns: select something, or add an artboard first', 'info'); return []; }
    const { v, h } = layoutGuidePositions(rect, { ...DEFAULT_LAYOUT_GRID, ...spec });
    if (!v.length && !h.length) { showToast('Rows & Columns: margins and gutters leave no room', 'info'); return []; }
    const existing = opts.replace ? [] : store.guides;
    // Don't stack a second guide on one that's already there (re-applying the same grid).
    const has = (axis: 'h' | 'v', pos: number) => existing.some(g => g.axis === axis && Math.abs(g.pos - pos) < 0.01);
    const added: Guide[] = [];
    // generateId scans the store, and these aren't in it yet — without the batch set every
    // guide in the loop gets the same id, and moving or deleting one moves or deletes them all.
    const batchIds = new Set<string>();
    for (const pos of v) if (!has('v', pos)) added.push({ id: generateId('guide', batchIds), axis: 'v', pos });
    for (const pos of h) if (!has('h', pos)) added.push({ id: generateId('guide', batchIds), axis: 'h', pos });
    batch(() => {
        setStore('guides', [...existing, ...added]);
        setStore('selectedGuideIds', []);
    });
    bumpDirtyRevision();   // guides are saved with the document now
    if (!store.guidesVisible || !store.showRulers) toggleGuidesVisible(true);
    return added.map(g => g.id);
};

/** Move the grid's origin (where the lattice and the axes cross), in world px. */
export const setGridOrigin = (x: number, y: number) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    setStore('gridSettings', { originX: x, originY: y });
};

/** Put the grid origin at the centre of the selection. Returns false with nothing selected. */
export const setGridOriginToSelection = (): boolean => {
    const els = store.elements.filter(e => store.selection.includes(e.id));
    if (!els.length) { showToast('Select something to put the grid origin on', 'info'); return false; }
    const x0 = Math.min(...els.map(e => e.x)), y0 = Math.min(...els.map(e => e.y));
    const x1 = Math.max(...els.map(e => e.x + e.width)), y1 = Math.max(...els.map(e => e.y + e.height));
    setGridOrigin((x0 + x1) / 2, (y0 + y1) / 2);
    return true;
};

export const toggleZenMode = (visible?: boolean) => {
    setStore('zenMode', (v) => visible ?? !v);
};

export const toggleSlideNavigator = (force?: boolean) => {
    setStore("showSlideNavigator", (prev) => force ?? !prev);
};

/** The page tab strip under the canvas (design documents). */
export const togglePageTabs = (force?: boolean) => {
    setStore("showPageTabs", (prev) => force ?? !prev);
};

/** The touch bar: undo, redo, delete, duplicate and deselect (touch screens). */
export const toggleTouchBar = (force?: boolean) => {
    setStore("showTouchBar", (prev) => force ?? !prev);
    try { localStorage.setItem('yappy:touchBar', store.showTouchBar ? '1' : '0'); } catch { /* storage blocked */ }
};

export const toggleMainToolbar = (force?: boolean) => {
    setStore("showMainToolbar", (prev) => force ?? !prev);
};

export const zoomToFitSlide = () => {
    const slide = store.slides[store.activeSlideIndex];
    if (!slide) return;
    setStore('viewState', fitSlideViewState(slide));
};

/**
 * The view that fits a slide in the visible canvas. Shared by zoomToFitSlide and every slide
 * switch and transition (utils/animation/slide-transition-manager.ts), which had a copy fitting
 * the window instead (bug #462).
 */
export const fitSlideViewState = (slide: Slide): { scale: number; panX: number; panY: number } => {
    const { width: sW, height: sH } = slide.dimensions;
    const { x: spatialX, y: spatialY } = slide.spatialPosition;
    const margin = 40; // Pixels

    // Fit the CANVAS, not the window: the canvas is the window minus the docked chrome (top bar,
    // toolbar, status bar, panels, notes pane), and pan is measured from its corner. The slide
    // navigator is a fixed column over the canvas's left edge rather than a dock inset, so the
    // fit starts to its right while it is showing. Fitting the window put the slide's left
    // edge under the navigator and its bottom under the status bar (bug #462).
    const vp = canvasViewport();
    const navigatorShown = isMultiPageDocType(store.docType) && store.showSlideNavigator
        && store.appMode !== 'presentation' && !store.zenMode;
    const left = navigatorShown ? Math.max(0, Math.min(slideNavigatorRight() - vp.x, vp.width / 2)) : 0;
    const areaW = vp.width - left;
    const areaH = vp.height;

    const scaleW = Math.max(1, areaW - margin * 2) / sW;
    const scaleH = Math.max(1, areaH - margin * 2) / sH;
    const newScale = Math.min(scaleW, scaleH);

    // Pan centres the slide in that area
    const panX = left + (areaW - sW * newScale) / 2 - spatialX * newScale;
    const panY = (areaH - sH * newScale) / 2 - spatialY * newScale;

    return { scale: newScale, panX, panY };
};

// Snapshot of DS element text for auto-reset on presentation exit
const dsTextSnapshots = new Map<string, string>();
const DS_TYPES_SNAP = ['dsArray', 'dsStack', 'dsQueue', 'dsLinkedList', 'dsBinaryTree', 'dsHashTable'];

// Snapshot of animated element properties for restore on presentation exit
// Captures full element state before animations run, so we can restore cleanly
const animatedElementSnapshots = new Map<string, Record<string, any>>();
const ANIMATED_PROPS = [
    'x', 'y', 'width', 'height', 'opacity', 'angle',
    'strokeColor', 'backgroundColor', 'strokeWidth', 'roughness',
    'depth', 'viewAngle', 'capRatio', 'openAmount', 'taper', 'skewX', 'skewY',
    'frontTaper', 'frontSkewX', 'frontSkewY', 'shapeRatio', 'sideRatio',
    'drawProgress', 'renderScale',
    // Text properties — text animations temporarily clear/modify these during playback.
    // Without snapshotting, exiting presentation mid-animation leaves partial/empty text.
    'text', 'containerText', 'richText', 'richContainerText'
];

export const togglePresentationMode = async (visible?: boolean, fromSlide?: number) => {
    const isPresentation = store.appMode === 'presentation';
    const newState = visible ?? !isPresentation;

    if (newState) {
        // "From the start" means the first slide the show includes (hidden ones are skipped).
        if (fromSlide === 0) fromSlide = firstShowIndex(store.slides);
        // Navigate to requested slide before entering presentation
        if (fromSlide !== undefined && fromSlide >= 0 && fromSlide < store.slides.length && fromSlide !== store.activeSlideIndex) {
            await setActiveSlide(fromSlide, true);
        }
    }

    batch(() => {
        setStore('appMode', newState ? 'presentation' : 'design');

        if (newState) {
            setStore('selection', []); // Clear selection
            // Dialogs hosted by <Menu> unmount for the duration of the
            // presentation. Drop the open flag rather than let it survive:
            // a dialog left open when presenting would otherwise reappear on
            // exit, long after the user forgot about it.
            setStore('showExportDialog', false);

            // Snapshot DS element text for auto-reset on exit
            dsTextSnapshots.clear();
            for (const el of store.elements) {
                if (DS_TYPES_SNAP.includes(el.type)) {
                    dsTextSnapshots.set(el.id, el.text || '');
                }
            }

            // Snapshot animated element properties for restore on exit
            animatedElementSnapshots.clear();
            for (const el of store.elements) {
                if ((el.animations && el.animations.length > 0) || el.spinEnabled || el.orbitEnabled) {
                    const snap: Record<string, any> = {};
                    for (const prop of ANIMATED_PROPS) {
                        if ((el as any)[prop] !== undefined) {
                            snap[prop] = (el as any)[prop];
                        }
                    }
                    animatedElementSnapshots.set(el.id, snap);
                }
            }

            // Hide reveal elements for closed openBox shapes
            hideOpenBoxRevealElements();

            // Auto fit on enter - we delay this slightly to allow the appMode transition
            // and fullscreen state to begin initiating. The resize/fullscreen listeners
            // will catch the final dimensions.
            setTimeout(() => {
                if (isPagedDocType(store.docType)) {
                    zoomToFitSlide();
                } else {
                    // Infinite canvas: reset to 100% zoom, centered on content
                    if (store.elements.length === 0) {
                        setStore('viewState', { scale: 1, panX: 0, panY: 0 });
                    } else {
                        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
                        store.elements.forEach(el => {
                            minX = Math.min(minX, el.x);
                            maxX = Math.max(maxX, el.x + el.width);
                            minY = Math.min(minY, el.y);
                            maxY = Math.max(maxY, el.y + el.height);
                        });
                        const cx = (minX + maxX) / 2;
                        const cy = (minY + maxY) / 2;
                        const vc = viewCentreLocal();
                        setStore('viewState', {
                            scale: 1,
                            panX: vc.x - cx,
                            panY: vc.y - cy,
                        });
                    }
                }
            }, 100);

            // Initialize animations
            slideBuildManager.init(store.activeSlideIndex);
            slideBuildManager.playInitial();
            // Clips set to start automatically, on the slide the show starts from (slide changes
            // start them in setActiveSlide).
            autoplaySlideVideos(store.activeSlideIndex);
        } else {
            // Exiting presentation mode - stop all animations and restore state
            stopVideoPlayback();
            // Use reset() instead of restoreAll() to stop running animations first
            slideBuildManager.reset();
            resetOpenBoxElements();
            abortDsAlgorithm();
            setStore('activeDsOpsElementId', null);

            // Restore animated element properties to pre-presentation state
            for (const [id, snap] of animatedElementSnapshots) {
                updateElement(id, snap as any, false);
            }
            animatedElementSnapshots.clear();

            // Restore DS element text unless dsPersistChanges is enabled
            for (const [id, originalText] of dsTextSnapshots) {
                const el = store.elements.find(e => e.id === id);
                if (el && !el.dsPersistChanges) {
                    updateElement(id, { text: originalText } as any, false);
                }
            }
            dsTextSnapshots.clear();
        }
    });

    // The current slide's auto-advance starts with the show and stops with it.
    scheduleAutoAdvance();

    // Handle Fullscreen API
    if (newState) {
        document.documentElement.requestFullscreen?.().catch(e => {
            console.warn("Fullscreen failed:", e);
        });
    } else if (document.fullscreenElement) {
        document.exitFullscreen?.();
    }
};

export const setSelectedTechnicalType = (type: AppState['selectedTechnicalType']) => {
    setStore('selectedTechnicalType', type);
};

export const setSelectedDsType = (type: AppState['selectedDsType']) => {
    setStore('selectedDsType', type);
};

export const setActiveDsOpsElement = (id: string | null) => {
    setStore('activeDsOpsElementId', id);
};

export const setSelectedUmlType = (type: AppState['selectedUmlType']) => {
    setStore('selectedUmlType', type);
};

export const setSelectedBpmnType = (type: AppState['selectedBpmnType']) => {
    setStore('selectedBpmnType', type);
};

export const toggleCommandPalette = (visible?: boolean, filter?: string | null) => {
    setStore('commandPaletteFilter', filter ?? null);
    setStore('showCommandPalette', (v) => visible ?? !v);
};

// Initialize theme on load — apply the *resolved* theme so the `system` option
// follows the OS at first paint.
document.documentElement.setAttribute('data-theme', initialState.resolvedTheme);

// When the user's choice is `system`, re-resolve and re-apply whenever the OS
// theme flips.  Other choices (light/dark/focus) are unaffected.
if (typeof window !== 'undefined' && window.matchMedia) {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => { if (store.theme === 'system') setTheme('system'); };
    if (typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', handler);
    } else if (typeof (mql as any).addListener === 'function') {
        (mql as any).addListener(handler);
    }
}

import { calculateAlignment, calculateDistribution, calculateSpacingDistribution, alignBoxOf, type AlignmentType, type DistributionType, type DistributionEdge, type AlignBox } from "../utils/alignment";

/** Align to the key object. Turning it on turns Align to artboard off (they are one choice). */
export const toggleAlignToKey = (on?: boolean) => batch(() => {
    setStore('alignToKeyObject', v => on ?? !v);
    if (store.alignToKeyObject) setStore('alignToArtboard', false);
});

/** Align and distribute inside an artboard (Illustrator's "Align To: Artboard"). Turns Align to key off. */
export const toggleAlignToArtboard = (on?: boolean) => batch(() => {
    setStore('alignToArtboard', v => on ?? !v);
    if (store.alignToArtboard) setStore('alignToKeyObject', false);
});

/**
 * The artboard the selection aligns to: the active one; else the one holding the centre of the
 * selection; else the one it overlaps most. Null when there is no artboard to use.
 */
export const artboardForSelection = (): Artboard | null => {
    const boards = store.artboards;
    if (!boards.length) return null;
    const active = store.activeArtboardId ? boards.find(a => a.id === store.activeArtboardId) : undefined;
    if (active) return active;
    const ids = new Set(store.selection);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const el of store.elements) {
        if (!ids.has(el.id)) continue;
        const b = alignBoxOf(el);
        x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
    }
    if (!Number.isFinite(x0)) return null;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const holding = boards.find(a => cx >= a.x && cx <= a.x + a.width && cy >= a.y && cy <= a.y + a.height);
    if (holding) return holding;
    let best: Artboard | null = null, bestArea = 0;
    for (const a of boards) {
        const w = Math.min(x1, a.x + a.width) - Math.max(x0, a.x), h = Math.min(y1, a.y + a.height) - Math.max(y0, a.y);
        if (w > 0 && h > 0 && w * h > bestArea) { best = a; bestArea = w * h; }
    }
    return best;
};

/**
 * The frame to align against when Align to artboard is on: the given artboard id, else
 * `artboardForSelection()`. `undefined` = not aligning to an artboard; `null` = on, but no
 * artboard to use (the caller says so and does nothing).
 */
const artboardFrame = (artboardId?: string): AlignBox | null | undefined => {
    if (artboardId === undefined && !store.alignToArtboard) return undefined;
    const a = artboardId !== undefined ? store.artboards.find(b => b.id === artboardId) : artboardForSelection();
    return a ? { x: a.x, y: a.y, width: a.width, height: a.height } : null;
};
const noArtboard = () => showToast('No artboard to align to — add one, or turn Align to artboard off', 'info');

// ── Object-tree state (per-element visibility + display name) ────────────────

/**
 * Show/hide elements from the object tree. Hidden elements are skipped by
 * rendering, hit-testing, area-select, the minimap and every export — so a
 * hidden object can no longer be selected, which is why hiding one also drops
 * it from the selection. Group ids expand to their members.
 */
export const setElementsVisible = (ids: string[], visible: boolean) => {
    if (ids.length === 0) return;
    const targets = new Set(ids);
    // A group id passed in place of an element id hides the whole group.
    for (const el of store.elements) {
        if (el.groupIds?.some(g => targets.has(g))) targets.add(el.id);
    }
    pushToHistory();
    batch(() => {
        setStore('elements', (el: DrawingElement) => targets.has(el.id), { visible } as any);
        if (!visible) {
            // Keeping a hidden element selected leaves transform handles floating
            // around nothing, and the next drag moves what the user can't see.
            setStore('selection', s => s.filter(id => !targets.has(id)));
        }
    });
    bumpDirtyRevision();
};

/** Flip visibility for each id independently (the tree's eye button). */
export const toggleElementVisible = (id: string) => {
    const el = store.elements.find(e => e.id === id);
    if (!el) return;
    setElementsVisible([id], el.visible === false);
};

/** Un-hide everything — the way back when the tree isn't open. */
export const showAllElements = () => {
    const hidden = store.elements.filter(e => e.visible === false).map(e => e.id);
    if (hidden.length === 0) { showToast('Nothing is hidden', 'info'); return; }
    setElementsVisible(hidden, true);
    showToast(`${hidden.length} object${hidden.length === 1 ? '' : 's'} shown`, 'success');
};

/**
 * Set an element's DISPLAY name (what the object tree shows). Distinct from
 * `renameElement`, which changes the script-addressable `id`. An empty name
 * clears the override so the tree falls back to a derived label.
 */
export const setElementName = (id: string, name: string) => {
    const trimmed = name.trim();
    if (!store.elements.some(e => e.id === id)) return;
    pushToHistory();
    setStore('elements', (el: DrawingElement) => el.id === id,
        (trimmed ? { name: trimmed } : { name: undefined }) as any);
    bumpDirtyRevision();
};

/**
 * Name a group (the object tree's rename, matching `setElementName` for objects and
 * `renameLayer` for layers).
 *
 * A group has no element of its own to hang a name on — it is just an id shared by its
 * members' `groupIds` — so the name is written to EVERY current member's `groupNames`
 * under that id. Any member can then answer for the group (`groupNameOf`), and the name
 * survives save/load, undo, duplication and copy-paste without a document-level map to
 * keep in sync. An empty name clears the entry and the tree falls back to "Group (n)".
 */
export const setGroupName = (groupId: string, name: string) => {
    const trimmed = name.trim();
    const members = store.elements.filter(e => e.groupIds?.includes(groupId));
    if (members.length === 0) return;
    pushToHistory();
    setStore('elements', (el: DrawingElement) => !!el.groupIds?.includes(groupId), (el: DrawingElement) => {
        const next = { ...(el.groupNames ?? {}) };
        if (trimmed) next[groupId] = trimmed; else delete next[groupId];
        return { groupNames: Object.keys(next).length ? next : undefined } as any;
    });
    bumpDirtyRevision();
};

// ── Group isolation ("enter the group") ──────────────────────────────────────
//
// Clicking a grouped object selects the WHOLE group, which is right until you
// need to touch one thing inside it — you could not select, nudge or align a
// single child. Isolation is the standard answer: double-click to step into a
// group, work on its members individually, Esc (or a click outside) to leave.
// The path is a stack so nested groups can be entered one level at a time.

/**
 * Step into a group. Pass a group id, or an element id to enter the group that
 * element sits in (one level deeper than the current isolation).
 */
export const enterGroupIsolation = (idOrGroupId: string): boolean => {
    const path = store.isolatedGroupIds;
    // An element id resolves to the next group to enter; a group id is used as-is.
    const el = store.elements.find(e => e.id === idOrGroupId);
    const groupId = el ? nextIsolationGroup(el, path) : idOrGroupId;
    if (!groupId) return false;
    if (path[path.length - 1] === groupId) return true;   // already there
    if (!store.elements.some(e => e.groupIds?.includes(groupId))) return false;

    // Entering a group that isn't a child of the current one starts a fresh path.
    const isChild = el ? path.every(g => el.groupIds?.includes(g)) : false;
    setStore('isolatedGroupIds', isChild ? [...path, groupId] : [groupId]);
    return true;
};

/** Leave one level of isolation (Esc). Selects the group you stepped out into. */
export const exitGroupIsolation = () => {
    const path = store.isolatedGroupIds;
    if (path.length === 0) return;
    const left = path[path.length - 1];
    const next = path.slice(0, -1);
    batch(() => {
        setStore('isolatedGroupIds', next);
        // Re-select the group as a whole, so the object you were editing stays
        // in view as part of its parent rather than the selection vanishing.
        const members = store.elements.filter(e => e.groupIds?.includes(left)).map(e => e.id);
        if (members.length) setStore('selection', members);
    });
};

/** Leave isolation entirely (click outside, tool change, document load). */
export const exitGroupIsolationAll = () => {
    if (store.isolatedGroupIds.length === 0) return;
    setStore('isolatedGroupIds', []);
};

// ── Eyedropper (pick a style from any object onto the selection) ──────────────

/** Arm the eyedropper: the next canvas click on an object copies its style to
 *  the given targets (defaults to the current selection). */
export const startEyedropper = (targetIds?: string[]) => {
    const targets = targetIds ?? [...store.selection];
    if (targets.length === 0) { showToast('Eyedropper: select an object first', 'info'); return; }
    setStore('eyedropper', { active: true, targets, mode: 'style' });
    showToast('Eyedropper: click objects to copy their style · Esc when done', 'info');
};

export const setEyedropperHover = (h: AppState['eyedropperHover']) => setStore('eyedropperHover', h);

/**
 * The colour picker's own eyedropper. Held outside the reactive store on purpose — a Solid store
 * is for serialisable state, not live callbacks.
 */
let _colorPickCb: ((hex: string) => void) | null = null;

/**
 * Arm a COLOUR pick: the next canvas click reports the exact colour under the pointer to `cb`.
 *
 * Deliberately not the browser's `EyeDropper` API. That samples the composited screen, and on a
 * wide-gamut (Display-P3) monitor the framebuffer holds the colour in P3 primaries while the API
 * still labels the result `sRGBHex` — so picking a pure red #FF0000 shape handed back #EA3323,
 * the same colour re-encoded, and every pick came out slightly duller (bug #296). Reading the
 * colour from the document instead is exact by construction, and works in every browser rather
 * than only Chromium.
 */
export const startColorEyedropper = (cb: (hex: string) => void) => {
    _colorPickCb = cb;
    setStore('eyedropper', { active: true, targets: [], mode: 'color' });
    showToast('Eyedropper: click to pick a colour (Alt = outline) · Esc when done', 'info');
};

/**
 * Report a picked colour back to whoever armed `startColorEyedropper`.
 *
 * `keepArmed` = a canvas click: the eyedropper stays on so you can try colour after colour while
 * matching a reference (Anshika, Sep 2026 — one-shot meant re-arming it for every sample). Esc,
 * Enter or a right-click ends it. Scripted picks leave it false: a script picking once doesn't
 * expect a mode to linger.
 */
export const resolveColorEyedropper = (hex: string | null, keepArmed = false) => {
    const cb = _colorPickCb;
    if (!keepArmed) cancelEyedropper();
    if (cb && hex) { cb(hex); showToast(`Picked ${hex.toUpperCase()}`, 'success'); }
};

/**
 * The exact authored colour of an element: its fill, or its stroke when `wantStroke` (Alt) or when
 * there is no fill to speak of.
 *
 * `renderedHex` is the colour actually on screen at the click point, when the caller has it.
 * It only matters for gradients, and there it matters a lot: a gradient is a *different colour
 * at every point*, so reporting one authored stop for the whole shape means clicking the blue
 * end of a red→blue gradient hands back red. Between two shades of one hue that reads as "the
 * picker grabbed a slightly different/duller shade" — bug #302, and the reason this parameter
 * exists. The first stop stays as the fallback for callers with no pixel to offer (the
 * scripting API) and for a gradient that rendered to nothing.
 */
export const elementPickColor = (el: DrawingElement, wantStroke: boolean, renderedHex?: string | null): string | null => {
    const solid = (c?: string) => c && c !== 'transparent' && c !== 'none' ? c : null;
    const firstStop = (stops?: { offset: number; color: string }[]) =>
        stops?.length ? solid([...stops].sort((a, b) => a.offset - b.offset)[0].color) : null;

    if (wantStroke) {
        // A gradient stroke is as position-dependent as a gradient fill.
        if (el.strokeGradient?.stops?.length) return renderedHex ?? firstStop(el.strokeGradient.stops);
        return solid(el.strokeColor);
    }

    // Raster and texture fills have no single authored colour — return null so the caller
    // samples the rendered pixel instead. Without this an image fell through to its (default
    // black) strokeColor, so picking any photo handed back #000000.
    if (el.type === 'image' || el.type === 'video') return null;
    if (el.fillStyle && ['image', 'pattern', 'mesh'].includes(el.fillStyle)) return null;

    const grad = el.gradientStops?.length ? el.gradientStops : el.strokeGradient?.stops;
    if (el.fillStyle && ['linear', 'radial', 'conic'].includes(el.fillStyle) && grad?.length) {
        return renderedHex ?? firstStop(grad);
    }
    // An unfilled outline shape has no fill to pick, so its stroke is the sensible answer.
    return solid(el.backgroundColor) ?? solid(el.strokeColor);
};

export const cancelEyedropper = () => {
    _colorPickCb = null;
    setStore('eyedropper', { active: false, targets: [], mode: 'style' });
    setStore('eyedropperHover', null);
};

// ── Graphic styles (named reusable appearances) ──────────────────────────────

export const toggleGraphicStylesPanel = (visible?: boolean) => {
    const next = visible ?? !isPanelOpen('graphicStyles');
    if (next) repairLibraryIds();
    setPanelOpen('graphicStyles', next);
};

/** Save the (first) selected element's appearance as a named graphic style. */
export const createGraphicStyle = (ids?: string[], name?: string): string | null => {
    const sel = ids ?? store.selection;
    const el = store.elements.find(e => e.id === sel[0]);
    if (!el) { showToast('Graphic style: select an object', 'info'); return null; }
    const id = generateId('gstyle' as any);
    const gs: GraphicStyle = { id, name: name || `Style ${store.graphicStyles.length + 1}`, style: getStyleSnapshot(el) };
    pushToHistory();
    setStore('graphicStyles', list => [...list, gs]);
    bumpDirtyRevision();
    showToast(`Saved ${gs.name}`, 'success');
    return id;
};

/** Apply a saved graphic style's appearance to the given elements (default: selection). */
export const applyGraphicStyle = (styleId: string, ids?: string[]) => {
    const gs = store.graphicStyles.find(g => g.id === styleId);
    const targets = ids ?? store.selection;
    if (!gs || targets.length === 0) return;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => targets.includes(e.id), () => ({ ...gs.style }));
    bumpDirtyRevision();
    showToast(`Applied ${gs.name}`, 'success');
};

/** Redefine a graphic style from the (first) selected element. */
export const updateGraphicStyle = (styleId: string, fromId?: string) => {
    const el = store.elements.find(e => e.id === (fromId ?? store.selection[0]));
    if (!el) return;
    pushToHistory();
    setStore('graphicStyles', g => g.id === styleId, () => ({ style: getStyleSnapshot(el) }));
    bumpDirtyRevision();
    showToast('Graphic style updated', 'success');
};

export const renameGraphicStyle = (styleId: string, name: string) => {
    const n = name.trim();
    if (!n) return;
    setStore('graphicStyles', g => g.id === styleId, () => ({ name: n }));
    bumpDirtyRevision();
};

export const deleteGraphicStyle = (styleId: string) => {
    pushToHistory();
    setStore('graphicStyles', list => list.filter(g => g.id !== styleId));
    bumpDirtyRevision();
};

// ── Global swatches (document-level named colours with live links) ───────────

/** Repair duplicate ids in the swatch / graphic-style libraries (documents made
 *  before generateId scanned these collections shared ids, which broke per-item
 *  edits). Reassigns fresh unique ids to any later duplicates. */
export const repairLibraryIds = () => {
    const fix = (key: 'swatches' | 'graphicStyles', prefix: string) => {
        const list = store[key] as { id: string }[];
        const seen = new Set<string>(); const batch = new Set<string>(); let changed = false;
        const next = list.map(item => {
            if (!seen.has(item.id)) { seen.add(item.id); batch.add(item.id); return item; }
            const nid = generateId(prefix as any, batch); batch.add(nid); changed = true;
            return { ...item, id: nid };
        });
        if (changed) setStore(key as any, next as any);
    };
    fix('swatches', 'swatch');
    fix('graphicStyles', 'gstyle');
};

export const toggleSwatchesPanel = (visible?: boolean) => {
    const next = visible ?? !isPanelOpen('swatches');
    if (next) repairLibraryIds();
    setPanelOpen('swatches', next);
};

export const toggleBrandKitPanel = (visible?: boolean) => {
    setPanelOpen('brandKit', visible);
};

export const toggleElementsPanel = (visible?: boolean) => {
    setPanelOpen('elements', visible);
};

export const toggleStickFigurePanel = (visible?: boolean) => {
    setPanelOpen('stickFigure', visible);
};

/** Comic Studio — script → comic panel/strip. */
export const toggleComicPanel = (visible?: boolean) => {
    setPanelOpen('comic', visible);
};

export const toggleSceneTimeline = (visible?: boolean) => {
    const next = visible ?? !store.showSceneTimeline;
    setStore('showSceneTimeline', next);
    // Mirrors toggleKeyframePanel: the two share one playhead, so only one is open.
    if (next) setStore('showKeyframePanel', false);
    if (!next) setStore('storyPlaying', false);
};

/**
 * Add a persistent dimension annotation to an element (measures its width or height).
 * Auto-updates as the element moves/resizes. Returns the new dimension id.
 */
export const addDimension = (targetId: string, measure: DimensionMeasure = 'width', offset?: number): string | null => {
    const el = store.elements.find(e => e.id === targetId);
    if (!el || measure === 'points') return null; // two-point ones have no single shape: addPointDimension
    offset ??= measure === 'length' ? 16 : 24;
    const id = generateId('dimension' as any);
    pushToHistory();
    setStore('dimensionAnnotations', list => [...list, { id, targetId, measure, offset }]);
    bumpDirtyRevision();
    return id;
};

/**
 * Add a dimension between two points. An end with `el` stays attached to that shape (see
 * `attachEnd`); a plain point stays where it is. Returns the new dimension's id, or null when the
 * two ends are the same point.
 */
export const addPointDimension = (a: DimensionEnd, b: DimensionEnd, direction: DimensionDirection = 'aligned', offset = 24): string | null => {
    if (![a.x, a.y, b.x, b.y, offset].every(Number.isFinite) || Math.hypot(a.x - b.x, a.y - b.y) < 1e-6) return null;
    const id = generateId('dimension' as any);
    pushToHistory();
    setStore('dimensionAnnotations', list => [...list, { id, targetId: '', measure: 'points' as const, a: { ...a }, b: { ...b }, direction, offset }]);
    bumpDirtyRevision();
    return id;
};

/** Move a dimension's line or change how it measures. The caller makes the undo step. */
export const updateDimension = (id: string, patch: Partial<Pick<DimensionAnnotation, 'offset' | 'direction'>>) => {
    // A new object, never an edit in place: undo keeps the old one.
    setStore('dimensionAnnotations', list => list.map(d => (d.id === id ? { ...d, ...patch } : d)));
    bumpDirtyRevision();
};

/** The drawing's scale: 50 for 1:50. Saved with the document. A scale means nothing in pixels,
 *  so setting one there switches the unit to millimetres. */
export const setDrawingScale = (scale: number) => {
    const next = normalizeDrawingScale(scale);
    if (next === normalizeDrawingScale(store.globalSettings.drawingScale)) return;
    setStore('globalSettings', 'drawingScale', next === 1 ? undefined : next);
    if (next !== 1 && (store.globalSettings.measurementUnit ?? 'px') === 'px') setMeasurementUnit('mm');
    bumpDirtyRevision();
};

/**
 * Give one page a scale of its own (10 for 1:10), or with null let it follow the drawing's again.
 * One undo step. Like the drawing's scale it changes what sizes read, never the artwork, and in
 * pixels it switches the unit to millimetres.
 */
export const setPageScale = (index: number, scale: number | null) => {
    if (!isMultiPageDocType(store.docType) || !store.slides[index]) return;
    const next = scale === null ? undefined : normalizeDrawingScale(scale);
    if (store.slides[index].drawingScale === next) return;
    pushToHistory();
    setStore('slides', index, 'drawingScale', next);
    if (next !== undefined && next !== 1 && measureUnit() === 'px') setMeasurementUnit('mm');
    bumpDirtyRevision();
};

/** The unit sizes are shown and typed in. Also this browser's default for new drawings. */
export const setMeasurementUnit = (unit: MeasurementUnit) => {
    if (!isMeasurementUnit(unit)) return;
    updateGlobalSettings({ measurementUnit: unit });
    try { localStorage.setItem('measurementUnit', unit); } catch { /* ignore */ }
};

/** Remove a dimension annotation by id. */
export const removeDimension = (id: string) => {
    if (!store.dimensionAnnotations.some(d => d.id === id)) return;
    pushToHistory();
    setStore('dimensionAnnotations', list => list.filter(d => d.id !== id));
    bumpDirtyRevision();
};

/** Remove all dimensions attached to a given target element. */
export const removeDimensionsForTarget = (targetId: string) => {
    const on = (d: DimensionAnnotation) => dimensionShapeIds(d).includes(targetId);
    if (!store.dimensionAnnotations.some(on)) return;
    pushToHistory();
    setStore('dimensionAnnotations', list => list.filter(d => !on(d)));
    bumpDirtyRevision();
};

/**
 * Show/hide the Keyframes dope-sheet (After-Effects–class property timeline).
 * Shares the storyTime/storyDuration/storyPlaying/storyLoop clock with the Scene
 * Timeline; the two are mutually exclusive so only one play-controller drives the
 * playhead at a time (both are bottom transport bars).
 */
export const toggleKeyframePanel = (visible?: boolean) => {
    const next = visible ?? !store.showKeyframePanel;
    setStore('showKeyframePanel', next);
    if (next) setStore('showSceneTimeline', false);
    if (!next) setStore('storyPlaying', false);
};

/** Create a swatch (from a colour, or the first selected element's fill). */
export const createSwatch = (color?: string, name?: string, group?: string): string | null => {
    let c = color;
    if (!c) {
        const el = store.elements.find(e => e.id === store.selection[0]);
        c = el && el.backgroundColor && el.backgroundColor !== 'transparent' ? el.backgroundColor : '#3b82f6';
    }
    const id = generateId('swatch' as any);
    const sw: Swatch = { id, name: name || c!, color: c!, group };
    pushToHistory();
    setStore('swatches', list => [...list, sw]);
    bumpDirtyRevision();
    showToast('Swatch added', 'success');
    return id;
};

/**
 * Create-or-update a swatch by name, without a toast and without touching the
 * active drawing colour.
 *
 * `createSwatch` is the interactive path: it announces itself and makes the new
 * colour current, which is right when a person clicks "+" and wrong when an
 * importer declares a palette of eight roles up front. Returns the swatch id
 * either way, so callers can link elements to it.
 */
export const ensureSwatch = (name: string, color: string, darkColor?: string, group?: string): string => {
    const existing = store.swatches.find(s => s.name === name);
    if (existing) {
        if (existing.color !== color || existing.darkColor !== darkColor) {
            setStore('swatches', s => s.id === existing.id, () => ({ color, darkColor }));
            // Keep linked elements in step, same contract as updateSwatchColor.
            setStore('elements', (e: DrawingElement) => e.fillSwatchId === existing.id, () => ({ backgroundColor: color }));
            setStore('elements', (e: DrawingElement) => e.strokeSwatchId === existing.id, () => ({ strokeColor: color }));
            bumpDirtyRevision();
        }
        return existing.id;
    }
    const id = generateId('swatch' as any);
    setStore('swatches', list => [...list, { id, name, color, darkColor, group } as Swatch]);
    bumpDirtyRevision();
    return id;
};

/** Apply a swatch to the given elements' fill or stroke (linking them to it),
 *  and set it as the active brush/default colour for new shapes. */
export const applySwatch = (swatchId: string, target: 'fill' | 'stroke' = 'fill', ids?: string[]) => {
    const sw = store.swatches.find(s => s.id === swatchId);
    if (!sw) return;
    const targets = ids ?? store.selection;
    if (targets.length > 0) {
        pushToHistory();
        setStore('elements', (e: DrawingElement) => targets.includes(e.id), () => (
            target === 'fill'
                ? { backgroundColor: sw.color, fillSwatchId: sw.id }
                : { strokeColor: sw.color, strokeSwatchId: sw.id }
        ));
    }
    // Make the swatch the active drawing colour. A fill swatch also updates the
    // stroke/"brush" default (the toolbar's colour indicator) so picking a colour
    // changes what the pen/brush draws too; a stroke swatch sets the stroke only.
    updateDefaultStyles(target === 'fill'
        ? { backgroundColor: sw.color, fillStyle: 'solid', strokeColor: sw.color }
        : { strokeColor: sw.color });
    bumpDirtyRevision();
};

/** Change a swatch's colour — every linked object's fill/stroke updates with it. */
export const updateSwatchColor = (swatchId: string, color: string) => {
    if (!store.swatches.some(s => s.id === swatchId)) return;
    pushToHistory();
    setStore('swatches', s => s.id === swatchId, () => ({ color }));
    setStore('elements', (e: DrawingElement) => e.fillSwatchId === swatchId, () => ({ backgroundColor: color }));
    setStore('elements', (e: DrawingElement) => e.strokeSwatchId === swatchId, () => ({ strokeColor: color }));
    bumpDirtyRevision();
};

/**
 * Give a swatch exact print inks (C M Y K, 0–100), or clear them with null.
 *
 * The inks become the swatch's source of truth for a CMYK PDF, and its on-screen colour is
 * re-derived from them through the press profile, so the screen shows what will print — every
 * object linked to the swatch follows. That second step needs the colour engine (lazy-loaded);
 * if it can't load, the inks are still recorded and the screen colour is left as it was.
 * One undo step covers both.
 */
export const setSwatchCmyk = async (swatchId: string, cmyk: [number, number, number, number] | null, profile?: 'fogra39' | 'gracol'): Promise<void> => {
    if (!store.swatches.some(s => s.id === swatchId)) return;
    if (cmyk && (cmyk.length !== 4 || cmyk.some(v => typeof v !== 'number' || !Number.isFinite(v)))) {
        throw new Error('setSwatchCmyk: expected [c, m, y, k], each 0–100');
    }
    const inks = cmyk ? cmyk.map(v => Math.round(Math.min(100, Math.max(0, v)) * 10) / 10) as [number, number, number, number] : undefined;
    pushToHistory();
    // A spot ink can't exist without its CMYK alternate, so clearing the inks clears it too.
    setStore('swatches', s => s.id === swatchId, () => (inks ? { cmyk: inks } : { cmyk: undefined, spot: undefined }));
    bumpDirtyRevision();
    if (!inks) return;
    try {
        const { loadColorEngine, rgbToHex } = await import('../utils/color-management');
        const color = rgbToHex((await loadColorEngine(profile)).cmykToRgb(inks));
        // The swatch may have been edited or deleted while the engine loaded.
        const sw = store.swatches.find(s => s.id === swatchId);
        if (!sw || JSON.stringify(sw.cmyk) !== JSON.stringify(inks)) return;
        setStore('swatches', s => s.id === swatchId, () => ({ color }));
        setStore('elements', (e: DrawingElement) => e.fillSwatchId === swatchId, () => ({ backgroundColor: color }));
        setStore('elements', (e: DrawingElement) => e.strokeSwatchId === swatchId, () => ({ strokeColor: color }));
        bumpDirtyRevision();
    } catch (err) {
        console.warn('[swatch] CMYK preview unavailable — inks kept, screen colour unchanged', err);
    }
};

/**
 * Make a swatch a named spot ink (e.g. "PANTONE 186 C"), or a process colour again with null.
 *
 * A spot ink needs a CMYK alternate — what a four-colour device prints instead — so a swatch
 * without `cmyk` gets one from its screen colour through the press profile first. The name is
 * what the PDF Separation is called, so the printer sees exactly that plate name.
 */
export const setSwatchSpot = async (swatchId: string, name: string | null, profile?: 'fogra39' | 'gracol'): Promise<void> => {
    const sw = store.swatches.find(s => s.id === swatchId);
    if (!sw) return;
    const n = name?.trim() ?? '';
    if (name !== null && !n) throw new Error('setSwatchSpot: a spot ink needs a name');
    if (n && !sw.cmyk) {
        const { loadColorEngine, parseRgb } = await import('../utils/color-management');
        const rgb = parseRgb(sw.color);
        if (!rgb) throw new Error(`setSwatchSpot: can't read the swatch colour ${sw.color}`);
        const cmyk = (await loadColorEngine(profile)).rgbToCmyk(rgb);
        pushToHistory();
        setStore('swatches', s => s.id === swatchId, () => ({ cmyk, spot: { name: n } }));
    } else {
        pushToHistory();
        setStore('swatches', s => s.id === swatchId, () => ({ spot: n ? { name: n } : undefined }));
    }
    bumpDirtyRevision();
};

export const renameSwatch = (swatchId: string, name: string) => {
    const n = name.trim(); if (!n) return;
    setStore('swatches', s => s.id === swatchId, () => ({ name: n }));
    bumpDirtyRevision();
};

/** Delete a swatch and drop the link from any objects that referenced it. */
export const deleteSwatch = (swatchId: string) => {
    pushToHistory();
    setStore('swatches', list => list.filter(s => s.id !== swatchId));
    setStore('elements', (e: DrawingElement) => e.fillSwatchId === swatchId, () => ({ fillSwatchId: undefined }));
    setStore('elements', (e: DrawingElement) => e.strokeSwatchId === swatchId, () => ({ strokeSwatchId: undefined }));
    bumpDirtyRevision();
};

/** Assign swatches to a named group (Illustrator swatch groups). Pass null to ungroup. */
export const setSwatchGroup = (swatchIds: string[], group: string | null) => {
    if (swatchIds.length === 0) return;
    pushToHistory();
    setStore('swatches', (s: Swatch) => swatchIds.includes(s.id), () => ({ group: group ?? undefined }));
    bumpDirtyRevision();
    showToast(group ? `Grouped into “${group}”` : 'Ungrouped swatches', 'success');
};

/** Rename a swatch group; merging into an existing group of that name is allowed. */
export const renameSwatchGroup = (from: string, to: string) => {
    const name = to.trim();
    if (!name || name === from || !store.swatches.some(s => s.group === from)) return;
    pushToHistory();
    setStore('swatches', (s: Swatch) => s.group === from, () => ({ group: name }));
    bumpDirtyRevision();
};

/**
 * Delete a swatch group. By default its swatches go with it (a colour combination is removed
 * as a unit), and objects linked to them keep their colours but lose the link, as for
 * `deleteSwatch`. Pass `keepSwatches` to ungroup them instead.
 */
export const deleteSwatchGroup = (group: string, keepSwatches = false) => {
    const ids = store.swatches.filter(s => s.group === group).map(s => s.id);
    if (ids.length === 0) return;
    pushToHistory();
    if (keepSwatches) {
        setStore('swatches', (s: Swatch) => ids.includes(s.id), () => ({ group: undefined }));
    } else {
        setStore('swatches', list => list.filter(s => !ids.includes(s.id)));
        setStore('elements', (e: DrawingElement) => !!e.fillSwatchId && ids.includes(e.fillSwatchId), () => ({ fillSwatchId: undefined }));
        setStore('elements', (e: DrawingElement) => !!e.strokeSwatchId && ids.includes(e.strokeSwatchId), () => ({ strokeSwatchId: undefined }));
    }
    bumpDirtyRevision();
};

/** Swatches keyed by group name (ungrouped under ''). */
export const listSwatchGroups = (): Record<string, Swatch[]> => {
    const out: Record<string, Swatch[]> = {};
    for (const s of store.swatches) (out[s.group ?? ''] ??= []).push({ ...s });
    return out;
};

/**
 * Create one swatch per distinct colour in the current selection, all assigned to
 * `group` (the "add selected colours to a swatch group" workflow). Returns new ids.
 */
export const createSwatchGroupFromSelection = (group: string, ids?: string[]): string[] => {
    const colors = getSelectionColors(ids ?? store.selection).map(c => c.color);
    if (colors.length === 0) { showToast('No colours in selection', 'info'); return []; }
    const existing = new Set(store.swatches.map(s => s.color));
    const fresh = colors.filter(c => !existing.has(c));
    if (fresh.length === 0) { showToast('All colours already in swatches', 'info'); return []; }
    pushToHistory();
    const made: Swatch[] = fresh.map(c => ({ id: generateId('swatch' as any), name: c, color: c, group }));
    setStore('swatches', list => [...list, ...made]);
    bumpDirtyRevision();
    showToast(`Added ${made.length} colour${made.length === 1 ? '' : 's'} to “${group}”`, 'success');
    return made.map(s => s.id);
};

// ── Blend (interpolated steps between two objects) ───────────────────────────

/** Create `steps` intermediate copies between two objects, interpolating
 *  position, size, rotation, opacity, stroke width and colours. Uses the first
 *  object's shape (a graduated blend, not shape-morphing). */
export const blendShapes = (ids?: string[], steps = 4) => {
    const sel = ids ?? store.selection;
    const a = store.elements.find(e => e.id === sel[0]);
    const b = store.elements.find(e => e.id === sel[1]);
    if (!a || !b || a.id === b.id) { showToast('Blend: select two objects', 'info'); return; }
    const n = Math.max(1, Math.min(50, Math.round(steps)));
    const lerp = (x: number, y: number, t: number) => x + (y - x) * t;
    const lerpColor = (c1?: string, c2?: string, t = 0): string | undefined => {
        if (!c1 || c1 === 'transparent') return c2;
        if (!c2 || c2 === 'transparent') return c1;
        const A = parseHex(c1), B = parseHex(c2);
        return rgbToHex(lerp(A.r, B.r, t), lerp(A.g, B.g, t), lerp(A.b, B.b, t));
    };
    pushToHistory();
    const batch = new Set<string>();
    const additions: DrawingElement[] = [];
    for (let k = 1; k <= n; k++) {
        const t = k / (n + 1);
        const id = generateId(a.type as any, batch); batch.add(id);
        const clone = {
            ...a, id,
            x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t),
            width: lerp(a.width, b.width, t), height: lerp(a.height, b.height, t),
            angle: lerp(a.angle || 0, b.angle || 0, t),
            opacity: lerp(a.opacity ?? 100, b.opacity ?? 100, t),
            strokeWidth: lerp(a.strokeWidth ?? 1, b.strokeWidth ?? 1, t),
            backgroundColor: lerpColor(a.backgroundColor, b.backgroundColor, t) ?? a.backgroundColor,
            strokeColor: lerpColor(a.strokeColor, b.strokeColor, t) ?? a.strokeColor,
            groupIds: undefined, fillSwatchId: undefined, strokeSwatchId: undefined,
        } as DrawingElement;
        additions.push(clone);
    }
    // Insert the intermediates just after the first object in z-order.
    setStore('elements', (list: DrawingElement[]) => {
        const idx = list.findIndex(e => e.id === a.id);
        const copy = [...list];
        copy.splice(idx + 1, 0, ...additions);
        return copy;
    });
    setStore('selection', [a.id, ...additions.map(x => x.id), b.id]);
    bumpDirtyRevision();
    showToast(`Blended — ${n} steps`, 'success');
};

/** Element types usable as a blend spine (an open path/line to distribute the blend along). */
const SPINE_TYPES = ['line', 'arrow', 'bezier', 'polyline', 'elbow', 'path', 'fineliner', 'ink'];

/**
 * Blend along a spine (Illustrator's Object ▸ Blend, then Replace Spine): distribute `steps`
 * interpolated copies of two shapes ALONG a selected path, each interpolating size/colour
 * between the two endpoints and (by default) oriented to the path tangent. Reuses the
 * arc-length path sampler (`elementPathSample`/`sampleAt`). Selection = two shapes + one
 * path/line spine (auto-detected). Destructive (creates real copies).
 */
export const blendAlongPath = (ids?: string[], steps = 8, orient = true): string[] => {
    const sel = ids ?? store.selection;
    const els = store.elements.filter(e => sel.includes(e.id));
    const spine = els.find(e => SPINE_TYPES.includes(e.type));
    if (!spine) { showToast('Blend along spine: include a path/line as the spine', 'info'); return []; }
    const shapes = els.filter(e => e.id !== spine.id);
    if (shapes.length < 2) { showToast('Blend along spine: select two shapes + a path', 'info'); return []; }
    const a = shapes[0], b = shapes[shapes.length - 1];
    const sample = elementPathSample(spine);
    if (!sample) { showToast('Blend along spine: path too short', 'info'); return []; }

    const n = Math.max(1, Math.min(60, Math.round(steps)));
    const lerp = (x: number, y: number, t: number) => x + (y - x) * t;
    const lerpColor = (c1?: string, c2?: string, t = 0): string | undefined => {
        if (!c1 || c1 === 'transparent') return c2;
        if (!c2 || c2 === 'transparent') return c1;
        const A = parseHex(c1), B = parseHex(c2);
        return rgbToHex(lerp(A.r, B.r, t), lerp(A.g, B.g, t), lerp(A.b, B.b, t));
    };
    const tangentDeg = (pp: { tx: number; ty: number }) => Math.atan2(pp.ty, pp.tx) * 180 / Math.PI;

    pushToHistory();
    const batch = new Set<string>();
    const additions: DrawingElement[] = [];
    // Endpoints: move A → path start, B → path end (keep their own size).
    const pa = sampleAt(sample, 0), pb = sampleAt(sample, 1);
    const aEnd = { x: pa.x - a.width / 2, y: pa.y - a.height / 2, angle: orient ? tangentDeg(pa) : (a.angle || 0) };
    const bEnd = { x: pb.x - b.width / 2, y: pb.y - b.height / 2, angle: orient ? tangentDeg(pb) : (b.angle || 0) };
    // Intermediates k=1..n interpolate A→B, positioned along the spine.
    for (let k = 1; k <= n; k++) {
        const t = k / (n + 1);
        const pp = sampleAt(sample, t);
        const w = lerp(a.width, b.width, t), h = lerp(a.height, b.height, t);
        const id = generateId(a.type as any, batch); batch.add(id);
        additions.push({
            ...a, id,
            x: pp.x - w / 2, y: pp.y - h / 2, width: w, height: h,
            angle: orient ? tangentDeg(pp) : lerp(a.angle || 0, b.angle || 0, t),
            opacity: lerp(a.opacity ?? 100, b.opacity ?? 100, t),
            strokeWidth: lerp(a.strokeWidth ?? 1, b.strokeWidth ?? 1, t),
            backgroundColor: lerpColor(a.backgroundColor, b.backgroundColor, t) ?? a.backgroundColor,
            strokeColor: lerpColor(a.strokeColor, b.strokeColor, t) ?? a.strokeColor,
            groupIds: undefined, fillSwatchId: undefined, strokeSwatchId: undefined,
        } as DrawingElement);
    }
    setStore('elements', (list: DrawingElement[]) => {
        const copy = list.map(e =>
            e.id === a.id ? { ...e, ...aEnd } as DrawingElement :
            e.id === b.id ? { ...e, ...bEnd } as DrawingElement : e);
        const idx = copy.findIndex(e => e.id === a.id);
        copy.splice(idx + 1, 0, ...additions);
        return copy;
    });
    setStore('selection', [a.id, ...additions.map(x => x.id), b.id]);
    bumpDirtyRevision();
    showToast(`Blended along spine — ${n} steps`, 'success');
    return additions.map(x => x.id);
};

/** Arc-length-even resample of a closed ring to exactly `n` points. */
const resampleRing = (ring: [number, number][], n: number): [number, number][] => {
    if (ring.length < 2) return ring.slice();
    const cum = [0]; let len = 0;
    for (let i = 1; i <= ring.length; i++) {
        const a = ring[i - 1], b = ring[i % ring.length];
        len += Math.hypot(b[0] - a[0], b[1] - a[1]); cum.push(len);
    }
    if (len < 1e-6) return ring.slice();
    const out: [number, number][] = [];
    for (let k = 0; k < n; k++) {
        const target = (k / n) * len;
        let i = 1; while (i < cum.length - 1 && cum[i] < target) i++;
        const segLen = (cum[i] - cum[i - 1]) || 1, u = (target - cum[i - 1]) / segLen;
        const a = ring[(i - 1) % ring.length], b = ring[i % ring.length];
        out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
    }
    return out;
};

/** Rotate/flip ring `rb` to best-match `ra` point-for-point (minimises twist in a morph). */
const alignRing = (ra: [number, number][], rb: [number, number][]): [number, number][] => {
    const n = ra.length;
    const cost = (arr: [number, number][], off: number) => {
        let s = 0;
        for (let i = 0; i < n; i++) { const p = arr[(i + off) % n]; s += Math.hypot(p[0] - ra[i][0], p[1] - ra[i][1]); }
        return s;
    };
    const rbRev = [...rb].reverse();
    let best = { arr: rb, off: 0, c: Infinity };
    for (const arr of [rb, rbRev]) {
        for (let off = 0; off < n; off++) { const c = cost(arr, off); if (c < best.c) best = { arr, off, c }; }
    }
    return Array.from({ length: n }, (_, i) => best.arr[(i + best.off) % n]);
};

/**
 * Smooth (shape-morph) blend — Illustrator's real blend: interpolate the two shapes' OUTLINES
 * point-for-point, so a circle actually morphs into a star (not just recolours/resizes). Both
 * outlines are sampled to the same point count and aligned to minimise twist; each step is a new
 * `path` element. Selection = two shapes.
 */
export const blendShapesMorph = (ids?: string[], steps = 8): string[] => {
    const sel = ids ?? store.selection;
    const a = store.elements.find(e => e.id === sel[0]);
    const b = store.elements.find(e => e.id === sel[1]);
    if (!a || !b || a.id === b.id) { showToast('Blend: select two objects', 'info'); return []; }
    const ringA0 = elementToMultiPolygon(a)[0]?.[0];
    const ringB0 = elementToMultiPolygon(b)[0]?.[0];
    if (!ringA0 || !ringB0 || ringA0.length < 3 || ringB0.length < 3) { showToast('Blend: cannot outline these shapes', 'info'); return []; }
    const N = 120;
    const rA = resampleRing(ringA0, N);
    const rB = alignRing(rA, resampleRing(ringB0, N));

    const n = Math.max(1, Math.min(50, Math.round(steps)));
    const lerp = (x: number, y: number, t: number) => x + (y - x) * t;
    const lerpColor = (c1?: string, c2?: string, t = 0): string | undefined => {
        if (!c1 || c1 === 'transparent') return c2;
        if (!c2 || c2 === 'transparent') return c1;
        const A = parseHex(c1), B = parseHex(c2);
        return rgbToHex(lerp(A.r, B.r, t), lerp(A.g, B.g, t), lerp(A.b, B.b, t));
    };

    pushToHistory();
    const batch = new Set<string>();
    const additions: DrawingElement[] = [];
    for (let k = 1; k <= n; k++) {
        const t = k / (n + 1);
        const pts: [number, number][] = rA.map((p, i) => [lerp(p[0], rB[i][0], t), lerp(p[1], rB[i][1], t)]);
        const el = buildPathFromPoly([pts], {
            backgroundColor: lerpColor(a.backgroundColor, b.backgroundColor, t) ?? a.backgroundColor,
            fillStyle: (a.fillStyle === 'solid' || b.fillStyle === 'solid') ? 'solid' : a.fillStyle,
            strokeColor: lerpColor(a.strokeColor, b.strokeColor, t) ?? a.strokeColor,
            strokeWidth: lerp(a.strokeWidth ?? 1, b.strokeWidth ?? 1, t),
            opacity: lerp(a.opacity ?? 100, b.opacity ?? 100, t),
            renderStyle: a.renderStyle,
        }, undefined, batch);
        if (el) additions.push(el);
    }
    if (!additions.length) { showToast('Blend: could not build morph', 'info'); return []; }
    setStore('elements', (list: DrawingElement[]) => {
        const idx = list.findIndex(e => e.id === a.id);
        const copy = [...list];
        copy.splice(idx + 1, 0, ...additions);
        return copy;
    });
    setStore('selection', [a.id, ...additions.map(x => x.id), b.id]);
    bumpDirtyRevision();
    showToast(`Morph blend — ${n} steps`, 'success');
    return additions.map(x => x.id);
};

// ── Recolor artwork ──────────────────────────────────────────────────────────

export const toggleRecolorPanel = (visible?: boolean) => setPanelOpen('recolor', visible);
export const toggleVectorToolsPanel = (visible?: boolean) => {
    // Teaching mode hides the button; this stops the command palette and the API opening it anyway.
    if (store.globalSettings.teachingMode && visible !== false) return;
    // Panel state (open/where) now lives in the persisted dock layout, not the old localStorage flag.
    setPanelOpen('vectorTools', visible);
};

export const toggleMeasure = (active?: boolean) => {
    setStore('measureActive', v => active ?? !v);
    if (store.measureActive) setStore('dimensionToolActive', false); // two overlays, one pointer
};

export const toggleDimensionTool = (active?: boolean) => {
    if (store.globalSettings.teachingMode && active !== false) return; // hidden there, like Measure
    setStore('dimensionToolActive', v => active ?? !v);
    if (store.dimensionToolActive) setStore('measureActive', false);
};

export const toggleShapeBuilder = (active?: boolean) => {
    // Same reasoning as setSelectedTool: Shift+M is bound app-wide, so hiding the button
    // is not enough to keep the overlay out of a Teaching-mode session.
    if (store.globalSettings.teachingMode && active !== false) {
        showToast('Shape Builder is off in Teaching mode — turn the mode off in View to use it', 'info');
        return;
    }
    setStore('shapeBuilderActive', v => active ?? !v);
    // The overlay only engages with ≥2 shapes selected, so switching the tool on with a
    // smaller selection used to drop you into a mode that did nothing and said nothing.
    // Easy to shrug off when the tool was buried in the Vector Tools list; not once it
    // has a button in the main toolbar and a one-key shortcut.
    if (store.shapeBuilderActive && store.selection.length < 2) {
        showToast('Shape Builder: select two or more overlapping shapes, then drag across the regions to merge them (Alt+drag to delete)', 'info', 4000);
    }
};

export const toggleCutTool = (active?: boolean) => setStore('cutToolActive', v => active ?? !v);
export const toggleSegmentDelete = (active?: boolean) => setStore('segmentDeleteActive', v => active ?? !v);

// ── Live Paint ───────────────────────────────────────────────────────────────
// A Live Paint group is a set of source outline shapes (tagged livePaintGroupId).
// Clicking the bucket in an enclosed region creates a locked region-fill path
// (livePaintFillFor + livePaintFaceKey) beneath the outlines. The fills are kept
// in sync with the outlines by `regenerateAllLivePaint()` (run from the Live Paint
// engine effect whenever geometry changes) — so dragging a source updates the fills.

export const toggleLivePaint = (active?: boolean) => setStore('livePaintActive', v => active ?? !v);

export const toggleWidthTool = (active?: boolean) => setStore('widthToolActive', v => active ?? !v);
export const toggleCurveTool = (active?: boolean) => setStore('curveToolActive', v => active ?? !v);
export const toggleTouchType = (active?: boolean) => setStore('touchTypeActive', v => active ?? !v);
export const toggleTypeOnPath = (active?: boolean) => setStore('typeOnPathActive', v => active ?? !v);

/** Turn off every blocking tool-mode overlay (used for exclusive tool activation). Leaves the
 *  non-blocking Perspective Grid aid alone. */
export const exitAllToolModes = () => {
    const flags = ['cutToolActive', 'segmentDeleteActive', 'shapeBuilderActive', 'livePaintActive', 'widthToolActive', 'curveToolActive',
        'touchTypeActive', 'typeOnPathActive', 'artboardToolActive', 'sliceToolActive', 'symbolismActive', 'reshapeToolActive',
        'nodeToolActive',
        'blobBrushActive', 'pathEraserActive', 'puppetWarpActive', 'measureActive', 'dimensionToolActive'] as const;
    for (const f of flags) if ((store as any)[f]) setStore(f as any, false);
    if (store.sprayerActive) { setStore('sprayerActive', false); setStore('sprayerSymbolId', null); }
    // Group isolation is a selection mode, not a tool — but "get me out of
    // whatever mode I'm in" has to include it, or clicks keep selecting single
    // members with no visible reason.
    exitGroupIsolationAll();
};

type TextPathOpts = {
    align?: 'start' | 'center'; offset?: number; flip?: boolean; spacing?: number;
    /** Legacy placement ('on' just above / 'outside' 0.4em right of travel). Prefer `position`. */
    side?: 'on' | 'outside';
    position?: 'outside' | 'center' | 'inside';
    distance?: number;
    /** How each letter stands: 'rotate' (with the path), 'upright', 'skew'. */
    orientation?: 'rotate' | 'upright' | 'skew';
};

const applyTextPathOpts = (patch: Partial<DrawingElement>, opts?: TextPathOpts) => {
    if (opts?.align !== undefined) patch.textPathAlign = opts.align;
    if (opts?.offset !== undefined) patch.textPathOffset = Math.max(0, Math.min(1, opts.offset));
    if (opts?.flip !== undefined) patch.textPathFlip = opts.flip;
    if (opts?.side !== undefined) patch.textPathSide = opts.side;
    if (opts?.position !== undefined) patch.textPathPosition = opts.position;
    if (opts?.distance !== undefined && Number.isFinite(opts.distance)) patch.textPathDistance = opts.distance;
    if (opts?.spacing !== undefined) patch.textPathSpacing = opts.spacing;
    if (opts?.orientation !== undefined) patch.textPathOrientation = opts.orientation;
};

/** A closed shape (not a Pen path) — the kind whose text moves to its own Type-on-Path object. */
export const isOutlineTextShape = (el: DrawingElement | undefined): boolean =>
    !!el && el.type !== 'path' && isClosedShapeForText(el.type);

/**
 * The Type-on-Path object carrying `shapeId`'s outline text, if there is one. The link is what
 * lets the shape's own Text controls show and edit that text: without it, putting text on a
 * shape made the shape's panel read as reset — Label empty, Text on Path off — because the text
 * had moved to an object the panel knew nothing about (bug #440).
 */
export const textPathObjectOf = (shapeId: string): DrawingElement | undefined =>
    store.elements.find(e => e.typeOnPath && e.textPathHostId === shapeId);

/** The text styling a Type-on-Path object carries back onto its shape when Text on Path is turned off. */
const TEXT_STYLE_KEYS = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontStretch', 'allCaps', 'smallCaps', 'fontKerning', 'textColor',
    'textStrokeEnabled', 'textStrokeColor', 'textStrokeWidth', 'containerText', 'richContainerText'] as const;

/** Arc-length fraction (0..1) of the point on closed polyline `pts` nearest to `q`. */
const loopFractionNearest = (pts: PathPoint[], q: PathPoint): number => {
    const ring = [...pts, pts[0]];
    let total = 0, best = Infinity, bestAt = 0;
    for (let i = 0; i + 1 < ring.length; i++) {
        const a = ring[i], b = ring[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
        const t = len ? Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / (len * len))) : 0;
        const d = Math.hypot(a.x + dx * t - q.x, a.y + dy * t - q.y);
        if (d < best) { best = d; bestAt = total + len * t; }
        total += len;
    }
    return total ? bestAt / total : 0;
};

/** Run a closed anchor list the other way round, keeping its first anchor (handles swap). */
const reverseLoopAnchors = (anchors: PathAnchor[]): PathAnchor[] => {
    const swap = (a: PathAnchor): PathAnchor => {
        const { inX, inY, outX, outY, ...rest } = a;
        return { ...rest, ...(outX !== undefined ? { inX: outX } : {}), ...(outY !== undefined ? { inY: outY } : {}),
            ...(inX !== undefined ? { outX: inX } : {}), ...(inY !== undefined ? { outY: inY } : {}) } as PathAnchor;
    };
    return anchors.length ? [swap(anchors[0]), ...anchors.slice(1).reverse().map(swap)] : [];
};

const paintedColor = (c?: string | null) => !!c && c !== 'transparent' && c !== 'none';

/**
 * Put text on a closed shape's outline the Illustrator way: as its OWN Type-on-Path object — an
 * unpainted path tracing the outline that carries the text — not as a label welded to the shape.
 * The text then selects (by its letters), moves, nudges closer and takes its own outline
 * independently of the shape, and the shape's fill and stroke never touch it.
 *
 * `text` defaults to the shape's existing label. A shape that already carried curved text keeps
 * its exact layout (the start position is re-measured onto the new path, so nothing moves) —
 * that is Detach Text from Shape. Returns the new object's id, or null.
 */
export const putTextOnOutline = (
    shapeId: string, text?: string, opts?: TextPathOpts,
    { history = true, select = true }: { history?: boolean; select?: boolean } = {},
): string | null => {
    const shape = store.elements.find(e => e.id === shapeId);
    if (!shape || !isOutlineTextShape(shape)) return null;
    const conv = shapeToPath(shape);
    const oldPath = getElementTextPath(shape);
    if (!conv || !conv.closed || conv.anchors.length < 2 || !oldPath) return null;

    // Run the new path the same way round as the outline the text was laid out on, then find
    // where the old start point sits on it, so offsets keep meaning the same place.
    const asPath = (anchors: PathAnchor[]) => getElementTextPath({ ...shape, type: 'path', pathAnchors: anchors, pathClosed: true, pathSubpaths: undefined } as DrawingElement);
    let anchors = conv.anchors;
    let np = asPath(anchors);
    if (!np || np.points.length < 3) return null;
    if (signedArea(np.points) * signedArea(oldPath.points) < 0) {
        anchors = reverseLoopAnchors(anchors);
        np = asPath(anchors)!;
    }
    const startFrac = loopFractionNearest(np.points, oldPath.points[0]);

    const fontSize = shape.fontSize || 28;
    const wasCurved = !!shape.curvedText;
    const flip = opts?.flip ?? (wasCurved ? !!shape.textPathFlip : false);
    const baseOffset = opts?.offset ?? (wasCurved ? (shape.textPathOffset ?? 0) : 0);
    // A flipped run walks the loop backwards from its start, so the old start is at 1 − frac.
    const offset = (((flip ? baseOffset + 1 - startFrac : baseOffset + startFrac) % 1) + 1) % 1;
    const textColor = paintedColor(shape.textColor) ? shape.textColor!
        : paintedColor(shape.strokeColor) ? shape.strokeColor : '#000000';

    const batchIds = new Set(store.elements.map(e => e.id));
    const id = generateId('path', batchIds);
    const carrier: DrawingElement = {
        id, type: 'path',
        x: shape.x, y: shape.y, width: shape.width, height: shape.height, angle: shape.angle || 0,
        pathAnchors: anchors, pathClosed: true,
        strokeColor: 'transparent', backgroundColor: 'transparent', fillStyle: 'solid',
        strokeWidth: shape.strokeWidth, strokeStyle: 'solid', roughness: 0, opacity: shape.opacity,
        renderStyle: shape.renderStyle, seed: Math.floor(Math.random() * 2 ** 31), roundness: null,
        locked: false, link: null,
        layerId: shape.layerId, groupIds: shape.groupIds ? [...shape.groupIds] : [],
        fontFamily: shape.fontFamily, fontSize, fontWeight: shape.fontWeight, fontStyle: shape.fontStyle,
        fontStretch: shape.fontStretch, allCaps: shape.allCaps, smallCaps: shape.smallCaps, fontKerning: shape.fontKerning, textColor,
        textStrokeEnabled: shape.textStrokeEnabled, textStrokeColor: shape.textStrokeColor, textStrokeWidth: shape.textStrokeWidth,
        containerText: text ?? shape.containerText ?? '',
        curvedText: true, typeOnPath: true, textPathHostId: shapeId,
        textPathAlign: wasCurved ? shape.textPathAlign : 'center',
        textPathOffset: offset, textPathFlip: flip,
        textPathSpacing: shape.textPathSpacing,
        // A layout that already existed keeps rendering exactly as it did, legacy side
        // included. New text sits just clear of the shape's stroke.
        ...(wasCurved
            ? { textPathSide: shape.textPathSide, textPathPosition: shape.textPathPosition, textPathDistance: shape.textPathDistance }
            : { textPathPosition: 'outside' as const,
                textPathDistance: Math.round((paintedColor(shape.strokeColor) ? (shape.strokeWidth || 0) / 2 : 0) + fontSize * 0.1) }),
    } as DrawingElement;
    const patch: Partial<DrawingElement> = {};
    applyTextPathOpts(patch, opts);
    delete patch.textPathOffset; delete patch.textPathFlip; // already folded in above
    Object.assign(carrier, patch);

    if (history) pushToHistory();
    setStore('elements', list => {
        const i = list.findIndex(e => e.id === shapeId);
        const next = list.map(e => e.id === shapeId
            ? { ...e, containerText: undefined, curvedText: false, richContainerText: undefined } : e);
        next.splice(i + 1, 0, carrier); // just above the shape
        return next;
    });
    if (select) setStore('selection', [id]);
    bumpDirtyRevision();
    return id;
};

/**
 * Turn Text on Path on or off for `ids` (the panel / quick-toolbar toggle). On a closed shape,
 * "on" means a separate Type-on-Path object (`putTextOnOutline`) linked back to the shape —
 * the shape keeps no curved label, but it STAYS SELECTED, and its Text controls read and write
 * the new object (`textPathObjectOf`), so the panel never looks as if it was reset. "Off" on a
 * shape with such an object (or on the object itself) brings the text back as the shape's plain
 * label, styling included, and removes the object. Lines, connectors, strokes and Pen paths
 * still carry their own text along themselves. One undo step. Returns the ids now carrying the
 * text.
 */
export const setCurvedText = (ids: string[], on: boolean): string[] => {
    const els = store.elements.filter(e => ids.includes(e.id));
    if (!els.length) return [];
    pushToHistory();
    const out: string[] = [];
    let made = 0;
    const done = new Set<string>();
    for (const el of els) {
        if (done.has(el.id)) continue;
        // Resolve the shape ↔ text-object pair from either end.
        const shape = isOutlineTextShape(el) ? el
            : el.typeOnPath && el.textPathHostId ? store.elements.find(e => e.id === el.textPathHostId && isOutlineTextShape(e)) : undefined;
        const carrier = shape ? textPathObjectOf(shape.id) : undefined;
        if (shape && on) {
            if (carrier) { out.push(carrier.id); done.add(carrier.id); continue; }
            const nid = putTextOnOutline(shape.id, shape.containerText || 'Text on a path', undefined, { history: false, select: false });
            if (nid) { out.push(nid); made++; }
        } else if (shape && carrier) {
            // Off: the text comes home as the shape's plain label; the object goes.
            const back: Partial<DrawingElement> = { curvedText: false };
            for (const k of TEXT_STYLE_KEYS) if ((carrier as any)[k] !== undefined) (back as any)[k] = (carrier as any)[k];
            if (shape.containerText) back.containerText = shape.containerText;
            setStore('elements', list => list.filter(e => e.id !== carrier.id).map(e => e.id === shape.id ? { ...e, ...back } : e));
            if (store.selection.includes(carrier.id)) {
                setStore('selection', s => [...new Set(s.map(id => id === carrier.id ? shape.id : id))]);
            }
            out.push(shape.id); done.add(carrier.id);
        } else {
            setStore('elements', e => e.id === el.id, { curvedText: on } as any);
            out.push(el.id);
        }
    }
    if (made) {
        showToast(made === 1 ? 'Text put on the outline as its own object — click the letters to select it on its own'
            : `${made} text objects put on outlines`, 'success');
    }
    bumpDirtyRevision();
    return out;
};

/**
 * Detach Text from Shape — move a shape's curved label (an older document, or one built through
 * the API) onto its own Type-on-Path object, keeping its exact look. Returns the new ids.
 */
export const detachTextFromShape = (ids: string[]): string[] => {
    const targets = store.elements.filter(e => ids.includes(e.id) && isOutlineTextShape(e) && e.curvedText && e.containerText);
    if (!targets.length) { showToast('Select a shape with text on its outline', 'info'); return []; }
    pushToHistory();
    const made = targets.map(t => putTextOnOutline(t.id, undefined, undefined, { history: false, select: false })).filter(Boolean) as string[];
    if (made.length) setStore('selection', made);
    showToast(made.length === 1 ? 'Text detached — it is its own object now' : `Detached text from ${made.length} shapes`, 'success');
    return made;
};

/**
 * Flow `text` along a path-like element. The first time an element gets curved text, the text is
 * centred on the path — at the top of a closed loop, mid-way along an open one — since that is
 * what a badge or an arc label wants and "starts at the first anchor" rarely is. An element that
 * already carries curved text keeps its layout; explicit `opts` always win.
 *
 * A closed SHAPE gets a separate Type-on-Path object instead (Illustrator's model, see
 * `putTextOnOutline`). Returns the id of the element now carrying the text, or false.
 */
export const attachTextToPath = (id: string, text: string, opts?: TextPathOpts): string | false => {
    const el = store.elements.find(e => e.id === id);
    if (el && isOutlineTextShape(el)) {
        const nid = putTextOnOutline(id, text, opts);
        if (nid) showToast('Text put on the outline as its own object', 'success');
        return nid ?? false;
    }
    // Whatever the layout engine can walk is what can carry text — one definition, not a list.
    const tp = el ? getElementTextPath(el) : null;
    if (!el || !tp) return false;
    const patch: Partial<DrawingElement> = { containerText: text, curvedText: true, isEditing: false };
    if (!el.curvedText) {
        patch.textPathAlign = 'center';
        patch.textPathOffset = tp.closed ? 0 : 0.5;
    }
    applyTextPathOpts(patch, opts);
    pushToHistory();
    setStore('elements', e => e.id === id, patch as any);
    bumpDirtyRevision();
    showToast('Text attached to path', 'success');
    return id;
};

/**
 * Text-on-path presets. On a plain text: put it on an Arch, Arch down, Wave or Circle of its
 * own, sized to fit it, in the text's place (a Type-on-Path object: an unpainted path that
 * carries the text). On an object a preset made: redraw its path as another preset, or, with
 * 'none', turn it back into plain text. Font, colour, outline and spacing come along; the
 * centre stays put. One undo step. Returns the ids of the results (they are selected).
 */
export const applyTextPathPreset = (ids: string[], preset: TextPathPreset | 'none'): string[] => {
    const targets = store.elements.filter(e => ids.includes(e.id) && canTakeTextPathPreset(e));
    if (!targets.length || (preset !== 'none' && !isTextPathPreset(preset))) return [];
    const usedIds = new Set(store.elements.map(e => e.id));
    const measure = getMeasurementRenderer();
    const textWidth = (el: DrawingElement, text: string) => {
        measure.font = getFontString(el);
        const chars = [...text.replace(/\r?\n/g, ' ')];
        return measure.measureText(chars.join('')).width + (el.textPathSpacing ?? el.letterSpacing ?? 0) * Math.max(0, chars.length - 1);
    };
    const replaced = new Map<string, DrawingElement>();
    for (const el of targets) {
        const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
        const fontSize = el.fontSize || 28;
        if (el.type === 'text') {
            if (preset === 'none') continue;   // already straight
            const text = (el.text || '').replace(/\r?\n/g, ' ');
            const pp = presetPath(preset, textWidth(el, text), fontSize);
            const color = paintedColor(el.textColor) ? el.textColor! : paintedColor(el.strokeColor) ? el.strokeColor : '#000000';
            const id = generateId('path', usedIds); usedIds.add(id);
            replaced.set(el.id, {
                id, type: 'path',
                x: cx - pp.width / 2, y: cy - pp.height / 2, width: pp.width, height: pp.height, angle: el.angle || 0,
                pathAnchors: pp.anchors, pathClosed: pp.closed,
                strokeColor: 'transparent', backgroundColor: 'transparent', fillStyle: 'solid',
                strokeWidth: 2, strokeStyle: 'solid', roughness: 0, opacity: el.opacity,
                renderStyle: el.renderStyle, seed: Math.floor(Math.random() * 2 ** 31), roundness: null,
                locked: false, link: el.link ?? null, name: el.name,
                layerId: el.layerId, groupIds: el.groupIds ? [...el.groupIds] : [],
                fontFamily: el.fontFamily, fontSize, fontWeight: el.fontWeight, fontStyle: el.fontStyle,
                fontStretch: el.fontStretch, allCaps: el.allCaps, smallCaps: el.smallCaps, fontKerning: el.fontKerning, textColor: color,
                textStrokeEnabled: el.textStrokeEnabled, textStrokeColor: el.textStrokeColor, textStrokeWidth: el.textStrokeWidth,
                containerText: text, curvedText: true, typeOnPath: true, textPathPreset: preset,
                textPathAlign: 'center', textPathOffset: pp.offset,
                textPathPosition: 'outside', textPathDistance: 0,
                ...(el.letterSpacing ? { textPathSpacing: el.letterSpacing } : {}),
            } as DrawingElement);
        } else if (preset === 'none') {
            // Back to plain text, centred where the curve was, sized to its line.
            const text = el.containerText || '';
            const w = Math.ceil(textWidth(el, text)) + 4, h = Math.ceil(fontSize * 1.25);
            const id = generateId('text', usedIds); usedIds.add(id);
            replaced.set(el.id, {
                id, type: 'text',
                x: cx - w / 2, y: cy - h / 2, width: w, height: h, angle: el.angle || 0,
                text, autoResize: true, textAlign: 'center',
                strokeColor: el.textColor || '#000000', textColor: el.textColor, backgroundColor: 'transparent', fillStyle: 'solid',
                strokeWidth: 2, strokeStyle: 'solid', roughness: 0, opacity: el.opacity,
                renderStyle: el.renderStyle, seed: Math.floor(Math.random() * 2 ** 31), roundness: null,
                locked: false, link: el.link ?? null, name: el.name,
                layerId: el.layerId, groupIds: el.groupIds ? [...el.groupIds] : [],
                fontFamily: el.fontFamily, fontSize, fontWeight: el.fontWeight, fontStyle: el.fontStyle,
                fontStretch: el.fontStretch, allCaps: el.allCaps, smallCaps: el.smallCaps, fontKerning: el.fontKerning,
                textStrokeEnabled: el.textStrokeEnabled, textStrokeColor: el.textStrokeColor, textStrokeWidth: el.textStrokeWidth,
                ...(el.textPathSpacing ? { letterSpacing: el.textPathSpacing } : {}),
            } as DrawingElement);
        } else {
            // Another preset: a new path for the same text, everything else as it was.
            const pp = presetPath(preset, textWidth(el, el.containerText || ''), fontSize);
            replaced.set(el.id, {
                ...unwrap(el),
                x: cx - pp.width / 2, y: cy - pp.height / 2, width: pp.width, height: pp.height,
                pathAnchors: pp.anchors, pathClosed: pp.closed, pathSubpaths: undefined,
                textPathPreset: preset, textPathOffset: pp.offset,
            } as DrawingElement);
        }
    }
    if (!replaced.size) return [];
    pushToHistory();
    // Each result takes its source's place in the stacking order.
    setStore('elements', els => els.map(e => replaced.get(e.id) ?? e));
    const out = [...replaced.values()].map(e => e.id);
    setStore('selection', out);
    bumpDirtyRevision();
    return out;
};

export const toggleSliceTool = (active?: boolean) => setStore('sliceToolActive', v => active ?? !v);
export const toggleSymbolism = (active?: boolean) => setStore('symbolismActive', v => active ?? !v);
export const setSymbolismMode = (m: AppState['symbolismMode']) => setStore('symbolismMode', m);

/**
 * Symbolism brush — apply the active sub-tool to symbol instances within `radius` of the brush,
 * scaled by a distance falloff. Sizer scales, Spinner rotates, Shifter nudges along the drag,
 * Screener fades opacity, Stainer tints, Styler applies the current fill+stroke. Alt reverses.
 * No per-tick history (the overlay snapshots once on press).
 */
export const applySymbolism = (mode: AppState['symbolismMode'], wx: number, wy: number, radius: number, opts?: { dx?: number; dy?: number; alt?: boolean }): number => {
    const sign = opts?.alt ? -1 : 1;
    let n = 0;
    for (const el of store.elements) {
        if (el.type !== 'symbolInstance' || el.locked) continue;
        const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
        const d = Math.hypot(cx - wx, cy - wy);
        if (d > radius) continue;
        const w = 1 - d / radius; // 1 at the brush centre → 0 at the edge
        let patch: Partial<DrawingElement> = {};
        if (mode === 'sizer') { const f = 1 + 0.05 * w * sign; const nw = Math.max(2, el.width * f), nh = Math.max(2, el.height * f); patch = { width: nw, height: nh, x: cx - nw / 2, y: cy - nh / 2 }; }
        else if (mode === 'spinner') patch = { angle: (el.angle || 0) + 0.1 * w * sign };
        else if (mode === 'shifter') patch = { x: el.x + (opts?.dx || 0) * w, y: el.y + (opts?.dy || 0) * w };
        else if (mode === 'screener') patch = { opacity: Math.max(0.05, Math.min(1, (el.opacity ?? 1) - 0.05 * w * sign)) };
        else if (mode === 'stainer') patch = { backgroundColor: store.defaultElementStyles.backgroundColor };
        else if (mode === 'styler') patch = { backgroundColor: store.defaultElementStyles.backgroundColor, strokeColor: store.defaultElementStyles.strokeColor };
        setStore('elements', e => e.id === el.id, patch as any);
        n++;
    }
    if (n) bumpDirtyRevision();
    return n;
};

/**
 * Graph tool data entry — set a chart's values. Bar charts store `barValues`; pie charts map
 * the values to evenly-labelled `pieSlices`. Re-renders the chart from the new data.
 */
export const setChartData = (id: string, values: number[], labels?: string[]) => {
    const el = store.elements.find(e => e.id === id);
    if (!el) return;
    pushToHistory();
    if (el.type === 'pieChart') {
        const palette = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#06b6d4', '#ec4899', '#84cc16'];
        const slices = values.map((v, i) => ({ label: labels?.[i] || `Item ${i + 1}`, value: v, color: palette[i % palette.length] }));
        setStore('elements', e => e.id === id, { pieSlices: slices } as any);
    } else {
        setStore('elements', e => e.id === id, { barValues: values, barLabels: labels } as any);
    }
    bumpDirtyRevision();
    showToast('Chart data updated', 'success');
};

/** Touch Type — set/merge a per-character transform on a text element (initialising the array). */
/** The Touch-Type-editable text of an element: `text` for text/richtext, else the
 *  shape's `containerText` label. */
export const touchTypeText = (el: DrawingElement): string =>
    (el.type === 'text' || el.type === 'richtext') ? (el.text || '') : (el.containerText || '');

type CharPatch = Partial<{ dx: number; dy: number; scale: number; rot: number; color: string; font: string }>;
/** Per-glyph patch: either a fixed patch or `(index, current) => patch` for
 *  relative edits (move/scale/rotate keep each glyph's own base). */
type CharPatchArg = CharPatch | ((i: number, cur: any) => CharPatch);

const _applyCharTransforms = (id: string, indices: number[], patch: CharPatchArg, record: boolean) => {
    const el = store.elements.find(e => e.id === id);
    if (!el) return;
    const len = [...touchTypeText(el)].length;
    const valid = indices.filter(i => i >= 0 && i < len);
    if (valid.length === 0) return;
    const base = (el.charTransforms && el.charTransforms.length === len)
        ? el.charTransforms.map(t => ({ ...t }))
        : Array.from({ length: len }, () => ({ dx: 0, dy: 0, scale: 1, rot: 0 }));
    for (const i of valid) {
        const p = typeof patch === 'function' ? patch(i, base[i]) : patch;
        base[i] = { ...base[i], ...p };
    }
    if (record) pushToHistory();
    setStore('elements', e => e.id === id, { charTransforms: base } as any);
    bumpDirtyRevision();
};

export const setCharTransform = (id: string, idx: number, patch: CharPatch, record = false) =>
    _applyCharTransforms(id, [idx], patch, record);

/** Apply a char transform to MANY glyph indices in one history step (multi-select).
 *  `patch` may be a `(index, current) => patch` function for per-glyph relative edits. */
export const setCharTransforms = (id: string, indices: number[], patch: CharPatchArg, record = false) =>
    _applyCharTransforms(id, indices, patch, record);

/** Reset Touch Type transforms (back to plain text). */
export const clearCharTransforms = (id: string) => {
    pushToHistory();
    setStore('elements', e => e.id === id, { charTransforms: undefined } as any);
    bumpDirtyRevision();
};
export const toggleReshapeTool = (active?: boolean) => setStore('reshapeToolActive', v => active ?? !v);

/** Node tool. Leaving the mode drops the anchor selection so it can't leak into the
 *  next activation (or into the Selection tool's own handles). */
export const toggleNodeTool = (active?: boolean) => {
    const next = active ?? !store.nodeToolActive;
    setStore('nodeToolActive', next);
    if (!next) setStore('nodeSelection', []);
};
export const toggleBlobBrush = (active?: boolean) => setStore('blobBrushActive', v => active ?? !v);
export const togglePathEraser = (active?: boolean) => setStore('pathEraserActive', v => active ?? !v);
export const togglePuppetWarp = (active?: boolean) => setStore('puppetWarpActive', v => active ?? !v);
/** A fresh grid centred on the current viewport. */
const seedPerspectiveGrid = (): PerspectiveGrid => {
    const vs = store.viewState;
    const { x: cx, y: cy } = viewCentreWorld();
    // Narrow enough that both vanishing points land inside the canvas rather than under
    // the toolbars, where their drag handles would be unreachable.
    const span = Math.max(240, canvasArea().width * 0.36) / (vs.scale || 1);
    return {
        horizonY: cy - span * 0.15,
        leftVPx: cx - span,
        rightVPx: cx + span,
        verticalVPx: cx,
        verticalVPy: cy + span * 4,
        ...PERSPECTIVE_SNAP_DEFAULTS,
    };
};

// Dragging a vanishing point calls setPerspectiveGrid on every pointer move, and
// localStorage writes are synchronous — so coalesce them instead of writing per frame.
let perspectivePersistTimer: ReturnType<typeof setTimeout> | null = null;
const persistPerspectiveGrid = () => {
    if (perspectivePersistTimer) clearTimeout(perspectivePersistTimer);
    perspectivePersistTimer = setTimeout(() => {
        perspectivePersistTimer = null;
        try {
            if (store.perspectiveGrid) localStorage.setItem('perspectiveGrid', JSON.stringify(store.perspectiveGrid));
        } catch { /* ignore */ }
    }, 250);
};

export const togglePerspectiveGrid = (active?: boolean) => {
    const next = active ?? !store.perspectiveGridActive;
    setStore('perspectiveGridActive', next);
    if (next && !store.perspectiveGrid) setStore('perspectiveGrid', seedPerspectiveGrid());
    // The highlight is drawn from a snap that can no longer happen once the grid is off.
    if (!next) setStore('perspectiveSnapGuide', null);
};

export const setPerspectiveGrid = (g: Partial<PerspectiveGrid>) => {
    setStore('perspectiveGrid', (cur) => ({ ...(cur || seedPerspectiveGrid()), ...g }));
    persistPerspectiveGrid();
};

/** Put the vanishing points and settings back to a fresh grid on the current viewport. */
export const resetPerspectiveGrid = () => {
    setStore('perspectiveGrid', seedPerspectiveGrid());
    setStore('perspectiveSnapGuide', null);
    persistPerspectiveGrid();
};

/** Highlight the ray a drawing tool is currently snapping to (null = none). Written on
 *  every pointer move, so it skips the store write when nothing actually moved. */
export const setPerspectiveSnapGuide = (guide: PerspectiveGuide | null) => {
    const cur = store.perspectiveSnapGuide;
    if (!guide && !cur) return;
    if (guide && cur && guide.kind === cur.kind
        && Math.abs(guide.ax - cur.ax) < 0.01 && Math.abs(guide.ay - cur.ay) < 0.01
        && Math.abs(guide.dx - cur.dx) < 1e-4 && Math.abs(guide.dy - cur.dy) < 1e-4) return;
    setStore('perspectiveSnapGuide', guide);
};

/** Ring the open-path end anchor the Pen would continue from (null = none). Written on
 *  every pointer move while the Pen is idle, so it skips the store write when unchanged. */
export const setPenResumeHint = (hint: { x: number; y: number } | null) => {
    const cur = store.penResumeHint;
    if (!hint && !cur) return;
    if (hint && cur && Math.abs(hint.x - cur.x) < 0.01 && Math.abs(hint.y - cur.y) < 0.01) return;
    setStore('penResumeHint', hint);
};

/** True when a drawing tool should consult the grid: it is on, snapping is enabled, and
 *  the caller is not holding the suppress modifier. */
export const perspectiveSnapActive = (): PerspectiveGrid | null => {
    const g = store.perspectiveGrid;
    return store.perspectiveGridActive && g && g.snap && g.snapStrength > 0 ? g : null;
};

/** The grid when a box-drag should be laid on one of its planes, else null. Independent of
 *  the line snap: an artist can want plane-drawing with the directional snap turned off. */
export const perspectivePlaneActive = (): PerspectiveGrid | null => {
    const g = store.perspectiveGrid;
    // Membership, not `!== 'off'`: a grid persisted before this setting existed has no
    // drawPlane at all, and `undefined !== 'off'` would silently turn plane-drawing on.
    return store.perspectiveGridActive && g && (g.drawPlane === 'left' || g.drawPlane === 'right' || g.drawPlane === 'floor') ? g : null;
};

/**
 * Project the selected shapes onto a perspective plane of the 2-point grid by warping each
 * shape's bounding box into a foreshortened quad converging toward the grid's vanishing
 * point(s) — a 4-corner envelope so the existing warp render path draws the perspective.
 * plane: 'left' | 'right' wall, or 'floor' (both VPs).
 */
export const projectToPlane = (ids: string[], plane: 'left' | 'right' | 'floor'): string[] => {
    const g = store.perspectiveGrid;
    if (!g) { showToast('Turn on the Perspective Grid first', 'info'); return []; }
    const els = store.elements.filter(e => ids.includes(e.id));
    if (!els.length) return [];
    const out: string[] = [];
    pushToHistory();
    for (const el of els) {
        const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
        // bbox corners in centred-local coords
        const hw = el.width / 2, hh = el.height / 2;
        const corners = [{ x: -hw, y: -hh }, { x: hw, y: -hh }, { x: hw, y: hh }, { x: -hw, y: hh }]; // TL,TR,BR,BL
        // Foreshorten a world point toward a vanishing point by factor f (0=no move, 1=at VP).
        const toward = (px: number, py: number, vpx: number, f: number) => ({ x: px + (vpx - px) * f, y: py + (g.horizonY - py) * f });
        const warped = corners.map((c) => {
            const wx = cx + c.x, wy = cy + c.y;
            let p = { x: wx, y: wy };
            // depth across the shape: the right/upper side recedes more (simple linear factor)
            const depthX = (c.x + hw) / (2 * hw); // 0..1 left→right
            const depthY = (c.y + hh) / (2 * hh); // 0..1 top→bottom
            if (plane === 'right') p = toward(wx, wy, g.rightVPx, 0.18 * depthX);
            else if (plane === 'left') p = toward(wx, wy, g.leftVPx, 0.18 * (1 - depthX));
            else { // floor: converge both ways with depth toward the horizon (top recedes)
                const f = 0.16 * (1 - depthY);
                const m = toward(wx, wy, g.rightVPx, f);
                p = toward(m.x, m.y, g.leftVPx, f);
            }
            return { x: p.x - cx, y: p.y - cy }; // back to centred-local for warp corners
        });
        setStore('elements', e => e.id === el.id, { warp: { corners: warped } } as any);
        out.push(el.id);
    }
    bumpDirtyRevision();
    showToast(`Projected to ${plane} plane`, 'success');
    return out;
};

// ── Puppet Warp ──────────────────────────────────────────────────────────────
// Pins (centred-local) drive the existing warp grid: each grid control point is displaced by
// a Shepard (inverse-distance²) weighted blend of the pins' displacements, so dragging one pin
// bends the mesh near it while the other (unmoved) pins anchor their regions. The deformed grid
// is written to el.warp.points and the normal warp render path draws it.
const PUPPET_RC = 7; // grid resolution

const puppetRestGrid = (el: DrawingElement) => defaultWarpGrid(el.width, el.height, PUPPET_RC, PUPPET_RC).points;

const recomputePuppetGrid = (el: DrawingElement): { x: number; y: number }[] => {
    const rest = puppetRestGrid(el);
    const pins = el.puppetPins || [];
    if (!pins.length) return rest;
    return rest.map(g => {
        let nx = 0, ny = 0, den = 0;
        for (const p of pins) {
            const dx = g.x - p.baseX, dy = g.y - p.baseY;
            const w = 1 / (dx * dx + dy * dy + 1); // +1 epsilon avoids singularity at the pin
            nx += w * (p.x - p.baseX); ny += w * (p.y - p.baseY); den += w;
        }
        return den > 0 ? { x: g.x + nx / den, y: g.y + ny / den } : { x: g.x, y: g.y };
    });
};

/** Add a Puppet Warp pin at a world point (initialising the warp grid on first pin). */
export const addPuppetPin = (id: string, worldX: number, worldY: number): number => {
    const el = store.elements.find(e => e.id === id);
    if (!el) return -1;
    const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
    // un-rotate the click into the element's centred-local frame
    const ang = -(el.angle || 0), cos = Math.cos(ang), sin = Math.sin(ang);
    const rx = worldX - cx, ry = worldY - cy;
    const lx = rx * cos - ry * sin, ly = rx * sin + ry * cos;
    const pins = [...(el.puppetPins || []), { baseX: lx, baseY: ly, x: lx, y: ly }];
    pushToHistory();
    setStore('elements', e => e.id === id, (e) => ({
        puppetPins: pins,
        warp: { ...(e.warp || {}), rows: PUPPET_RC, cols: PUPPET_RC, smooth: true, points: recomputePuppetGrid({ ...e, puppetPins: pins } as DrawingElement) },
    } as any));
    bumpDirtyRevision();
    return pins.length - 1;
};

/** Move the puppet pin `idx` to a world point and re-deform the mesh (RBF over the pins). */
export const movePuppetPin = (id: string, idx: number, worldX: number, worldY: number, record = false) => {
    const el = store.elements.find(e => e.id === id);
    if (!el || !el.puppetPins || idx < 0 || idx >= el.puppetPins.length) return;
    const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
    const ang = -(el.angle || 0), cos = Math.cos(ang), sin = Math.sin(ang);
    const rx = worldX - cx, ry = worldY - cy;
    const lx = rx * cos - ry * sin, ly = rx * sin + ry * cos;
    const pins = el.puppetPins.map((p, i) => i === idx ? { ...p, x: lx, y: ly } : p);
    if (record) pushToHistory();
    setStore('elements', e => e.id === id, (e) => ({
        puppetPins: pins,
        warp: { ...(e.warp || {}), rows: PUPPET_RC, cols: PUPPET_RC, smooth: true, points: recomputePuppetGrid({ ...e, puppetPins: pins } as DrawingElement) },
    } as any));
    bumpDirtyRevision();
};

/** Remove a puppet pin (and re-deform), or clear all pins + the warp when idx is omitted. */
export const removePuppetPin = (id: string, idx?: number) => {
    const el = store.elements.find(e => e.id === id);
    if (!el) return;
    pushToHistory();
    if (idx === undefined) {
        setStore('elements', e => e.id === id, { puppetPins: undefined, warp: undefined } as any);
    } else {
        const pins = (el.puppetPins || []).filter((_, i) => i !== idx);
        setStore('elements', e => e.id === id, (e) => ({
            puppetPins: pins.length ? pins : undefined,
            warp: pins.length ? { ...(e.warp || {}), rows: PUPPET_RC, cols: PUPPET_RC, smooth: true, points: recomputePuppetGrid({ ...e, puppetPins: pins } as DrawingElement) } : undefined,
        } as any));
    }
    bumpDirtyRevision();
};

/** Build a `path` element from world-space anchors (with handles), normalized to its bbox. */
const buildPathFromAnchors = (worldAnchors: PathAnchor[], closed: boolean, style?: Partial<DrawingElement>): DrawingElement | null => {
    if (worldAnchors.length < 2) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const a of worldAnchors) {
        const xs = [a.x, a.x + (a.outX ?? 0), a.x + (a.inX ?? 0)];
        const ys = [a.y, a.y + (a.outY ?? 0), a.y + (a.inY ?? 0)];
        minX = Math.min(minX, ...xs); maxX = Math.max(maxX, ...xs);
        minY = Math.min(minY, ...ys); maxY = Math.max(maxY, ...ys);
    }
    return {
        ...store.defaultElementStyles,
        id: generateId('path'), type: 'path',
        x: minX, y: minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY),
        pathAnchors: worldAnchors.map(a => ({ ...a, x: a.x - minX, y: a.y - minY })),
        pathClosed: closed, angle: 0, seed: Math.floor(Math.random() * 2 ** 31),
        roundness: null, locked: false, link: null, layerId: store.activeLayerId,
        backgroundColor: closed ? store.defaultElementStyles.backgroundColor : 'transparent',
        ...style,
    } as DrawingElement;
};

/**
 * Curvature tool — commit a smooth path through the clicked world points. The curve passes
 * through every point (Catmull-Rom → Bézier), matching Illustrator's Curvature tool.
 */
/** Recompute a path element's bbox (x/y/width/height) from its anchors + handles and
 *  re-offset the anchors so they stay relative to the new origin. Used after reshape/edit. */
export const normalizePathElement = (id: string) => {
    const el = store.elements.find(e => e.id === id);
    if (!el || el.type !== 'path' || !el.pathAnchors?.length) return;
    const a = el.pathAnchors;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const an of a) {
        const xs = [an.x, an.x + (an.outX ?? 0), an.x + (an.inX ?? 0)];
        const ys = [an.y, an.y + (an.outY ?? 0), an.y + (an.inY ?? 0)];
        minX = Math.min(minX, ...xs); maxX = Math.max(maxX, ...xs);
        minY = Math.min(minY, ...ys); maxY = Math.max(maxY, ...ys);
    }
    const next = {
        x: el.x + minX, y: el.y + minY,
        width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY),
    };
    // A rotated element is drawn about its centre, and re-normalizing moves that centre —
    // so the untouched anchors would swing unless the shift is cancelled. See rotated-bbox.
    const origin = keepRotatedGeometryFixed(el.angle || 0, el, next);
    setStore('elements', e => e.id === id, {
        ...next, ...origin,
        pathAnchors: a.map(an => ({ ...an, x: an.x - minX, y: an.y - minY })),
    } as any);
    bumpDirtyRevision();
};

export const commitCurvature = (worldPts: { x: number; y: number }[], closed = false): string | null => {
    if (worldPts.length < 2) return null;
    const el = buildPathFromAnchors(catmullRomAnchors(worldPts, closed), closed);
    if (!el) return null;
    pushToHistory();
    setStore('elements', list => [...list, el]);
    setStore('selection', [el.id]);
    bumpDirtyRevision();
    return el.id;
};

/**
 * Blob Brush — turn a brushed stroke into a filled shape (union of disks along the path), and
 * merge it with any overlapping existing shape of the same fill colour (Illustrator's Blob
 * Brush behaviour). `radius` is the half-thickness in world units.
 */
export const commitBlobStroke = (worldPts: { x: number; y: number }[], radius: number): string | null => {
    if (!worldPts.length) return null;
    const color = (store.defaultElementStyles.backgroundColor && store.defaultElementStyles.backgroundColor !== 'transparent')
        ? store.defaultElementStyles.backgroundColor : (store.defaultElementStyles.strokeColor || '#111111');
    // Resample so consecutive disks overlap (spacing < radius) — densify sparse drags AND
    // thin out dense ones. Cap the point count so the union stays fast on long strokes.
    // Tight spacing + many-sided disks so the union outline barely scallops, then Chaikin-smooth
    // the result → smooth blob edges (vs the bumpy union of a few coarse disks).
    let step = radius * 0.3;
    let total = 0; for (let i = 1; i < worldPts.length; i++) total += Math.hypot(worldPts[i].x - worldPts[i - 1].x, worldPts[i].y - worldPts[i - 1].y);
    if (total / step > 600) step = total / 600;
    const pts: { x: number; y: number }[] = [worldPts[0]];
    for (let i = 1; i < worldPts.length; i++) {
        const a = worldPts[i - 1], b = worldPts[i];
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        const n = Math.max(1, Math.ceil(d / step));
        for (let k = 1; k <= n; k++) pts.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
    }
    if (pts.length === 1) pts.push({ x: pts[0].x + 0.1, y: pts[0].y });
    const disks: Poly[] = pts.map(p => [diskRing(p.x, p.y, radius, 32)]);
    const blob = unionPolys(disks);
    if (!blob.length) return null;
    // Smooth the union outline as actual Bézier curves (not a faceted polygon): RDP-simplify
    // away the scallop/union noise, then fit a closed Catmull-Rom spline through the survivors.
    const smoothEps = radius * 0.1;

    const style: Partial<DrawingElement> = { backgroundColor: color, fillStyle: 'solid', strokeColor: color, strokeWidth: 0, renderStyle: store.defaultElementStyles.renderStyle };
    const created: DrawingElement[] = [];
    const batchIds = new Set<string>();
    for (const poly of blob) { const p = buildPathFromPoly(poly, style, smoothEps, batchIds); if (p) created.push(p); }
    if (!created.length) return null;

    // Merge only with same-colour paths the new blob GENUINELY touches — a bbox prefilter then a
    // real geometric-intersection test, so a fresh stroke never sweeps in (and re-selects) blobs
    // it merely bbox-overlaps but doesn't actually touch.
    const bbox = { x0: Math.min(...created.map(e => e.x)), y0: Math.min(...created.map(e => e.y)), x1: Math.max(...created.map(e => e.x + e.width)), y1: Math.max(...created.map(e => e.y + e.height)) };
    const overlap = store.elements.filter(e => e.type === 'path' && (e.backgroundColor || '') === color && !e.livePaintFillFor &&
        e.x < bbox.x1 && e.x + e.width > bbox.x0 && e.y < bbox.y1 && e.y + e.height > bbox.y0 &&
        polysIntersect(blob, elementToMultiPolygon(e)));

    pushToHistory();
    setStore('elements', list => [...list, ...created]);
    if (overlap.length) {
        const ids = [...overlap.map(e => e.id), ...created.map(e => e.id)];
        const merged = runBooleanOp(store.elements.filter(e => ids.includes(e.id)), 'union');
        if (merged.length) {
            const mergeBatch = new Set<string>();
            const mergedEls = merged.map(poly => buildPathFromPoly(poly, style, smoothEps, mergeBatch)).filter(Boolean) as DrawingElement[];
            setStore('elements', list => [...list.filter(e => !ids.includes(e.id)), ...mergedEls]);
            setStore('selection', mergedEls.map(e => e.id));
            bumpDirtyRevision();
            return mergedEls[0]?.id ?? null;
        }
    }
    setStore('selection', created.map(e => e.id));
    bumpDirtyRevision();
    return created[0].id;
};

/**
 * Path Eraser — destructively carve a swath (union of disks along the drag) out of every shape
 * it overlaps, via boolean difference (Illustrator's Eraser on filled art). Shapes fully erased
 * are removed; the rest are replaced by the carved geometry, preserving z-order. `radius` is the
 * eraser half-width in world units.
 */
export const commitPathErase = (worldPts: { x: number; y: number }[], radius: number): string[] => {
    if (!worldPts.length) return [];
    let step = radius * 0.5;
    let total = 0; for (let i = 1; i < worldPts.length; i++) total += Math.hypot(worldPts[i].x - worldPts[i - 1].x, worldPts[i].y - worldPts[i - 1].y);
    if (total / step > 400) step = total / 400;
    const pts: { x: number; y: number }[] = [worldPts[0]];
    for (let i = 1; i < worldPts.length; i++) {
        const a = worldPts[i - 1], b = worldPts[i];
        const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step));
        for (let k = 1; k <= n; k++) pts.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
    }
    if (pts.length === 1) pts.push({ x: pts[0].x + 0.1, y: pts[0].y });
    const swath = unionPolys(pts.map(p => [diskRing(p.x, p.y, radius, 14)]));
    if (!swath.length) return [];
    let sx0 = Infinity, sy0 = Infinity, sx1 = -Infinity, sy1 = -Infinity;
    for (const poly of swath) for (const [x, y] of poly[0]) { sx0 = Math.min(sx0, x); sy0 = Math.min(sy0, y); sx1 = Math.max(sx1, x); sy1 = Math.max(sy1, y); }

    const targets = store.elements.filter(e => !e.locked && !e.livePaintFillFor &&
        e.x < sx1 && e.x + e.width > sx0 && e.y < sy1 && e.y + e.height > sy0);
    const consumed: string[] = [];
    const created: DrawingElement[] = [];
    const batchIds = new Set<string>();
    // Inside the swath: within `radius` of the drag. Exact, unlike the 14-gon disks above,
    // which only the area maths needs.
    const inSwath = (q: { x: number; y: number }): boolean => {
        for (let i = 0; i < pts.length; i++) {
            const a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)];
            const dx = b.x - a.x, dy = b.y - a.y, len2 = dx * dx + dy * dy;
            const t = len2 > 0 ? Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / len2)) : 0;
            if (Math.hypot(q.x - (a.x + t * dx), q.y - (a.y + t * dy)) <= radius) return true;
        }
        return false;
    };
    for (const el of targets) {
        if (isOpenStrokeGeometry(el)) {
            // An open stroke has no inside to carve. Run through the area maths it came back as
            // filled pieces; instead, cut the curve where it enters and leaves the swath and
            // keep the stretches outside, each still an open stroke.
            const subs = localSubpaths(el);
            if (!subs.length) continue;
            const drawn = drawnSubpaths(el, subs);
            const kept: PathAnchor[][] = [];
            let touched = false;
            subs.forEach((sp, i) => {
                const pieces = eraseFromOpenSubpath(sp.anchors, drawn[i].anchors, inSwath);
                if (pieces.length !== 1 || pieces[0] !== sp.anchors) touched = true;
                kept.push(...pieces);
            });
            if (!touched) continue;
            consumed.push(el.id);
            for (const piece of kept) {
                const p = pieceFromSubpaths(el, [{ anchors: piece, closed: false }], batchIds);
                if (p) created.push(p);
            }
            continue;
        }
        // Traced: the shape keeps its exact curves; the swath's edges (a union of disk polygons)
        // are marked to be fitted, so the erased edge comes back smooth rather than faceted.
        const { mp, result, trace } = subtractFromElement(el, swath, true);
        if (!mp.length) continue;
        // unchanged (swath missed the actual geometry) → leave it alone
        if (result.length === mp.length && result.length === 1 && result[0][0].length === mp[0][0].length) continue;
        consumed.push(el.id);
        const style: Partial<DrawingElement> = {
            strokeColor: el.strokeColor, backgroundColor: el.backgroundColor, fillStyle: el.fillStyle,
            strokeWidth: el.strokeWidth, strokeStyle: el.strokeStyle, renderStyle: el.renderStyle,
            opacity: el.opacity, roughness: el.roughness, layerId: el.layerId,
        };
        for (const poly of result) { const p = buildPathFromPoly(poly, style, undefined, batchIds, false, trace); if (p) created.push(p); }
    }
    if (!consumed.length) return [];
    pushToHistory();
    replaceElementsPreservingOrder(consumed, created, created.map(e => e.id));
    bumpDirtyRevision();
    return created.map(e => e.id);
};

/**
 * Width tool — set a stroke-width point at parameter `t` (0..1) along an open path. Width
 * points within 0.04 of an existing one are merged (so a drag refines in place). A non-path
 * shape is converted to a path first. Width 0 removes nearby points (eraser-ish).
 */
export const setWidthPoint = (id: string, t: number, width: number): boolean => {
    const target = store.elements.find(e => e.id === id);
    if (!target) return false;
    // Validate convertibility + open-ness FIRST so we never push a phantom/partial undo step.
    let conv: ReturnType<typeof shapeToPath> = null;
    if (target.type !== 'path') {
        conv = shapeToPath(target);
        if (!conv) { showToast('Width tool: needs a path', 'info'); return false; }
        if (conv.closed) { showToast('Width tool: open paths only', 'info'); return false; }
    } else if (target.pathClosed) { showToast('Width tool: open paths only', 'info'); return false; }

    const existing = (target.widthProfile as { t: number; width: number }[]) || [];
    const profile = [...existing].filter(p => Math.abs(p.t - t) > 0.04);
    if (width > 0.5) profile.push({ t: Math.max(0, Math.min(1, t)), width });
    profile.sort((a, b) => a.t - b.t);

    pushToHistory(); // single, guaranteed-real mutation from here
    if (conv) setStore('elements', e => e.id === id, { type: 'path', pathAnchors: conv!.anchors, pathClosed: conv!.closed, points: undefined, controlPoints: undefined } as any);
    setStore('elements', e => e.id === id, { widthProfile: profile.length ? profile : undefined } as any);
    bumpDirtyRevision();
    return true;
};

/**
 * Apply a named width profile (Uniform / Bulge / Waist / Taper / Chisel / Oval) to every
 * eligible element in `ids`.
 *
 * Eligibility mirrors the Width tool exactly, because they write the same field: a non-path
 * shape is converted to a path first, and closed paths are refused — the ribbon builder returns
 * null for them, so a profile would be stored and never drawn.
 *
 * One history step for the whole call, and nothing is pushed when no element qualifies, so a
 * mis-aimed selection can't leave an empty undo entry behind.
 */
export const canTakeWidthProfile = (el: DrawingElement): boolean => {
    if (el.type === 'path') return !el.pathClosed && (el.pathAnchors?.length ?? 0) >= 2;
    const r = shapeToPath(el);
    return !!r && !r.closed;
};

export const setWidthProfilePreset = (ids: string[], presetId: string): number => {
    type Conv = { id: string; anchors: PathAnchor[] } | null;
    const work: { id: string; points: { t: number; width: number }[]; conv: Conv }[] = [];
    let refusedClosed = 0;

    for (const id of ids) {
        const el = store.elements.find(e => e.id === id);
        if (!el) continue;
        let conv: Conv = null;
        if (el.type !== 'path') {
            const r = shapeToPath(el);
            if (!r) continue;
            if (r.closed) { refusedClosed++; continue; }
            conv = { id, anchors: r.anchors };
        } else if (el.pathClosed) { refusedClosed++; continue; }
        // Materialized against THIS element's weight, so a mixed-weight selection keeps its
        // relative weights instead of being flattened to one.
        work.push({ id, points: profileToWidthPoints(presetId, el.strokeWidth || 2), conv });
    }

    if (!work.length) {
        showToast(refusedClosed ? 'Width profile: open paths only' : 'Width profile: needs a path', 'info');
        return 0;
    }

    pushToHistory();
    for (const w of work) {
        if (w.conv) {
            setStore('elements', e => e.id === w.id,
                { type: 'path', pathAnchors: w.conv!.anchors, pathClosed: false, points: undefined, controlPoints: undefined } as any);
        }
        setStore('elements', e => e.id === w.id,
            { widthProfile: w.points.length ? w.points : undefined } as any);
    }
    bumpDirtyRevision();
    const label = WIDTH_PROFILES.find(p => p.id === presetId)?.label ?? presetId;
    showToast(`Width profile: ${label}`, 'success');
    return work.length;
};

/**
 * The width profile shared by a selection, or null when they disagree / are hand-edited.
 * Drives the dropdown's displayed value.
 */
export const getWidthProfilePreset = (ids?: string[]): string | null => {
    const sel = ids ?? store.selection;
    const els = store.elements.filter(e => sel.includes(e.id));
    if (!els.length) return null;
    let found: string | null | undefined;
    for (const el of els) {
        const id = detectWidthProfile(el.widthProfile as any, el.strokeWidth || 2);
        if (found === undefined) found = id;
        else if (found !== id) return null;
    }
    return found ?? null;
};

/** Reset variable width — drop the width profile, back to a uniform stroke. */
export const clearWidthProfile = (ids: string[]) => {
    pushToHistory();
    setStore('elements', e => ids.includes(e.id), { widthProfile: undefined } as any);
    bumpDirtyRevision();
    showToast('Width reset', 'success');
};

/**
 * Vertical Type — toggle stacked text orientation on a text element AND resize the element's
 * box to fit, so the selection bounds, hit-testing and rendering all agree. Turning it on
 * sizes to the measured columns; turning it off re-flows to a normal horizontal box.
 */
export const setTextVertical = (id: string, on?: boolean): boolean => {
    const el = store.elements.find(e => e.id === id);
    if (!el || (el.type !== 'text' && el.type !== 'richtext')) { showToast('Vertical Type: select a text object', 'info'); return false; }
    const next = on ?? !el.verticalText;
    pushToHistory();
    if (next) {
        const v = measureVerticalText(el);
        setStore('elements', e => e.id === id, { verticalText: true, width: Math.round(v.width), height: Math.round(v.height) } as any);
    } else {
        const w = Math.max(40, Math.round(measureMaxLineWidth(el) + 12));
        const h = Math.max(lineHeightPx(el.fontSize || 28, el), measureWrappedTextHeight(caseText(el, el.text || ''), w, el.fontSize || 28, el.fontFamily, el.letterSpacing, el.lineHeight));
        setStore('elements', e => e.id === id, { verticalText: false, width: w, height: Math.round(h) } as any);
    }
    bumpDirtyRevision();
    return true;
};
/**
 * Change Case on whole text objects: Sentence case, lowercase, UPPERCASE, Title Case or
 * tOGGLE cASE. Rewrites the stored text (unlike All Caps, which only changes what is shown),
 * keeping rich-text formatting, per-letter Touch Type and linked frames aligned: the mapping
 * keeps every character's position (see utils/text-case). Covers text and rich-text objects
 * (Type-on-Path objects are text objects) and the labels typed inside shapes. One undo step;
 * an auto-sized box re-fits, since capitals are wider. Returns how many objects changed.
 */
export const changeTextCase = (mode: TextCaseMode, ids?: string[]): number => {
    const targets = (ids ?? store.selection).map(id => store.elements.find(e => e.id === id)).filter(Boolean) as DrawingElement[];
    const patches: { id: string; patch: Partial<DrawingElement> }[] = [];
    for (const el of targets) {
        const patch: Partial<DrawingElement> = {};
        if (el.richText?.length) {
            patch.richText = changeCaseSpans(el.richText, mode);
            patch.text = patch.richText.map(s => s.text).join('');
        } else if (typeof el.text === 'string' && el.text) patch.text = changeCase(el.text, mode);
        if (el.richContainerText?.length) {
            patch.richContainerText = changeCaseSpans(el.richContainerText, mode);
            patch.containerText = patch.richContainerText.map(s => s.text).join('');
        } else if (el.containerText) patch.containerText = changeCase(el.containerText, mode);
        const changed = (Object.keys(patch) as (keyof DrawingElement)[]).some(k => JSON.stringify(patch[k]) !== JSON.stringify(el[k]));
        if (changed) patches.push({ id: el.id, patch });
    }
    if (!patches.length) return 0;
    pushToHistory();
    batch(() => {
        for (const { id, patch } of patches) {
            const el = store.elements.find(e => e.id === id)!;
            // `fontFamily` (its own value) is the refit trigger, as in refitWhenFontLoads:
            // a text object's box is measured from its text, and capitals are wider.
            const refit = (el.type === 'text' || el.type === 'richtext') ? { fontFamily: el.fontFamily } : {};
            updateElement(id, { ...patch, ...refit });
        }
    });
    bumpDirtyRevision();
    return patches.length;
};

const _livePaintSig = new Map<string, string>();

const _livePaintMembers = (groupId: string) => store.elements.filter(e => e.livePaintGroupId === groupId);
// Cheap per-member geometry token: bbox + angle catches move/scale/rotate; the anchor/point
// count + coordinate checksum catches in-place node edits and warp changes that keep the bbox.
const _geomToken = (m: DrawingElement): string => {
    const pts = (m.pathAnchors as any[]) || (m.points as any[]) || [];
    let sum = 0; for (const p of pts) sum += (p.x || 0) + (p.y || 0) + (p.inX || 0) + (p.outX || 0);
    return `${pts.length}:${Math.round(sum)}:${m.warp ? (m.warp.points?.length ?? 0) : 0}:${m.polygonSides || ''}:${m.starPoints || ''}`;
};
const _memberSig = (members: DrawingElement[]) => members
    .map(m => `${m.id}:${Math.round(m.x)},${Math.round(m.y)},${Math.round(m.width)},${Math.round(m.height)},${Math.round((m.angle || 0) * 100)}:${_geomToken(m)}`)
    .sort().join('|');

const _buildLivePaintFill = (poly: Poly, groupId: string, faceKey: string, color: string, batchIds?: Set<string>, trace?: Trace): DrawingElement | null => {
    const fill = buildPathFromPoly(poly, {
        backgroundColor: color, fillStyle: 'solid', strokeColor: 'transparent', strokeWidth: 0,
        renderStyle: 'architectural', layerId: _livePaintMembers(groupId)[0]?.layerId ?? store.activeLayerId,
    }, undefined, batchIds, false, trace);
    if (!fill) return null;
    return { ...fill, locked: true, livePaintFillFor: groupId, livePaintFaceKey: faceKey } as DrawingElement;
};

/** Turn the selected (≥2) shapes into a Live Paint group. Returns the group id. */
export const makeLivePaint = (ids: string[]): string | null => {
    const members = store.elements.filter(e => ids.includes(e.id) && !e.livePaintFillFor);
    if (members.length < 2) { showToast('Live Paint: select 2+ shapes', 'info'); return null; }
    const existing = members.find(m => m.livePaintGroupId)?.livePaintGroupId;
    const groupId = existing || generateId('lpg' as any);
    pushToHistory();
    setStore('elements', e => ids.includes(e.id) && !e.livePaintFillFor, { livePaintGroupId: groupId } as any);
    showToast('Live Paint group created — click regions to fill', 'success');
    return groupId;
};

/**
 * Live Paint Bucket — fill the enclosed region at `point` with `color` (defaults to the
 * active fill). If the clicked shapes aren't a Live Paint group yet, the current selection
 * (or the shapes under the point) is converted to one first.
 */
export const livePaintFillAt = (point: { x: number; y: number }, color?: string): string | null => {
    const fillColor = color || store.defaultElementStyles.backgroundColor || '#cccccc';
    const faceAt = (members: DrawingElement[]) => computeShapeFaces(members).find(f => pointInMultiPoly(f.region as any, point.x, point.y));

    // Resolve by FACE containment (not hit-test — Live Paint shapes are often unfilled
    // outlines whose interior wouldn't register a hit). Prefer an existing group whose
    // face contains the point; else build one from the selection / shapes under the point.
    let groupId: string | null = null;
    let face = undefined as ReturnType<typeof faceAt>;
    for (const g of new Set(store.elements.filter(e => e.livePaintGroupId && !e.livePaintFillFor).map(e => e.livePaintGroupId!))) {
        const f = faceAt(_livePaintMembers(g));
        if (f) { groupId = g; face = f; break; }
    }
    if (!groupId) {
        let candidates = store.selection.map(id => store.elements.find(e => e.id === id)).filter((e): e is DrawingElement => !!e && !e.livePaintFillFor);
        if (candidates.length < 2) candidates = store.elements.filter(e => !e.livePaintFillFor && !e.livePaintGroupId);
        if (candidates.length > 8) { showToast('Live Paint: limited to 8 source shapes per group', 'info'); return null; }
        if (candidates.length >= 2 && faceAt(candidates)) {
            groupId = makeLivePaint(candidates.map(e => e.id));
            if (groupId) face = faceAt(_livePaintMembers(groupId));
        }
    }
    if (!groupId) { showToast('Live Paint: select 2+ overlapping shapes first', 'info'); return null; }
    if (!face) { showToast('Live Paint: no enclosed region here', 'info'); return null; }

    pushToHistory();
    // Update an existing fill for this face, or insert new fills (one per disjoint piece) below members.
    const hasExisting = store.elements.some(e => e.livePaintFillFor === groupId && e.livePaintFaceKey === face.key);
    if (hasExisting) {
        setStore('elements', e => e.livePaintFillFor === groupId && e.livePaintFaceKey === face.key, { backgroundColor: fillColor, fillSwatchId: undefined } as any);
    } else {
        const fillBatch = new Set<string>();
        const newFills = (face.region as Poly[]).map(poly => _buildLivePaintFill(poly, groupId!, face!.key, fillColor, fillBatch, face!.trace)).filter(Boolean) as DrawingElement[];
        setStore('elements', list => {
            const firstMemberIdx = list.findIndex(e => e.livePaintGroupId === groupId);
            const at = firstMemberIdx < 0 ? list.length : firstMemberIdx;
            return [...list.slice(0, at), ...newFills, ...list.slice(at)];
        });
    }
    _livePaintSig.set(groupId, _memberSig(_livePaintMembers(groupId))); // fills now match current geometry
    bumpDirtyRevision();
    return groupId;
};

/**
 * Recompute every Live Paint group's fills from the current outline geometry. Cheap when
 * nothing moved (per-group signature guard). Called by the Live Paint engine effect.
 */
export const regenerateAllLivePaint = () => {
    // Collect group ids from BOTH source members and fills, so a group whose members were
    // all deleted (leaving orphan fills) is still detected and cleaned up.
    const groupIds = new Set<string>();
    for (const e of store.elements) {
        if (e.livePaintGroupId && !e.livePaintFillFor) groupIds.add(e.livePaintGroupId);
        if (e.livePaintFillFor) groupIds.add(e.livePaintFillFor);
    }
    if (!groupIds.size) { _livePaintSig.clear(); return; }

    let changed = false;
    for (const groupId of groupIds) {
        const members = _livePaintMembers(groupId);
        if (members.length < 2) {
            // Group dissolved (deleted down to <2 shapes) → drop any orphan region fills.
            if (store.elements.some(e => e.livePaintFillFor === groupId)) {
                setStore('elements', list => list.filter(e => e.livePaintFillFor !== groupId));
                changed = true;
            }
            _livePaintSig.delete(groupId);
            continue;
        }
        const sig = _memberSig(members);
        if (_livePaintSig.get(groupId) === sig) continue; // unchanged → skip
        changed = true;

        // colour map from existing fills (base face key → colour), then rebuild geometry.
        const colorByFace = new Map<string, string>();
        for (const e of store.elements) {
            if (e.livePaintFillFor === groupId && e.livePaintFaceKey) colorByFace.set(e.livePaintFaceKey, e.backgroundColor || '#cccccc');
        }
        const faces = computeShapeFaces(members);
        const faceByKey = new Map(faces.map(f => [f.key, f]));
        const rebuilt: DrawingElement[] = [];
        const rebuildBatch = new Set<string>();
        for (const [key, color] of colorByFace) {
            const face = faceByKey.get(key);
            if (!face) continue; // region no longer exists (topology changed) → drop its fill
            for (const poly of face.region as Poly[]) {
                const fill = _buildLivePaintFill(poly, groupId, key, color, rebuildBatch, face.trace);
                if (fill) rebuilt.push(fill);
            }
        }
        setStore('elements', list => {
            const others = list.filter(e => e.livePaintFillFor !== groupId);
            const firstMemberIdx = others.findIndex(e => e.livePaintGroupId === groupId);
            const at = firstMemberIdx < 0 ? others.length : firstMemberIdx;
            return [...others.slice(0, at), ...rebuilt, ...others.slice(at)];
        });
        _livePaintSig.set(groupId, sig);
    }
    if (changed) bumpDirtyRevision();
};

/** Release a Live Paint group: keep the region fills as plain shapes, drop the live link. */
export const releaseLivePaint = (groupId: string) => {
    pushToHistory();
    setStore('elements', e => e.livePaintGroupId === groupId || e.livePaintFillFor === groupId,
        { livePaintGroupId: undefined, livePaintFillFor: undefined, livePaintFaceKey: undefined, locked: false } as any);
    _livePaintSig.delete(groupId);
    showToast('Live Paint released', 'success');
};

/** Live Paint Selection — resolve the face under a world point: its group, key, region, and
 *  the fill element painting it (null if unpainted). For selecting/recolouring/deleting faces. */
export const livePaintFaceAt = (point: { x: number; y: number }): { groupId: string; faceKey: string; region: Poly[]; fillId: string | null } | null => {
    for (const g of new Set(store.elements.filter(e => e.livePaintGroupId && !e.livePaintFillFor).map(e => e.livePaintGroupId!))) {
        const members = _livePaintMembers(g);
        const face = computeShapeFaces(members).find(f => pointInMultiPoly(f.region as any, point.x, point.y));
        if (face) {
            const fill = store.elements.find(e => e.livePaintFillFor === g && e.livePaintFaceKey === face.key);
            return { groupId: g, faceKey: face.key, region: face.region as Poly[], fillId: fill?.id ?? null };
        }
    }
    return null;
};

/** Delete the fill of the Live Paint face under a point (back to the bare outline there). */
export const deleteLivePaintFaceAt = (point: { x: number; y: number }): boolean => {
    const r = livePaintFaceAt(point);
    if (!r || !r.fillId) return false;
    pushToHistory();
    setStore('elements', list => list.filter(e => e.id !== r.fillId));
    bumpDirtyRevision();
    showToast('Live Paint: face cleared', 'success');
    return true;
};

/** Turn on the Symbol Sprayer for `symbolId` (defaults to the first symbol). Pass nothing to toggle off. */
export const toggleSymbolSprayer = (symbolId?: string) => {
    if (symbolId === undefined) { setStore('sprayerActive', false); setStore('sprayerSymbolId', null); return; }
    const id = symbolId || store.symbols[0]?.id || null;
    setStore('sprayerSymbolId', id);
    setStore('sprayerActive', !!id);
    if (!id) showToast('Sprayer: no symbol to spray', 'info');
};

/**
 * Symbol Sprayer — batch-place instances of `symbolId` at the given world points (with
 * per-instance size + rotation jitter), as one history step. Used by the sprayer overlay
 * which samples points along the drag spaced by the brush radius.
 */
export const spraySymbolInstances = (symbolId: string, pts: { x: number; y: number }[], opts?: { scaleJitter?: number; rotateJitter?: number }): string[] => {
    const sym = store.symbols.find(s => s.id === symbolId);
    if (!sym || !pts.length) return [];
    const sj = opts?.scaleJitter ?? 0.35, rj = opts?.rotateJitter ?? 0;
    const created: DrawingElement[] = pts.map(p => {
        const scale = 1 + (Math.random() * 2 - 1) * sj;
        const w = Math.max(2, sym.width * scale), h = Math.max(2, sym.height * scale);
        return {
            ...store.defaultElementStyles,
            id: generateId('symi' as any), type: 'symbolInstance', symbolId,
            x: p.x - w / 2, y: p.y - h / 2, width: w, height: h,
            angle: rj ? (Math.random() * 2 - 1) * rj : 0,
            seed: 1, roundness: null, locked: false, link: null, layerId: store.activeLayerId,
        } as DrawingElement;
    });
    pushToHistory();
    setStore('elements', list => [...list, ...created]);
    setStore('selection', created.map(c => c.id));
    bumpDirtyRevision();
    showToast(`Sprayed ${created.length}`, 'success');
    return created.map(c => c.id);
};

/**
 * Knife — slice the target shapes along the line p0→p1 into separate pieces. Targets
 * default to the selection, or all shapes the line crosses when nothing is selected.
 * Each shape that the line genuinely divides is replaced by its two (or more) pieces.
 */
/**
 * Replace `consumedIds` with `created`, inserting the results at the z-position of the FIRST
 * consumed element — Illustrator preserves stacking order through Pathfinder / Knife / Distort
 * / Shape Builder, rather than promoting results to the top of the stack.
 */
/**
 * Swap `consumedIds` out for `created`, keeping the created elements at the stacking
 * position the first consumed one held.
 *
 * `select` is not a convenience — it is the reason the selection update belongs in here.
 * Every caller (Pathfinder, compound shapes, Shape Builder, Scissors, Distort) follows the
 * swap by selecting the results, and doing that as a second `setStore` leaves one frame in
 * which `store.selection` names elements that no longer exist. Solid runs effects between
 * the two writes, so readers that pair the two lists saw a selection they could not resolve
 * — which is exactly how Pathfinder > Unite crashed the whole editor (see
 * `paintColorIsMixed`). Batching them makes that state unobservable.
 */
export const replaceElementsPreservingOrder = (consumedIds: string[], created: DrawingElement[], select?: string[]) => {
    const consumed = new Set(consumedIds);
    batch(() => {
        setStore('elements', list => {
            let insertAt = 0, seenFirst = false;
            const others: DrawingElement[] = [];
            for (const e of list) {
                if (consumed.has(e.id)) { if (!seenFirst) { seenFirst = true; insertAt = others.length; } continue; }
                others.push(e);
            }
            if (!seenFirst) insertAt = others.length;
            return [...others.slice(0, insertAt), ...created, ...others.slice(insertAt)];
        });
        if (select) setStore('selection', select);
    });
};

/**
 * Is this element an open curve (a stroke) rather than an area?
 *
 * The Knife's polygon maths only makes sense for things with an inside. Asked of the
 * geometry, not a type list, wherever possible: a `path` is open when none of its subpaths
 * close, and connectors/lines are open by definition.
 */
const isOpenStrokeGeometry = (el: DrawingElement): boolean => {
    if (el.type === 'line' || el.type === 'arrow' || el.type === 'bezier'
        || el.type === 'elbow' || el.type === 'polyline') return true;
    if (el.type === 'path') {
        const subs = getPathSubpaths(el);
        return subs.length > 0 && subs.every(s => !s.closed);
    }
    return false;
};

/** An element's subpaths in its own (untransformed, element-local) frame; shapes are converted. */
export const localSubpaths = (el: DrawingElement): CutSubpath[] => {
    const subs = getPathSubpaths(el);
    if (subs.length) return subs;
    const r = shapeToPath(el);
    return r && r.anchors.length >= 2 ? [{ anchors: r.anchors, closed: r.closed }] : [];
};

/**
 * The same subpaths where they are DRAWN: world coordinates after rotation, flip, slant and
 * scale. The map is affine, so a (sub, seg, t) found on these names the same place on the
 * stored anchors (see `mapSubpaths`).
 */
export const drawnSubpaths = (el: DrawingElement, subs: CutSubpath[] = localSubpaths(el)): CutSubpath[] => {
    // `as any`: DrawingElement has no index signature; elementMatrix only reads the transform fields.
    const t = el as any, m = elementMatrix(t);
    return mapSubpaths(subs, p => toDrawn(t, { x: el.x + p.x, y: el.y + p.y }, m));
};

/**
 * A new `path` element made from some of `el`'s subpaths (element-local anchors), drawn exactly
 * where they were drawn in `el`.
 *
 * The piece keeps `el`'s rotation, flip and slant, but it has a smaller frame, and the
 * renderer applies those about the frame's CENTRE. Left alone, a piece of a rotated path would
 * turn about a different centre than the whole did and jump. Moving it by (I − M)(c − c′),
 * where c and c′ are the old and new centres, puts every point back where it was drawn.
 */
export const pieceFromSubpaths = (el: DrawingElement, subs: CutSubpath[], batchIds: Set<string>): DrawingElement | null => {
    const kept = subs.filter(sp => sp.anchors.length >= 2);
    if (!kept.length) return null;
    // Bound the handle tips too, not just the anchors. A curve bulges outside the hull of
    // its anchor points, so an anchors-only bbox clipped the very curve that was cut.
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const sp of kept) for (const a of sp.anchors) {
        for (const [hx, hy] of [
            [a.x, a.y],
            [a.x + (a.outX ?? 0), a.y + (a.outY ?? 0)],
            [a.x + (a.inX ?? 0), a.y + (a.inY ?? 0)],
        ]) {
            minX = Math.min(minX, hx); minY = Math.min(minY, hy);
            maxX = Math.max(maxX, hx); maxY = Math.max(maxY, hy);
        }
    }
    if (!isFinite(minX)) return null;
    const width = Math.max(1, maxX - minX), height = Math.max(1, maxY - minY);
    const m = elementMatrix(el as any);
    const dcx = (el.x + el.width / 2) - (el.x + minX + width / 2);
    const dcy = (el.y + el.height / 2) - (el.y + minY + height / 2);
    const sx = dcx - (m.a * dcx + m.c * dcy), sy = dcy - (m.b * dcx + m.d * dcy);
    const shifted = kept.map(sp => ({ closed: sp.closed, anchors: sp.anchors.map(a => ({ ...a, x: a.x - minX, y: a.y - minY })) }));
    const single = shifted.length === 1;
    const id = generateId('path', batchIds);
    batchIds.add(id);
    return {
        ...el, id, type: 'path',
        x: el.x + minX + sx, y: el.y + minY + sy, width, height,
        pathAnchors: single ? shifted[0].anchors : undefined,
        pathClosed: single ? shifted[0].closed : undefined,
        pathSubpaths: single ? undefined : shifted,
        points: undefined, controlPoints: undefined,
        // The pieces are a different length/identity, so width-profile t's and live-paint
        // links no longer apply — drop them rather than mis-applying.
        widthProfile: undefined, livePaintGroupId: undefined, livePaintFillFor: undefined, livePaintFaceKey: undefined,
    } as DrawingElement;
};

/**
 * Where a knife stroke crosses an element's outline, in world coords, on the curve as drawn.
 * It used to test the straight chord between anchors in the untransformed frame, so it missed
 * a curve bulging across the stroke and was wrong for anything rotated, flipped or slanted.
 */
const knifeCrossings = (el: DrawingElement, pa: [number, number], pb: [number, number]): { x: number; y: number }[] => {
    const k0 = { x: pa[0], y: pa[1] }, k1 = { x: pb[0], y: pb[1] };
    const out = lineCrossingsOnSubpaths(drawnSubpaths(el), k0, k1).map(h => ({ x: h.x, y: h.y }));
    // Nearest the start of the stroke first, so cuts happen in the order they were drawn.
    return out.sort((m, n) => Math.hypot(m.x - k0.x, m.y - k0.y) - Math.hypot(n.x - k0.x, n.y - k0.y));
};

/** Distance from a point to an element's outline as drawn — used to pick which piece to cut. */
const outlineDistance = (el: DrawingElement, pt: { x: number; y: number }): number =>
    closestPointOnSubpaths(drawnSubpaths(el), pt.x, pt.y)?.distance ?? Infinity;

/**
 * Knife — drag a line across artwork to divide it.
 *
 * Areas are divided by polygon maths; **open strokes are split at the crossings instead**.
 * Everything used to go through `elementToMultiPolygon`, which treats a shape as its filled
 * region: a 2-point line produced a ring below the 4-point minimum and was silently skipped,
 * and a multi-anchor open path had its anchors closed into a ring, so cutting a drawn curve
 * returned *filled shapes*. Open geometry now reuses the Scissors' exact de Casteljau cut, so
 * a cut line stays a line.
 */
export const knifeCut = (p0: { x: number; y: number }, p1: { x: number; y: number }, ids?: string[]): string[] => {
    const pa: [number, number] = [p0.x, p0.y], pb: [number, number] = [p1.x, p1.y];
    const targets = (ids && ids.length ? store.elements.filter(e => ids.includes(e.id))
        : store.elements).filter(e => !e.locked);
    const created: DrawingElement[] = [];
    const consumed: string[] = [];
    const batchIds = new Set<string>();

    // Open strokes first: collect them and their crossings before anything mutates the store.
    const openWork: { id: string; points: { x: number; y: number }[] }[] = [];
    for (const el of targets) {
        if (!isOpenStrokeGeometry(el)) continue;
        const points = knifeCrossings(el, pa, pb);
        if (points.length) openWork.push({ id: el.id, points });
    }

    for (const el of targets) {
        if (isOpenStrokeGeometry(el)) continue;
        const { pos, neg, trace } = splitElementByLine(el, pa, pb);
        if (!pos.length || !neg.length) continue; // line didn't divide this shape
        consumed.push(el.id);
        const style = knifePieceStyle(el);
        for (const poly of [...pos, ...neg]) {
            // Rebuilt from the trace: the shape's own curves, cut exactly where the line
            // crosses them, and a straight cut edge between those crossings.
            const path = buildPathFromPoly(poly, style, undefined, batchIds, false, trace);
            if (path) created.push(path);
        }
    }
    return finishKnife(created, consumed, openWork);
};

/** The style a knifed piece of `el` keeps. */
const knifePieceStyle = (el: DrawingElement): Partial<DrawingElement> => ({
    strokeColor: el.strokeColor, backgroundColor: el.backgroundColor, fillStyle: el.fillStyle,
    strokeWidth: el.strokeWidth, strokeStyle: el.strokeStyle, renderStyle: el.renderStyle,
    opacity: el.opacity, roughness: el.roughness, layerId: el.layerId,
});

/**
 * The shared end of a Knife stroke: ONE history entry for the whole stroke, the filled pieces
 * swapped in for what they came from, then each open stroke cut at its crossings.
 */
const finishKnife = (
    created: DrawingElement[], consumed: string[], openWork: { id: string; points: { x: number; y: number }[] }[],
): string[] => {
    if (!created.length && !openWork.length) {
        showToast('Knife: line did not cross a shape', 'info');
        return [];
    }

    // `splitPathAt` normally takes its own snapshot and shows its own toast, which would give a
    // history entry (and a toast) per crossing.
    pushToHistory();
    const allIds: string[] = [];

    if (created.length) {
        replaceElementsPreservingOrder(consumed, created);
        allIds.push(...created.map(c => c.id));
    }

    withoutHistory(() => {
        for (const work of openWork) {
            // Each cut replaces one element with several, so later crossings have to be
            // applied to whichever piece actually carries them — hence re-resolving by
            // outline distance rather than remembering an index.
            let pieces = [work.id];
            for (const pt of work.points) {
                let bestId: string | null = null;
                let bestD = Infinity;
                for (const pid of pieces) {
                    const el = store.elements.find(e => e.id === pid);
                    if (!el) continue;
                    const d = outlineDistance(el, pt);
                    if (d < bestD) { bestD = d; bestId = pid; }
                }
                if (!bestId) continue;
                const out = splitPathAt(bestId, pt, { history: false, toast: false });
                if (out.length) pieces = pieces.filter(p => p !== bestId).concat(out);
            }
            allIds.push(...pieces);
        }
    });

    setStore('selection', allIds);
    showToast(`Knife: ${allIds.length} pieces`, 'success');
    return allIds;
};

/**
 * Freehand Knife — cut along the path the pointer drew (Illustrator's Knife), not along a line
 * extended across the art. `points` are world coordinates in drawing order.
 *
 * A filled shape is divided only where the stroke goes right through it: a hairline strip
 * (0.02 units wide) along the stroke is subtracted, and the shape is replaced only if that
 * leaves it in more pieces than it had. A stroke that merely dips into a shape leaves it alone;
 * a loop drawn inside one cuts that piece out. Open strokes are cut wherever the knife path
 * crosses them, on the curve as drawn. Targets default to every unlocked shape, as with the
 * straight Knife. One undo step.
 */
export const knifeCutPath = (points: { x: number; y: number }[], ids?: string[], opts: { simplify?: number } = {}): string[] => {
    const path = simplifyPolyline(points.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y)), opts.simplify ?? 0.5);
    if (path.length < 2) return [];
    const targets = (ids && ids.length ? store.elements.filter(e => ids.includes(e.id))
        : store.elements).filter(e => !e.locked);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of path) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }

    const openWork: { id: string; points: { x: number; y: number }[] }[] = [];
    for (const el of targets) {
        if (!isOpenStrokeGeometry(el)) continue;
        const drawn = drawnSubpaths(el);
        // Crossings in the order the knife reached them: segment by segment, then along each.
        const pts: { x: number; y: number }[] = [];
        for (let i = 0; i < path.length - 1; i++) {
            const k0 = path[i], k1 = path[i + 1];
            const hits = lineCrossingsOnSubpaths(drawn, k0, k1)
                .sort((m, n) => Math.hypot(m.x - k0.x, m.y - k0.y) - Math.hypot(n.x - k0.x, n.y - k0.y));
            for (const h of hits) {
                // A crossing exactly at a knife joint is found by both segments.
                if (pts.some(q => Math.hypot(q.x - h.x, q.y - h.y) < 1e-6)) continue;
                pts.push({ x: h.x, y: h.y });
            }
        }
        if (pts.length) openWork.push({ id: el.id, points: pts });
    }

    const created: DrawingElement[] = [];
    const consumed: string[] = [];
    const batchIds = new Set<string>();
    let strip: Poly[] | null = null;
    for (const el of targets) {
        if (isOpenStrokeGeometry(el)) continue;
        const mp0 = elementToMultiPolygon(el);
        if (!mp0.length) continue;
        // Cheap reject before any clipping: the stroke's box must overlap the shape's.
        let sx0 = Infinity, sy0 = Infinity, sx1 = -Infinity, sy1 = -Infinity;
        for (const poly of mp0) for (const [x, y] of poly[0]) { sx0 = Math.min(sx0, x); sy0 = Math.min(sy0, y); sx1 = Math.max(sx1, x); sy1 = Math.max(sy1, y); }
        if (sx1 < x0 || sx0 > x1 || sy1 < y0 || sy0 > y1) continue;
        strip ??= polylineStrip(path, 0.01);
        const { mp, result, trace } = subtractFromElement(el, strip);
        if (result.length <= mp.length) continue; // went in but not through: not divided
        consumed.push(el.id);
        const style = knifePieceStyle(el);
        for (const poly of result) {
            // Exact: the shape's curves, and the cut following the (thinned) stroke.
            const piece = buildPathFromPoly(poly, style, undefined, batchIds, false, trace);
            if (piece) created.push(piece);
        }
    }
    return finishKnife(created, consumed, openWork);
};

/**
 * Where a Scissors click at `point` (world) would cut element `id`, as drawn: the cut point,
 * and whether it snapped to an existing anchor. The overlay's hover marker and the click both
 * go through this, so the marker always shows the cut the click will make.
 */
export const locateScissorsCut = (
    id: string, point: { x: number; y: number }, snapRadius = 0,
): (CutLocation & { cuttable: boolean }) | null => {
    const el = store.elements.find(e => e.id === id);
    if (!el) return null;
    const subs = localSubpaths(el);
    if (!subs.length) return null;
    const loc = pickCutLocation(drawnSubpaths(el, subs), point.x, point.y, snapRadius);
    if (!loc) return null;
    return { ...loc, cuttable: !!cutSubpathAt(subs[loc.sub].anchors, subs[loc.sub].closed, loc.seg, loc.t) };
};

/**
 * Scissors — split a path **exactly where you clicked**. A closed path opens there (one open
 * path); an open path splits into two. Non-path shapes are converted first.
 *
 * The click is projected onto the outline AS DRAWN, so rotation, flip and slant are all
 * honoured, and the segment is subdivided there with de Casteljau, which is exact: the halves
 * reproduce the original curve, so the shape does not shift when it is cut. With `snapRadius`
 * (world units), a cuttable anchor that close to the click takes the cut instead.
 *
 * A compound path stays ONE compound path, with the cut ring opened. Breaking it into one
 * element per ring filled every hole: the counter of an 'O' became a solid disc on top.
 */
export const splitPathAt = (
    id: string,
    point: { x: number; y: number },
    opts: { history?: boolean; toast?: boolean; snapRadius?: number } = {},
): string[] => {
    // The Knife drives this once per crossing, so it needs to opt out of the per-call
    // snapshot and toast and take one of each for the whole stroke.
    const say = (msg: string, kind: 'info' | 'success') => { if (opts.toast !== false) showToast(msg, kind); };
    const el = store.elements.find(e => e.id === id);
    if (!el) return [];

    // Every subpath, not just the legacy single-anchor-list one — a compound path (an 'O',
    // outlined text, a donut) has its rings in `pathSubpaths`.
    const subs = localSubpaths(el);
    if (!subs.length) { say('Scissors: cannot split this shape', 'info'); return []; }

    const hit = pickCutLocation(drawnSubpaths(el, subs), point.x, point.y, opts.snapRadius ?? 0);
    if (!hit) { say('Scissors: nothing to split', 'info'); return []; }

    const target = subs[hit.sub];
    const pieces = cutSubpathAt(target.anchors, target.closed, hit.seg, hit.t);
    if (!pieces) { say('Scissors: cut an edge, not an end point', 'info'); return []; }

    // `generateId` is "highest existing + 1", so every piece must be minted against the same
    // batch set — the pieces don't reach the store until the very end, so without it each
    // call sees the same maximum and they all come out with the SAME id.
    const batchIds = new Set<string>();
    const created: DrawingElement[] = [];
    if (subs.length > 1) {
        // Compound: the cut ring's pieces take its place among the other rings.
        const rings: CutSubpath[] = [];
        subs.forEach((sp, i) => {
            if (i === hit.sub) for (const piece of pieces) rings.push({ anchors: piece, closed: false });
            else rings.push(sp);
        });
        const p = pieceFromSubpaths(el, rings, batchIds);
        if (p) created.push(p);
    } else {
        for (const piece of pieces) {
            const p = pieceFromSubpaths(el, [{ anchors: piece, closed: false }], batchIds);
            if (p) created.push(p);
        }
    }

    if (!created.length) { say('Scissors: nothing to split', 'info'); return []; }
    if (opts.history !== false) pushToHistory();
    replaceElementsPreservingOrder([id], created, created.map(c => c.id));
    say('Scissors: split', 'success');
    return created.map(c => c.id);
};

/** Distinct solid fill/stroke colours used across the given elements, each with
 *  a usage count (most-used first) — the palette for Recolor Artwork. */
export const getSelectionColors = (ids?: string[]): { color: string; count: number }[] => {
    const sel = ids ?? store.selection;
    const counts = new Map<string, number>();
    for (const e of store.elements) {
        if (!sel.includes(e.id)) continue;
        for (const c of [e.backgroundColor, e.strokeColor]) {
            if (isSolidColor(c)) counts.set(c, (counts.get(c) || 0) + 1);
        }
        for (const s of e.gradientStops || []) {
            if (isSolidColor(s.color)) counts.set(s.color, (counts.get(s.color) || 0) + 1);
        }
    }
    return [...counts.entries()].map(([color, count]) => ({ color, count })).sort((a, b) => b.count - a.count);
};

/** Replace every occurrence of `from` (fill, stroke, gradient stop) with `to`
 *  across the selection. */
export const recolorSelectionColor = (from: string, to: string, ids?: string[], record = true) => {
    const sel = ids ?? store.selection;
    if (sel.length === 0 || from === to) return;
    if (record) pushToHistory(); // live drags pass record=false and snapshot once up front
    setStore('elements', (e: DrawingElement) => sel.includes(e.id), (e: DrawingElement) => {
        const patch: Partial<DrawingElement> = {};
        if (e.backgroundColor === from) { patch.backgroundColor = to; patch.fillSwatchId = undefined; }
        if (e.strokeColor === from) { patch.strokeColor = to; patch.strokeSwatchId = undefined; }
        if (e.gradientStops?.some(s => s.color === from)) {
            patch.gradientStops = e.gradientStops.map(s => s.color === from ? { ...s, color: to } : s);
        }
        return patch;
    });
    bumpDirtyRevision();
};

/** Apply a global HSL transform to every fill/stroke/gradient colour in the
 *  selection (hue shift in degrees, lightness delta −1..1, saturation factor). */
export const adjustSelectionColors = (opts: { hue?: number; lightness?: number; saturation?: number }, ids?: string[]) => {
    const sel = ids ?? store.selection;
    if (sel.length === 0) return;
    const tx = (c?: string): string | undefined => {
        if (!isSolidColor(c)) return c;
        let out = c;
        if (opts.hue) out = shiftHexHue(out, opts.hue);
        if (opts.saturation !== undefined && opts.saturation !== 1) out = adjustHexSaturation(out, opts.saturation);
        if (opts.lightness) out = adjustHexLightness(out, opts.lightness);
        return out;
    };
    pushToHistory();
    setStore('elements', (e: DrawingElement) => sel.includes(e.id), (e: DrawingElement) => {
        const patch: Partial<DrawingElement> = { backgroundColor: tx(e.backgroundColor), strokeColor: tx(e.strokeColor) };
        if (e.gradientStops) patch.gradientStops = e.gradientStops.map(s => ({ ...s, color: tx(s.color) || s.color }));
        return patch;
    });
    bumpDirtyRevision();
};

/**
 * Recolor: "change colour order randomly" — re-assign the selection's distinct
 * colours to each other (a guaranteed derangement: every colour moves), preserving
 * the palette but reshuffling which shape gets which. Returns the colour count.
 */
export const shuffleSelectionColors = (ids?: string[]): number => {
    const sel = ids ?? store.selection;
    const colors = getSelectionColors(sel).map(c => c.color);
    const n = colors.length;
    if (n < 2) { showToast('Need ≥2 colours to shuffle', 'info'); return n; }
    // Random rotation by k∈[1,n-1] — never identity, so the order always changes.
    const k = 1 + Math.floor(Math.random() * (n - 1));
    const map = new Map<string, string>();
    colors.forEach((c, i) => map.set(c, colors[(i + k) % n]));
    pushToHistory();
    const tx = (c?: string) => (c && map.has(c) ? map.get(c)! : c);
    setStore('elements', (e: DrawingElement) => sel.includes(e.id), (e: DrawingElement) => {
        const patch: Partial<DrawingElement> = {};
        if (e.backgroundColor && map.has(e.backgroundColor)) { patch.backgroundColor = tx(e.backgroundColor); patch.fillSwatchId = undefined; }
        if (e.strokeColor && map.has(e.strokeColor)) { patch.strokeColor = tx(e.strokeColor); patch.strokeSwatchId = undefined; }
        if (e.gradientStops?.some(s => map.has(s.color))) {
            patch.gradientStops = e.gradientStops.map(s => map.has(s.color) ? { ...s, color: tx(s.color)! } : s);
        }
        return patch;
    });
    bumpDirtyRevision();
    showToast('Shuffled colours', 'success');
    return n;
};

/**
 * Map the selection's distinct colours onto a target palette (cycling through it),
 * e.g. a harmony, a swatch group, or a palette extracted from an image. Atomic
 * remap keyed on original values. Returns the number of colours remapped.
 */
export const applyPaletteToSelection = (palette: string[], ids?: string[]): number => {
    const sel = ids ?? store.selection;
    const colors = getSelectionColors(sel).map(c => c.color);
    const pal = (palette || []).filter(isSolidColor);
    if (colors.length === 0 || pal.length === 0) { showToast('Need a selection and a palette', 'info'); return 0; }
    const map = new Map<string, string>();
    colors.forEach((c, i) => map.set(c, pal[i % pal.length]));
    const tx = (c?: string) => (c && map.has(c) ? map.get(c)! : c);
    pushToHistory();
    setStore('elements', (e: DrawingElement) => sel.includes(e.id), (e: DrawingElement) => {
        const patch: Partial<DrawingElement> = {};
        if (e.backgroundColor && map.has(e.backgroundColor)) { patch.backgroundColor = tx(e.backgroundColor); patch.fillSwatchId = undefined; }
        if (e.strokeColor && map.has(e.strokeColor)) { patch.strokeColor = tx(e.strokeColor); patch.strokeSwatchId = undefined; }
        if (e.gradientStops?.some(s => map.has(s.color))) {
            patch.gradientStops = e.gradientStops.map(s => map.has(s.color) ? { ...s, color: tx(s.color)! } : s);
        }
        return patch;
    });
    bumpDirtyRevision();
    showToast(`Recoloured with ${pal.length}-colour palette`, 'success');
    return map.size;
};

/** Apply the source object's style to the armed targets, then disarm. */
/** Copy `sourceId`'s style (or just its fill with `colorOnly`) onto the armed targets. Each pick
 *  is its own undo step. `keepArmed`: stay on for the next pick (canvas clicks; see
 *  resolveColorEyedropper). */
export const applyEyedropperFrom = (sourceId: string, colorOnly = false, keepArmed = false) => {
    const ed = store.eyedropper;
    if (!ed.active) return;
    const src = store.elements.find(e => e.id === sourceId);
    const targets = ed.targets.filter(id => id !== sourceId && store.elements.some(e => e.id === id));
    if (src && targets.length) {
        // Shift-click (colorOnly) samples just the fill colour as a solid fill,
        // Illustrator-style; a plain click copies the entire appearance.
        const style = colorOnly
            ? { backgroundColor: src.backgroundColor, fillStyle: 'solid' as const }
            : getStyleSnapshot(src);
        pushToHistory();
        setStore('elements', (e: DrawingElement) => targets.includes(e.id), () => ({ ...style }));
        bumpDirtyRevision();
        showToast(colorOnly ? 'Colour applied' : 'Style applied', 'success');
    }
    if (!keepArmed) cancelEyedropper();
};

export const alignSelectedElements = (type: AlignmentType, keyId?: string, artboardId?: string) => {
    const frame = artboardFrame(artboardId);
    if (frame === null) { noArtboard(); return; }
    if (store.selection.length < (frame ? 1 : 2)) return;
    // Align-to-key: with the toggle on, the key object is the last-selected
    // element (it stays put; the rest align to it).
    const key = keyId ?? (store.alignToKeyObject ? store.selection[store.selection.length - 1] : undefined);
    const updates = calculateAlignment(store.selection, store.elements, type, key, store.isolatedGroupIds, frame);
    if (updates.length > 0) {
        pushToHistory();
        setStore('elements',
            (el) => updates.some(u => u.id === el.id),
            (el) => {
                const update = updates.find(u => u.id === el.id)?.updates;
                return update ? { ...el, ...update } : el;
            }
        );
        bumpDirtyRevision();
    }
};

export const cycleStrokeStyle = () => {
    if (store.selection.length === 0) {
        // Cycle default style
        const styles: DrawingElement['strokeStyle'][] = ['solid', 'dashed', 'dotted'];
        const current = store.defaultElementStyles.strokeStyle || 'solid';
        const next = styles[(styles.indexOf(current) + 1) % styles.length];
        updateDefaultStyles({ strokeStyle: next });
        return;
    }

    pushToHistory();
    setStore('elements', (el) => store.selection.includes(el.id), (el) => {
        const styles: DrawingElement['strokeStyle'][] = ['solid', 'dashed', 'dotted'];
        const current = el.strokeStyle || 'solid';
        const next = styles[(styles.indexOf(current) + 1) % styles.length];
        return { strokeStyle: next };
    });
    bumpDirtyRevision();
};

export const cycleFillStyle = () => {
    if (store.selection.length === 0) {
        // Cycle default style
        const styles: DrawingElement['fillStyle'][] = ['hachure', 'solid', 'zigzag', 'cross-hatch', 'dots', 'dashed', 'zigzag-line'];
        const current = store.defaultElementStyles.fillStyle || 'hachure';
        const next = styles[(styles.indexOf(current) + 1) % styles.length];
        updateDefaultStyles({ fillStyle: next });
        return;
    }

    pushToHistory();
    setStore('elements', (el) => store.selection.includes(el.id), (el) => {
        const styles: DrawingElement['fillStyle'][] = ['hachure', 'solid', 'zigzag', 'cross-hatch', 'dots', 'dashed', 'zigzag-line'];
        const current = el.fillStyle || 'hachure';
        const next = styles[(styles.indexOf(current) + 1) % styles.length];
        return { fillStyle: next };
    });
    bumpDirtyRevision();
};

/**
 * Distribute the selection so the chosen `edge` (default: centres) is evenly spaced. Ends stay
 * put; with Align to artboard (or `artboardId`) the outer objects go flush to its edges.
 */
export const distributeSelectedElements = (type: DistributionType, edge: DistributionEdge = 'center', artboardId?: string) => {
    const frame = artboardFrame(artboardId);
    if (frame === null) { noArtboard(); return; }
    if (store.selection.length < (frame ? 2 : 3)) return;
    const updates = calculateDistribution(store.selection, store.elements, type, store.isolatedGroupIds, { edge, frame });
    if (updates.length > 0) {
        pushToHistory();
        setStore('elements',
            (el) => updates.some(u => u.id === el.id),
            (el) => {
                const update = updates.find(u => u.id === el.id)?.updates;
                return update ? { ...el, ...update } : el;
            }
        );
        bumpDirtyRevision();
    }
};

/**
 * Distribute by equal edge-to-edge spacing (or a fixed `gap` px between each). With a gap,
 * the key object (`keyId`, or the last-selected object while Align to key is on) stays put
 * and the rest pack outward from it; with no key, the first object stays put.
 */
export const distributeSpacing = (type: DistributionType, gap?: number, keyId?: string, artboardId?: string) => {
    // A set gap packs from the key (or first) object; only equal spacing uses the artboard.
    const frame = gap === undefined ? artboardFrame(artboardId) : undefined;
    if (frame === null) { noArtboard(); return; }
    if (store.selection.length < (gap !== undefined || frame ? 2 : 3)) return;
    const key = keyId ?? (store.alignToKeyObject ? store.selection[store.selection.length - 1] : undefined);
    const updates = calculateSpacingDistribution(store.selection, store.elements, type, gap, store.isolatedGroupIds, key, frame);
    if (updates.length > 0) {
        pushToHistory();
        setStore('elements',
            (el) => updates.some(u => u.id === el.id),
            (el) => {
                const update = updates.find(u => u.id === el.id)?.updates;
                return update ? { ...el, ...update } : el;
            }
        );
        bumpDirtyRevision();
    }
};

// ── Repeat & symmetry (radial / grid / mirror / transform-again) ──────────────
//
// All of these build on one primitive: deep-clone the current selection (with
// group-aware id remapping, mirroring the Ctrl+D handler) and apply a rigid
// transform to each clone. Element rotation is stored as `angle` (radians) about
// the element centre, so a rigid rotation about an arbitrary pivot is: rotate the
// element centre about the pivot, then add the same delta to `angle`. This works
// uniformly for every element type without touching its local geometry.

interface SelBBox { minX: number; minY: number; maxX: number; maxY: number; cx: number; cy: number; w: number; h: number; }

const selectionBBox = (ids: string[]): SelBBox => {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const el of store.elements) {
        if (!ids.includes(el.id)) continue;
        minX = Math.min(minX, el.x);
        minY = Math.min(minY, el.y);
        maxX = Math.max(maxX, el.x + el.width);
        maxY = Math.max(maxY, el.y + el.height);
    }
    if (!isFinite(minX)) { minX = minY = maxX = maxY = 0; }
    return { minX, minY, maxX, maxY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, w: maxX - minX, h: maxY - minY };
};

const rotatePoint = (px: number, py: number, cx: number, cy: number, theta: number) => {
    const c = Math.cos(theta), s = Math.sin(theta);
    const dx = px - cx, dy = py - cy;
    return { x: cx + dx * c - dy * s, y: cy + dx * s + dy * c };
};

/**
 * Deep-clone the elements in `ids` (group-aware: shared groupIds are remapped to
 * fresh ids so the copies stay grouped together but separate from the originals),
 * apply `mutate(clone, source)` to each, append them to the store, and return the
 * new ids. Does NOT push history or change selection — callers do that.
 */
const cloneSelection = (ids: string[], mutate: (clone: DrawingElement, src: DrawingElement) => DrawingElement): string[] => {
    const src = store.elements.filter(e => ids.includes(e.id));
    if (src.length === 0) return [];
    const batchIds = new Set<string>();
    const idMap = new Map<string, string>();
    const groupMap = new Map<string, string>();
    src.forEach(el => {
        idMap.set(el.id, generateId(el.type, batchIds));
        el.groupIds?.forEach(g => { if (!groupMap.has(g)) groupMap.set(g, generateId('group', batchIds)); });
    });
    const clones = src.map(el => {
        const base: DrawingElement = {
            ...el,
            id: idMap.get(el.id)!,
            points: el.points
                ? ((el.points.length > 0 && typeof el.points[0] === 'number')
                    ? [...(el.points as number[])]
                    : (el.points as any[]).map(p => ({ ...p })))
                : undefined,
            roundness: el.roundness ? { ...el.roundness } : null,
            crop: el.crop ? { ...el.crop } : null,
            boundElements: null,
            groupIds: el.groupIds?.map(g => groupMap.get(g)!) ?? undefined,
            seed: Math.floor(Math.random() * 2147483647),
        } as DrawingElement;
        return mutate(base, el);
    });
    setStore('elements', els => [...els, ...clones]);
    return clones.map(c => c.id);
};

/**
 * Duplicate the selection exactly in place (group-aware, like Ctrl+D without the offset) and
 * select the copies. No history entry: the caller records one for the whole operation.
 * Returns the copies' ids.
 */
export const cloneSelectionInPlace = (): string[] => {
    const ids = cloneSelection([...store.selection], c => c);
    if (ids.length) setStore('selection', ids);
    bumpDirtyRevision();
    return ids;
};

/** Apply a rigid rotation of `theta` about (cx,cy) to a clone, given the source's geometry. */
const placeRotated = (clone: DrawingElement, src: DrawingElement, cx: number, cy: number, theta: number, rotateSelf: boolean): DrawingElement => {
    const ecx = src.x + src.width / 2, ecy = src.y + src.height / 2;
    const r = rotatePoint(ecx, ecy, cx, cy, theta);
    return {
        ...clone,
        x: r.x - src.width / 2,
        y: r.y - src.height / 2,
        angle: rotateSelf ? (src.angle || 0) + theta : (src.angle || 0),
    };
};

/**
 * Radial repeat — arrange `count` copies of the selection evenly around a ring.
 * `radius` pushes each instance out from the selection centre (0 = rotate in
 * place, e.g. count=2 → a 180° rotational mark). `faceCenter` rotates each copy
 * to keep its orientation radial; otherwise copies keep their upright orientation.
 */
export const radialRepeat = (count: number, opts?: { radius?: number; faceCenter?: boolean }) => {
    if (store.selection.length === 0 || count < 2) return;
    const radius = opts?.radius ?? 0;
    const face = opts?.faceCenter ?? false;
    const bb = selectionBBox(store.selection);
    const Cx = bb.cx, Cy = bb.cy;            // ring centre = selection centre
    const tdx = 0, tdy = -radius;            // base offset: push instance to top of ring
    const step = (2 * Math.PI) / count;
    pushToHistory();

    const selIds = [...store.selection];
    // Instance 0: move the originals onto the ring (no rotation).
    if (radius !== 0) {
        setStore('elements', (el) => selIds.includes(el.id), (el) => ({ ...el, x: el.x + tdx, y: el.y + tdy }));
    }
    // Instances 1..count-1: rotated clones about the ring centre.
    const newIds: string[] = [];
    for (let i = 1; i < count; i++) {
        const theta = step * i;
        const ids = cloneSelection(selIds, (clone, srcOrig) => {
            // src position = the instance-0 (moved) position
            const src = { ...srcOrig, x: srcOrig.x + tdx, y: srcOrig.y + tdy } as DrawingElement;
            return placeRotated(clone, src, Cx, Cy, theta, face);
        });
        newIds.push(...ids);
    }
    setStore('selection', [...selIds, ...newIds]);
    bumpDirtyRevision();
    showToast(`Radial repeat ×${count}`, 'success');
};

/**
 * Grid repeat — tile `rows × cols` copies of the selection. Spacing defaults to
 * the selection's bounding box plus `gap` so copies sit edge-to-edge with a gutter.
 */
export const gridRepeat = (rows: number, cols: number, opts?: { gapX?: number; gapY?: number }) => {
    if (store.selection.length === 0 || rows < 1 || cols < 1 || (rows === 1 && cols === 1)) return;
    const bb = selectionBBox(store.selection);
    const dx = bb.w + (opts?.gapX ?? 20);
    const dy = bb.h + (opts?.gapY ?? 20);
    const selIds = [...store.selection];
    pushToHistory();
    const newIds: string[] = [];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (r === 0 && c === 0) continue; // cell 0,0 = original
            const ids = cloneSelection(selIds, (clone, src) => ({ ...clone, x: src.x + c * dx, y: src.y + r * dy }));
            newIds.push(...ids);
        }
    }
    setStore('selection', [...selIds, ...newIds]);
    bumpDirtyRevision();
    showToast(`Grid repeat ${rows}×${cols}`, 'success');
};

/**
 * Mirror copy — duplicate the selection reflected across the far edge of its
 * bounding box, so the mirror sits adjacent and forms a symmetric pair. Shapes
 * toggle flipX/flipY (canvas-level mirror); point-based elements reflect their
 * points. Rotation is negated so rotated shapes mirror correctly.
 */
// Reflect a clone of `src` across an axis line. `vertical` axis = a vertical line
// at world x=`value` (left↔right mirror); `horizontal` axis = horizontal line at
// world y=`value` (up↕down mirror). Shapes toggle flipX/flipY; point elements
// reflect their local points; rotation is negated.
const reflectClone = (clone: DrawingElement, src: DrawingElement, axis: 'horizontal' | 'vertical', value: number): DrawingElement => {
    // Shared with Flip Horizontal/Vertical: pen paths and pencil strokes get the mirror
    // baked into their stored geometry, because the anchor overlay and anchor hit-test
    // read that geometry raw and know nothing about the flip flags. See geometry-mirror.
    return { ...clone, angle: -(src.angle || 0), ...mirrorGeometry(src, axis, value) } as DrawingElement;
};

export const mirrorCopy = (axis: 'horizontal' | 'vertical') => {
    if (store.selection.length === 0) return;
    const bb = selectionBBox(store.selection);
    // Reflect across the bbox's far edge so the copy sits adjacent.
    const value = axis === 'horizontal' ? bb.maxX : bb.maxY;
    const selIds = [...store.selection];
    pushToHistory();
    const newIds = cloneSelection(selIds, (clone, src) => reflectClone(clone, src, axis, value));
    setStore('selection', [...selIds, ...newIds]);
    bumpDirtyRevision();
    showToast(`Mirrored ${axis === 'horizontal' ? '↔' : '↕'}`, 'success');
};

// ── Symmetry (live mirror / quadrant / mandala drawing) ──────────────────────
// Interface mirrors HappyPaint's guides-store so the two apps stay learnable as
// one: same modes, same setter names, same radialCount / angle / editing fields.
// Unlike the old guide, this one DOES auto-mirror while you draw — every drawing
// tool replicates its committed element through the active transforms
// (applyLiveSymmetry, called from the tool handlers' commit paths).

/** Last non-off mode, so a quick on/off toggle can restore what you had. */
let lastSymmetryMode: SymmetryMode = 'vertical';

export const setSymmetryMode = (mode: SymmetryMode) => {
    const wasOff = store.symmetry.mode === 'off';
    if (mode !== 'off') lastSymmetryMode = mode;
    setStore('symmetry', 'mode', mode);
    // Turning symmetry ON drops the axis in the middle of what you can actually see.
    // Without this the centre keeps whatever world coordinate it last had — (0,0) on a
    // fresh document — so the axes render off-screen and symmetry looks broken. Alt+Y
    // always did this; the toolbar and panel buttons did not.
    if (wasOff && mode !== 'off') centerSymmetryOnView();
};

/** Put the symmetry centre at the middle of the visible drawing area. */
export const centerSymmetryOnView = () => {
    if (typeof window === 'undefined') return;
    const s = store.viewState;
    const c = canvasCenterClient();
    setSymmetryCenter((c.x - (s.panX || 0)) / (s.scale || 1), (c.y - (s.panY || 0)) / (s.scale || 1));
};

/** Quick on/off: off ⇄ the last-used mode (defaults to vertical). */
export const toggleSymmetry = () =>
    setSymmetryMode(store.symmetry.mode === 'off' ? lastSymmetryMode : 'off');

/**
 * Toggle one mirror axis independently (Krita-style). vertical + horizontal
 * combine into the 4-way 'both' quadrant; clearing both turns symmetry off.
 * Radial is treated as "neither axis" when an axis button is used.
 */
export const toggleSymmetryAxis = (axis: 'vertical' | 'horizontal') => {
    const m = store.symmetry.mode;
    let vert = m === 'vertical' || m === 'both';
    let horiz = m === 'horizontal' || m === 'both';
    if (axis === 'vertical') vert = !vert;
    else horiz = !horiz;
    setSymmetryMode(vert && horiz ? 'both' : vert ? 'vertical' : horiz ? 'horizontal' : 'off');
};

export const setRadialCount = (n: number) =>
    setStore('symmetry', 'radialCount', Math.min(MAX_RADIAL_COUNT, Math.max(MIN_RADIAL_COUNT, Math.round(n))));

/**
 * Concentric guide circles about the symmetry centre — the scaffold that keeps a
 * mandala's rings from drifting. Purely visual: they are not elements and never
 * export.
 */
export const setSymmetryRings = (n: number) =>
    setStore('symmetry', 'rings', Math.min(MAX_RINGS, Math.max(0, Math.floor(n))));

export const setSymmetryRingSpacing = (px: number) =>
    setStore('symmetry', 'ringSpacing', Math.max(1, Math.round(px)));

/**
 * Symmetry armed by a generated mandala ("Arm symmetry after"), remembered so it can be
 * disarmed when that mandala is deleted. Otherwise its spokes and rings stay on screen
 * with nothing under them: not elements, so neither the Layers panel nor the Select tool
 * can reach them, and Kaleidoscope has no button in the status bar to turn it off.
 * Anshika read them as "purple marks I can't delete" (Sep 2026).
 */
let mandalaSymmetryArm: { groupId: string; cx: number; cy: number } | null = null;

export const noteMandalaArmedSymmetry = (groupId: string) => {
    mandalaSymmetryArm = { groupId, cx: store.symmetry.cx, cy: store.symmetry.cy };
};

/**
 * Turn symmetry off when the mandala that armed it no longer exists. Only if nothing has
 * changed since: a different mode or centre means the user has taken symmetry over, and
 * it is theirs to keep.
 */
const disarmOrphanedMandalaSymmetry = () => {
    const arm = mandalaSymmetryArm;
    if (!arm) return;
    const { mode, cx, cy } = store.symmetry;
    if (mode !== 'kaleidoscope' || cx !== arm.cx || cy !== arm.cy) { mandalaSymmetryArm = null; return; }
    if (store.elements.some(e => e.groupIds?.includes(arm.groupId))) return;
    mandalaSymmetryArm = null;
    setSymmetryMode('off');
    showToast('Symmetry turned off: its mandala was deleted', 'info');
};

export const setSymmetryEditing = (v: boolean) => setStore('symmetry', 'editing', v);
export const toggleSymmetryEditing = () => setStore('symmetry', 'editing', v => !v);

/** Set the axis rotation, given in degrees (−90..90). */
export const setSymmetryAngleDeg = (deg: number) => {
    const d = Math.min(90, Math.max(-90, deg));
    setStore('symmetry', 'angle', (d * Math.PI) / 180);
};

/** Reposition the symmetry centre (world coordinates). */
export const setSymmetryCenter = (cx: number, cy: number) =>
    setStore('symmetry', { cx: Math.round(cx), cy: Math.round(cy) });

/**
 * Replicate a freshly drawn element through the active symmetry transforms.
 *
 * Called from every drawing tool's commit path. The drawn element IS the
 * identity instance, so only the non-identity ops produce clones. All instances
 * share a group id, so the result moves, styles and undoes as one mark.
 *
 * A no-op when symmetry is off, while the axis is being repositioned, or for an
 * element that no longer exists (a tool may have discarded it as a stray click).
 */
/**
 * Live symmetry — replicate the element being drawn through the active mirror /
 * quadrant / mandala transforms, and keep the copies in step as the stroke grows.
 *
 * The copies are real elements from the first move onward, not an overlay preview,
 * so what you see mid-stroke is exactly what you get on release. `syncLiveSymmetry`
 * is called on every pointer move: it creates the instances the first time and
 * re-derives their geometry from the source after that.
 *
 * Instances keep the SOURCE's seed rather than a fresh random one — a true mirror
 * of the sketch wobble, and it stops the copies re-rolling their roughness on every
 * move (which reads as shimmering while you draw).
 */
let liveSymmetry: { sourceId: string; groupId: string; ids: string[] } | null = null;

/** Build one symmetry instance of `src` under `op`, with a fixed id and group. */
const symmetryInstance = (
    src: DrawingElement, op: SymmetryOp, cx: number, cy: number, id: string, groupId: string,
): DrawingElement => {
    const base: DrawingElement = {
        ...src,
        id,
        points: src.points
            ? ((src.points.length > 0 && typeof src.points[0] === 'number')
                ? [...(src.points as number[])]
                : (src.points as any[]).map(p => ({ ...p })))
            : undefined,
        roundness: src.roundness ? { ...src.roundness } : null,
        crop: src.crop ? { ...src.crop } : null,
        boundElements: null,
        // src already carries groupId after the first sync — don't stack duplicates.
        groupIds: [...new Set([...(src.groupIds ?? []), groupId])],
    } as DrawingElement;

    if (op.kind === 'rotate') return placeRotated(base, src, cx, cy, op.theta, true);
    // A reflection across the line at angle φ is the horizontal-axis mirror followed
    // by a rotation of 2φ about the centre. Composing the two existing helpers keeps
    // flip flags, negated rotation and local point reflection correct for free.
    const mirrored = reflectClone(base, src, 'vertical', cy);
    return placeRotated(mirrored, mirrored, cx, cy, 2 * op.phi, true);
};

/**
 * Create or refresh the live copies of the element being drawn. Safe to call on
 * every pointer move; a no-op when symmetry is off or the axis is being moved.
 */
export const syncLiveSymmetry = (elementId: string): void => {
    const { mode, cx, cy, radialCount, angle, editing } = store.symmetry;
    if (mode === 'off' || editing) return;

    const ops = buildSymmetryOps(mode, radialCount, angle);
    if (ops.length === 0) return;

    const src = store.elements.find(e => e.id === elementId);
    if (!src) return;

    // A change of mode or target mid-stroke restarts the instance set.
    if (liveSymmetry && (liveSymmetry.sourceId !== elementId || liveSymmetry.ids.length !== ops.length)) {
        cancelLiveSymmetry();
    }

    if (!liveSymmetry) {
        const groupId = generateId('group');
        const batch = new Set<string>();
        const ids = ops.map(() => generateId(src.type, batch));
        const clones = ops.map((op, i) => symmetryInstance(src, op, cx, cy, ids[i], groupId));
        setStore('elements', els => [...els, ...clones]);
        // The drawn element joins the group too, so the whole mark is one object.
        updateElement(elementId, { groupIds: [...(src.groupIds ?? []), groupId] }, false);
        liveSymmetry = { sourceId: elementId, groupId, ids };
        bumpDirtyRevision();
        return;
    }

    const { groupId, ids } = liveSymmetry;
    setStore('elements', els => els.map(el => {
        const i = ids.indexOf(el.id);
        return i === -1 ? el : symmetryInstance(src, ops[i], cx, cy, ids[i], groupId);
    }));
    bumpDirtyRevision();
};

/** Drop the live copies — the stroke was discarded before it committed. */
export const cancelLiveSymmetry = (): void => {
    if (!liveSymmetry) return;
    const ids = new Set(liveSymmetry.ids);
    liveSymmetry = null;
    setStore('elements', els => els.filter(e => !ids.has(e.id)));
    bumpDirtyRevision();
};

/** Final sync on release, then stop tracking. Returns the instance ids. */
export const finishLiveSymmetry = (elementId: string): string[] => {
    syncLiveSymmetry(elementId);
    const ids = liveSymmetry?.ids ?? [];
    liveSymmetry = null;
    return ids;
};

/**
 * One-shot replication for tools that commit without a continuous drag (pen path,
 * polyline): create the instances and immediately stop tracking.
 */
export const applyLiveSymmetry = (elementId: string): string[] => {
    cancelLiveSymmetry();
    return finishLiveSymmetry(elementId);
};

/**
 * Mirror the current selection across the symmetry axis — the "draw one half,
 * mirror it" move, for marks made before symmetry was switched on. Uses the
 * mode's primary axis; radial mode mirrors across its base spoke.
 */
export const mirrorAcrossSymmetry = () => {
    if (store.selection.length === 0) return;
    const { mode, cx, cy, angle } = store.symmetry;
    if (mode === 'off') { showToast('Symmetry is off', 'info'); return; }

    // 'vertical' mirrors left↔right (reflectClone's 'horizontal' axis about x=cx).
    const vertical = mode === 'vertical' || mode === 'both';
    const selIds = [...store.selection];
    pushToHistory();
    const newIds = cloneSelection(selIds, (clone, src) => {
        const mirrored = vertical
            ? reflectClone(clone, src, 'horizontal', cx)
            : reflectClone(clone, src, 'vertical', cy);
        return angle === 0 ? mirrored : placeRotated(mirrored, mirrored, cx, cy, 2 * angle, true);
    });
    setStore('selection', [...selIds, ...newIds]);
    bumpDirtyRevision();
    showToast('Mirrored across axis', 'success');
};

// ── Back-compat adapters ─────────────────────────────────────────────────────
// The pre-symmetry-modes API (enabled / axis / pos) is part of api.ts's public
// surface, so it keeps working on top of the new state.

/** @deprecated use {@link setSymmetryMode} / {@link toggleSymmetry}. */
export const toggleSymmetryGuide = (enabled?: boolean, pos?: number) => {
    const on = enabled ?? store.symmetry.mode === 'off';
    if (pos !== undefined) {
        if (store.symmetry.mode === 'horizontal') setSymmetryCenter(store.symmetry.cx, pos);
        else setSymmetryCenter(pos, store.symmetry.cy);
    }
    setSymmetryMode(on ? (lastSymmetryMode === 'off' ? 'vertical' : lastSymmetryMode) : 'off');
};

/** @deprecated use {@link setSymmetryMode}. */
export const setSymmetryAxis = (axis: 'vertical' | 'horizontal') => setSymmetryMode(axis);

/** @deprecated use {@link setSymmetryCenter}. */
export const setSymmetryPos = (pos: number) => {
    if (store.symmetry.mode === 'horizontal') setSymmetryCenter(store.symmetry.cx, pos);
    else setSymmetryCenter(pos, store.symmetry.cy);
};

/**
 * Numeric Transform — set an element's position and/or size from the property panel.
 * `x`/`y` just move it (geometry is origin-relative). `width`/`height` scale the
 * element AND its relative geometry (pen points, vector path anchors/handles, erase
 * strokes, text font-size) via the shared {@link scalePoints} helpers, so the W/H
 * fields stay in sync with the shape exactly like dragging a resize handle does.
 */
export const setElementTransform = (
    id: string,
    patch: { x?: number; y?: number; width?: number; height?: number; angle?: number }
) => {
    const el = store.elements.find(e => e.id === id);
    if (!el) return;
    const updates: Partial<DrawingElement> = {};
    if (patch.x !== undefined && Number.isFinite(patch.x)) updates.x = patch.x;
    if (patch.y !== undefined && Number.isFinite(patch.y)) updates.y = patch.y;
    if (patch.angle !== undefined && Number.isFinite(patch.angle)) updates.angle = patch.angle;

    const wantsResize =
        (patch.width !== undefined && Number.isFinite(patch.width)) ||
        (patch.height !== undefined && Number.isFinite(patch.height));
    if (wantsResize) {
        // A size is a magnitude; the element's sign is its DIRECTION. A line drawn
        // right-to-left has a negative width, and W fields show (and send back) |width|.
        // Taking the typed value as-is made the scale factor negative and mirrored the line
        // about its start point. Keep the sign the element already has.
        const sized = (want: number | undefined, cur: number) =>
            want !== undefined && Number.isFinite(want)
                ? (cur < 0 ? -1 : 1) * Math.max(1, Math.abs(want))
                : cur;
        const newW = sized(patch.width, el.width);
        const newH = sized(patch.height, el.height);
        const scaleX = el.width === 0 ? 1 : newW / el.width;
        const scaleY = el.height === 0 ? 1 : newH / el.height;
        updates.width = newW;
        updates.height = newH;
        if (scaleX !== 1 || scaleY !== 1) {
            if (el.points) { updates.points = scalePoints(el.points, scaleX, scaleY); updates.pointsEncoding = undefined; }
            if (el.pathAnchors) updates.pathAnchors = scalePathAnchors(el.pathAnchors as any, scaleX, scaleY) as any;
            if (el.pathSubpaths) updates.pathSubpaths = scalePathSubpaths(el.pathSubpaths as any, scaleX, scaleY) as any;
            if (el.eraseStrokes) updates.eraseStrokes = scaleEraseStrokes(el.eraseStrokes as any, scaleX, scaleY) as any;
            if ((el.type === 'text' || el.type === 'richtext') && el.fontSize) updates.fontSize = Math.max(8, el.fontSize * scaleY);
        }
    }

    // A curve's control points are ABSOLUTE, unlike its origin-relative points: map them
    // through the same move + scale about the element's origin, or the bend stays behind (#489).
    if (el.controlPoints?.length && (updates.x !== undefined || updates.y !== undefined || updates.width !== undefined || updates.height !== undefined)) {
        const nx = updates.x ?? el.x, ny = updates.y ?? el.y;
        const sx = el.width === 0 ? 1 : (updates.width ?? el.width) / el.width;
        const sy = el.height === 0 ? 1 : (updates.height ?? el.height) / el.height;
        updates.controlPoints = el.controlPoints.map(cp => ({ x: nx + (cp.x - el.x) * sx, y: ny + (cp.y - el.y) * sy }));
    }

    if (Object.keys(updates).length === 0) return;
    updateElement(id, updates, false);
    bumpDirtyRevision();
};

/**
 * Set (or clear) a custom stroke dash pattern on elements (on/off pixel lengths). An empty or
 * undefined array clears it, falling back to the element's `strokeStyle` preset. One undo entry.
 */
export const setStrokeDash = (ids: string[], pattern?: number[]) => {
    const targets = store.elements.filter(e => ids.includes(e.id));
    if (!targets.length) return;
    const clean = pattern ? pattern.filter(n => Number.isFinite(n) && n >= 0) : undefined;
    const val = clean && clean.length ? clean : undefined;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), () => ({ strokeDashArray: val }));
    bumpDirtyRevision();
};

// Last rigid transform applied to a selection, replayed by transformAgain (Ctrl+Shift+D).
// Recorded by duplicate (Ctrl+D) and arrow-key nudges.
interface LastTransform { dx: number; dy: number; angle?: number; pivotX?: number; pivotY?: number; }
let lastTransform: LastTransform | null = null;
export const recordTransform = (t: LastTransform) => { lastTransform = t; };

/**
 * Duplicate the selection, moved by (dx, dy): Ctrl+D (with a small nudge) and the right-drag
 * menu's Copy Here (with the drag's offset). Groups are copied as new groups, and connectors
 * and mind-map links between copied shapes are remapped to the copies. The copies become the
 * selection, and Transform Again (Ctrl+Shift+D) repeats the offset. One undo step. Returns the
 * new ids.
 */
export const duplicateSelectionBy = (dx: number, dy: number): string[] => {
    const selectedElements = store.elements.filter(el => store.selection.includes(el.id));
    if (selectedElements.length === 0) return [];
    pushToHistory();

    // Build ID mapping for elements and groups
    const idMap = new Map<string, string>();
    const groupMapping = new Map<string, string>();
    const batchIds = new Set<string>();

    selectedElements.forEach(el => {
        idMap.set(el.id, generateId(el.type, batchIds));
        el.groupIds?.forEach((gid: string) => {
            if (!groupMapping.has(gid)) groupMapping.set(gid, generateId('group', batchIds));
        });
    });

    // Merge group mappings into idMap for unified remapping
    groupMapping.forEach((newId, oldId) => idMap.set(oldId, newId));

    let newElements = selectedElements.map(el => ({
        ...el,
        id: idMap.get(el.id)!,
        x: el.x + dx,
        y: el.y + dy,
        groupIds: el.groupIds?.map((gid: string) => groupMapping.get(gid)!) ?? [],
        boundElements: el.boundElements ?? null,
        seed: Math.floor(Math.random() * 2147483647)
    }));

    // Remap bindings (connectors) and parent relationships (mindmap)
    newElements = remapElementBindings(newElements as any, idMap) as typeof newElements;

    setStore('elements', [...store.elements, ...newElements]);
    setStore('selection', newElements.map(el => el.id));
    recordTransform({ dx, dy });
    lastDuplicate = selectedElements.map(el => [el.id, idMap.get(el.id)!] as [string, string]);
    return newElements.map(el => el.id);
};

/** The last duplicate's [original id, copy id] pairs, for smart duplicate. */
let lastDuplicate: Array<[string, string]> | null = null;

/**
 * The offset smart duplicate would use: when the selection is exactly the last duplicate's
 * copies, and every copy sits the same distance from its original, that distance. Null
 * otherwise (the selection is something else, an original was deleted, or the copies were
 * moved by different amounts).
 */
export const smartDuplicateOffset = (): { dx: number; dy: number } | null => {
    const pairs = lastDuplicate;
    if (!pairs?.length || pairs.length !== store.selection.length) return null;
    const sel = new Set(store.selection);
    if (pairs.some(([, c]) => !sel.has(c))) return null;
    let d: { dx: number; dy: number } | null = null;
    for (const [s, c] of pairs) {
        const src = store.elements.find(e => e.id === s), copy = store.elements.find(e => e.id === c);
        if (!src || !copy) return null;
        const dx = copy.x - src.x, dy = copy.y - src.y;
        if (!d) d = { dx, dy };
        else if (Math.abs(d.dx - dx) > 1e-6 || Math.abs(d.dy - dy) > 1e-6) return null;
    }
    return d;
};

/**
 * Duplicate (Ctrl+D), smart: duplicate the selection, then move the copy where you want it, and
 * the next Ctrl+D puts a new copy the same distance further on (TraceDraw's and CorelDRAW's smart
 * duplicate). The first copy, or a copy of anything else, lands 20 screen px down and right.
 * One undo step. Returns the new ids.
 */
export const smartDuplicate = (): string[] => {
    const off = 20 / store.viewState.scale;
    const d = smartDuplicateOffset() ?? { dx: off, dy: off };
    return duplicateSelectionBy(d.dx, d.dy);
};

/**
 * Transform Again — clone the selection and replay the last recorded transform.
 * Duplicate (offset), then Ctrl+Shift+D repeatedly → a step-and-repeat array in
 * the same direction. Falls back to a default diagonal offset if nothing recorded.
 */
export const transformAgain = () => {
    if (store.selection.length === 0) return;
    const off = 20 / store.viewState.scale;
    const t = lastTransform ?? { dx: off, dy: off };
    const selIds = [...store.selection];
    pushToHistory();
    const newIds = cloneSelection(selIds, (clone, src) => {
        let nx = src.x + t.dx, ny = src.y + t.dy, ang = src.angle || 0;
        if (t.angle && t.pivotX != null && t.pivotY != null) {
            const moved = { ...src, x: nx, y: ny } as DrawingElement;
            const r = placeRotated(clone, moved, t.pivotX, t.pivotY, t.angle, true);
            return { ...r };
        }
        return { ...clone, x: nx, y: ny, angle: ang };
    });
    setStore('selection', newIds);
    bumpDirtyRevision();
};

/**
 * Load a template into the canvas
 * Clears existing content and loads template data
 */
export const loadTemplate = (templateData: {
    elements: DrawingElement[];
    layers: Layer[];
    viewState?: ViewState;
    gridSettings?: GridSettings;
    globalSettings?: GlobalSettings;
    canvasBackgroundColor?: string;
}) => {
    // Clear history and reset canvas
    clearHistory();

    // Load template data
    setStore({
        elements: templateData.elements,
        layers: templateData.layers,
        activeLayerId: templateData.layers[0]?.id || 'default-layer',
        viewState: templateData.viewState || { scale: 1, panX: 0, panY: 0 },
        gridSettings: templateData.gridSettings || store.gridSettings,
        globalSettings: templateData.globalSettings || store.globalSettings,
        canvasBackgroundColor: templateData.canvasBackgroundColor || store.canvasBackgroundColor,
        selection: []
    });
};

/**
 * Load a multi-slide PresentationTemplate into the canvas.
 * Converts template slides into a v4 SlideDocument and delegates to loadDocument().
 */
export const loadPresentationTemplate = (template: {
    slides: Array<{
        name: string;
        backgroundColor?: string;
        fillStyle?: string;
        gradientStops?: any[];
        gradientDirection?: number;
        elements: Partial<DrawingElement>[];
        transition?: SlideTransition;
        notes?: string;
    }>;
    palette?: { primary: string; secondary: string; accent: string; background: string; text: string };
}) => {
    const SLIDE_GAP = 2000;
    const allElements: DrawingElement[] = [];
    const slides: Slide[] = [];

    template.slides.forEach((slideTemplate, index) => {
        const spatialX = index * SLIDE_GAP;
        const spatialY = 0;

        // Offset elements to spatial position
        const slideElements = slideTemplate.elements.map(el => ({
            ...el,
            x: (el.x || 0) + spatialX,
            y: (el.y || 0) + spatialY,
        })) as DrawingElement[];

        allElements.push(...slideElements);

        slides.push({
            id: generateId('slide'),
            name: slideTemplate.name || `Slide ${index + 1}`,
            spatialPosition: { x: spatialX, y: spatialY },
            dimensions: { width: 1920, height: 1080 },
            order: index,
            backgroundColor: slideTemplate.backgroundColor || template.palette?.background || '',
            fillStyle: (slideTemplate.fillStyle as any) || undefined,
            gradientStops: slideTemplate.gradientStops || undefined,
            gradientDirection: slideTemplate.gradientDirection || undefined,
            transition: slideTemplate.transition || { ...DEFAULT_SLIDE_TRANSITION },
            ...(slideTemplate.notes?.trim() && { notes: slideTemplate.notes }),
        });
    });

    const doc = {
        version: 4,
        metadata: { name: 'Presentation', docType: 'slides' as const },
        elements: allElements,
        layers: [{ id: 'default-layer', name: 'Layer 1', visible: true, locked: false, opacity: 1, order: 0, backgroundColor: 'transparent' }],
        slides,
        globalSettings: {},
    };
    loadDocument(doc);
};

/**
 * Load a Canva-style design template: fixed page size, one frame per page,
 * loaded as a `design` document.
 */
export const loadDesignTemplate = (template: {
    metadata?: { name?: string };
    pageSize: { width: number; height: number };
    pages: Array<{
        name: string;
        backgroundColor?: string;
        fillStyle?: string;
        gradientStops?: any[];
        gradientDirection?: number;
        elements: Partial<DrawingElement>[];
    }>;
}) => {
    const { width: pw, height: ph } = template.pageSize;
    const gap = 80;
    const allElements: DrawingElement[] = [];
    const slides: Slide[] = [];

    template.pages.forEach((pageTemplate, index) => {
        const spatialX = index * (pw + gap);

        const pageElements = pageTemplate.elements.map(el => ({
            ...el,
            x: (el.x || 0) + spatialX,
            y: el.y || 0,
        })) as DrawingElement[];
        allElements.push(...pageElements);

        slides.push({
            id: generateId('slide'),
            name: pageTemplate.name || `Page ${index + 1}`,
            spatialPosition: { x: spatialX, y: 0 },
            dimensions: { width: pw, height: ph },
            order: index,
            backgroundColor: pageTemplate.backgroundColor || '',
            fillStyle: (pageTemplate.fillStyle as any) || undefined,
            gradientStops: pageTemplate.gradientStops || undefined,
            gradientDirection: pageTemplate.gradientDirection || undefined,
            transition: { ...DEFAULT_SLIDE_TRANSITION },
        });
    });

    loadDocument({
        version: 4,
        metadata: { name: template.metadata?.name || 'Design', docType: 'design' as const },
        elements: allElements,
        layers: [{ id: 'default-layer', name: 'Layer 1', visible: true, locked: false, opacity: 1, order: 0, backgroundColor: 'transparent' }],
        slides,
        globalSettings: {},
    });
};


export const toggleCollapse = (id: string) => {
    const el = store.elements.find(e => e.id === id);
    if (el) {
        updateElement(id, { isCollapsed: !el.isCollapsed }, true);
        relayoutMindmap(id, { animate: true });
    }
};

export const setParent = (childId: string, parentId: string | null) => {
    const oldParentId = store.elements.find(e => e.id === childId)?.parentId ?? null;
    updateElement(childId, { parentId }, true);
    // Reflow the destination tree; the source tree only animates if it's the same
    // tree (single shared animation channel), else snap it tidy without animation.
    const newRoot = findMindmapRoot(parentId ?? childId);
    relayoutMindmap(newRoot, { animate: true });
    if (oldParentId) {
        const oldRoot = findMindmapRoot(oldParentId);
        if (oldRoot !== newRoot) relayoutMindmap(oldRoot, { animate: false });
    }
};

export const clearParent = (id: string) => {
    updateElement(id, { parentId: null }, true);
};
/**
 * Core layout pass: build the tree from `rootId`, run the chosen strategy, write
 * positions, and refresh bound connectors. Does NOT push history or toast — that's
 * the caller's job — so it can be reused by paste/auto-clean paths.
 */
/** Run the chosen layout strategy and collect target updates (no store mutation). */
export const computeMindmapLayout = (rootId: string, direction: LayoutDirection, skipCollapsed = false): Map<string, Partial<DrawingElement>> | null => {
    const engine = new MindmapLayoutEngine({
        hSpacing: store.globalSettings.mindmapSpacing,
        vSpacing: Math.round((store.globalSettings.mindmapSpacing ?? 100) * 0.4),
        leafGap: store.globalSettings.mindmapLeafSpacing,
    });
    const tree = engine.buildTree(rootId, store.elements, undefined, skipCollapsed);
    if (!tree) return null;

    if (direction === 'balanced') {
        engine.layoutBalanced(tree);
    } else if (direction.startsWith('horizontal')) {
        engine.layoutHorizontal(tree, direction === 'horizontal-right' ? 'right' : 'left');
    } else if (direction.startsWith('vertical')) {
        engine.layoutVertical(tree, direction === 'vertical-down' ? 'down' : 'up');
    } else if (direction === 'radial') {
        engine.layoutRadial(tree);
    }
    return engine.getUpdates(tree, store.elements);
};

/**
 * Re-route the branches attached to the nodes that just moved.
 *
 * Scoped to `movedIds` on purpose: this runs once per frame of the reflow animation, and
 * unscoped it walked every element in the DOCUMENT and re-routed every bound line it found —
 * so reflowing a 20-node map inside a 500-object drawing re-solved hundreds of unrelated
 * connectors eleven times over. Pass the ids being laid out; omit only for a full sweep.
 */
const refreshMindmapConnectors = (movedIds?: ReadonlySet<string>) => {
    for (const el of store.elements) {
        if (el.type !== 'organicBranch' && el.type !== 'arrow' && el.type !== 'line') continue;
        if (!el.startBinding && !el.endBinding) continue;
        if (movedIds) {
            const from = el.startBinding?.elementId, to = el.endBinding?.elementId;
            if (!(from && movedIds.has(from)) && !(to && movedIds.has(to))) continue;
        }
        refreshBoundLine(el.id, () => store.elements, (id, upd) => updateElement(id, upd, false));
    }
};

const applyMindmapUpdates = (updates: Map<string, Partial<DrawingElement>>) => {
    setStore("elements", store.elements.map(el => updates.has(el.id) ? { ...el, ...updates.get(el.id) } : el));
    refreshMindmapConnectors(new Set(updates.keys()));
};

export const layoutMindmapTree = (rootId: string, direction: LayoutDirection) => {
    const updates = computeMindmapLayout(rootId, direction);
    if (!updates) return false;
    applyMindmapUpdates(updates);
    return true;
};

/** Walk parentId up to the topmost ancestor (the mindmap root). */
const findMindmapRoot = (id: string): string => {
    let cur = store.elements.find(e => e.id === id);
    let guard = 0;
    while (cur?.parentId && guard++ < 1000) {
        const p = store.elements.find(e => e.id === cur!.parentId);
        if (!p) break;
        cur = p;
    }
    return cur?.id ?? id;
};

const resolveMindmapDirection = (rootId: string): LayoutDirection => {
    const root = store.elements.find(e => e.id === rootId);
    return (root?.mindmapDir as LayoutDirection) || store.globalSettings.mindmapLayoutDirection || 'balanced';
};

// Single in-flight reflow animation; a new mutation cancels and retargets it.
let reflowRaf: number | null = null;
const cancelReflowAnim = () => {
    if (reflowRaf != null && typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(reflowRaf);
    reflowRaf = null;
};

/**
 * Auto-reflow the mindmap tree containing `nodeId` into a tidy layout. Gated by
 * the `mindmapAutoLayout` setting. Collapsed subtrees are treated as leaves so
 * collapsing frees space. Animates positions (~180ms ease-out) unless disabled,
 * reduced-motion is set, or there's no rAF. Does NOT push history — the caller's
 * mutation already did.
 */
export const relayoutMindmap = (nodeId: string, opts: { animate?: boolean } = {}) => {
    if (store.globalSettings.mindmapAutoLayout === false) return;
    const rootId = findMindmapRoot(nodeId);
    const updates = computeMindmapLayout(rootId, resolveMindmapDirection(rootId), true);
    if (!updates) return;

    const animate = opts.animate !== false
        && store.globalSettings.reducedMotion !== true
        && typeof requestAnimationFrame !== 'undefined';

    if (!animate) { applyMindmapUpdates(updates); return; }

    cancelReflowAnim();
    const from = new Map<string, { x: number; y: number }>();
    for (const [id] of updates) {
        const el = store.elements.find(e => e.id === id);
        if (el) from.set(id, { x: el.x, y: el.y });
    }
    const start = performance.now();
    const DUR = 180;
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const moved = new Set(updates.keys());
    const step = (now: number) => {
        const t = Math.min(1, (now - start) / DUR);
        const e = ease(t);
        setStore("elements", store.elements.map(el => {
            const target = updates.get(el.id);
            const f = from.get(el.id);
            if (!target || !f) return el;
            if (t >= 1) return { ...el, ...target }; // snap to exact target (+ any non-position props)
            return { ...el, x: f.x + ((target.x as number) - f.x) * e, y: f.y + ((target.y as number) - f.y) * e };
        }));
        refreshMindmapConnectors(moved);
        reflowRaf = t < 1 ? requestAnimationFrame(step) : null;
    };
    reflowRaf = requestAnimationFrame(step);
};

/** True when `el` sits in a collapsible hierarchy — it has a parent, or real (non-branch) children. */
const isHierarchyNode = (el: DrawingElement): boolean =>
    !!el.parentId || mindmapChildren(el.id, store.elements).length > 0;

/**
 * Grow a mind-map node so its label fits, then reflow the tree around the new size.
 *
 * A child inherits its parent's width and height verbatim (`addChildNode`), and nothing
 * re-measured after that — container text is centred and NOT clipped, so a label longer than
 * the inherited box simply spilled out over the branch lines and the neighbouring nodes.
 *
 * Deliberately grow-only, and height-first: the box keeps the width it was given (so a branch
 * stays a tidy column of same-width nodes) and gains height for the extra wrapped lines,
 * widening only when a single unbreakable word cannot fit. Shrinking back would fight the
 * user every time they shortened a label, and `autoResize` already exists for anyone who
 * wants true text-sized boxes.
 */
export const fitMindmapNodeToText = (id: string) => {
    const el = store.elements.find(e => e.id === id);
    if (!el || el.autoResize || !isHierarchyNode(el)) return;
    const text = el.containerText || '';
    if (!text.trim()) return;

    const factor = inscribedTextFactor(el.type) || 1;
    const metrics = measureContainerText(getMeasurementRenderer(), el, text, containerTextAvailableWidth(el));
    // `padding` mirrors RenderPipeline.renderContainerText's 10px on each side.
    const width = Math.max(el.width, Math.ceil(metrics.textWidth / factor) + 20);
    const height = Math.max(el.height, Math.ceil(metrics.textHeight / factor) + 20);
    if (width === el.width && height === el.height) return;

    updateElement(id, { width, height }, false);
    relayoutMindmap(id, { animate: true });
};

/**
 * Reorder a node within its sibling row.
 *
 * The layout takes each node's children in store-array order (`buildTree` filters, it doesn't
 * sort), so the sequence a branch reads in is the element order — and until now nothing could
 * change it. Dragging a node past a sibling looked like it worked and then snapped back on the
 * next reflow, because the drag moves coordinates and the order lives somewhere else.
 *
 * Swapping just the two node elements in place is deliberate: descendants are collected by
 * `parentId`, so a node's array position only ever orders it against its OWN siblings, and
 * leaving the rest of the array alone keeps every other element's z-order untouched.
 */
export const swapMindmapSiblings = (aId: string, bId: string): boolean => {
    if (aId === bId) return false;
    const a = store.elements.find(e => e.id === aId);
    const b = store.elements.find(e => e.id === bId);
    if (!a || !b || !a.parentId || a.parentId !== b.parentId) return false;

    const i = store.elements.findIndex(e => e.id === aId);
    const j = store.elements.findIndex(e => e.id === bId);
    if (i < 0 || j < 0) return false;

    pushToHistory();
    const next = [...store.elements];
    [next[i], next[j]] = [next[j], next[i]];
    setStore('elements', next);
    relayoutMindmap(aId, { animate: true });
    return true;
};

/**
 * Move a node one place `earlier` or `later` in its sibling sequence. Sequence, not screen
 * direction — which way that reads depends on the layout (top-to-bottom in a horizontal map,
 * left-to-right in a vertical one, clockwise in a radial one), so callers that mean a screen
 * direction should resolve the neighbour with `mindmapSiblingInDirection` and call
 * `swapMindmapSiblings` instead. Returns false at the ends of the row, and for a root.
 */
export const moveMindmapNode = (id: string, direction: 'earlier' | 'later'): boolean => {
    const el = store.elements.find(e => e.id === id);
    if (!el?.parentId) return false;
    const siblings = mindmapChildren(el.parentId, store.elements);
    const idx = siblings.findIndex(s => s.id === id);
    const neighbour = siblings[direction === 'earlier' ? idx - 1 : idx + 1];
    if (!neighbour) return false;
    return swapMindmapSiblings(id, neighbour.id);
};

/**
 * Focus mode: show one branch and dim the rest of the canvas to 12%.
 *
 * The toggle has existed since Shift+F shipped, but only as a `setStore('focusBranchId', …)`
 * written inline in three places, which is why the surrounding behaviour was missing: entering
 * focus didn't move the view (so a branch off-screen stayed off-screen), nothing said you were
 * in focus mode or how to leave, and a focus id left pointing at a deleted node dimmed the
 * whole canvas with no visible cause. One action now owns all of it.
 *
 * NOT a document edit — no history entry, nothing written to any element — so it can't be
 * saved into a file or undone into a half-state.
 */
export const setFocusBranch = (id: string | null): boolean => {
    const next = id && store.elements.some(e => e.id === id) ? id : null;
    if (next === store.focusBranchId) return false;
    setStore('focusBranchId', next);
    if (next) {
        setStore('selection', [next]);
        zoomToFit([next, ...getDescendants(next, store.elements).map(d => d.id)]);
        showToast('Focus mode — press Esc or Shift+F to show the whole map', 'info', 3500);
    } else {
        zoomToFit();
    }
    return true;
};

/**
 * Spotlight `ids` — dim everything else to 12% to put the emphasis on them.
 *
 * For presenting and for explainer scripts: the equivalent of pointing at one thing and letting
 * the rest of the slide recede. Pass null or [] to clear. Ids that no longer resolve clear the
 * spotlight rather than dimming the whole canvas, the same fail-OFF rule focus mode uses — a
 * filter derived from an id has to be asked what it does when the id is gone.
 *
 * NOT a document edit (no history, nothing written to an element) and NOT a hit-testing change:
 * dimmed elements stay clickable, because a spotlight is emphasis rather than a working mode.
 */
export const setSpotlight = (ids: readonly string[] | null): boolean => {
    const next = (ids ?? []).filter(id => store.elements.some(e => e.id === id));
    const same = next.length === store.spotlightIds.length
        && next.every((id, i) => id === store.spotlightIds[i]);
    if (same) return false;
    setStore('spotlightIds', next);
    bumpDirtyRevision();
    return true;
};

/** Spotlight the current selection, or clear the spotlight if one is already on. */
export const toggleSpotlight = (): boolean => {
    if (store.spotlightIds.length > 0) return setSpotlight(null);
    if (store.selection.length === 0) {
        showToast('Select something to spotlight it', 'info', 2500);
        return false;
    }
    return setSpotlight([...store.selection]);
};

/** Shift+F: focus the selected branch, or leave focus if already in it. */
export const toggleFocusBranch = (): boolean => {
    if (store.focusBranchId) return setFocusBranch(null);
    if (store.selection.length !== 1) {
        showToast('Select one mind-map node to focus its branch', 'info', 2500);
        return false;
    }
    const el = store.elements.find(e => e.id === store.selection[0]);
    if (!el || !isHierarchyNode(el)) {
        showToast('Focus mode needs a node with a parent or children', 'info', 2500);
        return false;
    }
    return setFocusBranch(el.id);
};

export const reorderMindmap = (rootId: string, direction: LayoutDirection) => {
    if (!store.elements.some(e => e.id === rootId)) return;
    pushToHistory();
    updateElement(rootId, { mindmapDir: direction }, false); // remember the choice for auto-reflow
    if (layoutMindmapTree(rootId, direction)) {
        showToast(`Mindmap layout updated (${direction})`, 'success');
    }
};

/**
 * Explain an empty pathfinder result instead of just reporting one.
 *
 * "Pathfinder: empty result" is technically true and practically useless — it reads as a
 * failure when the operation is usually behaving correctly (an intersection of shapes
 * that don't overlap really is empty). Every one of these cases has an obvious fix, so
 * say which one applies.
 */
/** The engine threw on these shapes even after the snapped retry (see `clipMultiPolys`).
 *  Distinct from an empty result: the shapes may well overlap; we just couldn't compute it. */
const BOOLEAN_FAILED = "Couldn't combine these shapes: the geometry engine failed on them. Nothing was changed. Try Simplify on the shapes, or nudge one slightly, and run it again.";

const emptyResultReason = (els: DrawingElement[], op: BooleanOp): string => {
    // Lines and arrows flatten to zero polygons — there's no area to combine. The
    // engine needs two inputs WITH area, so even one stray line in an otherwise fine
    // selection is enough to empty the result; say which objects are the problem.
    const areaLess = els.filter(e => elementToMultiPolygon(e).length === 0);
    if (areaLess.length) {
        const kinds = [...new Set(areaLess.map(e => e.type))].join(', ');
        return areaLess.length === els.length
            ? `Pathfinder needs filled shapes — ${kinds} have no area. Outline the strokes first (Object → Outline Stroke).`
            : `Pathfinder ignored ${areaLess.length} object(s) with no area (${kinds}) and had too few shapes left to combine.`;
    }
    switch (op) {
        case 'intersect':
            return "Intersect: those shapes don't overlap, so there's no shared area to keep";
        case 'subtract':
            return 'Subtract: the front shape covers the one behind completely — nothing left to keep';
        case 'exclude':
            return 'Exclude: those shapes overlap exactly, so everything cancels out';
        default:
            return 'Pathfinder: nothing to combine — the selection has no filled area';
    }
};

/**
 * Pathfinder boolean op (union/subtract/intersect/exclude) over ≥2 selected elements.
 * Flattens each to polygons, runs the op (subtract = backmost minus the rest, in
 * z-order), replaces the inputs with the result `path`(s), and selects them.
 * Returns the new element ids.
 */
export const applyPathfinder = (ids: string[], op: BooleanOp): string[] => {
    const els = store.elements.filter(e => ids.includes(e.id));
    if (els.length < 2) return [];
    // Back → front (store order) so subtract is deterministic ("minus front").
    els.sort((a, b) => store.elements.indexOf(a) - store.elements.indexOf(b));

    const { polys, failed, trace } = runBooleanOpDetailed(els, op);
    if (failed) { showToast(BOOLEAN_FAILED, 'error', 6000); return []; }
    if (polys.length === 0) { showToast(emptyResultReason(els, op), 'info', 4000); return []; }

    // Illustrator convention: the result inherits the FRONTMOST object's appearance
    // for union/intersect/exclude. For "minus front" (subtract) the backmost shape is the
    // one that survives, so it keeps its own appearance.
    const base = op === 'subtract' ? els[0] : els[els.length - 1];
    const created: DrawingElement[] = [];
    const batchIds = new Set<string>();
    for (const poly of polys) {
        const path = buildPathFromPoly(poly, {
            strokeColor: base.strokeColor,
            backgroundColor: base.backgroundColor,
            fillStyle: base.fillStyle,
            strokeWidth: base.strokeWidth,
            strokeStyle: base.strokeStyle,
            renderStyle: base.renderStyle,
            opacity: base.opacity,
            roughness: base.roughness,
            layerId: base.layerId,
        }, undefined, batchIds, false, trace);
        if (path) created.push(path);
    }
    if (created.length === 0) return [];

    pushToHistory();
    replaceElementsPreservingOrder(ids, created, created.map(c => c.id));
    showToast(`Pathfinder: ${op}`, 'success');
    return created.map(c => c.id);
};

export type RegionPathfinderOp = 'divide' | 'trim' | 'merge' | 'crop' | 'outline';

/**
 * Illustrator "Pathfinders" (region ops) over ≥2 selected shapes, built on the atomic-face
 * engine (`computeShapeFaces`). Back→front z-order; each face is coloured by the frontmost
 * shape covering it.
 *   • divide  — every overlap region becomes its own path
 *   • trim    — hidden (covered) parts removed; one path per shape, same colours NOT merged
 *   • merge   — like trim, but adjacent same-fill shapes fuse into one path
 *   • crop    — keep only what lies inside the FRONTMOST shape; that shape is discarded
 *   • outline — region boundaries become strokes (no fill)
 */
export const applyPathfinderRegion = (ids: string[], op: RegionPathfinderOp): string[] => {
    const els = store.elements.filter(e => ids.includes(e.id));
    if (els.length < 2) { showToast('Pathfinder: select 2+ shapes', 'info'); return []; }
    if (els.length > 8) { showToast('Pathfinder: region ops support up to 8 shapes', 'info'); return []; }
    els.sort((a, b) => store.elements.indexOf(a) - store.elements.indexOf(b));   // back → front
    const faces = computeShapeFaces(els);
    if (!faces.length) { showToast('Pathfinder: empty result', 'info'); return []; }

    const top = (subset: number[]) => Math.max(...subset);
    const styleOf = (i: number): Partial<DrawingElement> => {
        const b = els[i];
        return { strokeColor: b.strokeColor, backgroundColor: b.backgroundColor, fillStyle: b.fillStyle, strokeWidth: b.strokeWidth, strokeStyle: b.strokeStyle, renderStyle: b.renderStyle, opacity: b.opacity, roughness: b.roughness, layerId: b.layerId };
    };
    const created: DrawingElement[] = [];
    const batchIds = new Set<string>();
    const emit = (region: any, styleIdx: number, overrides?: Partial<DrawingElement>) => {
        for (const poly of region) { const p = buildPathFromPoly(poly, { ...styleOf(styleIdx), ...overrides }, undefined, batchIds, false, faces[0].trace); if (p) created.push(p); }
    };

    if (op === 'divide') {
        for (const f of faces) emit(f.region, top(f.subset));
    } else if (op === 'outline') {
        for (const f of faces) { const ti = top(f.subset); const col = (els[ti].backgroundColor && els[ti].backgroundColor !== 'transparent') ? els[ti].backgroundColor : els[ti].strokeColor; emit(f.region, ti, { backgroundColor: 'transparent', fillStyle: 'solid', strokeColor: col || '#000000', strokeWidth: Math.max(2, els[ti].strokeWidth || 2) }); }
    } else if (op === 'crop') {
        const cropIdx = els.length - 1;                              // frontmost = crop mask
        for (const f of faces) {
            if (!f.subset.includes(cropIdx)) continue;               // outside the crop → drop
            const under = f.subset.filter(i => i !== cropIdx);
            if (!under.length) continue;                             // only the crop shape → drop
            emit(f.region, Math.max(...under));                      // colour by topmost underlying shape
        }
    } else { // trim | merge
        const groups = new Map<string, { idx: number; faces: ShapeFace[] }>();
        for (const f of faces) {
            const ti = top(f.subset);
            const key = op === 'merge' ? `${els[ti].backgroundColor || ''}|${els[ti].fillStyle || ''}` : String(ti);
            const g = groups.get(key) || { idx: ti, faces: [] };
            g.idx = ti; g.faces.push(f); groups.set(key, g);
        }
        for (const g of groups.values()) { const region = unionFaces(g.faces); for (const poly of region) { const p = buildPathFromPoly(poly, styleOf(g.idx), undefined, batchIds, false, faces[0].trace); if (p) created.push(p); } }
    }

    if (!created.length) { showToast('Pathfinder: empty result', 'info'); return []; }
    pushToHistory();
    replaceElementsPreservingOrder(ids, created, created.map(c => c.id));
    showToast(`Pathfinder: ${op}`, 'success');
    return created.map(c => c.id);
};

/**
 * Decompose the selected shapes into atomic faces (the maximal regions bounded by a
 * unique subset of the shapes) for the face-level Shape Builder. Exposed so the overlay
 * can hit-test and highlight individual faces as the user drags. Returns [] when the
 * selection is too small/large to decompose (caller falls back to whole-shape union).
 */
export const getShapeFaces = (ids: string[]): ShapeFace[] => {
    const els = store.elements.filter(e => ids.includes(e.id));
    if (els.length < 2) return [];
    if (els.length > 8) showToast('Shape Builder: face mode is limited to 8 shapes — merging whole shapes', 'info');
    els.sort((a, b) => store.elements.indexOf(a) - store.elements.indexOf(b));
    return computeShapeFaces(els);
};

/**
 * Commit a face-level Shape Builder gesture. `touchedKeys` are the face keys the user
 * painted over. mode 'merge' fuses the touched faces into one path and keeps every other
 * face as its own path (Illustrator decomposes the artwork into faces on build); mode
 * 'delete' drops the touched faces and keeps the rest — this is how you carve a notch or
 * punch the overlap lens out. The original shapes are replaced by the resulting faces.
 */
export const commitShapeBuilderFaces = (ids: string[], touchedKeys: string[], mode: 'merge' | 'delete'): string[] => {
    const els = store.elements.filter(e => ids.includes(e.id));
    if (els.length < 2) return [];
    els.sort((a, b) => store.elements.indexOf(a) - store.elements.indexOf(b));
    const faces = computeShapeFaces(els);
    if (!faces.length || !touchedKeys.length) return [];
    const touchedSet = new Set(touchedKeys);
    const touched = faces.filter(f => touchedSet.has(f.key));
    const untouched = faces.filter(f => !touchedSet.has(f.key));
    if (!touched.length) return [];

    // Each face is coloured by the TOPMOST shape covering it, which is what Illustrator does and
    // what this file's own applyPathfinderRegion already did. Shape Builder instead handed every
    // face `els[0]` — the BACKMOST shape's appearance — so a merge repainted the untouched parts
    // of the artwork with the wrong fill and the result read as having moved or changed shape
    // (reported by Anshika, Sep 2026).
    const topOf = (subset: number[]) => Math.max(...subset);
    const styleOf = (i: number): Partial<DrawingElement> => {
        const b = els[i];
        return {
            strokeColor: b.strokeColor, backgroundColor: b.backgroundColor,
            fillStyle: b.fillStyle, strokeWidth: b.strokeWidth, strokeStyle: b.strokeStyle,
            renderStyle: b.renderStyle, opacity: b.opacity, roughness: b.roughness, layerId: b.layerId,
        };
    };
    const created: DrawingElement[] = [];
    const batchIds = new Set<string>();
    const polysToPaths = (mp: { length: number }[], st: Partial<DrawingElement>) => {
        for (const poly of mp as Poly[]) {
            const p = buildPathFromPoly(poly, st, undefined, batchIds, false, faces[0].trace);
            if (p) created.push(p);
        }
    };
    if (mode === 'merge') {
        // The fused region takes the topmost appearance among the faces the user painted over.
        const mergedStyle = styleOf(topOf(touched.flatMap(f => f.subset)));
        polysToPaths(unionFaces(touched), mergedStyle);              // fused region as one path (per disjoint piece)
        for (const f of untouched) polysToPaths(f.region, styleOf(topOf(f.subset))); // remaining faces keep their own look
    } else {
        for (const f of untouched) polysToPaths(f.region, styleOf(topOf(f.subset))); // drop the touched faces (carve)
    }
    if (!created.length) {
        // Everything was deleted (e.g. merge-delete consumed all faces) — just remove originals.
        pushToHistory();
        setStore('elements', list => list.filter(e => !ids.includes(e.id)));
        setStore('selection', []);
        showToast('Shape Builder: removed', 'success');
        return [];
    }
    pushToHistory();
    replaceElementsPreservingOrder(ids, created, created.map(c => c.id));
    showToast(mode === 'merge' ? 'Shape Builder: merged' : 'Shape Builder: deleted', 'success');
    return created.map(c => c.id);
};

/**
 * Magic Wand — select every (unlocked, visible) element sharing the reference element's
 * fill colour, or stroke, or both. Reference defaults to the first selected element.
 */
export type SelectSimilarMatch =
    'fill' | 'stroke' | 'both' | 'fontFamily' | 'fontSize' | 'opacity' | 'strokeWidth' | 'type';

export const selectSimilar = (refId?: string, match: SelectSimilarMatch = 'fill'): string[] => {
    const ref = store.elements.find(e => e.id === (refId ?? store.selection[0]));
    if (!ref) { showToast('Magic Wand: select an element first', 'info'); return []; }
    const fillEq = (e: DrawingElement) => (e.backgroundColor || '') === (ref.backgroundColor || '');
    const strokeEq = (e: DrawingElement) => (e.strokeColor || '') === (ref.strokeColor || '');
    const preds: Record<SelectSimilarMatch, (e: DrawingElement) => boolean> = {
        fill: fillEq,
        stroke: strokeEq,
        both: (e) => fillEq(e) && strokeEq(e),
        // "Select > Same": match a single attribute (Illustrator's submenu).
        fontFamily: (e) => (e.fontFamily || '') === (ref.fontFamily || ''),
        fontSize: (e) => (e.fontSize ?? -1) === (ref.fontSize ?? -1),
        opacity: (e) => (e.opacity ?? 100) === (ref.opacity ?? 100),
        strokeWidth: (e) => (e.strokeWidth ?? 0) === (ref.strokeWidth ?? 0),
        type: (e) => e.type === ref.type,
    };
    const pred = preds[match] ?? fillEq;
    const hidden = new Set(store.layers.filter(l => !l.visible).map(l => l.id));
    const ids = store.elements.filter(e => !e.locked && !hidden.has(e.layerId!) && pred(e)).map(e => e.id);
    setStore('selection', ids);
    showToast(`Magic Wand: ${ids.length} similar`, 'success');
    return ids;
};

/**
 * Distort & Transform — apply Pucker/Bloat, Twirl, Zig-Zag, Crystallize or Roughen to the
 * selected shapes' outlines, replacing each with a distorted `path` (Illustrator's Effect →
 * Distort & Transform). `params` are Illustrator's dialog parameters (see DistortParams); a bare
 * number is the pre-dialog API's 0..1 strength and is mapped per shape (legacyDistortParams).
 *
 * `opts.preview` = the Distort dialog's live preview: no undo step, no toast. The dialog restores
 * its snapshot before each preview and before the final apply, so the commit is ONE undo step.
 */
export const applyDistort = (ids: string[], kind: DistortKind, params: number | DistortParams = {}, opts: { preview?: boolean } = {}): string[] => {
    const els = store.elements.filter(e => ids.includes(e.id));
    if (!els.length) { if (!opts.preview) showToast('Distort: select a shape', 'info'); return []; }
    const created: DrawingElement[] = [];
    const consumed: string[] = [];
    const batchIds = new Set<string>();
    for (const el of els) {
        const mp = elementToMultiPolygon(el);
        if (!mp.length) continue;
        consumed.push(el.id);
        const style: Partial<DrawingElement> = {
            strokeColor: el.strokeColor, backgroundColor: el.backgroundColor, fillStyle: el.fillStyle,
            strokeWidth: el.strokeWidth, strokeStyle: el.strokeStyle, renderStyle: el.renderStyle,
            opacity: el.opacity, roughness: el.roughness, layerId: el.layerId,
        };
        for (const poly of mp) {
            const prm = typeof params === 'number' ? legacyDistortParams(kind, params, ringDiagonal(poly[0] ?? [])) : params;
            // 'smooth' points: Catmull-Rom through the distorted outline (any eps > 0 selects it;
            // this one is small enough to simplify nothing).
            const smooth = prm.points === 'smooth' || (prm.points === undefined && (kind === 'bloat' || kind === 'roughen'));
            const path = buildPathFromPoly(distortPoly(poly, kind, prm), style, smooth ? 0.01 : undefined, batchIds);
            if (path) created.push(path);
        }
    }
    if (!created.length) { if (!opts.preview) showToast('Distort: nothing to distort', 'info'); return []; }
    if (!opts.preview) pushToHistory();
    replaceElementsPreservingOrder(consumed, created, created.map(c => c.id));
    if (!opts.preview) showToast(`Distort: ${kind}`, 'success');
    return created.map(c => c.id);
};

// ── Effect dialog preview session ────────────────────────────────────────────
//
// The Distort and Scribble dialogs preview on the REAL elements, so what you see is exactly what
// OK produces, in whichever render style the shape uses. A session snapshots the element array
// (the raw objects, not copies: they are not mutated, only replaced) and the selection; every
// preview restores that snapshot first and applies with `preview: true` (no undo step). OK
// restores once more and applies for real, so it is a single undo step; Cancel just restores.

let effectPreview: { elements: DrawingElement[]; selection: string[] } | null = null;

export const beginEffectPreview = () => {
    effectPreview = { elements: unwrap(store.elements).slice(), selection: [...store.selection] };
};
const restoreEffectPreview = () => {
    if (!effectPreview) return;
    const snap = effectPreview;
    batch(() => {
        setStore('elements', snap.elements.slice());
        setStore('selection', snap.selection.slice());
    });
};
/** Show `run` applied to the snapshot (restoring any previous preview first). */
export const previewEffect = (run: () => void) => {
    if (!effectPreview) beginEffectPreview();
    restoreEffectPreview();
    run();
};
/** End the session: restore, then (on commit) apply for real as one undo step. */
export const endEffectPreview = (commit?: () => void) => {
    restoreEffectPreview();
    effectPreview = null;
    commit?.();
};
export const isEffectPreviewActive = () => effectPreview !== null;

/** Distort dialog target: which effect, on what. Null when closed. */
export const openDistortDialog = (kind: DistortKind | 'scribble', ids = [...store.selection]) => {
    if (!ids.length) { showToast(kind === 'scribble' ? 'Scribble: select an object' : 'Distort: select a shape', 'info'); return; }
    setStore('effectDialog', { kind, ids });
};
export const closeDistortDialog = () => setStore('effectDialog', null);

/**
 * Convert shapes to editable vector `path` elements in place (same id, z-order, style,
 * and connector bindings preserved). Skips elements that are already paths or have no
 * convertible geometry. Returns the converted ids.
 */
export const convertToPath = (ids: string[], opts: { silent?: boolean } = {}): string[] => {
    const anchorsById = new Map<string, ReturnType<typeof shapeToPath>>();
    for (const el of store.elements) {
        if (ids.includes(el.id) && el.type !== 'path') {
            const r = shapeToPath(el);
            if (r) anchorsById.set(el.id, r);
        }
    }
    if (anchorsById.size === 0) return [];

    // `silent` = called as the first half of a bigger op (e.g. Simplify auto-converting
    // a pencil stroke). The caller owns the history entry, the selection and the toast,
    // so this must not push a second undo step or steal the selection.
    if (!opts.silent) pushToHistory();

    // Stroke-only decoration the shape's renderer draws but its fill geometry doesn't carry
    // — a database's cap, a predefined-process's bars. Emitted as SIBLING paths rather than
    // extra subpaths of the body: subpaths fill even-odd, so a cap folded into the body ring
    // would punch a hole in the lid. Only for the user-facing conversion; the silent one is
    // the first half of another operation and must return exactly one element per input.
    const decorations: DrawingElement[] = [];
    if (!opts.silent) {
        const batchIds = new Set<string>();
        for (const el of store.elements) {
            if (!anchorsById.has(el.id)) continue;
            for (const sp of shapeDecorationSubpaths(el)) {
                let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
                for (const a of sp.anchors) {
                    for (const [hx, hy] of [
                        [a.x, a.y],
                        [a.x + (a.outX ?? 0), a.y + (a.outY ?? 0)],
                        [a.x + (a.inX ?? 0), a.y + (a.inY ?? 0)],
                    ]) {
                        minX = Math.min(minX, hx); minY = Math.min(minY, hy);
                        maxX = Math.max(maxX, hx); maxY = Math.max(maxY, hy);
                    }
                }
                const dw = Math.max(1, maxX - minX), dh = Math.max(1, maxY - minY);
                // A rotated parent turns about ITS centre; the decoration has a smaller box and
                // therefore a different centre, so keeping the same angle is not enough —
                // its centre has to be carried around the parent's first, or the cap lands
                // beside the barrel instead of on it.
                let dx = el.x + minX, dy = el.y + minY;
                if (el.angle) {
                    const c = rotatePoint(
                        dx + dw / 2, dy + dh / 2,
                        el.x + el.width / 2, el.y + el.height / 2, el.angle,
                    );
                    dx = c.x - dw / 2; dy = c.y - dh / 2;
                }
                decorations.push({
                    ...el,
                    id: generateId('path', batchIds),
                    type: 'path',
                    x: dx, y: dy, width: dw, height: dh,
                    pathAnchors: sp.anchors.map(a => ({ ...a, x: a.x - minX, y: a.y - minY })),
                    pathClosed: sp.closed,
                    // Decoration is a line the renderer STROKED — filling it would paint a
                    // disc over the lid it is supposed to outline.
                    backgroundColor: 'transparent',
                    text: undefined, containerText: undefined,
                    pathSubpaths: undefined, points: undefined, controlPoints: undefined,
                } as DrawingElement);
            }
        }
    }

    setStore('elements', list => {
        const converted = list.map(el => {
            const r = anchorsById.get(el.id);
            if (!r) return el;
            return {
                ...el, type: 'path',
                pathAnchors: r.anchors.map(a => ({ ...a })),
                pathClosed: r.closed,
                // A compound silhouette (a shape whose geometry has more than one contour)
                // stays compound; a single-ring one leaves `pathSubpaths` unset so the
                // legacy anchors remain the source of truth. Copied, not shared: the primary
                // subpath and `pathAnchors` are the same objects coming out of `shapeToPath`,
                // and two store paths pointing at one anchor would edit each other.
                pathSubpaths: r.subpaths?.map(sp => ({ closed: sp.closed, anchors: sp.anchors.map(a => ({ ...a })) })),
                points: undefined, controlPoints: undefined,
            } as DrawingElement;
        });
        return decorations.length ? [...converted, ...decorations] : converted;
    });
    const out = [...anchorsById.keys()];
    if (!opts.silent) {
        setStore('selection', [...out, ...decorations.map(d => d.id)]);
        showToast(`Converted ${out.length} to path`, 'success');
    }
    return out;
};

/**
 * Envelope Distort — toggle a 4-corner bilinear free-distort on the selection. Turning it
 * on initializes the warp quad to the bounding box (identity) so the 4 orange corner
 * handles can then be dragged; non-path shapes are converted to a `path` first (the warp
 * flows through the path branch of getShapeGeometry). Toggling again clears the warp.
 */
export const toggleEnvelopeWarp = (ids: string[]): string[] => applyWarpGrid(ids, 2, 2, 'toggle');

/**
 * Mesh Warp — a finer R×C control-point grid (default 3×3). Re-applying with the same
 * selection re-initializes the grid (so you can switch resolutions); `toggle` removes it.
 */
export const applyMeshWarp = (ids: string[], rows = 3, cols = 3): string[] => applyWarpGrid(ids, rows, cols, 'set');

/**
 * Apply a named warp preset (Illustrator "Make with Warp"): Arc/Arch/Flag/Wave/Rise/Bulge,
 * bent by `bend` (-1..1). Non-path/image shapes convert to a path first (so the warp deforms
 * an outline). Stores `preset`+`bend` on `el.warp` so a bend slider stays live/re-editable.
 * Bake with `bakeWarp` to make it permanent geometry.
 */
export const applyWarpPreset = (ids: string[], preset: WarpPreset, bend = 0.5, history = true): string[] => {
    const targets = store.elements.filter(e => ids.includes(e.id));
    if (targets.length === 0) { if (history) showToast('Warp: select a shape', 'info'); return []; }
    // First warp on this object? Then the user came from the right-click menu, which fixes
    // the bend at 50% and says nothing about the slider that can change it — so point at it.
    // Re-warping an already-warped object means they've found the panel; don't nag.
    const isFirstWarp = !targets.some(e => (e.warp as { preset?: string } | undefined)?.preset);
    if (history) pushToHistory();
    const out: string[] = [];
    setStore('elements', list => list.map(el => {
        if (!ids.includes(el.id)) return el;
        let base = el;
        if (el.type !== 'path' && el.type !== 'image') {
            const r = shapeToPath(el);
            if (!r) return el;
            base = { ...el, type: 'path', pathAnchors: r.anchors, pathClosed: r.closed, points: undefined, controlPoints: undefined } as DrawingElement;
        }
        out.push(el.id);
        const grid = warpPresetGrid(base.width, base.height, preset, bend);
        return { ...base, warp: { ...grid, smooth: true, preset, bend } } as DrawingElement;
    }));
    bumpDirtyRevision();
    if (history) {
        showToast(
            !out.length ? 'Warp: unsupported shape'
                : isFirstWarp ? `Warp: ${preset} — adjust Bend in Properties (Alt+Enter)`
                    : `Warp: ${preset}`,
            out.length ? 'success' : 'info',
        );
    }
    return out;
};

/**
 * Envelope Distort ▸ Make with Top Object — warp artwork into the SILHOUETTE of the frontmost
 * selected shape. The top shape becomes the envelope (consumed); the lower artwork is scaled to
 * the top's bounding box and squeezed into its outline via a silhouette warp grid. Selection =
 * artwork + a top shape (≥2). Returns the warped artwork id.
 */
export const envelopeWithTopObject = (ids?: string[]): string[] => {
    const sel = ids ?? store.selection;
    if (sel.length < 2) { showToast('Envelope: select artwork + a top shape', 'info'); return []; }
    const ordered = store.elements.filter(e => sel.includes(e.id)); // z-order (bottom→top)
    const top = ordered[ordered.length - 1];
    const artwork = ordered[0];
    if (top.id === artwork.id) { showToast('Envelope: need two objects', 'info'); return []; }
    const ring = elementToMultiPolygon(top)[0]?.[0];
    if (!ring || ring.length < 3) { showToast('Envelope: top shape has no outline', 'info'); return []; }
    let bx = Infinity, by = Infinity, mx = -Infinity, my = -Infinity;
    for (const [x, y] of ring) { bx = Math.min(bx, x); by = Math.min(by, y); mx = Math.max(mx, x); my = Math.max(my, y); }
    const bw = Math.max(1, mx - bx), bh = Math.max(1, my - by);
    const grid = silhouetteWarpGrid(ring, bx, by, bw, bh);

    pushToHistory();
    setStore('elements', list => list.map(el => {
        if (el.id !== artwork.id) return el;
        let base = el;
        if (el.type !== 'path' && el.type !== 'image') {
            const r = shapeToPath(el);
            if (!r) return el;
            base = { ...el, type: 'path', pathAnchors: r.anchors, pathClosed: r.closed, points: undefined, controlPoints: undefined } as DrawingElement;
        }
        const sx = bw / Math.max(1, base.width), sy = bh / Math.max(1, base.height);
        return {
            ...base,
            x: bx, y: by, width: bw, height: bh,
            pathAnchors: scalePathAnchors(base.pathAnchors as any, sx, sy) as any,
            pathSubpaths: scalePathSubpaths(base.pathSubpaths as any, sx, sy) as any,
            warp: { ...grid, smooth: true },
        } as DrawingElement;
    }));
    // The top object is consumed as the envelope.
    setStore('elements', list => list.filter(e => e.id !== top.id));
    setStore('selection', [artwork.id]);
    bumpDirtyRevision();
    showToast('Envelope: made with top object', 'success');
    return [artwork.id];
};

/** Toggle bicubic (Catmull-Rom) smoothing on a warped element's mesh. */
export const toggleMeshSmooth = (ids: string[]): string[] => {
    const targets = store.elements.filter(e => ids.includes(e.id) && e.warp);
    if (targets.length === 0) { showToast('Smooth: select a warped shape', 'info'); return []; }
    pushToHistory();
    const want = !targets[0].warp?.smooth;
    setStore('elements', list => list.map(el =>
        (ids.includes(el.id) && el.warp) ? ({ ...el, warp: { ...el.warp, smooth: want } } as DrawingElement) : el));
    bumpDirtyRevision();
    showToast(want ? 'Mesh smoothing on' : 'Mesh smoothing off', 'success');
    return targets.map(t => t.id);
};

/**
 * Bake / Apply Warp — commit the envelope/mesh distortion into the geometry and drop the
 * cage (Illustrator "Expand"), the destructive counterpart to Remove (which reverts).
 * Paths: the warped outline is resampled into the path's anchors. Images: the warped bitmap
 * is rasterized into a new image placed at the warped bbox.
 */
export const bakeWarp = (ids: string[]): string[] => {
    const targets = store.elements.filter(e => ids.includes(e.id) && e.warp);
    if (targets.length === 0) { showToast('Bake: select a warped shape', 'info'); return []; }
    pushToHistory();
    const out: string[] = [];
    setStore('elements', list => list.map(el => {
        if (!ids.includes(el.id) || !el.warp) return el;

        if (el.type === 'image' && el.dataURL) {
            const img = getImage(el.dataURL);
            const r = img ? rasterizeWarpedImage(el, img) : null;
            if (!r) return el;
            out.push(el.id);
            const { warp, crop, ...rest } = el as any; // crop is baked into the raster
            return { ...rest, dataURL: r.dataURL, x: r.x, y: r.y, width: r.width, height: r.height } as DrawingElement;
        }

        // Vector: turn the warped outline (a sampled path `d`, centred frame) into anchors.
        const geo = getShapeGeometry(el); // already warped via getShapeGeometry's warp branch
        if (!geo || geo.type !== 'path') return el;
        const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
        const cmds = PathUtils.parsePath(geo.path);
        const worldSubs: WorldSub[] = [];
        let cur: PathAnchor[] = []; let closed = false;
        const flush = () => { if (cur.length >= 2) worldSubs.push({ anchors: cur, closed }); cur = []; closed = false; };
        for (const c of cmds) {
            const p = c.points && c.points[c.points.length - 1];
            if (c.type === 'M' && p) { flush(); cur.push({ x: cx + p.x, y: cy + p.y, kind: 'corner' }); }
            else if (c.type === 'L' && p) { cur.push({ x: cx + p.x, y: cy + p.y, kind: 'corner' }); }
            else if (c.type === 'Z') { closed = true; }
        }
        flush();
        const norm = worldSubs.length ? normalizeWorldSubs(worldSubs) : null;
        if (!norm) return el;
        out.push(el.id);
        const single = norm.subpaths.length === 1;
        const { warp, ...rest } = el as any;
        return {
            ...rest, type: 'path',
            x: norm.x, y: norm.y, width: norm.width, height: norm.height,
            pathAnchors: single ? norm.subpaths[0].anchors : undefined,
            pathClosed: single ? norm.subpaths[0].closed : undefined,
            pathSubpaths: single ? undefined : norm.subpaths,
            points: undefined, controlPoints: undefined,
        } as DrawingElement;
    }));
    bumpDirtyRevision();
    showToast(out.length ? 'Warp baked' : 'Bake: unsupported shape', out.length ? 'success' : 'info');
    return out;
};

// ── Live Transform effect (Illustrator's Effect ▸ Distort & Transform ▸ Transform) ──

const DEFAULT_TRANSFORM_EFFECT: TransformEffect = { copies: 6, rotate: 15, scaleX: 1, scaleY: 1, moveX: 0, moveY: 0 };

/** Apply / update the live Transform effect on the given elements (merges over existing).
 *  `history=false` skips the undo snapshot + toast (for live slider dragging). */
export const setTransformEffect = (ids: string[], fx?: Partial<TransformEffect>, history = true) => {
    if (ids.length === 0) { if (history) showToast('Transform: select an object', 'info'); return; }
    if (history) pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), (e: DrawingElement) => ({
        transformEffect: { ...DEFAULT_TRANSFORM_EFFECT, ...e.transformEffect, ...fx } as TransformEffect,
    }));
    bumpDirtyRevision();
    if (history) showToast('Transform effect applied', 'success');
};

/** Remove the live Transform effect, leaving just the base element. */
export const clearTransformEffect = (ids: string[]) => {
    if (ids.length === 0) return;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), () => ({ transformEffect: undefined }));
    bumpDirtyRevision();
};

// ── Live 3D Extrude effect (Illustrator's Effect ▸ 3D ▸ Extrude & Bevel) ──

const DEFAULT_EXTRUDE: Extrude3D = { depth: 28, angle: 135, shade: 0.35 };

/** Apply / update the live 3D Extrude effect (shaded depth behind the shape). `history=false`
 *  skips the undo snapshot + toast (for live slider dragging). */
export const setExtrude = (ids: string[], ex?: Partial<Extrude3D>, history = true) => {
    if (ids.length === 0) { if (history) showToast('3D: select an object', 'info'); return; }
    if (history) pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), (e: DrawingElement) => ({
        extrude: { ...DEFAULT_EXTRUDE, ...e.extrude, ...ex } as Extrude3D,
    }));
    bumpDirtyRevision();
    if (history) showToast('3D extrude applied', 'success');
};

/** Remove the 3D Extrude effect, leaving the flat shape. */
export const clearExtrude = (ids: string[]) => {
    if (ids.length === 0) return;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), () => ({ extrude: undefined }));
    bumpDirtyRevision();
};

// ── Live Inflate 3D effect (Illustrator's 3D and Materials ▸ Inflate) ──

/**
 * Apply / update the live Inflate effect: the fill becomes a lit, rounded surface. `history
 * = false` skips undo + toast so a slider can be dragged live.
 *
 * `bulge` is the on/off switch (`hasInflate`), so a patch that zeroes it leaves the object
 * flat while keeping the light setup for when it is turned back up.
 */
export const setInflate = (ids: string[], f?: Partial<Inflate3D>, history = true) => {
    if (ids.length === 0) { if (history) showToast('Inflate: select an object', 'info'); return; }
    if (history) pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), (e: DrawingElement) => ({
        inflate: { ...DEFAULT_INFLATE, ...e.inflate, ...f } as Inflate3D,
    }));
    bumpDirtyRevision();
    if (history) showToast('Inflate applied', 'success');
};

/** Remove the Inflate effect, restoring the flat fill. */
export const clearInflate = (ids: string[]) => {
    if (ids.length === 0) return;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), () => ({ inflate: undefined }));
    bumpDirtyRevision();
};

// ── Live Turntable effect (Adobe Project Turntable — rotate a vector path in pseudo-3D) ──

const DEFAULT_TURNTABLE: Turntable = { axis: 'y', yaw: 0, pitch: 0, depthModel: 'symmetry', depthScale: 0.6 };

/** Can this element carry a turntable? A `path`, or anything convertible to one. */
export const canTurntable = (el: DrawingElement): boolean => el.type === 'path' || !!shapeToPath(el);

/** Apply / update the live Turntable effect. Non-path shapes are converted to a `path` first
 *  (the effect only rotates path anchors). A 2+-element selection becomes ONE shared rig:
 *  every member orbits a common axis (the selection-centre), so the group spins together.
 *  `history=false` skips undo + toast for live drags. */
export const setTurntable = (ids: string[], tt?: Partial<Turntable>, history = true) => {
    if (ids.length === 0) { if (history) showToast('Turntable: select an object', 'info'); return; }
    // Convert any non-path selection to an editable path so it can be rotated.
    const toConvert = store.elements.filter(e => ids.includes(e.id) && e.type !== 'path' && shapeToPath(e)).map(e => e.id);
    if (history && toConvert.length) convertToPath(toConvert);
    const targets = store.elements.filter(e => ids.includes(e.id) && e.type === 'path');
    if (targets.length === 0) { if (history) showToast('Turntable: needs a path shape', 'info'); return; }
    if (history) pushToHistory();

    const isGroup = targets.length > 1;
    // Shared rig centre (world) = centre of the union bbox of all members.
    let cxWorld = 0, cyWorld = 0;
    if (isGroup) {
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const e of targets) { minX = Math.min(minX, e.x); minY = Math.min(minY, e.y); maxX = Math.max(maxX, e.x + e.width); maxY = Math.max(maxY, e.y + e.height); }
        cxWorld = (minX + maxX) / 2; cyWorld = (minY + maxY) / 2;
    }
    const dfltModel = isGroup ? 'flat' : 'symmetry'; // per-member bulge across a group reads oddly

    setStore('elements', (e: DrawingElement) => targets.some(t => t.id === e.id), (e: DrawingElement) => {
        const base = { ...DEFAULT_TURNTABLE, depthModel: dfltModel, ...e.turntable, ...tt, baked: false } as Turntable;
        if (isGroup) {
            base.group = true;
            // Pin the shared rig centre in THIS member's local frame, once (persists across drags).
            if (base.cx === undefined) { base.cx = cxWorld - e.x; base.cy = cyWorld - e.y; }
        }
        return { turntable: base };
    });
    bumpDirtyRevision();
    if (history) showToast(isGroup ? `Turntable on ${targets.length} (shared rig)` : 'Turntable applied', 'success');
};

/** Remove the Turntable effect, restoring the flat (un-rotated) path. */
export const clearTurntable = (ids: string[]) => {
    if (ids.length === 0) return;
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), () => ({ turntable: undefined }));
    bumpDirtyRevision();
};

/** Bake the current turntable angle into the path: replace anchors with the rotated geometry
 *  and drop the effect, so the new viewpoint becomes a clean, editable vector (single undo). */
export const bakeTurntable = (ids: string[]): string[] => {
    const bakedById = new Map<string, PathSubpath[]>();
    for (const el of store.elements) {
        if (ids.includes(el.id)) {
            const subs = applyTurntable(el);
            if (subs && subs.length) bakedById.set(el.id, subs);
        }
    }
    if (bakedById.size === 0) return [];
    pushToHistory();
    setStore('elements', list => list.map(el => {
        const subs = bakedById.get(el.id);
        if (!subs) return el;
        // Re-tighten bounds: rotation (esp. a group orbit) moves anchors off the old origin.
        // Shift anchors so the bbox starts at (0,0) and push the offset onto el.x/y + w/h.
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const sp of subs) for (const a of sp.anchors) {
            minX = Math.min(minX, a.x); minY = Math.min(minY, a.y);
            maxX = Math.max(maxX, a.x); maxY = Math.max(maxY, a.y);
        }
        const dx = Number.isFinite(minX) ? minX : 0, dy = Number.isFinite(minY) ? minY : 0;
        const shifted = subs.map(sp => ({ closed: sp.closed, anchors: sp.anchors.map(a => ({ ...a, x: a.x - dx, y: a.y - dy })) }));
        const single = shifted.length === 1;
        return {
            ...el, type: 'path', turntable: undefined,
            x: el.x + dx, y: el.y + dy,
            width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY),
            pathSubpaths: single ? undefined : shifted,
            pathAnchors: single ? shifted[0].anchors : undefined,
            pathClosed: single ? shifted[0].closed : undefined,
        } as DrawingElement;
    }));
    bumpDirtyRevision();
    const out = [...bakedById.keys()];
    showToast(`Baked turntable on ${out.length}`, 'success');
    return out;
};

/** One-click rotating-turntable animation: ensure a turntable, then author a clean linear
 *  `turntable.yaw` track from 0° to 360°·`turns` across `seconds` (default = the story
 *  duration, so a looping playback spins continuously). Replaces any existing yaw track on
 *  each target. Returns the animated ids. */
export const spinTurntable360 = (ids: string[], opts?: { seconds?: number; turns?: number }): string[] => {
    if (ids.length === 0) { showToast('Turntable: select an object', 'info'); return []; }
    // Ensure each target is a path carrying a turntable (own history step, only if needed).
    const needsSetup = store.elements.some(e => ids.includes(e.id) && !(e.type === 'path' && e.turntable));
    if (needsSetup) setTurntable(ids, undefined, true);

    const targets = store.elements.filter(e => ids.includes(e.id) && e.type === 'path' && e.turntable);
    if (targets.length === 0) { showToast('Turntable: needs a path shape', 'info'); return []; }

    const seconds = Math.max(0.1, opts?.seconds ?? store.storyDuration ?? 6);
    const end = 360 * Math.max(1, Math.round(opts?.turns ?? 1));
    const linear: BezierEase = { ox: 0, oy: 0, ix: 1, iy: 1 };

    pushToHistory();
    setStore('compositionTracks', (tracks: PropertyTrack[]) => {
        const next = tracks.map(tr => ({ ...tr, keys: [...tr.keys] }));
        for (const el of targets) {
            const property = 'turntable.yaw';
            let track = next.find(tr => tr.elementId === el.id && tr.property === property);
            if (!track) { track = { elementId: el.id, property, keys: [] }; next.push(track); }
            track.keys = [{ t: 0, value: 0 }, { t: seconds, value: end, ease: linear }];
        }
        return next;
    });
    bumpDirtyRevision();
    showToast(`Turntable spin: ${end}° over ${seconds}s`, 'success');
    return targets.map(t => t.id);
};

/** Trace a raster (an AI-reimagined dataURL) into filled colour paths placed BESIDE the source
 *  element, sized to it — the vector half of Turntable's "AI image → trace" tier (Phase 3b).
 *  Async (awaits the image load). Reuses the colour tracer + `makePathFromWorldSubs`; single undo. */
export const traceRasterAsPaths = async (
    sourceId: string, rasterDataURL: string, opts: { colors?: number; simplify?: number } = {},
): Promise<string[]> => {
    const src = store.elements.find(e => e.id === sourceId);
    if (!src) return [];
    const img = await new Promise<HTMLImageElement | null>(resolve => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => resolve(null);
        im.src = rasterDataURL;
    });
    if (!img || !img.width) { showToast('Trace: could not load the AI image', 'error'); return []; }

    const maxDim = 256;
    const nw = img.naturalWidth || img.width, nh = img.naturalHeight || img.height;
    const k = Math.min(1, maxDim / Math.max(nw, nh));
    const tw = Math.max(1, Math.round(nw * k)), th = Math.max(1, Math.round(nh * k));
    const canvas = document.createElement('canvas');
    canvas.width = tw; canvas.height = th;
    const cctx = canvas.getContext('2d');
    if (!cctx) return [];
    cctx.drawImage(img, 0, 0, tw, th);
    const data = cctx.getImageData(0, 0, tw, th).data;

    const ox = src.x + src.width + 40, oy = src.y;   // place beside the original
    const layers = traceImageDataColor(data, tw, th, { colors: Math.max(2, opts.colors ?? 12), simplify: opts.simplify ?? 1.0 });
    if (layers.length === 0) { showToast('Trace: nothing found in the AI image', 'info'); return []; }

    const batchIds = new Set<string>();
    const groupId = generateId('ttai');
    const newPaths: DrawingElement[] = [];
    for (const layer of layers) {
        const worldSubs: WorldSub[] = layer.subpaths.map(sp => ({
            closed: true,
            anchors: sp.points.map(p => ({ x: ox + p.x * src.width, y: oy + p.y * src.height, kind: 'corner' as const })),
        }));
        const path = makePathFromWorldSubs(worldSubs, {
            backgroundColor: layer.color, strokeColor: 'transparent', strokeWidth: 0,
            fillStyle: 'solid', renderStyle: 'architectural',
        }, batchIds);
        if (path) { path.groupIds = [groupId]; newPaths.push(path); }
    }
    if (newPaths.length === 0) return [];
    pushToHistory();
    setStore('elements', list => [...list, ...newPaths]);
    const ids = newPaths.map(p => p.id);
    setStore('selection', ids);
    bumpDirtyRevision();
    showToast(`AI reconstruction traced (${ids.length} layer${ids.length > 1 ? 's' : ''})`, 'success');
    return ids;
};

/** Feather — soft-blur an object's edges to transparent (radius px; 0 removes). */
export const applyFeather = (ids: string[], radius: number) => {
    if (!ids.length) { showToast('Feather: select an object', 'info'); return; }
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), () => ({ featherRadius: Math.max(0, radius) }));
    bumpDirtyRevision();
    showToast(radius > 0 ? `Feather ${radius}px` : 'Feather removed', 'success');
};

/** Outer Glow — a coloured halo around the object. `enabled:false` removes it. */
export const applyGlow = (ids: string[], opts: { color?: string; blur?: number; enabled?: boolean } = {}) => {
    if (!ids.length) { showToast('Glow: select an object', 'info'); return; }
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), () => ({
        glowEnabled: opts.enabled !== false,
        glowColor: opts.color ?? '#ffd400',
        glowBlur: opts.blur ?? 12,
    }));
    bumpDirtyRevision();
    showToast(opts.enabled === false ? 'Glow removed' : 'Outer glow applied', 'success');
};

/** Scribble (Illustrator effect) — replace each shape's fill with a back-and-forth scribble
 *  path in the fill colour. Returns the new path ids. */
export const applyScribble = (ids: string[], opts: { spacing?: number; angle?: number; strokeWidth?: number; preview?: boolean } = {}): string[] => {
    if (!ids.length) { if (!opts.preview) showToast('Scribble: select an object', 'info'); return []; }
    const spacing = Math.max(2, opts.spacing ?? 8);
    const strokeWidth = opts.strokeWidth ?? 2;
    const a = (opts.angle ?? 0) * Math.PI / 180;
    const batch = new Set<string>();
    const created: DrawingElement[] = [];
    const scribbled: string[] = [];
    for (const id of ids) {
        const el = store.elements.find(e => e.id === id);
        if (!el) continue;
        const color = (el.backgroundColor && el.backgroundColor !== 'transparent') ? el.backgroundColor : (el.strokeColor || '#000000');
        // Fill the OUTLINE, not the box. Rows used to run from el.x to el.x + width for every
        // shape, so a star or heart got scribbled across the whole rectangle around it
        // (Anshika, Sep 2026); they also ignored the shape's rotation. elementToMultiPolygon is
        // world space with rotation applied, the same outline Pathfinder uses.
        const strokes = scribbleStrokes(elementToMultiPolygon(el), spacing, a);
        if (!strokes.length) continue;
        scribbled.push(el.id);
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const s of strokes) for (const p of s) { minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); }
        const subs = strokes.map(s => ({ closed: false, anchors: s.map(p => ({ x: p.x - minX, y: p.y - minY, kind: 'corner' as const })) }));
        created.push({
            ...store.defaultElementStyles, id: generateId('path', batch), type: 'path',
            x: minX, y: minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY),
            ...(subs.length === 1
                ? { pathAnchors: subs[0].anchors, pathClosed: false }
                : { pathSubpaths: subs }),
            strokeColor: color, strokeWidth, backgroundColor: 'transparent',
            angle: 0, seed: Math.floor(Math.random() * 2 ** 31), layerId: el.layerId || store.activeLayerId,
        } as DrawingElement);
    }
    if (!created.length) return [];
    if (!opts.preview) pushToHistory();
    // Clear the scribbled shapes' fill by REPLACING them, not with a path update: a path update
    // mutates the original objects, which the effect dialog's preview snapshot still holds, so
    // Cancel would have brought back shapes that had silently lost their fill.
    setStore('elements', list => [...list.map(e => scribbled.includes(e.id) ? { ...e, backgroundColor: 'transparent' } : e), ...created]);
    setStore('selection', created.map(c => c.id));
    bumpDirtyRevision();
    if (!opts.preview) showToast('Scribble applied', 'success');
    return created.map(c => c.id);
};

/** Toggle the live 3D Revolve (lathe) effect — spins the shape's silhouette into a solid. */
export const toggleRevolve = (ids: string[], on?: boolean) => {
    if (ids.length === 0) { showToast('Revolve: select an object', 'info'); return; }
    pushToHistory();
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), (e: DrawingElement) => ({
        revolve3d: (on ?? !e.revolve3d?.on) ? { on: true } : undefined,
        extrude: undefined, // extrude + revolve are mutually exclusive
    }));
    bumpDirtyRevision();
    showToast('3D revolve applied', 'success');
};

/**
 * Expand (bake) the 3D extrude into editable face elements (Illustrator "Expand Appearance"):
 * a back-face path, a unioned side-wall path, and a front-face path — grouped, replacing the
 * original. Makes the 3D result editable per-face and SVG-exportable. Returns the new ids.
 */
export const expandExtrude = (ids: string[]): string[] => {
    const targets = store.elements.filter(e => ids.includes(e.id) && e.extrude && (e.extrude.depth || 0) > 0);
    if (targets.length === 0) { showToast('Expand: no 3D extrude', 'info'); return []; }
    pushToHistory();
    const batch = new Set<string>();
    const additions: DrawingElement[] = [];
    const removeIds = new Set<string>();
    for (const el of targets) {
        const g = extrudeGeometry(el);
        if (!g) continue;
        removeIds.add(el.id);
        const grp = generateId('group', batch);
        const shift = (ring: [number, number][]) => ring.map(([x, y]) => [x + g.dx, y + g.dy] as [number, number]);
        // Side walls → union of per-edge quads into a clean region.
        const quads: Poly[] = [];
        for (const poly of g.front) for (const ring of poly) {
            for (let i = 0; i < ring.length; i++) {
                const a = ring[i], b = ring[(i + 1) % ring.length];
                quads.push([[a, b, [b[0] + g.dx, b[1] + g.dy], [a[0] + g.dx, a[1] + g.dy], a]]);
            }
        }
        const side = unionPolys(quads);
        const backPoly: Poly = (g.front.flat() as [number, number][][]).map(shift);
        const frontPoly: Poly = (g.front.flat() as [number, number][][]).map((r) => r.slice());
        const mk = (poly: Poly, fill: string, withStroke: boolean) => {
            const p = buildPathFromPoly(poly, {
                backgroundColor: fill, fillStyle: 'solid',
                strokeColor: withStroke && el.strokeColor && el.strokeColor !== 'transparent' ? el.strokeColor : 'transparent',
                strokeWidth: withStroke ? (el.strokeWidth ?? 0) : 0,
                renderStyle: el.renderStyle, opacity: el.opacity, groupIds: [grp],
            }, undefined, batch);
            if (p) additions.push(p);
        };
        // back (furthest) → side → front (nearest, on top)
        mk(backPoly, g.backCol, false);
        for (const sp of side) mk(sp, g.wallCol, false);
        if (el.type === 'image' && el.dataURL) {
            // Image front: keep the bitmap (matching the live render) instead of a flat-colour
            // path. Untilted (incl. bevel-only) → the original image geometry is the front face
            // exactly; tilted → fit the bitmap to the foreshortened front bbox (axis-aligned).
            const tiltedEx = !!(el.extrude!.rotX || el.extrude!.rotY);
            const front: DrawingElement = tiltedEx
                ? (() => {
                    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
                    for (const ring of frontPoly) for (const [x, y] of ring) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
                    return { ...el, id: generateId('image', batch), x: minX, y: minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY), angle: 0, extrude: undefined, warp: undefined, groupIds: [grp] };
                })()
                : { ...el, id: generateId('image', batch), extrude: undefined, warp: undefined, groupIds: [grp] };
            additions.push(front);
        } else {
            mk(frontPoly, g.base, true);
        }
    }
    if (!additions.length) { showToast('Expand: could not bake', 'info'); return []; }
    setStore('elements', list => [...list.filter(e => !removeIds.has(e.id)), ...additions]);
    setStore('selection', additions.map(a => a.id));
    bumpDirtyRevision();
    showToast(`Expanded 3D — ${additions.length} faces`, 'success');
    return additions.map(a => a.id);
};

/**
 * Expand (bake) the live Transform effect into real elements — Illustrator's "Expand
 * Appearance". The source keeps its geometry (effect stripped); copies 1..N become new
 * elements via the SAME per-copy math the live renderer uses. Returns the new copy ids.
 */
export const expandTransformEffect = (ids: string[]): string[] => {
    const targets = store.elements.filter(e => ids.includes(e.id) && effectiveCopies(e.transformEffect) > 0);
    if (targets.length === 0) { showToast('Expand: no transform effect', 'info'); return []; }
    pushToHistory();
    const newIds: string[] = [];
    for (const el of targets) {
        const fx = el.transformEffect!;
        const n = effectiveCopies(fx);
        // Append copies 1..N as fresh elements (cloneSelection gives group-aware new ids/seeds).
        for (let k = 1; k <= n; k++) {
            const made = cloneSelection([el.id], (clone, src) => {
                const t = transformCopy(src, fx, k, ''); // reuse the render math; ignore its id
                return { ...clone, x: t.x, y: t.y, angle: t.angle, renderScale: t.renderScale, flipX: t.flipX, flipY: t.flipY };
            });
            newIds.push(...made);
        }
    }
    // Strip the live effect from the sources (they now render as their plain base).
    setStore('elements', (e: DrawingElement) => ids.includes(e.id), () => ({ transformEffect: undefined }));
    bumpDirtyRevision();
    showToast(`Expanded — ${newIds.length} copies`, 'success');
    return newIds;
};

const applyWarpGrid = (ids: string[], rows: number, cols: number, mode: 'toggle' | 'set'): string[] => {
    const targets = store.elements.filter(e => ids.includes(e.id));
    if (targets.length === 0) { showToast('Warp: select a shape', 'info'); return []; }
    pushToHistory();
    const out: string[] = [];
    setStore('elements', list => list.map(el => {
        if (!ids.includes(el.id)) return el;
        // Toggle off when the existing grid already matches the requested resolution.
        if (mode === 'toggle' && el.warp) {
            const g = getWarpGrid(el.warp);
            if (g) { out.push(el.id); const { warp, ...rest } = el as any; return rest as DrawingElement; }
        }
        let base = el;
        // Images warp as bitmaps (texture-mapped in the image renderer) — keep them as
        // images; only vector shapes are converted to a path so the warp deforms an outline.
        if (el.type !== 'path' && el.type !== 'image') {
            const r = shapeToPath(el);
            if (!r) return el;
            base = { ...el, type: 'path', pathAnchors: r.anchors, pathClosed: r.closed, points: undefined, controlPoints: undefined } as DrawingElement;
        }
        out.push(el.id);
        return { ...base, warp: defaultWarpGrid(base.width, base.height, rows, cols) } as DrawingElement;
    }));
    bumpDirtyRevision();
    showToast(out.length ? `Warp ${cols}×${rows}` : 'Warp: unsupported shape', out.length ? 'success' : 'info');
    return out;
};

/**
 * Text → Outlines — replace each selected text element with an editable vector
 * `path` element of its glyph outlines (Illustrator "Create Outlines"). Async
 * because the glyph font binary is fetched + parsed lazily. Counters become
 * holes via even-odd fill. The path inherits the text colour as a solid fill.
 */
export const convertTextToOutlines = async (ids: string[]): Promise<string[]> => {
    const texts = store.elements.filter(e => ids.includes(e.id) && e.type === 'text');
    if (texts.length === 0) { showToast('Select a text element to outline', 'info'); return []; }
    // On demand: the font parser is only needed here, so it stays off the cold-load path.
    const { textElementToOutline: toOutline, FontOutlineUnavailableError } = await import("../utils/text-to-outlines");

    const results: { srcId: string; res: Awaited<ReturnType<typeof textElementToOutline>> }[] = [];
    // Why an element couldn't be outlined is almost always "that font has no file we can
    // read", and the fix is something only the user can do (add the .ttf). Keep the reason
    // so it can be shown, instead of collapsing everything into "Could not outline text".
    const reasons: string[] = [];
    for (const el of texts) {
        try {
            const res = await toOutline(el);
            if (res) results.push({ srcId: el.id, res });
        } catch (e) {
            console.error('[outline] failed for', el.id, e);
            const msg = e instanceof FontOutlineUnavailableError ? e.message : null;
            if (msg && !reasons.includes(msg)) reasons.push(msg);
        }
    }
    if (results.length === 0) {
        showToast(reasons[0] ?? 'Could not outline text', 'error');
        return [];
    }
    // Partial success: some text outlined, some didn't. Say so — otherwise the success
    // toast reads as though everything worked and the untouched elements look like a bug.
    if (reasons.length) showToast(reasons[0], 'info');

    pushToHistory();
    const newIds: string[] = [];
    setStore('elements', list => list.map(el => {
        const r = results.find(x => x.srcId === el.id);
        if (!r || !r.res) return el;
        const fill = el.textColor || el.strokeColor || '#000000';
        const id = generateId('path');
        newIds.push(id);
        return {
            ...el,
            id, type: 'path',
            x: r.res.x, y: r.res.y, width: r.res.width, height: r.res.height,
            pathSubpaths: r.res.subpaths,
            pathAnchors: undefined, pathClosed: undefined,
            points: undefined, controlPoints: undefined,
            text: undefined, rawText: undefined, richText: undefined, containerText: undefined,
            backgroundColor: fill, fillStyle: 'solid',
            strokeColor: 'transparent', strokeWidth: 0,
            // Render the outline CLEANLY, whatever style the document is in.
            //
            // Text is drawn with fillText — rough.js never touches it — but a `path` in
            // sketch style goes through `rc.path()`, which re-draws every glyph contour as
            // a wobbly hand-drawn line. So "Create Outlines" appeared to mangle the
            // letterforms: the same word, unchanged, suddenly had chewed serifs and
            // polygonal bowls (reported externally, with before/after screenshots).
            // Outlining must be visually lossless — the whole point is that it hands you
            // the SAME letters as editable geometry. Sketch remains one click away in the
            // Style control for anyone who wants a roughened wordmark.
            renderStyle: 'architectural',
        } as DrawingElement;
    }));
    setStore('selection', newIds);
    bumpDirtyRevision();
    showToast(`Outlined ${newIds.length} text → path`, 'success');
    return newIds;
};

/**
 * Build a `path` element from one boolean/offset result polygon (outer ring + holes).
 * A single ring becomes a node-editable `pathAnchors` path; a polygon with holes becomes
 * a multi-subpath `pathSubpaths` path (even-odd fill). World coords are normalized to the
 * polygon's bbox.
 */
/**
 * Single-line (stroke) text — `Yappy.strokeText`.
 *
 * Emits one `path` element per glyph with **open** subpaths, which is the whole reason this is
 * small: paths already render in both styles, hit-test, export to SVG, edit with the node tool,
 * and — because `path` is registered to `SpecialtyShapeRenderer`, which overrides
 * `traceDrawStroke` — animate with `drawIn`. "Handwriting that writes itself" is then just
 * `strokeText` + `drawIn`, with no new animation code.
 *
 * One element per glyph rather than one per string, mirroring `Yappy.tex`: it lets a caller
 * recolour, stagger or animate individual letters, and the group keeps them draggable as one.
 *
 * `backgroundColor` is forced transparent. A stroke glyph is a centreline, and canvas fills an
 * open path by closing it implicitly — so a fill would web over the inside of every letter.
 */
export const createStrokeText = async (
    x: number,
    y: number,
    text: string,
    opts: StrokeTextOptions & {
        font?: string;
        group?: boolean;
        strokeColor?: string;
        strokeWidth?: number;
        renderStyle?: DrawingElement['renderStyle'];
        opacity?: number;
    } = {},
): Promise<{ ids: string[]; parts: { index: number; char: string; elementId: string }[]; groupId: string; missingChars: string[] }> => {
    const empty = { ids: [], parts: [], groupId: '', missingChars: [] };
    if (!text) return empty;

    const fontId = opts.font && isStrokeFontId(opts.font) ? opts.font : DEFAULT_STROKE_FONT;
    let font;
    try {
        font = await loadStrokeFont(fontId);
    } catch (err) {
        console.error('[strokeText] font load failed', err);
        showToast(`Could not load the ${fontId} stroke font`, 'error');
        return empty;
    }

    const layout = layoutStrokeText(font, text, opts);
    if (layout.glyphs.length === 0) {
        // Whitespace-only input, or a string of characters this face cannot draw. Say which.
        if (layout.missingChars.length) {
            showToast(`This stroke font has no glyph for ${layout.missingChars.join(' ')}`, 'info', 4000);
        }
        return { ...empty, missingChars: layout.missingChars };
    }

    const groupId = generateId('strokegrp');
    // Ids must be unique across this synchronous build loop: generateId scans the store for the
    // max, and none of these are in it yet, so without the batch set every glyph collides.
    const batchIds = new Set<string>();
    const built: DrawingElement[] = [];
    const parts: { index: number; char: string; elementId: string }[] = [];

    layout.glyphs.forEach((glyph, index) => {
        const world = glyph.strokes.map(run => {
            const out = new Array<number>(run.length);
            for (let i = 0; i < run.length; i += 2) { out[i] = x + run[i]; out[i + 1] = y + run[i + 1]; }
            return out;
        });
        const bounds = strokesBounds(world);
        if (!bounds) return;
        const subpaths = strokesToSubpaths(world, bounds);
        if (!subpaths.length) return;

        const id = generateId('path', batchIds);
        const single = subpaths.length === 1;
        built.push({
            ...store.defaultElementStyles,
            id,
            type: 'path',
            x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height,
            pathAnchors: single ? subpaths[0].anchors : undefined,
            // Open, in both representations — a glyph is a centreline, never a region.
            pathClosed: single ? false : undefined,
            pathSubpaths: single ? undefined : subpaths,
            strokeFontId: fontId,
            angle: 0,
            seed: Math.floor(Math.random() * 2 ** 31),
            roundness: null,
            locked: false,
            link: null,
            layerId: store.activeLayerId,
            groupIds: opts.group === false ? undefined : [groupId],
            strokeColor: opts.strokeColor ?? store.defaultElementStyles.strokeColor ?? '#1e1e1e',
            strokeWidth: opts.strokeWidth ?? 2,
            backgroundColor: 'transparent',
            fillStyle: 'solid',
            ...(opts.renderStyle ? { renderStyle: opts.renderStyle } : {}),
            ...(opts.opacity !== undefined ? { opacity: opts.opacity } : {}),
        } as DrawingElement);
        parts.push({ index, char: glyph.char, elementId: id });
    });

    if (!built.length) return { ...empty, missingChars: layout.missingChars };

    const ids = built.map(e => e.id);
    pushToHistory();
    batch(() => {
        setStore('elements', (prev: DrawingElement[]) => [...prev, ...built]);
        setStore('selection', ids);
    });
    bumpDirtyRevision();
    if (layout.missingChars.length) {
        showToast(`Skipped ${layout.missingChars.length} character(s) this stroke font has no glyph for`, 'info', 4000);
    }
    return { ids, parts, groupId, missingChars: layout.missingChars };
};

function buildPathFromPoly(poly: Poly, style: Partial<DrawingElement>, smoothEps?: number, batchIds?: Set<string>, refit = false, trace?: Trace | { fit: number }): DrawingElement | null {
    // Three ways to turn a result polygon into anchors:
    //   smoothEps > 0 → smooth EVERY vertex via Catmull-Rom (Blob Brush, where the input is a
    //                   hand-drawn stroke and there are no corners worth keeping).
    //   refit         → curves again, but with real corners kept sharp (Knife). Straight
    //                   edges — including the cut itself — stay straight.
    //   otherwise     → plain corner anchors, the literal polygon.
    //   trace         → the exact source curves, recovered from the trace's back data
    //                   (`rebuildPoly`); falls back to the literal polygon if nothing comes back.
    //   { fit }       → smooth curves fitted within `fit`, corners kept (Outline Stroke and
    //                   Offset Path, whose true outlines are not Béziers at all).
    const norm = trace && 'fit' in trace ? (polyToFittedSubpaths(poly, trace.fit) ?? polyToPathSubpaths(poly))
        : trace ? (rebuildPoly(poly, trace) ?? polyToPathSubpaths(poly))
        : (smoothEps && smoothEps > 0) ? polyToSmoothSubpaths(poly, smoothEps)
        : refit ? polyToRefitSubpaths(poly)
        : polyToPathSubpaths(poly);
    if (!norm) return null;
    const single = norm.subpaths.length === 1;
    return {
        ...store.defaultElementStyles,
        // `batchIds` keeps ids unique across a synchronous create-loop: generateId scans the store
        // (max+1), but loop-built paths aren't in the store yet, so without this every piece collides
        // on the same id (e.g. path-1) and only the first one ends up rendering/selectable.
        id: generateId('path', batchIds),
        type: 'path',
        x: norm.minX, y: norm.minY, width: norm.width, height: norm.height,
        // Single ring → editable pathAnchors; holes → pathSubpaths (even-odd).
        pathAnchors: single ? norm.subpaths[0].anchors : undefined,
        pathClosed: single ? true : undefined,
        pathSubpaths: single ? undefined : norm.subpaths,
        angle: 0,
        seed: Math.floor(Math.random() * 2 ** 31),
        roundness: null,
        locked: false,
        link: null,
        layerId: store.activeLayerId,
        ...style,
    } as DrawingElement;
}

// ── Non-destructive compound shapes ─────────────────────────────────────────
// A compound shape is a `path` element that RETAINS its source elements
// (`compoundOperands`, world coords) + the boolean `compoundOp`, and whose
// `pathSubpaths` are the evaluated result. Non-destructive: the operation can be
// changed after the fact, the sources released back for editing, or expanded
// (flattened) to a plain path. Renders/hit-tests/serializes as any path.

/** If the compound was moved since its last eval, shift its (world) operands by the same delta. */
function syncCompoundOperands(el: DrawingElement): DrawingElement[] {
    const operands = el.compoundOperands || [];
    // The origin the compound WOULD have, built exactly as `buildCompoundPath` builds it — a
    // different measure here (the raw polygon's corner) would read the difference as a move
    // and shift the operands on every edit.
    const { polys, trace } = runBooleanOpDetailed(operands, el.compoundOp || 'union');
    const parts = compoundParts(polys, trace);
    const origin = parts.length ? { x: Math.min(...parts.map(p => p.minX)), y: Math.min(...parts.map(p => p.minY)) } : null;
    if (!origin) return operands;
    const dx = el.x - origin.x, dy = el.y - origin.y;
    if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) return operands;
    return operands.map(o => ({ ...o, x: o.x + dx, y: o.y + dy }));
}

/** Combine all result polys into ONE even-odd `path` element (with retained operands). */
/** Result polys → subpath parts, exact when a trace is given (the same curves the inputs had). */
function compoundParts(polys: Poly[], trace?: Trace): { subs: any[]; minX: number; minY: number; width: number; height: number }[] {
    const parts: { subs: any[]; minX: number; minY: number; width: number; height: number }[] = [];
    for (const poly of polys) {
        const n = (trace && rebuildPoly(poly, trace)) || polyToPathSubpaths(poly);
        if (n) parts.push({ subs: n.subpaths, minX: n.minX, minY: n.minY, width: n.width, height: n.height });
    }
    return parts;
}

function buildCompoundPath(polys: Poly[], style: Partial<DrawingElement>, op: BooleanOp, operands: DrawingElement[], batchIds?: Set<string>, trace?: Trace): DrawingElement | null {
    const parts = compoundParts(polys, trace);
    if (!parts.length) return null;
    let gMinX = Infinity, gMinY = Infinity, gMaxX = -Infinity, gMaxY = -Infinity;
    for (const n of parts) {
        gMinX = Math.min(gMinX, n.minX); gMinY = Math.min(gMinY, n.minY);
        gMaxX = Math.max(gMaxX, n.minX + n.width); gMaxY = Math.max(gMaxY, n.minY + n.height);
    }
    const subpaths = parts.flatMap(p => p.subs.map(sp => ({
        anchors: sp.anchors.map((a: any) => ({ ...a, x: a.x + (p.minX - gMinX), y: a.y + (p.minY - gMinY) })),
        closed: true,
    })));
    // Mirror buildPathFromPoly: a single ring fills via pathAnchors; holes/disjoint via
    // pathSubpaths (even-odd). A lone pathSubpaths entry does NOT fill on its own.
    const single = subpaths.length === 1;
    return {
        ...store.defaultElementStyles,
        id: generateId('path', batchIds),
        type: 'path',
        x: gMinX, y: gMinY, width: Math.max(1, gMaxX - gMinX), height: Math.max(1, gMaxY - gMinY),
        pathAnchors: single ? subpaths[0].anchors : undefined,
        pathClosed: single ? true : undefined,
        pathSubpaths: single ? undefined : subpaths,
        angle: 0, seed: Math.floor(Math.random() * 2 ** 31), roundness: null, locked: false, link: null,
        layerId: store.activeLayerId,
        ...style,
        compoundOperands: operands,
        compoundOp: op,
    } as DrawingElement;
}

const compoundStyleOf = (el: DrawingElement): Partial<DrawingElement> => ({
    strokeColor: el.strokeColor, backgroundColor: el.backgroundColor, fillStyle: el.fillStyle,
    strokeWidth: el.strokeWidth, strokeStyle: el.strokeStyle, renderStyle: el.renderStyle,
    opacity: el.opacity, roughness: el.roughness, layerId: el.layerId,
});

/**
 * Make a non-destructive compound shape from ≥2 selected elements. Unlike Pathfinder
 * (which flattens and discards the sources), this keeps the sources so the operation
 * can be changed, released, or expanded later. Returns the new element id.
 */
export const makeCompoundShape = (ids: string[], op: BooleanOp = 'union'): string | null => {
    const els = store.elements.filter(e => ids.includes(e.id));
    if (els.length < 2) { showToast('Compound shape: select 2+ shapes', 'info'); return null; }
    els.sort((a, b) => store.elements.indexOf(a) - store.elements.indexOf(b)); // back → front
    const { polys, failed, trace } = runBooleanOpDetailed(els, op);
    if (failed) { showToast(BOOLEAN_FAILED, 'error', 6000); return null; }
    if (!polys.length) { showToast('Compound shape: empty result', 'info'); return null; }
    const base = op === 'subtract' ? els[0] : els[els.length - 1];
    const compound = buildCompoundPath(polys, compoundStyleOf(base), op, els.map(e => ({ ...e })), undefined, trace);
    if (!compound) return null;
    pushToHistory();
    replaceElementsPreservingOrder(ids, [compound], [compound.id]);
    bumpDirtyRevision();
    showToast(`Compound shape: ${op}`, 'success');
    return compound.id;
};

/** Change a compound shape's boolean operation in place (re-evaluates the retained sources). */
export const setCompoundShapeOp = (id: string, op: BooleanOp): void => {
    const el = store.elements.find(e => e.id === id);
    if (!el || !el.compoundOperands || el.compoundOperands.length < 2) return;
    const operands = syncCompoundOperands(el);
    const { polys, failed, trace } = runBooleanOpDetailed(operands, op);
    if (failed) { showToast(BOOLEAN_FAILED, 'error', 6000); return; }
    if (!polys.length) { showToast('Compound shape: empty result', 'info'); return; }
    const rebuilt = buildCompoundPath(polys, compoundStyleOf(el), op, operands, undefined, trace);
    if (!rebuilt) return;
    pushToHistory();
    updateElement(id, {
        x: rebuilt.x, y: rebuilt.y, width: rebuilt.width, height: rebuilt.height,
        pathAnchors: rebuilt.pathAnchors, pathClosed: rebuilt.pathClosed, pathSubpaths: rebuilt.pathSubpaths,
        compoundOperands: operands, compoundOp: op,
    } as Partial<DrawingElement>, false);
    bumpDirtyRevision();
    showToast(`Compound: ${op}`, 'success');
};

/** Release a compound shape back into its editable source elements (removes the compound). */
export const releaseCompoundShape = (id: string): string[] => {
    const el = store.elements.find(e => e.id === id);
    if (!el || !el.compoundOperands || !el.compoundOperands.length) return [];
    const operands = syncCompoundOperands(el);
    const batchIds = new Set<string>();
    const restored = operands.map(o => ({ ...o, id: generateId(o.type as any, batchIds), compoundOperands: undefined, compoundOp: undefined }));
    pushToHistory();
    replaceElementsPreservingOrder([id], restored as DrawingElement[], restored.map(r => r.id));
    bumpDirtyRevision();
    showToast('Compound shape released', 'success');
    return restored.map(r => r.id);
};

/** Expand (flatten) a compound shape into a plain path — drops the retained sources. */
export const expandCompoundShape = (id: string): void => {
    const el = store.elements.find(e => e.id === id);
    if (!el || !el.compoundOperands) return;
    pushToHistory();
    updateElement(id, { compoundOperands: undefined, compoundOp: undefined } as Partial<DrawingElement>, false);
    bumpDirtyRevision();
    showToast('Compound shape expanded', 'success');
};

/**
 * Enter in-place editing of a compound shape: explode its retained operands into real,
 * selectable top-level elements (grouped) so you can move/edit them; the boolean is
 * re-evaluated when you finish. Mirrors the symbol edit-in-place flow.
 */
export const enterCompoundEdit = (id: string): void => {
    if (store.compoundEdit) return; // one session at a time
    const el = store.elements.find(e => e.id === id);
    if (!el || !el.compoundOperands || el.compoundOperands.length < 2) return;
    pushToHistory();
    const operands = syncCompoundOperands(el); // world-positioned at the compound's current spot
    const gid = generateId('grp' as any);
    const batch = new Set<string>();
    const additions = operands.map(o => {
        const nid = generateId((o.type as any) || 'path', batch); batch.add(nid);
        return { ...o, id: nid, groupIds: [...(o.groupIds || []), gid], compoundOperands: undefined, compoundOp: undefined, layerId: el.layerId } as DrawingElement;
    });
    setStore('elements', list => [...list.filter(e => e.id !== id), ...additions]);
    setStore('selection', additions.map(a => a.id));
    setStore('compoundEdit', { groupId: gid, op: el.compoundOp || 'union', style: compoundStyleOf(el), original: { ...el } });
    bumpDirtyRevision();
    showToast('Editing compound shape — Esc to finish', 'info');
};

/** Finish an in-place compound edit: rebuild the compound from the edited operands (save) or restore the original (cancel). */
export const exitCompoundEdit = (save = true): void => {
    const session = store.compoundEdit;
    if (!session) return;
    const editedEls = store.elements.filter(e => (e.groupIds || []).includes(session.groupId));
    const ids = editedEls.map(e => e.id);

    if (save && editedEls.length >= 2) {
        const operands = editedEls.map(e => ({ ...e, groupIds: (e.groupIds || []).filter(g => g !== session.groupId) }));
        const { polys, failed, trace } = runBooleanOpDetailed(operands, session.op);
        const compound = polys.length ? buildCompoundPath(polys, session.style, session.op, operands, undefined, trace) : null;
        if (compound) {
            setStore('elements', list => [...list.filter(e => !ids.includes(e.id)), compound]);
            setStore('selection', [compound.id]);
            setStore('compoundEdit', null);
            bumpDirtyRevision();
            showToast('Compound updated', 'success');
            return;
        }
        showToast(failed ? `${BOOLEAN_FAILED.split('.')[0]}, so they were kept as separate shapes.` : 'Compound: empty result — kept as separate shapes', failed ? 'error' : 'info');
    }

    if (!save) {
        // Cancel: drop the edited operands and restore the original compound unchanged.
        setStore('elements', list => [...list.filter(e => !ids.includes(e.id)), { ...session.original }]);
        setStore('selection', [session.original.id]);
    } else {
        // Save-but-unbuildable: leave the edited shapes as plain (ungrouped) elements.
        setStore('elements', list => list.map(e => ids.includes(e.id) ? { ...e, groupIds: (e.groupIds || []).filter(g => g !== session.groupId) } : e));
    }
    setStore('compoundEdit', null);
    bumpDirtyRevision();
};

/**
 * Outline Stroke: replace each element with a filled `path` of its stroke outline
 * (Minkowski sum of the centerline with a disk of strokeWidth/2). The result is filled
 * with the original stroke color and has no stroke. Returns the new ids.
 */
/** How closely Outline Stroke / Offset Path fit their curves: a quarter unit, finer for thin ones. */
const fitToleranceFor = (r: number) => Math.min(0.25, Math.max(0.02, r * 0.05));

export const outlineStroke = (ids: string[]): string[] => {
    const targets = store.elements.filter(e => ids.includes(e.id));
    const created: DrawingElement[] = [];
    const replaceIds = new Set<string>();
    const batchIds = new Set<string>();
    for (const el of targets) {
        const polys = computeOutlineStroke(el);
        if (polys.length === 0) continue;
        replaceIds.add(el.id);
        const fit = fitToleranceFor(Math.max(0.5, (el.strokeWidth || 1) / 2));
        for (const poly of polys) {
            const path = buildPathFromPoly(poly, {
                backgroundColor: el.strokeColor, fillStyle: 'solid',
                strokeColor: 'transparent', strokeWidth: 0,
                renderStyle: el.renderStyle, opacity: el.opacity, layerId: el.layerId,
            }, undefined, batchIds, false, { fit });
            if (path) created.push(path);
        }
    }
    if (created.length === 0) { showToast('Outline stroke: nothing to outline', 'info'); return []; }
    pushToHistory();
    setStore('elements', list => [...list.filter(e => !replaceIds.has(e.id)), ...created]);
    setStore('selection', created.map(c => c.id));
    showToast('Outlined stroke', 'success');
    return created.map(c => c.id);
};

/**
 * Offset Path: add a parallel `path` offset by `distance` (outward +, inward −),
 * keeping the original. Returns the new ids.
 */
export const offsetPath = (ids: string[], distance: number): string[] => {
    const targets = store.elements.filter(e => ids.includes(e.id));
    const created: DrawingElement[] = [];
    const batchIds = new Set<string>();
    for (const el of targets) {
        const polys = computeOffsetPath(el, distance);
        const fit = fitToleranceFor(Math.abs(distance));
        for (const poly of polys) {
            const path = buildPathFromPoly(poly, {
                backgroundColor: el.backgroundColor, fillStyle: el.fillStyle,
                strokeColor: el.strokeColor, strokeWidth: el.strokeWidth, strokeStyle: el.strokeStyle,
                renderStyle: el.renderStyle, opacity: el.opacity, layerId: el.layerId,
            }, undefined, batchIds, false, { fit });
            if (path) created.push(path);
        }
    }
    if (created.length === 0) { showToast('Offset path: empty result', 'info'); return []; }
    pushToHistory();
    setStore('elements', list => [...list, ...created]);
    setStore('selection', created.map(c => c.id));
    showToast(`Offset path (${distance > 0 ? '+' : ''}${distance})`, 'success');
    return created.map(c => c.id);
};

// ── Path ops: Simplify, Make/Release Compound Path ──────────────────────────
// All operate on the (subpath, anchor) model. A "world subpath" carries anchors in
// absolute canvas coordinates; helpers normalize a set of them to a shared bbox.

type WorldSub = { anchors: PathAnchor[]; closed: boolean };

/** Normalize a set of world-space subpaths to their shared bbox (origin-relative). */
function normalizeWorldSubs(subs: WorldSub[]): { subpaths: PathSubpath[]; x: number; y: number; width: number; height: number } | null {
    const kept = subs.filter(s => s.anchors.length >= 2);
    if (kept.length === 0) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const s of kept) for (const a of s.anchors) {
        for (const [px, py] of [[a.x, a.y], [a.x + (a.outX ?? 0), a.y + (a.outY ?? 0)], [a.x + (a.inX ?? 0), a.y + (a.inY ?? 0)]]) {
            minX = Math.min(minX, px); minY = Math.min(minY, py); maxX = Math.max(maxX, px); maxY = Math.max(maxY, py);
        }
    }
    if (!isFinite(minX)) return null;
    const subpaths: PathSubpath[] = kept.map(s => ({ closed: s.closed, anchors: s.anchors.map(a => ({ ...a, x: a.x - minX, y: a.y - minY })) }));
    return { subpaths, x: minX, y: minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
}

/** Build a `path` element from normalized world subpaths (single → editable pathAnchors). */
function makePathFromWorldSubs(subs: WorldSub[], style: Partial<DrawingElement>, batchIds?: Set<string>): DrawingElement | null {
    const norm = normalizeWorldSubs(subs);
    if (!norm) return null;
    const single = norm.subpaths.length === 1;
    const id = generateId('path', batchIds);
    batchIds?.add(id);
    return {
        ...store.defaultElementStyles,
        id,
        type: 'path',
        x: norm.x, y: norm.y, width: norm.width, height: norm.height,
        pathAnchors: single ? norm.subpaths[0].anchors : undefined,
        pathClosed: single ? norm.subpaths[0].closed : undefined,
        pathSubpaths: single ? undefined : norm.subpaths,
        angle: 0, seed: Math.floor(Math.random() * 2 ** 31), roundness: null,
        locked: false, link: null, layerId: store.activeLayerId,
        ...style,
    } as DrawingElement;
}

/** Element → its subpaths in WORLD coords (paths via getPathSubpaths, others via shapeToPath). */
function elementToWorldSubs(el: DrawingElement): WorldSub[] {
    const toWorld = (anchors: PathAnchor[], closed: boolean): WorldSub => ({
        closed, anchors: anchors.map(a => ({ ...a, x: el.x + a.x, y: el.y + a.y })),
    });
    if (el.type === 'path') return getPathSubpaths(el).map(sp => toWorld(sp.anchors, sp.closed));
    const r = shapeToPath(el);
    return r ? [toWorld(r.anchors, r.closed)] : [];
}

/**
 * Simplify: refit each subpath with as few curves as keep it within `tolerance` of the
 * original (world units; default scales with the path, 1.2% of its diagonal, at least 1.2).
 * Real corners stay sharp and straight runs stay straight (`simplifySubpath`). Useful after
 * booleans/outline produce dense corners, and on pencil strokes.
 *
 * This used to be Douglas–Peucker on the anchor positions, which judged each dropped anchor
 * against a straight chord while the survivors kept their old handles, so on a curved path
 * the result could wander well outside the tolerance.
 */
export const simplifyPath = (ids: string[], opts: { tolerance?: number } = {}): string[] => {
    // A pencil/fineliner stroke is a points element, not a `path`, so Simplify used to
    // silently no-op on the thing people most want to simplify. Convert anything
    // convertible in place first (one history entry for the whole op) — this matches
    // Inkscape's Ctrl+L, which simplifies the freehand stroke directly.
    const pending = store.elements
        .filter(e => ids.includes(e.id) && e.type !== 'path' && !!shapeToPath(e))
        .map(e => e.id);
    const alreadyPaths = store.elements.filter(e => ids.includes(e.id) && e.type === 'path');
    if (alreadyPaths.length === 0 && pending.length === 0) { showToast('Simplify: select a path or shape', 'info'); return []; }
    let changed = false;
    pushToHistory();
    if (pending.length) convertToPath(pending, { silent: true });
    const targets = store.elements.filter(e => ids.includes(e.id) && e.type === 'path');
    if (targets.length === 0) { showToast('Simplify: select a path or shape', 'info'); return []; }
    setStore('elements', list => list.map(el => {
        if (!targets.find(t => t.id === el.id)) return el;
        const eps = opts.tolerance !== undefined && opts.tolerance > 0
            ? opts.tolerance
            : Math.max(1.2, Math.hypot(el.width, el.height) * 0.012);
        // Live corners are filleted at draw time from the raw corner; a refit would move the
        // corner itself, so a subpath that carries any is left alone.
        const subs = getPathSubpaths(el).map(sp => ({
            closed: sp.closed,
            anchors: sp.anchors.some(a => a.cornerRadius) ? sp.anchors.map(a => ({ ...a })) : simplifySubpath(sp.anchors, sp.closed, eps),
        }));
        // Re-normalize in the element's own frame (origin unchanged → just replace anchors).
        const single = subs.length === 1;
        const before = getPathSubpaths(el).reduce((n, s) => n + s.anchors.length, 0);
        const after = subs.reduce((n, s) => n + s.anchors.length, 0);
        if (after < before) changed = true;
        return {
            ...el,
            pathAnchors: single ? subs[0].anchors : undefined,
            pathClosed: single ? subs[0].closed : undefined,
            pathSubpaths: single ? undefined : subs,
        } as DrawingElement;
    }));
    // RDP can drop the anchors that set the box edges, leaving the selection frame wider than
    // the outline it surrounds. Re-fit (multi-subpath paths aren't handled by the normalizer).
    for (const t of targets) normalizePathElement(t.id);
    showToast(changed ? 'Simplified path' : 'Path already simple', changed ? 'success' : 'info');
    return targets.map(t => t.id);
};

/**
 * Live Corners — set a rounding radius (px, element-local) on path anchors.
 *
 * Unlike Smooth, this is not a one-shot op: the radius is stored on the anchor and the
 * fillet is built at draw time by `filletAnchors`, so it stays adjustable and the anchor
 * you edit is still the original corner.
 *
 * Scope follows Illustrator's Direct Selection rule — with individual anchors selected
 * only those round; with just the object selected, every corner does. Non-path shapes are
 * converted first (one history entry for the whole op), except rectangles and diamonds,
 * which have their own live `borderRadius` and would lose it by becoming paths.
 */
export const setPathCornerRadius = (ids: string[], radius: number, opts: { nodes?: { id: string; sub: number; i: number }[]; history?: boolean; style?: CornerStyle } = {}): string[] => {
    const r = Math.max(0, Number.isFinite(radius) ? radius : 0);
    const nativeRadius = (t: string) => t === 'rectangle' || t === 'diamond';
    const pending = store.elements
        .filter(e => ids.includes(e.id) && e.type !== 'path' && !nativeRadius(e.type) && !!shapeToPath(e))
        .map(e => e.id);
    const alreadyPaths = store.elements.filter(e => ids.includes(e.id) && e.type === 'path');
    if (alreadyPaths.length === 0 && pending.length === 0) {
        const hasNative = store.elements.some(e => ids.includes(e.id) && nativeRadius(e.type));
        showToast(hasNative ? 'Corner radius: use the Corners control for rectangles' : 'Corner radius: select a path or shape', 'info');
        return [];
    }
    // A slider drag calls this on every input event, so the caller pushes one history entry
    // at pointer-down and passes `history: false` for the rest of the drag.
    if (opts.history !== false) pushToHistory();
    if (pending.length) convertToPath(pending, { silent: true });
    const targets = store.elements.filter(e => ids.includes(e.id) && e.type === 'path');
    if (targets.length === 0) return [];

    // Anchor-level scope, indexed by element → subpath → anchor. Converting a shape above
    // renumbers nothing (ids are preserved), so a node selection made before the convert
    // still points at the right corners.
    const nodes = opts.nodes ?? store.nodeSelection;
    const scoped = nodes.filter(n => ids.includes(n.id));
    const wanted = new Set(scoped.map(n => `${n.id}:${n.sub}:${n.i}`));

    setStore('elements', list => list.map(el => {
        if (!targets.find(t => t.id === el.id)) return el;
        const subs = getPathSubpaths(el).map((sp, si) => ({
            closed: sp.closed,
            anchors: sp.anchors.map((a, ai) => {
                if (wanted.size && !wanted.has(`${el.id}:${si}:${ai}`)) return a;
                const style = opts.style ?? a.cornerStyle;
                const capped = Math.min(r, maxCornerRadius(sp.anchors, sp.closed, ai, style));
                // Drop the key entirely at zero — an anchor carrying `cornerRadius: 0` would
                // make `hasLiveCorners` true forever and put every path through the fillet
                // pass for nothing.
                const { cornerRadius: _drop, cornerStyle: _st, ...rest } = a;
                if (!(capped > 0)) return { ...rest } as PathAnchor;
                return style && style !== 'round'
                    ? { ...rest, cornerRadius: capped, cornerStyle: style }
                    : { ...rest, cornerRadius: capped };
            }),
        }));
        const single = subs.length === 1;
        return {
            ...el,
            pathAnchors: single ? subs[0].anchors : undefined,
            pathClosed: single ? subs[0].closed : undefined,
            pathSubpaths: single ? undefined : subs,
        } as DrawingElement;
    }));
    return targets.map(t => t.id);
};

/**
 * Current corner radius across the scoped anchors, for the panel to display: the shared
 * value, or `null` when they disagree (a mixed selection shows an empty field rather than
 * silently claiming one of the values). `max` is the largest radius the tightest corner in
 * scope can take, which is what the slider bounds itself by.
 */
export const getPathCornerRadius = (ids: string[], nodes?: { id: string; sub: number; i: number }[]): { value: number | null; max: number; count: number; style: CornerStyle | null } => {
    const scoped = (nodes ?? store.nodeSelection).filter(n => ids.includes(n.id));
    const wanted = new Set(scoped.map(n => `${n.id}:${n.sub}:${n.i}`));
    const values: number[] = [];
    const styles = new Set<CornerStyle>();
    let max = Infinity;
    for (const el of store.elements) {
        if (!ids.includes(el.id)) continue;
        // A shape that hasn't been converted yet still has corners worth reporting — the
        // panel needs a real maximum before the first drag, not a disabled-looking zero.
        const subs = el.type === 'path' ? getPathSubpaths(el)
            : (() => { const p = shapeToPath(el); return p ? [p] : []; })();
        subs.forEach((sp, si) => sp.anchors.forEach((a, ai) => {
            if (wanted.size && !wanted.has(`${el.id}:${si}:${ai}`)) return;
            const cap = maxCornerRadius(sp.anchors, sp.closed, ai);
            if (cap <= 0) return;               // endpoints and flat joints can't round
            values.push(a.cornerRadius ?? 0);
            if (a.cornerRadius) styles.add(a.cornerStyle ?? 'round');
            max = Math.min(max, cap);
        }));
    }
    // The shared style of the rounded corners: null when they differ or none is rounded.
    const style = styles.size === 1 ? [...styles][0] : null;
    if (!values.length) return { value: null, max: 0, count: 0, style: null };
    const first = values[0];
    const same = values.every(v => Math.abs(v - first) < 1e-6);
    return { value: same ? first : null, max: Number.isFinite(max) ? max : 0, count: values.length, style };
};

/**
 * Live Corners: set how the rounded corners in scope are cut (round, scallop, chamfer),
 * keeping their sizes. Same scope rule as `setPathCornerRadius`. Corners that are not
 * rounded yet are left sharp; give them a size to see the style.
 */
export const setPathCornerStyle = (ids: string[], style: CornerStyle, opts: { nodes?: { id: string; sub: number; i: number }[]; history?: boolean } = {}): string[] => {
    const nodes = opts.nodes ?? store.nodeSelection;
    const wanted = new Set(nodes.filter(n => ids.includes(n.id)).map(n => `${n.id}:${n.sub}:${n.i}`));
    const targets = store.elements.filter(e => ids.includes(e.id) && e.type === 'path'
        && getPathSubpaths(e).some(sp => sp.anchors.some(a => a.cornerRadius)));
    if (targets.length === 0) return [];
    if (opts.history !== false) pushToHistory();
    setStore('elements', list => list.map(el => {
        if (!targets.find(t => t.id === el.id)) return el;
        const subs = getPathSubpaths(el).map((sp, si) => ({
            closed: sp.closed,
            anchors: sp.anchors.map((a, ai) => {
                if (!a.cornerRadius || (wanted.size && !wanted.has(`${el.id}:${si}:${ai}`))) return a;
                const { cornerStyle: _st, ...rest } = a;
                // A distance-sized chamfer/scallop may be longer than a fillet allows: re-cap.
                const r = Math.min(a.cornerRadius, maxCornerRadius(sp.anchors, sp.closed, ai, style));
                return style === 'round' ? { ...rest, cornerRadius: r } : { ...rest, cornerRadius: r, cornerStyle: style };
            }),
        }));
        const single = subs.length === 1;
        return {
            ...el,
            pathAnchors: single ? subs[0].anchors : undefined,
            pathClosed: single ? subs[0].closed : undefined,
            pathSubpaths: single ? undefined : subs,
        } as DrawingElement;
    }));
    return targets.map(t => t.id);
};

/**
 * Smooth a path's janky curves via Laplacian smoothing — each interior anchor
 * moves toward the midpoint of its neighbours by `strength`, for `iterations`
 * passes (Illustrator's Smooth tool, applied as a one-shot op). Distinct from
 * Simplify, which *reduces* anchors; Smooth keeps the count and rounds corners.
 */
const smoothAnchors = (anchors: PathAnchor[], closed: boolean, strength: number, iterations: number): PathAnchor[] => {
    const n = anchors.length;
    if (n < 3) return anchors.map(a => ({ ...a }));
    let pts = anchors.map(a => ({ ...a }));
    for (let it = 0; it < iterations; it++) {
        const src = pts.map(a => ({ ...a }));
        for (let i = 0; i < n; i++) {
            if (!closed && (i === 0 || i === n - 1)) continue;   // pin open endpoints
            const prev = src[(i - 1 + n) % n], next = src[(i + 1) % n];
            const dx = ((prev.x + next.x) / 2 - src[i].x) * strength;
            const dy = ((prev.y + next.y) / 2 - src[i].y) * strength;
            pts[i].x = src[i].x + dx; pts[i].y = src[i].y + dy;
            // Carry bezier handles with the anchor so tangents are preserved.
            if (pts[i].inX !== undefined) pts[i].inX! += dx;
            if (pts[i].inY !== undefined) pts[i].inY! += dy;
            if (pts[i].outX !== undefined) pts[i].outX! += dx;
            if (pts[i].outY !== undefined) pts[i].outY! += dy;
        }
    }
    return pts;
};

export const smoothPath = (ids: string[], strength = 0.5, iterations = 2): string[] => {
    // Same auto-convert as Simplify — smoothing a freehand stroke is the common case.
    const pending = store.elements
        .filter(e => ids.includes(e.id) && e.type !== 'path' && !!shapeToPath(e))
        .map(e => e.id);
    const alreadyPaths = store.elements.filter(e => ids.includes(e.id) && e.type === 'path');
    if (alreadyPaths.length === 0 && pending.length === 0) { showToast('Smooth: select a path or shape', 'info'); return []; }
    const s = Math.max(0, Math.min(1, strength));
    const its = Math.max(1, Math.min(20, Math.round(iterations)));
    pushToHistory();
    if (pending.length) convertToPath(pending, { silent: true });
    const targets = store.elements.filter(e => ids.includes(e.id) && e.type === 'path');
    if (targets.length === 0) { showToast('Smooth: select a path or shape', 'info'); return []; }
    setStore('elements', list => list.map(el => {
        if (!targets.find(t => t.id === el.id)) return el;
        const subs = getPathSubpaths(el).map(sp => ({ closed: sp.closed, anchors: smoothAnchors(sp.anchors, sp.closed, s, its) }));
        const single = subs.length === 1;
        return {
            ...el,
            pathAnchors: single ? subs[0].anchors : undefined,
            pathClosed: single ? subs[0].closed : undefined,
            pathSubpaths: single ? undefined : subs,
        } as DrawingElement;
    }));
    showToast('Smoothed path', 'success');
    return targets.map(t => t.id);
};

/** How a join style reads in a toast: "", " (extend)", " (fillet 10 px)". */
const joinStyleNote = (style: JoinStyle): string =>
    style.kind === 'straight' ? '' :
    style.kind === 'extend' ? ' (extend)' :
    style.kind === 'fillet' ? ` (fillet ${+style.radius.toFixed(2)} px)` : ` (chamfer ${+style.distance.toFixed(2)} px)`;

/**
 * Join: connect the selected OPEN paths into a single path by chaining nearest endpoints
 * (each path's anchor list is appended, reversed if that end is closer). If the two free
 * ends meet, the result is closed. Closed paths are ignored.
 *
 * `style` says how ends that do not touch are joined: a straight segment (default), or a
 * corner where their tangent lines cross (`extend`), rounded (`fillet`, a Live Corner) or cut
 * off (`chamfer`). Ends that cannot meet that way (parallel, pointing apart) refuse the join.
 */
export const joinPaths = (ids: string[], style: JoinStyle = { kind: 'straight' }): string[] => {
    const els = store.elements.filter(e => ids.includes(e.id) && e.type === 'path');
    // Gather open subpaths in world coords.
    const open: PathAnchor[][] = [];
    for (const el of els) for (const sub of elementToWorldSubs(el)) {
        if (!sub.closed && sub.anchors.length >= 2) open.push(sub.anchors);
    }
    if (open.length < 2) { showToast('Join: select 2+ open paths', 'info'); return []; }

    const endpt = (a: PathAnchor[], end: 0 | 1) => end === 0 ? a[0] : a[a.length - 1];
    const dist = (p: PathAnchor, q: PathAnchor) => Math.hypot(p.x - q.x, p.y - q.y);
    const rev = (a: PathAnchor[]): PathAnchor[] => a.slice().reverse().map(an => ({
        ...an,
        inX: an.outX, inY: an.outY, outX: an.inX, outY: an.inY, // swap handles on reverse
    }));

    // Greedy chain starting from the first path.
    let chain = open.shift()!;
    while (open.length) {
        const tail = endpt(chain, 1);
        let best = -1, bestRev = false, bestD = Infinity;
        for (let i = 0; i < open.length; i++) {
            const dStart = dist(tail, endpt(open[i], 0));
            const dEnd = dist(tail, endpt(open[i], 1));
            if (dStart < bestD) { bestD = dStart; best = i; bestRev = false; }
            if (dEnd < bestD) { bestD = dEnd; best = i; bestRev = true; }
        }
        const next = bestRev ? rev(open[best]) : open[best];
        open.splice(best, 1);
        // Merge coincident seam anchors: if the chain's tail meets next's head, keep one
        // anchor and adopt next's outgoing handle for a continuous curve.
        const tailA = chain[chain.length - 1];
        if (dist(tailA, next[0]) < 6) {
            tailA.outX = next[0].outX; tailA.outY = next[0].outY;
            chain = chain.concat(next.slice(1));
        } else if (style.kind !== 'straight') {
            const r = joinEndsStyled(chain, 'end', next, 'start', style);
            if (typeof r === 'string') { showToast(`Join${joinStyleNote(style)}: ${r}`, 'info'); return []; }
            chain = r;
        } else {
            chain = chain.concat(next);
        }
    }

    // Close if the two free ends coincide (within a small tolerance).
    const closed = dist(endpt(chain, 0), endpt(chain, 1)) < 6;
    if (closed) chain = chain.slice(0, -1); // drop the duplicate closing anchor

    const base = els[0];
    const path = makePathFromWorldSubs([{ anchors: chain, closed }], {
        backgroundColor: base.backgroundColor, fillStyle: base.fillStyle,
        strokeColor: base.strokeColor, strokeWidth: base.strokeWidth, strokeStyle: base.strokeStyle,
        renderStyle: base.renderStyle, opacity: base.opacity, roughness: base.roughness, layerId: base.layerId,
    });
    if (!path) return [];
    pushToHistory();
    setStore('elements', list => [...list.filter(e => !ids.includes(e.id)), path]);
    setStore('selection', [path.id]);
    showToast((closed ? 'Joined paths (closed)' : 'Joined paths') + joinStyleNote(style), 'success');
    return [path.id];
};

// ── Anchor-level path commands: Cut at Anchors, Join Anchors, Reverse ────────────────────

type NodeRefLite = { id: string; sub: number; i: number };

/**
 * A path's subpaths exactly as the Node tool indexes them (`editableSubpaths`): unlike
 * `getPathSubpaths`, a degenerate subpath is NOT dropped, so `sub` numbers line up with the
 * node selection.
 */
const nodeSubpaths = (el: DrawingElement): CutSubpath[] => {
    if (el.pathSubpaths && el.pathSubpaths.length) return el.pathSubpaths.map(sp => ({ closed: sp.closed, anchors: sp.anchors }));
    if (el.pathAnchors && el.pathAnchors.length) return [{ closed: el.pathClosed ?? false, anchors: el.pathAnchors }];
    return [];
};

/**
 * Cut Path at Selected Anchor Points — Illustrator's Object ▸ Path command. Every selected
 * anchor becomes a cut: a closed subpath opens at the first and is divided at the rest, an
 * open one is divided at each selected interior anchor (its ends divide nothing). A single
 * path becomes one path per piece; a compound path stays one compound path, as with the
 * Scissors, so its holes survive. One undo step.
 */
export const cutPathAtSelectedAnchors = (nodes: NodeRefLite[] = store.nodeSelection): string[] => {
    const byEl = new Map<string, NodeRefLite[]>();
    for (const n of nodes) { const l = byEl.get(n.id); if (l) l.push(n); else byEl.set(n.id, [n]); }
    const consumed: string[] = [];
    const created: DrawingElement[] = [];
    const batchIds = new Set<string>();
    for (const [id, refs] of byEl) {
        const el = store.elements.find(e => e.id === id);
        if (!el || el.locked || el.type !== 'path') continue;
        const subs = nodeSubpaths(el);
        let changed = false;
        const out: CutSubpath[][] = subs.map((sp, si) => {
            const idx = refs.filter(r => r.sub === si).map(r => r.i);
            const pieces = idx.length ? cutSubpathAtAnchors(sp.anchors, sp.closed, idx) : null;
            if (!pieces) return [sp];
            changed = true;
            return pieces.map(anchors => ({ anchors, closed: false }));
        });
        if (!changed) continue;
        consumed.push(id);
        if (subs.length > 1) {
            const p = pieceFromSubpaths(el, out.flat(), batchIds);
            if (p) created.push(p);
        } else {
            for (const piece of out[0]) { const p = pieceFromSubpaths(el, [piece], batchIds); if (p) created.push(p); }
        }
    }
    if (!consumed.length) {
        showToast('Cut at anchors: select anchors that are not the ends of an open path', 'info');
        return [];
    }
    pushToHistory();
    setStore('nodeSelection', []); // the anchor indices no longer exist
    replaceElementsPreservingOrder(consumed, created, created.map(c => c.id));
    showToast(`Cut at anchors: ${created.length} path${created.length === 1 ? '' : 's'}`, 'success');
    return created.map(c => c.id);
};

/**
 * Join two selected END anchors — Illustrator's Join with two end points selected, Inkscape's
 * Join Nodes. The two ends of one open path close it; ends of two different open paths (in one
 * element or two) become one path. Ends that already meet (within half a unit, as drawn) merge
 * into a single anchor; otherwise a straight segment joins them, or with a corner `style` the
 * two ends are carried on along their tangents to where they cross (see `joinPaths`). The
 * result keeps the style and transform of the path the first anchor belongs to. One undo step.
 */
export const joinSelectedAnchors = (nodes: NodeRefLite[] = store.nodeSelection, style: JoinStyle = { kind: 'straight' }): string[] => {
    const bad = (msg = 'Join anchors: select two end anchors of open paths') => { showToast(msg, 'info'); return [] as string[]; };
    if (nodes.length !== 2) return bad();
    const [na, nb] = nodes;
    const elA = store.elements.find(e => e.id === na.id), elB = store.elements.find(e => e.id === nb.id);
    if (!elA || !elB || elA.type !== 'path' || elB.type !== 'path' || elA.locked || elB.locked) return bad();
    const subsA = nodeSubpaths(elA);
    const spA = subsA[na.sub];
    const spB0 = nodeSubpaths(elB)[nb.sub];
    if (!spA || !spB0 || spA.closed || spB0.closed) return bad();
    const endA = endOf(na.i, spA.anchors.length), endB = endOf(nb.i, spB0.anchors.length);
    if (!endA || !endB) return bad();

    // Bring B's subpaths into A's frame: drawn by B, then back through A's transform.
    let subsBInA: CutSubpath[];
    if (elA.id === elB.id) subsBInA = subsA;
    else {
        const mA = elementMatrix(elA as any);
        let singular = false;
        const drawnB = drawnSubpaths(elB, nodeSubpaths(elB));
        subsBInA = mapSubpaths(drawnB, q => {
            const w = fromDrawn(elA as any, q, mA);
            if (!w) { singular = true; return q; }
            return { x: w.x - elA.x, y: w.y - elA.y };
        });
        if (singular) return bad('Join anchors: cannot join into a path flattened to a line');
    }
    // "Already meet" is judged where it is drawn, half a unit; in A's frame that is the same
    // half unit unless A is scaled, which is close enough for a merge tolerance.
    const tol = 0.5;

    let rings: CutSubpath[];
    if (elA.id === elB.id && na.sub === nb.sub) {
        if (endA === endB) return bad();
        const closedRing = closeSubpathStyled(spA.anchors, style, tol);
        if (typeof closedRing === 'string') return bad(`Join anchors${joinStyleNote(style)}: ${closedRing}`);
        rings = subsA.map((sp, i) => i === na.sub ? { anchors: closedRing, closed: true } : sp);
    } else {
        const joinedAnchors = joinEndsStyled(spA.anchors, endA, subsBInA[nb.sub].anchors, endB, style, tol);
        if (typeof joinedAnchors === 'string') return bad(`Join anchors${joinStyleNote(style)}: ${joinedAnchors}`);
        const joined = { anchors: joinedAnchors, closed: false };
        rings = [];
        subsA.forEach((sp, i) => {
            if (i === na.sub) rings.push(joined);
            else if (!(elA.id === elB.id && i === nb.sub)) rings.push(sp);
        });
        if (elA.id !== elB.id) subsBInA.forEach((sp, i) => { if (i !== nb.sub) rings.push(sp); });
    }
    const batchIds = new Set<string>();
    const piece = pieceFromSubpaths(elA, rings, batchIds);
    if (!piece) return bad();
    pushToHistory();
    setStore('nodeSelection', []);
    replaceElementsPreservingOrder(elA.id === elB.id ? [elA.id] : [elA.id, elB.id], [piece], [piece.id]);
    showToast((elA.id === elB.id && na.sub === nb.sub ? 'Joined anchors (closed)' : 'Joined anchors') + joinStyleNote(style), 'success');
    return [piece.id];
};

/**
 * Reverse Path Direction. The shape does not change; the order of its anchors does, which is
 * what decides where arrowheads, width profiles, dashes and text on a path start. Arrowheads
 * and a width profile are carried over so they stay on the same physical end; text on the
 * path deliberately follows the new direction (that is usually why you reverse it). The node
 * selection is remapped to the same anchors. One undo step.
 */
export const reversePathDirection = (ids: string[]): string[] => {
    const targets = store.elements.filter(e => ids.includes(e.id) && e.type === 'path' && !e.locked && nodeSubpaths(e).length);
    if (!targets.length) { showToast('Reverse: select a path', 'info'); return []; }
    pushToHistory();
    const counts = new Map<string, CutSubpath[]>();
    for (const t of targets) counts.set(t.id, nodeSubpaths(t));
    setStore('elements', list => list.map(el => {
        const subs = counts.get(el.id);
        if (!subs) return el;
        const rev = subs.map(sp => ({ closed: sp.closed, anchors: reverseSubpath(sp.anchors, sp.closed) }));
        const single = rev.length === 1;
        const e: any = {
            ...el,
            pathAnchors: single ? rev[0].anchors : undefined,
            pathClosed: single ? rev[0].closed : undefined,
            pathSubpaths: single ? undefined : rev,
        };
        // Same physical end, new direction.
        if (el.startArrowhead !== undefined || el.endArrowhead !== undefined) {
            e.startArrowhead = el.endArrowhead; e.endArrowhead = el.startArrowhead;
            e.startArrowheadSize = el.endArrowheadSize; e.endArrowheadSize = el.startArrowheadSize;
        }
        const wp = el.widthProfile as { t: number; width: number }[] | undefined;
        if (wp && wp.length && single && !rev[0].closed) {
            e.widthProfile = wp.map(p => ({ ...p, t: 1 - p.t })).sort((a, b) => a.t - b.t);
        }
        return e as DrawingElement;
    }));
    setStore('nodeSelection', sel => sel.map(n => {
        const subs = counts.get(n.id);
        const sp = subs?.[n.sub];
        return sp ? { ...n, i: reversedIndex(n.i, sp.anchors.length, sp.closed) } : n;
    }));
    bumpDirtyRevision();
    showToast(targets.length === 1 ? 'Reversed path direction' : `Reversed ${targets.length} paths`, 'success');
    return targets.map(t => t.id);
};

/**
 * Make Compound Path: combine the selected shapes/paths into ONE path with multiple
 * subpaths (even-odd fill), so overlapping regions become holes (donut, letter "O").
 */
export const makeCompoundPath = (ids: string[]): string[] => {
    const els = store.elements.filter(e => ids.includes(e.id));
    if (els.length < 2) { showToast('Make Compound: select 2+ shapes', 'info'); return []; }
    els.sort((a, b) => store.elements.indexOf(a) - store.elements.indexOf(b));
    const worldSubs = els.flatMap(elementToWorldSubs);
    if (worldSubs.length < 2) { showToast('Make Compound: need 2+ subpaths', 'info'); return []; }
    const base = els[0];
    const path = makePathFromWorldSubs(worldSubs, {
        backgroundColor: base.backgroundColor, fillStyle: base.fillStyle,
        strokeColor: base.strokeColor, strokeWidth: base.strokeWidth, strokeStyle: base.strokeStyle,
        renderStyle: base.renderStyle, opacity: base.opacity, roughness: base.roughness, layerId: base.layerId,
    });
    if (!path) return [];
    pushToHistory();
    setStore('elements', list => [...list.filter(e => !ids.includes(e.id)), path]);
    setStore('selection', [path.id]);
    showToast('Made compound path', 'success');
    return [path.id];
};

/**
 * Release Compound Path: split a compound path's subpaths into separate single-subpath
 * path elements (the inverse of Make Compound). Each released subpath is node-editable.
 */
export const releaseCompoundPath = (ids: string[]): string[] => {
    const targets = store.elements.filter(e => ids.includes(e.id) && e.type === 'path' && (e.pathSubpaths?.length ?? 0) > 1);
    if (targets.length === 0) { showToast('Release: select a compound path', 'info'); return []; }
    const created: DrawingElement[] = [];
    for (const el of targets) {
        for (const sp of getPathSubpaths(el)) {
            const worldSub: WorldSub = { closed: sp.closed, anchors: sp.anchors.map(a => ({ ...a, x: el.x + a.x, y: el.y + a.y })) };
            const path = makePathFromWorldSubs([worldSub], {
                backgroundColor: el.backgroundColor, fillStyle: el.fillStyle,
                strokeColor: el.strokeColor, strokeWidth: el.strokeWidth, strokeStyle: el.strokeStyle,
                renderStyle: el.renderStyle, opacity: el.opacity, roughness: el.roughness, layerId: el.layerId,
            });
            if (path) created.push(path);
        }
    }
    if (created.length === 0) return [];
    const releaseIds = new Set(targets.map(t => t.id));
    pushToHistory();
    setStore('elements', list => [...list.filter(e => !releaseIds.has(e.id)), ...created]);
    setStore('selection', created.map(c => c.id));
    showToast(`Released ${created.length} subpaths`, 'success');
    return created.map(c => c.id);
};

export const applyMindmapStyling = (rootId: string) => {
    const engine = new MindmapLayoutEngine();
    const tree = engine.buildTree(rootId, store.elements);
    if (!tree) return;

    pushToHistory();

    engine.applySemanticStyling(tree);

    const updates = engine.getUpdates(tree, store.elements);

    // Batch update elements
    const newElements = store.elements.map(el => {
        const update = updates.get(el.id);
        if (update) {
            return { ...el, ...update };
        }
        return el;
    });

    setStore("elements", newElements);

    // Refresh connectors after style changes
    for (const el of store.elements) {
        if ((el.type === 'organicBranch' || el.type === 'arrow' || el.type === 'line')
            && (el.startBinding || el.endBinding)) {
            refreshBoundLine(el.id, () => store.elements, (id, upd) => updateElement(id, upd, false));
        }
    }

    showToast(`Semantic styling applied to branch`, 'success');
};

// --- Transient Element Cleanup (Ink Overlay) ---
let inkCleanupIntervalId: ReturnType<typeof setInterval> | null = null;

export function startInkCleanupIfNeeded() {
    if (inkCleanupIntervalId !== null) return;

    inkCleanupIntervalId = setInterval(() => {
        const now = Date.now();
        const expiredIds = store.elements
            .filter(el => el.ttl && now > el.ttl)
            .map(el => el.id);

        if (expiredIds.length > 0) {
            setStore("elements", (elements) =>
                elements.filter(el => !expiredIds.includes(el.id))
            );
        }

        // Stop interval when no more TTL elements exist
        if (!store.elements.some(el => el.ttl)) {
            clearInterval(inkCleanupIntervalId!);
            inkCleanupIntervalId = null;
        }
    }, 500);
}
export const renameElement = (oldId: string, newId: string) => {
    if (!newId || oldId === newId) return;
    if (store.elements.some(e => e.id === newId)) {
        showToast("ID already exists", "error");
        return;
    }

    pushToHistory();

    setStore("elements", (els) => els.map(el => {
        // Update the element itself
        if (el.id === oldId) {
            return { ...el, id: newId };
        }

        // Update references in other elements
        let changes: Partial<DrawingElement> = {};

        if (el.parentId === oldId) changes.parentId = newId;
        if (el.orbitCenterId === oldId) changes.orbitCenterId = newId;

        if (el.startBinding?.elementId === oldId) {
            changes.startBinding = { ...el.startBinding, elementId: newId };
        }
        if (el.endBinding?.elementId === oldId) {
            changes.endBinding = { ...el.endBinding, elementId: newId };
        }

        if (Object.keys(changes).length > 0) {
            return { ...el, ...changes };
        }

        return el;
    }));

    // Update selection if selected
    if (store.selection.includes(oldId)) {
        setStore("selection", (ids) => ids.map(id => id === oldId ? newId : id));
    }
};
