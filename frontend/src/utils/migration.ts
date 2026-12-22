import type { DrawingElement, Layer, GridSettings } from '../types';
import type { DisplayState } from '../types/motion-types';

const DEFAULT_LAYER_ID = 'default-layer';

/**
 * Normalize an element by ensuring all required properties have sane defaults
 * This prevents runtime errors from missing properties in templates or old data
 */
export const normalizeElement = (el: Partial<DrawingElement> & { id: string; type: string }): DrawingElement => {
    return {
        // Core properties (required)
        id: el.id,
        type: el.type as any,
        x: el.x ?? 0,
        y: el.y ?? 0,
        width: el.width ?? 100,
        height: el.height ?? 100,

        // Style properties with sane defaults
        strokeColor: el.strokeColor ?? '#000000',
        backgroundColor: el.backgroundColor ?? 'transparent',
        fillStyle: el.fillStyle ?? 'hachure',
        strokeWidth: el.strokeWidth ?? 4,
        strokeStyle: el.strokeStyle ?? 'solid',
        roughness: el.roughness ?? 1,
        opacity: el.opacity ?? 100,
        angle: el.angle ?? 0,
        renderStyle: el.renderStyle ?? 'sketch',
        seed: el.seed ?? Math.floor(Math.random() * 2147483647),
        roundness: el.roundness ?? null,
        locked: el.locked ?? false,
        link: el.link ?? null,
        tag: el.tag ?? null,
        // Object-tree state. Passed through only when present, so documents
        // predating these fields stay untouched — and `visible` absent means
        // visible everywhere it is read. THIS FUNCTION IS A WHITELIST: a field
        // that isn't listed here is silently dropped from anything that passes
        // through it (templates, imports), so new fields must be added.
        ...(el.visible !== undefined && { visible: el.visible }),
        ...(el.name !== undefined && { name: el.name }),
        ...(el.sfRole !== undefined && { sfRole: el.sfRole }),
        ...(el.stickRig !== undefined && { stickRig: el.stickRig }),

        // Layer reference
        layerId: el.layerId || DEFAULT_LAYER_ID,

        // Optional properties (passed through if present)
        ...(el.points && { points: el.points }),
        ...(el.pointsEncoding !== undefined && { pointsEncoding: el.pointsEncoding }),
        ...(el.eraseStrokes !== undefined && { eraseStrokes: el.eraseStrokes }),
        ...(el.startArrowhead !== undefined && { startArrowhead: el.startArrowhead }),
        ...(el.endArrowhead !== undefined && { endArrowhead: el.endArrowhead }),
        ...(el.text !== undefined && { text: el.text }),
        ...(el.rawText !== undefined && { rawText: el.rawText }),
        ...(el.fontSize !== undefined && { fontSize: el.fontSize }),
        ...(el.fontFamily !== undefined && { fontFamily: el.fontFamily }),
        ...(el.fontWeight !== undefined && { fontWeight: el.fontWeight }),
        ...(el.fontStyle !== undefined && { fontStyle: el.fontStyle }),
        ...(el.textAlign !== undefined && { textAlign: el.textAlign }),
        ...(el.verticalAlign !== undefined && { verticalAlign: el.verticalAlign }),
        ...(el.textColor !== undefined && { textColor: el.textColor }),
        ...(el.textHighlightEnabled !== undefined && { textHighlightEnabled: el.textHighlightEnabled }),
        ...(el.textHighlightColor !== undefined && { textHighlightColor: el.textHighlightColor }),
        ...(el.textHighlightPadding !== undefined && { textHighlightPadding: el.textHighlightPadding }),
        ...(el.textHighlightRadius !== undefined && { textHighlightRadius: el.textHighlightRadius }),
        ...(el.containerId !== undefined && { containerId: el.containerId }),
        ...(el.containerText !== undefined && { containerText: el.containerText }),
        ...(el.labelPosition !== undefined && { labelPosition: el.labelPosition }),
        ...(el.fileId !== undefined && { fileId: el.fileId }),
        ...(el.scale !== undefined && { scale: el.scale }),
        ...(el.crop !== undefined && { crop: el.crop }),
        ...(el.status !== undefined && { status: el.status }),
        ...(el.dataURL !== undefined && { dataURL: el.dataURL }),
        ...(el.mimeType !== undefined && { mimeType: el.mimeType }),
        ...(el.groupIds !== undefined && { groupIds: el.groupIds }),
        ...(el.groupNames !== undefined && { groupNames: el.groupNames }),
        // Text run/spacing state. `letterSpacing` and the rich-text spans were missing from
        // this whitelist, so opening a pre-slide-format drawing quietly flattened tracking and
        // every bold/coloured/sized run in it. `lineHeight` is new and listed from the start.
        ...(el.letterSpacing !== undefined && { letterSpacing: el.letterSpacing }),
        ...(el.lineHeight !== undefined && { lineHeight: el.lineHeight }),
        ...(el.richText !== undefined && { richText: el.richText }),
        ...(el.richContainerText !== undefined && { richContainerText: el.richContainerText }),
        ...(el.symbolId !== undefined && { symbolId: el.symbolId }),
        ...(el.loopMode !== undefined && { loopMode: el.loopMode }),
        ...(el.firstFrame !== undefined && { firstFrame: el.firstFrame }),
        ...(el.contentId !== undefined && { contentId: el.contentId }),
        ...(el.boundElements !== undefined && { boundElements: el.boundElements }),
        ...(el.isSelected !== undefined && { isSelected: el.isSelected }),
        ...(el.startBinding !== undefined && { startBinding: el.startBinding }),
        ...(el.endBinding !== undefined && { endBinding: el.endBinding }),
        ...(el.curveType !== undefined && { curveType: el.curveType }),
        ...(el.parentId !== undefined && { parentId: el.parentId }),
        ...(el.isCollapsed !== undefined && { isCollapsed: el.isCollapsed }),
        ...(el.mindmapDir !== undefined && { mindmapDir: el.mindmapDir }),
        ...(el.pathAnchors !== undefined && { pathAnchors: el.pathAnchors }),
        ...(el.pathClosed !== undefined && { pathClosed: el.pathClosed }),
        ...(el.pathSubpaths !== undefined && { pathSubpaths: el.pathSubpaths }),
        ...(el.constrained !== undefined && { constrained: el.constrained }),
        ...(el.autoResize !== undefined && { autoResize: el.autoResize }),
        ...(el.starPoints !== undefined && { starPoints: el.starPoints }),
        ...(el.polygonSides !== undefined && { polygonSides: el.polygonSides }),
        ...(el.borderRadius !== undefined && { borderRadius: el.borderRadius }),
        ...(el.radiusTL !== undefined && { radiusTL: el.radiusTL }),
        ...(el.radiusTR !== undefined && { radiusTR: el.radiusTR }),
        ...(el.radiusBR !== undefined && { radiusBR: el.radiusBR }),
        ...(el.radiusBL !== undefined && { radiusBL: el.radiusBL }),
        ...(el.cornerStyle !== undefined && { cornerStyle: el.cornerStyle }),
        ...(el.cornerRoundness !== undefined && { cornerRoundness: el.cornerRoundness }),
        ...(el.burstPoints !== undefined && { burstPoints: el.burstPoints }),
        ...(el.tailPosition !== undefined && { tailPosition: el.tailPosition }),
        ...(el.shapeRatio !== undefined && { shapeRatio: el.shapeRatio }),
        ...(el.drawInnerBorder !== undefined && { drawInnerBorder: el.drawInnerBorder }),
        ...(el.innerBorderColor !== undefined && { innerBorderColor: el.innerBorderColor }),
        ...(el.innerBorderDistance !== undefined && { innerBorderDistance: el.innerBorderDistance }),
        ...(el.strokeLineJoin !== undefined && { strokeLineJoin: el.strokeLineJoin }),
        ...(el.strokeLineCap !== undefined && { strokeLineCap: el.strokeLineCap }),
        ...(el.strokeAlign !== undefined && { strokeAlign: el.strokeAlign }),
        ...(el.fillDensity !== undefined && { fillDensity: el.fillDensity }),
        ...(el.patternFill !== undefined && { patternFill: el.patternFill }),
        ...(el.patternSwatchId !== undefined && { patternSwatchId: el.patternSwatchId }),
        ...(el.appearance !== undefined && { appearance: el.appearance }),
        ...(el.transformEffect !== undefined && { transformEffect: el.transformEffect }),
        ...(el.extrude !== undefined && { extrude: el.extrude }),
        ...(el.inflate !== undefined && { inflate: el.inflate }),
        ...(el.revolve3d !== undefined && { revolve3d: el.revolve3d }),
        ...(el.turntable !== undefined && { turntable: el.turntable }),

        // Shadows
        ...(el.shadowEnabled !== undefined && { shadowEnabled: el.shadowEnabled }),
        ...(el.shadowColor !== undefined && { shadowColor: el.shadowColor }),
        ...(el.shadowBlur !== undefined && { shadowBlur: el.shadowBlur }),
        ...(el.shadowOffsetX !== undefined && { shadowOffsetX: el.shadowOffsetX }),
        ...(el.shadowOffsetY !== undefined && { shadowOffsetY: el.shadowOffsetY }),

        // Gradients
        ...(el.gradientStart !== undefined && { gradientStart: el.gradientStart }),
        ...(el.gradientEnd !== undefined && { gradientEnd: el.gradientEnd }),
        ...(el.gradientDirection !== undefined && { gradientDirection: el.gradientDirection }),
        ...(el.gradientStops !== undefined && { gradientStops: el.gradientStops }),
        ...(el.gradientType !== undefined && { gradientType: el.gradientType }),
        ...(el.gradientHandlePositions !== undefined && { gradientHandlePositions: el.gradientHandlePositions }),

        // Effects
        ...(el.blendMode !== undefined && { blendMode: el.blendMode }),
        ...(el.filter !== undefined && { filter: el.filter }),

        // Animation Settings
        ...(el.entranceAnimation !== undefined && { entranceAnimation: el.entranceAnimation }),
        ...(el.animations !== undefined && { animations: el.animations }),

        // Control Points
        ...(el.controlPoints !== undefined && { controlPoints: el.controlPoints }),

        // Motion Graphics
        ...(el.flowAnimation !== undefined && { flowAnimation: el.flowAnimation }),
        ...(el.flowSpeed !== undefined && { flowSpeed: el.flowSpeed }),
        ...(el.flowStyle !== undefined && { flowStyle: el.flowStyle }),
        ...(el.flowColor !== undefined && { flowColor: el.flowColor }),
        ...(el.flowDensity !== undefined && { flowDensity: el.flowDensity }),
        ...(el.isMotionPath !== undefined && { isMotionPath: el.isMotionPath }),

        // Code Block
        ...(el.codeShowLineNumbers !== undefined && { codeShowLineNumbers: el.codeShowLineNumbers }),
        ...(el.codeStartLineNumber !== undefined && { codeStartLineNumber: el.codeStartLineNumber }),
        ...(el.codeHighlightLine !== undefined && { codeHighlightLine: el.codeHighlightLine }),
        ...(el.codeScrollOffset !== undefined && { codeScrollOffset: el.codeScrollOffset }),
        // Data Structure
        ...(el.dsShowIndices !== undefined && { dsShowIndices: el.dsShowIndices }),
        ...(el.dsDirection !== undefined && { dsDirection: el.dsDirection }),
        ...(el.dsItemColor !== undefined && { dsItemColor: el.dsItemColor }),
        ...(el.dsHighlightIndex !== undefined && { dsHighlightIndex: el.dsHighlightIndex }),
        ...(el.dsPointerIndex !== undefined && { dsPointerIndex: el.dsPointerIndex }),
        ...(el.dsCapacity !== undefined && { dsCapacity: el.dsCapacity }),
        ...(el.dsAnimProgress !== undefined && { dsAnimProgress: el.dsAnimProgress }),
        ...(el.dsAnimStyle !== undefined && { dsAnimStyle: el.dsAnimStyle }),
        ...(el.dsPersistChanges !== undefined && { dsPersistChanges: el.dsPersistChanges }),
        ...(el.dsHighlightIndex2 !== undefined && { dsHighlightIndex2: el.dsHighlightIndex2 }),
        ...(el.dsHighlightColor !== undefined && { dsHighlightColor: el.dsHighlightColor }),
        ...(el.dsHighlightColor2 !== undefined && { dsHighlightColor2: el.dsHighlightColor2 }),
        ...(el.dsSortedBoundary !== undefined && { dsSortedBoundary: el.dsSortedBoundary }),
        ...(el.dsSortedBoundaryEnd !== undefined && { dsSortedBoundaryEnd: el.dsSortedBoundaryEnd }),
    } as DrawingElement;
};

export const migrateElements = (elements: any[]): DrawingElement[] => {
    return elements.map(el => normalizeElement(el));
};

export const migrateDrawingData = (data: any): {
    elements: DrawingElement[];
    layers: Layer[];
    viewState: { scale: number; panX: number; panY: number };
    gridSettings?: GridSettings;
    globalSettings?: GlobalSettings;
    canvasBackgroundColor?: string;
    states?: DisplayState[];
    initialStateId?: string;
} => {
    // Use existing layers or create default
    const layers: Layer[] = data.layers || [
        {
            id: DEFAULT_LAYER_ID,
            name: 'Layer 1',
            visible: true,
            locked: false,
            opacity: 1,
            order: 0,
            backgroundColor: 'transparent',
            colorTag: undefined,
            parentId: undefined,
            isGroup: false,
            expanded: true
        }
    ];

    // Ensure all layers have grouping properties
    const migratedLayers = layers.map(l => ({
        ...l,
        parentId: l.parentId,
        isGroup: l.isGroup ?? false,
        expanded: l.expanded ?? true
    }));

    // Ensure all elements have required properties with defaults
    const elements = migrateElements(data.elements || []);

    return {
        elements,
        layers: migratedLayers,
        viewState: data.viewState || { scale: 1, panX: 0, panY: 0 },
        gridSettings: data.gridSettings,
        globalSettings: data.globalSettings,
        canvasBackgroundColor: data.canvasBackgroundColor,
        states: data.states || [],
        initialStateId: data.initialStateId
    };
};

import type { SlideDocument, Slide, GlobalSettings } from '../types/slide-types';

/** The SlideDocument version this build writes, and the newest it can read. */
export const CURRENT_DOC_VERSION = 4;

/** A document written by a newer Yappy. Opening it as legacy (the old behaviour)
 *  dropped its slides, and the next autosave made the loss permanent. */
export class DocumentTooNewError extends Error {
    readonly version: number;
    constructor(version: number) {
        super(`This file was saved by a newer version of Yappy (document format v${version}; this version reads up to v${CURRENT_DOC_VERSION}). Reload the app to update, then open it again.`);
        this.name = 'DocumentTooNewError';
        this.version = version;
    }
}

/** Throws DocumentTooNewError when `data` claims a version this build doesn't know. */
export const assertReadableVersion = (data: any): void => {
    const v = data?.version;
    if (typeof v === 'number' && v > CURRENT_DOC_VERSION) throw new DocumentTooNewError(v);
};

/**
 * Every top-level key a SlideDocument is read from or written to. Anything else was
 * written by a build that knows more than this one; it is carried through to the next
 * save untouched (see `setDocumentExtras`) rather than silently dropped.
 */
const KNOWN_DOC_KEYS = new Set([
    'version', 'metadata', 'elements', 'layers', 'slides', 'globalSettings', 'gridSettings',
    'guides', 'symmetry', 'states', 'symbols', 'graphicStyles', 'swatches', 'patterns',
    'artboards', 'dimensionAnnotations', 'compositionTracks', 'tinyflyClips', 'animTimeline',
    'animScenes', 'gameScript', 'gameAuthoringMode', 'sceneBehaviors', 'gameVars', 'blueprints',
    // legacy (v1/v2, or migrated on load)
    'blueprint', 'viewState', 'canvasBackgroundColor', 'initialStateId',
]);

let documentExtras: Record<string, unknown> = {};

/** Remember the unknown top-level keys of the document being opened (replacing the last one's). */
export const setDocumentExtras = (doc: any): void => {
    documentExtras = {};
    if (!doc || typeof doc !== 'object' || !isSlideDocument(doc)) return;
    for (const [k, v] of Object.entries(doc)) {
        if (!KNOWN_DOC_KEYS.has(k)) documentExtras[k] = JSON.parse(JSON.stringify(v ?? null));
    }
};

/** A deep copy of the open document's unknown keys, for the save builder to write back. */
export const getDocumentExtras = (): Record<string, unknown> => JSON.parse(JSON.stringify(documentExtras));

/**
 * Check if data is already in the v3+ slide format (v3 or v4)
 */
export const isSlideDocument = (data: any): data is SlideDocument => {
    return data && (data.version === 3 || data.version === 4) && Array.isArray(data.slides);
};

/**
 * Migrate legacy v2 format to new v3 slide format
 */
export const migrateToSlideFormat = (data: any): SlideDocument => {
    // A newer format is not legacy: refuse it rather than rebuild it as one slide.
    assertReadableVersion(data);
    // If already v3, return as-is
    if (isSlideDocument(data)) {
        return data;
    }

    // Migrate the drawing data first (handles element/layer normalization)
    const migrated = migrateDrawingData(data);

    // Create a single slide from the legacy data (Spatial Viewport)
    // Random id (same scheme as createDefaultSlide) — keeps this module free of
    // store imports so pure consumers (templates, tests) can use normalizeElement.
    const slide: Slide = {
        id: `slide-${crypto.randomUUID()}`,
        name: 'Slide 1',
        spatialPosition: { x: 0, y: 0 },
        dimensions: { width: 1920, height: 1080 }, // Default for migrated slides
        backgroundColor: migrated.canvasBackgroundColor || '#ffffff',
        order: 0
    };

    return {
        version: 4,
        metadata: {
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        elements: migrated.elements,
        layers: migrated.layers,
        slides: [slide],
        globalSettings: data.globalSettings || {},
        gridSettings: migrated.gridSettings,
        states: migrated.states
    };
};

/**
 * Extract the current slide data in legacy format (for backward compatibility)
 * Useful when app still works with single canvas internally
 */
export const extractSlideAsLegacy = (doc: SlideDocument, slideIndex: number = 0): {
    elements: DrawingElement[];
    layers: Layer[];
    viewState: { scale: number; panX: number; panY: number };
    gridSettings?: GridSettings;
    globalSettings?: GlobalSettings;
    canvasBackgroundColor?: string;
    states?: DisplayState[];
    initialStateId?: string;
} => {
    const slide = doc.slides[slideIndex];
    if (!slide) {
        return {
            elements: [],
            layers: [{
                id: DEFAULT_LAYER_ID,
                name: 'Layer 1',
                visible: true,
                locked: false,
                opacity: 1,
                order: 0,
                backgroundColor: 'transparent'
            }],
            viewState: { scale: 1, panX: 0, panY: 0 }
        };
    }

    return {
        elements: doc.elements,
        layers: doc.layers,
        viewState: { scale: 1, panX: -slide.spatialPosition.x, panY: -slide.spatialPosition.y },
        gridSettings: doc.gridSettings,
        globalSettings: doc.globalSettings,
        canvasBackgroundColor: slide.backgroundColor || '#ffffff',
        states: doc.states
    };
};
