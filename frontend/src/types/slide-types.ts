import type { DrawingElement, Layer, GridSettings, FillStyle, GradientStop, Guide } from '../types';
import type { DisplayState } from './motion-types';
import { createDefaultAnimTimeline } from './anim-types';

/**
 * Available slide transition types
 */
export type SlideTransitionType =
    | 'none'
    | 'fade'
    | 'slide-left'
    | 'slide-right'
    | 'slide-up'
    | 'slide-down'
    | 'zoom-in'
    | 'zoom-out'
    | 'morph'
    // Both slides on screen at once (utils/animation/composite-transition.ts). The direction is
    // the way the effect moves: wipe-left reveals the new slide from the right edge, moving left.
    | 'wipe-left' | 'wipe-right' | 'wipe-up' | 'wipe-down'
    | 'cover-left' | 'cover-right' | 'cover-up' | 'cover-down'
    | 'uncover-left' | 'uncover-right' | 'uncover-up' | 'uncover-down'
    | 'split-horizontal-out' | 'split-horizontal-in' | 'split-vertical-out' | 'split-vertical-in';

/**
 * Available easing functions for transitions
 */
export type SlideTransitionEasing =
    | 'linear'
    | 'easeInQuad'
    | 'easeOutQuad'
    | 'easeInOutQuad'
    | 'easeInCubic'
    | 'easeOutCubic'
    | 'easeInOutCubic'
    | 'easeOutBack'
    | 'easeSpring';

/**
 * Configuration for a slide transition
 */
export interface SlideTransition {
    type: SlideTransitionType;
    duration: number;  // milliseconds
    easing: SlideTransitionEasing;
}

/**
 * Default transition settings
 */
export const DEFAULT_SLIDE_TRANSITION: SlideTransition = {
    type: 'none',
    duration: 500,
    easing: 'easeInOutQuad'
};

/**
 * Represents a single slide frame in the spatial canvas
 */
export interface Slide {
    id: string;
    name: string;
    spatialPosition: { x: number, y: number };
    dimensions: { width: number, height: number }; // slide dimensions in canvas units
    order: number;
    backgroundColor?: string;
    fillStyle?: FillStyle;
    gradientStops?: GradientStop[];
    gradientDirection?: number;
    backgroundImage?: string;
    backgroundOpacity?: number;
    canvasTexture?: 'none' | 'dots' | 'grid' | 'graph' | 'paper' | 'notebook';
    thumbnail?: string; // Data URL preview
    transition?: SlideTransition; // Transition when entering this slide
    lastViewState?: { scale: number; panX: number; panY: number }; // Persisted viewport state
    /** Speaker notes: plain text, one paragraph per line. Shown in the notes strip under the
     *  canvas and in the presenter view; never drawn on the slide. Round-trips PPTX notes. */
    notes?: string;
    /** Skipped by the show (next/previous, presenting from the start) but kept in the file,
     *  the navigator and exports. A link can still go to it, as in PowerPoint. PPTX `show="0"`. */
    hidden?: boolean;
    /** A named section starts at this slide and runs to the next slide that names one
     *  (PowerPoint's `p14:sectionLst`). Absent: the slide belongs to the section above it. */
    section?: string;
    /** While presenting, move on by itself this many ms after the slide (or its last build step)
     *  appears. Absent: wait for a click. PPTX `advTm`. */
    advanceAfter?: number;
    /** This page's own drawing scale (10 for 1:10). Absent: the drawing's, from
     *  `GlobalSettings.drawingScale`. Read it with `pageScale()` / `scaleAt()`. */
    drawingScale?: number;
}

/**
 * Document types:
 * - 'infinite': free-form infinite canvas
 * - 'slides': paged presentation (16:9 slides, transitions, present mode)
 * - 'design': paged Canva-style design document (fixed-size pages, size presets)
 * - 'game': single fixed Stage + Arcade runtime
 * - 'animation': single fixed Stage + frame-based timeline (Animate-class)
 * 'slides' and 'design' share the same paged substrate (Slide frames).
 */
export type DocType = 'infinite' | 'slides' | 'design' | 'game' | 'animation';

/**
 * True for document types built on a paged Slide "stage" frame (slides, design,
 * game, animation). Controls page rendering, page-exact export, and the Play stage.
 */
export const isPagedDocType = (t?: string | null): boolean => t === 'slides' || t === 'design' || t === 'game' || t === 'animation';

/**
 * True for MULTI-PAGE / presentation documents (slides + design) — the ones with a
 * slide navigator, "Add Page", page-control toolbar and Present mode. A `game` is a
 * single fixed stage, so it is paged but NOT multi-page (no slide/present chrome).
 */
export const isMultiPageDocType = (t?: string | null): boolean => t === 'slides' || t === 'design';

/**
 * Metadata for a slide document
 */
export interface SlideDocumentMetadata {
    name?: string;
    createdAt?: string;
    updatedAt?: string;
    docType?: DocType;
}

/**
 * Global settings that apply across the entire canvas
 */
export interface GlobalSettings {
    theme?: 'light' | 'dark' | 'focus' | 'system';
    defaultStyles?: Partial<DrawingElement>;
    animationEnabled?: boolean; // Global toggle
    reducedMotion?: boolean;    // Accessibility preference
    renderStyle?: 'sketch' | 'architectural'; // Default style for new elements
    showQuickToolbar?: boolean; // Toggle floating quick toolbar
    /** Draw a small arc where a connector crosses another (default true). */
    connectorJumps?: boolean;
    showDimensions?: boolean;   // Live W×H / X,Y badge under the selection (default OFF)
    colorPalette?: string;      // ID of the active color palette (see config/color-palettes.ts)
    smartShape?: boolean;       // Hold-to-correct: dwell at end of a pen stroke snaps it to a clean shape (default on)
    defaultTool?: 'inkbrush' | 'fineliner' | 'selection'; // Tool active when the app opens (default selection)
    keepToolActive?: boolean;   // Keep the drawing tool selected after each shape instead of snapping back to Select (default ON)
    pointerStyle?: 'crosshair' | 'circle' | 'arrow';      // Canvas cursor while a drawing tool is active (default crosshair)
    penPressure?: boolean;      // Use Apple Pencil force / pointer pressure for variable stroke width (default on)
    pencilOnly?: boolean;       // With a drawing tool, a finger moves the canvas and only a stylus or mouse draws (default off)
    penStabilization?: number;  // Pulled-string "lazy brush" strength 0..1 for freehand inking (0 = off, default)
    fillShapeMode?: boolean;    // Alchemy-style: a freehand stroke commits as a filled silhouette instead of a line
    mindmapAutoLayout?: boolean;       // Auto-reflow mindmap trees on every add/collapse/delete/reparent (default on)
    mindmapLayoutDirection?: 'horizontal-right' | 'horizontal-left' | 'vertical-down' | 'vertical-up' | 'radial' | 'balanced'; // Default direction for trees with no explicit choice
    mindmapSpacing?: number;           // Gap between whole subtrees, px (default 100). Scales the layout's breathing room.
    mindmapLeafSpacing?: number;       // Gap between two adjacent LEAF siblings, px (default 30) — tighter than between subtrees
    toolbarDock?: 'left' | 'right' | 'top' | 'bottom' | 'float'; // Dock the main toolbar to a window edge (reserving space) or leave it floating over the canvas
    toolbarVertical?: boolean;         // Orient the main toolbar vertically (left edge) instead of horizontally (top)
    toolbarWrap?: number;              // Wrap toolbar icons into a grid of this pixel width (0/undefined = single line)
    timelapseAutoRecord?: boolean;     // Automatically capture a process time-lapse for every session (default off)
    timelapseCaptureWidth?: number;    // Longest-edge resolution (px) for captured time-lapse frames (default 1024)
    timelapseTargetDuration?: number;  // Target length (seconds) for the exported time-lapse video (default 30)
    historyDepth?: number;             // Max undo states retained (default 50)
    nudgeStep?: number;                // Arrow-key nudge, world px (default 1; utils/nudge.ts)
    nudgeStepLarge?: number;           // Shift+arrow nudge, world px (default 10)
    nudgeStepFine?: number;            // Ctrl/Cmd+arrow nudge, world px (default 0.1)
    bleed?: number;                    // Print bleed margin (px) drawn around artboards; >0 also shows crop marks
    measurementUnit?: import('../utils/units').MeasurementUnit; // Display unit for measurement readouts (HUD/Measure/dimensions). Default px.
    /** Drawing scale: real lengths per length on the page (50 for 1:50; absent = 1:1). Saved with
     *  the document. Changes what readouts and size fields say, never the artwork. Ignored in px. */
    drawingScale?: number;
    exportIncludeDimensions?: boolean;    // Opt-in: bake dimension annotations into PNG/JPG/SVG/PDF exports. Default off.
    showPathfinderBar?: boolean;          // Opt-in: floating Pathfinder strip on multi-selection. Default OFF — selecting
                                          // two objects is routine, combining them is rare and destructive.
    /**
     * Teaching mode: strip the app back to the common drawing tools for instructor-led
     * sessions. Forces the minimal toolbar and hides the professional vector surface
     * (Vector Tools, Shape Builder, Pathfinder, the Pen/path tool, dimension badges).
     * An app-level preference like `showDimensions` — read from localStorage only, never
     * from a loaded document, so opening someone else's file cannot flip it. Default OFF.
     */
    teachingMode?: boolean;
    /**
     * Dev mode: reveal work-in-progress surfaces that are not ready for everyday users
     * (today the Game builder; more will hang off this flag as they are built). Like
     * `teachingMode` an app-level preference read from localStorage only, never from a
     * loaded document — a file someone sent you must not be able to unlock unfinished
     * features. Default OFF. Gate new WIP UI with `isDevMode()` from the store.
     */
    devMode?: boolean;
    /** The show starts again from the first slide after the last one, until Esc — for a kiosk
     *  or an unattended screen (PowerPoint's "Loop continuously until Esc"). Saved with the
     *  document, unlike the editor preferences above. */
    slideShowLoop?: boolean;
}

/**
 * The new v4 document format with spatial unified canvas
 */
export interface SlideDocument {
    version: 4;
    metadata: SlideDocumentMetadata;
    elements: DrawingElement[];
    layers: Layer[];
    slides: Slide[];
    globalSettings?: GlobalSettings;
    gridSettings?: GridSettings;
    /** Ruler guides (including layout guides from Rows & Columns). Absent in older files. */
    guides?: Guide[];
    /** Drawing symmetry: mode, axis centre, spokes and tilt. Saved with the document
     *  so a mandala reopens on the axis you drew it on. The transient move-axis mode
     *  (`editing`) is deliberately NOT persisted — reopening a file with drawing
     *  suspended reads as a bug. */
    symmetry?: {
        mode: 'off' | 'vertical' | 'horizontal' | 'both' | 'radial' | 'kaleidoscope';
        cx: number;
        cy: number;
        radialCount: number;
        angle: number;
        /** Ring guides. Absent in documents saved before they existed; the loader
         *  spreads over `defaultSymmetryState()`, so they default to off. */
        rings?: number;
        ringSpacing?: number;
    };
    states?: DisplayState[];
    symbols?: import('../types').SymbolDef[];
    artboards?: import('../types').Artboard[];
    graphicStyles?: import('../types').GraphicStyle[];
    swatches?: import('../types').Swatch[];
    patterns?: import('../types').PatternSwatch[];
    /** Persistent dimension annotations (precision-measurement Phase 5). */
    dimensionAnnotations?: import('../utils/dimension-geometry').DimensionAnnotation[];
    /** After-Effects keyframe animation tracks (absolute-time PropertyTracks). */
    compositionTracks?: import('./motion-types').PropertyTrack[];
    /** tinyfly animations bound to elements (tinyfly JSON + target → element id). */
    tinyflyClips?: import('./motion-types').TinyflyClip[];
    /** Animation mode: the ACTIVE scene's frame timeline (docType 'animation' only). */
    animTimeline?: import('./anim-types').AnimTimeline;
    /** Animation mode, multi-scene: EVERY scene's timeline keyed by its slide id
     *  (each slide = one scene). Single-scene docs may omit this. */
    animScenes?: Record<string, import('./anim-types').AnimTimeline>;
    /** Arcade: JavaScript game script run by the in-editor Play mode and the HTML player.
     *  When the visual builder is used, this is regenerated from the behaviors. */
    gameScript?: string;
    /** Arcade: how the game is authored — 'visual' (blocks) or 'code' (script is source). */
    gameAuthoringMode?: 'visual' | 'code';
    /** Arcade visual builder: scene-level WHEN→DO rules (on start, score, win/lose). */
    sceneBehaviors?: import('../types').DrawingElement['behaviors'];
    /** Arcade visual builder: declared game variables with their starting values. */
    gameVars?: { name: string; initial: number }[];
    /** Arcade Blueprint: owner-keyed execution-flow graphs ('' = scene, tag = sprite). */
    blueprints?: Record<string, import('../game/blueprint-types').Blueprint>;
    /** @deprecated legacy single scene-level Blueprint (migrated into `blueprints['']`). */
    blueprint?: import('../game/blueprint-types').Blueprint;
}

/**
 * Default slide factory
 */
export const createDefaultSlide = (id?: string, name?: string, x: number = 0, y: number = 0, dimensions?: { width: number, height: number }): Slide => ({
    id: id || crypto.randomUUID(),
    name: name || 'Slide 1',
    spatialPosition: { x, y },
    dimensions: dimensions ? { ...dimensions } : { width: 1920, height: 1080 }, // Default 1080p
    backgroundColor: '',
    order: 0,
    transition: { ...DEFAULT_SLIDE_TRANSITION }
});

/**
 * Create a new empty slide document
 */
export const createSlideDocument = (name?: string, docType: DocType = 'slides', pageSize?: { width: number, height: number }, anim?: { fps?: number, frameCount?: number }): SlideDocument => ({
    version: 4,
    metadata: {
        name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        docType
    },
    elements: [],
    layers: [{
        id: 'default-layer',
        name: 'Layer 1',
        visible: true,
        locked: false,
        opacity: 1,
        order: 0,
        backgroundColor: 'transparent'
    }],
    ...(docType === 'animation' && {
        animTimeline: createDefaultAnimTimeline(['default-layer'], anim?.fps, anim?.frameCount)
    }),
    slides: [createDefaultSlide(undefined, docType === 'game' || docType === 'animation' ? 'Stage' : docType === 'design' ? 'Page 1' : 'Slide 1', 0, 0, pageSize)],
    globalSettings: {},
    gridSettings: {
        enabled: false,
        snapToGrid: false,
        objectSnapping: true,
        gridSize: 20,
        gridColor: '#cccccc',
        gridOpacity: 0.5,
        style: 'lines'
    }
});
