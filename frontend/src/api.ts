import { threePointMode, setThreePointMode } from './store/three-point-mode';
import { addPages, removePages } from './store/pages';
import { segmentDeleteAt, segmentDeleteInRect, segmentDeleteAlongStroke } from './store/segment-delete';
import { invertSelection, cycleSelection, selectSame } from './store/select-commands';
import type { SameKey } from './utils/selection-commands';
import { repeatLastAction, type RepeatResult } from './store/repeat';
import { scaleAbout as nodeScaleAbout, rotateAbout as nodeRotateAbout } from './utils/node-transform';
import { nodeTransformMode, setNodeTransformMode } from './store/node-transform-mode';
import { smartDuplicate, toggleAllSnapping, setSelectVariant, type SelectVariant } from './store/app-store';
import { nudgeStep, NUDGE_KEYS } from './utils/nudge';
import { bendGrabbedSegment } from './utils/node-editing';
import { editableSubpaths as editableSubpathsOf } from './utils/tool-handlers/selection-handler';
import { pushToHistory as pushHistoryStep } from './store/app-store';
import { viewCentreWorld, setIsExportOpen } from "./store/app-store";
import { findInDocument, replaceAllInDocument, listDocumentFonts, replaceDocumentFont, textStatsIn } from './store/find-replace';
import { openFindReplace } from './components/find-replace-dialog';
import { openMissingFonts, listMissingFonts } from './components/missing-fonts-dialog';
import { openGlyphs, insertIntoEditor } from './components/glyph-panel';
import { openWordCount } from './components/word-count-panel';
import { GLYPHS, searchGlyphs } from './utils/glyphs';
import { autoLayout as autoLayoutSelection } from './utils/auto-layout';
import {
    store, addElement, updateElement, deleteElements, setViewState, rotateView, resetRotation, pushToHistory, setStore, zoomToFit,
    undo, redo, withoutHistory, withCommandHistory, undoLabel, redoLabel, getHistoryEntries, setHistoryEngine, historyEngine, groupSelected, ungroupSelected, duplicateElement, toggleTheme, setTheme, type Theme,
    addLayer, deleteLayer, setActiveLayer, setLayerBlendMode, mergeLayerDown, flattenLayers, isolateLayer, showAllLayers,
    updateLayer, duplicateLayer, reorderLayers, moveElementsToLayer, createLayerGroup, toggleLayerGroupExpansion, setGridStyle, setGridOrigin, setGridOriginToSelection, toggleGuidesVisible, addLayoutGuides,
    isLayerVisible, isLayerLocked,
    toggleGrid, toggleSnapToGrid, toggleCommandPalette, togglePropertyPanel, togglePresentationMode,
    toggleLayerPanel, toggleHistoryPanel, jumpToHistory, toggleGraphicStylesPanel, createGraphicStyle, applyGraphicStyle, updateGraphicStyle, renameGraphicStyle, deleteGraphicStyle,
    toggleSwatchesPanel, toggleBrandKitPanel, toggleElementsPanel, toggleStickFigurePanel, toggleSceneTimeline, toggleKeyframePanel, createSwatch, applySwatch, updateSwatchColor, setSwatchCmyk, setSwatchSpot, renameSwatch, deleteSwatch, setSwatchGroup, renameSwatchGroup, deleteSwatchGroup, listSwatchGroups, createSwatchGroupFromSelection, setBleed, toggleMinimap, toggleRulers, addGuide, updateGuide, removeGuide, clearGuides, setSelectedGuides, selectGuide, selectAllGuides, clearGuideSelection, removeSelectedGuides, moveSelectedGuides, toggleGuidesLocked, toggleZenMode, toggleSlideNavigator,
    addDisplayState, updateDisplayState, deleteDisplayState, applyDisplayState, toggleStatePanel,
    applyNextState, applyPreviousState,
    addChildNode, addSiblingNode, toggleCollapseSelection, toggleCollapse,
    setParent, reorderMindmap, applyMindmapStyling, pasteMindmapOutline, fitMindmapNodeToText, moveMindmapNode, swapMindmapSiblings, setFocusBranch, toggleFocusBranch, setSpotlight, toggleSpotlight, createStrokeText, applyPathfinder, applyPathfinderRegion, makeCompoundShape, setCompoundShapeOp, releaseCompoundShape, expandCompoundShape, enterCompoundEdit, exitCompoundEdit, convertToPath, convertTextToOutlines, outlineStroke, offsetPath, simplifyPath, smoothPath, setPathCornerRadius, getPathCornerRadius, setPathCornerStyle, makeCompoundPath, releaseCompoundPath, joinPaths, reversePathDirection, cutPathAtSelectedAnchors, joinSelectedAnchors, repeatOnSimilar,
    radialRepeat, gridRepeat, mirrorCopy, transformAgain, toggleEnvelopeWarp, applyMeshWarp, applyWarpPreset, envelopeWithTopObject, toggleMeshSmooth, bakeWarp, setTransformEffect, clearTransformEffect, expandTransformEffect, setExtrude, clearExtrude, expandExtrude, setInflate, clearInflate, setTurntable, clearTurntable, bakeTurntable, spinTurntable360, toggleRevolve, applyFeather, applyGlow, applyScribble, makeClippingMask, makeOpacityMask, releaseClippingMask,
    addAppearanceFill, addAppearanceStroke, setAppearance, clearAppearance, traceImage,
    applyFreeformGradient, setFreeformPoint, addFreeformPoint, removeFreeformPoint, clearFreeformGradient, toggleFreeformEdit,
    applyMeshGradient, setMeshSize, setMeshNodeColor, setMeshNodePosition, resetMeshNodes, setMeshSmooth, clearMeshGradient, toggleMeshEdit,
    applyPatternFill, setPatternFill, clearPatternFill, createPatternFromSelection, addTextureOverlay,
    addPatternSwatchFromSelection, savePatternSwatchFromElement, applyPatternSwatch, updatePatternSwatch, renamePatternSwatch, deletePatternSwatch,
    createSymbol, saveSelectionToAssetLibrary, placeInstance, redefineSymbol, detachInstance, enterSymbolEdit, exitSymbolEdit, renameSymbol, deleteSymbol, setSymbolRecursive, symbolSelfReferences, toggleSymbolsPanel, toggleSymbolSprayer, spraySymbolInstances, addArtboard, deleteArtboard, renameArtboard, updateArtboard, rearrangeArtboards, duplicateArtboard, createArtboards, openArtboardDialog, toggleArtboardTool, fitArtboardToArtwork, fitArtboardToSelection, toggleOutlineView, toggleTrimView, swapFillStroke, setPaintColor, currentPaintColor, resetPaintToDefaults, setActivePaint, type PaintChannel, cleanUpElements, deleteUnusedSwatches, pasteOnAllArtboards, shuffleSelectionColors, applyPaletteToSelection, convertToShape, splitIntoGrid, convertToGuides, toggleObjectCropMarks,
    toggleSymmetryGuide, setSymmetryAxis, setSymmetryPos, mirrorAcrossSymmetry,
    setSymmetryMode, toggleSymmetry, toggleSymmetryAxis, setRadialCount,
    setSymmetryRings, setSymmetryRingSpacing,
    setSymmetryAngleDeg, setSymmetryCenter, noteMandalaArmedSymmetry, setSymmetryEditing, toggleSymmetryEditing,
    addSlide, deleteSlide, duplicateSlide, setActiveSlide, reorderSlides,
    updateSlideTransition, updateSlideBackground, updateSlideNotes, toggleSpeakerNotes, followLink, insertSlideWithLayout, insertChart, replaceChart, setSlideHidden, setSlideSection, setSlideAdvanceAfter, setSlideShowLoop, detachSlideBackgroundImage, setDocType, loadDocument, resetToNewDocument, setPageSize, setPageOrientation, setPageScale, renameSlide, togglePageTabs, toggleTouchBar, setGameScript, setSceneBehaviors, setGameVars, toggleBehaviorsPanel, toggleGameGraph,
    setBlueprint, toggleBlueprint, blueprintFor,
    advancePresentation, retreatPresentation,
    bringToFront, sendToBack, moveElementZIndex, moveSelectionZIndex,
    alignSelectedElements, distributeSelectedElements, distributeSpacing, toggleAlignToKey, toggleAlignToArtboard, enterGroupIsolation, exitGroupIsolation, exitGroupIsolationAll,
    setElementsVisible, toggleElementVisible, showAllElements, setElementName, setGroupName, moveElementsNextTo, startEyedropper, applyEyedropperFrom, cancelEyedropper, startColorEyedropper, elementPickColor, blendShapes, blendAlongPath, blendShapesMorph, toggleRecolorPanel, getSelectionColors, recolorSelectionColor, adjustSelectionColors, toggleMeasure, toggleShapeBuilder, openDistortDialog, setShowPathfinderBar, togglePathfinderBar, toggleTeachingMode, selectSimilar, applyDistort, toggleCutTool, toggleSegmentDelete, knifeCut, knifeCutPath, splitPathAt, toggleLivePaint, makeLivePaint, livePaintFillAt, releaseLivePaint, livePaintFaceAt, deleteLivePaintFaceAt, toggleWidthTool, setWidthPoint, clearWidthProfile, setWidthProfilePreset, getWidthProfilePreset, setTextVertical, changeTextCase, toggleTouchType, setCharTransform, clearCharTransforms, toggleTypeOnPath, attachTextToPath, applyTextPathPreset, putTextOnOutline, detachTextFromShape, textPathObjectOf, isOutlineTextShape, exitAllToolModes, toggleSliceTool, setChartData, toggleSymbolism, setSymbolismMode, applySymbolism, toggleCurveTool, commitCurvature, toggleReshapeTool, toggleNodeTool, toggleBlobBrush, commitBlobStroke, togglePathEraser, commitPathErase, togglePuppetWarp, addPuppetPin, movePuppetPin, removePuppetPin, togglePerspectiveGrid, setPerspectiveGrid, resetPerspectiveGrid, projectToPlane,
    setCanvasBackgroundColor, setCanvasTexture, zoomToFitSlide,
    setSelectedTool, loadTemplate, loadPresentationTemplate, loadDesignTemplate, moveSelectedElements,
    toggleMainToolbar, toggleUtilityToolbar, toggleSlideToolbar, setSlideToolbarPosition, toggleVectorToolsPanel, setShowCanvasProperties,
    updateGlobalSettings, togglePenStabilization, bumpDirtyRevision, setElementTransform, setStrokeDash,
    enterCropMode, exitCropMode, updateCropRect, setCropAspect,
    setDefaultTool as setDefaultToolAction, DEFAULT_TOOL_FALLBACK
} from "./store/app-store";
import { setPrintPreview, printPreviewActive } from './utils/print-preview';
import { setTransformPivot, clearTransformPivot, getCustomPivot } from "./utils/transform-pivot";
import { initEmbedBridge } from "./embed-bridge";
import { doodleKeyOf } from "./utils/doodle-selection";
import { slideLink, actionLink, normaliseLinkInput, SHOW_ACTIONS, type ShowAction } from './utils/slide-links';
import { normalizeChart } from './utils/chart/chart-layout';
import { openChartData, openLayoutGuidesDialog } from './components/on-demand-dialogs';
import { openAltText, openAccessibilityCheck, checkDocument } from './components/accessibility-dialogs';
import { SLIDE_LAYOUTS } from './utils/slide-layouts';
import { openPresenterView, closePresenterView, isPresenterViewOpen } from './components/presenter-view';
import type { DxfExportOptions } from "./utils/dxf-export";
import { exportToSvg, exportToPdf, exportToPptx, type SvgExportOptions, exportArtboard, exportRegion, exportPageToPng, exportPageForPlatform } from "./utils/export";
import type { PageSelection } from "./utils/page-range";
import { saveBlob } from "./utils/save-file";
import { socialTargetsForPage, SOCIAL_TARGETS } from "./utils/social-export";
import { GRID_STYLES, gridSnap, gridUnitToPx } from "./utils/grid-lattice";
import { WIDTH_PROFILES } from "./utils/width-profiles";
import {
    buildMandala, defaultMandalaSpec, ringOuterRadius, MANDALA_PRESETS, MANDALA_MOTIFS,
    type MandalaRing,
} from "./utils/mandala";
import {
    buildDoodle, getDoodleGenerator, resolveDoodleParams, randomDoodleSeed, DOODLE_GENERATORS, DEFAULT_DOODLE_PALETTE,
    type DoodleKind, type DoodleParams, type DoodleRole, type DoodleSpec, type DoodleLayer,
} from "./utils/doodles";
import { rasterizeSelection } from "./utils/rasterize";
import { elementLabel, groupNameOf } from "./utils/object-label";
import { toExcalidraw, fromExcalidraw } from "./utils/excalidraw-io";
import {
    setNodeSelection, allNodesOfSelection, selectedPathNodes, selectedNodeHandles,
    moveSelectedNodes, setSelectedNodesKind, deleteSelectedNodes,
    selectedNodesFrame, transformSelectedNodes, flipSelectedNodes,
    setSelectedSegmentsKind, addNodesToSelectedSegments, deleteSelectedSegments,
} from "./utils/node-editing";
import { PAGE_SIZE_PRESETS, getPagePreset } from "./config/page-size-presets";
import { CANVAS_THEMES } from "./config/canvas-themes";
import { magicResize } from "./utils/magic-resize";
import { templateRegistry, getTemplateById, getTemplatesByCategory, searchTemplates, refreshUserTemplates } from "./templates/registry";
import { saveCurrentAsTemplate, deleteUserTemplate } from "./templates/user-templates";
import { listBrandKits, saveBrandKit, deleteBrandKit, createBrandKit, extractBrandColorsFromDocument, applyBrandKit } from "./brand/brand-kits";
import { importSvgToCanvas } from "./utils/svg-import";
import { qrCodeDefaults, qrWarnings, QR_LOGO_MIN, QR_LOGO_MAX } from "./utils/qr-code";
import { fontsReady as awaitFontsReady, fontsAreLoaded } from "./utils/font-loading";
// Type-only import: the element-search module statically pulls in the bundled
// illustration search index (~120 KB) + template data, so it must stay OUT of the eager
// api.ts graph. `searchElements` below loads it on demand (same lazy chunk the
// Elements panel uses), keeping it off the app's startup path.
import type { DistortParams } from "./utils/path-distort";
import type { JoinStyle as JoinStyleOption } from "./utils/path-edit";
import { storeSelectionGroup, addToSelectionGroup, recallSelectionGroup, listSelectionGroups, clearSelectionGroups } from "./store/selection-groups";
import type { AssetHit, SearchElementsOptions } from "./library/elements/search";
import { setRequestRecording, gifCapturing as gifCapturingSignal, animatedContentBounds, renderRegionFrame, renderRegionGif, type FrameRegion as FrameRegionInfo } from "./utils/recording-manager";
import { insertStickFigure, recolorStickFigure, getStickAssetsByCategory, getAllStickAssets, STICK_CATEGORIES,
    insertAnimatedFigure, setAnimatedFigureClip, setAnimatedFigurePlaying, flipAnimatedFigure, bakeAnimatedFigure, CLIP_LIST,
    attachFigureToPath, detachFigurePath, setFigureSequence, setFigurePathDuration, setAnimatedFigureSpeed,
    FACE_STYLES, HAIR_STYLES, TROUSER_STYLES, SHOE_STYLES, TOP_STYLES, NECK_STYLES, restyleStickFace, stickFaceStateOf,
    EYE_STYLES, BROW_STYLES, MOUTH_STYLES, ACCENT_STYLES,
    setFigureFaceKeys, getFigureFaceKeys, addFigureFaceKey, removeFigureFaceKey, setFigureBlink, setFigureTalk,
    setAnimatedFigureFace, animatedFigureFaceState } from "./library/stick-figures";
import { createComicPanel, createComicStrip } from "./library/comic";
import { TEXT_EFFECT_PRESETS, getTextEffectPreset } from "./config/text-effect-presets";
import { FONT_PAIRINGS, applyFontPairing } from "./brand/font-pairing";
import { searchStockPhotos, insertStockPhoto } from "./utils/stock-photos";
import { generateTints, generateHarmony, extractImagePalette, parseHex, type HarmonyType } from "./utils/color-harmony";
import type { ElementType, DrawingElement, FillStyle, StrokeStyle, FontFamily, TextAlign, ArrowHead, VerticalAlign, Point, GradientStop, GradientType, Layer, BlendMode, RichTextSpan, PathAnchor, PathSubpath, DoodlePalette, DoodleStamp } from "./types";
import type { Slide, SlideTransition } from "./types/slide-types";
import type { PropertyTrack, TimedKeyframe, TinyflyClip } from "./types/motion-types";
import type { EasingName } from "./utils/animation/animation-types";
import { SceneScript, type PlayTargets, type PlayOptions, type PlaySpec } from "./utils/animation/scene-script";
import { figureTrackSeconds } from "./utils/animation/scene-clock";
import { renderTex, type TexPart } from "./utils/tex";
import { svgToElements } from "./utils/svg-import";
import { batch } from "solid-js";
import { showToast } from "./components/toast";
import {
    resolveAxes, toPixel, toCoords, toFn, toVectorFn, samplePoints, sampleParametric, tickValues,
    logTickValues, formatTick,
    type AxesSpec, type AxesOptions, type PlotFn, type VectorFn, type VectorFieldOptions,
} from "./utils/plot";
import { DrawContext, runDrawOps, DRAW_PROPS, DRAW_METHODS, type DrawOp } from "./utils/draw-context";
import { evaluateCompositionAt, resolveParentedPoses, resolveNestedOverrides, withExtraOverrides } from "./utils/animation/composition-evaluator";
import { evaluateTinyflyClips, ensureTinyflyEngine, resolveClipBindings, unsupportedClipProperties, clipDurationMs, bakeTinyflyClip } from "./utils/animation/tinyfly-clips";
import type { TimelineDefinition } from "./vendor/tinyfly/tinyfly-engine";
import { readTinyflyFile, tinyflyElementToShape, tinyflyPlacementOffset, type TinyflyShape } from "./utils/animation/tinyfly-document";
import { canvasCenterWorld } from "./utils/dock-layout";
import { parseSvgPathData } from "./utils/svg-import";
import { evaluateTimelineAt } from "./utils/animation/frame-timeline-evaluator";
import { playbackRange, pegAt } from "./utils/animation/frame-timeline-ops";
import * as animOps from "./store/anim-ops";
import * as animPlayback from "./utils/animation/anim-playback";
import { buildSlideDocument } from "./utils/document-io";
import type { DimensionDirection, DimensionMeasure } from "./utils/dimension-geometry";
import { attachEnd, resolveDimension } from "./utils/dimension-ends";
import { measureElement } from "./utils/outline-metrics";
import { normalizeDrawingScale, type MeasurementUnit } from "./utils/units";
import { addPointDimension as storeAddPointDimension, updateDimension as storeUpdateDimension, toggleDimensionTool, setDrawingScale, setMeasurementUnit, isLayerVisible as layerVisible, addDimension as storeAddDimension, removeDimension as storeRemoveDimension, removeDimensionsForTarget as storeRemoveDimensionsForTarget } from "./store/app-store";
import { getMeasureSegments } from "./utils/measure-gap";
import { isPagedDocType } from "./types/slide-types";
import type { AlignmentType, DistributionType } from "./utils/alignment";
import type { LayoutDirection } from "./utils/mindmap-layout";
import type { PerspectiveGrid } from "./utils/perspective-snap";
import { parseOutline } from "./utils/mindmap-layout";
import { mindmapSiblingInDirection } from "./utils/mindmap-navigation";
import { mindmapToOutline, saveMindmapOutline } from "./utils/mindmap-outline";
import { STROKE_FONTS } from "./utils/stroke-fonts";
import { all as allCommands, aliases as commandAliases } from "./commands/registry";
import { execute as executeCommand, disabledReason } from "./commands/execute";
import {
    animateElement,
    animateElements,
    animateElementKeyframes,
    animateAlongPath,
    animateMorph,
    animateElementsStagger,
    animateFrom,
    animateFromTo,
    animateElementsFrom,
    playEntranceAnimation,
    playExitAnimation,
    drawIn,
    drawOut,
    createTimeline,
    fadeIn,
    fadeOut,
    scaleIn,
    bounce,
    pulse,
    shakeX,
    typewriter,
    wordByWord,
    textScramble,
    textCountUp,
    lineByLine,
    charByChar,
    random,
    stopElementAnimation,
    stopAllElementAnimations,
    pauseElementAnimation,
    resumeElementAnimation,
    easings,
    animationEngine,
    createSpring
} from "./utils/animation";
import {
    animatePixelEffect,
    stopPixelEffect,
    pixelEffectPresets
} from "./utils/animation/pixel-effect-animator";
import {
    copyToClipboard, cutToClipboard, pasteFromClipboard,
    copyStyle, pasteStyle, flipSelected, unlockAllElements, pasteYappyElements
} from "./utils/object-context-actions";
import { listAssets, getAssetElements, renameAsset, deleteAsset } from "./storage/asset-library";
import { isPanelOpen, setZoneTabbed, isZoneTabbed } from "./store/dock-layout";
import { clientTag, generateId } from "./utils/id-generator";
import { detectVideoProvider, getEmbedURL, getPosterURL } from "./utils/video-utils";
import { forceAutoSave, clearAutoSave } from "./storage/auto-save";
import { setRequestTimelapse, toggleTimelapse as toggleTimelapseAction, exportTimelapse as exportTimelapseAction, setTimelapsePlayerOpen } from "./utils/timelapse-manager";
import type { VideoFormat } from "./utils/video-recorder";
import { cloudStorageManager } from "./storage/cloud";
import { drawingId } from "./components/menu";
import { assignToPoolLane, unassignFromPool, shiftLaneIndicesOnRemove, shiftLaneIndicesOnInsert } from "./utils/pool-containment";
import { getUIShapeDef } from "./config/ui-shape-defs";
import { updateWaiting, applyPwaUpdate } from "./utils/pwa";
import { parseDSL as dslParse, renderDiagram, adapterRegistry, exportToRocket as rocketExport, rocketSchemaToDSL as rocketToDSL } from "./dsl";
import type { RenderOptions, RenderResult } from "./dsl";
import { setWorkspaceMode, activeWorkspaceMode, activeWorkspaceModeDef, listWorkspaceModes, resetWorkspaceLayout } from "./workspace-modes";
import { refPointId, setRefPointId } from "./workspace-modes/pro-vector/ref-point";
import { previewBounds, setPreviewBounds } from "./workspace-modes/pro-vector/preview-bounds";
import { transformEachSelection, alignSelectedNodes } from "./workspace-modes/pro-vector/actions";
import { linkTextThread, unlinkTextThread, threadSelectedText, threadChains } from "./store/text-threads";
import type { RocketExportResult } from "./dsl/adapters/rocket/types";
import {
    defaultColWidths, defaultRowHeights,
    insertTableRow, deleteTableRow, insertTableColumn, deleteTableColumn,
    sortTableData, tableDataToTSV, tableDataToCSV, parseClipboardTableData,
    mergeCells as doMergeCells, unmergeCells as doUnmergeCells, getMergedCellAt
} from "./utils/table-utils";

interface ElementOptions {
    strokeColor?: string;
    backgroundColor?: string;
    fillStyle?: FillStyle;
    strokeWidth?: number;
    strokeStyle?: StrokeStyle;
    pathAnchors?: PathAnchor[];
    pathClosed?: boolean;
    pathSubpaths?: PathSubpath[];
    opacity?: number;
    roughness?: number;
    angle?: number;
    roundness?: { type: number } | null;
    fontFamily?: FontFamily;
    fontSize?: number;
    /**
     * Weight on the CSS 100–900 axis: 300 Light, 400 Regular, 600 SemiBold, 700 Bold,
     * 900 Black. `true` and `'bold'` are the older encodings and still mean 700.
     */
    fontWeight?: number | boolean | string;
    /** `'italic'` or `'normal'`. `true` is the older encoding for italic. */
    fontStyle?: boolean | string;
    /** Width of a variable font with a `wdth` axis: a CSS font-stretch keyword, 'ultra-condensed'
     *  … 'normal' … 'ultra-expanded'. No effect on fonts without a width axis. */
    fontStretch?: string;
    /** All Caps: shown, measured and exported in capitals while `text` keeps the case it was typed
     *  in (turn it off and the original comes back). To rewrite the text, use `changeTextCase`. */
    allCaps?: boolean;
    /** Small Caps: lower-case letters drawn as small capitals (the font's own where it has them,
     *  otherwise made from its capitals). Exported to SVG (`font-variant`) and PowerPoint (`cap="small"`). */
    smallCaps?: boolean;
    /** Kerning: `'none'` turns off the font's pair kerning (AV, To, Wa…); absent or `'auto'` keeps it.
     *  No effect on text on a path, which places each letter on its own. */
    fontKerning?: 'auto' | 'none';
    /** Text wrap: push the text of text boxes this object overlaps aside. 'box' around its bounding
     *  box, 'contour' around its outline, 'jump' nothing beside it (text continues below). */
    textWrap?: 'none' | 'box' | 'contour' | 'jump';
    /** px kept between wrapped text and this object (default 12). */
    textWrapGap?: number;
    /** A text box that ignores every object's text wrap. */
    ignoreTextWrap?: boolean;
    /** Rich text: px the first line of each paragraph starts in (list items keep their own indent). */
    paragraphIndent?: number;
    /** Rich text: px of extra space after each paragraph. */
    paragraphSpaceAfter?: number;
    /** Per-corner roundness for rectangles (percent of the shorter side, 0-50). A corner
     *  left undefined follows `borderRadius`. */
    radiusTL?: number;
    radiusTR?: number;
    radiusBR?: number;
    radiusBL?: number;
    /** How rectangle corners are cut: 'round' (default), 'scallop' (an inward quarter circle)
     *  or 'chamfer' (a straight cut). The radii above give the size, measured along each side. */
    cornerStyle?: 'round' | 'scallop' | 'chamfer';
    /** Live corner rounding for triangles, polygons, parallelograms, trapezoids, stars and
     *  bursts: percent of the shorter side, 0-50 (absent = sharp). Shape from `cornerStyle`. */
    cornerRoundness?: number;
    letterSpacing?: number;
    /** Line spacing as a multiple of font size (CSS line-height style). Default 1.2. */
    lineHeight?: number;
    textAlign?: TextAlign;
    verticalAlign?: VerticalAlign;
    /** 'shrink': draw the text smaller (down to 25%) when it overflows its box; the font size you set is kept. */
    textFit?: 'none' | 'shrink';
    startArrowhead?: ArrowHead;
    endArrowhead?: ArrowHead;
    /** Arrowhead length in px (1–100). Unset = 6 + 5 × strokeWidth, clamped to 10–28. */
    startArrowheadSize?: number;
    endArrowheadSize?: number;
    /** Elbow connectors: corner radius in px at each bend (0 = sharp). `connect()` and the
     *  tool default to 8. */
    elbowRadius?: number;
    seed?: number;
    layerId?: string;
    curveType?: 'straight' | 'bezier' | 'elbow';
    /** Elbow connectors: `true` keeps the current `points` as hand-placed waypoints — moving a
     *  bound shape re-attaches the ends but does not re-route. Set automatically when the user
     *  drags a bend or segment; set `false` (or use "Re-route automatically") to route again. */
    manualRoute?: boolean;
    arrowAnchorAlign?: 'top' | 'middle' | 'bottom';
    startBinding?: { elementId: string; focus: number; gap: number; position?: string; anchorFractionX?: number; anchorFractionY?: number } | null;
    endBinding?: { elementId: string; focus: number; gap: number; position?: string; anchorFractionX?: number; anchorFractionY?: number } | null;

    // New Attributes
    text?: string;
    containerText?: string;
    curvedText?: boolean;             // flow containerText along the element's path / outline
    textPathOffset?: number;          // 0..1 start position for curved text along the path
    textPathSpacing?: number;         // extra px between glyphs for curved text
    textPathSide?: 'on' | 'outside';  // baseline placement for curved text
    textPathAlign?: 'start' | 'center'; // 'center' = textPathOffset marks the middle of the text
    textPathFlip?: boolean;           // run the text the other way, on the other side (bottom of a badge)
    locked?: boolean;
    link?: string | null;
    tag?: string | null;
    priority?: number; // Layer order implicitly handled by addElement but maybe useful?

    // Shape Specifics
    starPoints?: number;
    polygonSides?: number;
    burstPoints?: number;
    borderRadius?: number;
    tailPosition?: number;
    shapeRatio?: number;

    // Code Block
    codeShowLineNumbers?: boolean;
    codeStartLineNumber?: number;
    codeHighlightLine?: number;
    codeScrollOffset?: number;

    // QR Code
    qrData?: string;
    qrErrorCorrection?: 'L' | 'M' | 'Q' | 'H';
    qrQuietZone?: number;
    qrModuleStyle?: 'square' | 'rounded' | 'dots';
    qrFinderStyle?: 'square' | 'rounded' | 'circle';
    qrFinderColor?: string;
    qrLogo?: string;
    qrLogoSize?: number;

    // Data Structure
    dsShowIndices?: boolean;
    dsDirection?: 'horizontal' | 'vertical';
    dsItemColor?: string;
    dsHighlightIndex?: number;
    dsPointerIndex?: number;
    dsCapacity?: number;
    dsAnimProgress?: number;
    dsAnimStyle?: string;
    dsHighlightIndex2?: number;
    dsHighlightColor?: string;
    dsHighlightColor2?: string;
    dsSortedBoundary?: number;
    dsSortedBoundaryEnd?: number;

    // Pie Chart data
    pieSlices?: Array<{ label: string; value: number; color?: string }>;
    // Gantt Chart data
    ganttTasks?: Array<{ id: string; label: string; section: string; startDate: string; endDate: string; duration: number; isCritical?: boolean; status?: 'done' | 'active' | 'default'; color?: string }>;
    // Journey Diagram data
    journeyTasks?: Array<{ label: string; score: number; actors: string[]; section: string; color?: string }>;
    // Quadrant Chart data
    quadrantData?: { title?: string; xAxisLabel?: [string, string]; yAxisLabel?: [string, string]; quadrantLabels: [string, string, string, string]; points: Array<{ label: string; x: number; y: number; color?: string }> };
    // XY Chart data
    xyChartData?: { title?: string; xAxis: { labels?: string[]; label?: string }; yAxis: { label?: string; min?: number; max?: number }; bars?: number[]; lines?: number[][] };

    // Advanced Styling
    fillDensity?: number;
    shadowEnabled?: boolean;
    shadowColor?: string;
    shadowBlur?: number;
    shadowOffsetX?: number;
    shadowOffsetY?: number;

    // Gradients
    gradientStart?: string;
    gradientEnd?: string;
    gradientDirection?: number;
    gradientStops?: GradientStop[];
    gradientType?: GradientType;
    gradientHandlePositions?: { start: Point; end: Point };

    // Image fill (use with fillStyle: 'image') — paints an image clipped to the shape
    backgroundImage?: string;          // Image URL or data URL
    backgroundImageFit?: 'cover' | 'contain' | 'fill' | 'tile'; // default 'cover'
    backgroundOpacity?: number;        // 0-1, default 1

    // Non-destructive partial erase (eraser tool). Each stroke punches holes into
    // the rendered shape via destination-out compositing; points are element-local
    // (relative to x/y, flat-encoded [x, y, x, y...]), radius in world units.
    eraseStrokes?: { points: number[]; radius: number }[];

    // Border Extras
    drawInnerBorder?: boolean;
    innerBorderColor?: string;
    innerBorderDistance?: number;
    strokeLineJoin?: 'round' | 'bevel' | 'miter';
    strokeLineCap?: 'butt' | 'round' | 'square';
    strokeAlign?: 'center' | 'inside' | 'outside';
    /** Ink brush calligraphic nib: angle in degrees (counter-clockwise), used when nibRoundness < 100. */
    nibAngle?: number;
    /** Ink brush nib roundness, 0–100 %. 100 (default) = round nib, no calligraphy. */
    nibRoundness?: number;

    // Interactive Behaviors
    spinEnabled?: boolean;
    spinSpeed?: number;
    orbitEnabled?: boolean;
    orbitCenterId?: string;
    orbitRadius?: number;
    orbitSpeed?: number;
    orbitDirection?: 'cw' | 'ccw';

    // Motion Graphics
    flowAnimation?: boolean;
    flowSpeed?: number;
    flowStyle?: 'dashes' | 'dots' | 'pulse';
    flowColor?: string;
    flowDensity?: number;
    flowReverse?: boolean;

    // Text Styling
    textColor?: string;
    textHighlightEnabled?: boolean;
    textHighlightColor?: string;
    textHighlightPadding?: number;
    textHighlightRadius?: number;

    // Rich Text (per-span formatting). A span's `underlineStyle` ('double' | 'dotted' | 'dashed' | 'wavy',
    // with `underline: true`) and `highlight` (a colour behind just that run) are per word;
    // textHighlight* above marks the whole text box.
    richText?: RichTextSpan[];
    richContainerText?: RichTextSpan[];

    // Hierarchy (Mindmap)
    parentId?: string | null;
    isCollapsed?: boolean;
    // Generic/Specific
    points?: Point[] | number[];
    status?: 'pending' | 'loaded' | 'error';
    dataURL?: string;
    /**
     * Box-fits-content mode. On a shape with `containerText`, the shape grows to fit its label.
     * On `text`/`richtext` it selects the sizing model: `true` = auto width (the box hugs the
     * text and never wraps), `false` = fixed width (the given `width` is held and the height
     * re-flows as the text wraps). Dragging a left/right handle sets it to `false`, and the
     * Properties panel exposes it as "Auto Resize".
     */
    autoResize?: boolean;
    constrained?: boolean;

    // Image specifics
    scale?: [number, number];
    crop?: { x: number; y: number; width: number; height: number } | null;
    mimeType?: string;

    // Table specifics
    tableRows?: number;
    tableCols?: number;
    tableHeaders?: boolean;
    tableData?: string[][];
    tableColWidths?: number[];
    tableRowHeights?: number[];
    tableColAlignments?: ('left' | 'center' | 'right')[];
    /** Where text sits in its cell, for the whole table (default 'middle'). */
    tableVerticalAlign?: 'top' | 'middle' | 'bottom';
    /** Header sort arrows (click one to sort by that column). Default true; tables opened from PowerPoint have them off. */
    tableSortArrows?: boolean;
    tableHeaderColor?: string;
    tableHeaderTextColor?: string;
    tableRowColor?: string;
    tableAltRowColor?: string;

    // BPMN specifics
    bpmnEventType?: 'none' | 'message' | 'timer' | 'error' | 'signal' | 'conditional' | 'escalation' | 'compensation' | 'link' | 'terminate' | 'cancel';
    bpmnTaskType?: 'none' | 'user' | 'service' | 'script' | 'manual' | 'send' | 'receive' | 'businessRule';
    bpmnLoopType?: 'none' | 'standard' | 'parallel' | 'sequential' | 'compensation';
    bpmnIconScale?: number;
    bpmnIconColor?: string;
    bpmnIconFilled?: boolean;
    bpmnNonInterrupting?: boolean;
    bpmnLaneCount?: number;
    bpmnLaneLabels?: string[];
    bpmnLaneHeights?: number[];
    bpmnOrientation?: 'horizontal' | 'vertical';
    bpmnLaneColors?: string[];
    bpmnLaneTextColors?: string[];
    bpmnPoolLabelSize?: number;
    bpmnLaneLabelSize?: number;
    bpmnLaneCollapsed?: boolean[];

    // Pool containment
    poolContainerId?: string | null;
    poolLaneIndex?: number;
}

/**
 * Common synonyms scripters intuitively reach for that aren't real `ElementType`s.
 * The toolbar labels the circle tool "Ellipse", so `createElement('ellipse', …)` is a
 * very natural call — but `'ellipse'` isn't a valid type, and an unrecognized type
 * produces an invisible, non-functional element (no geometry, no Pathfinder/boolean
 * participation). Remap the obvious ones to what the caller clearly meant.
 */
const ELEMENT_TYPE_ALIASES: Record<string, ElementType> = {
    ellipse: 'circle',
    oval: 'circle',
    rect: 'rectangle',
    square: 'rectangle',
    tri: 'triangle',
};

/** Normalize a caller-supplied element type: resolve known synonyms, warn on remap. */
function normalizeElementType(type: ElementType): ElementType {
    const alias = ELEMENT_TYPE_ALIASES[type as string];
    if (alias) {
        console.warn(`[Yappy] createElement: '${type}' is not a valid element type; using '${alias}' instead.`);
        return alias;
    }
    return type;
}

/**
 * The scene-script playhead backing `Yappy.scene`. One per document; `reset()` rewinds
 * it. The host adapter is what keeps `scene-script.ts` free of store imports.
 */
const sceneScript = new SceneScript({
    getProperty(id, property) {
        const el = store.elements.find(e => e.id === id);
        if (!el) return 0;
        if (property === 'opacity') return el.opacity ?? 100;
        const v = (el as unknown as Record<string, unknown>)[property];
        return (typeof v === 'number' || typeof v === 'string') ? v : 0;
    },
    addKeyframe(id, property, t, value, easing) { YappyAPI.addKeyframe(id, property, t, value, easing); },
    commit(id, updates) { updateElement(id, updates as Partial<DrawingElement>, false); },
    clearComposition() { setStore('compositionTracks', []); },
});

/**
 * Turn sampled pixel runs into ONE element: a single path when the curve is
 * continuous, a multi-path when poles split it. Returns null when nothing was finite
 * (e.g. plotting `1/x` over a range that is entirely a pole).
 */
function plotRuns(runs: { x: number; y: number }[][], options?: ElementOptions): string | null {
    const style: ElementOptions = { strokeColor: '#2563eb', strokeWidth: 2, backgroundColor: 'transparent', ...options };
    // Dense corner anchors: at the default 240 samples the polyline reads as a smooth
    // curve, and it stays cheap to hit-test and edit compared with fitted beziers.
    const anchors = (pts: { x: number; y: number }[]): PathAnchor[] =>
        pts.map(p => ({ x: p.x, y: p.y, kind: 'corner' }));
    if (runs.length === 0) return null;
    if (runs.length === 1) return YappyAPI.createPath(anchors(runs[0]), style);
    return YappyAPI.createMultiPath(runs.map(pts => ({ anchors: anchors(pts), closed: false })), style);
}

/**
 * Attach a tinyfly timeline as a clip. The engine must already be loaded. Targets bind
 * by `bind`, then element id, then name, then the selection in order. With
 * `requireMatch`, a timeline whose targets match no shape is not added (id '').
 */
function addTinyflyClip(def: TimelineDefinition, opts: { bind?: Record<string, string>; start?: number; name?: string; requireMatch?: boolean } = {}) {
    const { bindings, unbound } = resolveClipBindings(def, store.elements, [...store.selection], opts.bind);
    const summary = { unsupported: unsupportedClipProperties(def), duration: clipDurationMs(def) / 1000 };
    // requireMatch: when no target found a shape, add nothing (no clip, no undo step).
    if (opts.requireMatch && Object.keys(bindings).length === 0) {
        return { id: '', bound: 0, unbound, ...summary };
    }
    const taken = new Set(store.tinyflyClips.map(c => c.id));
    let n = store.tinyflyClips.length + 1;
    while (taken.has(`tfly-${n}.${clientTag()}`)) n++;
    const clip: TinyflyClip = {
        id: `tfly-${n}.${clientTag()}`,
        name: opts.name || def.name || def.id || `tinyfly ${n}`,
        definition: JSON.parse(JSON.stringify(def)),
        bindings,
        start: Math.max(0, opts.start ?? 0),
    };
    pushToHistory();
    setStore('tinyflyClips', clips => [...clips, clip]);
    return { id: clip.id, bound: Object.keys(bindings).length, unbound, ...summary };
}

/** Create one shape read from a tinyfly file. Null when it has nothing to draw. */
function createTinyflyShape(shape: TinyflyShape): string | null {
    const { x, y, width, height, options } = shape;
    switch (shape.kind) {
        case 'text':
            return YappyAPI.createText(x, y, shape.text ?? '', options as ElementOptions);
        case 'image':
            return YappyAPI.createImage(x, y, shape.src!, width, height, options as ElementOptions);
        case 'path': {
            // tinyfly draws `d` in the element's own frame, with its origin at (x, y).
            const subpaths = parseSvgPathData(shape.d ?? '').map(sp => ({
                closed: sp.closed || !!shape.closed,
                anchors: sp.anchors.map(a => ({ ...a, x: a.x + x, y: a.y + y })),
            }));
            if (subpaths.length === 0) return null;
            return subpaths.length === 1
                ? YappyAPI.createPath(subpaths[0].anchors, { ...options, closed: subpaths[0].closed } as ElementOptions & { closed?: boolean })
                : YappyAPI.createMultiPath(subpaths, options as ElementOptions);
        }
        default:
            return YappyAPI.createElement(shape.type, x, y, width, height, options as ElementOptions);
    }
}

// ── Doodles (see utils/doodles) ─────────────────────────────────────────────


/** Options accepted by `createDoodle` / `updateDoodle`. */
export interface DoodleOptions {
    seed?: number;
    params?: Partial<DoodleParams>;
    palette?: Partial<DoodlePalette>;
    /** Stroke width of the ink role; bold contours are drawn at twice this. */
    lineWeight?: number;
    /** Line art only: drop the fill roles, e.g. for a colouring page. */
    colouring?: boolean;
}

/** Subpaths normalised to their combined bbox (handles included), as `createMultiPath` does. */
function normalizeDoodleSubpaths(subpaths: PathSubpath[]) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const sp of subpaths) for (const a of sp.anchors) {
        const xs = [a.x, a.x + (a.outX ?? 0), a.x + (a.inX ?? 0)];
        const ys = [a.y, a.y + (a.outY ?? 0), a.y + (a.inY ?? 0)];
        minX = Math.min(minX, ...xs); maxX = Math.max(maxX, ...xs);
        minY = Math.min(minY, ...ys); maxY = Math.max(maxY, ...ys);
    }
    return {
        x: minX, y: minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY),
        subpaths: subpaths.map(sp => ({ closed: sp.closed, anchors: sp.anchors.map(a => ({ ...a, x: a.x - minX, y: a.y - minY })) })),
    };
}

/** The layers a stamp draws: generator output, plus the paper, minus fills for line art. */
function doodleLayers(spec: DoodleSpec, palette: DoodlePalette, colouring: boolean): DoodleLayer[] {
    let layers = buildDoodle(spec);
    if (!layers.length) return [];
    if (colouring) layers = layers.filter(l => l.role !== 'fill1' && l.role !== 'fill2');
    if (palette.paper && palette.paper !== 'transparent') {
        const { x, y, width: w, height: h } = spec;
        const c = (px: number, py: number): PathAnchor => ({ x: px, y: py, kind: 'corner' });
        layers = [{ role: 'paper', subpaths: [{ closed: true, anchors: [c(x, y), c(x + w, y), c(x + w, y + h), c(x, y + h)] }] }, ...layers];
    }
    return layers;
}

/** Paint for one role. Fill roles have no stroke, ink roles no fill. */
function doodleRoleStyle(role: DoodleRole, palette: DoodlePalette, lineWeight: number): Partial<DrawingElement> {
    switch (role) {
        case 'paper': return { backgroundColor: palette.paper, strokeColor: 'transparent', strokeWidth: 0, fillStyle: 'solid' };
        case 'fill1': return { backgroundColor: palette.fill1, strokeColor: 'transparent', strokeWidth: 0, fillStyle: 'solid' };
        case 'fill2': return { backgroundColor: palette.fill2, strokeColor: 'transparent', strokeWidth: 0, fillStyle: 'solid' };
        case 'ink': return { strokeColor: palette.ink, strokeWidth: lineWeight, backgroundColor: 'transparent' };
        case 'inkBold': return { strokeColor: palette.ink, strokeWidth: lineWeight * 2, backgroundColor: 'transparent' };
    }
}

const DOODLE_ROLE_LABEL: Record<DoodleRole, string> = {
    paper: 'paper', fill1: 'fill 1', fill2: 'fill 2', ink: 'ink', inkBold: 'bold ink',
};

/** Members of the doodle that element `memberId` belongs to, in document (z) order. */
function doodleMembers(memberId: string): DrawingElement[] {
    const el = store.elements.find(e => e.id === memberId);
    const key = el && doodleKeyOf(el);
    if (!key) return [];
    return store.elements.filter(e => doodleKeyOf(e) === key);
}

export const YappyAPI = {
    /**
     * Get the current state wrapper
     */
    get state() {
        return store;
    },

    /**
     * Create a generic element
     */
    createElement(type: ElementType, x: number, y: number, width: number, height: number, options?: ElementOptions): string {
        type = normalizeElementType(type);
        const id = generateId(type);
        const defaults = store.defaultElementStyles;

        const element: DrawingElement = {
            id,
            type,
            x,
            y,
            width,
            height,
            strokeColor: options?.strokeColor ?? defaults.strokeColor ?? '#000000',
            backgroundColor: options?.backgroundColor ?? defaults.backgroundColor ?? 'transparent',
            fillStyle: options?.fillStyle ?? defaults.fillStyle ?? 'solid',
            strokeWidth: options?.strokeWidth ?? defaults.strokeWidth ?? 4,
            strokeStyle: options?.strokeStyle ?? defaults.strokeStyle ?? 'solid',
            opacity: options?.opacity ?? defaults.opacity ?? 100,
            roughness: options?.roughness ?? defaults.roughness ?? 0,
            angle: options?.angle ?? 0,
            renderStyle: defaults.renderStyle ?? 'sketch',
            seed: options?.seed ?? Math.floor(Math.random() * 2 ** 31),
            roundness: options?.roundness ?? defaults.roundness ?? null,
            fontFamily: options?.fontFamily ?? defaults.fontFamily ?? "hand-drawn",
            fontSize: options?.fontSize ?? defaults.fontSize ?? 28,
            radiusTL: options?.radiusTL,
            radiusTR: options?.radiusTR,
            radiusBR: options?.radiusBR,
            radiusBL: options?.radiusBL,
            cornerStyle: options?.cornerStyle,
            cornerRoundness: options?.cornerRoundness,
            letterSpacing: options?.letterSpacing,
            lineHeight: options?.lineHeight,
            textAlign: options?.textAlign ?? defaults.textAlign ?? 'center',
            verticalAlign: options?.verticalAlign ?? 'middle',
            startArrowhead: options?.startArrowhead ?? defaults.startArrowhead ?? null,
            // Only the arrow tool/type carries an arrowhead by default. Plain lines,
            // bezier curves and every non-connector shape default to none — otherwise
            // createLine()/createRectGrid() sprout stray chevrons on construction/
            // scaffold geometry (the separate arrow tool is what adds a head).
            endArrowhead: options?.endArrowhead ?? defaults.endArrowhead ?? (type === 'arrow' ? 'arrow' : null),
            locked: options?.locked ?? false,
            link: options?.link ?? null,
            tag: options?.tag ?? null,
            layerId: options?.layerId ?? store.activeLayerId,
            curveType: options?.curveType ?? 'straight',
            arrowAnchorAlign: options?.arrowAnchorAlign,
            containerText: options?.containerText ?? '',
            curvedText: options?.curvedText ?? undefined,
            textPathOffset: options?.textPathOffset,
            textPathSpacing: options?.textPathSpacing,
            textPathSide: options?.textPathSide,
            textPathAlign: options?.textPathAlign,
            textPathFlip: options?.textPathFlip,

            // New Properties Defaults
            parentId: options?.parentId ?? null,
            isCollapsed: options?.isCollapsed ?? false,
            autoResize: options?.autoResize ?? false,
            constrained: options?.constrained ?? false,

            starPoints: options?.starPoints,
            polygonSides: options?.polygonSides,
            burstPoints: options?.burstPoints,
            borderRadius: options?.borderRadius,

            shadowEnabled: options?.shadowEnabled ?? false,
            shadowColor: options?.shadowColor,
            shadowBlur: options?.shadowBlur,
            shadowOffsetX: options?.shadowOffsetX,
            shadowOffsetY: options?.shadowOffsetY,

            gradientStart: options?.gradientStart,
            gradientEnd: options?.gradientEnd,
            gradientDirection: options?.gradientDirection,
            gradientStops: options?.gradientStops,
            gradientType: options?.gradientType,
            gradientHandlePositions: options?.gradientHandlePositions,

            backgroundImage: options?.backgroundImage,
            backgroundImageFit: options?.backgroundImageFit,
            backgroundOpacity: options?.backgroundOpacity,

            drawInnerBorder: options?.drawInnerBorder,
            innerBorderColor: options?.innerBorderColor,
            innerBorderDistance: options?.innerBorderDistance,
            strokeLineJoin: options?.strokeLineJoin,
            strokeLineCap: options?.strokeLineCap,
            strokeAlign: options?.strokeAlign,

            spinEnabled: options?.spinEnabled,
            spinSpeed: options?.spinSpeed,
            orbitEnabled: options?.orbitEnabled,
            orbitCenterId: options?.orbitCenterId,
            orbitRadius: options?.orbitRadius,
            orbitSpeed: options?.orbitSpeed,
            orbitDirection: options?.orbitDirection,

            flowAnimation: options?.flowAnimation,
            flowSpeed: options?.flowSpeed,
            flowStyle: options?.flowStyle,
            flowColor: options?.flowColor,
            flowDensity: options?.flowDensity,

            // Text Styling
            textColor: options?.textColor,
            textHighlightEnabled: options?.textHighlightEnabled ?? false,
            textHighlightColor: options?.textHighlightColor,
            textHighlightPadding: options?.textHighlightPadding,
            textHighlightRadius: options?.textHighlightRadius,

            ...options
        };

        // Initialize points for connectors (line, arrow, bezier) if not provided
        const isConnectorType = element.type === 'line' || element.type === 'arrow' || element.type === 'bezier';
        if (isConnectorType &&
            (element.curveType === 'elbow' || element.curveType === 'bezier' || element.type === 'bezier') &&
            (!element.points || element.points.length === 0)) {
            element.points = [0, 0, element.width, element.height];
        }

        addElement(element);
        // Curved text on a closed shape is its own Type-on-Path object (Illustrator's model) —
        // the shape keeps the returned id, the text goes onto a path that traces its outline.
        if (element.curvedText && element.containerText && isOutlineTextShape(element)) {
            putTextOnOutline(id, undefined, undefined, { history: false, select: false });
        }
        return id;
    },

    // --- Basic Shapes ---

    createRectangle(x: number, y: number, width: number, height: number, options?: ElementOptions) {
        return this.createElement('rectangle', x, y, width, height, options);
    },

    createCircle(x: number, y: number, width: number, height: number, options?: ElementOptions) {
        return this.createElement('circle', x, y, width, height, options);
    },

    createDiamond(x: number, y: number, width: number, height: number, options?: ElementOptions) {
        return this.createElement('diamond', x, y, width, height, options);
    },

    createTriangle(x: number, y: number, width: number, height: number, options?: ElementOptions) {
        return this.createElement('triangle', x, y, width, height, options);
    },

    createPolygonalShape(type: ElementType, x: number, y: number, width: number, height: number, options?: ElementOptions) {
        // Wrapper for all polygon types: hexagon, octagon, star, cloud, etc.
        return this.createElement(type, x, y, width, height, options);
    },

    createStar(x: number, y: number, width: number, height: number, points: number = 5, options?: ElementOptions) {
        return this.createElement('star', x, y, width, height, { ...options, starPoints: points });
    },

    /**
     * Create a cylinder — a tube inscribed in the given box, so `width` is the
     * diameter and `height` the full height of the solid (caps included). Making
     * the box taller makes a taller pillar.
     *
     * @param viewAngle - Direction the axis points, in degrees. 90 (default) is
     *   upright; 0 lays the can on its side. Anything between gives a tilted tube.
     *   To tilt the whole shape in place, prefer the element's `rotation`.
     * @param capRatio - Perspective of BOTH end circles: the cap's along-axis
     *   radius as a percentage of its cross-section radius. 2 is nearly edge-on,
     *   25 (default) is a natural 3/4 view, 100 is face-on.
     * @param taper - Narrow ONE end into a truncated cone, -0.95..0.95. Positive
     *   shrinks the far cap (with the default upright axis, that is the bottom);
     *   negative shrinks the near cap (the top). 0 (default) is a plain tube.
     *   The wide end keeps the box fit, so the solid still fills `width`.
     *
     * @example
     * // A tall pillar seen from slightly above
     * Yappy.createCylinder(100, 100, 90, 320, { capRatio: 18 });
     * @example
     * // A can lying on its side
     * Yappy.createCylinder(100, 100, 260, 110, { viewAngle: 0 });
     * @example
     * // A column narrower at the top than at the base
     * Yappy.createCylinder(100, 100, 120, 340, { capRatio: 18, taper: -0.3 });
     */
    createCylinder(x: number, y: number, width: number, height: number, options?: ElementOptions & { viewAngle?: number; capRatio?: number; taper?: number }) {
        return this.createElement('cylinder', x, y, width, height, options);
    },

    // --- Wireframing & Sketchnotes ---

    createBrowserWindow(x: number, y: number, width: number, height: number, options?: ElementOptions) {
        return this.createElement('browserWindow', x, y, width, height, options);
    },

    createStickyNote(x: number, y: number, width: number, height: number, text?: string, options?: ElementOptions) {
        return this.createElement('stickyNote', x, y, width, height, { ...options, containerText: text });
    },

    createUIComponent(type: ElementType, x: number, y: number, width?: number, height?: number, options?: ElementOptions) {
        const def = getUIShapeDef(type);
        const w = width ?? def?.defaultWidth ?? 200;
        const h = height ?? def?.defaultHeight ?? 100;
        return this.createElement(type, x, y, w, h, options);
    },

    /**
     * Create a BPMN shape
     * @param type - BPMN shape type (e.g., 'bpmnStartEvent', 'bpmnTask', 'bpmnPool')
     * @param x - X position
     * @param y - Y position
     * @param width - Width (defaults vary by shape type)
     * @param height - Height (defaults vary by shape type)
     * @param options - Optional styling and BPMN-specific properties (bpmnEventType, bpmnTaskType, bpmnLoopType)
     */
    createBpmnShape(type: 'bpmnStartEvent' | 'bpmnEndEvent' | 'bpmnIntermediateEvent' | 'bpmnExclusiveGateway' | 'bpmnParallelGateway' | 'bpmnInclusiveGateway' | 'bpmnEventGateway' | 'bpmnTask' | 'bpmnSubProcess' | 'bpmnCallActivity' | 'bpmnDataObject' | 'bpmnAnnotation' | 'bpmnPool' | 'bpmnDataStore' | 'bpmnGroup', x: number, y: number, width?: number, height?: number, options?: ElementOptions): string | null {
        const bpmnDefaults: Record<string, { w: number; h: number }> = {
            bpmnStartEvent: { w: 50, h: 50 },
            bpmnEndEvent: { w: 50, h: 50 },
            bpmnIntermediateEvent: { w: 50, h: 50 },
            bpmnExclusiveGateway: { w: 60, h: 60 },
            bpmnParallelGateway: { w: 60, h: 60 },
            bpmnInclusiveGateway: { w: 60, h: 60 },
            bpmnEventGateway: { w: 60, h: 60 },
            bpmnTask: { w: 120, h: 80 },
            bpmnCallActivity: { w: 120, h: 80 },
            bpmnSubProcess: { w: 140, h: 90 },
            bpmnDataObject: { w: 60, h: 80 },
            bpmnAnnotation: { w: 120, h: 60 },
            bpmnPool: { w: 600, h: 300 },
            bpmnDataStore: { w: 70, h: 70 },
            bpmnGroup: { w: 200, h: 150 },
        };
        const defaults = bpmnDefaults[type] ?? { w: 100, h: 80 };
        const w = width ?? defaults.w;
        const h = height ?? defaults.h;
        return this.createElement(type as ElementType, x, y, w, h, options);
    },

    createSolidButton(x: number, y: number, label?: string, options?: ElementOptions) {
        return this.createUIComponent('solidButton', x, y, undefined, undefined, { ...options, containerText: label });
    },

    createDropdown(x: number, y: number, label?: string, options?: ElementOptions) {
        return this.createUIComponent('dropdown', x, y, undefined, undefined, { ...options, containerText: label });
    },

    createCard(x: number, y: number, width?: number, height?: number, options?: ElementOptions) {
        return this.createUIComponent('card', x, y, width, height, options);
    },

    // --- Linear Elements ---

    createLine(x1: number, y1: number, x2: number, y2: number, options?: ElementOptions) {
        const width = x2 - x1;
        const height = y2 - y1;
        return this.createElement('line', x1, y1, width, height, options);
    },

    createArrow(x1: number, y1: number, x2: number, y2: number, options?: ElementOptions) {
        const width = x2 - x1;
        const height = y2 - y1;
        return this.createElement('arrow', x1, y1, width, height, { ...options });
    },

    createBezier(x1: number, y1: number, x2: number, y2: number, options?: ElementOptions) {
        const width = x2 - x1;
        const height = y2 - y1;
        return this.createElement('bezier', x1, y1, width, height, { ...options, curveType: 'bezier' });
    },

    createOrganicBranch(x1: number, y1: number, x2: number, y2: number, options?: ElementOptions) {
        const width = x2 - x1;
        const height = y2 - y1;
        return this.createElement('organicBranch', x1, y1, width, height, {
            ...options,
            curveType: 'bezier',
            strokeWidth: options?.strokeWidth ?? 3, // Branches usually thicker
        });
    },

    /**
     * Create an editable vector `path` element from a list of anchors. Anchor
     * coordinates may be in any local frame; the element is placed at the anchors'
     * bounding box and the stored anchors are normalized relative to that origin
     * (handles included in the bbox so they aren't clipped). Returns the new id, or
     * null if fewer than 2 anchors were given.
     */
    createPath(anchors: PathAnchor[], options?: ElementOptions & { closed?: boolean }): string | null {
        if (!anchors || anchors.length < 2) return null;
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const a of anchors) {
            const xs = [a.x, a.x + (a.outX ?? 0), a.x + (a.inX ?? 0)];
            const ys = [a.y, a.y + (a.outY ?? 0), a.y + (a.inY ?? 0)];
            minX = Math.min(minX, ...xs); maxX = Math.max(maxX, ...xs);
            minY = Math.min(minY, ...ys); maxY = Math.max(maxY, ...ys);
        }
        const width = Math.max(1, maxX - minX);
        const height = Math.max(1, maxY - minY);
        const normalized: PathAnchor[] = anchors.map(a => ({ ...a, x: a.x - minX, y: a.y - minY }));
        const { closed, ...rest } = options ?? {};
        return this.createElement('path', minX, minY, width, height, {
            ...rest,
            pathAnchors: normalized,
            pathClosed: closed ?? options?.pathClosed ?? false,
            backgroundColor: options?.backgroundColor ?? 'transparent',
        });
    },

    /**
     * Create a multi-subpath `path` element (holes / disjoint islands). Each subpath's
     * anchors are in a shared frame; the whole set is normalized to its combined bbox.
     * Overlapping closed subpaths punch holes via the even-odd fill rule.
     */
    createMultiPath(subpaths: PathSubpath[], options?: ElementOptions): string | null {
        const usable = (subpaths ?? []).filter(sp => sp.anchors && sp.anchors.length >= 2);
        if (usable.length === 0) return null;
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const sp of usable) for (const a of sp.anchors) {
            const xs = [a.x, a.x + (a.outX ?? 0), a.x + (a.inX ?? 0)];
            const ys = [a.y, a.y + (a.outY ?? 0), a.y + (a.inY ?? 0)];
            minX = Math.min(minX, ...xs); maxX = Math.max(maxX, ...xs);
            minY = Math.min(minY, ...ys); maxY = Math.max(maxY, ...ys);
        }
        const width = Math.max(1, maxX - minX), height = Math.max(1, maxY - minY);
        const norm: PathSubpath[] = usable.map(sp => ({
            closed: sp.closed,
            anchors: sp.anchors.map(a => ({ ...a, x: a.x - minX, y: a.y - minY })),
        }));
        return this.createElement('path', minX, minY, width, height, {
            ...options,
            pathSubpaths: norm,
            pathAnchors: undefined,
            backgroundColor: options?.backgroundColor ?? '#cccccc',
        });
    },

    /** Read back an editable path's anchors + closed flag, or its subpaths (null if not a path). */
    getPath(id: string): { anchors?: PathAnchor[]; closed?: boolean; subpaths?: PathSubpath[] } | null {
        const el = this.getElement(id);
        if (!el || el.type !== 'path') return null;
        if (el.pathSubpaths && el.pathSubpaths.length) return { subpaths: el.pathSubpaths };
        if (el.pathAnchors) return { anchors: el.pathAnchors, closed: !!el.pathClosed };
        return null;
    },

    /**
     * Immediate-mode drawing, for code written against Canvas 2D or Cairo. The callback
     * gets a context with the usual pen verbs (`moveTo`, `lineTo`, `bezierCurveTo`/`curveTo`,
     * `quadraticCurveTo`, `arc`/`arcNegative`, `ellipse`, `rect`, `closePath`, Cairo's
     * `rel*` ops), a transform stack (`save`/`restore`/`translate`/`rotate`/`scale`/
     * `transform`) and paint state (`fillStyle`, `strokeStyle`, `lineWidth`, `globalAlpha`,
     * `lineCap`, `lineJoin`, `setLineDash`, Cairo's `setSourceRgb(a)`/`setLineWidth`/`setLineCap`/
     * `setLineJoin`). Each `fill()` or `stroke()`
     * becomes one editable `path` element; a fill and a stroke of the same unchanged path
     * share one element. Returns the new ids, all in one undo step.
     *
     * Semantics follow Canvas (`fill()` keeps the path) unless `mode: 'cairo'`, where
     * `fill()`/`stroke()` clear it and `fillPreserve()`/`strokePreserve()` keep it.
     * Colours are CSS strings (no gradient objects). Multi-subpath fills use the even-odd
     * rule — Canvas and Cairo default to non-zero, so overlapping same-direction subpaths
     * leave a hole here where they would not there.
     *
     * Over the embed bridge a callback can't be sent: pass the same calls as data,
     * `[['moveTo', 0, 0], ['lineTo', 50, 0], ['strokeStyle', '#f00'], ['stroke']]`.
     *
     * @example Yappy.draw(ctx => { ctx.arc(200, 200, 80, 0, Math.PI * 2); ctx.fillStyle = '#fde68a'; ctx.fill(); ctx.stroke(); })
     */
    draw(
        program: ((ctx: DrawContext) => void) | DrawOp[],
        options: ElementOptions & { mode?: 'canvas' | 'cairo'; renderStyle?: 'sketch' | 'architectural' } = {},
    ): string[] {
        const { mode, renderStyle, ...elementOptions } = options;
        return YappyAPI.batch(() => {
            const ctx = new DrawContext((subpaths, paint, style, mergeInto) => {
                const fillColor = style.fillStyle;
                const dashed = style.lineDash.some(n => n > 0);
                if (mergeInto) {
                    updateElement(mergeInto, paint === 'fill'
                        ? { backgroundColor: fillColor, fillStyle: 'solid' }
                        : { strokeColor: style.strokeStyle, strokeWidth: style.lineWidth, strokeStyle: dashed ? 'dashed' : 'solid', strokeLineCap: style.lineCap, strokeLineJoin: style.lineJoin }, false);
                    return mergeInto;
                }
                const id = YappyAPI.createMultiPath(subpaths, {
                    roughness: 0,
                    ...elementOptions,
                    opacity: Math.round(Math.min(1, Math.max(0, style.globalAlpha)) * 100),
                    ...(paint === 'fill'
                        ? { backgroundColor: fillColor, fillStyle: 'solid', strokeColor: 'transparent' }
                        : { backgroundColor: 'transparent', strokeColor: style.strokeStyle, strokeWidth: style.lineWidth, strokeStyle: dashed ? 'dashed' : 'solid', strokeLineCap: style.lineCap, strokeLineJoin: style.lineJoin }),
                });
                if (id && renderStyle) updateElement(id, { renderStyle }, false);
                return id;
            }, mode === 'cairo');
            if (typeof program === 'function') program(ctx);
            else runDrawOps(ctx as unknown as Record<string, unknown>, program, DRAW_PROPS, DRAW_METHODS);
            return ctx.ids;
        });
    },

    // --- Generative shapes (Illustrator: Spiral / Arc / Rectangular & Polar Grid) ---

    /** Archimedean spiral as an open path. `decay` (0..1) tightens each turn toward the centre. */
    createSpiral(cx: number, cy: number, radius: number, turns = 3, decay = 0, options?: ElementOptions): string | null {
        const total = Math.max(0.5, turns) * Math.PI * 2;
        const steps = Math.max(24, Math.round(turns * 48));
        const k = Math.min(0.95, Math.max(0, decay));
        const anchors: PathAnchor[] = [];
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;            // 0 at the centre → 1 at the outer edge
            const ang = t * total;
            // r grows 0 → radius. decay>0 raises the exponent so growth is slower early,
            // tightening the inner turns toward the centre (k=0 → plain Archimedean).
            const r = radius * Math.pow(t, 1 + k * 3);
            anchors.push({ x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r, kind: 'smooth' });
        }
        return this.createPath(anchors, { ...options, closed: false, backgroundColor: 'transparent' });
    },

    /** Circular arc as an open path (angles in degrees, clockwise from +x). A full 360°
     *  sweep produces a closed circle (no seam). */
    createArc(cx: number, cy: number, radius: number, startDeg = 0, endDeg = 270, options?: ElementOptions): string | null {
        const full = Math.abs(endDeg - startDeg) >= 360;
        const a0 = (startDeg * Math.PI) / 180, a1 = (endDeg * Math.PI) / 180;
        const steps = Math.max(8, Math.round(Math.abs(endDeg - startDeg) / 4));
        const anchors: PathAnchor[] = [];
        // For a full circle, don't duplicate the closing vertex — let pathClosed seal it.
        const last = full ? steps - 1 : steps;
        for (let i = 0; i <= last; i++) {
            const ang = a0 + (a1 - a0) * (i / steps);
            anchors.push({ x: cx + Math.cos(ang) * radius, y: cy + Math.sin(ang) * radius, kind: 'smooth' });
        }
        return this.createPath(anchors, { ...options, closed: full, backgroundColor: 'transparent' });
    },

    /** Rectangular grid (rows × cols cells) as a grouped set of line segments. */
    createRectGrid(x: number, y: number, width: number, height: number, rows = 4, cols = 4, options?: ElementOptions): string | null {
        const ids: string[] = [];
        for (let c = 0; c <= cols; c++) { const gx = x + (width * c) / cols; const id = this.createLine(gx, y, gx, y + height, options); if (id) ids.push(id); }
        for (let r = 0; r <= rows; r++) { const gy = y + (height * r) / rows; const id = this.createLine(x, gy, x + width, gy, options); if (id) ids.push(id); }
        if (!ids.length) return null;
        this.setSelected(ids); groupSelected();
        return store.selection[0] ?? ids[0];
    },

    /** Polar grid: `rings` concentric circles + `spokes` radial lines, grouped. */
    createPolarGrid(cx: number, cy: number, radius: number, rings = 3, spokes = 8, options?: ElementOptions): string | null {
        const ids: string[] = [];
        for (let r = 1; r <= rings; r++) {
            const rr = (radius * r) / rings;
            const circ = this.createArc(cx, cy, rr, 0, 360, options);
            if (circ) ids.push(circ);
        }
        for (let s = 0; s < spokes; s++) {
            const ang = (s / spokes) * Math.PI * 2;
            const id = this.createLine(cx, cy, cx + Math.cos(ang) * radius, cy + Math.sin(ang) * radius, options);
            if (id) ids.push(id);
        }
        if (!ids.length) return null;
        this.setSelected(ids); groupSelected();
        return store.selection[0] ?? ids[0];
    },

    /**
     * Mandala — concentric bands of a repeated motif, as grouped editable paths.
     *
     * Geometry comes from `utils/mandala.ts`, so the shapes are identical to what the
     * Mandala dialog previews. Every motif is bilaterally symmetric about its own spoke,
     * matching what `kaleidoscope` symmetry produces by hand — so a generated mandala and
     * hand-drawn additions to it agree.
     *
     * Defaults are colouring-page defaults: no fill, black stroke, 2px — big empty areas
     * with outlines heavy enough to colour inside. Pass `options` to override.
     *
     * `radius` scales the whole design (presets are authored around a 200px outer radius);
     * omit it to use the spec's own radii. Returns the group id, or null if the spec
     * produced nothing.
     */
    createMandala(
        cx: number,
        cy: number,
        opts?: {
            preset?: string;
            rings?: MandalaRing[];
            radius?: number;
            /** Also point live symmetry at this mandala, for hand-finishing on top. */
            armSymmetry?: boolean;
        },
        options?: ElementOptions,
    ): string | null {
        const preset = opts?.preset
            ? MANDALA_PRESETS.find(p => p.id === opts.preset || p.name === opts.preset)
            : undefined;
        const baseRings = opts?.rings ?? preset?.rings ?? defaultMandalaSpec().rings;
        if (!baseRings.length) return null;

        // Scale to the requested outer radius. Guard the degenerate spec: an all-zero
        // design would divide by zero and emit NaN anchors, which render as nothing and
        // are painful to debug from the canvas.
        let rings = baseRings.map(r => ({ ...r }));
        if (opts?.radius && opts.radius > 0) {
            const current = ringOuterRadius({ cx, cy, rings });
            if (current > 0) {
                const k = opts.radius / current;
                rings = rings.map(r => ({ ...r, rInner: r.rInner * k, rOuter: r.rOuter * k }));
            }
        }

        const paths = buildMandala({ cx, cy, rings });
        if (!paths.length) return null;

        const style: ElementOptions = {
            strokeColor: '#111111', strokeWidth: 2, backgroundColor: 'transparent', fillStyle: 'solid',
            ...options,
        };

        // ONE snapshot for the whole mandala. Without the suspension each path snapshots
        // itself, so a 122-path design needed 123 undo presses and overflowed the 50-deep
        // stack — the mandala became un-undoable and took every earlier state with it.
        pushToHistory();
        const ids = withoutHistory(() => {
            const made: string[] = [];
            for (const p of paths) {
                const id = this.createPath(p.anchors, { ...style, closed: p.closed });
                if (id) made.push(id);
            }
            if (made.length) { this.setSelected(made); groupSelected(); }
            return made;
        });
        if (!ids.length) return null;

        if (opts?.armSymmetry) {
            // Match the densest band so a hand-drawn addition lands on the same spokes.
            const densest = rings.reduce((best, r) => (r.count > best.count ? r : best), rings[0]);
            setSymmetryCenter(cx, cy);
            setRadialCount(Math.max(2, Math.min(36, densest.count)));
            setSymmetryMode('kaleidoscope');
            // setSymmetryMode re-centres on the view when coming from 'off'; put it back.
            setSymmetryCenter(cx, cy);
            // So deleting this mandala takes its guides with it.
            const groupId = store.elements.find(e => e.id === ids[0])?.groupIds?.at(-1);
            if (groupId) noteMandalaArmedSymmetry(groupId);
        }

        return store.selection[0] ?? ids[0];
    },

    /** The built-in mandala presets — id, name and the bands they generate. */
    get mandalaPresets() { return MANDALA_PRESETS; },
    /** The motif vocabulary a mandala band can use. */
    get mandalaMotifs() { return MANDALA_MOTIFS; },

    /**
     * Doodle — a seeded, parametric pattern (Truchet tiles, flow-field streamlines,
     * contour maps) filling the rectangle (x, y, width, height).
     *
     * Same `kind` + `seed` + `params` + region always gives the same drawing; omit `seed`
     * for a random one. The result is a few multi-subpath elements, one per colour role
     * (paper, fill1, fill2, ink, inkBold), grouped — so recolouring a role is one element,
     * and a dense page stays cheap. Every member remembers the spec, so `updateDoodle`
     * can change any knob later. See `doodleGenerators` for kinds and their params.
     *
     * Returns the id of one member element — pass it to `updateDoodle` / `getDoodle` —
     * or null if the spec drew nothing, e.g. a region smaller than one Truchet tile.
     */
    createDoodle(kind: DoodleKind, x: number, y: number, width: number, height: number, opts: DoodleOptions = {}): string | null {
        const gen = getDoodleGenerator(kind);
        if (!gen) return null;
        const spec: DoodleSpec = {
            kind, x, y, width, height,
            seed: Number.isFinite(opts.seed) ? Math.floor(opts.seed as number) : randomDoodleSeed(),
            params: resolveDoodleParams(gen, opts.params),
        };
        const palette: DoodlePalette = { ...DEFAULT_DOODLE_PALETTE, ...opts.palette };
        const lineWeight = Math.max(0.25, Number.isFinite(opts.lineWeight) ? opts.lineWeight as number : 1.5);
        const colouring = !!opts.colouring;
        const layers = doodleLayers(spec, palette, colouring);
        if (!layers.length) return null;

        // Not generateId: it counts existing ELEMENT ids, and no element has this one, so
        // every doodle got 'dood-1' and a second doodle merged into the first.
        const doodleId = `doodle-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
        // ONE snapshot for the whole doodle, as createMandala does.
        pushToHistory();
        const ids = withoutHistory(() => {
            const made: string[] = [];
            for (const layer of layers) {
                const n = normalizeDoodleSubpaths(layer.subpaths);
                const roughness = layer.maxRoughness === undefined ? undefined
                    : Math.min(store.defaultElementStyles.roughness ?? 0, layer.maxRoughness);
                const id = this.createElement('path', n.x, n.y, n.width, n.height, {
                    ...(doodleRoleStyle(layer.role, palette, lineWeight) as ElementOptions),
                    ...(roughness === undefined ? {} : { roughness }),
                    pathSubpaths: n.subpaths, pathAnchors: undefined,
                } as ElementOptions);
                const frame = { x: n.x, y: n.y, width: n.width, height: n.height };
                updateElement(id, {
                    name: `${gen.name} · ${DOODLE_ROLE_LABEL[layer.role]}`,
                    doodle: { id: doodleId, role: layer.role, spec, palette, lineWeight, colouring, frame } satisfies DoodleStamp,
                }, false);
                made.push(id);
            }
            this.setSelected(made);
            if (made.length > 1) groupSelected();
            return made;
        });
        return ids[0] ?? null;
    },

    /**
     * Change any part of an existing doodle — knobs, seed, colours, line weight, line-art
     * mode, or kind. Members are updated in place (same ids, layer, group and z-order);
     * if the set of roles changes (e.g. shading switched on) they are rebuilt at the same
     * z-position. A doodle that has been moved or resized since it was made is rebuilt
     * where it is now: the region follows the element, and the pattern re-lays at its own
     * scale rather than stretching. One undo step. `id` is any member's id. Returns a
     * member id to use from now on (a rebuild replaces the elements), or null if `id` is
     * not part of a doodle or the new settings draw nothing.
     */
    updateDoodle(id: string, patch: DoodleOptions & { kind?: DoodleKind } = {}): string | null {
        const members = doodleMembers(id);
        if (!members.length) return null;
        const ref = members[0];
        const old = ref.doodle!;
        const kind = patch.kind ?? old.spec.kind;
        const gen = getDoodleGenerator(kind);
        if (!gen) return null;

        // Where the doodle is NOW. `frame` is the reference member's upright box at
        // generation; the member may since have been moved, resized, or rotated with its
        // group (which turns every member's centre about the group centre and adds to its
        // angle). Undo that in the doodle's own frame: find the region centre that maps to
        // the member's current centre under the current angle, rebuild upright there, then
        // rotate each new member back into place below.
        const f = old.frame;
        const sx = f.width > 0 ? ref.width / f.width : 1, sy = f.height > 0 ? ref.height / f.height : 1;
        const theta = ref.angle || 0;
        const cos = Math.cos(theta), sin = Math.sin(theta);
        const rot = (x: number, y: number) => ({ x: x * cos - y * sin, y: x * sin + y * cos });
        const oldCx = old.spec.x + old.spec.width / 2, oldCy = old.spec.y + old.spec.height / 2;
        const off = rot((f.x + f.width / 2 - oldCx) * sx, (f.y + f.height / 2 - oldCy) * sy);
        const cx = ref.x + ref.width / 2 - off.x, cy = ref.y + ref.height / 2 - off.y;
        const width = old.spec.width * sx, height = old.spec.height * sy;
        const region = { x: cx - width / 2, y: cy - height / 2, width, height };
        /** An upright box in the region → the rotated element box and angle. */
        const place = (n: { x: number; y: number; width: number; height: number }) => {
            const c = rot(n.x + n.width / 2 - cx, n.y + n.height / 2 - cy);
            return { x: cx + c.x - n.width / 2, y: cy + c.y - n.height / 2, angle: theta };
        };
        const spec: DoodleSpec = {
            kind, ...region,
            seed: Number.isFinite(patch.seed) ? Math.floor(patch.seed as number) : old.spec.seed,
            // Switching kind starts from the new generator's defaults; otherwise merge.
            params: resolveDoodleParams(gen, kind === old.spec.kind ? { ...old.spec.params, ...patch.params } : patch.params),
        };
        const palette: DoodlePalette = { ...old.palette, ...patch.palette };
        const lineWeight = Math.max(0.25, Number.isFinite(patch.lineWeight) ? patch.lineWeight as number : old.lineWeight);
        const colouring = patch.colouring ?? old.colouring;
        const layers = doodleLayers(spec, palette, colouring);
        if (!layers.length) return null;

        const stamp = (role: DoodleRole, n: ReturnType<typeof normalizeDoodleSubpaths>, layer: DoodleLayer, prev?: DrawingElement): Partial<DrawingElement> => ({
            ...doodleRoleStyle(role, palette, lineWeight),
            ...(layer.maxRoughness === undefined ? {} : {
                roughness: Math.min(prev?.roughness ?? store.defaultElementStyles.roughness ?? 0, layer.maxRoughness),
            }),
            ...place(n), width: n.width, height: n.height,
            pathSubpaths: n.subpaths, pathAnchors: undefined,
            name: `${gen.name} · ${DOODLE_ROLE_LABEL[role]}`,
            doodle: { id: old.id, role, spec, palette, lineWeight, colouring, frame: { x: n.x, y: n.y, width: n.width, height: n.height } },
        });

        const sameRoles = members.length === layers.length && layers.every((l, i) => members[i].doodle?.role === l.role);
        pushToHistory();
        return withoutHistory(() => {
            if (sameRoles) {
                layers.forEach((l, i) => updateElement(members[i].id, stamp(l.role, normalizeDoodleSubpaths(l.subpaths), l, members[i]), false));
                return members[0].id;
            }
            // Rebuild: new elements take the old ones' place in the stack, layer and groups.
            const at = store.elements.findIndex(e => e.id === members[0].id);
            const { layerId, groupIds } = ref;
            deleteElements(members.map(m => m.id));
            const made = layers.map(l => {
                const n = normalizeDoodleSubpaths(l.subpaths);
                const newId = this.createElement('path', n.x, n.y, n.width, n.height, { layerId } as ElementOptions);
                updateElement(newId, { ...stamp(l.role, n, l), groupIds: groupIds ? [...groupIds] : undefined }, false);
                return newId;
            });
            const madeSet = new Set(made);
            setStore('elements', els => {
                const moved = els.filter(e => madeSet.has(e.id));
                const rest = els.filter(e => !madeSet.has(e.id));
                return [...rest.slice(0, at), ...moved, ...rest.slice(at)];
            });
            // A doodle that was never grouped (one role) and now has several gets a group.
            if (!groupIds?.length && made.length > 1) { this.setSelected(made); groupSelected(); }
            else this.setSelected(made);
            return made[0] ?? null;
        });
    },

    /** A doodle's settings and member ids, from any member's id; null if it is not a doodle.
     *  `id` is a member id, like the one `createDoodle` returns. */
    getDoodle(id: string): { id: string; spec: DoodleSpec; palette: DoodlePalette; lineWeight: number; colouring: boolean; elementIds: string[] } | null {
        const members = doodleMembers(id);
        const d = members[0]?.doodle;
        if (!d) return null;
        return {
            // JSON, not structuredClone: `d` is a store proxy, which the structured clone refuses.
            id: members[0].id, spec: JSON.parse(JSON.stringify(d.spec)), palette: { ...d.palette },
            lineWeight: d.lineWeight, colouring: d.colouring, elementIds: members.map(m => m.id),
        };
    },

    /** The doodle generators: id, name, tags and the params each accepts (with ranges/defaults). */
    get doodleGenerators() {
        return DOODLE_GENERATORS.map(({ build: _build, ...rest }) => rest);
    },

    /**
     * Lens Flare — a bright centre glow, radiating rays, concentric halo rings, and a few
     * "ghost" circles along an axis, grouped. `rays` spokes, `ghosts` lens reflections.
     */
    createFlare(cx: number, cy: number, radius: number, rays = 12, ghosts = 4, options?: ElementOptions): string | null {
        // NOTE: element opacity is on a 0–100 scale (not 0–1).
        const ids: string[] = [];
        const warm = options?.strokeColor || '#f59e0b';   // amber — visible on light & dark
        const glow = options?.backgroundColor || '#fde68a';
        const circ = (x: number, y: number, d: number, o: Partial<ElementOptions>) => { const id = this.createCircle(x - d / 2, y - d / 2, d, d, { ...options, ...o } as ElementOptions); if (id) ids.push(id); };

        // soft outer glow → bright core (concentric, increasing opacity)
        circ(cx, cy, radius * 2.0, { backgroundColor: glow, strokeColor: 'transparent', opacity: 22 });
        circ(cx, cy, radius * 1.15, { backgroundColor: glow, strokeColor: 'transparent', opacity: 40 });
        circ(cx, cy, radius * 0.5, { backgroundColor: '#fffbeb', strokeColor: warm, strokeWidth: 1, opacity: 95 });
        // radiating rays — tapered light streaks (not hard lines). Each ray is a thin
        // triangle that emerges from the glow and narrows to a point at the tip; a wider,
        // fainter spike sits behind a narrow warm-white core so it reads as light on both
        // light and dark canvases.
        const spike = (ang: number, len: number, halfW: number, color: string, o: number) => {
            const dx = Math.cos(ang), dy = Math.sin(ang);   // ray direction
            const px = -dy, py = dx;                        // perpendicular
            const r0 = radius * 0.16;                       // base sits just outside the core
            const bx = cx + dx * r0, by = cy + dy * r0;     // base centre
            const tx = cx + dx * len, ty = cy + dy * len;   // apex (tip)
            const anchors: PathAnchor[] = [
                { x: bx + px * halfW, y: by + py * halfW, kind: 'corner' },
                { x: tx, y: ty, kind: 'corner' },
                { x: bx - px * halfW, y: by - py * halfW, kind: 'corner' },
            ];
            const id = this.createPath(anchors, { ...options, closed: true, fillStyle: 'solid', backgroundColor: color, strokeColor: 'transparent', strokeWidth: 0, opacity: o });
            if (id) ids.push(id);
        };
        for (let i = 0; i < rays; i++) {
            const ang = (i / rays) * Math.PI * 2;
            const len = radius * (i % 2 === 0 ? 1.3 : 0.72);
            spike(ang, len, radius * 0.07, warm, 34);        // soft amber halo (wide, faint)
            spike(ang, len * 0.94, radius * 0.022, '#fffbeb', 82); // hot warm-white core (narrow, bright)
        }
        // halo rings
        for (let k = 1; k <= 2; k++) circ(cx, cy, radius * (0.9 + k * 0.6), { backgroundColor: 'transparent', strokeColor: warm, strokeWidth: 1.5, opacity: 50 });
        // ghost reflections along the 45° axis
        for (let j = 1; j <= ghosts; j++) {
            const t = j / (ghosts + 1);
            const gx = cx + Math.cos(Math.PI / 4) * radius * 2 * (t - 0.3);
            const gy = cy + Math.sin(Math.PI / 4) * radius * 2 * (t - 0.3);
            circ(gx, gy, radius * (0.24 + 0.32 * (j % 2)), { backgroundColor: glow, strokeColor: warm, strokeWidth: 1, opacity: 45 });
        }
        if (!ids.length) return null;
        this.setSelected(ids); groupSelected();
        return store.selection[0] ?? ids[0];
    },

    // --- Specialized Elements ---

    createText(x: number, y: number, text: string, options?: ElementOptions) {
        const id = generateId('text');
        const defaults = store.defaultElementStyles;
        const fontSize = options?.fontSize ?? defaults.fontSize ?? 28;
        // Approximation
        const estimatedWidth = text.length * (fontSize * 0.6);

        const element: DrawingElement = {
            id,
            type: 'text',
            x,
            y,
            width: estimatedWidth,
            height: fontSize * 1.5,
            text: text,
            strokeColor: options?.strokeColor ?? defaults.strokeColor ?? '#000000',
            backgroundColor: 'transparent',
            fillStyle: 'solid',
            strokeWidth: 1,
            strokeStyle: 'solid',
            opacity: options?.opacity ?? 100,
            roughness: 0,
            angle: options?.angle ?? 0,
            renderStyle: defaults.renderStyle ?? 'architectural',
            seed: Math.floor(Math.random() * 2 ** 31),
            roundness: null,
            fontFamily: options?.fontFamily ?? defaults.fontFamily ?? "hand-drawn",
            fontSize: fontSize,
            textAlign: options?.textAlign ?? defaults.textAlign ?? 'center',
            verticalAlign: options?.verticalAlign ?? 'middle',
            locked: false,
            link: null,
            layerId: options?.layerId ?? store.activeLayerId,
            ...options
        };

        addElement(element);
        return id;
    },

    createImage(x: number, y: number, dataURL: string, width: number, height: number, options?: ElementOptions) {
        return this.createElement('image', x, y, width, height, {
            ...options,
            backgroundColor: 'transparent', // Images usually transparent bg
            fillStyle: 'solid',
            // dataURL should be handled by the updateElement or if we want to add it to generic createElement we need to add it to ElementOptions but it is specific.
            // We'll hack it in via the options spread which casts to DrawingElement
            // @ts-ignore
            dataURL: dataURL,
            status: 'loaded'
        });
    },

    // --- Video Elements ---

    /**
     * Create a video element
     * @param x - X position
     * @param y - Y position
     * @param videoURL - Video URL (YouTube, Vimeo, or direct MP4/WebM)
     * @param width - Width (default 480)
     * @param height - Height (default 270)
     * @param options - Additional element options
     */
    createVideo(x: number, y: number, videoURL: string, width: number = 480, height: number = 270, options?: ElementOptions) {
        const provider = detectVideoProvider(videoURL);
        const embedURL = getEmbedURL(videoURL, provider);
        const posterURL = getPosterURL(videoURL, provider);

        return this.createElement('video', x, y, width, height, {
            ...options,
            backgroundColor: '#1a1a2e',
            fillStyle: 'solid',
            strokeWidth: 0,
            // @ts-ignore - video-specific properties
            videoURL,
            videoEmbedURL: embedURL || undefined,
            videoPosterURL: posterURL || undefined,
            videoProvider: provider,
            videoAutoplay: false,
            videoLoop: false,
            videoMuted: true,
            videoLocked: false,
        });
    },

    // --- Table Elements ---

    /**
     * Create a table element
     * @param x - X position
     * @param y - Y position
     * @param width - Table width
     * @param height - Table height
     * @param rows - Number of data rows (default 3)
     * @param cols - Number of columns (default 3)
     * @param options - Additional table options
     */
    createTable(x: number, y: number, width: number, height: number, rows: number = 3, cols: number = 3, options?: ElementOptions) {
        const hasHeader = options?.tableHeaders !== false;
        const totalDataRows = hasHeader ? rows + 1 : rows;

        // Initialize table data with headers
        const tableData: string[][] = [];
        if (hasHeader) {
            tableData.push(Array.from({ length: cols }, (_, i) => `Col ${i + 1}`));
        }
        for (let r = 0; r < rows; r++) {
            tableData.push(Array.from({ length: cols }, () => ''));
        }

        return this.createElement('table', x, y, width, height, {
            ...options,
            tableRows: rows,
            tableCols: cols,
            tableHeaders: hasHeader,
            tableData: options?.tableData ?? tableData,
            tableColWidths: options?.tableColWidths ?? defaultColWidths(cols),
            tableRowHeights: options?.tableRowHeights ?? defaultRowHeights(totalDataRows),
            tableHeaderColor: options?.tableHeaderColor ?? '#e2e8f0',
        });
    },

    /**
     * Set the value of a table cell
     * @param tableId - Table element ID
     * @param row - Row index (0-based, includes header if present)
     * @param col - Column index (0-based)
     * @param value - Cell value
     */
    setTableCell(tableId: string, row: number, col: number, value: string) {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') {
            console.error('Element is not a table');
            return;
        }

        const data = table.tableData ? table.tableData.map(r => [...r]) : [];
        if (data[row]) {
            data[row][col] = value;
            updateElement(tableId, { tableData: data }, true);
        }
    },

    /**
     * Get the value of a table cell
     * @param tableId - Table element ID
     * @param row - Row index (0-based)
     * @param col - Column index (0-based)
     */
    getTableCell(tableId: string, row: number, col: number): string | null {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') return null;
        return table.tableData?.[row]?.[col] ?? null;
    },

    /**
     * Insert a row into a table
     * @param tableId - Table element ID
     * @param atIndex - Index to insert at (in tableData)
     */
    insertTableRow(tableId: string, atIndex: number) {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') {
            console.error('Element is not a table');
            return;
        }

        const data = table.tableData ?? [];
        const result = insertTableRow(data, atIndex);
        const hasHeader = table.tableHeaders !== false;
        const newRows = hasHeader ? result.data.length - 1 : result.data.length;

        updateElement(tableId, {
            tableData: result.data,
            tableRowHeights: result.rowHeights,
            tableRows: newRows,
        }, true);
    },

    /**
     * Delete a row from a table
     * @param tableId - Table element ID
     * @param atIndex - Index to delete (in tableData)
     */
    deleteTableRow(tableId: string, atIndex: number) {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') {
            console.error('Element is not a table');
            return;
        }

        const data = table.tableData ?? [];
        const rowHeights = table.tableRowHeights ?? [];
        const result = deleteTableRow(data, rowHeights, atIndex);
        const hasHeader = table.tableHeaders !== false;
        const newRows = hasHeader ? result.data.length - 1 : result.data.length;

        updateElement(tableId, {
            tableData: result.data,
            tableRowHeights: result.rowHeights,
            tableRows: newRows,
        }, true);
    },

    /**
     * Insert a column into a table
     * @param tableId - Table element ID
     * @param atIndex - Index to insert at
     */
    insertTableColumn(tableId: string, atIndex: number) {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') {
            console.error('Element is not a table');
            return;
        }

        const data = table.tableData ?? [];
        const colWidths = table.tableColWidths ?? [];
        const hasHeader = table.tableHeaders !== false;
        const result = insertTableColumn(data, colWidths, atIndex, hasHeader);

        updateElement(tableId, {
            tableData: result.data,
            tableColWidths: result.colWidths,
            tableCols: result.colWidths.length,
        }, true);
    },

    /**
     * Delete a column from a table
     * @param tableId - Table element ID
     * @param atIndex - Index to delete
     */
    deleteTableColumn(tableId: string, atIndex: number) {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') {
            console.error('Element is not a table');
            return;
        }

        const data = table.tableData ?? [];
        const colWidths = table.tableColWidths ?? [];
        const result = deleteTableColumn(data, colWidths, atIndex);

        updateElement(tableId, {
            tableData: result.data,
            tableColWidths: result.colWidths,
            tableCols: result.colWidths.length,
        }, true);
    },

    /**
     * Sort table data by a column
     * @param tableId - Table element ID
     * @param colIndex - Column index to sort by
     * @param direction - Sort direction ('asc' or 'desc')
     */
    sortTableColumn(tableId: string, colIndex: number, direction: 'asc' | 'desc' = 'asc') {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') {
            console.error('Element is not a table');
            return;
        }

        const data = table.tableData ?? [];
        const hasHeader = table.tableHeaders !== false;

        // Sort only body rows, keep header
        if (hasHeader && data.length > 1) {
            const header = data[0];
            const body = data.slice(1);
            const sortedBody = sortTableData(body, colIndex, direction);
            updateElement(tableId, {
                tableData: [header, ...sortedBody],
                tableSortCol: colIndex,
                tableSortDir: direction,
            }, true);
        } else if (!hasHeader && data.length > 0) {
            const sorted = sortTableData(data, colIndex, direction);
            updateElement(tableId, {
                tableData: sorted,
                tableSortCol: colIndex,
                tableSortDir: direction,
            }, true);
        }
    },

    /**
     * Set column alignment for a table
     * @param tableId - Table element ID
     * @param colIndex - Column index
     * @param alignment - Alignment ('left', 'center', 'right')
     */
    setTableColumnAlignment(tableId: string, colIndex: number, alignment: 'left' | 'center' | 'right') {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') {
            console.error('Element is not a table');
            return;
        }

        const cols = table.tableCols ?? 3;
        const alignments = table.tableColAlignments ? [...table.tableColAlignments] : [];

        // Ensure array is large enough
        while (alignments.length < cols) {
            alignments.push('center');
        }

        alignments[colIndex] = alignment;
        updateElement(tableId, { tableColAlignments: alignments }, true);
    },

    /**
     * Where text sits in its cell, for the whole table: 'top', 'middle' (the default) or
     * 'bottom'. Goes to PowerPoint as the cells' vertical alignment, and comes back from it.
     */
    setTableVerticalAlign(tableId: string, align: 'top' | 'middle' | 'bottom') {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') {
            console.error('Element is not a table');
            return;
        }
        updateElement(tableId, { tableVerticalAlign: align === 'middle' ? undefined : align }, true);
    },

    /**
     * Set column width for a table (as fraction of total width)
     * @param tableId - Table element ID
     * @param colIndex - Column index
     * @param width - Width as fraction (0-1)
     */
    setTableColumnWidth(tableId: string, colIndex: number, width: number) {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') {
            console.error('Element is not a table');
            return;
        }

        const cols = table.tableCols ?? 3;
        const colWidths = table.tableColWidths ? [...table.tableColWidths] : defaultColWidths(cols);

        const oldWidth = colWidths[colIndex];
        const otherColsTotal = 1 - oldWidth;

        if (otherColsTotal > 0) {
            colWidths[colIndex] = Math.max(0.05, Math.min(0.8, width));
            // Redistribute remaining space proportionally
            for (let c = 0; c < cols; c++) {
                if (c !== colIndex) {
                    colWidths[c] = colWidths[c] * (1 - colWidths[colIndex]) / otherColsTotal;
                }
            }
        }

        updateElement(tableId, { tableColWidths: colWidths }, true);
    },

    /**
     * Set table styling options
     * @param tableId - Table element ID
     * @param options - Styling options
     */
    setTableStyle(tableId: string, options: {
        headerColor?: string;
        headerTextColor?: string;
        rowColor?: string;
        altRowColor?: string;
    }) {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') {
            console.error('Element is not a table');
            return;
        }

        const updates: Partial<DrawingElement> = {};
        if (options.headerColor !== undefined) updates.tableHeaderColor = options.headerColor;
        if (options.headerTextColor !== undefined) updates.tableHeaderTextColor = options.headerTextColor;
        if (options.rowColor !== undefined) updates.tableRowColor = options.rowColor;
        if (options.altRowColor !== undefined) updates.tableAltRowColor = options.altRowColor;

        updateElement(tableId, updates, true);
    },

    /**
     * Get all table data as a 2D array
     * @param tableId - Table element ID
     */
    getTableData(tableId: string): string[][] | null {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') return null;
        return table.tableData ?? null;
    },

    /**
     * Set all table data at once
     * @param tableId - Table element ID
     * @param data - 2D array of cell values
     */
    setTableData(tableId: string, data: string[][]) {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') {
            console.error('Element is not a table');
            return;
        }

        const hasHeader = table.tableHeaders !== false;
        const rows = hasHeader ? data.length - 1 : data.length;
        const cols = data[0]?.length ?? 3;

        updateElement(tableId, {
            tableData: data,
            tableRows: rows,
            tableCols: cols,
            tableColWidths: defaultColWidths(cols),
            tableRowHeights: defaultRowHeights(data.length),
        }, true);
    },

    /**
     * Copy table data to clipboard as TSV
     * @param tableId - Table element ID
     */
    async copyTableToClipboard(tableId: string): Promise<boolean> {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table' || !table.tableData) {
            console.error('Element is not a table or has no data');
            return false;
        }
        try {
            const tsv = tableDataToTSV(table.tableData);
            await navigator.clipboard.writeText(tsv);
            return true;
        } catch (err) {
            console.error('Failed to copy table data:', err);
            return false;
        }
    },

    /**
     * Export table data as CSV string
     * @param tableId - Table element ID
     */
    exportTableAsCSV(tableId: string): string | null {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table' || !table.tableData) {
            console.error('Element is not a table or has no data');
            return null;
        }
        return tableDataToCSV(table.tableData);
    },

    /**
     * Paste clipboard data into a table
     * @param tableId - Table element ID
     */
    async pasteIntoTable(tableId: string): Promise<boolean> {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') {
            console.error('Element is not a table');
            return false;
        }
        try {
            const text = await navigator.clipboard.readText();
            const parsedData = parseClipboardTableData(text);
            if (parsedData && parsedData.length > 0) {
                const hasHeader = table.tableHeaders !== false;
                const newRows = hasHeader ? parsedData.length - 1 : parsedData.length;
                const newCols = parsedData[0].length;
                updateElement(tableId, {
                    tableData: parsedData,
                    tableRows: newRows,
                    tableCols: newCols,
                    tableColWidths: defaultColWidths(newCols),
                    tableRowHeights: defaultRowHeights(parsedData.length),
                }, true);
                return true;
            }
            return false;
        } catch (err) {
            console.error('Failed to paste into table:', err);
            return false;
        }
    },

    /**
     * Import CSV/TSV string into a table
     * @param tableId - Table element ID
     * @param csvData - CSV or TSV string data
     */
    importTableFromCSV(tableId: string, csvData: string): boolean {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') {
            console.error('Element is not a table');
            return false;
        }
        const parsedData = parseClipboardTableData(csvData);
        if (parsedData && parsedData.length > 0) {
            const hasHeader = table.tableHeaders !== false;
            const newRows = hasHeader ? parsedData.length - 1 : parsedData.length;
            const newCols = parsedData[0].length;
            updateElement(tableId, {
                tableData: parsedData,
                tableRows: newRows,
                tableCols: newCols,
                tableColWidths: defaultColWidths(newCols),
                tableRowHeights: defaultRowHeights(parsedData.length),
            }, true);
            return true;
        }
        return false;
    },

    /**
     * Merge a range of cells in a table
     * @param tableId - Table element ID
     * @param startRow - Starting row index
     * @param startCol - Starting column index
     * @param endRow - Ending row index
     * @param endCol - Ending column index
     */
    mergeCells(tableId: string, startRow: number, startCol: number, endRow: number, endCol: number): boolean {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') {
            console.error('Element is not a table');
            return false;
        }

        const mergedCells = table.tableMergedCells ?? [];
        const newMergedCells = doMergeCells(mergedCells, startRow, startCol, endRow, endCol);

        updateElement(tableId, { tableMergedCells: newMergedCells }, true);
        return true;
    },

    /**
     * Unmerge cells at a given position
     * @param tableId - Table element ID
     * @param row - Row index of any cell in the merge
     * @param col - Column index of any cell in the merge
     */
    unmergeCells(tableId: string, row: number, col: number): boolean {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') {
            console.error('Element is not a table');
            return false;
        }

        const mergedCells = table.tableMergedCells ?? [];
        const mergeAt = getMergedCellAt(mergedCells, row, col);

        if (!mergeAt) {
            console.warn('No merged cell at this position');
            return false;
        }

        const newMergedCells = doUnmergeCells(mergedCells, row, col);
        updateElement(tableId, { tableMergedCells: newMergedCells }, true);
        return true;
    },

    /**
     * Get merged cells info for a table
     * @param tableId - Table element ID
     */
    getMergedCells(tableId: string): { startRow: number; startCol: number; endRow: number; endCol: number }[] | null {
        const table = this.getElement(tableId);
        if (!table || table.type !== 'table') return null;
        return table.tableMergedCells ?? [];
    },

    // --- Code Block API ---

    /**
     * Create a code block element with dark theme defaults
     * @param x - X position
     * @param y - Y position
     * @param width - Width
     * @param height - Height
     * @param code - Initial code content
     * @param options - Additional options (title via containerText, line numbers, etc.)
     */
    createCodeBlock(x: number, y: number, width: number, height: number, code?: string, options?: ElementOptions): string {
        return this.createElement('codeBlock', x, y, width, height, {
            backgroundColor: '#1e293b',
            fillStyle: 'solid',
            strokeColor: '#334155',
            textColor: '#e2e8f0',
            fontFamily: 'code',
            fontSize: 14,
            textAlign: 'left',
            borderRadius: 4,
            codeShowLineNumbers: true,
            codeStartLineNumber: 1,
            ...options,
            text: code ?? options?.text ?? '',
        });
    },

    /**
     * Get the code text content of a code block
     * @param codeBlockId - Code block element ID
     */
    getCodeBlockText(codeBlockId: string): string | null {
        const el = this.getElement(codeBlockId);
        if (!el || el.type !== 'codeBlock') return null;
        return el.text ?? '';
    },

    /**
     * Set the code text content of a code block
     * @param codeBlockId - Code block element ID
     * @param code - New code content
     */
    setCodeBlockText(codeBlockId: string, code: string): void {
        const el = this.getElement(codeBlockId);
        if (!el || el.type !== 'codeBlock') return;
        updateElement(codeBlockId, { text: code }, true);
    },

    /**
     * Get the title (filename/language label) of a code block
     * @param codeBlockId - Code block element ID
     */
    getCodeBlockTitle(codeBlockId: string): string | null {
        const el = this.getElement(codeBlockId);
        if (!el || el.type !== 'codeBlock') return null;
        return el.containerText ?? '';
    },

    /**
     * Set the title (filename/language label) of a code block
     * @param codeBlockId - Code block element ID
     * @param title - Title text (e.g., "main.py", "JavaScript")
     */
    setCodeBlockTitle(codeBlockId: string, title: string): void {
        const el = this.getElement(codeBlockId);
        if (!el || el.type !== 'codeBlock') return;
        updateElement(codeBlockId, { containerText: title }, true);
    },

    /**
     * Get the number of lines in a code block
     * @param codeBlockId - Code block element ID
     */
    getCodeBlockLineCount(codeBlockId: string): number {
        const el = this.getElement(codeBlockId);
        if (!el || el.type !== 'codeBlock' || !el.text) return 0;
        return el.text.split('\n').length;
    },

    /**
     * Create an editable QR code. It regenerates whenever its data or settings change.
     * The code's colour is `strokeColor` and the area behind it is `backgroundColor`;
     * a non-square element keeps the code square and centres it.
     * @param data - Text or URL to encode (default "https://yappydraw.com")
     * @param options - e.g. `{ qrErrorCorrection: 'H', qrQuietZone: 4, strokeColor: '#1e3a8a' }`.
     *   Styling: `qrModuleStyle` ('square' | 'rounded' | 'dots'), `qrFinderStyle` ('square' |
     *   'rounded' | 'circle') and `qrFinderColor` for the three corner eyes.
     *   Logo: `qrLogo` (image URL or data URL) and `qrLogoSize` (0.1-0.35 of the code's width);
     *   the modules behind it are cleared, so pair it with `qrErrorCorrection: 'H'`.
     */
    createQrCode(x: number, y: number, width: number, height: number, data?: string, options?: ElementOptions): string {
        return this.createElement('qrCode', x, y, width, height, {
            ...qrCodeDefaults(),
            ...options,
            qrData: data ?? options?.qrData ?? qrCodeDefaults().qrData,
        });
    },

    /** The text or URL a QR code encodes, or null if the id is not a QR code. */
    getQrCodeData(qrCodeId: string): string | null {
        const el = this.getElement(qrCodeId);
        if (!el || el.type !== 'qrCode') return null;
        return el.qrData ?? '';
    },

    /**
     * Put a logo in the middle of a QR code, or remove it with `null` (undoable). `size` is the
     * logo's width as a fraction of the code, clamped to 0.1-0.35. Check getQrCodeWarnings
     * afterwards: a logo too large for the error-correction level stops the code scanning.
     */
    setQrCodeLogo(qrCodeId: string, logo: string | null, size?: number): void {
        const el = this.getElement(qrCodeId);
        if (!el || el.type !== 'qrCode') return;
        const updates: Partial<DrawingElement> = { qrLogo: logo || undefined };
        if (typeof size === 'number' && Number.isFinite(size)) {
            updates.qrLogoSize = Math.max(QR_LOGO_MIN, Math.min(QR_LOGO_MAX, size));
        }
        updateElement(qrCodeId, updates, true);
    },

    /** Change what a QR code encodes (undoable). */
    setQrCodeData(qrCodeId: string, data: string): void {
        const el = this.getElement(qrCodeId);
        if (!el || el.type !== 'qrCode') return;
        updateElement(qrCodeId, { qrData: data }, true);
    },

    /**
     * Reasons a QR code may not scan — no data, data too long for its error-correction
     * level, low contrast, or an inverted (light-on-dark) code. Empty means it looks fine.
     */
    getQrCodeWarnings(qrCodeId: string): string[] {
        const el = this.getElement(qrCodeId);
        if (!el || el.type !== 'qrCode') return [];
        return qrWarnings(el);
    },

    // --- Data Structure API ---

    createDsArray(x: number, y: number, width: number, height: number, values?: string[], options?: ElementOptions): string {
        return this.createElement('dsArray', x, y, width, height, {
            text: values ? values.join(', ') : '1, 2, 3, 4, 5',
            dsShowIndices: true,
            dsDirection: 'horizontal',
            ...options,
        });
    },

    createDsStack(x: number, y: number, width: number, height: number, values?: string[], options?: ElementOptions): string {
        return this.createElement('dsStack', x, y, width, height, {
            text: values ? values.join(', ') : 'A, B, C',
            dsDirection: 'vertical',
            ...options,
        });
    },

    createDsQueue(x: number, y: number, width: number, height: number, values?: string[], options?: ElementOptions): string {
        return this.createElement('dsQueue', x, y, width, height, {
            text: values ? values.join(', ') : 'first, second, third',
            dsDirection: 'horizontal',
            ...options,
        });
    },

    createDsLinkedList(x: number, y: number, width: number, height: number, values?: string[], options?: ElementOptions): string {
        return this.createElement('dsLinkedList', x, y, width, height, {
            text: values ? values.join(', ') : 'A, B, C, D',
            dsDirection: 'horizontal',
            ...options,
        });
    },

    createDsBinaryTree(x: number, y: number, width: number, height: number, values?: string[], options?: ElementOptions): string {
        return this.createElement('dsBinaryTree', x, y, width, height, {
            text: values ? values.join(', ') : '50, 30, 70, 20, 40, _, 80',
            ...options,
        });
    },

    createDsHashTable(x: number, y: number, width: number, height: number, entries?: string[], options?: ElementOptions): string {
        return this.createElement('dsHashTable', x, y, width, height, {
            text: entries ? entries.join(', ') : 'name:Alice, age:30, id:42',
            dsShowIndices: true,
            dsCapacity: options?.dsCapacity ?? 5,
            ...options,
        });
    },

    getDsValues(dsId: string): string[] | null {
        const el = this.getElement(dsId);
        if (!el || !el.text) return null;
        return el.text.split(',').map((v: string) => v.trim()).filter((v: string) => v.length > 0);
    },

    setDsValues(dsId: string, values: string[]): void {
        const el = this.getElement(dsId);
        if (!el) return;
        updateElement(dsId, { text: values.join(', ') }, true);
    },

    /** Execute a CRUD operation on a DS element with animation */
    async dsOperation(elementId: string, action: string, params?: { value?: string; key?: string; index?: number }): Promise<void> {
        const { executeDsOperation } = await import('./utils/ds-operations');
        return executeDsOperation(elementId, action, params || {});
    },

    // --- Actions & Helpers ---

    getElement(id: string) {
        return store.elements.find(e => e.id === id);
    },

    /** All elements on the current page, in z-order (back → front). Shallow copy of
     *  the array, so callers can sort/filter without disturbing the store. */
    getElements() {
        return [...store.elements];
    },

    /** Whether a dockable panel is currently open, e.g. 'properties', 'symbols', 'layers',
     *  'behaviors', 'recolor', 'patterns', 'history'. Panel visibility lives in the persisted
     *  dock layout — the legacy `state.showXPanel` booleans are dead flags and always false.
     *  ('properties' joined the dock in 0.8.162; `state.showPropertyPanel` no longer exists,
     *  so read it here or via `togglePropertyPanel`.) */
    isPanelOpen(id: string): boolean {
        return isPanelOpen(id);
    },

    updateElement(id: string, updates: Partial<DrawingElement>) {
        updateElement(id, updates, true);
    },

    deleteElement(id: string) {
        deleteElements([id]);
    },

    /**
     * Delete several elements in one history step. In a hierarchy (mind map / tree) each id
     * takes its descendants and their branch connectors with it.
     */
    deleteElements(ids: string[]) {
        deleteElements(ids);
    },

    clear() {
        if (store.elements.length > 0) {
            pushToHistory();
            setStore("elements", []);
            setStore("selection", []);
        }
        // The isolated group's members are gone; staying "inside" it would leave
        // clicks in single-object mode with nothing on screen to explain it.
        exitGroupIsolationAll();
    },

    /**
     * Run many API calls as ONE undo step and one reactive update. Returns what `fn` returns.
     *
     * Every `create*` saves an undo snapshot first, so a script drawing a figure from a
     * hundred shapes pushed a hundred entries — past the undo depth, which made the figure
     * impossible to undo and threw away every state before it. Inside `batch` no call
     * snapshots; one snapshot is taken before `fn` runs. Batches nest. If `fn` throws,
     * history is switched back on and the error propagates (undo removes the partial work).
     *
     * Synchronous only: the grouping ends when `fn` returns, so calls after an `await`
     * inside an async `fn` each get their own undo step again.
     *
     * @example Yappy.batch(y => { for (let i = 0; i < 100; i++) y.createCircle(i * 12, 0, 10, 10); })
     */
    // `api` is typed loosely: `typeof YappyAPI` here would make the object's type depend on itself.
    batch<T>(fn: (api: any) => T): T {
        pushToHistory(); // a no-op when nested inside another batch
        const result = batch(() => withoutHistory(() => fn(YappyAPI)));
        if (result && typeof (result as any).then === 'function') {
            console.warn('Yappy.batch: fn returned a Promise. Only calls made before its first await are grouped into one undo step.');
        }
        return result;
    },

    /**
     * Run `fn` as ONE named, atomic undo step.
     *
     * The difference from `batch`, which also groups edits: `command` is **lazy** (a `fn` that
     * edits nothing leaves no history entry at all — `batch` always pushes one), it **names**
     * the step so the History panel says "Group" instead of "State 7", and it **rolls back** on
     * a throw, so a command that fails halfway leaves the document exactly as it found it
     * rather than half-edited. Commands nest: an inner one joins the outer step.
     *
     * Prefer `command` when the thing you are running is a single user-meaningful action, and
     * `batch` when you are bulk-creating and want the reactive coalescing too.
     *
     * Synchronous or async; an async `fn` keeps the step open until its promise settles. Don't
     * wrap long-running background work in it — the transaction is a single slot, so two
     * overlapping commands would share it.
     *
     * @example Yappy.command('Scatter', () => { for (let i = 0; i < 50; i++) Yappy.createCircle(i * 12, 0, 8, 8); })
     */
    command<T>(label: string, fn: () => T): T { return withCommandHistory(label, fn); },

    /**
     * The undo timeline as the History panel sees it: past states, the current one, then the
     * redoable future, each with the `label` of the edit that produced it (null for the ~366
     * unmigrated call sites, which stay anonymous until they move onto `command`).
     */
    historyEntries() { return getHistoryEntries(); },
    /** Name of the step the next `undo()` would reverse, or null for an unnamed one. */
    undoLabel() { return undoLabel(); },
    /** Name of the step the next `redo()` would re-apply, or null. */
    redoLabel() { return redoLabel(); },
    /** Run `fn` with undo snapshots suppressed entirely — no history entry at all. */
    withoutHistory<T>(fn: () => T): T { return withoutHistory(fn); },

    /**
     * Create many elements in one undo step. Each spec is the arguments of `createElement`.
     * Returns the new ids in the same order.
     *
     * @example Yappy.createElements([{ type: 'rectangle', x: 0, y: 0, width: 80, height: 50, options: { backgroundColor: '#ffd166' } }])
     */
    createElements(specs: { type: ElementType; x: number; y: number; width: number; height: number; options?: ElementOptions }[]): string[] {
        if (!Array.isArray(specs) || specs.length === 0) return [];
        return YappyAPI.batch((): string[] => specs.map(s => YappyAPI.createElement(s.type, s.x, s.y, s.width, s.height, s.options)));
    },

    /**
     * Resolves once the built-in webfonts are usable for text measurement.
     *
     * Await this before creating text-bearing elements in an automated context. Auto-sized
     * elements bake the measured width into the saved document, and `document.fonts.ready`
     * is NOT sufficient on its own — it resolves while `document.fonts.check()` is still
     * false for a family that has never been rendered. See utils/font-loading.ts.
     */
    fontsReady(): Promise<void> {
        return awaitFontsReady();
    },

    /** Whether every built-in font is available to `measureText` right now. */
    fontsLoaded(): boolean {
        return fontsAreLoaded();
    },

    setSelected(ids: string[]) {
        setStore("selection", ids);
    },

    /** Currently selected element ids. */
    getSelection(): string[] {
        return [...store.selection];
    },

    clearSelection() {
        setStore("selection", []);
    },

    /** Replace the current selection with the given element id(s). */
    select(ids: string | string[]) {
        const list = (Array.isArray(ids) ? ids : [ids]).filter(id => store.elements.some(e => e.id === id));
        setStore("selection", list);
        return list;
    },

    /** The currently active tool id (e.g. 'selection', 'pan', 'rectangle'). */
    getSelectedTool() { return store.selectedTool; },

    /** Current viewport transform: { scale, panX, panY }. */
    getViewState() { return { scale: store.viewState.scale, panX: store.viewState.panX, panY: store.viewState.panY }; },

    /** Free Transform: place the rotation pivot for the current selection at a world point. */
    setRotationPivot(x: number, y: number) {
        setTransformPivot(x, y, store.selection);
        bumpDirtyRevision();
    },

    /** Free Transform: reset the rotation pivot back to the element/selection centre. */
    clearRotationPivot() {
        clearTransformPivot();
        bumpDirtyRevision();
    },

    /** The custom rotation pivot for the current selection, or null if at centre. */
    getRotationPivot(): { x: number; y: number } | null {
        return getCustomPivot(store.selection);
    },

    /**
     * Free Transform: set an element's position, size, and/or rotation numerically.
     * width/height scale the element's relative geometry (pen points, path anchors) like a
     * handle drag; `angle` is the rotation in **radians**. Mirrors the property panel's
     * TRANSFORM section. Does not record undo history — wrap in your own if needed.
     */
    /** Start cropping an image element. The crop rect is in ELEMENT-LOCAL coordinates
     *  (0,0 = the element's top-left) and starts as the whole frame, because the frame
     *  already shows the current crop. */
    enterCropMode(id: string) { enterCropMode(id); },
    /** Move/resize the in-progress crop rect (element-local coordinates). */
    updateCropRect(rect: { x: number; y: number; width: number; height: number }) { updateCropRect(rect); },
    /** Finish cropping. `apply` commits: the crop is converted to source pixels and the
     *  element's frame shrinks to the cropped region, so the image is never stretched. */
    exitCropMode(apply = true) { exitCropMode(apply); },
    /** Lock the crop to an aspect ratio (width/height), or null for freeform. */
    setCropAspect(ratio: number | null) { setCropAspect(ratio); },
    setElementTransform(id: string, patch: { x?: number; y?: number; width?: number; height?: number; angle?: number }) {
        setElementTransform(id, patch);
    },

    /**
     * Set (or clear) a custom stroke dash pattern — on/off pixel lengths, e.g. `[12, 4, 3, 4]`.
     * Overrides the `strokeStyle` preset ('solid'/'dashed'/'dotted'); pass an empty array or
     * omit `pattern` to clear it. Defaults to the current selection. One undo entry.
     */
    setStrokeDash(pattern?: number[], ids?: string[]) {
        setStrokeDash(ids ?? [...store.selection], pattern);
    },

    /**
     * Reflect the current selection in place. Without `axisValue` it flips about the
     * selection's own centre (multi: bbox centre); with one it reflects across that
     * world coordinate — e.g. the rotation pivot for a mirror-about-point.
     */
    flipSelection(direction: 'horizontal' | 'vertical', axisValue?: number) {
        flipSelected(direction, axisValue);
    },

    /**
     * Lock or unlock elements by id. A locked element is skipped by hit testing, so it
     * can't be clicked, dragged, or selected — which also means it can't be reached by
     * anything that works off the selection. `unlockAll()` is the way back.
     *
     *   Y.setLocked([bg], true);   // pin a background image out of the way
     *   Y.unlockAll();             // free everything again (Ctrl+Alt+2 in the UI)
     */
    /**
     * The Rectangle and Ellipse tools' 3-point mode: drag a base line, then click a third point
     * (a rectangle's side and height; an ellipse's axis and half its other axis).
     */
    setThreePointMode(on: boolean) { setThreePointMode(on); },
    getThreePointMode(): boolean { return threePointMode(); },
    /**
     * Draw ellipses (`circle` elements) as a pie, an open arc or a ring, live. Angles in degrees,
     * counter-clockwise from +x (0 = right, 90 = top); equal start and end = a whole turn.
     * `inner` is a ring's hole, percent of the radius (1–95). `kind: 'ellipse'` makes it whole
     * again (the angles are kept). Other element types are left alone. One undo step.
     * Returns the ids changed.
     */
    setEllipseArc(ids: string[], opts: { kind?: 'ellipse' | 'pie' | 'arc' | 'ring'; start?: number; end?: number; inner?: number }): string[] {
        const changed = ids.filter(id => store.elements.find(e => e.id === id)?.type === 'circle');
        if (changed.length === 0) return [];
        pushToHistory();
        for (const id of changed) {
            const patch: Partial<DrawingElement> = {};
            if (opts.kind !== undefined) patch.ellipseKind = opts.kind;
            if (opts.start !== undefined) patch.arcStart = opts.start;
            if (opts.end !== undefined) patch.arcEnd = opts.end;
            if (opts.inner !== undefined) patch.ringInner = Math.min(95, Math.max(1, opts.inner));
            updateElement(id, patch, false);
        }
        return changed;
    },

    setLocked(ids: string[], locked: boolean) {
        ids.forEach(id => updateElement(id, { locked }));
    },

    /** Unlock every locked element and select them. Returns how many were unlocked. */
    unlockAll(): number {
        return unlockAllElements();
    },

    /** Ids of every currently locked element. */
    getLocked(): string[] {
        return store.elements.filter(e => e.locked).map(e => e.id);
    },

    /**
     * Open (or close) the Export dialog, as File ▸ Export does. For a page sized for a social
     * platform it offers one-click exports for that platform.
     * `openExportDialog()`
     */
    openExportDialog(open = true) { setIsExportOpen(!!open); },
    /**
     * Serialize the drawing (or selection) to an SVG string. Also triggers a download.
     *
     * Pass `{ theme: 'variables' }` to export swatch-linked colours as CSS custom
     * properties (`fill="var(--yd-danger, #ef4444)"`) with a
     * `prefers-color-scheme: dark` override for any swatch that has a `darkColor`.
     * The literal hex stays as the fallback, so the file still renders standalone.
     * A themed export leaves the background transparent, since the embedding page
     * owns it. `varPrefix` overrides the default `yd` prefix.
     *
     * Pass `{ elementIds: true }` to wrap each element in a `<g data-yappy-id="…">`
     * so an animation library can target it (tinyfly, GSAP, CSS). The wrapper has no
     * transform of its own, so animating it composes with the shape's rotation.
     * Pass `{ pages: '1-3, 5' }` (page numbers) or `{ pages: [0, 2] }` (indexes) to export only
     * those pages of a paged document, cropped exactly to them. A page that isn't there throws.
     * `{ unit: 'mm' }` (or 'cm', 'in') gives the file its real size, so it opens at true size in
     * cutting and print software. The default is pixels.
     *
     * For SVG without the download, use the CDN SDK's `toSVG()`.
     */
    exportSVG(onlySelected = false, options?: SvgExportOptions): string | undefined {
        return exportToSvg(onlySelected, options);
    },

    /**
     * Save the outlines, hatches and text as a DXF file, for CAD, laser and CNC software. Resolves to the
     * file's text, or undefined when there is nothing to export.
     *
     *   await Yappy.exportDXF();                                   // the whole drawing, at real size
     *   const dxf = await Yappy.exportDXF(true, { download: false, unit: 'in', size: 'page' });
     *
     * `unit` is 'mm', 'cm', 'm', 'in' or 'ft': the drawing's own by default, mm when that is px.
     * `size: 'real'` (the default) applies the drawing scale; `'page'` keeps the size on the page.
     * `pages` works as in `exportSVG`. Material hatches, and stripes, grid, dots and crosshatch patterns,
     * are real hatches on the layer Hatching. Other fills, stroke widths, dashes and pictures are not in the file.
     */
    async exportDXF(onlySelected = false, options: DxfExportOptions & { download?: boolean } = {}): Promise<string | undefined> {
        const { download = true, ...rest } = options;
        const { exportToDxf, renderDxf } = await import('./utils/dxf-export');
        return (download ? await exportToDxf(onlySelected, rest) : renderDxf(onlySelected, rest))?.dxf;
    },

    /**
     * Export an **editable image**: an SVG or PNG of the whole drawing that also carries the
     * drawing itself, so YappyDraw (the website, the desktop app, the VS Code extension) opens
     * it again for editing. It displays like any other image on GitHub, in Markdown and in a
     * browser. Name it `*.yappy.svg` / `*.yappy.png` so the VS Code extension opens it.
     *
     *   await Yappy.exportEditableImage('svg');                      // saves drawing.yappy.svg
     *   const blob = await Yappy.exportEditableImage('png', { download: false });
     *
     * SVG is the vector export; PNG is the PNG export at 2× on the document background. Resolves
     * to the file as a Blob.
     */
    async exportEditableImage(format: 'svg' | 'png' = 'svg', options: { download?: boolean; name?: string } = {}): Promise<Blob> {
        const { download = true, name = 'drawing' } = options;
        const { renderEditableImage } = await import('./utils/editable-image');
        const bytes = await renderEditableImage(format, name);
        const type = format === 'svg' ? 'image/svg+xml' : 'image/png';
        const blob = new Blob([bytes as BlobPart], { type });
        if (download) {
            await saveBlob(blob, `${name}.yappy.${format}`, {
                description: format === 'svg' ? 'Editable SVG' : 'Editable PNG',
                accept: { [type]: [`.${format}`] },
            });
        }
        return blob;
    },

    /**
     * Open the drawing carried by an editable SVG/PNG (see `exportEditableImage`), replacing the
     * current document. Resolves false — and changes nothing — when the image has no drawing in it.
     */
    async openEditableImage(image: Blob | ArrayBuffer | Uint8Array): Promise<boolean> {
        const bytes = image instanceof Uint8Array ? image
            : image instanceof ArrayBuffer ? new Uint8Array(image)
            : new Uint8Array(await image.arrayBuffer());
        const { openEditableImage } = await import('./utils/editable-image');
        return openEditableImage(bytes);
    },

    /**
     * Export the drawing as a PDF and resolve to the file as a Blob.
     *
     * Vector by default: real paths, gradients, clipping masks and images, with text embedded
     * in the built-in fonts (Regular, Bold, Italic) or a custom `.ttf`/`.woff`, so it stays
     * selectable and sharp at any zoom. Paged documents (Design, Slides) get one PDF page per
     * page, at the page size. Shadows, glows, feather and opacity masks are kept as small
     * per-object images (a shadow under a still-vector shape). Pass `{ vector: false }` for the
     * raster PDF: one bitmap per page at `scale`.
     *
     *   await Yappy.exportPDF();                          // vector, downloads yappy_drawing.pdf
     *   const blob = await Yappy.exportPDF({ download: false });
     *   await Yappy.exportPDF({ vector: false, scale: 3 });
     *
     * `{ colorMode: 'cmyk' }` makes a print PDF: every colour, gradient and image separated to
     * DeviceCMYK through an ICC press profile (`profile: 'fogra39'` — the default, coated paper,
     * Europe — or `'gracol'`, coated, US). Pure black becomes K-only; a swatch with an exact
     * `cmyk` is exported as exactly those inks.
     *
     *   await Yappy.exportPDF({ colorMode: 'cmyk', profile: 'gracol' });
     *
     * `{ pdfx: true }` makes it PDF/X-4 (implies CMYK): output intent with the embedded press
     * profile, XMP identification, TrimBox/BleedBox (the document bleed — `setBleed` — is added
     * around each page) and every font embedded. `title` names the document (default
     * "Yappy drawing"). Run a preflight before sending it to press.
     *
     *   await Yappy.exportPDF({ pdfx: true, title: 'Spring poster' });
     *
     * `pages` exports only some pages: numbers as text (`'1-3, 5'`, `'4-'`) or indexes (`[0, 2]`).
     *
     *   await Yappy.exportPDF({ pages: '2-4' });
     */
    exportPDF(options: {
        vector?: boolean; onlySelected?: boolean; background?: boolean; scale?: number; download?: boolean;
        colorMode?: 'rgb' | 'cmyk'; profile?: 'fogra39' | 'gracol'; pdfx?: boolean; title?: string; pages?: PageSelection;
    } = {}): Promise<Blob | undefined> {
        const { vector = true, onlySelected = false, background = true, scale = 2, download = true, colorMode = 'rgb', profile, pdfx, title, pages } = options;
        return exportToPdf(scale, background, onlySelected, { vector, download, colorMode, profile, pdfx, title, pages });
    },

    /**
     * Export to PowerPoint (.pptx). Resolves to the file as a Blob (undefined when there is
     * nothing to export); `download: false` skips the save dialog.
     *
     * `mode: 'editable'` (default) writes native PowerPoint objects: shapes keep their outline
     * (rectangles, rounded rectangles and ellipses as PowerPoint's own presets, every other shape
     * as a custom shape), text stays text with its font, size, colour, bold/italic/underline
     * (and its style), highlight, alignment, bullets and numbering; straight lines become connectors glued to the shapes they
     * touch; curves and elbows become paths with arrowheads; images keep their crop and opacity;
     * groups stay groups; slide backgrounds and transitions (fade, slide → Push, zoom, Morph) carry over.
     * Build animations go as the closest PowerPoint effects, in playing order (motion paths and
     * keyframe/property tweens are left out and counted). `importPPTX` reads them back.
     * Video/audio elements become PowerPoint clips (embedded file or direct link, with poster,
     * autoplay, loop and mute); YouTube/Vimeo videos become a picture linked to the video.
     * Hand-drawn (sketch) strokes come out clean, and hatched fills become pattern fills. Objects
     * PowerPoint can't draw — shadows, glows, masks, mesh/pattern/image fills, 3-D, warps, image
     * filters, text on a path, UML class boxes — are placed as pictures of just that object.
     *
     * `mode: 'pictures'` writes one image per slide: pixel-exact, but nothing is editable.
     *
     * Paged documents get one slide per page, sized from the first page (another-sized page is
     * scaled to fit and centred). The infinite canvas, or `onlySelected`, is one slide.
     *
     *   await Yappy.exportPPTX();                              // editable
     *   await Yappy.exportPPTX({ mode: 'pictures', scale: 3 }); // one sharp image per slide
     *   await Yappy.exportPPTX({ pages: '1-3, 5' });            // some pages: numbers, or indexes [0, 2]
     */
    exportPPTX(options: {
        mode?: 'editable' | 'pictures'; onlySelected?: boolean; background?: boolean; scale?: number; download?: boolean; pages?: PageSelection;
    } = {}): Promise<Blob | undefined> {
        const { mode = 'editable', onlySelected = false, background = true, scale = 2, download = true, pages } = options;
        return exportToPptx(scale, background, onlySelected, mode, download, pages);
    },

    /**
     * Open a PowerPoint file (.pptx / .potx / .ppsx) as a new slides document, replacing the
     * current one (like File ▸ Open, or dropping the file on the canvas).
     *
     * Each slide becomes a page at the presentation's slide size. Rectangles, rounded rectangles,
     * ellipses, diamonds and triangles become those Yappy shapes; every other PowerPoint shape
     * becomes a vector path with its exact outline (from ECMA-376's preset definitions). Text
     * keeps its font size, colour, bold/italic/underline (with its style), highlight and alignment; bullets and numbering keep
     * their glyph, colour, size, numbering style, start, indents and paragraph spacing (as the
     * RichTextSpan `listMarker*` / `listNumber*` / `listIndent` / `paragraphSpaceBefore` fields), and a
     * paragraph aligned differently from its text box keeps that alignment (`paragraphAlign`);
     * superscript and subscript runs keep it (`script: 'super' | 'sub'`);
     * theme colours, slide-master and layout placeholders and the master's own artwork are
     * resolved. SmartArt becomes a group of the shapes PowerPoint last drew for it (a diagram
     * saved without that drawing keeps its text as an outline). Connectors become lines/arrows
     * bound to the shapes they were glued to; pictures keep crop, transparency and grayscale, and
     * one cropped to a shape is clipped to it (a clipping mask); tables become groups of cells in
     * the deck's own table style; pattern fills become pattern fills; groups stay groups;
     * backgrounds (stretched or tiled pictures included) and transitions carry over. EMF/WMF
     * pictures become SVG image elements (vector, sized from the metafile's frame); TIFF
     * pictures become PNG image elements; embedded (OLE) objects become their preview picture,
     * with a warning naming the object. Video/audio clips become video elements (embedded files
     * as data URLs, links kept; Start Automatically, Loop until Stopped and mute carried over);
     * formats browsers can't play (WMV, AVI…), clips over 25 MB or past 50 MB per deck, and
     * links to local files keep their poster picture, with a warning. Charts (column, bar, line,
     * area, pie, doughnut, scatter, bubble, radar, stock) become data charts with their data;
     * date categories show as dates; 100% stacking and combination charts (column/line/area
     * series, secondary axis) are kept. Office 2016 charts (waterfall, funnel, histogram, Pareto,
     * box & whisker, treemap, sunburst) become a group of shapes drawn from their cached values,
     * the data in the group's alt text; region maps and charts without cached values keep their
     * fallback picture. Charts PowerPoint draws but Yappy can't, objects with no
     * preview and TIFFs the decoder can't read (JPEG-in-TIFF) become labelled frames or
     * placeholders — listed in `warnings`.
     *
     *   const { stats, warnings } = await Yappy.importPPTX(file);   // a File, Blob or ArrayBuffer
     */
    async importPPTX(input: Blob | ArrayBuffer | Uint8Array, name?: string): Promise<{ stats: { slides: number; elements: number; pictures: number; paths: number }; warnings: string[] }> {
        const { importPptx } = await import('./utils/pptx/import');
        return importPptx(input, name);
    },

    /**
     * Serialize the drawing (or selection) to an Excalidraw `.excalidraw` file (v2). Primitives map
     * directly; `path` and Yappy-only shapes downgrade to line polygons. Returns
     * `{ json, downgraded }` — `downgraded` is how many shapes lost semantic fidelity.
     */
    exportExcalidraw(onlySelected = false): { json: string; downgraded: number } {
        const els = onlySelected && store.selection.length
            ? store.elements.filter(e => store.selection.includes(e.id))
            : store.elements;
        const { file, downgraded } = toExcalidraw(els);
        return { json: JSON.stringify(file, null, 2), downgraded };
    },

    /**
     * Import an Excalidraw file (object or JSON string) as Yappy elements on the active layer. Ids
     * are regenerated and bindings/groups rewritten. Returns the new element ids. `opts.offset`
     * shifts the import; `opts.select` (default true) selects the imported elements.
     */
    importExcalidraw(data: string | object, opts: { offset?: { x: number; y: number }; select?: boolean } = {}): string[] {
        const json = typeof data === 'string' ? JSON.parse(data) : data;
        const batch = new Set<string>();
        const genId = (t: ElementType) => { const id = generateId(t, batch); batch.add(id); return id; };
        const { elements } = fromExcalidraw(json, genId, store.activeLayerId, { offset: opts.offset });
        if (elements.length) {
            pushToHistory();  // one history entry for the whole import
            setStore("elements", (els) => [...els, ...elements]);
            if (opts.select !== false) this.setSelected(elements.map(e => e.id));
        }
        return elements.map(e => e.id);
    },

    /**
     * Free Transform: toggle a 4-corner envelope distort on the given (or selected)
     * elements. On: initializes the warp quad to the bbox (drag the orange corner handles
     * to distort); non-path shapes are converted to a path first. Off: clears the warp.
     *
     * On canvas the same 2×2 cage is also produced by **Ctrl/Cmd + dragging a corner
     * handle** ("free distort" — that corner moves alone, the other three stay put). That
     * route sets `warp.projective` and does NOT convert the shape to a path, because it
     * needs no node editing; this menu/API route converts so the outline stays editable.
     */
    toggleEnvelopeWarp(ids?: string[]): string[] {
        return toggleEnvelopeWarp(ids ?? store.selection);
    },

    /**
     * Free Transform: apply an R×C mesh warp to the given (or selected) elements (drag the
     * orange grid control points to distort). Default 3×3; non-path shapes are converted first.
     */
    applyMeshWarp(rows = 3, cols = 3, ids?: string[]): string[] {
        return applyMeshWarp(ids ?? store.selection, rows, cols);
    },

    /**
     * Warp preset (Illustrator "Make with Warp"): deform the selection along a named envelope —
     * `'arc' | 'arch' | 'flag' | 'wave' | 'rise' | 'bulge'`, bent by `bend` (-1..1). Live &
     * re-editable (change bend to re-warp); non-path shapes convert to a path first. Bake
     * permanently with `bakeWarp`. Renders in both sketch & architectural styles.
     */
    applyWarpPreset(preset: 'arc' | 'arch' | 'flag' | 'wave' | 'rise' | 'bulge', bend = 0.5, ids?: string[]): string[] {
        return applyWarpPreset(ids ?? [...store.selection], preset, bend);
    },

    /**
     * Envelope Distort ▸ Make with Top Object: warp the lower artwork into the SILHOUETTE of the
     * frontmost selected shape (consumed as the envelope). Selection = artwork + top shape.
     */
    envelopeWithTopObject(ids?: string[]): string[] { return envelopeWithTopObject(ids ?? [...store.selection]); },

    /** Free Transform: toggle bicubic (Catmull-Rom) smoothing on a warped element's mesh. */
    toggleMeshSmooth(ids?: string[]): string[] {
        return toggleMeshSmooth(ids ?? store.selection);
    },

    /**
     * Free Transform: bake the warp into geometry and drop the cage (Illustrator "Expand").
     * Paths resample their warped outline into anchors; images rasterize to a new bitmap.
     * The destructive counterpart to toggleEnvelopeWarp's Remove (which reverts).
     */
    bakeWarp(ids?: string[]): string[] {
        return bakeWarp(ids ?? store.selection);
    },

    /**
     * Live Transform effect (Illustrator's Effect ▸ Distort & Transform ▸ Transform): draw
     * `copies` accumulating, non-destructive copies of the element, each with the per-step
     * move/rotate/scale/reflect applied one more time — spirals, echoes, radial fans. Merges
     * over any existing effect. Renders in both sketch & architectural styles.
     * @param fx `{ copies, moveX, moveY, scaleX, scaleY, rotate, reflectX, reflectY, originX, originY }`
     */
    setTransformEffect(fx?: Partial<import("./types").TransformEffect>, ids?: string[]) {
        setTransformEffect(ids ?? [...store.selection], fx);
    },
    /** Remove the live Transform effect, leaving just the base element. */
    clearTransformEffect(ids?: string[]) { clearTransformEffect(ids ?? [...store.selection]); },
    /** Expand the live Transform effect into real elements (copies 1..N become new elements). */
    expandTransformEffect(ids?: string[]): string[] { return expandTransformEffect(ids ?? [...store.selection]); },

    /**
     * Live 3D Extrude effect (Illustrator's Effect ▸ 3D ▸ Extrude & Bevel — the "3D text" look):
     * draws shaded depth (back face + side walls) behind the shape. Non-destructive, re-editable.
     * @param ex `{ depth (px), angle (deg, 0=right/90=down), shade (0..1 wall darkening) }`
     */
    setExtrude(ex?: Partial<import("./types").Extrude3D>, ids?: string[]) { setExtrude(ids ?? [...store.selection], ex); },
    /** Remove the 3D Extrude effect. */
    clearExtrude(ids?: string[]) { clearExtrude(ids ?? [...store.selection]); },
    /** Expand the 3D Extrude into editable face elements (back / side / front), grouped. */
    expandExtrude(ids?: string[]): string[] { return expandExtrude(ids ?? [...store.selection]); },
    /**
     * Live Inflate effect (Illustrator's Effect ▸ 3D and Materials ▸ Inflate): puff the fill
     * into a lit, rounded 3D body. Non-destructive — the outline is untouched, the FILL becomes
     * a shaded surface, and the stroke still draws in whichever render style is active.
     *
     * The surface colour is `backgroundColor`; give the element an **image fill**
     * (`fillStyle: 'image'` + `backgroundImage`) and that picture becomes the surface
     * MATERIAL instead — the flat-artwork-to-photoreal-object workflow.
     *
     * The light lives on the page, not on the object: rotating the shape does not drag the
     * highlight round with it.
     * @param f `{ bulge (0..2, dome height; 0 = off), softness (0..1), lightAngle (deg, 0 =
     *   from the right), lightHeight (0..90 deg above the page), intensity (0..1),
     *   ambient (0..1), roughness (0 glossy..1 matte), metallic (0..1), highlight (colour) }`
     */
    setInflate(f?: Partial<import("./types").Inflate3D>, ids?: string[]) { setInflate(ids ?? [...store.selection], f); },
    /** Remove the Inflate effect, restoring the flat fill. */
    clearInflate(ids?: string[]) { clearInflate(ids ?? [...store.selection]); },
    /** Toggle the live 3D Revolve (lathe) effect — spins the shape's silhouette into a solid of revolution. */
    toggleRevolve(on?: boolean, ids?: string[]) { toggleRevolve(ids ?? [...store.selection], on); },
    /**
     * Live Turntable effect (Adobe Project Turntable) — rotate a vector path in pseudo-3D and
     * keep it fully editable. Non-path shapes are converted to a path first. Non-destructive.
     * Pass 2+ ids to spin them together as one shared rig (group turntable).
     * @param tt `{ axis ('y' default|'x'|'free'), yaw (deg; horizontal only for axis:'x'),
     *   pitch (deg tilt; ignored for axis:'x'), depthModel ('flat'|'symmetry'),
     *   depthScale (0..1.5 bulge), reveal (symmetry back-face), perspective (0=ortho..1) }`
     */
    turntable(tt?: Partial<import("./types").Turntable>, ids?: string[]) { setTurntable(ids ?? [...store.selection], tt); },
    /** Remove the Turntable effect (restore the flat, un-rotated path). */
    clearTurntable(ids?: string[]) { clearTurntable(ids ?? [...store.selection]); },
    /** Bake the current turntable angle into an editable path (drops the effect). Returns baked ids. */
    bakeTurntable(ids?: string[]): string[] { return bakeTurntable(ids ?? [...store.selection]); },
    /** One-click rotating-turntable animation: author a linear `turntable.yaw` 0→360°·turns
     *  keyframe track across `seconds` (default = story duration). Returns the animated ids.
     * @param opts `{ seconds, turns }` */
    spinTurntable360(opts?: { seconds?: number; turns?: number }, ids?: string[]): string[] { return spinTurntable360(ids ?? [...store.selection], opts); },
    /** Turntable AI reconstruction (browser-direct, BYO-key): redraw the element at a target
     *  3D viewpoint and insert the result as a new editable path beside it. Defaults the
     *  viewpoint to the element's live turntable angle. Async.
     *  @param opts `{ yaw, pitch, mode }` — mode `'vector'` (default: vision→SVG, any provider)
     *    or `'image'` (OpenAI image reimagine → auto-trace; more faithful, messier vectors). */
    async reconstructTurntableAI(opts?: { yaw?: number; pitch?: number; mode?: 'vector' | 'image' }, id?: string) {
        const eid = id ?? store.selection[0];
        if (!eid) return { success: false, error: 'No element selected' };
        const m = await import('./ai/turntable-ai');
        const target = { yaw: opts?.yaw, pitch: opts?.pitch };
        return opts?.mode === 'image' ? m.reconstructTurntableAIImage(eid, target) : m.reconstructTurntableAI(eid, target);
    },

    /** Appearance stack: add an extra fill/stroke over the base shape (both render styles). */
    addAppearanceFill(fill?: any, ids?: string[]) { addAppearanceFill(ids ?? store.selection, fill); },
    addAppearanceStroke(stroke?: any, ids?: string[]) { addAppearanceStroke(ids ?? store.selection, stroke); },
    /** Replace the whole appearance stack ({fills,strokes}) of the selection. */
    setAppearance(appearance: any, ids?: string[]) { setAppearance(ids ?? store.selection, appearance); },
    /** Remove the appearance stack (back to base fill/stroke). */
    clearAppearance(ids?: string[]) { clearAppearance(ids ?? store.selection); },
    /**
     * Freeform gradient (Illustrator's Freeform Gradient, points mode): colour points anywhere
     * in the shape, blended smoothly. Points are in the element's box, 0..1; `spread` (default 1)
     * scales how far a point's colour reaches. With no gradient, four points are seeded from
     * the element's fill. Sets fillStyle 'freeform'.
     * `applyFreeformGradient({ points: [{ x: 0.2, y: 0.3, color: '#ff6b6b' }, { x: 0.8, y: 0.7, color: '#4dabf7' }] })`
     */
    applyFreeformGradient(gradient?: { points: { x: number; y: number; color: string; spread?: number }[] }, ids?: string[]) {
        applyFreeformGradient(ids ?? [...store.selection], gradient);
    },
    /** Change one freeform point of element `id` (`x`, `y`, `color`, `spread`). False if there is no such point. */
    setFreeformPoint(id: string, index: number, patch: { x?: number; y?: number; color?: string; spread?: number }) { return setFreeformPoint(id, index, patch); },
    /** Add a freeform point (default: the centre, in the colour already there). Returns its index, or -1. */
    addFreeformPoint(id: string, point?: { x?: number; y?: number; color?: string; spread?: number }) { return addFreeformPoint(id, point); },
    /** Remove a freeform point (the last one stays). */
    removeFreeformPoint(id: string, index: number) { return removeFreeformPoint(id, index); },
    /** Back to a solid fill. */
    clearFreeformGradient(ids?: string[]) { clearFreeformGradient(ids ?? [...store.selection]); },
    /**
     * Threaded text (Illustrator's threaded area type): the story in text frame `fromId` flows
     * on into `toId` when it does not fit. The story is the first frame's text, in its style;
     * any text `toId` had joins the end. Returns true, or a reason it couldn't.
     * `threadText(a, b)`
     */
    threadText(fromId: string, toId: string): true | string { return linkTextThread(fromId, toId); },
    /** Thread the selected text frames in selection order. */
    threadSelectedText(): boolean { return threadSelectedText(); },
    /** Break the thread after frame `id`; each part keeps the text it shows. */
    unthreadText(id: string): boolean { return unlinkTextThread(id); },
    /** The threaded stories: each is the list of frame ids, first frame first. */
    getTextThreads(): string[][] { return threadChains().map(c => c.map(e => e.id)); },
    /** Show or hide the freeform points on the canvas for editing. */
    toggleFreeformEdit(active?: boolean) { toggleFreeformEdit(active); },

    /** Gradient mesh: apply an rows×cols coloured-node mesh fill (seeded from the
     *  element's fill colour). Renders in both sketch and architectural styles. */
    applyMeshGradient(rows?: number, cols?: number, ids?: string[]) { applyMeshGradient(ids ?? store.selection, rows ?? 3, cols ?? 3); },
    /** Resize the mesh node grid, preserving colours where they overlap. */
    setMeshSize(rows: number, cols: number, ids?: string[]) { setMeshSize(ids ?? store.selection, rows, cols); },
    /** Set the colour of one mesh node (row, col). */
    setMeshNodeColor(row: number, col: number, color: string, ids?: string[]) { setMeshNodeColor(ids ?? store.selection, row, col, color); },
    /** Move a mesh node to a normalized (0..1) position — warps the mesh (boundary nodes stay on their edge). */
    setMeshNodePosition(row: number, col: number, x: number, y: number, ids?: string[]) { setMeshNodePosition(ids ?? store.selection, row, col, x, y); },
    /** Reset all mesh node positions back to the even grid (un-warp). */
    resetMeshNodes(ids?: string[]) { resetMeshNodes(ids ?? store.selection); },
    /** Toggle bicubic (smooth) vs bilinear mesh colour interpolation. */
    setMeshSmooth(smooth: boolean, ids?: string[]) { setMeshSmooth(ids ?? store.selection, smooth); },
    /** Remove the mesh fill (revert to a solid fill). */
    clearMeshGradient(ids?: string[]) { clearMeshGradient(ids ?? store.selection); },
    /** Toggle on-canvas mesh node editing (shows the node grid on the selected mesh shape). */
    toggleMeshEdit(active?: boolean) { toggleMeshEdit(active); },

    /** Pattern fill: apply a seamless vector pattern motif (stripes/grid/dots/
     *  checker/crosshatch/noise/grunge), seeded from the element's colour, or a material hatch
     *  (section/steel/brick/herringbone/stone/concrete/gravel/sand/earth/insulation/foam/wood),
     *  drawn in the outline's colour over the fill. Without a type: the motif it had, or stripes. */
    applyPatternFill(type?: import("./types").PatternType, ids?: string[]) { applyPatternFill(ids ?? store.selection, type); },
    /** Update pattern-fill props (type, color, background, scale, spacing, strokeWidth, angle, seed). */
    setPatternFill(patch: Partial<import("./types").PatternFill>, ids?: string[]) { setPatternFill(ids ?? store.selection, patch); },
    /** Remove the pattern fill (revert to a solid fill). */
    clearPatternFill(ids?: string[]) { clearPatternFill(ids ?? store.selection); },
    /** Make Pattern from Selection: capture the selected artwork into a tile and
     *  spawn a preview rectangle filled with that custom pattern. Returns its id. */
    createPatternFromSelection(ids?: string[]) { return createPatternFromSelection(ids ?? store.selection); },
    /** Texture Overlay: a full-composition rectangle of procedural grain ('noise' =
     *  film grain, 'grunge' = soft blotches), pre-set to multiply blend at low opacity —
     *  the one-click version of "lay a texture over the art". Covers the active
     *  artboard, else the page, else the artwork bbox. Returns the new element id. */
    addTextureOverlay(kind?: 'noise' | 'grunge', opts?: { opacity?: number; color?: string; scale?: number }) { return addTextureOverlay(kind ?? 'noise', opts ?? {}); },

    // ── Pattern swatch library (document-level reusable patterns) ──
    /** Capture the selected artwork into a reusable pattern swatch (no preview rect). */
    addPatternSwatchFromSelection(name?: string, ids?: string[]) { return addPatternSwatchFromSelection(ids ?? store.selection, name); },
    /** Save the (first) selected shape's pattern fill to the library. */
    savePatternSwatchFromElement(name?: string, ids?: string[]) { return savePatternSwatchFromElement(ids ?? store.selection, name); },
    /** Apply a library pattern swatch to the current (or given) selection. */
    applyPatternSwatch(swatchId: string, ids?: string[]) { applyPatternSwatch(swatchId, ids ?? store.selection); },
    /** Redefine a library swatch from the selected shape's pattern fill. */
    updatePatternSwatch(swatchId: string, fromId?: string) { updatePatternSwatch(swatchId, fromId); },
    /** Rename a library pattern swatch. */
    renamePatternSwatch(swatchId: string, name: string) { renamePatternSwatch(swatchId, name); },
    /** Delete a library pattern swatch. */
    deletePatternSwatch(swatchId: string) { deletePatternSwatch(swatchId); },
    /** List the document's pattern swatches. */
    listPatternSwatches() { return store.patterns.map(p => ({ id: p.id, name: p.name, type: p.fill.type })); },

    /** Image Trace: vectorize selected image(s) into editable path elements (threshold trace). */
    traceImage(options?: { threshold?: number; simplify?: number }, ids?: string[]): string[] {
        return traceImage(ids ?? store.selection, options);
    },

    /** Symbols: turn the selection into a reusable symbol (+ one instance). Returns symbol id. */
    createSymbol(name?: string, ids?: string[], kind?: 'graphic' | 'movieclip') { return createSymbol(ids ?? store.selection, name, kind); },
    /** Place a new instance of a symbol on the canvas. */
    placeInstance(symbolId: string, x?: number, y?: number) { return placeInstance(symbolId, x, y); },
    /** Toggle the Symbol Sprayer for a symbol (defaults to first). Pass nothing to turn off. */
    toggleSymbolSprayer(symbolId?: string) { toggleSymbolSprayer(symbolId); },
    /** Batch-spray instances of a symbol at world points (size jitter by default). */
    spraySymbols(symbolId: string, points: { x: number; y: number }[], opts?: { scaleJitter?: number; rotateJitter?: number }) { return spraySymbolInstances(symbolId, points, opts); },

    // ── Asset library (cross-document, IndexedDB) ──
    /** Save the selection to the asset library — reusable in EVERY document, unlike a
     *  symbol (which is document-scoped). Resolves to the stored metadata, or null. */
    saveToAssetLibrary(name?: string, ids?: string[]) { return saveSelectionToAssetLibrary(ids ?? store.selection, name); },
    /** List saved library assets (metadata only), newest first. */
    listAssets() { return listAssets(); },
    /** Insert a library asset into the current document as plain editable elements
     *  (fresh ids, centred in the viewport). Leaves the inserted elements selected with
     *  the Select tool armed, so they can be dragged straight away. Resolves true when
     *  it landed. */
    async insertAsset(assetId: string) {
        const els = await getAssetElements(assetId);
        if (!els || els.length === 0) return false;
        pasteYappyElements({ elements: els });
        return true;
    },
    /** Rename a library asset. */
    renameAsset(assetId: string, name: string) { return renameAsset(assetId, name); },
    /** Delete a library asset (does not touch anything already inserted). */
    deleteAsset(assetId: string) { return deleteAsset(assetId); },
    /** Redefine a symbol from a set of elements — updates every instance live. */
    redefineSymbol(symbolId: string, fromIds: string[]) { redefineSymbol(symbolId, fromIds); },
    /** Detach (break link): replace selected instances with editable copies. */
    detachInstance(ids?: string[]) { detachInstance(ids ?? store.selection); },
    /** Edit-in-place: open a symbol's master for editing from an instance (defaults to the single selected instance). */
    enterSymbolEdit(instanceId?: string) { const id = instanceId ?? (store.selection.length === 1 ? store.selection[0] : undefined); if (id) enterSymbolEdit(id); },
    /** Finish an edit-in-place session: save (redefine + update instances) or cancel. */
    exitSymbolEdit(save = true) { exitSymbolEdit(save); },
    /** Rename a symbol definition. */
    renameSymbol(symbolId: string, name: string) { renameSymbol(symbolId, name); },
    /** Delete a symbol definition; by default its instances are detached into editable copies first. */
    deleteSymbol(symbolId: string, detachInstances = true) { deleteSymbol(symbolId, detachInstances); },
    /**
     * Let a symbol that contains an instance of itself actually draw that nesting (Droste /
     * spiral) instead of the grey cyclic placeholder. Omit `recursive` to toggle.
     *
     * Each level re-applies the transform the nested instance carries, so a translate gives a
     * receding chain and translate+rotate+scale traces a logarithmic spiral. Drawing stops at
     * whichever comes first: `depth` levels (default 64), a level smaller than a pixel on
     * screen, or the renderer's per-element draw budget — the last of which is what keeps a
     * symbol containing *two* of itself (a fractal tree, O(2^depth)) from hanging the frame.
     */
    setSymbolRecursive(symbolId: string, recursive?: boolean, depth?: number) { setSymbolRecursive(symbolId, recursive, depth); },
    /** Whether a symbol's definition contains an instance of itself, directly or through another symbol. */
    symbolSelfReferences(symbolId: string) { return symbolSelfReferences(symbolId); },
    /** List the document's symbol definitions, each with a live instance count. */
    listSymbols() { return store.symbols.map(s => ({ id: s.id, name: s.name, width: s.width, height: s.height, instances: store.elements.filter(e => e.type === 'symbolInstance' && e.symbolId === s.id).length, recursive: !!s.recursive, recursionDepth: s.recursionDepth })); },
    /** Show/hide the Symbols panel. */
    toggleSymbolsPanel(visible?: boolean) { toggleSymbolsPanel(visible); },
    /** Show/hide the undo-History panel. */
    toggleHistoryPanel(visible?: boolean) { toggleHistoryPanel(visible); },
    /** Show/hide the Graphic Styles panel. */
    toggleGraphicStylesPanel(visible?: boolean) { toggleGraphicStylesPanel(visible); },
    /** Save the (first) selected object's appearance as a named graphic style; returns its id. */
    createGraphicStyle(name?: string, ids?: string[]) { return createGraphicStyle(ids, name); },
    /** Apply a saved graphic style to the selection (or given ids). */
    applyGraphicStyle(styleId: string, ids?: string[]) { applyGraphicStyle(styleId, ids); },
    /** Redefine a graphic style from the (first) selected object. */
    updateGraphicStyle(styleId: string, fromId?: string) { updateGraphicStyle(styleId, fromId); },
    /** Rename a graphic style. */
    renameGraphicStyle(styleId: string, name: string) { renameGraphicStyle(styleId, name); },
    /** Delete a graphic style. */
    deleteGraphicStyle(styleId: string) { deleteGraphicStyle(styleId); },
    /** List saved graphic styles. */
    listGraphicStyles() { return store.graphicStyles.map(g => ({ id: g.id, name: g.name })); },

    /** Show/hide the Swatches panel. */
    toggleSwatchesPanel(visible?: boolean) { toggleSwatchesPanel(visible); },
    /** Create a global colour swatch (from a colour, or the selection's fill). Returns its id. */
    createSwatch(color?: string, name?: string, group?: string) { return createSwatch(color, name, group); },
    /** Assign swatches to a named group (null to ungroup). */
    setSwatchGroup(swatchIds: string[], group: string | null) { setSwatchGroup(swatchIds, group); },
    /** Rename a swatch group (a saved colour combination). */
    renameSwatchGroup(from: string, to: string) { renameSwatchGroup(from, to); },
    /** Delete a swatch group and its swatches, or ungroup them with `keepSwatches`. */
    deleteSwatchGroup(group: string, keepSwatches?: boolean) { deleteSwatchGroup(group, keepSwatches); },
    /** Swatches keyed by group name (ungrouped under ''). */
    listSwatchGroups() { return listSwatchGroups(); },
    /** Add the selection's distinct colours as swatches in a named group. */
    createSwatchGroupFromSelection(group: string, ids?: string[]) { return createSwatchGroupFromSelection(group, ids); },
    /** Apply a swatch to the selection's fill or stroke, linking them to it. */
    applySwatch(swatchId: string, target: 'fill' | 'stroke' = 'fill', ids?: string[]) { applySwatch(swatchId, target, ids); },
    /** Recolour a swatch — every linked object updates with it. */
    updateSwatchColor(swatchId: string, color: string) { updateSwatchColor(swatchId, color); },
    /**
     * Give a swatch exact print inks — `[c, m, y, k]`, each 0–100 — or clear them with `null`.
     * A CMYK PDF exports those inks exactly; the swatch's screen colour (and every linked object)
     * is re-derived from them through the press profile. Resolves once the preview is applied.
     *
     *   const id = Yappy.createSwatch('#1c5aa6', 'Brand blue');
     *   await Yappy.setSwatchCmyk(id, [100, 60, 0, 10]);
     */
    setSwatchCmyk(swatchId: string, cmyk: [number, number, number, number] | null, profile?: 'fogra39' | 'gracol') { return setSwatchCmyk(swatchId, cmyk, profile); },
    /**
     * Make a swatch a named spot ink (`'PANTONE 186 C'`) — a separate plate in a CMYK PDF — or a
     * process colour again with `null`. A swatch without exact inks gets a CMYK alternate from
     * its screen colour first (what a four-colour device prints instead).
     */
    setSwatchSpot(swatchId: string, name: string | null, profile?: 'fogra39' | 'gracol') { return setSwatchSpot(swatchId, name, profile); },
    /** Rename a swatch. */
    renameSwatch(swatchId: string, name: string) { renameSwatch(swatchId, name); },
    /** Delete a swatch (links on objects are dropped). */
    deleteSwatch(swatchId: string) { deleteSwatch(swatchId); },
    /** List global swatches. */
    listSwatches() { return store.swatches.map(s => ({ id: s.id, name: s.name, color: s.color, darkColor: s.darkColor, group: s.group, cmyk: s.cmyk ? [...s.cmyk] : undefined, spot: s.spot ? { ...s.spot } : undefined })); },
    /** Set the print bleed margin (px) around artboards; >0 shows crop marks. */
    setBleed(px: number) { setBleed(px); },
    getBleed() { return store.globalSettings.bleed ?? 0; },
    /** Jump to a history timeline index (see the History panel). */
    jumpToHistory(index: number) { jumpToHistory(index); },

    /** Artboards: add a named export region (preset name, 'selection', or default). Returns id. */
    addArtboard(preset?: string, x?: number, y?: number) { return addArtboard(preset, x, y); },
    deleteArtboard(id: string) { deleteArtboard(id); },
    renameArtboard(id: string, name: string) { renameArtboard(id, name); },
    updateArtboard(id: string, patch: any) { updateArtboard(id, patch); },
    /**
     * Arrange shapes as a layered graph of their connectors (Arrange → Auto Layout).
     * `ids` default to the current selection (two or more shapes) or the whole active layer.
     * Shapes that enclose others (frames, pools) are kept as containers and resized around
     * their children. Connectors re-route themselves; hand-routed bends are reset.
     * Returns `{ moved, containers, direction }`, or null when fewer than two shapes apply.
     */
    autoLayout(ids?: string[], options: { direction?: 'TB' | 'LR' | 'BT' | 'RL'; nodeGap?: number; layerGap?: number; componentGap?: number; animate?: boolean; containerPadding?: number } = {}) {
        return autoLayoutSelection({ ids, ...options });
    },

    /** Rearrange All Artboards into a grid (auto columns ≈ √n when omitted). */
    rearrangeArtboards(columns = 0, gap = 40) { rearrangeArtboards(columns, gap); },
    /** Copy a frame and the artwork on it, `count` copies side by side (variations). Each copy
     *  gets fresh element and group ids. Returns the first new artboard's id. */
    duplicateArtboard(id?: string, gap = 40, count = 1) { return duplicateArtboard(id, gap, count); },
    /** Custom-size artboards, `count` of them in a row with `gap` between. Without x/y they go to
     *  the right of existing frames. Returns the new ids. */
    createArtboards(opts: { width: number; height: number; count?: number; gap?: number; name?: string; x?: number; y?: number; background?: string }) { return createArtboards(opts); },
    /** Open the New Artboard dialog; `sourceId` opens it on "copies of" that artboard. */
    openArtboardDialog(opts?: { x?: number; y?: number; sourceId?: string }) { openArtboardDialog(opts); },
    /** Artboard tool (Shift+O): drag to draw a frame, click for the dialog. */
    toggleArtboardTool(active?: boolean) { toggleArtboardTool(active); },
    /** Resize an artboard to fit the artwork on it, plus padding. (The API keeps its 20px
     *  default for existing callers; the command-palette action is tight, like Illustrator.) */
    fitArtboardToArtwork(id?: string, pad = 20) { return fitArtboardToArtwork(id, pad); },
    /**
     * Resize Artboard to Selection (Ctrl+Shift+R, Inkscape's "resize page to selection"): the
     * artboard lands exactly on the selection's visual bounds — rotation and stroke included —
     * plus `pad` a side. `id` picks the artboard; default is the one under the selection, else
     * the active one. Nothing selected → fits the artboard's own artwork; no artboard → creates
     * one. Returns whether anything changed.
     */
    fitArtboardToSelection(id?: string, pad = 0) { return fitArtboardToSelection(id, pad); },
    /** Toggle Outline (wireframe) view — path outlines only, no fills. */
    toggleOutlineView(on?: boolean) { toggleOutlineView(on); },
    /**
     * Print preview (soft proof): show the canvas as it will print through a press profile —
     * every pixel goes sRGB → CMYK → sRGB. Editing works as usual underneath. Resolves to whether
     * the preview is on (it needs WebGL2). View only: nothing in the document changes.
     *
     *   await Yappy.setPrintPreview(true, 'gracol');
     */
    setPrintPreview(on: boolean, profile?: 'fogra39' | 'gracol') { return setPrintPreview(on, profile); },
    /** Whether the print preview is on. */
    isPrintPreview() { return printPreviewActive(); },
    isOutlineView() { return store.outlineView; },
    /** Toggle Trim View — temporarily hide everything outside the artboards. */
    toggleTrimView(on?: boolean) { toggleTrimView(on); },
    isTrimView() { return store.trimView; },
    /** Swap fill ⇄ stroke colours on the selection (Illustrator Shift+X). With nothing
     *  selected it swaps the armed defaults — what the next shape will be drawn with. */
    swapFillStroke(ids?: string[]) { swapFillStroke(ids); },
    /**
     * Paint one channel of the selection, and arm it as the default for the next shape.
     * `'transparent'` REMOVES the fill or stroke.
     * @example Yappy.setPaintColor('stroke', 'transparent');   // no outline
     */
    setPaintColor(channel: PaintChannel, color: string, ids?: string[]) { setPaintColor(channel, color, ids); },
    /** The colour the Fill & Stroke control shows for a channel: the selection's, else the default. */
    getPaintColor(channel: PaintChannel) { return currentPaintColor(channel); },
    /** Black stroke, no fill (Illustrator's D). */
    resetPaint(ids?: string[]) { resetPaintToDefaults(ids); },
    /** Which channel the Fill & Stroke control (and the palette's eyedropper) is aimed at. */
    setActivePaint(channel: PaintChannel) { setActivePaint(channel); },
    activePaint() { return store.activePaint; },
    /**
     * Clean Up (whole drawing): delete stray points (no size, or a path/polyline with fewer than
     * two points), empty text, and plain shapes with no fill, stroke, image fill or text. Images,
     * charts, symbol instances and other self-drawing objects are kept. Locked objects are kept.
     * One undo step. Returns the number removed.
     */
    cleanUp() { return cleanUpElements(); },
    /** Delete swatches not used by any element. */
    deleteUnusedSwatches() { return deleteUnusedSwatches(); },
    /** Paste the selection onto every other artboard at the same relative position. */
    pasteOnAllArtboards() { return pasteOnAllArtboards(); },
    listArtboards() { return store.artboards.map(a => ({ ...a })); },
    /** Export an artboard region to PNG (downloads + returns the data URL). */
    exportArtboard(id: string, scale = 1) { return exportArtboard(id, scale, true); },

    /** Make a clipping mask: the top selected object clips the others to its outline. */
    makeClippingMask() { makeClippingMask(); },
    /** Make an opacity mask: the top object's luminance becomes the others' alpha (soft fade). */
    makeOpacityMask() { makeOpacityMask(); },
    /** Release the clipping/opacity mask on the current selection. */
    releaseClippingMask() { releaseClippingMask(); },

    setView(scale: number, panX: number, panY: number, rotation?: number) {
        setViewState({ scale, panX, panY, ...(rotation !== undefined ? { rotation } : {}) });
    },

    /** Rotate the canvas view by `deltaRadians` about the viewport centre. */
    rotateView(deltaRadians: number) {
        rotateView(deltaRadians);
    },

    /** Snap the canvas view back to upright (rotation 0). */
    resetRotation() {
        resetRotation();
    },

    /**
     * Patch the grid settings. Besides `enabled`, `snapToGrid`, `objectSnapping`, `gridSize`
     * (world px), `gridColor`, `gridOpacity` and `style`. (`objectSnapping` is Smart Snapping: it
     * covers dragging objects, and also the Pen's anchors and the Node tool's dragged anchor, which
     * snap to other shapes' nodes, crossings, midpoints, centres, perpendicular/tangent points and
     * outlines. It also switches ruler-guide snapping, which pulls moves, new shapes' corners,
     * line ends, Pen, 3-point and Node-tool points, and resize handles.)
     * - `angle` — rotate the whole grid, in degrees; snapping follows it.
     * - `originX` / `originY` — the world point the lattice and axes pass through.
     * - `majorEvery` — draw every Nth line stronger (0/1 = off).
     * - `unit` — `'px' | 'mm' | 'cm' | 'in'`, the unit the Properties panel shows (gridSize stays px).
     * - `onTop` — draw the grid above the artwork instead of behind it.
     * - `showAxes` / `axisColor` — the two axis lines through the origin (shown even with the grid off).
     */
    updateGridSettings(settings: any) {
        setStore("gridSettings", (s) => ({ ...s, ...settings }));
    },

    /**
     * Alt+Q: all snapping (Snap to Grid and Smart Snapping) off, or back on with exactly the ones
     * that were on. Returns whether snapping is on afterwards.
     */
    toggleSnapping(): boolean { return toggleAllSnapping(); },
    /** Set the grid spacing in a unit: `setGridSpacing(5, 'mm')`. Also sets the panel's unit. */
    setGridSpacing(value: number, unit: 'px' | 'mm' | 'cm' | 'in' = 'px') {
        const px = gridUnitToPx(value, unit);
        if (!(px > 0) || !Number.isFinite(px)) return;
        setStore("gridSettings", (s) => ({ ...s, gridSize: px, unit }));
    },
    /** Rotate the grid (degrees). Snapping follows the rotation. */
    setGridRotation(degrees: number) {
        if (Number.isFinite(degrees)) setStore("gridSettings", (s) => ({ ...s, angle: degrees }));
    },
    /** Move the grid origin (world px). Omit both to put it on the selection's centre. */
    setGridOrigin(x?: number, y?: number) {
        if (x === undefined && y === undefined) return setGridOriginToSelection();
        setGridOrigin(x ?? store.gridSettings.originX ?? 0, y ?? store.gridSettings.originY ?? 0);
        return true;
    },
    /** Snap a world point to the current grid, exactly as a drag would (rotation and origin included). */
    snapPointToGrid(x: number, y: number) { return gridSnap(x, y, store.gridSettings); },

    /**
     * Grid style. `'lines'` / `'dots'` are the square grid; `'diagonal'` (45° cross-hatch) and
     * `'isometric'` (30° plus verticals) are angled lattices, and grid SNAPPING follows them —
     * a drag lands on the drawn intersections rather than on square coordinates.
     */
    setGridStyle(style: 'lines' | 'dots' | 'diagonal' | 'isometric') { setGridStyle(style); },
    /** The available grid styles, with labels. */
    get gridStyles() { return GRID_STYLES; },

    updateDefaultStyles(styles: any) {
        setStore("defaultElementStyles", (s) => ({ ...s, ...styles }));
    },

    async zoomToFit() {
        zoomToFit();
    },

    /**
     * Connect two elements with a line/arrow
     */
    connect(sourceId: string, targetId: string, options?: ElementOptions & { type?: 'line' | 'arrow' | 'organicBranch' }) {
        const source = this.getElement(sourceId);
        const target = this.getElement(targetId);

        if (!source || !target) {
            console.error("Source or Target element not found");
            return null;
        }

        const sx = source.x + source.width / 2;
        const sy = source.y + source.height / 2;
        const tx = target.x + target.width / 2;
        const ty = target.y + target.height / 2;

        const type = options?.type ?? 'arrow';
        const curveType = options?.curveType ?? 'bezier';

        // Simple Edge Intersection Logic
        const intersect = (x1: number, y1: number, x2: number, y2: number, rect: DrawingElement) => {
            const cx = rect.x + rect.width / 2;
            const cy = rect.y + rect.height / 2;
            const w = rect.width / 2;
            const h = rect.height / 2;
            const dx = x2 - x1;
            const dy = y2 - y1;
            if (dx === 0 && dy === 0) return { x: x1, y: y1 };

            const angle = Math.atan2(dy, dx);

            // Diamond
            if (rect.type === 'diamond') {
                const absTan = Math.abs(Math.tan(angle));
                const absDx = 1 / ((1 / w) + (absTan / h));
                const dX = (dx > 0 ? 1 : -1) * absDx;
                const dY = dX * Math.tan(angle);
                return { x: cx + dX, y: cy + dY };
            }
            // Circle/Shape with radius roughly
            if (['circle', 'star', 'octagon', 'hexagon'].includes(rect.type)) {
                // Ellipse approximation
                const cos = Math.cos(angle);
                const sin = Math.sin(angle);
                return { x: cx + w * cos, y: cy + h * sin };
            }

            // Box default
            const rx = dx > 0 ? cx + w : cx - w;
            const ry = cy + Math.tan(angle) * (rx - cx);
            const by = dy > 0 ? cy + h : cy - h;
            const bx = cx + (by - cy) / Math.tan(angle);
            const onV = (ry >= cy - h - 1 && ry <= cy + h + 1);
            if (onV) return { x: rx, y: ry };
            return { x: bx, y: by };
        };

        // Optional explicit anchor fractions (0-1 across the shape bbox). Callers that
        // route several edges into one shape (e.g. many subclasses → one base class) pass
        // these to spread the endpoints along the border instead of all clipping to the
        // center line — which is what makes UML arrowheads pile up on top of each other.
        const { startAnchor, endAnchor, ...restOptions } =
            (options ?? {}) as ElementOptions & {
                type?: 'line' | 'arrow' | 'organicBranch';
                startAnchor?: { fx: number; fy: number };
                endAnchor?: { fx: number; fy: number };
            };

        const endP = endAnchor
            ? { x: target.x + endAnchor.fx * target.width, y: target.y + endAnchor.fy * target.height }
            : intersect(tx, ty, sx, sy, target);
        // Aim the start clip at the resolved head (not the raw center) so a distributed
        // endpoint still yields a straight, well-pointed line.
        const startP = startAnchor
            ? { x: source.x + startAnchor.fx * source.width, y: source.y + startAnchor.fy * source.height }
            : intersect(sx, sy, endP.x, endP.y, source);

        // Compute anchor fractions for stable bindings (endpoint position relative to shape bbox)
        const startFx = source.width ? (startP.x - source.x) / source.width : 0.5;
        const startFy = source.height ? (startP.y - source.y) / source.height : 0.5;
        const endFx = target.width ? (endP.x - target.x) / target.width : 0.5;
        const endFy = target.height ? (endP.y - target.y) / target.height : 0.5;

        const id = this.createElement(type as ElementType, startP.x, startP.y, endP.x - startP.x, endP.y - startP.y, {
            // Rounded bends by default on elbows (8px), like the tool.
            ...(curveType === 'elbow' && restOptions.elbowRadius === undefined ? { elbowRadius: 8 } : {}),
            ...restOptions,
            curveType,
            startBinding: { elementId: sourceId, focus: 0, gap: 5, anchorFractionX: startFx, anchorFractionY: startFy },
            endBinding: { elementId: targetId, focus: 0, gap: 5, anchorFractionX: endFx, anchorFractionY: endFy },
            // Ensure points are reset when connecting to follow new path
            points: [0, 0, endP.x - startP.x, endP.y - startP.y]
        });

        // Update boundElements
        const updateBindings = (el: DrawingElement, lineId: string) => {
            const existing = el.boundElements || [];
            if (!existing.find(b => b.id === lineId)) {
                this.updateElement(el.id, { boundElements: [...existing, { id: lineId, type: type as 'arrow' }] });
            }
        };

        updateBindings(source, id);
        updateBindings(target, id);

        return id;
    },

    // History
    undo() { undo(); },
    redo() { redo(); },

    // Grouping
    groupSelection() { groupSelected(); },
    ungroupSelection() { ungroupSelected(); },

    // Transformation
    duplicate(id: string) { duplicateElement(id); },
    /**
     * Duplicate the selection, as Ctrl+D does (one undo step; groups and connectors are copied as
     * copies). Smart: when the selection is the last duplicate's copies, moved away from their
     * originals, the new copy goes the same distance further on; otherwise 20 screen px down and
     * right. Returns the new ids.
     */
    duplicateSelection(): string[] { return smartDuplicate(); },
    toggleTheme() { toggleTheme(); },

    /**
     * Set the theme explicitly. Choices: 'light', 'dark', 'focus', 'system'.
     * 'system' follows the OS prefers-color-scheme and live-updates when it
     * changes. Stored colors are not mutated; dark/focus inversion is purely
     * a render-time CSS filter on the canvas.
     */
    setTheme(theme: Theme) { setTheme(theme); },

    /** The user's current theme choice (may be 'system'). */
    getTheme(): Theme { return store.theme; },

    /** The currently displayed theme ('system' resolved to 'light' or 'dark'). */
    getResolvedTheme(): 'light' | 'dark' | 'focus' { return store.resolvedTheme; },


    // Layers
    /** Every layer, bottom of the stack first (`order` 0 is the bottom). Groups have `isGroup`; children point at them via `parentId`. */
    getLayers(): Layer[] { return store.layers.map(l => ({ ...l })); },
    /** Adds a layer directly above the active one, in the same group (inside it, if the active layer is a group). */
    addLayer(name?: string, parentId?: string) { return addLayer(name, parentId); },
    /**
     * Blend mode for a whole layer (e.g. a texture layer on 'multiply'). Applies to every object
     * on the layer that doesn't set its own blend mode; 'normal' clears it. One undo step.
     */
    setLayerBlendMode(layerId: string, mode: BlendMode) { setLayerBlendMode(layerId, mode); },
    /** Asks the user when the layer isn't empty, unless `contents` says what to do with what's inside. */
    deleteLayer(id: string, contents?: 'delete' | 'keep') { return deleteLayer(id, contents); },
    setActiveLayer(id: string) { setActiveLayer(id); },
    mergeLayerDown(id: string) { mergeLayerDown(id); },
    flattenLayers() { flattenLayers(); },
    isolateLayer(id: string) { isolateLayer(id); },
    showAllLayers() { showAllLayers(); },
    updateLayer(id: string, updates: Partial<Layer>) { updateLayer(id, updates); },
    /** Copies a layer, or a group with everything inside it. Returns the copy's id. */
    duplicateLayer(id: string) { return duplicateLayer(id); },
    reorderLayers(fromIndex: number, toIndex: number) { reorderLayers(fromIndex, toIndex); },
    moveElementsToLayer(elementIds: string[], targetLayerId: string) { moveElementsToLayer(elementIds, targetLayerId); },
    createLayerGroup(name?: string) { return createLayerGroup(name); },
    toggleLayerGroupExpansion(groupId: string) { toggleLayerGroupExpansion(groupId); },
    isLayerVisible(layerId: string) { return isLayerVisible(layerId); },
    isLayerLocked(layerId: string) { return isLayerLocked(layerId); },

    // Grid & Snapping
    toggleGrid() { toggleGrid(); },
    toggleSnapToGrid() { toggleSnapToGrid(); },

    // Time-lapse (Procreate-style process recording) — see docs/timelapse-spec.md
    /** Begin capturing a time-lapse: one frame is stored per committed edit. */
    startTimelapse() { setRequestTimelapse({ action: 'start' }); },
    /** Stop the active time-lapse recording. */
    stopTimelapse() { setRequestTimelapse({ action: 'stop' }); },
    /** Toggle time-lapse recording on/off (same as Ctrl+Shift+T). */
    toggleTimelapse() { toggleTimelapseAction(); },
    /** True while a time-lapse is being captured. */
    isTimelapseRecording() { return store.timelapseRecording; },
    /** Number of frames captured in the current/last recording. */
    timelapseFrameCount() { return store.timelapseFrameCount; },
    /** Open/close the in-app time-lapse replay player. */
    openTimelapsePlayer() { setTimelapsePlayerOpen(true); },
    closeTimelapsePlayer() { setTimelapsePlayerOpen(false); },
    /** Render the active recording to a video file (auto-downloads). Resolves false if nothing to export. */
    exportTimelapse(format: VideoFormat = 'webm') { return exportTimelapseAction(format); },

    // Pen & Input
    /** Smart shapes: dwell at the end of a pen stroke to snap it to a clean shape. */
    setSmartShape(enabled: boolean) { updateGlobalSettings({ smartShape: enabled }); },
    isSmartShapeEnabled() { return store.globalSettings.smartShape !== false; },
    /**
     * Tool the app opens with: 'selection' (default) | 'inkbrush' | 'fineliner'.
     * Also switches to it immediately, so the toolbar matches.
     */
    setDefaultTool(tool: 'inkbrush' | 'fineliner' | 'selection') { setDefaultToolAction(tool); },
    getDefaultTool() { return store.globalSettings.defaultTool ?? DEFAULT_TOOL_FALLBACK; },

    /** Keep the drawing tool selected after each shape instead of reverting to Select (default true). */
    setKeepToolActive(on: boolean) { updateGlobalSettings({ keepToolActive: on }); },
    /** Line jumps: draw a small arc where a connector crosses another (default on). */
    setConnectorJumps(on: boolean) { updateGlobalSettings({ connectorJumps: on }); bumpDirtyRevision(); },
    getKeepToolActive() { return store.globalSettings.keepToolActive !== false; },
    /** Canvas cursor while a drawing tool is active: 'crosshair' (default) | 'circle' | 'arrow'. */
    setPointerStyle(style: 'crosshair' | 'circle' | 'arrow') { updateGlobalSettings({ pointerStyle: style }); },
    getPointerStyle() { return store.globalSettings.pointerStyle ?? 'crosshair'; },
    /** Pressure-driven width on the brush pen (Apple Pencil force / pointer pressure). */
    setPenPressure(enabled: boolean) { updateGlobalSettings({ penPressure: enabled }); },
    isPenPressureEnabled() { return store.globalSettings.penPressure !== false; },
    /** Only Pencil draws: with a drawing tool, a finger moves the canvas; a stylus or mouse draws (default false). */
    setPencilOnly(enabled: boolean) { updateGlobalSettings({ pencilOnly: enabled }); },
    isPencilOnly() { return !!store.globalSettings.pencilOnly; },
    /** Pulled-string "lazy brush" stabilization strength for freehand inking (0..1; 0 = off). */
    setPenStabilization(strength: number) { updateGlobalSettings({ penStabilization: Math.min(1, Math.max(0, strength)) }); },
    getPenStabilization() { return store.globalSettings.penStabilization ?? 0; },

    /**
     * Max number of undo states retained. Default 50, **clamped to 10–500** — the same range
     * the Settings dialog offers, so the two cannot drift (they had: the input advertised a
     * floor of 10 while accepting 1). Each step stores only the records it changed, so the
     * ceiling is about memory rather than correctness. Takes effect immediately — the undo stack
     * is trimmed on the next push, not at the next reload. Persisted across sessions.
     */
    setHistoryDepth(depth: number) { updateGlobalSettings({ historyDepth: depth }); return store.globalSettings.historyDepth; },
    getHistoryDepth() { return store.globalSettings.historyDepth ?? 50; },

    /**
     * Choose the undo engine. `'diff'` (the default) stores only the records each step changed;
     * `'snapshot'` is the previous engine, which copies the whole document per step. Kept for one
     * release as a fallback in case the new engine misbehaves for someone: if undo ever restores
     * the wrong thing, `Yappy.setHistoryEngine('snapshot')` switches back. The two behave the
     * same. Clears the undo history. Remembered across reloads. Returns the engine now in use.
     */
    setHistoryEngine(engine: 'diff' | 'snapshot') { setHistoryEngine(engine); return historyEngine(); },
    /** The undo engine in use: `'diff'` or `'snapshot'`. */
    getHistoryEngine() { return historyEngine(); },

    /** The unit sizes are shown and typed in (fields, HUD, Measure, dimensions, rulers):
     *  'px' | 'mm' | 'cm' | 'm' | 'in' | 'ft'. Anything else is ignored. */
    setMeasurementUnit(unit: MeasurementUnit) { setMeasurementUnit(unit); },
    getMeasurementUnit(): MeasurementUnit { return store.globalSettings.measurementUnit ?? 'px'; },
    /**
     * The drawing scale: how many times larger the real thing is. `50` is 1:50, `1` is actual
     * size, `0.5` is 2:1. Sizes, dimensions and rulers then show real lengths; nothing on the
     * page changes. Saved with the document. Needs a real unit, so in pixels it switches to mm.
     */
    setDrawingScale(scale: number) { setDrawingScale(scale); },
    getDrawingScale(): number { return normalizeDrawingScale(store.globalSettings.drawingScale); },
    /**
     * Give one page of a design document or presentation its own scale: `setPageScale(1, 10)` puts
     * the second page at 1:10. `null` makes it follow `setDrawingScale` again. Sizes, rulers,
     * dimensions and DXF exports use the scale of the page they are on. One undo step.
     */
    setPageScale(pageIndex: number, scale: number | null) { setPageScale(pageIndex, scale); },
    /** The scale a page is drawn at: its own, or the drawing's when it has none (or is not there). */
    getPageScale(pageIndex: number = store.activeSlideIndex): number { return normalizeDrawingScale(store.slides[pageIndex]?.drawingScale ?? store.globalSettings.drawingScale); },
    /**
     * Arrow-key nudge distances, in world px (Settings → Input): `normal` for an arrow
     * (default 1), `large` for Shift+arrow (10), `fine` for Ctrl/Cmd+arrow (0.1). Pass only the
     * ones to change; values are kept between 0.001 and 1000. Remembered in this browser.
     */
    setNudgeDistances(d: { normal?: number; large?: number; fine?: number }) {
        const u: Record<string, number> = {};
        for (const k of ['normal', 'large', 'fine'] as const) if (d?.[k] !== undefined) u[NUDGE_KEYS[k]] = d[k]!;
        updateGlobalSettings(u as any);
    },
    /** The current nudge distances in world px: `{ normal, large, fine }`. */
    getNudgeDistances() {
        return { normal: nudgeStep(store.globalSettings, 'normal'), large: nudgeStep(store.globalSettings, 'large'), fine: nudgeStep(store.globalSettings, 'fine') };
    },

    /**
     * The live W×H / X,Y badge under the selection (the "dimensions" HUD). **Default off** —
     * it sits on top of the artwork and the quick-connect handle. Also toggled from the
     * Proportions button in the top bar. Not to be confused with `addDimension`, which places
     * a permanent measurement annotation, or `setExportIncludeDimensions` below.
     */
    setShowDimensions(on: boolean) { updateGlobalSettings({ showDimensions: on }); },
    getShowDimensions() { return store.globalSettings.showDimensions === true; },
    toggleShowDimensions() { updateGlobalSettings({ showDimensions: !store.globalSettings.showDimensions }); return store.globalSettings.showDimensions === true; },

    /**
     * **Teaching mode** — the app stripped back to the common drawing tools for
     * instructor-led sessions. Pins the toolbar to its minimal set (minus the vector Pen)
     * and takes the professional surface off the screen: Vector Tools, Shape Builder, the
     * Pathfinder strip and the dimension badge.
     *
     * The tools are genuinely switched off, not merely hidden — `setSelectedTool` refuses
     * anything outside `TEACHING_MODE_TOOLS`, so the keyboard shortcuts, the command palette
     * and this API all hit the same guard. Switching the mode off restores the dimension and
     * Pathfinder preferences exactly as they were, so it is safe to flip mid-session.
     *
     * An app-level preference: persisted to localStorage and never read from a document.
     */
    setTeachingMode(on: boolean) { return toggleTeachingMode(on); },
    getTeachingMode() { return store.globalSettings.teachingMode === true; },
    toggleTeachingMode() { return toggleTeachingMode(); },

    /**
     * **Dev mode** — reveals work-in-progress surfaces that are hidden from everyday users.
     * Today that is the whole Game group (New Game, My Games, Build, Node Graph, Blueprint,
     * Play, Code, and the "Edit Behaviors (Game)…" context-menu entry); future half-built
     * features hang off the same switch.
     *
     * Only the *entry points* are hidden. The Game APIs below (`toggleGameBuilder`,
     * `setGameScript`, …) keep working with Dev Mode off, so a script or an existing game
     * document is never broken by the setting.
     *
     * An app-level preference: persisted to localStorage and never read from a document —
     * opening someone else's file cannot unlock unfinished UI on your machine. Default off.
     *
     * @example
     * yappy.setDevMode(true);   // Game group appears in the menu
     * yappy.getDevMode();       // → true
     */
    setDevMode(on: boolean) { updateGlobalSettings({ devMode: on }); return on; },
    getDevMode() { return store.globalSettings.devMode === true; },
    toggleDevMode() { const next = store.globalSettings.devMode !== true; updateGlobalSettings({ devMode: next }); return next; },

    /** Opt-in: bake dimension annotations into PNG/JPG/SVG/PDF exports (default off). */
    setExportIncludeDimensions(on: boolean) { updateGlobalSettings({ exportIncludeDimensions: on }); try { localStorage.setItem('exportIncludeDimensions', on ? '1' : '0'); } catch { /* ignore */ } },
    getExportIncludeDimensions() { return store.globalSettings.exportIncludeDimensions === true; },
    /** Flip stabilization on/off, remembering the last non-zero strength (Shift+S). */
    togglePenStabilization() { togglePenStabilization(); },

    // Display States
    addDisplayState(name: string) { addDisplayState(name); },
    updateDisplayState(id: string) { updateDisplayState(id); },
    deleteDisplayState(id: string) { deleteDisplayState(id); },
    applyDisplayState(id: string, animate: boolean = true) { applyDisplayState(id, animate); },
    toggleStatePanel(visible?: boolean) { toggleStatePanel(visible); },
    applyNextState() { applyNextState(); },
    applyPreviousState() { applyPreviousState(); },

    // Hierarchy / Mindmap actions
    /** Add a child node. `opts.animate: false` lays the tree out synchronously (deterministic for tests/scripts). */
    addChildNode(parentId: string, opts?: { text?: string; select?: boolean; reflow?: boolean; animate?: boolean }) { return addChildNode(parentId, opts); },
    /** Add a sibling after `siblingId`. Same `opts` as `addChildNode`. */
    addSiblingNode(siblingId: string, opts?: { animate?: boolean }) { return addSiblingNode(siblingId, opts); },
    toggleCollapseSelection() { toggleCollapseSelection(); },
    toggleCollapse(id: string) { toggleCollapse(id); },
    setParent(childId: string, parentId: string | null) { setParent(childId, parentId); },
    reorderMindmap(rootId: string, direction: LayoutDirection) { reorderMindmap(rootId, direction); },
    applyMindmapStyling(rootId: string) { applyMindmapStyling(rootId); },
    /**
     * Grow a mind-map node so its label fits, then reflow the tree. Grow-only — the node keeps
     * its width and gains height for the extra wrapped lines, widening only if a single word
     * cannot fit. Called automatically when a label is committed in the editor; exposed so a
     * script that sets `containerText` directly can re-fit too. No-op on `autoResize` nodes.
     */
    fitMindmapNodeToText(id: string) { fitMindmapNodeToText(id); },
    /**
     * Move a node one place within its sibling row. `'earlier'` / `'later'` are positions in the
     * SEQUENCE, not screen directions — which way that reads depends on the layout (down in a
     * horizontal map, across in a vertical one, clockwise in a radial one). Returns false at the
     * ends of the row, and for a root. Reflows afterwards.
     */
    moveMindmapNode(id: string, direction: 'earlier' | 'later') { return moveMindmapNode(id, direction); },
    /** Swap two siblings' places in their row (both must share a parent). Reflows afterwards. */
    swapMindmapSiblings(aId: string, bId: string) { return swapMindmapSiblings(aId, bId); },
    /** The sibling lying in a screen direction from `id` — the one Alt+Shift+Arrow would swap with. */
    mindmapSiblingInDirection(id: string, direction: 'up' | 'down' | 'left' | 'right') {
        return mindmapSiblingInDirection(id, direction, store.elements);
    },
    /**
     * Serialise a mind map to text. `'markdown'` (nested `-` bullets) and `'text'` (bare
     * indented lines) both read back through `mindmapFromOutline`; `'opml'` is what FreeMind,
     * Xmind and Workflowy import. Styling and geometry are not represented, and a collapsed
     * branch still exports in full — collapse is a view setting.
     */
    mindmapToOutline(rootId: string, format: 'markdown' | 'text' | 'opml' = 'markdown') {
        return mindmapToOutline(rootId, store.elements, format);
    },
    /** `mindmapToOutline` plus a Save dialog. Resolves `{ text, saved }`; `saved` is false if cancelled. */
    saveMindmapOutline(rootId: string, format: 'markdown' | 'text' | 'opml' = 'markdown') {
        return saveMindmapOutline(rootId, store.elements, format);
    },
    /**
     * Focus mode: dim everything outside this branch to 12% and make it unclickable, then fit
     * the view to the branch. Pass null to show the whole map again. Not a document edit — no
     * history entry, nothing written to any element. Returns false if nothing changed.
     */
    setFocusBranch(id: string | null) { return setFocusBranch(id); },
    /** Shift+F: focus the selected branch, or leave focus if already in it. */
    toggleFocusBranch() { return toggleFocusBranch(); },
    /** The id of the branch focus mode is pinned to, or null. */
    get focusedBranch() { return store.focusBranchId; },
    /**
     * Spotlight these elements — dim everything else to 12% so the emphasis is on them. Pass
     * null or [] to clear; Escape clears too. A spotlit container brings its subtree with it.
     *
     * Dimmed elements stay clickable: a spotlight is emphasis, not a working mode (that is
     * `setFocusBranch`, which also makes the rest inert). Not a document edit — no history
     * entry, nothing written to any element, nothing saved into the file.
     */
    setSpotlight(ids: readonly string[] | null) { return setSpotlight(ids); },
    /** Spotlight the current selection, or clear an existing spotlight. */
    toggleSpotlight() { return toggleSpotlight(); },
    /** The ids currently spotlit (empty when there is no spotlight). */
    get spotlight() { return [...store.spotlightIds]; },
    /** The defaults new mind maps use (Settings → Mindmap), including the layout gaps in px. */
    getMindmapDefaults() {
        return {
            autoLayout: store.globalSettings.mindmapAutoLayout !== false,
            direction: store.globalSettings.mindmapLayoutDirection ?? 'balanced',
            spacing: store.globalSettings.mindmapSpacing ?? 100,
            leafSpacing: store.globalSettings.mindmapLeafSpacing ?? 30,
        };
    },
    /**
     * Layout gaps, in pixels. `spacing` separates whole subtrees (the vertical gap scales with
     * it at 0.4×); `leafSpacing` separates two adjacent leaf siblings and is deliberately
     * tighter. Both are clamped. Re-layout a tree afterwards to see the change.
     */
    setMindmapSpacing(opts: { spacing?: number; leafSpacing?: number }) {
        const patch: { mindmapSpacing?: number; mindmapLeafSpacing?: number } = {};
        if (opts.spacing !== undefined) patch.mindmapSpacing = Math.min(400, Math.max(20, Math.round(opts.spacing)));
        if (opts.leafSpacing !== undefined) patch.mindmapLeafSpacing = Math.min(200, Math.max(4, Math.round(opts.leafSpacing)));
        updateGlobalSettings(patch);
    },
    /** Turn the mind-map auto-reflow on or off (Settings → Mindmap → Auto Layout). */
    setMindmapAutoLayout(enabled: boolean) { updateGlobalSettings({ mindmapAutoLayout: enabled }); },
    /**
     * Seed a ready-to-edit mind map: an emphasised central node with a few branches
     * (some with sub-branches), laid out + coloured via the existing mindmap engine.
     * `direction` is any mindmap layout — 'balanced' (dual-side), 'radial',
     * 'horizontal-right', 'vertical-down', etc. Returns the central node's id.
     */
    createMindMap(opts?: { x?: number; y?: number; title?: string; direction?: LayoutDirection; branches?: { label: string; children?: string[] }[] }) {
        const vc = viewCentreWorld();
        const cx = opts?.x ?? vc.x;
        const cy = opts?.y ?? vc.y;
        const direction = opts?.direction ?? 'balanced';
        const branches = opts?.branches ?? [
            { label: 'Idea 1' },
            { label: 'Idea 2', children: ['Detail A', 'Detail B'] },
            { label: 'Idea 3' },
            { label: 'Idea 4' },
        ];

        pushToHistory();
        const rootId = this.createElement('rectangle', cx - 85, cy - 32, 170, 64, {
            containerText: opts?.title ?? 'Central Idea',
            backgroundColor: '#5f3dc4', strokeColor: '#3b2a99', textColor: '#ffffff',
            fillStyle: 'solid', borderRadius: 24,
        });
        for (const b of branches) {
            const bid = addChildNode(rootId, { text: b.label, recordHistory: false, select: false, reflow: false });
            if (bid && b.children) {
                for (const c of b.children) addChildNode(bid, { text: c, recordHistory: false, select: false, reflow: false });
            }
        }
        reorderMindmap(rootId, direction);   // sets mindmapDir + lays out the tree
        applyMindmapStyling(rootId);          // per-branch colour
        this.select(rootId);
        return rootId;
    },
    /** Build a mindmap subtree under `parentId` from an indented/bulleted text outline. Returns the new node ids. */
    mindmapFromOutline(parentId: string, outline: string) { return pasteMindmapOutline(parentId, parseOutline(outline)); },
    /**
     * Pathfinder boolean over ≥2 element ids: 'union' | 'subtract' | 'intersect' | 'exclude'.
     * Returns new path ids. The result's edges are the inputs' own curves, cut exactly where the
     * shapes cross (corner anchors only at the crossings); shapes are taken as drawn, including
     * rotation, flip and slant.
     */
    pathfinder(ids: string[], op: 'union' | 'subtract' | 'intersect' | 'exclude') { return applyPathfinder(ids, op); },
    /** Pathfinder region ops over ≥2 element ids: 'divide' | 'trim' | 'merge' | 'crop' | 'outline'. Returns new path ids. */
    pathfinderRegion(ids: string[], op: 'divide' | 'trim' | 'merge' | 'crop' | 'outline') { return applyPathfinderRegion(ids, op); },
    /**
     * NON-DESTRUCTIVE compound shape over ≥2 element ids — like Pathfinder but the
     * sources are RETAINED and editable: change the op later with `setCompoundOp`,
     * `releaseCompound` to get the sources back, or `expandCompound` to flatten. Returns the id.
     */
    makeCompound(ids: string[], op: 'union' | 'subtract' | 'intersect' | 'exclude' = 'union') { return makeCompoundShape(ids, op); },
    /** Change a compound shape's boolean operation in place (re-evaluates the retained sources). */
    setCompoundOp(id: string, op: 'union' | 'subtract' | 'intersect' | 'exclude') { setCompoundShapeOp(id, op); },
    /** Release a compound shape back into its editable source elements. Returns the restored ids. */
    releaseCompound(id: string) { return releaseCompoundShape(id); },
    /** Expand (flatten) a compound shape to a plain path (drops the retained sources). */
    expandCompound(id: string) { expandCompoundShape(id); },
    /** Enter in-place editing of a compound shape (explodes its sources for editing). */
    editCompound(id: string) { enterCompoundEdit(id); },
    /** Finish in-place compound editing — rebuild from the edited sources (save) or restore the original (cancel). */
    finishCompoundEdit(save = true) { exitCompoundEdit(save); },
    /**
     * Single-line (stroke) text — letters as pen movement rather than filled outlines.
     *
     * The two existing text→vector routes, `createOutlines` and `tex`, both produce filled glyph
     * shapes. That is the wrong shape for two jobs: handwriting that writes itself (dash-tracing
     * a glyph's *contour* draws its silhouette, not a pen stroke) and pen plotters or engravers,
     * which need a centreline. A stroke font is that centreline.
     *
     * Returns one `path` element per glyph in reading order, grouped, so individual letters can
     * be recoloured, staggered or animated — the same shape `tex` returns. Pair it with
     * `drawIn` for handwriting.
     *
     * `fontSize` is the CAP HEIGHT in px, as in `tex`. Faces: see `strokeFonts()`. Characters
     * outside ASCII 32-126 are skipped and reported in `missingChars` rather than substituted.
     *
     * ```
     * const t = await Yappy.strokeText(120, 200, 'Hello', { font: 'hershey-script', fontSize: 72 });
     * Yappy.drawIn(t.ids, 600, { stagger: 90 });   // writes itself, letter by letter
     * ```
     */
    strokeText(x: number, y: number, text: string, options?: {
        font?: string; fontSize?: number; letterSpacing?: number; lineHeight?: number;
        align?: 'left' | 'center' | 'right'; group?: boolean;
        strokeColor?: string; strokeWidth?: number; opacity?: number;
        renderStyle?: DrawingElement['renderStyle'];
    }) {
        return createStrokeText(x, y, text, options ?? {});
    },
    /** The single-line faces that ship: `[{ id, name }]`, for a picker or a script. */
    strokeFonts() { return STROKE_FONTS.map(f => ({ id: f.id, name: f.name })); },
    /**
     * Progressive stroke reveal — the shape is dash-traced on as if being drawn.
     *
     * In sketch style it traces the shape's ACTUAL RoughJS strokes (`rough-stroke-trace.ts`), so
     * the reveal ends on exactly the strokes the finished shape renders rather than popping into
     * them at 100%. Pair it with `strokeText` for handwriting.
     *
     * Takes one id or many; `stagger` delays each successive element by that many ms, which is
     * what makes a word write itself letter by letter. Returns the animation ids.
     */
    drawIn(ids: string | string[], duration = 1500, options?: { stagger?: number; delay?: number; easing?: string }) {
        const list = Array.isArray(ids) ? ids : [ids];
        const stagger = options?.stagger ?? 0;
        const base = options?.delay ?? 0;
        return list.map((id, i) => drawIn(id, duration, { ...options, delay: base + i * stagger } as any));
    },
    /** `drawIn` in reverse — the stroke progressively disappears. Same options. */
    drawOut(ids: string | string[], duration = 1500, options?: { stagger?: number; delay?: number; easing?: string }) {
        const list = Array.isArray(ids) ? ids : [ids];
        const stagger = options?.stagger ?? 0;
        const base = options?.delay ?? 0;
        return list.map((id, i) => drawOut(id, duration, { ...options, delay: base + i * stagger } as any));
    },
    /**
     * The command registry — everything the app can do, as data.
     *
     * `list()` is the inventory: id, label, category, shortcut, and whether each can run right
     * now (`enabled: true`, or a string saying what it needs). `run()` is the single way in,
     * the same one the command palette uses — so a scripted command is one labelled, atomic
     * undo step, and rolls back if it throws, exactly as a clicked one is.
     *
     * Ids are namespaced (`action.group`); the palette's original ids (`action-group`) keep
     * working as aliases.
     *
     * ```
     * Yappy.commands.list().filter(c => c.category === 'Actions');
     * Yappy.commands.run('action.group');        // → { ok: true, result }
     * Yappy.commands.run('action.group');        // → { ok: false, reason: 'Select two or more objects' }
     * ```
     */
    commands: {
        list(): { id: string; label: string; category: string; shortcut?: string | string[]; enabled: true | string }[] {
            return allCommands().map(spec => {
                const reason = disabledReason(spec.id);
                return {
                    id: spec.id,
                    label: spec.label,
                    category: spec.category,
                    shortcut: spec.shortcut,
                    enabled: reason === null ? true as const : reason,
                };
            });
        },
        run(id: string, params?: unknown) { return executeCommand(id, params); },
        /** alias → canonical id, for anything that stored an old palette id. */
        aliases(): Record<string, string> { return Object.fromEntries(commandAliases()); },
    },

    /** Convert shapes to editable vector paths (in place). Returns the converted ids. */
    convertToPath(ids: string[]) { return convertToPath(ids); },
    /**
     * Text → Outlines: replace text elements with editable vector glyph paths (async).
     * Returns a promise of the new path ids.
     *
     * Works for the bundled families and for any font added from a file (`＋ Add font…`).
     * Fonts added *by name* from Google Fonts cannot be outlined — they arrive as WOFF2 web
     * fonts with no readable glyph data — and resolve to `[]` with an explanatory toast
     * rather than silently substituting a different typeface.
     *
     * The resulting path is always `renderStyle: 'architectural'`, whatever the source text
     * was: sketch style would re-draw the glyph contours through rough.js and hand back
     * visibly different letterforms than the text it replaced. Set it back to `'sketch'` on
     * the returned element for a deliberately hand-drawn wordmark.
     */
    convertTextToOutlines(ids: string[]) { return convertTextToOutlines(ids); },
    /**
     * Outline Stroke: replace each element with a filled path of its stroke outline, using the
     * element's own `strokeLineJoin` / `strokeLineCap` (round by default). Returns new ids.
     */
    outlineStroke(ids: string[]) { return outlineStroke(ids); },
    /**
     * Offset Path: add a parallel path offset by `distance` (outward +, inward −), mitred corners,
     * fitted to smooth curves; holes are offset too. Returns new ids.
     */
    offsetPath(ids: string[], distance: number) { return offsetPath(ids, distance); },
    /**
     * Simplify: refit a path with as few curves as keep it within `tolerance` (world units) of
     * the original. Corners stay sharp and straight runs straight. Without a tolerance it scales
     * with the path (1.2% of its diagonal, at least 1.2). Returns affected ids.
     */
    simplifyPath(ids: string[], opts: { tolerance?: number } = {}) { return simplifyPath(ids, opts); },
    /** Smooth a path's janky curves (Laplacian; keeps anchor count). strength 0..1. */
    smoothPath(ids?: string[], strength = 0.5, iterations = 2) { return smoothPath(ids ?? [...store.selection], strength, iterations); },
    /**
     * Live Corners: round path corners by `radius` PX, non-destructively — the radius is
     * stored on the anchor and the fillet is rebuilt whenever the path is drawn, so the
     * anchors stay editable and the radius stays adjustable.
     *
     * Scope follows Direct Selection: with anchors selected (`nodes`, or the current node
     * selection) only those round; otherwise every corner of each path does. Non-path
     * shapes are converted to paths first — except rectangles and diamonds, which have
     * their own `borderRadius` / `radiusTL…BL` and would lose it. Radii are clamped per
     * corner to what the adjacent segments can carry, so a huge value simply maxes out.
     * Pass 0 to un-round. `style` sets how the corners are cut at the same time ('round',
     * 'scallop' or 'chamfer'; for the last two `radius` is the distance from the corner);
     * left out, each corner keeps its own. Returns affected ids.
     */
    setPathCornerRadius(radius: number, ids?: string[], nodes?: { id: string; sub: number; i: number }[], style?: 'round' | 'scallop' | 'chamfer') {
        return setPathCornerRadius(ids ?? [...store.selection], radius, { ...(nodes ? { nodes } : {}), ...(style ? { style } : {}) });
    },
    /** Live Corners: how the rounded path corners in scope are cut — 'round' (a fillet),
     *  'scallop' (an arc centred on the corner, biting in) or 'chamfer' (a straight cut).
     *  Sizes are kept; sharp corners stay sharp. Rectangles use `cornerStyle` via
     *  `updateElement`. Returns affected ids. */
    setPathCornerStyle(style: 'round' | 'scallop' | 'chamfer', ids?: string[], nodes?: { id: string; sub: number; i: number }[]) {
        return setPathCornerStyle(ids ?? [...store.selection], style, nodes ? { nodes } : {});
    },
    /** Current path corner radius: `value` is null when the scoped corners disagree; `max`
     *  is the largest radius the tightest corner in scope can take; `style` is the rounded
     *  corners' shared style, or null when they differ or none is rounded. */
    getPathCornerRadius(ids?: string[], nodes?: { id: string; sub: number; i: number }[]) {
        return getPathCornerRadius(ids ?? [...store.selection], nodes);
    },

    // ── Illustrator effects (tier 1) ────────────────────────────────────────
    /** Convert objects to a rectangle / rounded rect / ellipse sized to their bbox. */
    convertToShape(shape: 'rectangle' | 'rounded' | 'ellipse', radius = 20, ids?: string[]) { return convertToShape(ids ?? [...store.selection], shape, radius); },
    /** Split a rectangle into an rows×cols grid of cells (Object › Path › Split Into Grid). */
    splitIntoGrid(rows = 4, cols = 4, gap = 0, id?: string) { return splitIntoGrid(id ?? store.selection[0], rows, cols, gap); },
    /** Convert the selected shapes to ruler guides at their bounding edges (Cmd+5). */
    convertToGuides(ids?: string[]) { return convertToGuides(ids); },
    /** Toggle printer crop marks at the selection's corners. */
    toggleObjectCropMarks(on?: boolean, ids?: string[]) { toggleObjectCropMarks(ids, on); },
    /** Feather (soft-blur the edges) of the selection. radius in px; 0 turns it off. */
    setFeather(radius: number, ids?: string[]) { applyFeather(ids ?? [...store.selection], radius); },
    /** Outer glow — a coloured halo around the selection. Pass enabled:false to remove. */
    setGlow(opts: { color?: string; blur?: number; enabled?: boolean } = {}, ids?: string[]) { applyGlow(ids ?? [...store.selection], opts); },
    /**
     * Scribble (Illustrator effect): replace each selected shape's fill with a
     * back-and-forth scribble path in the fill colour. spacing = line gap (px),
     * angle = scribble direction (deg). Bbox-based (not clipped to the outline).
     */
    scribble(opts: { spacing?: number; angle?: number; strokeWidth?: number } = {}, ids?: string[]): string[] {
        return applyScribble(ids ?? [...store.selection], opts);
    },
    /**
     * Create Swatch Info: generate a labelled swatch sheet (colour chip + name +
     * hex + RGB) from the document swatches, or the selection's colours if there
     * are none. Returns the created element ids.
     */
    createSwatchInfoSheet(opts: { x?: number; y?: number; columns?: number } = {}): string[] {
        const source = store.swatches.length
            ? store.swatches.map(s => ({ name: s.name, color: s.color }))
            : getSelectionColors().map(c => ({ name: c.color, color: c.color }));
        if (source.length === 0) return [];
        const x0 = opts.x ?? 100, y0 = opts.y ?? 100, cols = Math.max(1, opts.columns ?? 4);
        const cellW = 170, chipH = 60, cellH = 110, pad = 14;
        const created: string[] = [];
        source.forEach((sw, i) => {
            const cx = x0 + (i % cols) * (cellW + pad);
            const cy = y0 + Math.floor(i / cols) * (cellH + pad);
            const chip = this.createRectangle(cx, cy, cellW, chipH, { backgroundColor: sw.color, strokeColor: '#999999', strokeWidth: 1 });
            const { r, g, b } = parseHex(sw.color);
            const label = `${sw.name}\n${sw.color.toUpperCase()}  ·  R${r} G${g} B${b}`;
            const txt = this.createText(cx, cy + chipH + 6, label, { fontSize: 12, textColor: '#222222', fontFamily: 'sans-serif' });
            if (chip) created.push(chip);
            if (txt) created.push(txt);
        });
        return created;
    },
    /** Make Compound Path: combine selected shapes/paths into one even-odd path (holes). Returns new id. */
    makeCompoundPath(ids: string[]) { return makeCompoundPath(ids); },
    /** Release Compound Path: split a compound path's subpaths into separate paths. Returns new ids. */
    releaseCompoundPath(ids: string[]) { return releaseCompoundPath(ids); },
    /**
     * Join: connect selected open paths into one by chaining nearest endpoints. Returns new id.
     * `style` says how ends that do not touch meet: `{ kind: 'straight' }` (default, a straight
     * segment), `{ kind: 'extend' }` (both ends carried on along their tangents to where they
     * cross), `{ kind: 'fillet', radius }` (that corner rounded, as a Live Corner) or
     * `{ kind: 'chamfer', distance }` (that corner cut `distance` back along each side). Ends
     * that are parallel or point apart are refused (`[]`, with a message).
     */
    joinPaths(ids: string[], style?: JoinStyleOption) { return joinPaths(ids, style); },
    /**
     * Reverse Path Direction: the shape stays, the anchor order flips. Arrowheads and a width
     * profile stay on the same physical end; text on the path follows the new direction.
     */
    reversePath(ids: string[]) { return reversePathDirection(ids); },
    /**
     * Cut Path at Selected Anchor Points. `nodes` are `{ id, sub, i }` anchor refs (default: the
     * Node tool's selection). A closed subpath opens at the first and is divided at the rest; an
     * open one is cut at its interior anchors. A compound path stays one compound path.
     * Returns the new ids.
     */
    cutPathAtAnchors(nodes?: { id: string; sub: number; i: number }[]) { return cutPathAtSelectedAnchors(nodes); },
    /**
     * Join two END anchors (`{ id, sub, i }` refs; default: the Node tool's selection). The two
     * ends of one path close it; ends of two paths make one. Ends that meet merge; otherwise a
     * straight segment joins them, or with a `style` (as for `joinPaths`) a corner where their
     * lines cross. Returns the new id, or `[]` when the ends cannot meet in that style.
     */
    joinAnchors(nodes?: { id: string; sub: number; i: number }[], style?: JoinStyleOption) { return joinSelectedAnchors(nodes, style); },

    // Repeat & symmetry (operate on the current selection)
    /** Radial repeat: `count` copies around the selection centre. `radius` pushes them into a ring; `faceCenter` orients each outward. */
    radialRepeat(count: number, opts?: { radius?: number; faceCenter?: boolean }) { radialRepeat(count, opts); },
    /** Grid repeat: tile the selection into `rows × cols` (spacing = bbox + gap). */
    gridRepeat(rows: number, cols: number, opts?: { gapX?: number; gapY?: number }) { gridRepeat(rows, cols, opts); },
    /** Mirror copy: duplicate the selection reflected across its far edge (adjacent symmetric pair). */
    mirrorCopy(axis: 'horizontal' | 'vertical') { mirrorCopy(axis); },
    /** Transform Again: clone the selection and replay the last move/duplicate transform (step-and-repeat). */
    transformAgain() { transformAgain(); },
    /**
     * Repeat (Ctrl+R): do the last move, turn, resize or style change again, to the CURRENT
     * selection (no copy is made; that is Transform Again). Returns `'done'`,
     * `'nothing-recorded'`, `'no-selection'` or `'no-change'` (the selection already looks
     * like that). One undo step.
     */
    repeatLastAction(): RepeatResult { return repeatLastAction(); },
    // ── Symmetry (live mirror / quadrant / mandala drawing) ──
    // While a mode is active, EVERY drawing tool replicates what you draw through
    // the symmetry transforms; the copies are grouped with the original.
    /**
     * Set the symmetry mode.
     * `'vertical'` mirrors left↔right, `'horizontal'` up↕down, `'both'` is the
     * 4-way quadrant, `'radial'` is an N-spoke mandala (rotations only), and
     * `'kaleidoscope'` is an N-sector mandala with every wedge mirrored as well —
     * 2N copies, the bilaterally symmetric look real mandalas have.
     */
    setSymmetryMode(mode: 'off' | 'vertical' | 'horizontal' | 'both' | 'radial' | 'kaleidoscope') { setSymmetryMode(mode); },
    /** Quick on/off — restores the last-used mode (defaults to vertical). */
    toggleSymmetry() { toggleSymmetry(); },
    /** Toggle one mirror axis; vertical + horizontal combine into 'both'. */
    toggleSymmetryAxis(axis: 'vertical' | 'horizontal') { toggleSymmetryAxis(axis); },
    /**
     * Spokes for radial symmetry — sectors for kaleidoscope — clamped to 2..36.
     * Kaleidoscope draws twice this many copies.
     */
    setRadialCount(n: number) { setRadialCount(n); },
    /**
     * Concentric guide circles about the symmetry centre, for spacing a mandala's
     * rings evenly. 0..24; 0 turns them off. Guides only — they never export.
     */
    setSymmetryRings(n: number) { setSymmetryRings(n); },
    /** World-unit gap between consecutive ring guides. */
    setSymmetryRingSpacing(px: number) { setSymmetryRingSpacing(px); },
    /** Tilt the mirror lines / offset the radial spokes, in degrees (−90..90). */
    setSymmetryAngleDeg(deg: number) { setSymmetryAngleDeg(deg); },
    /** Move the symmetry centre (world coordinates). */
    setSymmetryCenter(cx: number, cy: number) { setSymmetryCenter(cx, cy); },
    /** Edit mode: show the centre handle and suspend replication while dragging it. */
    setSymmetryEditing(v: boolean) { setSymmetryEditing(v); },
    /** Toggle the "move axis" editing mode. */
    toggleSymmetryEditing() { toggleSymmetryEditing(); },
    /**
     * Fill mode (Alchemy-style): freehand strokes commit as a filled silhouette in
     * their own colour instead of a line. Persisted across sessions.
     */
    setFillShapeMode(on: boolean) { updateGlobalSettings({ fillShapeMode: on }); },
    /** Toggle fill mode. */
    toggleFillShapeMode() { updateGlobalSettings({ fillShapeMode: !store.globalSettings.fillShapeMode }); },
    /** Is fill mode on? */
    getFillShapeMode() { return !!store.globalSettings.fillShapeMode; },

    /** Mirror the CURRENT SELECTION across the symmetry axis (for marks drawn before it was on). */
    mirrorAcrossSymmetry() { mirrorAcrossSymmetry(); },

    /** @deprecated use {@link setSymmetryMode} / {@link toggleSymmetry}. */
    toggleSymmetryGuide(enabled?: boolean, pos?: number) { toggleSymmetryGuide(enabled, pos); },
    /** @deprecated use {@link setSymmetryMode}. */
    setSymmetryAxis(axis: 'vertical' | 'horizontal') { setSymmetryAxis(axis); },
    /** @deprecated use {@link setSymmetryCenter}. */
    setSymmetryPos(pos: number) { setSymmetryPos(pos); },

    // UI Panels
    toggleCommandPalette(visible?: boolean) { toggleCommandPalette(visible); },
    /** Show/hide the Properties panel. It is a dock panel since 0.8.162 — opening it puts it
     *  back wherever the user last docked or floated it, defaulting to the right edge. */
    togglePropertyPanel(visible?: boolean) { togglePropertyPanel(visible); },
    togglePresentationMode(visible?: boolean) { togglePresentationMode(visible); },
    toggleLayerPanel(visible?: boolean) { toggleLayerPanel(visible); },
    toggleMinimap(visible?: boolean) { toggleMinimap(visible); },
    /** Show/hide the edge rulers + guide system (Alt+R). */
    toggleRulers(visible?: boolean) { toggleRulers(visible); },
    /**
     * Add a ruler guide. axis 'h' = horizontal line at world y=pos; 'v' = vertical line at world x=pos.
     * Returns the guide id. Shown guides snap in every tool while Smart Snapping is on (see
     * `updateGridSettings`); only the selection tool drags a guide by pointer.
     */
    addGuide(axis: 'h' | 'v', pos: number) { return addGuide(axis, pos); },
    /** Move an existing guide to a new world coordinate. */
    updateGuide(id: string, pos: number) { updateGuide(id, pos); },
    /** Remove a single guide by id. */
    removeGuide(id: string) { removeGuide(id); },
    /** Remove all guides. */
    clearGuides() { clearGuides(); },
    /** List every guide (`{ id, axis, pos }`). */
    listGuides() { return store.guides.map(g => ({ ...g })); },
    /** Ids of the currently selected guides. */
    getSelectedGuides() { return [...store.selectedGuideIds]; },
    /** Replace the guide selection with `ids`. */
    selectGuides(ids: string[]) { setSelectedGuides(ids); },
    /** Select one guide; `additive` toggles it into the existing selection (Shift+click). */
    selectGuide(id: string, additive?: boolean) { selectGuide(id, additive); },
    /** Select every guide (Ctrl/Cmd+Shift+A). */
    selectAllGuides() { selectAllGuides(); },
    /** Clear the guide selection (Escape). */
    clearGuideSelection() { clearGuideSelection(); },
    /** Delete every selected guide (Delete/Backspace). Returns how many were removed. */
    removeSelectedGuides() { return removeSelectedGuides(); },
    /** Move the selected guides — vertical guides take `dx`, horizontal guides take `dy`. */
    moveSelectedGuides(dx: number, dy: number) { moveSelectedGuides(dx, dy); },
    /** Lock/unlock guides. Locked guides render but can't be dragged, selected or deleted. */
    toggleGuidesLocked(locked?: boolean) { toggleGuidesLocked(locked); },
    /** Show/hide guides (Ctrl+;). Showing them turns the rulers on — guides draw with the rulers. Hidden guides don't snap. */
    toggleGuidesVisible(visible?: boolean) { toggleGuidesVisible(visible); },
    /**
     * Rows & Columns layout guides: divide `opts.rect` — default the selection's bounds, else the
     * active artboard, else the current page — into columns and rows with gutters and margins
     * (world px), as ordinary guides. `opts.replace` clears existing guides first. Moving objects
     * snaps to guides while Smart snapping is on. Returns the new guide ids.
     * `addLayoutGuides({ columns: 12, gutterX: 20, marginLeft: 40, marginRight: 40 })`
     */
    addLayoutGuides(spec: { columns?: number; rows?: number; gutterX?: number; gutterY?: number; marginTop?: number; marginRight?: number; marginBottom?: number; marginLeft?: number },
        opts?: { rect?: { x: number; y: number; width: number; height: number }; replace?: boolean }) {
        return addLayoutGuides(spec, opts);
    },
    /** Open the Rows & Columns dialog. */
    openLayoutGuidesDialog() { openLayoutGuidesDialog(); },
    toggleZenMode(visible?: boolean) { toggleZenMode(visible); },
    /**
     * Workspace modes — a whole-app layout: `'freeform'` (the everyday Yappy canvas) or
     * `'pro-vector'` (X/Y/W/H selection bar, Properties/Layers/Align/Pathfinder as tabs in the right dock,
     * palette strip, rulers, transform keys — see `getWorkspaceKeys`). A workspace is how you see the app, never part of the drawing: switching does
     * not change the document. Each mode remembers its own panel layout.
     * Returns `true`, or a string saying why it couldn't: an unknown id, or a window narrower
     * than the mode's minimum (Pro Vector needs 1024px). Too-narrow modes fall back to Freeform
     * on their own and come back when the window widens.
     * `setWorkspaceMode('pro-vector')`
     */
    setWorkspaceMode(id: string): true | string { return setWorkspaceMode(id); },
    /** Id of the active workspace mode — `'freeform'` unless you switched. */
    getWorkspaceMode(): string { return activeWorkspaceMode(); },
    /** Every registered workspace mode: `[{ id, label, description }]`, Freeform first. */
    listWorkspaceModes(): { id: string; label: string; description: string }[] {
        return listWorkspaceModes().map(m => ({ id: m.id, label: m.label, description: m.description }));
    },
    /** Put the active workspace's panels and rulers back to how that workspace starts. */
    resetWorkspaceLayout() { resetWorkspaceLayout(); },
    /**
     * Keys the active workspace adds, as `[{ keys, labelKey }]` — empty in Freeform. Pro Vector:
     * `[` / `]` rotate the selection 15°, `,` / `.` shrink / grow it by 2px about its centre,
     * Home / End raise to top / lower to bottom, Page Up / Page Down one step. Each applies only
     * with something selected (and `,` `.` Home End leave an animation timeline alone).
     */
    getWorkspaceKeys(): { keys: string; labelKey: string }[] {
        return (activeWorkspaceModeDef().keymap ?? []).map(b => ({ keys: b.keys, labelKey: b.labelKey }));
    },
    /**
     * Pro Vector's reference point: which point of the selection the bar's X/Y read and set,
     * and which stays fixed when W/H are typed. One of `'tl' 'tm' 'tr' 'ml' 'mm' 'mr' 'bl' 'bm'
     * 'br'` (top-left … bottom-right; `'mm'` = centre). Default `'tl'`. A preference kept in this
     * browser, not in the drawing. Returns `false` for an unknown id.
     * `setWorkspaceReferencePoint('mm')`
     */
    setWorkspaceReferencePoint(id: string): boolean { return setRefPointId(id); },
    /** The reference point set by `setWorkspaceReferencePoint` (or the bar's 3×3 picker). */
    getWorkspaceReferencePoint(): string { return refPointId(); },
    /**
     * Pro Vector's preview bounds: `true` makes the bar's X/Y/W/H and its Align/Distribute count
     * the stroke (its outer edge, caps and corners as drawn); `false` (the default) measures the
     * outline only. A typed W/H then sets the stroked size; the stroke keeps its width. A
     * preference kept in this browser, not in the drawing.
     * `setWorkspacePreviewBounds(true)`
     */
    setWorkspacePreviewBounds(on: boolean): void { setPreviewBounds(!!on); },
    /** Whether preview bounds are on (see `setWorkspacePreviewBounds`). */
    getWorkspacePreviewBounds(): boolean { return previewBounds(); },
    /**
     * Transform Each: scale (%), move (px), turn (degrees, counter-clockwise) and flip EVERY
     * selected object about its own reference point (`setWorkspaceReferencePoint`), not about the
     * selection. Scaling follows each object's own sides. `copy` transforms duplicates;
     * `random` varies each value per object between no change and the value given. One undo
     * step; false when nothing changed.
     * `transformEach({ scaleX: 50, scaleY: 50, angle: 15 }, { copy: true })`
     */
    transformEach(
        spec: { scaleX?: number; scaleY?: number; moveX?: number; moveY?: number; angle?: number; flipHorizontal?: boolean; flipVertical?: boolean },
        opts: { copy?: boolean; random?: boolean } = {},
    ): boolean {
        return transformEachSelection({
            scaleX: spec.scaleX ?? 100, scaleY: spec.scaleY ?? 100, moveX: spec.moveX ?? 0, moveY: spec.moveY ?? 0,
            angle: spec.angle ?? 0, reflectX: !!spec.flipHorizontal, reflectY: !!spec.flipVertical,
        }, { copy: !!opts.copy, random: !!opts.random });
    },
    /**
     * Show a dock zone's panels as tabs (one at a time, full height) or as the usual stack.
     * Pro Vector starts with the right zone tabbed. Remembered per workspace.
     * `setDockTabs('right', false)`
     */
    setDockTabs(zone: 'left' | 'right', on: boolean) {
        if (zone !== 'left' && zone !== 'right') return;
        setZoneTabbed(zone, !!on);
    },
    /** Whether a dock zone currently shows its panels as tabs. */
    isDockTabbed(zone: 'left' | 'right'): boolean { return isZoneTabbed(zone); },
    /** Start (or replay) the first-visit onboarding tour. */
    startTour() { void import('./components/onboarding-tour').then(m => m.startTour()); },
    /** Open the "What's new" popup (recent user-facing changes). */
    showWhatsNew() { void import('./components/whats-new-state').then(m => m.openWhatsNew()); },

    /**
     * Is a newly deployed build installed and waiting to be applied?
     *
     * Yappy caches itself for offline use, so a release does not arrive the moment it is
     * published: the new build installs alongside the running one and waits. It is taken
     * automatically once the tab has been in the background a few minutes, so nothing needs
     * to call this — it is here for a kiosk or embedded host that would rather choose its
     * own moment. See utils/pwa.ts.
     */
    isUpdateWaiting(): boolean { return updateWaiting(); },

    /**
     * Apply a waiting build now and reload into it. No-op when nothing is waiting.
     * The document is autosaved first, so in-progress work survives the reload.
     */
    applyUpdate() { void applyPwaUpdate(); },

    /**
     * Open the "Support YappyDraw" dialog (outbound payment links only — no payment
     * SDK is loaded into the app). No-ops when no support link is configured.
     */
    showSupport() { void import('./components/support-dialog').then(m => m.openSupport()); },

    /** Open the "About YappyDraw" dialog — version, authorship, licence and links. */
    showAbout() { void import('./components/about-dialog').then(m => m.openAbout()); },
    toggleSlideNavigator(visible?: boolean) { toggleSlideNavigator(visible); },
    /** Show/hide the page tabs under the canvas (design documents). */
    togglePageTabs(visible?: boolean) { togglePageTabs(visible); },
    /** Show or hide the touch bar (undo, redo, duplicate, delete, deselect). Remembered in this browser. */
    toggleTouchBar(visible?: boolean) { toggleTouchBar(visible); },
    toggleMainToolbar(visible?: boolean) { toggleMainToolbar(visible); },
    toggleUtilityToolbar(visible?: boolean) { toggleUtilityToolbar(visible); },
    toggleSlideToolbar(visible?: boolean) { toggleSlideToolbar(visible); },
    setSlideToolbarPosition(x: number, y: number) { setSlideToolbarPosition(x, y); },
    /** Show/hide the Vector Tools palette (dock-hosted). */
    toggleVectorToolsPanel(visible?: boolean) { toggleVectorToolsPanel(visible); },
    /** Show/hide Canvas properties in the property panel (opens the panel when shown). */
    setShowCanvasProperties(visible: boolean) { setShowCanvasProperties(visible); },

    // Slides
    addSlide() { addSlide(); },
    deleteSlide(index: number) { deleteSlide(index); },
    duplicateSlide(index: number) { duplicateSlide(index); },
    setActiveSlide(index: number) { setActiveSlide(index); },
    reorderSlides(fromIndex: number, toIndex: number) { reorderSlides(fromIndex, toIndex); },
    /** Change a slide's transition (merged over what it has). One undo step. */
    updateSlideTransition(slideIndex: number, transition: Partial<SlideTransition>) {
        if (slideIndex < 0 || slideIndex >= store.slides.length) return;
        pushToHistory(); updateSlideTransition(slideIndex, transition);
    },
    /**
     * Shrink text on overflow for text boxes and shape labels: 'shrink' draws the text smaller
     * (down to 25%) when it doesn't fit its box, 'none' turns it off. The font size stays as set,
     * so the text grows back when it fits again. One undo step. Auto-sizing text boxes always fit.
     */
    /**
     * Alternative text for an object, read aloud by screen readers and written to PowerPoint
     * (Alt Text) and SVG (a <title>). `decorative: true` marks it as decoration instead:
     * screen readers skip it and the accessibility check stops asking. '' removes the text.
     * One undo step. Returns false if there is no such object.
     */
    setAltText(id: string, text: string, opts?: { decorative?: boolean }): boolean {
        if (!store.elements.some(e => e.id === id)) return false;
        pushToHistory();
        updateElement(id, { altText: text.trim() || undefined, ...(opts?.decorative !== undefined && { decorative: opts.decorative || undefined }) }, false);
        return true;
    },
    /** An object's alt text and whether it is marked decorative, or null if there is no such object. */
    getAltText(id: string): { text: string; decorative: boolean } | null {
        const el = store.elements.find(e => e.id === id);
        return el ? { text: el.altText ?? '', decorative: !!el.decorative } : null;
    },
    /**
     * The accessibility check: `{ kind, page, elementId?, ratio?, needed? }` for each picture,
     * video, chart or QR code without alt text ('alt-text'), text below WCAG AA contrast against
     * what is behind it ('contrast': 4.5:1, or 3:1 for large text), and page with no text
     * ('no-text'). `page` is the page index (null on the infinite canvas).
     */
    checkAccessibility() { return checkDocument(); },
    /** Open the Accessibility panel (the same list, with Go to / Add alt text buttons). */
    openAccessibilityCheck() { openAccessibilityCheck(); },
    /** Open the Alt Text dialog for an object. */
    openAltText(id: string) { openAltText(id); },
    setTextFit(ids: string | string[], fit: 'none' | 'shrink') {
        const list = (Array.isArray(ids) ? ids : [ids]).filter(id => store.elements.some(e => e.id === id));
        if (!list.length) return;
        pushToHistory();
        for (const id of list) updateElement(id, { textFit: fit === 'shrink' ? 'shrink' : undefined }, false);
    },
    /** Change a slide's background: a colour, or `{ backgroundColor, fillStyle, gradientStops, … }`. One undo step. */
    updateSlideBackground(slideIndex: number, updates: Partial<Slide> | string) {
        if (slideIndex < 0 || slideIndex >= store.slides.length) return;
        pushToHistory(); updateSlideBackground(slideIndex, updates);
    },
    /**
     * Speaker notes of a slide (default: the active one) as plain text, one paragraph per
     * line; `''` when it has none or the index is out of range. Notes never draw on the
     * slide; they show in the notes strip and round-trip PowerPoint's notes.
     */
    getSlideNotes(slideIndex: number = store.activeSlideIndex): string {
        return store.slides[slideIndex]?.notes ?? '';
    },
    /** Set a slide's speaker notes (one undo step). Blank text removes them. No-op out of range. */
    setSlideNotes(slideIndex: number, notes: string) { updateSlideNotes(slideIndex, String(notes ?? '')); },
    /** Show/hide the speaker-notes strip under the canvas (slides documents). */
    toggleSpeakerNotes(visible?: boolean) { toggleSpeakerNotes(visible); },
    /**
     * Present from the current slide with the presenter view: a second window showing the
     * current and next slide, the speaker notes, a timer and a clock (Alt+F5). Browsers only
     * open the window from a click or key press, so call this from an event handler; returns
     * false when the window was blocked. Ending the show closes it.
     */
    openPresenterView(): boolean { return openPresenterView(); },
    /**
     * Give objects a link, followed by clicking them while presenting (Link ▸ in the right-click
     * menu does the same). `link` is a web address (`https://…`, `mailto:…`, or a bare
     * `www.example.com`), `{ slide: index }` for another slide (it follows the slide if slides
     * are reordered), one of `'next' | 'previous' | 'first' | 'last' | 'end'`, or null to remove.
     * Returns the stored link ('' when removed), or null when the link can't be used — unsafe
     * addresses such as `javascript:` are refused. One undo step.
     *
     *   Y.setLink(buttonId, { slide: 4 });          // jump to slide 5
     *   Y.setLink([iconId, labelId], 'https://yappydraw.com');
     */
    setLink(ids: string | string[], link: string | { slide: number } | null): string | null {
        let stored: string | null;
        if (link === null) stored = '';
        else if (typeof link === 'object') {
            const s = store.slides[link.slide];
            if (!s) return null;
            stored = slideLink(s.id);
        } else stored = (SHOW_ACTIONS as readonly string[]).includes(link) ? actionLink(link as ShowAction) : normaliseLinkInput(link);
        if (stored === null) return null;
        const list = (Array.isArray(ids) ? ids : [ids]).filter(id => store.elements.some(e => e.id === id));
        if (!list.length) return null;
        pushToHistory();
        for (const id of list) updateElement(id, { link: stored || null } as any, false);
        return stored;
    },
    /** An object's link as stored ('' when it has none): a URL, `#slide:<slideId>`, or `#next`/`#previous`/`#first`/`#last`/`#end`. */
    getLink(id: string): string { return store.elements.find(e => e.id === id)?.link ?? ''; },
    /** Follow a link as a click in the show would. Returns false when there is nothing safe to follow. */
    followLink(link: string): boolean { return followLink(link); },
    /**
     * Insert a slide after the current one, laid out from a layout with placeholder text (the
     * Layouts button beside + Add Slide). It takes the current slide's background; the layout's
     * colours are chosen to read on it. Returns the new slide's index, or -1 (not a slides
     * document, or an unknown layout). One undo step.
     *
     *   Y.insertSlideWithLayout('two-column');
     */
    insertSlideWithLayout(layout: import('./utils/slide-layouts').SlideLayoutId): number { return insertSlideWithLayout(layout); },
    /**
     * Hide a slide from the show: next/previous and presenting from the start skip it; it stays
     * in the file, the navigator and exports, and a link can still go to it. PPTX `show="0"`.
     */
    setSlideHidden(slideIndex: number, hidden: boolean) { setSlideHidden(slideIndex, hidden); },
    /** Start a named section at this slide (shown as a heading in the slides panel); null removes it. */
    setSlideSection(slideIndex: number, name: string | null) { setSlideSection(slideIndex, name); },
    /** While presenting, move on by itself `ms` after the slide (or its latest build step) appears; null = on click. */
    setSlideAdvanceAfter(slideIndex: number, ms: number | null) { setSlideAdvanceAfter(slideIndex, ms); },
    /** Loop the show until Esc: after the last slide it starts again from the first. Saved with the document. */
    setSlideShowLoop(loop: boolean) { setSlideShowLoop(loop); },
    /**
     * Insert a data chart: column, bar, line, area, pie, doughnut, scatter, bubble, radar,
     * filledRadar or stock. `spec` is merged over that kind's sample: `{ kind, categories,
     * series: [{ name, values, sizes?, color?, kind?, secondary? }], title?, stacked?, percent?,
     * legend?: 'bottom'|'right'|'top'|'none', dataLabels?, gridlines?, yMin?, yMax?, lines?, smooth? }`.
     * `percent` (with `stacked`) is 100% stacking. On a column, line or area chart a series' `kind`
     * ('column'|'line'|'area') draws it as that type, and `secondary` measures it on a right-hand
     * axis: a combination chart. Scatter/bubble read `categories` as
     * X values (numbered 1, 2, 3… when not numbers); `sizes` are bubble sizes (area); `lines` /
     * `smooth` join a scatter's points. Stock series are Open, High, Low, Close (or High, Low,
     * Close); stacking applies to column, bar, line and area only. Placed on the current slide (or
     * the middle of the view) unless `box` says where. Returns the element id. Double-click the
     * chart, or `openChartData(id)`, to edit its data in a grid.
     *
     *   Y.insertChart({ kind: 'line', categories: ['Jan', 'Feb', 'Mar'],
     *                   series: [{ name: 'Visitors', values: [120, 180, 240] }] });
     */
    insertChart(spec?: Partial<import('./utils/chart/chart-layout').ChartSpec>, box?: { x: number; y: number; width: number; height: number }): string { return insertChart(spec, box); },
    /** A data chart's data and options (normalised), or null if `id` isn't a data chart. */
    getChart(id: string): import('./utils/chart/chart-layout').ChartSpec | null {
        const el = store.elements.find(e => e.id === id);
        return el?.type === 'chart' ? normalizeChart((el as any).chart) : null;
    },
    /**
     * Change a data chart's data or options (merged over what it has). One undo step. Returns
     * false if `id` isn't a data chart. (`setChartData` is the Graph tool's bar/pie icons.)
     */
    updateChart(id: string, spec: Partial<import('./utils/chart/chart-layout').ChartSpec>): boolean {
        const el = store.elements.find(e => e.id === id);
        if (el?.type !== 'chart') return false;
        pushToHistory();
        replaceChart(id, normalizeChart({ ...normalizeChart((el as any).chart), ...spec }));
        return true;
    },
    /** Open the chart data dialog for a chart. */
    openChartData(id: string) { openChartData(id); },
    /** The layout ids `insertSlideWithLayout` accepts. */
    getSlideLayouts(): string[] { return [...SLIDE_LAYOUTS]; },
    /** Close the presenter view (the show keeps running). */
    closePresenterView() { closePresenterView(); },
    /** Is the presenter view window open? */
    isPresenterViewOpen(): boolean { return isPresenterViewOpen(); },
    advancePresentation() { return advancePresentation(); },
    retreatPresentation() { return retreatPresentation(); },
    goToFirstSlide() { return setActiveSlide(0); },
    goToLastSlide() { return setActiveSlide(store.slides.length - 1); },
    setDocType(type: import('./types/slide-types').DocType) { setDocType(type); },
    /** Replace the document with a saved SlideDocument. Throws `DocumentTooNewError` (leaving the
     *  open document untouched) when `doc.version` is newer than this build can read. */
    loadDocument(doc: any) { loadDocument(doc); },
    /** Snapshot the current drawing as a serializable document (the `.yappy` v4 format). */
    getDocument(name = 'Untitled') { return buildSlideDocument(name); },
    resetToNewDocument(docType: import('./types/slide-types').DocType = 'slides', pageSize?: { width: number, height: number }, anim?: { fps?: number, frameCount?: number }) { resetToNewDocument(docType, pageSize, anim); },
    /** Create a new Canva-style design document. Pass a page-size preset id (e.g. 'instagram-post') or explicit {width, height}. */
    newDesign(size?: string | { width: number, height: number }) {
        const resolved = typeof size === 'string' ? getPagePreset(size) : size;
        resetToNewDocument('design', resolved ? { width: resolved.width, height: resolved.height } : undefined);
    },
    /**
     * Give a plain drawing pages: it becomes a design document over the same artwork, in one undo
     * step. Its artboards become the pages, in place (then `size` is not used). Without artboards
     * it gets one page: a preset id or {width, height}, centred on the artwork, or fitted to the
     * artwork when `size` is left out. Returns false for a document that already has pages.
     */
    addPages(size?: string | { width: number, height: number }): boolean {
        const resolved = typeof size === 'string' ? getPagePreset(size) : size;
        if (size !== undefined && !resolved) throw new Error(`Unknown page size: ${size}`);
        return addPages(resolved);
    },
    /** Turn a design document back into a plain drawing, with an artboard where each page was.
     *  Master artwork is copied onto every artboard. One undo step. Returns false for other documents. */
    removePages(): boolean { return removePages(); },
    /**
     * Resize pages in a design document: all of them, or with `applyAll: false` one page
     * (`pageIndex`, by default the current one). Each page's artwork moves with it; artwork that no
     * longer fits stays beside its page.
     */
    setPageSize(width: number, height: number, applyAll: boolean = true, pageIndex?: number) { setPageSize(width, height, applyAll, pageIndex); },
    /** Turn all pages, or with `applyAll: false` one page, to 'portrait' or 'landscape'. Square pages stay as they are. */
    setPageOrientation(orientation: 'portrait' | 'landscape', applyAll: boolean = true, pageIndex?: number) {
        if (orientation !== 'portrait' && orientation !== 'landscape') throw new Error(`Unknown orientation: ${orientation}`);
        setPageOrientation(orientation, applyAll, pageIndex);
    },
    /** Rename a page or slide. One undo step. */
    renameSlide(index: number, name: string) { renameSlide(index, name); },
    /** Magic Resize: repurpose the design to another size — page backgrounds
     *  stretch to fill, everything else scales uniformly (fonts included) and
     *  keeps its relative position. Pass a preset id (e.g. 'instagram-story')
     *  or {width, height}. */
    magicResize(size: string | { width: number, height: number }): boolean {
        const resolved = typeof size === 'string' ? getPagePreset(size) : size;
        if (!resolved) return false;
        return magicResize(resolved.width, resolved.height);
    },
    /** List available page-size presets for design documents. */
    getPageSizePresets() { return PAGE_SIZE_PRESETS.map(p => ({ ...p })); },
    /** Export one page/slide to PNG (or JPG) at exact page bounds. Returns the data URL. */
    exportPageToPng(pageIndex?: number, scale: number = 1, download: boolean = true, format: 'png' | 'jpeg' = 'png') {
        return exportPageToPng(pageIndex ?? store.activeSlideIndex, scale, download, format);
    },
    /**
     * Social platforms a page can be exported to as-is — its shape matches — best match first.
     * Each entry: `{ presetId, name, width, height, mime, maxBytes? }`. Empty for a shape no
     * platform uses (use magicResize first). Pass no index for the current page.
     */
    getSocialTargets(pageIndex?: number) {
        const slide = store.slides[pageIndex ?? store.activeSlideIndex];
        if (!slide) return [];
        return socialTargetsForPage(slide.dimensions.width, slide.dimensions.height).map(t => ({ ...t }));
    },
    /** Every social export target, whether or not the current page fits it. */
    listSocialTargets() { return SOCIAL_TARGETS.map(t => ({ ...t })); },
    /**
     * One-click social export: the page at the platform's exact size and format (JPEG), with
     * quality lowered if needed to fit the platform's upload limit (YouTube thumbnail 2 MB,
     * X 5 MB). Resolves to `{ ok: true, width, height, bytes, quality, overBudget, fileName,
     * saved, blob }` or `{ ok: false, reason }` — reason is 'unknown-platform', 'not-paged',
     * 'no-page', 'shape-mismatch' or 'encode-failed'. `name` is the base file name (default: the
     * document's); the platform is appended, e.g. `autumn-sale-instagram-story.jpg`.
     * @example await Yappy.exportForPlatform('instagram-story')
     * @example const r = await Yappy.exportForPlatform('youtube-thumbnail', { download: false })
     */
    exportForPlatform(presetId: string, opts?: { pageIndex?: number; download?: boolean; name?: string }) {
        return exportPageForPlatform(presetId, { pageIndex: opts?.pageIndex, download: opts?.download, docName: opts?.name });
    },
    /** Detach the page's background image into a regular image element covering the page.
     *  Returns the new element id, or null if the page has no image background. */
    detachBackgroundImage(pageIndex?: number) {
        return detachSlideBackgroundImage(pageIndex ?? store.activeSlideIndex);
    },

    // Arcade (game mode)
    /** Set the document's game script (persisted with the document; runs on Play). */
    setGameScript(script: string) { setGameScript(script); },
    /** The document's current game script. */
    getGameScript(): string { return store.gameScript; },
    /** Start the game (uses the stored script unless one is passed). The document
     *  is snapshotted and fully restored on stop. Returns false on script errors. */
    async startGame(script?: string) { const m = await import('./game/game-runtime'); return m.startGame(script); },
    /** Stop a running game and restore the document. */
    async stopGame() { const m = await import('./game/game-runtime'); m.stopGame(); },
    /** True while a game is running. */
    isGameRunning(): boolean { return store.gameActive; },

    // Visual game builder (behaviors → generated game.* script)
    /** Get a sprite's behaviors (visual builder rules). */
    getBehaviors(id: string) { return store.elements.find(e => e.id === id)?.behaviors ?? []; },
    /** Set a sprite's behaviors. Also ensures it has a stable name (tag) if missing. */
    setBehaviors(id: string, behaviors: any[]) { updateElement(id, { behaviors } as any, true); },
    /** Get / set the scene-level behaviors (on start, score, win/lose). */
    getSceneBehaviors() { return store.sceneBehaviors ?? []; },
    setSceneBehaviors(behaviors: any[]) { setSceneBehaviors(behaviors); },
    /** Get / set declared game variables ({name, initial}) — used by the Variables panel. */
    getGameVars() { return store.gameVars ?? []; },
    setGameVars(vars: { name: string; initial: number }[]) { setGameVars(vars); },
    /** Name a sprite (sets its `tag`, used to reference it in behaviors and game.find). */
    nameSprite(id: string, name: string) { updateElement(id, { tag: name } as any, true); },
    /** Show/hide the visual Game Builder (Behaviors) panel. */
    toggleGameBuilder(visible?: boolean) { toggleBehaviorsPanel(visible); },
    /** Show/hide the full-screen node-graph editor. */
    toggleGameGraph(visible?: boolean) { toggleGameGraph(visible); },
    /** Get an owner's Blueprint ('' = Scene, else a sprite tag): {nodes, edges}. */
    getBlueprint(owner = '') { return blueprintFor(owner); },
    /** Set an owner's Blueprint ('' = Scene by default). */
    setBlueprint(bp: { nodes: any[]; edges: any[] }, owner = '') { setBlueprint(owner, bp as any); },
    /** Get / set a specific owner's Blueprint (Scene or a sprite tag). */
    getBlueprintFor(owner: string) { return blueprintFor(owner); },
    setBlueprintFor(owner: string, bp: { nodes: any[]; edges: any[] }) { setBlueprint(owner, bp as any); },
    /** All Blueprints keyed by owner ('' = Scene). */
    getBlueprints() { return store.blueprints; },
    /** Show/hide the full-screen Blueprint (execution-flow) editor. */
    toggleBlueprint(visible?: boolean) { toggleBlueprint(visible); },
    /** Compile the current document's blocks to a `game.*` script (the "See the code" view). */
    async compileGame(): Promise<string> {
        const m = await import('./game/behaviors-to-script');
        return m.effectiveGameScript(store.elements, store.sceneBehaviors ?? [], store.gameScript, store.gameVars ?? [], store.blueprints, store.gameAuthoringMode) || '';
    },
    /** Compile the blocks and play the resulting game (Play button). */
    async playBehaviorGame(): Promise<boolean> {
        const [g, r] = await Promise.all([import('./game/behaviors-to-script'), import('./game/game-runtime')]);
        const script = g.effectiveGameScript(store.elements, store.sceneBehaviors ?? [], store.gameScript, store.gameVars ?? [], store.blueprints, store.gameAuthoringMode);
        if (!script) return false;
        return r.startGame(script);
    },

    // Version history (local IndexedDB snapshots)
    /** List saved version snapshots (newest first, metadata only). */
    async listVersions() { const m = await import('./storage/version-history'); return m.listVersions(); },
    /** Record a version snapshot of the current document immediately. */
    async snapshotVersion(label?: string) {
        const m = await import('./storage/version-history');
        const a = await import('./storage/auto-save');
        const doc = a.buildCurrentDocument();
        return m.snapshotVersionNow(JSON.stringify(doc), {
            name: doc.metadata?.name || 'Untitled',
            docType: store.docType,
            elementCount: store.elements.length,
            pageCount: store.slides.length,
        }, label);
    },
    /** Restore a version snapshot by id. What is on the canvas becomes a version of its own first. */
    async restoreVersion(id: string) { const m = await import('./storage/version-history'); return m.restoreVersion(id); },
    /** Delete a version snapshot by id. */
    async deleteVersion(id: string) { const m = await import('./storage/version-history'); return m.deleteVersion(id); },

    // "My drawings" gallery — local multi-document library (IndexedDB, offline-first).
    /** Save the LIVE editor into the gallery (updates the open entry, or creates one). */
    async saveToGallery(name?: string) { const m = await import('./storage/drawings-store'); return m.saveCurrentToGallery(name ? { name } : {}); },
    /** Save the live editor as a NEW gallery drawing (never overwrites the open one). */
    async saveToGalleryAsNew(name?: string) { const m = await import('./storage/drawings-store'); return m.saveCurrentToGallery({ name, forceNew: true }); },
    /** List saved-drawing metadata (newest first, no bodies loaded). `folder` is the id of the folder it is in, if any. */
    async listDrawings() {
        const m = await import('./storage/drawings-store');
        const list = await m.listDrawings(), thumbs = await m.drawingThumbs(list);
        const places = await (await import('./storage/drawings-folders')).readPlaces();
        return list.map(d => ({ ...d, thumb: thumbs.get(d.id), folder: places.in[d.id] as string | undefined }));
    },
    /** Open a saved drawing into the editor by id. Replaces the canvas as it is: call saveToGallery() first to keep it. */
    async openDrawing(id: string) { const m = await import('./storage/drawings-store'); return m.openDrawing(id); },
    /** Rename a saved drawing. */
    async renameDrawing(id: string, name: string) { const m = await import('./storage/drawings-store'); return m.renameDrawing(id, name); },
    /** Duplicate a saved drawing; returns the new entry's metadata. */
    async duplicateDrawing(id: string) { const m = await import('./storage/drawings-store'); return m.duplicateDrawing(id); },
    /** Delete a saved drawing by id. It goes to the bin, and can be restored for 30 days. */
    async deleteDrawing(id: string) { const m = await import('./storage/drawings-store'); return m.deleteDrawing(id); },
    /** Delete several saved drawings. All of them go to the bin, or none if it could not be stored. */
    async deleteDrawings(ids: string[]) { const m = await import('./storage/drawings-store'); return m.deleteDrawings(ids); },
    /** Folders in My Drawings: `{ id, name, parent? }` each. `parent` is the id of the folder it is in. */
    async listDrawingFolders() { const m = await import('./storage/drawings-folders'); return (await m.readPlaces()).folders; },
    /** Make a folder in My Drawings, inside `parent` (a folder id) if given, and return it. If one has this name there already, that one is returned. */
    async createDrawingFolder(name: string, parent?: string | null) { const m = await import('./storage/drawings-folders'); return m.createFolder(name, parent); },
    /** Put a folder, with all that is in it, into another one, or at the top with null. False if it can't go there: it is the folder itself or inside it, or a folder there has the same name. */
    async moveDrawingFolder(id: string, parent: string | null) { const m = await import('./storage/drawings-folders'); return m.moveFolder(id, parent); },
    /** Rename a folder. False if there is no such folder, or another one beside it has the name. */
    async renameDrawingFolder(id: string, name: string) { const m = await import('./storage/drawings-folders'); return m.renameFolder(id, name); },
    /** Delete a folder. The drawings and folders in it are kept, and move up to where it was. False if there is no such folder. */
    async deleteDrawingFolder(id: string) { const m = await import('./storage/drawings-folders'); return !!(await m.deleteFolder(id)); },
    /** Move drawings into a folder, or out of any folder with null. */
    async moveDrawings(ids: string[], folder: string | null) { const m = await import('./storage/drawings-folders'); await m.placeDrawings(ids.map(id => [id, folder])); },
    /** Drawings in the bin, last deleted first (each with `deletedAt`). */
    async listDeletedDrawings() { const m = await import('./storage/drawings-store'); return m.listDeletedDrawings(); },
    /** Take a drawing out of the bin; returns its metadata, or null if it is not there. */
    async restoreDrawing(id: string) { const m = await import('./storage/drawings-store'); return m.restoreDrawing(id); },
    /** Delete drawings in the bin for good: the given ids, or all of them. This can't be undone. */
    async emptyBin(ids?: string[]) { const m = await import('./storage/drawings-store'); return m.deleteForever(ids); },
    /** Every saved drawing, or the given ones, in one zip file (a Blob). Saves the live canvas first. */
    async backupDrawings(ids?: string[]) { const m = await import('./storage/drawings-backup'); return m.backupDrawings(ids); },
    /** Add the drawings in a backup made by `backupDrawings`. Never replaces one. Returns `{ added, already, failed }`. */
    async restoreDrawingsBackup(file: Blob) { const m = await import('./storage/drawings-backup'); return m.restoreBackup(file); },
    /** Ask the browser to make local storage durable (dodges best-effort/ITP eviction). */
    async requestPersistentStorage() { const m = await import('./storage/persistent-storage'); return m.requestPersistentStorage(); },
    /** Best-effort local storage usage/quota estimate (null if unsupported). */
    async storageEstimate() { const m = await import('./storage/persistent-storage'); return m.getStorageEstimate(); },

    // Templates
    /** List template metadata, optionally filtered by category (e.g. 'designs', 'my-templates').
     * `dsl-examples` ("Text Diagrams") is hidden unless Dev Mode is on, so it lists empty by
     * default while text-diagram import is reworked. `importDSL` is unaffected. */
    getTemplates(category?: string) {
        const all = category
            ? getTemplatesByCategory(category as any)
            : templateRegistry.getAllTemplates();
        return all.map(t => ({ ...t.metadata }));
    },
    /** Apply a template by id (design, presentation, or user-saved document templates). */
    applyTemplate(id: string): boolean {
        const template: any = getTemplateById(id);
        if (!template) return false;
        if (template.doc?.version) {
            loadDocument(JSON.parse(JSON.stringify(template.doc)));
            return true;
        }
        if (template.pages?.length > 0 && template.pageSize) {
            loadDesignTemplate(template);
            return true;
        }
        if (template.slides?.length > 0) {
            loadPresentationTemplate(template);
            return true;
        }
        if (template.dslContent) return false; // DSL templates need the import dialog
        loadTemplate(template.data);
        return true;
    },
    /** Search templates by name, description, or tag. Returns matching template metadata. */
    searchTemplates(query: string) { return searchTemplates(query).map(t => ({ ...t.metadata })); },
    /** Save the current document as a reusable template under My Templates. */
    saveAsTemplate(name: string, description?: string) {
        const saved = saveCurrentAsTemplate(name, description);
        if (saved) refreshUserTemplates();
        return saved ? { ...saved.metadata } : null;
    },
    /** Delete a user-saved template by id. */
    deleteUserTemplate(id: string): boolean {
        const ok = deleteUserTemplate(id);
        if (ok) refreshUserTemplates();
        return ok;
    },

    // Brand Kits
    /** List saved brand kits. */
    listBrandKits() { return listBrandKits(); },
    /** Create and save a brand kit. Pass {fromDocument: true} to extract colors from the current document. */
    createBrandKit(partial?: { name?: string; colors?: any; fonts?: any; fromDocument?: boolean }) {
        const kit = createBrandKit(partial?.fromDocument
            ? { ...partial, colors: { ...extractBrandColorsFromDocument(), ...partial?.colors } }
            : partial);
        saveBrandKit(kit);
        return kit;
    },
    /** Update and persist a brand kit object. */
    saveBrandKit(kit: any): boolean { return saveBrandKit(kit); },
    /** Delete a brand kit by id. */
    deleteBrandKit(id: string): boolean { return deleteBrandKit(id); },
    /** Extract a brand color palette from the current document. */
    extractBrandColors() { return extractBrandColorsFromDocument(); },
    /** Apply a brand kit (by id or object) to the whole document: luminance-matched recolor + heading/body refont. */
    applyBrandKit(kitOrId: string | any, opts?: { colors?: boolean; fonts?: boolean }): boolean {
        const kit = typeof kitOrId === 'string' ? listBrandKits().find(k => k.id === kitOrId) : kitOrId;
        if (!kit) return false;
        applyBrandKit(kit, opts);
        return true;
    },
    /** Show/hide the Brand Kit panel. */
    toggleBrandKitPanel(visible?: boolean) { toggleBrandKitPanel(visible); },

    // Elements / SVG import
    /** Import SVG markup as editable vector path elements. Returns the new element ids. */
    importSvg(svgText: string, opts?: { x?: number; y?: number; targetWidth?: number }) {
        return importSvgToCanvas(svgText, opts);
    },
    /** Show/hide the Elements library panel (shapes, frames, icon library). */
    toggleElementsPanel(visible?: boolean) { toggleElementsPanel(visible); },
    /**
     * Unified element search — fan a single query across icons (Lucide),
     * illustrations (Fluent Emoji), shapes and photos (Wikimedia), the same feed the
     * Elements panel shows. Returns typed hits; call `insertElement(hit)` (or
     * `hit.insert()`) to drop one onto the canvas. `opts.kinds` restricts the
     * scope (e.g. `{ kinds: ['icon','illustration'] }`); photos are async and are
     * skipped when 'photo' is out of scope or `includePhotos:false`.
     */
    searchElements(query: string, opts?: SearchElementsOptions): Promise<AssetHit[]> {
        return import("./library/elements/search").then(m => m.searchElements(query, opts));
    },
    /**
     * Insert a hit returned by `searchElements` onto the canvas. Omit `at` to drop it
     * in the middle of the visible drawing area, or pass a world point (e.g. for drag-drop).
     * Illustration hits load their SVG over the network first, so this returns a
     * promise for them — await it before inspecting the new elements.
     */
    insertElement(hit: AssetHit, at?: { x: number; y: number }) {
        return hit?.insert?.(at);
    },

    // Comic panels (script → posed figures + speech balloons)
    /**
     * Generate a comic panel from a screenplay-style script.
     *
     *   api.createComicPanel("Alice: Hi Bob!\nBob: I think we should ship it.")
     *
     * Each `Name: line` row becomes one speech balloon. Poses are chosen from the text
     * (greeting → waving, ALL CAPS → shouting, "maybe" → thinking, ":-(" → sad, …),
     * characters are ordered so conversational partners stand together and turn toward
     * each other, and balloons are stacked above the figures in reading order with each
     * tail aimed at its speaker. Up to 4 speakers per panel.
     *
     * Add a cue in brackets to change the balloon: `Ben (thinks):` draws a thought
     * cloud and `Ann (whispers):` a dashed aside. An unrecognised bracket stays part
     * of the name, so `Ann (CEO):` still works.
     *
     * Also accepts a structured array: `[{ speaker: 'Alice', text: 'Hi Bob!' }]`.
     * Pick figures per speaker with `variants: { Alice: 'female', Sam: 'boy' }`, and
     * override the inferred pose with `emotions: { Bob: 'angry' }` (see EMOTIONS in
     * library/comic/pose-rules.ts; 'auto' returns the choice to the words).
     * Returns the panel's group id (the whole panel moves as one), or null if the
     * script has no usable dialogue.
     */
    createComicPanel(
        script: string | Array<{ speaker: string; text: string }>,
        opts?: {
            x?: number; y?: number; figureHeight?: number; frame?: boolean;
            monochrome?: boolean; fontSize?: number;
            variants?: Record<string, 'male' | 'female' | 'boy' | 'girl'>;
            emotions?: Record<string, string>;
        },
    ) {
        return createComicPanel(script, opts);
    },

    /**
     * Generate a multi-panel comic strip from a longer script.
     *
     *   api.createComicStrip("Alice: Hi Bob!\nBob: Hey!\nAlice: Ship it?\nBob: YES!")
     *
     * The script is split into panels the way Comic Chat did it — chiefly "one balloon
     * per character per panel", so a speaker taking another turn starts the next panel.
     * Panels lay out left-to-right and wrap into rows. Takes every createComicPanel
     * option plus `columns` (panels per row, default up to 3) and `panelGap` (default 32).
     * Returns the strip's group id, or null if the script has no usable dialogue.
     */
    createComicStrip(
        script: string | Array<{ speaker: string; text: string }>,
        opts?: {
            x?: number; y?: number; figureHeight?: number; frame?: boolean;
            monochrome?: boolean; fontSize?: number; columns?: number; panelGap?: number;
            variants?: Record<string, 'male' | 'female' | 'boy' | 'girl'>;
            emotions?: Record<string, string>;
        },
    ) {
        return createComicStrip(script, opts);
    },

    // Stick-figure library (drawify-style editable figures)
    /** Insert a stick figure by id (e.g. "daily-waving") as one editable, recolourable
     *  group. Omit x/y to drop it in the middle of the visible drawing area. Returns the new element ids. */
    insertStickFigure(assetId: string, opts?: { x?: number; y?: number; targetWidth?: number; face?: string; eyes?: string; brows?: string; mouth?: string; accent?: string; hair?: string; hairColor?: string; headFill?: boolean; trousers?: string; trouserColor?: string; shoes?: string; shoeColor?: string; top?: string; topColor?: string; neck?: string; neckColor?: string }) {
        return insertStickFigure(assetId, opts as any);
    },
    /** List stick-figure assets (id/name/category/tags), optionally filtered by category. */
    listStickFigures(category?: string) {
        const assets = category
            ? getStickAssetsByCategory(category as any)
            : getAllStickAssets();
        return assets.map(a => ({ id: a.id, name: a.name, category: a.category, tags: a.tags }));
    },
    /** List stick-figure categories (id + name). */
    listStickFigureCategories() {
        return STICK_CATEGORIES.map(c => ({ id: c.id, name: c.name }));
    },
    /** Recolour stick-figure parts by semantic role among `ids` (default: current
     *  selection). `outline` recolours every part's stroke; `accent` recolours the
     *  fill of accent (colourful prop) parts. Returns the number of parts changed. */
    recolorStickFigure(colors: { outline?: string; accent?: string; hair?: string }, ids?: string[]) {
        return recolorStickFigure(ids ?? [...store.selection], colors);
    },
    /** Show/hide the Stick Figures library panel. */
    toggleStickFigurePanel(visible?: boolean) { toggleStickFigurePanel(visible); },

    // Faces & hair
    /** List the available expressions (id + name), e.g. happy / sad / laughing / crying / love. */
    listStickFaces() { return FACE_STYLES.map(f => ({ id: f.id, name: f.name })); },
    /**
     * The parts an expression is built from, for setting one on its own with
     * `setStickFace({ brows: 'angry' })`. Each list is id + name; `accent` holds marks
     * that sit on the face (blush, tears, sweat, Zzz).
     */
    listStickFaceParts() {
        const ls = (l: { id: string; name: string }[]) => l.map(x => ({ id: x.id, name: x.name }));
        return { eyes: ls(EYE_STYLES), brows: ls(BROW_STYLES), mouth: ls(MOUTH_STYLES), accent: ls(ACCENT_STYLES) };
    },
    /** List the available hair styles (id + name), e.g. short / bun / pigtails. */
    listStickHairStyles() { return HAIR_STYLES.map(h => ({ id: h.id, name: h.name })); },
    /** List the available trouser styles (id + name), e.g. straight / baggy / skirt. */
    listStickTrousers() { return TROUSER_STYLES.map(t => ({ id: t.id, name: t.name })); },
    /** List the available shoe styles (id + name), e.g. shoes / boots / sneakers. */
    listStickShoes() { return SHOE_STYLES.map(sh => ({ id: sh.id, name: sh.name })); },
    /** List the available tops (id + name), e.g. tshirt / jacket / hoodie. */
    listStickTops() { return TOP_STYLES.map(t => ({ id: t.id, name: t.name })); },
    /** List the available neckwear (id + name): tie / bowtie / scarf. */
    listStickNeckwear() { return NECK_STYLES.map(n => ({ id: n.id, name: n.name })); },
    /**
     * Set the face / hair of the given (or selected) figures — dropped library
     * figures AND animated rigs. Omitted fields are left alone, so you can change
     * hair without touching the expression. Returns the number of figures changed.
     *
     * Dropped figures regenerate their face from the head part's current bounding
     * box, so this works after a figure has been moved, scaled or ungrouped.
     *
     * Also carries clothing — trousers and shoes are derived from the figure's LEG
     * polylines, so they follow whatever pose it is in.
     *
     * `setStickFace({ face: 'happy', hair: 'bun', trousers: 'baggy', shoes: 'sneakers' })`
     *
     * Face parts override one feature of the expression: `eyes`, `brows`, `mouth`,
     * `accent` (see `listStickFaceParts`). `'auto'` clears an override. Choosing a new
     * `face` clears the overrides not given in the same call:
     * `setStickFace({ face: 'happy', brows: 'angry' })`.
     */
    setStickFace(
        opts: {
            face?: string; eyes?: string; brows?: string; mouth?: string; accent?: string;
            hair?: string; hairColor?: string; headFill?: boolean;
            trousers?: string; trouserColor?: string; shoes?: string; shoeColor?: string;
            top?: string; topColor?: string; neck?: string; neckColor?: string;
        },
        ids?: string[],
    ) {
        const target = ids ?? [...store.selection];
        return restyleStickFace(target, opts as any) + setAnimatedFigureFace(target, opts as any);
    },
    /** The face/hair the first selected (or given) figure currently wears, or null. */
    getStickFace(ids?: string[]) {
        const target = ids ?? [...store.selection];
        return stickFaceStateOf(target) ?? animatedFigureFaceState(target);
    },

    // Animated stick figures (procedural rig)
    /** List motion clip ids/names (idle/walk/wave/talk/point/jump). */
    listStickFigureClips() { return CLIP_LIST.map(c => ({ id: c.id, name: c.name })); },
    /** Insert an animated stick figure playing `clip`. Omit x/y to drop it in the middle of
     *  the visible drawing area. */
    insertAnimatedFigure(clip = 'walk', opts?: { x?: number; y?: number; width?: number; facing?: 1 | -1; speed?: number; blink?: boolean; talk?: 'auto' | 'on' | 'off'; face?: string; eyes?: string; brows?: string; mouth?: string; accent?: string; hair?: string; hairColor?: string; headFill?: boolean; trousers?: string; trouserColor?: string; shoes?: string; shoeColor?: string; top?: string; topColor?: string; neck?: string; neckColor?: string }) {
        return insertAnimatedFigure(clip, opts as any);
    },
    /** Change the motion clip of the given (or selected) animated figures. */
    setAnimatedFigureClip(clip: string, ids?: string[]) { setAnimatedFigureClip(ids ?? [...store.selection], clip); },
    /** Play/pause the given (or selected) animated figures (toggles if `playing` omitted). */
    setAnimatedFigurePlaying(playing?: boolean, ids?: string[]) { setAnimatedFigurePlaying(ids ?? [...store.selection], playing); },
    /** Set the playback rate of the given (or selected) animated figures. 1 = authored
     *  speed; clamped to 0.05–8. Applies to in-place clips, action sequences AND
     *  path-following, so `speed` means the same thing everywhere. */
    setAnimatedFigureSpeed(speed: number, ids?: string[]) { return setAnimatedFigureSpeed(ids ?? [...store.selection], speed); },
    /** Seconds for one lap of the route, at speed 1×, for a path-following figure.
     *  Combine with `setAnimatedFigureSpeed` to scale it without re-timing the route. */
    setFigurePathDuration(dur: number, id?: string) { setFigurePathDuration(id ?? store.selection[0], dur); },
    /** Flip the facing (left/right) of the given (or selected) animated figures. */
    flipAnimatedFigure(ids?: string[]) { flipAnimatedFigure(ids ?? [...store.selection]); },
    /** Bake the current frame of an animated figure to editable path elements. */
    bakeAnimatedFigure(id?: string) { return bakeAnimatedFigure(id ?? store.selection[0]); },
    /** Make an animated figure walk along a path element over `dur` seconds (loops, auto-faces). */
    attachFigureToPath(figureId: string, pathId: string, opts?: { dur?: number; loop?: boolean; autoFace?: boolean }) {
        return attachFigureToPath(figureId, pathId, opts);
    },
    /** Stop a figure following its path (it animates in place again). */
    detachFigurePath(id?: string) { detachFigurePath(id ?? store.selection[0]); },
    /** Set a timed action sequence on a figure, e.g. [{clip:'walk',dur:3},{clip:'wave',dur:2}] (loops). Empty clears it. */
    setFigureSequence(steps: { clip: string; dur: number }[], id?: string) { setFigureSequence(id ?? store.selection[0], steps); },

    // Faces over time (animated figures)
    /** Blink now and then while playing. Toggles when `on` is omitted. New figures blink. */
    setFigureBlink(on?: boolean, ids?: string[]) { return setFigureBlink(ids ?? [...store.selection], on); },
    /** Talking mouth: `'auto'` (while the Talk motion plays, the default), `'on'` or `'off'`. */
    setFigureTalking(mode: 'auto' | 'on' | 'off', ids?: string[]) { return setFigureTalk(ids ?? [...store.selection], mode); },
    /**
     * Change a figure's expression at scene time `t` (seconds), on the Scene Timeline.
     * The face switches at `t` and holds until the next key; before the first key the
     * figure wears its own face. A key within 50 ms of `t` is replaced. Takes an
     * expression and/or parts, like `setStickFace`. Returns the figure's keys.
     *
     * @example Yappy.addFigureExpression(2, { face: 'surprised' }, id)
     */
    addFigureExpression(t: number, choice: { face?: string; eyes?: string; brows?: string; mouth?: string; accent?: string }, id?: string) {
        const fid = id ?? store.selection.find(s => store.elements.some(e => e.id === s && e.type === 'stickRig'));
        return fid ? addFigureFaceKey(fid, t, choice as any) : [];
    },
    /** Replace all of a figure's expression keys (`[]` clears them). */
    setFigureExpressions(keys: { t: number; face?: string; eyes?: string; brows?: string; mouth?: string; accent?: string }[], id?: string) {
        const fid = id ?? store.selection.find(s => store.elements.some(e => e.id === s && e.type === 'stickRig'));
        if (fid) setFigureFaceKeys(fid, keys as any);
    },
    /** A figure's expression keys, in time order. */
    getFigureExpressions(id?: string) {
        const fid = id ?? store.selection.find(s => store.elements.some(e => e.id === s && e.type === 'stickRig'));
        return fid ? getFigureFaceKeys(fid) : [];
    },
    /** Remove the expression key at `index` (time order). */
    removeFigureExpression(index: number, id?: string) {
        const fid = id ?? store.selection.find(s => store.elements.some(e => e.id === s && e.type === 'stickRig'));
        if (fid) removeFigureFaceKey(fid, index);
    },
    /** Record the live canvas (animations included) to a video that auto-downloads.
     *  Pass `seconds` to auto-stop; otherwise call stopRecording(). */
    recordAnimation(seconds?: number, format: 'webm' | 'mp4' = 'webm') {
        setRequestRecording({ start: true, format });
        if (seconds && seconds > 0) setTimeout(() => setRequestRecording({ start: false }), seconds * 1000);
    },
    /** Stop an in-progress canvas recording (saves + downloads the file). */
    stopRecording() { setRequestRecording({ start: false }); },
    /** Export the ACTIVE page as a video (offline render — framed to the page, at its
     *  own resolution, animations included; no workspace chrome). Downloads when done.
     *  `seconds` defaults to 5; format defaults to 'mp4' (H.264). */
    async exportVideo(seconds = 5, format: 'webm' | 'mp4' = 'mp4') {
        const m = await import('./utils/recording-manager');
        return m.exportPageVideo({ seconds, format });
    },
    /**
     * The world-space box `renderFrame` draws by default: the active page in a paged
     * document (slides, design, animation), otherwise the content plus `padding`. With
     * `seconds`, the content box is the union over that much animation, so something
     * that moves stays in frame. Null when there is nothing to draw.
     */
    getFrameRegion(options: { seconds?: number; padding?: number; background?: string } = {}): FrameRegionInfo | null {
        const slide = isPagedDocType(store.docType) ? store.slides[store.activeSlideIndex] : undefined;
        if (slide && slide.dimensions.width && slide.dimensions.height) {
            return { x: slide.spatialPosition.x, y: slide.spatialPosition.y, width: slide.dimensions.width, height: slide.dimensions.height, page: store.activeSlideIndex };
        }
        const b = animatedContentBounds(Math.max(0, options.seconds ?? 0));
        if (!b) return null;
        const pad = Math.max(0, options.padding ?? 20);
        return { x: b.x - pad, y: b.y - pad, width: b.width + pad * 2, height: b.height + pad * 2, background: options.background ?? '#ffffff' };
    },
    /**
     * How long the document's animation runs, in seconds: the marked in/out range of an
     * animation document, otherwise the last keyframe of the composition (which is what
     * `Yappy.scene` writes). 0 when nothing is timed — looping motion such as orbit, spin
     * or an expression track has no end, so pass a length for those.
     */
    getAnimationDuration(): number {
        const tl = store.animTimeline;
        if (store.docType === 'animation' && tl && tl.fps > 0) {
            const [lo, hi] = playbackRange(tl);
            return (hi - lo + 1) / tl.fps;
        }
        let end = 0;
        for (const track of store.compositionTracks) {
            for (const key of track.keys ?? []) if (Number.isFinite(key.t)) end = Math.max(end, key.t);
        }
        // Figures are timed when they run a sequence, walk a path or change expression.
        // A figure that only loops one clip is not, like orbit or spin.
        for (const el of store.elements) {
            const r = el.type === 'stickRig' ? el.stickRig : null;
            if (r && (r.sequence?.length || r.path || r.faceKeys?.length)) end = Math.max(end, figureTrackSeconds(el));
        }
        return end;
    },
    /**
     * Render one frame at `seconds` into the animation and return it as a PNG (or JPEG)
     * data URL. Deterministic: the time is absolute, so frames can be rendered in any
     * order at any speed — this is what the `npm run render` CLI assembles into GIF/MP4.
     * `region` defaults to `getFrameRegion()`; `scale` is pixels per canvas unit
     * (default 1, capped at a 16384 px edge). Never downloads anything.
     *
     * @example const png = await Yappy.renderFrame(1.5, { scale: 2 })
     */
    async renderFrame(seconds = 0, options: { region?: FrameRegionInfo; scale?: number; background?: string; format?: 'png' | 'jpeg'; quality?: number } = {}): Promise<string | null> {
        const region = options.region ?? YappyAPI.getFrameRegion({ background: options.background });
        if (!region || !(region.width > 0) || !(region.height > 0)) return null;
        const slide = region.page != null ? store.slides[region.page] ?? null : null;
        const k = Math.max(0.01, Math.min(options.scale ?? 1, 16384 / Math.max(region.width, region.height)));
        const bg = options.background ?? region.background;
        return renderRegionFrame({ ...region, background: bg }, k, Math.max(0, seconds) * 1000, {
            slide, mime: options.format === 'jpeg' ? 'image/jpeg' : 'image/png', quality: options.quality,
        });
    },
    /**
     * Render `seconds` of animation to a looping GIF, frame by frame at exact times, and
     * return its bytes (nothing is downloaded). Same `region`/`scale`/`background` as
     * `renderFrame`; the default scale keeps the long side at most 960 px. `fps` 1–50,
     * default 15 (GIF timing is in 10 ms steps, so it is rounded to that grid).
     */
    async renderGif(seconds = 5, options: { region?: FrameRegionInfo; scale?: number; fps?: number; background?: string } = {}): Promise<Uint8Array | null> {
        const region = options.region ?? YappyAPI.getFrameRegion({ seconds, background: options.background });
        if (!region || !(region.width > 0) || !(region.height > 0)) return null;
        const slide = region.page != null ? store.slides[region.page] ?? null : null;
        const longSide = Math.max(region.width, region.height);
        const k = Math.max(0.01, Math.min(options.scale ?? Math.min(1, 960 / longSide), 16384 / longSide));
        return renderRegionGif({ ...region, background: options.background ?? region.background }, k, seconds, options.fps ?? 15, slide);
    },
    /** Export the ACTIVE page as an infinitely-looping animated GIF (offline render,
     *  framed to the page, long side capped at 960). `fps` defaults to 12. */
    async exportGif(seconds = 5, fps = 12) {
        const m = await import('./utils/recording-manager');
        return m.exportPageGif({ seconds, fps });
    },
    /** Capture the LIVE canvas to a looping GIF for a fixed number of seconds, then
     *  download it. Unlike `exportGif` (which renders one page offline) this records
     *  what's on screen — slide changes, ink and laser pointer included — so it's the
     *  one that works while presenting and on an infinite canvas. Fixed-length by
     *  design: a GIF loops forever with no controls, so the duration has to be chosen
     *  up front to land a clean seam. `seconds` 1–30, `fps` 5–30 (default 12). */
    async captureGif(seconds = 5, fps = 12) {
        const m = await import('./utils/recording-manager');
        return m.recordCanvasGif({ seconds, fps });
    },
    /** Start an open-ended live GIF capture; call `stopGifCapture()` to finish and
     *  download. Resolves once the file is written. Auto-stops at 60s. */
    async startGifCapture(fps = 12) {
        const m = await import('./utils/recording-manager');
        return m.startCanvasGif({ fps });
    },
    /** Stop the running live GIF capture and download the file. */
    async stopGifCapture() { const m = await import('./utils/recording-manager'); m.stopCanvasGif(); },
    /** True while a live GIF capture is running. */
    isCapturingGif() { return gifCapturingSignal(); },
    /** Show/hide the Scene Timeline (play & scrub all animated figures together). */
    toggleSceneTimeline(visible?: boolean) { toggleSceneTimeline(visible); },
    /** Show/hide the Keyframes dope-sheet (After-Effects–class per-property timeline for the selected element). */
    toggleKeyframePanel(visible?: boolean) { toggleKeyframePanel(visible); },
    /** Play/pause the scene timeline. */
    playScene(playing?: boolean) { setStore('storyPlaying', playing ?? !store.storyPlaying); },
    /** Move the scene playhead to `seconds` (pauses playback). */
    seekScene(seconds: number) { setStore({ storyTime: Math.max(0, seconds), storyPlaying: false } as any); },

    // --- After-Effects–class absolute-time composition (Phase 0 spine) ---
    // Property tracks keyframed in absolute SECONDS, evaluated by
    // `evaluateCompositionAt(storyTime)` and rendered as transient overrides.
    // Open the Scene Timeline (`toggleSceneTimeline(true)`) then `seekScene(t)`
    // to scrub. See `docs/after-effects-plan.md`.
    /** Replace all composition tracks. */
    setCompositionTracks(tracks: PropertyTrack[]) { setStore('compositionTracks', tracks ?? []); },
    /** Get the current composition tracks. */
    getCompositionTracks(): PropertyTrack[] { return store.compositionTracks; },
    /** Remove every composition track. */
    clearComposition() { setStore('compositionTracks', []); },
    /**
     * Add (or update) a single keyframe on an element's property track at time `t`
     * seconds. Creates the track if absent; a key at the same `t` is replaced. Keys
     * stay sorted by time. `property`: 'x'|'y'|'width'|'height'|'opacity'|'angle'
     * (radians)|'backgroundColor'|'strokeColor'|…; colors interpolate as hex.
     */
    addKeyframe(elementId: string, property: string, t: number, value: number | string, easing?: EasingName) {
        setStore('compositionTracks', (tracks: PropertyTrack[]) => {
            const next = tracks.map(tr => ({ ...tr, keys: [...tr.keys] }));
            let track = next.find(tr => tr.elementId === elementId && tr.property === property);
            if (!track) { track = { elementId, property, keys: [] }; next.push(track); }
            const key: TimedKeyframe = { t, value, easing };
            const at = track.keys.findIndex(k => k.t === t);
            if (at >= 0) track.keys[at] = key; else track.keys.push(key);
            track.keys.sort((a, b) => a.t - b.t);
            return next;
        });
    },
    /** Evaluate the composition at time `t` seconds → map of elementId → property overrides
     *  (for inspection/testing). Reflects transform parenting when present — i.e. the same
     *  composed result the canvas renders. */
    evaluateComposition(t: number) {
        // tinyfly clips join exactly as they do on the canvas (before parenting).
        const clips = store.tinyflyClips.length ? evaluateTinyflyClips(t, store.tinyflyClips, store.elements) : undefined;
        const overrides = store.elements.some(e => e.transformParentId)
            ? resolveParentedPoses(store.elements, t, store.compositionTracks, clips)
            : withExtraOverrides(evaluateCompositionAt(t, store.compositionTracks), clips);
        resolveNestedOverrides(overrides, new Map(store.elements.map(e => [e.id, e])));
        return overrides;
    },

    // --- tinyfly clips (tinyfly animations inside the document) ----------------
    /**
     * Attach tinyfly animations (https://github.com/algorisys-oss/tinyfly) to shapes. A
     * clip is tinyfly's own timeline JSON plus which elements its targets drive; it plays
     * on the same playhead as keyframes (Scene Timeline), follows transform parenting,
     * saves with the document and exports to video/GIF. Values keep tinyfly's meaning:
     * `x`/`y` offset the shape, `rotate` adds degrees, `scale` scales about the centre,
     * `opacity` is 0–1. Supported: x, y, rotate, scale, scaleX, scaleY, opacity, fill,
     * stroke, strokeWidth, width, height, blur, text, and motion paths; springs and
     * staggers work. Other properties are reported and ignored.
     */
    tinyfly: {
        /** Resolves once the tinyfly engine has loaded (it is fetched on first use). */
        async ready(): Promise<void> { await ensureTinyflyEngine(); },

        /**
         * Add a clip. `definition` is a tinyfly TimelineDefinition (object or JSON string),
         * e.g. from the tinyfly editor's Export JSON or `timeline.toDefinition()`.
         * Targets bind by `bind` (target → element id), else to an element with that id,
         * else to an element with that name, else to the selected elements in order.
         * Returns the clip id plus what bound, what did not, and ignored properties.
         * With `requireMatch`, a definition whose targets match no shape is not added (id '').
         */
        async add(definition: TimelineDefinition | string, opts: { bind?: Record<string, string>; start?: number; name?: string; requireMatch?: boolean } = {}) {
            const file = readTinyflyFile(definition);
            // An Animation Document or Project also has a tracks array, so it is tested
            // first: its tracks point at shapes the file brings with it.
            if (file.kind !== 'timeline') {
                throw new Error('tinyfly: this is an Animation Document or Project, which brings its own shapes. Use Yappy.tinyfly.import to create them with the animation.');
            }
            await ensureTinyflyEngine();
            return addTinyflyClip(file.definition, opts);
        },

        /**
         * Import any tinyfly file. An Animation Document (tinyfly's More → Export
         * Animation Document) or a saved Project brings its shapes: they are created,
         * with the artboard centred on (`x`, `y`) or on the view, and the animation
         * drives them. A Project imports its active scene. A timeline-only file binds
         * to existing shapes, as `add` with `requireMatch` does. One undo step.
         * Returns `add`'s result plus the ids `created` and the element types `skipped`
         * (groups, symbols, audio, video).
         */
        async import(file: unknown, opts: { x?: number; y?: number; start?: number } = {}) {
            const read = readTinyflyFile(file);
            await ensureTinyflyEngine();
            if (read.kind === 'timeline') {
                return { ...addTinyflyClip(read.definition, { requireMatch: true, start: opts.start }), created: [] as string[], skipped: [] as string[], scenes: 1 };
            }
            const view = canvasCenterWorld() ?? { x: 0, y: 0 };
            const center = { x: opts.x ?? view.x, y: opts.y ?? view.y };
            const { dx, dy } = tinyflyPlacementOffset(read.canvas, read.elements, center);
            const created: string[] = [];
            const skipped: string[] = [];
            const bind: Record<string, string> = {};

            // Targets the file could not build must not fall back to what was selected before.
            setStore('selection', []);
            const result = YappyAPI.batch(() => {
                for (const el of read.elements) {
                    if (el.visible === false) continue; // tinyfly does not draw it either
                    const shape = tinyflyElementToShape(el, dx, dy);
                    const id = shape ? createTinyflyShape(shape) : null;
                    if (!id) { skipped.push(String(el.type ?? 'unknown')); continue; }
                    created.push(id);
                    // The editor binds tracks by name; a hand-wired timeline may use ids.
                    if (typeof el.name === 'string' && el.name && !(el.name in bind)) bind[el.name] = id;
                    if (typeof el.id === 'string' && el.id && !(el.id in bind)) bind[el.id] = id;
                }
                return addTinyflyClip(read.definition, { bind, start: opts.start, name: read.name });
            });
            if (created.length) YappyAPI.select(created);
            return { ...result, created, skipped, scenes: read.sceneCount };
        },

        /** Every clip in the document. */
        list(): TinyflyClip[] { return JSON.parse(JSON.stringify(store.tinyflyClips)); },

        /** Change a clip's name, start (seconds), enabled flag, bindings or definition. */
        update(id: string, patch: Partial<Pick<TinyflyClip, 'name' | 'start' | 'enabled' | 'bindings' | 'definition'>>): boolean {
            if (!store.tinyflyClips.some(c => c.id === id)) return false;
            pushToHistory();
            const clean = JSON.parse(JSON.stringify(patch));
            setStore('tinyflyClips', clips => clips.map(c => c.id === id ? { ...c, ...clean } : c));
            return true;
        },

        /** Remove a clip. */
        remove(id: string): boolean {
            if (!store.tinyflyClips.some(c => c.id === id)) return false;
            pushToHistory();
            setStore('tinyflyClips', clips => clips.filter(c => c.id !== id));
            return true;
        },

        /** A clip's tinyfly JSON, to take back into tinyfly. */
        toJSON(id: string): TimelineDefinition | null {
            const c = store.tinyflyClips.find(x => x.id === id);
            return c ? JSON.parse(JSON.stringify(c.definition)) : null;
        },

        /**
         * Replace a clip with ordinary keyframe tracks (sampled at `fps`), so it can be
         * edited in the Keyframes panel. Tracks for the same element and property are
         * replaced. An endless loop bakes one cycle. One undo step.
         */
        async bake(id: string, fps = 30): Promise<{ tracks: number } | null> {
            const c = store.tinyflyClips.find(x => x.id === id);
            if (!c) return null;
            await ensureTinyflyEngine();
            const baked = bakeTinyflyClip(JSON.parse(JSON.stringify(c)), store.elements, fps);
            const replaced = new Set(baked.map(t => `${t.elementId} ${t.property}`));
            pushToHistory();
            setStore('compositionTracks', tracks => [...tracks.filter(t => !replaced.has(`${t.elementId} ${t.property}`)), ...baked]);
            setStore('tinyflyClips', clips => clips.filter(x => x.id !== id));
            return { tracks: baked.length };
        },
    },

    // --- Scene script (manim-style sequencing over the composition engine) ------
    /**
     * Author an animation as a linear script instead of by absolute times.
     *
     * Each `play(...)` starts where the previous one ended and advances an internal
     * playhead — the same model as manim's `self.play(...)` / `self.wait(...)`. It
     * writes ordinary composition keyframes, so the Scene Timeline, Keyframes panel,
     * `evaluateComposition` and video export all work on the result unchanged.
     *
     * ```js
     * const dot = Yappy.createCircle(100, 300, 24, 24, { backgroundColor: '#ef4444' });
     * Yappy.scene.reset();
     * Yappy.scene.play(dot, { x: 600 }, { duration: 2 });   // 0s → 2s
     * Yappy.scene.wait(1);                                   // hold to 3s
     * Yappy.scene.play(dot, { opacity: 0 }, { duration: 0.5 });
     * Yappy.playScene(true);
     * ```
     * Open the Scene Timeline (`toggleSceneTimeline(true)`) to watch or scrub it.
     */
    scene: {
        /** Animate `to` from the current values, starting at the playhead. Returns the new playhead. */
        play(id: string, to: PlayTargets, options?: PlayOptions): number { return sceneScript.play(id, to, options); },
        /** Several elements over the same span (manim `AnimationGroup`). */
        playAll(specs: PlaySpec[], options?: PlayOptions): number { return sceneScript.playAll(specs, options); },
        /** One animation across many elements, offset by `lag` seconds (manim `LaggedStart`). */
        playLagged(ids: string[], to: PlayTargets, options?: PlayOptions & { lag?: number }): number {
            return sceneScript.playLagged(ids, to, options);
        },
        /** Hold the playhead — the gap reads as a hold, since a track keeps its last value. */
        wait(seconds?: number): number { return sceneScript.wait(seconds); },
        /** Current playhead position in seconds — also the scene's length so far. */
        at(): number { return sceneScript.at(); },
        /** Move the playhead without animating (to interleave hand-written keyframes). */
        seek(seconds: number): number { return sceneScript.seek(seconds); },
        /** Clear every composition track and rewind the playhead to 0. */
        reset(): void { sceneScript.reset(); },
    },

    /**
     * Drive a property from an **expression** in `t` (seconds) instead of keyframes —
     * the continuous, clock-driven case that keyframes can't express. This is the
     * practical 80% of manim's `ValueTracker` + `always_redraw`.
     *
     * `expr` is a JS expression body with `t` in scope, stored as a *string* so the
     * composition stays JSON-serialisable (it survives save/load and the embed bridge).
     * It replaces any keyframes on that (element, property) pair.
     *
     * ```js
     * Yappy.setExpression(dot, 'y', '300 + 120 * Math.sin(t * 3)');   // bobbing
     * Yappy.setExpression(dot, 'angle', 't * Math.PI');                // spinning
     * Yappy.clearExpression(dot, 'y');
     * ```
     * A body that throws or returns a non-finite number is skipped (the property keeps
     * its own value) and is not retried, so a typo can't spam the console every frame.
     */
    setExpression(elementId: string, property: string, expr: string) {
        setStore('compositionTracks', (tracks: PropertyTrack[]) => {
            const next = tracks.filter(tr => !(tr.elementId === elementId && tr.property === property));
            next.push({ elementId, property, keys: [], expr });
            return next;
        });
    },
    /** Remove an expression track (and any keys) for one property. */
    clearExpression(elementId: string, property: string) {
        setStore('compositionTracks', (tracks: PropertyTrack[]) =>
            tracks.filter(tr => !(tr.elementId === elementId && tr.property === property)));
    },

    // --- LaTeX typesetting ------------------------------------------------------
    /**
     * Typeset a LaTeX equation as **vector paths** — real maths notation (fraction bars,
     * integrals with limits, matrices, aligned derivations), not Unicode approximations.
     *
     * Async: MathJax (~1 MB) is loaded lazily on the first call and cached, so it never
     * touches the startup bundle. Returns the ids of the glyph paths, or `[]` on failure.
     *
     * ```js
     * const eq = await Yappy.tex(200, 200, 'e^{i\\pi} + 1 = 0', { fontSize: 48 });
     * Yappy.texPart(eq.groupId, 'π');   // just the pi -> ids, e.g. to recolour it
     * Yappy.scene.play(eq.ids[0], { opacity: 0 });
     * ```
     * Each glyph is an ordinary path element, so it animates, restyles and exports like
     * any other artwork. Symbols are addressable by their *rendered character* (`'π'`,
     * `'='`) or index — not by LaTeX source, which MathJax does not map back.
     */
    async tex(
        x: number,
        y: number,
        latex: string,
        options?: ElementOptions & { display?: boolean; fontSize?: number; group?: boolean },
    ): Promise<{ groupId: string; ids: string[]; parts: TexPart[] }> {
        const empty = { groupId: '', ids: [] as string[], parts: [] as TexPart[] };
        let rendered: Awaited<ReturnType<typeof renderTex>>;
        try {
            rendered = await renderTex(latex, { display: options?.display ?? true });
        } catch (err) {
            console.error(err);
            showToast(String((err as Error)?.message ?? 'Could not typeset that LaTeX'), 'error');
            return empty;
        }
        // fontSize maps to a target width: MathJax's viewBox is in ex units, so scaling by
        // the equation's own advance width keeps relative glyph sizes exact.
        const fontSize = options?.fontSize ?? 32;
        const exWidth = parseFloat(/width="([\d.]+)ex"/.exec(rendered.svg)?.[1] ?? '10');
        const targetWidth = exWidth * fontSize * 0.5;

        // Build the elements directly rather than via `importSvgToCanvas`: that shows an
        // "Imported N vector shapes" toast, which is right for a user dropping an SVG and
        // wrong for typesetting an equation.
        const groupId = generateId('texgrp');
        const built = svgToElements(rendered.svg, {
            x, y, targetWidth,
            overrides: {
                ...(options ?? {}),
                // MathJax paints glyphs with `currentColor`, which the importer resolves to
                // black. Honour an explicit colour, else use the default text colour.
                backgroundColor: options?.backgroundColor ?? options?.strokeColor ?? '#0f172a',
                strokeColor: 'transparent',
            } as Partial<DrawingElement>,
        });
        if (built.length === 0) return empty;

        const tagged = built.map(el => ({ ...el, texGroupId: groupId }));
        const ids = tagged.map(el => el.id);
        pushToHistory();
        batch(() => {
            setStore('elements', (prev: DrawingElement[]) => [...prev, ...tagged]);
            setStore('selection', ids);
        });
        bumpDirtyRevision();

        const parts: TexPart[] = rendered.parts
            .filter(p => p.index < ids.length)
            .map(p => ({ ...p, elementId: ids[p.index] }));
        // Grouped by default so the equation drags as one object; `ids`/`texPart` still
        // address the individual glyphs for recolouring and animation.
        if (options?.group !== false && ids.length > 1) groupSelected();
        return { groupId, ids, parts };
    },
    /**
     * Ids of the glyphs of a typeset equation matching `token` — a rendered character
     * (`'π'`, `'='`, `'2'`) or a 0-based index. Returns every match, so `texPart(eq, 'x')`
     * gives all the x's. This is the addressing manim spells `equation[R"\pi"]`.
     */
    texPart(groupId: string, token: string | number): string[] {
        const members = store.elements.filter(e => (e as { texGroupId?: string }).texGroupId === groupId);
        if (typeof token === 'number') {
            const hit = members[token];
            return hit ? [hit.id] : [];
        }
        return members.filter(e => (e as { texPart?: string }).texPart === token).map(e => e.id);
    },
    /**
     * Morph one typeset equation into another, matching symbols that appear in both —
     * manim's `TransformMatchingTex`. The single most recognisable maths-explainer move:
     * shared terms glide to their new positions while the rest cross-fades.
     *
     * Glyphs are paired by **rendered character**, in reading order, so repeated symbols
     * pair left-to-right (the first `x` of the source with the first `x` of the target).
     * Unmatched source glyphs fade out; unmatched target glyphs fade in.
     *
     * Schedules on the `Yappy.scene` playhead and advances it, so it sequences with
     * `scene.play`/`wait` like any other step. Create the target equation first — it is
     * held invisible until the morph runs.
     *
     * ```js
     * const a = await Yappy.tex(100, 100, 'a^2 + b^2 = c^2');
     * const b = await Yappy.tex(100, 100, 'c = \\sqrt{a^2 + b^2}');
     * Yappy.texTransform(a.groupId, b.groupId, { duration: 1.5 });
     * Yappy.playScene(true);
     * ```
     * Returns `{ matched, faded, introduced }` counts for inspection.
     */
    texTransform(
        fromGroupId: string,
        toGroupId: string,
        options?: { duration?: number; easing?: EasingName; fadeRatio?: number },
    ): { matched: number; faded: number; introduced: number } {
        const duration = options?.duration ?? 1;
        const easing = options?.easing;
        const glyphs = (gid: string) => store.elements
            .filter(e => (e as { texGroupId?: string }).texGroupId === gid)
            .map(e => ({ el: e, char: (e as { texPart?: string }).texPart ?? '' }));

        const src = glyphs(fromGroupId);
        const dst = glyphs(toGroupId);
        if (src.length === 0 || dst.length === 0) return { matched: 0, faded: 0, introduced: 0 };

        // Pair by character, in reading order — a queue per character so the Nth 'x' on
        // the left matches the Nth 'x' on the right rather than an arbitrary one.
        const pools = new Map<string, DrawingElement[]>();
        for (const d of dst) {
            if (!d.char) continue;
            const q = pools.get(d.char) ?? [];
            q.push(d.el);
            pools.set(d.char, q);
        }
        const pairs: { from: DrawingElement; to: DrawingElement }[] = [];
        const unmatchedSrc: DrawingElement[] = [];
        for (const s of src) {
            const q = s.char ? pools.get(s.char) : undefined;
            const hit = q && q.length ? q.shift()! : null;
            if (hit) pairs.push({ from: s.el, to: hit });
            else unmatchedSrc.push(s.el);
        }
        const matchedTargets = new Set(pairs.map(p => p.to.id));
        const unmatchedDst = dst.map(d => d.el).filter(e => !matchedTargets.has(e.id));

        const start = sceneScript.at();
        // Target starts hidden; matched targets stay hidden until the swap.
        for (const d of dst) updateElement(d.el.id, { opacity: 0 }, false);

        // Matched: glide the SOURCE glyph onto the target's pose, then swap the two
        // instantly at the end. They are coincident by then, so the swap is invisible —
        // and it leaves the target equation as the real result, ready to be morphed again.
        for (const { from, to } of pairs) {
            YappyAPI.addKeyframe(from.id, 'x', start, from.x, easing);
            YappyAPI.addKeyframe(from.id, 'y', start, from.y, easing);
            YappyAPI.addKeyframe(from.id, 'width', start, from.width, easing);
            YappyAPI.addKeyframe(from.id, 'height', start, from.height, easing);
            YappyAPI.addKeyframe(from.id, 'x', start + duration, to.x, easing);
            YappyAPI.addKeyframe(from.id, 'y', start + duration, to.y, easing);
            YappyAPI.addKeyframe(from.id, 'width', start + duration, to.width, easing);
            YappyAPI.addKeyframe(from.id, 'height', start + duration, to.height, easing);
            // Hard swap: hold each opacity, then step at the end (no crossfade ghosting).
            YappyAPI.addKeyframe(from.id, 'opacity', start, 100, easing);
            YappyAPI.addKeyframe(from.id, 'opacity', start + duration, 100, easing);
            YappyAPI.addKeyframe(from.id, 'opacity', start + duration + 0.001, 0, easing);
            YappyAPI.addKeyframe(to.id, 'opacity', start + duration, 0, easing);
            YappyAPI.addKeyframe(to.id, 'opacity', start + duration + 0.001, 100, easing);
        }

        // Unmatched fade out early / in late, so the morph reads as the main event.
        const fade = Math.max(0.01, duration * (options?.fadeRatio ?? 0.5));
        for (const el of unmatchedSrc) {
            YappyAPI.addKeyframe(el.id, 'opacity', start, el.opacity ?? 100, easing);
            YappyAPI.addKeyframe(el.id, 'opacity', start + fade, 0, easing);
        }
        for (const el of unmatchedDst) {
            YappyAPI.addKeyframe(el.id, 'opacity', start, 0, easing);
            YappyAPI.addKeyframe(el.id, 'opacity', start + duration - fade, 0, easing);
            YappyAPI.addKeyframe(el.id, 'opacity', start + duration, 100, easing);
        }

        sceneScript.seek(start + duration);
        return { matched: pairs.length, faded: unmatchedSrc.length, introduced: unmatchedDst.length };
    },
    /** Every glyph of a typeset equation, in reading order — for inspection and indexing. */
    texParts(groupId: string): { elementId: string; char: string }[] {
        return store.elements
            .filter(e => (e as { texGroupId?: string }).texGroupId === groupId)
            .map(e => ({ elementId: e.id, char: (e as { texPart?: string }).texPart ?? '' }));
    },

    // --- Plotting (coordinate systems + function graphs) ------------------------
    /**
     * Coordinate systems and function graphs — manim's `Axes` / `axes.get_graph(f)`.
     *
     * `axes()` returns a plain `AxesSpec` (no closures, so it crosses the embed bridge
     * and can be saved), which the other calls take as their first argument.
     *
     * ```js
     * const ax = Yappy.plot.axes({ xMin: -4, xMax: 4, yMin: -2, yMax: 2 });
     * Yappy.plot.graph(ax, Math.sin, { strokeColor: '#2563eb' });
     * Yappy.plot.graph(ax, 'Math.cos(x)', { strokeColor: '#ef4444' });  // string form
     * const p = Yappy.plot.point(ax, Math.PI / 2, 1);                   // → pixel {x, y}
     * ```
     */
    plot: {
        /** Draw a coordinate system (axis lines, ticks, labels). Returns its `AxesSpec`. */
        axes(options: AxesOptions = {}): AxesSpec {
            const base = resolveAxes(options);
            const color = options.color ?? '#94a3b8';
            const labelColor = options.labelColor ?? '#64748b';
            const fontSize = options.fontSize ?? 14;
            const step = options.step ?? 1;
            const showTicks = options.ticks ?? true;
            const showLabels = options.labels ?? true;
            const minor = options.minorTicks ?? true;
            const ids: string[] = [];
            const spec: AxesSpec = { ...base, elementIds: [] };
            const P = (x: number, y: number) => toPixel(spec, x, y);

            // Where each axis LINE sits. A linear axis crosses at 0 when 0 is in range;
            // otherwise (and always on a log axis, which has no zero) it runs along the
            // low edge, so the axes frame the data instead of floating off-screen.
            const xAxisY = base.yScale !== 'log' && base.yMin <= 0 && base.yMax >= 0 ? 0 : base.yMin;
            const yAxisX = base.xScale !== 'log' && base.xMin <= 0 && base.xMax >= 0 ? 0 : base.xMin;

            const x0 = P(base.xMin, xAxisY), x1 = P(base.xMax, xAxisY);
            ids.push(YappyAPI.createLine(x0.x, x0.y, x1.x, x1.y, { strokeColor: color, strokeWidth: 2 }));
            const y0 = P(yAxisX, base.yMin), y1 = P(yAxisX, base.yMax);
            ids.push(YappyAPI.createLine(y0.x, y0.y, y1.x, y1.y, { strokeColor: color, strokeWidth: 2 }));

            if (showTicks) {
                // X ticks
                const xt = base.xScale === 'log'
                    ? logTickValues(base.xMin, base.xMax, minor)
                    : tickValues(base.xMin, base.xMax, step).map(value => ({ value, major: true }));
                for (const { value, major } of xt) {
                    const p = P(value, xAxisY);
                    const len = major ? 5 : 3;
                    ids.push(YappyAPI.createLine(p.x, p.y - len, p.x, p.y + len, { strokeColor: color }));
                    if (showLabels && major) {
                        const text = formatTick(value);
                        ids.push(YappyAPI.createText(p.x - text.length * fontSize * 0.25, p.y + 9, text, { fontSize, strokeColor: labelColor }));
                    }
                }
                // Y ticks
                const yt = base.yScale === 'log'
                    ? logTickValues(base.yMin, base.yMax, minor)
                    : tickValues(base.yMin, base.yMax, step).map(value => ({ value, major: true }));
                for (const { value, major } of yt) {
                    const p = P(yAxisX, value);
                    const len = major ? 5 : 3;
                    ids.push(YappyAPI.createLine(p.x - len, p.y, p.x + len, p.y, { strokeColor: color }));
                    if (showLabels && major) {
                        const text = formatTick(value);
                        ids.push(YappyAPI.createText(p.x - fontSize * 0.6 - text.length * fontSize * 0.5, p.y - fontSize * 0.5, text, { fontSize, strokeColor: labelColor }));
                    }
                }
            }
            return { ...base, elementIds: ids };
        },
        /** Coordinates → pixels (manim's `c2p`). */
        point(axes: AxesSpec, x: number, y: number) { return toPixel(axes, x, y); },
        /** Pixels → coordinates. */
        coords(axes: AxesSpec, px: number, py: number) { return toCoords(axes, px, py); },
        /**
         * Plot `y = f(x)` across the axes' x-range (or `[from, to]`). `fn` may be a
         * function or a string body in `x`. Poles and domain errors split the curve
         * rather than drawing a spike. Returns the path element id (null if nothing
         * was finite).
         */
        graph(
            axes: AxesSpec,
            fn: PlotFn | string,
            options?: ElementOptions & { from?: number; to?: number; samples?: number },
        ): string | null {
            const runs = samplePoints(
                axes, toFn(fn),
                options?.from ?? axes.xMin, options?.to ?? axes.xMax,
                options?.samples ?? 240,
            );
            return plotRuns(runs, options);
        },
        /** Plot a parametric curve `(fx(t), fy(t))` over `[from, to]`. */
        parametric(
            axes: AxesSpec,
            fx: PlotFn | string,
            fy: PlotFn | string,
            options?: ElementOptions & { from?: number; to?: number; samples?: number },
        ): string | null {
            const runs = sampleParametric(
                axes, toFn(fx, 't'), toFn(fy, 't'),
                options?.from ?? 0, options?.to ?? Math.PI * 2,
                options?.samples ?? 240,
            );
            return plotRuns(runs, options);
        },
        /**
         * Draw a **vector field** — an arrow at each point of a grid, pointing along
         * `fn(x, y)`. Used for gradient flow, phase portraits and force diagrams.
         *
         * `fn` returns `[dx, dy]` in coordinate units, or you may pass two separate
         * scalar functions/strings in `x` and `y`. Arrow length is normalised so the
         * longest vector on the grid is `maxLength` units — otherwise one large vector
         * flattens everything else into invisible stubs.
         *
         * ```js
         * // rotational field
         * Yappy.plot.vectorField(ax, (x, y) => [-y, x], { step: 0.5 });
         * // gradient of x² + y² (string form)
         * Yappy.plot.vectorField(ax, '2*x', '2*y');
         * ```
         * Returns the arrow element ids.
         */
        vectorField(
            axes: AxesSpec,
            fx: VectorFn | string,
            fy?: VectorFn | string | (ElementOptions & VectorFieldOptions),
            options?: ElementOptions & VectorFieldOptions,
        ): string[] {
            // Overload: (axes, vecFn, options) or (axes, fxStr, fyStr, options)
            const twoFn = typeof fy === 'function' || typeof fy === 'string';
            const opts = (twoFn ? options : fy as (ElementOptions & VectorFieldOptions)) ?? {};
            const field = toVectorFn(fx, twoFn ? (fy as VectorFn | string) : undefined);

            const step = opts.step ?? 1;
            const samples: { px: number; py: number; dx: number; dy: number; mag: number }[] = [];
            let maxMag = 0;
            for (let gx = Math.ceil(axes.xMin / step) * step; gx <= axes.xMax + 1e-9; gx += step) {
                for (let gy = Math.ceil(axes.yMin / step) * step; gy <= axes.yMax + 1e-9; gy += step) {
                    let v: [number, number];
                    try { v = field(gx, gy); } catch { continue; }
                    if (!v || !Number.isFinite(v[0]) || !Number.isFinite(v[1])) continue;
                    const mag = Math.hypot(v[0], v[1]);
                    if (mag === 0) continue;
                    maxMag = Math.max(maxMag, mag);
                    const p = toPixel(axes, gx, gy);
                    samples.push({ px: p.x, py: p.y, dx: v[0], dy: v[1], mag });
                }
            }
            if (samples.length === 0 || maxMag === 0) return [];

            // Normalise so the strongest arrow is `maxLength` units long.
            const maxLength = opts.maxLength ?? step * 0.8;
            const ids: string[] = [];
            for (const s of samples) {
                const scale = (maxLength * (s.mag / maxMag)) / s.mag;
                // y flips: +y is up in coordinate space, down in pixels.
                const ex = s.px + s.dx * scale * axes.sx;
                const ey = s.py - s.dy * scale * axes.sy;
                if (Math.hypot(ex - s.px, ey - s.py) < 0.5) continue;   // too short to see
                const id = YappyAPI.createArrow(s.px, s.py, ex, ey, {
                    strokeColor: '#64748b', strokeWidth: 1.5, ...opts,
                });
                if (id) ids.push(id);
            }
            return ids;
        },
        /**
         * Draw a **polar grid** on the same axes: concentric circles every `ringStep`
         * units plus `spokes` radial lines. Complements `parametric` for polar curves
         * like `r = 1 + cos(θ)`. Returns the element ids.
         */
        polarGrid(
            axes: AxesSpec,
            options?: ElementOptions & { ringStep?: number; spokes?: number; maxRadius?: number },
        ): string[] {
            const ringStep = options?.ringStep ?? 1;
            const spokes = options?.spokes ?? 12;
            const maxR = options?.maxRadius
                ?? Math.min(Math.abs(axes.xMax), Math.abs(axes.xMin), Math.abs(axes.yMax), Math.abs(axes.yMin));
            const style: ElementOptions = { strokeColor: '#cbd5e1', strokeWidth: 1, backgroundColor: 'transparent', ...options };
            const ids: string[] = [];
            for (let r = ringStep; r <= maxR + 1e-9; r += ringStep) {
                const id = YappyAPI.plot.parametric(axes, (t: number) => r * Math.cos(t), (t: number) => r * Math.sin(t), { ...style, samples: 180 });
                if (id) ids.push(id);
            }
            for (let i = 0; i < spokes; i++) {
                const a = (i / spokes) * Math.PI * 2;
                const p0 = toPixel(axes, 0, 0);
                const p1 = toPixel(axes, maxR * Math.cos(a), maxR * Math.sin(a));
                ids.push(YappyAPI.createLine(p0.x, p0.y, p1.x, p1.y, style));
            }
            return ids;
        },
    },

    /**
     * Create a **null object** — an invisible transform holder (renders as a crosshair
     * gizmo, excluded from export) used purely as an animation parent. Set another
     * element's `transformParentId` to this id (or use the Keyframes panel's Parent
     * selector) so it inherits the null's animated position/rotation/scale. Returns the id.
     */
    createNull(x?: number, y?: number): string {
        const cx = x ?? 100;
        const cy = y ?? 100;
        const id = this.createElement('rectangle', cx - 20, cy - 20, 40, 40, { backgroundColor: 'transparent', strokeColor: 'transparent' });
        updateElement(id, { isNullObject: true, name: 'Null' } as any, false);
        this.setSelected([id]);
        return id;
    },
    /** Set (or clear, with null) an element's transform parent — it inherits the parent's animated transform. */
    setTransformParent(childId: string, parentId: string | null) { updateElement(childId, { transformParentId: parentId } as any, true); },

    /**
     * Create an **adjustment layer** — a rectangular region that applies a CSS filter
     * (blur/brightness/contrast/saturate/…) to everything rendered BENEATH it. Set the
     * filter fields (e.g. `filterBlur`, `filterBrightness`) via `updateElement`, or keyframe
     * them on the timeline. Returns the id. (Effect shows on-canvas + in presentation; not
     * yet applied in PNG/SVG export.)
     */
    createAdjustmentLayer(x?: number, y?: number, width = 320, height = 220, filters?: Record<string, number>) {
        const cx = x ?? 80, cy = y ?? 80;
        const id = this.createElement('rectangle', cx, cy, width, height, { backgroundColor: 'transparent', strokeColor: 'transparent' });
        updateElement(id, { isAdjustmentLayer: true, name: 'Adjustment', filterBlur: 6, ...(filters || {}) } as any, false);
        this.setSelected([id]);
        return id;
    },

    // --- Animation mode (Animate-class FRAME timeline, docType 'animation') ---
    // Distinct from the seconds-based composition above: integer frames at a
    // document fps, keyframes own element ids (the "cel" model), motion tweens
    // between matching elements, movie-clip symbols with nested timelines.
    // Layer/frame default to the active layer and the current playhead frame.
    anim: {
        /** Create a fresh animation document (fixed Stage + frame timeline). */
        newDocument(opts?: { width?: number; height?: number; fps?: number; frames?: number }) {
            const size = opts?.width && opts?.height ? { width: opts.width, height: opts.height } : undefined;
            resetToNewDocument('animation', size, { fps: opts?.fps, frameCount: opts?.frames });
        },
        /** The document's frame timeline (null outside animation mode). */
        timeline() { return store.animTimeline; },
        currentFrame(): number { return store.animCurrentFrame; },
        gotoFrame(frame: number) { animOps.gotoFrame(frame); },
        stepFrame(delta: number) { animOps.stepFrame(delta); },
        play() { animPlayback.playAnimation(); },
        pause() { animPlayback.pauseAnimation(); },
        stop() { animPlayback.stopAnimation(); },
        isPlaying(): boolean { return store.animPlaying; },
        setFps(fps: number) { animOps.setAnimFps(fps); },
        setFrameCount(frames: number) { animOps.setAnimFrameCount(frames); },
        /** F5 — lengthen the span under `frame`. */
        insertFrame(layerId?: string, frame?: number) { animOps.insertFrame(layerId ?? store.activeLayerId, frame ?? store.animCurrentFrame); },
        /** F6 — split the span, duplicating the previous cel (fresh ids, shared contentId). Returns the new element ids. */
        insertKeyframe(layerId?: string, frame?: number): string[] { return animOps.insertKeyframe(layerId ?? store.activeLayerId, frame ?? store.animCurrentFrame); },
        /** F7 — blank cel. */
        insertBlankKeyframe(layerId?: string, frame?: number) { animOps.insertBlankKeyframe(layerId ?? store.activeLayerId, frame ?? store.animCurrentFrame); },
        /** Shift+F6 — merge the keyframe back into the previous span. */
        clearKeyframe(layerId?: string, frame?: number) { animOps.clearKeyframe(layerId ?? store.activeLayerId, frame ?? store.animCurrentFrame); },
        /** Shift+F5 — delete one frame cell. */
        removeFrames(layerId?: string, frame?: number) { animOps.removeFrames(layerId ?? store.activeLayerId, frame ?? store.animCurrentFrame); },
        moveKeyframe(layerId: string, fromFrame: number, toFrame: number) { animOps.moveKeyframe(layerId, fromFrame, toFrame); },
        /** Tween the span leaving `frame`'s keyframe: 'motion' (pose), 'shape' (pose + outline morph), 'none' removes. */
        setTween(kind: 'none' | 'motion' | 'shape', layerId?: string, frame?: number) { animOps.setTween(layerId ?? store.activeLayerId, frame ?? store.animCurrentFrame, kind); },
        setFrameEasing(easing: EasingName, layerId?: string, frame?: number) { animOps.setFrameEase(layerId ?? store.activeLayerId, frame ?? store.animCurrentFrame, undefined, easing); },
        /** Custom bezier ease for the span (overrides the named easing). */
        setFrameEaseCurve(ease: import('./types/motion-types').BezierEase, layerId?: string, frame?: number) { animOps.setFrameEase(layerId ?? store.activeLayerId, frame ?? store.animCurrentFrame, ease); },
        /** Make the span's tween follow a line/path element's curve (null clears; orient rotates along it). */
        setFrameGuide(guideId: string | null, orient?: boolean, layerId?: string, frame?: number) { animOps.setFrameGuide(layerId ?? store.activeLayerId, frame ?? store.animCurrentFrame, guideId, orient); },
        setFrameLabel(label: string, layerId?: string, frame?: number) { animOps.setFrameLabel(layerId ?? store.activeLayerId, frame ?? store.animCurrentFrame, label); },
        setOnion(enabled: boolean, before?: number, after?: number) {
            setStore('animOnion', o => ({ enabled, before: before ?? o.before, after: after ?? o.after }));
        },
        toggleTimeline(visible?: boolean) { setStore('showAnimTimeline', v => visible ?? !v); },
        /** Element ids visible at the current playhead (the cel model's filter). */
        visibleIds(): string[] { return [...(animOps.animVisibleIds() ?? [])]; },
        /** Evaluate the timeline at `frame` (default playhead) → { visible, overrides } for inspection/testing. */
        evaluate(frame?: number) {
            const tl = store.animTimeline;
            if (!tl) return null;
            const ev = evaluateTimelineAt(frame ?? store.animCurrentFrame, tl, store.elements);
            return { visible: [...ev.visible], overrides: ev.overrides };
        },
        /** `state.elements` with the current frame's tween pose baked in — the geometry the
         *  canvas is actually DRAWING, and what every hit test uses. Outside a tween span this
         *  is the plain element list. */
        posedElements(): DrawingElement[] { return [...animOps.animPosedElements()]; },
        /** Split the motion span under the playhead so a direct edit has a cel to land on,
         *  holding the exact on-screen pose (what a handle drag does automatically). Returns
         *  oldId → newId; empty when the playhead is already on a keyframe, the span is held
         *  or shape-tweened, or none of `ids` is in it. */
        splitTweenAtPlayhead(ids?: string[]): Record<string, string> {
            return Object.fromEntries(animOps.splitTweenAtPlayhead(ids ?? store.selection));
        },
        /** Select a rectangle of cels in the grid — the block every frame op below acts on. */
        selectFrames(layerIds: string[], from: number, to?: number) {
            const a = Math.min(from, to ?? from);
            const b = Math.max(from, to ?? from);
            const frames: number[] = [];
            for (let f = a; f <= b; f++) frames.push(f);
            setStore('animFrameSelection', layerIds.length ? { layerIds: [...layerIds], frames } : null);
        },
        /** The selected block of cels, or null. */
        frameSelection() { return store.animFrameSelection; },
        /** Copy the selected cels onto the frame clipboard (element snapshots and all). */
        copyFrames(): boolean { return animOps.copyFrames(); },
        cutFrames(): boolean { return animOps.cutFrames(); },
        /** Paste the clipboard at `frame` (default playhead), OVERWRITING that range. */
        pasteFrames(frame?: number, layerIds?: string[]): boolean { return animOps.pasteFrames(frame, layerIds); },
        /** Copy the selection and drop the copy immediately after it. */
        duplicateFrames(): boolean { return animOps.duplicateFrames(); },
        /** Delete the selected frames, pulling later cels left. */
        deleteFrames(): boolean { return animOps.deleteFrames(); },
        /** Set the exposure of the selected cel(s), in frames. */
        setCelDuration(frames: number): boolean { return animOps.setCelDuration(frames); },
        /** Re-expose the selection as cels of `every` frames ("shoot this on twos"). */
        splitFrames(every: number): boolean { return animOps.splitFrames(every); },
        /** Drop a blank cel halfway through the selected span. */
        insertInbetween(): boolean { return animOps.insertInbetween(); },
        /** Default exposure of cels created by F6/F7 (2 = shoot on twos). A document setting. */
        setNewCelFrames(frames: number) { animOps.setNewCelFrames(frames); },
        /** Flip cel to cel (dir 1 = forward) — drawing to drawing, not frame to frame. */
        stepCel(dir: 1 | -1) { animOps.stepCel(dir); },
        stepMarker(dir: 1 | -1) { animOps.stepMarker(dir); },
        /** Ruler markers — named points that stay put when cels are retimed. */
        setMarker(name: string, frame?: number, color?: string) { animOps.setMarker(name, frame, color); },
        removeMarker(frame?: number) { animOps.removeMarker(frame); },
        markers() { return store.animTimeline?.markers ?? []; },
        /** Inclusive playback/export range; pass (null, null) to clear it. */
        setMarkRange(markIn: number | null, markOut: number | null) { animOps.setMarkRange(markIn, markOut); },
        /** The frames playback and export actually cover: [in, out]. */
        playRange(): [number, number] | null { return store.animTimeline ? playbackRange(store.animTimeline) : null; },
        /** Out of pegs — offset a cel's ONION GHOST without moving the drawing (null clears). */
        setPeg(peg: import('./types/anim-types').PegTransform | null, layerId?: string, frame?: number) {
            animOps.setPeg(layerId ?? store.activeLayerId, frame ?? store.animCurrentFrame, peg);
        },
        peg(layerId?: string, frame?: number) {
            const tl = store.animTimeline;
            return tl ? pegAt(tl, layerId ?? store.activeLayerId, frame ?? store.animCurrentFrame) : null;
        },
        /** Arm the canvas so a drag slides that cel's ghost (Alt rotates, Shift scales). */
        startPegEdit(layerId?: string, frame?: number) { animOps.startPegEdit(layerId ?? store.activeLayerId, frame ?? store.animCurrentFrame); },
        endPegEdit() { animOps.endPegEdit(); },
        resetAllPegs() { animOps.resetAllPegs(); },
        /** Add a built-in synth sound ('coin'|'jump'|'hit'|'powerup'|'explosion'|'blip'|'win'|'lose'|'click') on the audio row. Returns the clip id. */
        addSound(sfx: string, frame?: number): string | null { return animOps.addAudioClip({ name: sfx, sfx, frame }); },
        removeSound(id: string) { animOps.removeAudioClip(id); },
        moveSound(id: string, frame: number) { animOps.moveAudioClip(id, frame); },
        /** The audio row's clips. */
        sounds() { return store.animTimeline?.audio ?? []; },
        /** Frame action fired when playback reaches the keyframe: {kind:'stop'} | {kind:'goto',frame,play?} | {kind:'nextScene'} (null clears). */
        setFrameAction(action: import('./types/anim-types').FrameAction | null, layerId?: string, frame?: number) {
            animOps.setFrameAction(layerId ?? store.activeLayerId, frame ?? store.animCurrentFrame, action);
        },
        /** Camera keyframes (stage-local center + zoom, 1 = full stage): plays back as a zoom/pan move. */
        setCameraKey(key: { x: number; y: number; zoom: number; frame?: number; easing?: EasingName }) { animOps.setCameraKey(key); },
        setCameraKeyFromView() { animOps.setCameraKeyFromView(); },
        clearCameraKey(frame?: number) { animOps.clearCameraKey(frame); },
        camera() { return store.animTimeline?.camera ?? []; },
        /** Scenes (each slide is a scene with its own timeline). */
        addScene() { animOps.addAnimScene(); },
        setScene(index: number) { animOps.setActiveAnimScene(index); },
        deleteScene(index: number) { animOps.deleteAnimScene(index); },
        sceneCount(): number { return store.slides.length; },
        /** Load a built-in animation template ('bouncing-ball' | 'rocket-launch' | 'yappy-intro'). */
        async loadExample(name: 'bouncing-ball' | 'rocket-launch' | 'yappy-intro') {
            const m = await import('./templates/data/animations');
            const doc = name === 'bouncing-ball' ? m.buildBouncingBallDoc()
                : name === 'rocket-launch' ? m.buildRocketLaunchDoc()
                : m.buildYappyIntroDoc();
            loadDocument(doc);
        },
    },

    // --- Dimension annotations (precision-measurement Phase 5) ---
    // Persistent CAD-style dimension lines that attach to an element and auto-update
    // as it moves/resizes. Rendered as a world-space overlay; saved with the document.
    /** Add a dimension ('width' | 'height' | 'radius' | 'diameter' | 'angle' | 'length' | 'area')
     *  to an element (default the selection). Radius and diameter are for circles; 'length' and
     *  'area' label the outline's length and the area inside it. Returns its id. For a dimension
     *  between two points, use `addPointDimension`. */
    addDimension(targetId?: string, measure: DimensionMeasure = 'width', offset?: number) {
        const id = targetId ?? store.selection[0];
        return id ? storeAddDimension(id, measure, offset) : null;
    },
    /**
     * Add a dimension between two points of the drawing. A point on a shape's corner, edge or
     * centre stays attached to that shape as it moves, resizes and turns; pass `attach: false`
     * to keep both points where they are. `direction` is 'aligned' (straight between them,
     * the default), 'horizontal' or 'vertical'. `offset` is the gap to the dimension line in
     * world px; negative is the other side. Returns its id, or null when the points are the same.
     *
     *   Yappy.addPointDimension({ x: 0, y: 0 }, { x: 400, y: 0 }, { offset: -30 });
     */
    addPointDimension(a: { x: number; y: number }, b: { x: number; y: number },
        options: { direction?: DimensionDirection; offset?: number; attach?: boolean } = {}): string | null {
        const shapes = options.attach === false ? [] : store.elements.filter(e => layerVisible(e.layerId));
        return storeAddPointDimension(attachEnd({ x: a.x, y: a.y }, shapes), attachEnd({ x: b.x, y: b.y }, shapes),
            options.direction ?? 'aligned', options.offset ?? 24);
    },
    /** Move a dimension's line (`offset`, world px) or change how a two-point one measures
     *  (`direction`). One undo step. False when there is no such dimension. */
    updateDimension(id: string, patch: { offset?: number; direction?: DimensionDirection }): boolean {
        if (!store.dimensionAnnotations.some(d => d.id === id)) return false;
        const p: typeof patch = {};
        if (Number.isFinite(patch.offset)) p.offset = patch.offset;
        if (patch.direction) p.direction = patch.direction;
        if (!Object.keys(p).length) return false;
        pushToHistory();
        storeUpdateDimension(id, p);
        return true;
    },
    /** Remove a dimension annotation by id. */
    removeDimension(id: string) { storeRemoveDimension(id); },
    /** Remove every dimension attached to an element (default the selection). */
    removeDimensionsForTarget(targetId?: string) {
        const id = targetId ?? store.selection[0];
        if (id) storeRemoveDimensionsForTarget(id);
    },
    /** List all dimension annotations. */
    listDimensions() { return store.dimensionAnnotations; },
    /** What a dimension measures now: world px (px² for an area, degrees for an angle), before the
     *  drawing scale. Null when there is no such dimension. */
    getDimensionValue(id: string): number | null {
        const dim = store.dimensionAnnotations.find(d => d.id === id);
        if (!dim) return null;
        return resolveDimension(dim, i => store.elements.find(e => e.id === i))?.value ?? null;
    },
    /**
     * Measure-to-neighbor (the scripted form of Alt-hover). Returns the pixel-gap
     * dimension segments between two elements' bounding boxes: one per axis they're
     * separated on (side-by-side → 1, diagonal → 2, overlapping → 0). When
     * `includeArtboardEdges` is true, also appends element A's distance to each side
     * of its enclosing artboard (or the active page for paged docs). Read-only.
     */
    measureBetween(idA: string, idB: string, includeArtboardEdges = false) {
        const a = this.getElement(idA), b = this.getElement(idB);
        if (!a || !b) return [];
        const ra = { x: a.x, y: a.y, width: a.width, height: a.height };
        const rb = { x: b.x, y: b.y, width: b.width, height: b.height };
        let ab = null as { x: number; y: number; width: number; height: number } | null;
        if (includeArtboardEdges) {
            const cx = ra.x + ra.width / 2, cy = ra.y + ra.height / 2;
            if (store.artboards?.length) {
                const found = store.artboards.find(g => cx >= g.x && cx <= g.x + g.width && cy >= g.y && cy <= g.y + g.height);
                if (found) ab = { x: found.x, y: found.y, width: found.width, height: found.height };
            } else if (isPagedDocType(store.docType)) {
                const slide = store.slides?.[store.activeSlideIndex];
                if (slide) { const sp = slide.spatialPosition || { x: 0, y: 0 }; ab = { x: sp.x, y: sp.y, width: slide.dimensions.width, height: slide.dimensions.height }; }
            }
        }
        return getMeasureSegments(ra, rb, ab);
    },
    /**
     * Shape metrics (the Measure tool's single-selection readout, scripted):
     * `{ width, height, area, perimeter }` for one element, in world px, before the drawing
     * scale. Area and perimeter follow the real outline: rounded corners, curves, holes. An
     * open line has no area, and its perimeter is its length. Read-only.
     */
    measureShape(id: string) {
        const el = this.getElement(id);
        if (!el) return null;
        return measureElement(el);
    },
    /** Export the current scene as a self-contained HTML file (animated figures play in it). */
    async exportHtml(name = 'animation') { const m = await import('./utils/export-game'); return m.exportSceneAsHtml(name); },

    // AI assists (Canva-style; keys from AI Settings)
    /** Magic Write: transform text of the given (or selected) text elements. Modes: rewrite|shorten|expand|fix|custom. */
    async magicWrite(mode: 'rewrite' | 'shorten' | 'expand' | 'fix' | 'custom' = 'rewrite', instruction?: string, ids?: string[]) {
        const m = await import('./ai/canva-ai');
        return m.magicWrite(ids ?? [...store.selection], mode, instruction);
    },
    /** Generate an image from a prompt (OpenAI) and insert it on the active page. Returns the element id. */
    async generateImage(promptText: string, opts?: { size?: '1024x1024' | '1536x1024' | '1024x1536' }) {
        const m = await import('./ai/canva-ai');
        return m.generateImage(promptText, opts);
    },
    /** Remove the background of the selected (or given) image element via OpenAI image editing.
     *  Original pixels are preserved by default (AI output used only as an alpha mask);
     *  pass {preserveOriginal: false} to take the AI's regenerated image as-is. */
    async removeBackground(id?: string, opts?: { preserveOriginal?: boolean }) {
        const m = await import('./ai/canva-ai');
        return m.removeBackground(id, opts);
    },
    /** Generate a full design document from a text brief (any LLM provider):
     *  headline, subhead, bullets, CTA and palette laid out proportionally.
     *  Pass a preset id or {width, height} (default 1080×1080). */
    async generateDesign(promptText: string, size?: string | { width: number, height: number }) {
        const m = await import('./ai/design-generator');
        const resolved = typeof size === 'string' ? getPagePreset(size) : size;
        return m.generateDesign(promptText, resolved ? { width: resolved.width, height: resolved.height } : undefined);
    },
    /** Magic Edit: repaint the selected (or given) image per an instruction, e.g.
     *  "remove the person on the left" (OpenAI image edits). */
    async magicEditImage(instruction: string, id?: string) {
        const m = await import('./ai/canva-ai');
        return m.magicEditImage(id, instruction);
    },
    /** Replace Background: swap the background behind the subject of the selected
     *  (or given) image for a described scene, keeping the foreground untouched
     *  (OpenAI image edits). */
    async replaceBackground(description: string, id?: string) {
        const m = await import('./ai/canva-ai');
        return m.replaceBackground(id, description);
    },
    /** Magic Expand: outpaint the selected (or given) image — margins are fractions
     *  of the source size (default 0.25 each side). The element grows to match. */
    async expandImage(opts?: { left?: number; right?: number; top?: number; bottom?: number; prompt?: string }, id?: string) {
        const m = await import('./ai/canva-ai');
        return m.expandImage(id, opts);
    },

    // Font pairings
    /** List curated heading/body font pairings. */
    getFontPairings() { return FONT_PAIRINGS.map(p => ({ id: p.id, name: p.name, heading: p.heading.family, body: p.body.family })); },
    /** Apply a font pairing to all text elements (heading = 40px+/bold) and set the body font as default. */
    async applyFontPairing(id: string) { return applyFontPairing(id); },

    // Stock photos (Wikimedia Commons — openly licensed, no key needed)
    /** Search openly-licensed stock photos. Returns photo descriptors for insertStockPhoto. */
    async searchStockPhotos(query: string, page: number = 1) { return searchStockPhotos(query, page); },
    /** Insert a photo returned by searchStockPhotos, centered on the active page
     *  (or on `at`, a world-space point). Returns the element id. */
    async insertStockPhoto(photo: any, at?: { x: number; y: number }) { return insertStockPhoto(photo, at); },

    // Text effects
    /** List text-effect preset ids/names (none, shadow, lift, hollow, splice, outline, echo, neon, glitch, background). */
    getTextEffectPresets() { return TEXT_EFFECT_PRESETS.map(p => ({ id: p.id, name: p.name })); },
    /** Apply a text-effect preset to the given element ids (or the current selection). */
    applyTextEffect(presetId: string, ids?: string[]): number {
        const preset = getTextEffectPreset(presetId);
        if (!preset) return 0;
        const targets = (ids ?? store.selection)
            .map(id => store.elements.find(e => e.id === id))
            .filter((e): e is NonNullable<typeof e> => !!e && e.type === 'text');
        targets.forEach(el => updateElement(el.id, preset.patch(el)));
        return targets.length;
    },

    // Z-Order
    bringToFront(ids: string[]) { bringToFront(ids); },
    sendToBack(ids: string[]) { sendToBack(ids); },
    moveElementZIndex(id: string, direction: 'front' | 'back' | 'forward' | 'backward') { moveElementZIndex(id, direction); },
    /**
     * Step a whole selection one slot forward/backward (Ctrl+] / Ctrl+[).
     * Moves as a block — relative order kept, groups treated as one object,
     * stepping only past siblings on the same layer, one undo for the lot.
     */
    moveSelectionZIndex(ids: string[], direction: 'forward' | 'backward') { moveSelectionZIndex(ids, direction); },

    /**
     * Rasterize artwork into a single image element (Object ▸ Rasterize).
     * Replaces the sources in place — same layer, same stacking slot — unless
     * `keepSource` is set. Resolves to the new image element's id.
     * @param ids - elements to rasterize (default: current selection)
     * @param options - `scale` px per unit (default 2), `background` colour
     *                  (default transparent), `keepSource` to keep the vectors
     */
    rasterize(ids?: string[], options?: { scale?: number; background?: string; keepSource?: boolean }) {
        return rasterizeSelection(ids, options);
    },

    // Alignment & Distribution
    /**
     * Align the selection. `keyId` aligns to that object (it stays put). `artboardId` aligns
     * inside that artboard, as does `toggleAlignToArtboard(true)` (to the active artboard, or
     * the one under the selection); against an artboard a single object can be aligned.
     */
    alignSelectedElements(type: AlignmentType, keyId?: string, artboardId?: string) { alignSelectedElements(type, keyId, artboardId); },
    /**
     * Distribute so the chosen edge of each object is evenly spaced: `'center'` (default),
     * `'start'` (left/top) or `'end'` (right/bottom). The outer objects stay put; inside an
     * artboard (`artboardId`, or Align to artboard on) they go flush to its edges.
     */
    distributeSelectedElements(type: DistributionType, edge?: 'start' | 'center' | 'end', artboardId?: string) { distributeSelectedElements(type, edge, artboardId); },
    /**
     * Distribute by equal edge-to-edge spacing, or a fixed `gap` px between each. With a gap,
     * the key object stays put and the rest pack outward from it: `keyId`, else the
     * last-selected object while align-to-key is on, else the first object along the axis.
     * In the Pro Vector workspace, align and distribute measure the on-screen box (rotation
     * and drawn outline included), the same box its X/Y/W/H bar shows.
     */
    distributeSpacing(type: DistributionType, gap?: number, keyId?: string, artboardId?: string) { distributeSpacing(type, gap, keyId, artboardId); },
    /** Toggle align-to-key-object mode (key = last-selected element stays put). Turns Align to artboard off. */
    toggleAlignToKey(on?: boolean) { toggleAlignToKey(on); },
    /**
     * Toggle Align to artboard (Illustrator's "Align To: Artboard"): align, distribute and equal
     * spacing work inside the active artboard, or the one under the selection. Turns Align to key off.
     */
    toggleAlignToArtboard(on?: boolean) { toggleAlignToArtboard(on); },

    // --- Object tree (per-element visibility + display name) ---
    /**
     * Show or hide objects. Hidden objects are skipped by rendering,
     * hit-testing, area-select, the minimap and every export — so hiding one
     * also removes it from the selection. Accepts element ids or group ids.
     */
    setElementsVisible(ids: string[], visible: boolean) { setElementsVisible(ids, visible); },
    /** Flip one object's visibility (the object tree's eye button). */
    toggleElementVisible(id: string) { toggleElementVisible(id); },
    /** Un-hide every hidden object. */
    showAllElements() { showAllElements(); },
    /**
     * Set an object's DISPLAY name — what the object tree shows. Pass '' to
     * clear it and fall back to a derived label (its text, or its type).
     * Not to be confused with `renameElement`, which changes the element's
     * script-addressable `id`.
     */
    setElementName(id: string, name: string) { setElementName(id, name); },
    /**
     * Name a GROUP — what the object tree shows in place of "Group (n)". Pass the
     * group id (the value shared by its members' `groupIds`, as returned by
     * `groupSelected`), and '' to clear the name again.
     *
     * A group is not an element, so the name is stored on every current member
     * (`groupNames`, keyed by group id) and travels with them through save/load,
     * undo, duplication and copy-paste. Read it back with `getGroupName`.
     */
    setGroupName(groupId: string, name: string) { setGroupName(groupId, name); },
    /** The name given to a group, or undefined when it has none (tree shows "Group (n)"). */
    getGroupName(groupId: string): string | undefined {
        return groupNameOf(store.elements, groupId);
    },
    /**
     * Restack a block of objects immediately above or below another — what the
     * object tree's drag-to-reorder does. The ids move together in their
     * existing relative order, so a group keeps its internal stacking.
     */
    moveElementsNextTo(ids: string[], targetId: string, place: 'above' | 'below') { moveElementsNextTo(ids, targetId, place); },
    /** The label the object tree shows for an element (name → text → type). */
    elementLabel(id: string) {
        const el = store.elements.find(e => e.id === id);
        return el ? elementLabel(el) : '';
    },

    // --- Group isolation ("enter the group") ---
    /**
     * Step into a group so clicks, moves and align/distribute act on its members
     * individually instead of the group as a whole (double-click on canvas).
     * Pass an element id to enter the group containing it, or a group id
     * directly. Returns false if there's nothing deeper to enter.
     */
    enterGroup(idOrGroupId: string) { return enterGroupIsolation(idOrGroupId); },
    /** Leave one level of group isolation (Esc), re-selecting the group. */
    exitGroup() { exitGroupIsolation(); },
    /** Leave group isolation entirely. */
    exitAllGroups() { exitGroupIsolationAll(); },
    /** The current isolation path, outermost → innermost ([] when not inside a group). */
    get isolatedGroups() { return [...store.isolatedGroupIds]; },
    /** Blend: create `steps` interpolated copies between two objects (default 4). */
    blend(steps = 4, ids?: string[]) { blendShapes(ids, steps); },
    /** Blend along a spine: distribute `steps` interpolated copies of two shapes along a
     *  selected path/line (auto-oriented to the tangent). Selection = two shapes + one path. */
    blendAlongPath(steps = 8, orient = true, ids?: string[]) { return blendAlongPath(ids ?? [...store.selection], steps, orient); },
    /** Smooth (shape-morph) blend: interpolate two shapes' OUTLINES so one truly morphs into the
     *  other (circle → star), producing `steps` path elements. Selection = two shapes. */
    blendMorph(steps = 8, ids?: string[]) { return blendShapesMorph(ids ?? [...store.selection], steps); },
    /** Recolor Artwork: open the panel / remap a colour / shift the palette's HSL across the selection. */
    toggleRecolorPanel(visible?: boolean) { toggleRecolorPanel(visible); },
    getSelectionColors(ids?: string[]) { return getSelectionColors(ids); },
    /** Recolor: randomly re-order the selection's distinct colours (a derangement). */
    shuffleSelectionColors(ids?: string[]) { return shuffleSelectionColors(ids); },

    // ── Colour Guide: tints, harmonies, palette-from-image ──────────────────
    /** A light→dark ramp of tints & shades around a base colour. */
    generateTints(hex: string, steps = 4) { return generateTints(hex, steps); },
    /** A harmony palette (complementary/analogous/triadic/split-complementary/tetradic/monochromatic). */
    generateHarmony(hex: string, type: HarmonyType = 'complementary') { return generateHarmony(hex, type); },
    /** Extract dominant colours from an image (URL/dataURL, or an element id with a background image). */
    async extractImagePalette(source: string, count = 6): Promise<string[]> {
        const el = store.elements.find(e => e.id === source);
        const src = el?.backgroundImage || source;
        return extractImagePalette(src, count);
    },
    /** Recolour the selection's distinct colours onto a target palette (cycling). */
    applyPaletteToSelection(palette: string[], ids?: string[]) { return applyPaletteToSelection(palette, ids); },
    /** Apply a harmony built from `baseHex` to the selection in one call. */
    applyHarmonyToSelection(baseHex: string, type: HarmonyType = 'complementary', ids?: string[]) {
        return applyPaletteToSelection(generateHarmony(baseHex, type), ids);
    },
    /** Colour theme picker: pull a palette from an image and recolour the selection with it. */
    async recolorFromImage(source: string, count = 6, ids?: string[]): Promise<number> {
        const palette = await this.extractImagePalette(source, count);
        return applyPaletteToSelection(palette, ids);
    },
    recolorSelectionColor(from: string, to: string, ids?: string[]) { recolorSelectionColor(from, to, ids); },
    adjustSelectionColors(opts: { hue?: number; lightness?: number; saturation?: number }, ids?: string[]) { adjustSelectionColors(opts, ids); },
    /** Toggle the Measure tool (drag on canvas to read distance & angle). */
    toggleMeasure(active?: boolean) { toggleMeasure(active); },
    /** Toggle the Dimension tool (click two points, then where the line goes). */
    toggleDimensionTool(active?: boolean) { toggleDimensionTool(active); },
    /** Toggle the Shape Builder (drag across ≥2 selected shapes to merge / Alt-drag to delete). */
    toggleShapeBuilder(active?: boolean) { toggleShapeBuilder(active); },
    /**
     * Show/hide the floating Pathfinder strip (Unite / Subtract / Intersect / Exclude plus
     * the region row). Off by default: it appears on any 2+ selection, which is too routine
     * a state to earn a permanent panel over the artwork. Remembered across sessions.
     * The Ctrl+Alt+U/D/I/X shortcuts work regardless of this setting.
     */
    setShowPathfinderBar(visible: boolean) { setShowPathfinderBar(visible); },
    /** Toggle the Pathfinder strip; returns the new state. */
    togglePathfinderBar() { return togglePathfinderBar(); },
    /** Magic Wand — select every element sharing the reference's fill ('fill'|'stroke'|'both'). */
    /** Select › Same: match by fill/stroke/both, or fontFamily/fontSize/opacity/strokeWidth/type. */
    selectSimilar(refId?: string, match: 'fill' | 'stroke' | 'both' | 'fontFamily' | 'fontSize' | 'opacity' | 'strokeWidth' | 'type' = 'fill') { return selectSimilar(refId, match); },
    /**
     * Repeat on Similar: apply the last style edit (whatever Copy Style carries: colours, stroke,
     * font, opacity, effects…) to every other object of the same type that looked the way the
     * edited one did before it. One undo step. Returns the ids changed (`[]`, with a message, when
     * there is no style edit to repeat or nothing similar). Moves and resizes are not repeated.
     */
    repeatOnSimilar() { return repeatOnSimilar(); },
    /**
     * Selection groups (Ctrl+Shift+1–9 saves the selection, Shift+1–9 recalls it). `n` is 1–9.
     * Kept for the session only: not saved in the drawing, not part of undo. Recalling skips
     * objects that were deleted, locked or hidden since.
     */
    storeSelectionGroup(n: number, ids?: string[]) { return storeSelectionGroup(n, ids); },
    /** Add ids (default: the selection) to selection group `n`. Returns the group's size. */
    addToSelectionGroup(n: number, ids?: string[]) { return addToSelectionGroup(n, ids); },
    /** Select selection group `n`. Returns the ids selected. */
    recallSelectionGroup(n: number) { return recallSelectionGroup(n); },
    /** The selection groups that have members: `{ 1: [ids], 3: [ids] }`. */
    listSelectionGroups() { return listSelectionGroups(); },
    /** Forget selection group `n`, or every group. */
    clearSelectionGroups(n?: number) { clearSelectionGroups(n); },
    /** Distort & Transform — 'pucker'|'bloat'|'twirl'|'zigzag'|'crystallize'|'roughen' on the selection (amount 0..1). */
    /**
     * Distort & Transform. `params` are the dialog's parameters — pucker/bloat `{ amount: −100…100 }`
     * (%), twirl `{ angle }` (°), zig-zag `{ size, ridges }`, roughen `{ size, detail, seed }`,
     * crystallize `{ size, detail }` (size in px), plus `points: 'smooth' | 'corner'`. Missing values
     * use defaults sized to the shape. A bare number is the older 0–1 strength and still works.
     */
    distort(kind: 'pucker' | 'bloat' | 'twirl' | 'zigzag' | 'crystallize' | 'roughen', params: number | DistortParams = {}, ids?: string[]) { return applyDistort(ids ?? [...store.selection], kind, params); },
    /** Open the effect dialog (live preview, OK/Cancel) for a distort effect or 'scribble'. */
    openEffectDialog(kind: 'pucker' | 'bloat' | 'twirl' | 'zigzag' | 'crystallize' | 'roughen' | 'scribble', ids?: string[]) { openDistortDialog(kind, ids ?? [...store.selection]); },
    /** Toggle the Knife/Scissors cut tool (drag a line to slice, click a path to split). */
    toggleCutTool(active?: boolean) { toggleCutTool(active); },
    /** Toggle the Segment Delete tool (click a stretch of a line to remove it up to the crossings). */
    toggleSegmentDelete(active?: boolean) { toggleSegmentDelete(active); },
    /**
     * Segment Delete — remove the stretch of a line between the places where it crosses another
     * outline or itself (or an open end). A closed outline nothing crosses goes whole.
     *  • `{ at: {x, y} }` removes the stretch nearest that world point, within `tolerance`
     *    (world units, default 5 / zoom — five screen pixels);
     *  • `{ rect: {x, y, width, height} }` removes every stretch the box touches;
     *  • `{ stroke: [{x, y}, …] }` removes every stretch the stroke crosses.
     * Every visible object cuts; paths, lines, strokes and the basic shapes can lose stretches
     * (shapes become paths). A closed outline that loses a stretch opens; an object with nothing
     * left is deleted. Locked objects and hidden layers are left alone. One undo step.
     * Returns how many objects changed.
     */
    segmentDelete(target: { at: { x: number; y: number }; tolerance?: number } | { rect: { x: number; y: number; width: number; height: number } } | { stroke: { x: number; y: number }[] }): number {
        if ('at' in target) return segmentDeleteAt(target.at, target.tolerance ?? 5 / (store.viewState.scale || 1));
        if ('rect' in target) { const r = target.rect; return segmentDeleteInRect({ x0: Math.min(r.x, r.x + r.width), y0: Math.min(r.y, r.y + r.height), x1: Math.max(r.x, r.x + r.width), y1: Math.max(r.y, r.y + r.height) }); }
        return segmentDeleteAlongStroke(target.stroke);
    },
    /**
     * Knife — slice shapes along the line p0→p1 into pieces (targets default to selection / all crossed).
     * Filled shapes are divided along the line, each piece keeping the shape's own curves cut at the
     * exact crossings; open strokes are cut where the line crosses the curve as drawn (rotation,
     * flip and slant included). Returns the ids of the pieces.
     */
    knife(p0: { x: number; y: number }, p1: { x: number; y: number }, ids?: string[]) { return knifeCut(p0, p1, ids); },
    /**
     * Freehand Knife — cut along the path `points` (world coords, in drawing order), as a drag in
     * the cut tool does. A filled shape is divided only where the path goes right through it (a
     * loop drawn inside one cuts that piece out); open strokes are cut wherever the path crosses
     * them. Unlike `knife`, the cut is not extended past the ends. Returns the ids of the pieces.
     */
    knifePath(points: { x: number; y: number }[], ids?: string[]) { return knifeCutPath(points, ids); },
    /**
     * Scissors — split a path at the point of its drawn outline nearest `point` (world coords).
     * A closed path opens there; an open path becomes two. A compound path stays one compound
     * path with the cut ring opened, so its holes stay holes. With `snapRadius` (world units),
     * a cuttable anchor within that distance takes the cut instead. Returns the new ids.
     */
    splitPath(id: string, point: { x: number; y: number }, opts: { snapRadius?: number } = {}) { return splitPathAt(id, point, { snapRadius: opts.snapRadius }); },
    /** Toggle the Live Paint Bucket (click enclosed regions to fill them). */
    toggleLivePaint(active?: boolean) { toggleLivePaint(active); },
    /** Make a Live Paint group from shapes (default: selection) so regions can be bucket-filled. */
    makeLivePaint(ids?: string[]) { return makeLivePaint(ids ?? [...store.selection]); },
    /** Fill the enclosed Live Paint region at a world point with a colour (default: active fill). */
    livePaintFill(point: { x: number; y: number }, color?: string) { return livePaintFillAt(point, color); },
    /** Release a Live Paint group — region fills become plain shapes. */
    releaseLivePaint(groupId: string) { releaseLivePaint(groupId); },
    /** Live Paint Selection — the face under a world point (group, key, fillId). */
    livePaintFaceAt(point: { x: number; y: number }) { return livePaintFaceAt(point); },
    /** Clear the Live Paint face under a world point. */
    clearLivePaintFace(point: { x: number; y: number }) { return deleteLivePaintFaceAt(point); },
    /** Toggle the Width tool (drag across a path to vary its stroke width). */
    toggleWidthTool(active?: boolean) { toggleWidthTool(active); },
    /** Width tool — set a stroke-width point at parameter t (0..1) along an open path. */
    setWidthPoint(id: string, t: number, width: number) { return setWidthPoint(id, t, width); },
    /** Reset a path's variable width back to a uniform stroke. */
    clearWidthProfile(ids?: string[]) { clearWidthProfile(ids ?? [...store.selection]); },
    /**
     * Apply a named width profile to the selection: `'uniform' | 'bulge' | 'waist' |
     * 'taper-out' | 'taper-in' | 'chisel' | 'oval'`.
     *
     * Open paths only (a closed shape has no ribbon to build), and non-path shapes are
     * converted to a path first — the same rules as the Width tool, which writes the same
     * field. Multipliers never exceed 1, so a profile shapes a stroke without making it
     * heavier. Returns how many elements were changed.
     *
     * Widths are materialized ABSOLUTELY from each element's current `strokeWidth`, so a
     * later weight change doesn't rescale the profile — re-apply the preset to re-fit it.
     */
    setWidthProfile(preset: string, ids?: string[]) { return setWidthProfilePreset(ids ?? [...store.selection], preset); },
    /** The preset shared by the selection, `null` if they differ or were hand-edited. */
    getWidthProfile(ids?: string[]) { return getWidthProfilePreset(ids); },
    /** The available width profiles, with labels and hints. */
    get widthProfiles() { return WIDTH_PROFILES.map(({ id, label, hint }) => ({ id, label, hint })); },
    /** Vertical Type — toggle stacked text orientation and resize the box to fit (top→bottom,
     *  columns right→left). */
    setTextVertical(id: string, on?: boolean) { return setTextVertical(id, on); },
    /**
     * Find text in text objects, rich text, shape labels and UML class compartments. `scope`
     * 'page' (default) is the current page (the whole canvas when there are no pages); 'document'
     * is every page. Returns one hit per element and field with its match count:
     * `{ slideIndex, elementId, field, count, preview, locked }`.
     *
     *   Y.findText('Acme')                                  // this page, any case
     *   Y.findText('Acme', { matchCase: true, wholeWord: true }, 'document')
     */
    findText(query: string, options: { matchCase?: boolean; wholeWord?: boolean } = {}, scope: 'page' | 'document' = 'page') {
        return findInDocument(query, options, scope);
    },

    /**
     * Replace every match (see `findText`). Rich text keeps its formatting: the replacement takes
     * the look of the run the match starts in. Locked objects are left alone. One undo step.
     * Returns `{ replaced, elements, skippedLocked }`.
     */
    replaceText(query: string, replacement: string, options: { matchCase?: boolean; wholeWord?: boolean } = {}, scope: 'page' | 'document' = 'page') {
        return replaceAllInDocument(query, replacement, options, scope);
    },

    /** Fonts the text in scope uses, with how many objects use each, most used first. */
    listDocumentFonts(scope: 'page' | 'document' = 'document') {
        return listDocumentFonts(scope);
    },

    /** Swap one font for another everywhere in scope, rich-text runs and Touch Type letters included. One undo step. Returns the objects changed. */
    replaceFont(from: string, to: string, scope: 'page' | 'document' = 'document'): number {
        return replaceDocumentFont(from, to, scope);
    },

    /**
     * Fonts the open document uses that this browser can't draw (they show in a stand-in font):
     * `{ key, kind: 'google' | 'file' | 'unknown', name, count }`, most used first. Swap one with
     * `replaceFont(key, to)`. The Missing Fonts panel opens by itself after a load that has any.
     */
    listMissingFonts() { return listMissingFonts(); },

    /** Open the Missing Fonts panel. */
    openMissingFonts() { openMissingFonts(); },

    /**
     * Word and character counts over the text Find & Replace searches (text, rich text, shape
     * labels, UML compartments): `{ words, characters, charactersNoSpaces, paragraphs, objects }`
     * for the selection, the current page, or the whole document (default). Words are counted as
     * a word processor does, Japanese and Chinese included; characters are what you see (an emoji
     * is one), line breaks not included.
     */
    textStats(scope: 'selection' | 'page' | 'document' = 'document') { return textStatsIn(scope); },

    /** Open the Word count panel. */
    openWordCount() { openWordCount(); },

    /** Open the Glyphs panel (Ctrl+Alt+G): special characters to insert at the text cursor. */
    openGlyphs() { openGlyphs(); },

    /**
     * The Glyphs panel's characters, `{ ch, name, category }`; with a query, those matching it by
     * name words, the character itself, or a code point ("U+2192").
     */
    listGlyphs(query = '') { return (query ? searchGlyphs(query) : GLYPHS).map(g => ({ ...g })); },

    /**
     * Type `text` at the caret of the text being edited (as the Glyphs panel does), replacing any
     * selected text. Returns false when no text is being edited.
     */
    insertTextAtCursor(text: string): boolean { return insertIntoEditor(String(text ?? '')); },

    /** Open the Find & Replace panel (Ctrl+F / Ctrl+H). */
    openFindReplace(focus: 'find' | 'replace' = 'find') { openFindReplace(focus); },

    /**
     * Change Case: rewrite the text of `ids` (default: the selection) in Sentence case,
     * lowercase, UPPERCASE, Title Case or tOGGLE cASE. Rich-text formatting, per-letter
     * Touch Type and linked frames are kept; shape labels are changed too. One undo step.
     * Returns how many objects changed. (All Caps — capitals shown, typed text kept — is the
     * `allCaps` property instead.)
     */
    changeTextCase(mode: 'sentence' | 'lower' | 'upper' | 'title' | 'toggle', ids?: string[]) { return changeTextCase(mode, ids); },
    /** Touch Type — select & transform individual glyphs of a single-line text element. */
    toggleTouchType(active?: boolean) { toggleTouchType(active); },
    /** Type on Path — click a line/curve to flow text along it. */
    toggleTypeOnPath(active?: boolean) { toggleTypeOnPath(active); },
    /**
     * Flow text along a path-like element — a Pen path, line/arrow/curve, freehand stroke, or a
     * closed shape's outline (sets curvedText + containerText). `opts` sets the layout in the
     * same call: `{ align: 'center', offset: 0 }` centres it at the top of a circle;
     * `{ flip: true, align: 'center', offset: 0.5 }` puts it across the bottom, reading
     * left-to-right. `orientation` sets how each letter stands: 'rotate' (default, turns with the
     * path), 'upright' (stays vertical) or 'skew' (sides vertical, baseline leaning with the path).
     * Returns false when the id is unknown or the element can't carry text.
     */
    attachTextToPath(id: string, text: string, opts?: { align?: 'start' | 'center'; offset?: number; flip?: boolean; side?: 'on' | 'outside'; position?: 'outside' | 'center' | 'inside'; distance?: number; spacing?: number; orientation?: 'rotate' | 'upright' | 'skew' }): string | false {
        return attachTextToPath(id, text, opts);
    },
    /**
     * Text Shape presets. On plain text: put it on an 'arch', 'archDown', 'wave' or 'circle' of
     * its own, sized to fit, in the text's place (a Type-on-Path object). On an object a preset
     * made: redraw it as another preset, or 'none' to turn it back into plain text. Font, colour,
     * outline and spacing come along. One undo step; returns the new ids (selected).
     * @example const [arc] = Yappy.setTextPathPreset([textId], 'arch')
     */
    setTextPathPreset(ids: string | string[], preset: 'arch' | 'archDown' | 'wave' | 'circle' | 'none'): string[] {
        return applyTextPathPreset(Array.isArray(ids) ? ids : [ids], preset);
    },
    /**
     * Put text on a closed shape's outline as its own Type-on-Path object (Illustrator's model):
     * selectable by its letters, movable and strokable on its own, never coloured by the shape.
     * `text` defaults to the shape's label. Returns the new object's id, or null.
     * @example const t = Yappy.putTextOnOutline(circleId, 'BOSTON BREWING CO', { position: 'outside', distance: 12 })
     */
    putTextOnOutline(shapeId: string, text?: string, opts?: { align?: 'start' | 'center'; offset?: number; flip?: boolean; position?: 'outside' | 'center' | 'inside'; distance?: number; spacing?: number }) {
        return putTextOnOutline(shapeId, text, opts);
    },
    /** Move curved text that is still part of a shape (older documents) onto its own object,
     *  keeping its look. Defaults to the selection. Returns the new ids. */
    detachTextFromShape(ids?: string[]) { return detachTextFromShape(ids ?? [...store.selection]); },
    /**
     * The Type-on-Path object carrying a shape's outline text (its `textPathHostId` is the shape),
     * or undefined. The shape's Text controls in the Properties panel and quick toolbar read and
     * write this object, so `getElement(shapeId)` shows no label while this one holds the text.
     * @example const text = Yappy.textPathObjectOf(circleId); Yappy.updateElement(text.id, { fontSize: 32 })
     */
    textPathObjectOf(shapeId: string) { return textPathObjectOf(shapeId); },
    /** Exit all blocking tool-mode overlays. */
    exitAllToolModes() { exitAllToolModes(); },
    /** Set a per-glyph transform (dx, dy, scale, rot) and/or colour on a text element. */
    setCharTransform(id: string, idx: number, patch: { dx?: number; dy?: number; scale?: number; rot?: number; color?: string }) { setCharTransform(id, idx, patch, true); },
    /** Reset Touch Type transforms back to plain text. */
    clearCharTransforms(id: string) { clearCharTransforms(id); },
    /** Graph tool — set a chart's data values (bar/pie). */
    setChartData(id: string, values: number[], labels?: string[]) { setChartData(id, values, labels); },
    /** Symbolism brush — Illustrator symbol sub-tools over symbol instances. */
    toggleSymbolism(active?: boolean) { toggleSymbolism(active); },
    setSymbolismMode(mode: 'sizer'|'spinner'|'shifter'|'screener'|'stainer'|'styler') { setSymbolismMode(mode); },
    /** Apply a symbolism brush dab at a world point (radius, {dx,dy,alt}) to nearby instances. */
    symbolismBrush(mode: 'sizer'|'spinner'|'shifter'|'screener'|'stainer'|'styler', x: number, y: number, radius = 60, opts?: { dx?: number; dy?: number; alt?: boolean }) { return applySymbolism(mode, x, y, radius, opts); },
    /** Slice tool — drag a region to export it as PNG (or call exportRegion directly). */
    toggleSliceTool(active?: boolean) { toggleSliceTool(active); },
    /** Export an arbitrary world rectangle to PNG. */
    exportRegion(x: number, y: number, w: number, h: number, name = 'slice', scale = 2) { return exportRegion(x, y, w, h, name, scale, true); },
    /** Curvature tool — click points to fit a smooth curve through them. */
    toggleCurveTool(active?: boolean) { toggleCurveTool(active); },
    /** Create a smooth path through world points (Catmull-Rom → Bézier). */
    createCurvature(points: { x: number; y: number }[], closed = false) { return commitCurvature(points, closed); },
    /** Reshape tool — drag a path to bend it while pinning the endpoints. */
    toggleReshapeTool(active?: boolean) { toggleReshapeTool(active); },
    // ── Node tool (Vector Tools → Path → Nodes) ──
    /** Show every anchor of the selected path(s) and edit them directly. The Selection tool
     *  deliberately shows none — anchors belong to this tool (`N`, or double-click a path). */
    toggleNodeTool(active?: boolean) { toggleNodeTool(active); },
    /**
     * Bend one segment of a path, as dragging it with the Node tool does: the point at `t`
     * (0..1 along segment `segment`, which runs from anchor `segment` to the next) moves by
     * (dx, dy); the anchors stay and their handles on that segment change. `t` is kept within
     * 0.1..0.9. `sub` picks the subpath of a compound path. One undo step. Returns false if
     * the path or segment does not exist.
     */
    bendSegment(id: string, segment: number, dx: number, dy: number, t = 0.5, sub = 0): boolean {
        const el = store.elements.find(e => e.id === id);
        if (!el) return false;
        const base = editableSubpathsOf(el);
        const sp = base[sub];
        if (!sp || !Number.isInteger(segment) || segment < 0 || segment >= (sp.closed ? sp.anchors.length : sp.anchors.length - 1)) return false;
        pushHistoryStep();
        return bendGrabbedSegment({ id, sub, seg: segment, t, baseX: el.x, baseY: el.y, base }, dx, dy);
    },
    /**
     * Average or align the picked anchors (Illustrator's Object ▸ Path ▸ Average, Inkscape's node
     * align), as one undo step, measured as they appear on screen. `mode`: `'average'` (one
     * point), `'average-y'` (same Y), `'average-x'` (same X), or `'left' | 'center' | 'right' |
     * 'top' | 'middle' | 'bottom'`. False with fewer than two anchors or when nothing moved.
     */
    alignNodes(mode: 'average' | 'average-x' | 'average-y' | 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom'): boolean {
        return alignSelectedNodes(mode);
    },
    /** Replace the anchor selection. Refs are `{ id, sub, i }`. */
    setNodeSelection(refs: { id: string; sub: number; i: number }[]) { setNodeSelection(refs); },
    /** Every anchor of every path in the current element selection. */
    allNodesOfSelection() { return allNodesOfSelection(); },
    /** The selected paths' anchors in world space — `{ ref, x, y, kind }`. */
    getPathNodes() { return selectedPathNodes(); },
    /** Bezier handles of the selected nodes, world space — `{ h, x, y, ax, ay }`. */
    getNodeHandles() { return selectedNodeHandles(); },
    /** Move every selected anchor by the same delta (element-origin units). The arrow keys do this in the Node tool, by the nudge distances. */
    moveSelectedNodes(dx: number, dy: number) { return moveSelectedNodes(dx, dy, true); },
    /**
     * Scale the selected nodes (two or more) by (sx, sy) about their middle, or about
     * `origin` (world). Their handles scale with them; the rest of the path stays. One undo step.
     */
    scaleSelectedNodes(sx: number, sy: number = sx, origin?: { x: number; y: number }) {
        const f = selectedNodesFrame();
        if (!f || !Number.isFinite(sx) || !Number.isFinite(sy)) return false;
        const o = origin ?? { x: (f.x0 + f.x1) / 2, y: (f.y0 + f.y1) / 2 };
        return transformSelectedNodes(nodeScaleAbout(o.x, o.y, sx, sy));
    },
    /** Turn the selected nodes (two or more) by `degrees` (clockwise) about their middle, or `origin`. */
    rotateSelectedNodes(degrees: number, origin?: { x: number; y: number }) {
        const f = selectedNodesFrame();
        if (!f || !Number.isFinite(degrees)) return false;
        const o = origin ?? { x: (f.x0 + f.x1) / 2, y: (f.y0 + f.y1) / 2 };
        return transformSelectedNodes(nodeRotateAbout(o.x, o.y, degrees * Math.PI / 180));
    },
    /** Flip the selected nodes (two or more) about their middle: 'h' left↔right, 'v' top↔bottom. */
    flipSelectedNodes(dir: 'h' | 'v') { return flipSelectedNodes(dir); },
    /** Make the selected segments (both ends selected) straight lines or curves. One undo step. */
    setSelectedSegmentsKind(kind: 'line' | 'curve') { return setSelectedSegmentsKind(kind); },
    /** A node in the middle of each selected segment; the new nodes join the selection. */
    addNodesToSelectedSegments() { return addNodesToSelectedSegments(); },
    /** Delete the selected segments, keeping their nodes: the path opens or splits there. */
    deleteSelectedSegments() { return deleteSelectedSegments(); },
    /** The Node tool's transform frame: 'off', 'scale' (corners scale, sides stretch) or 'rotate' (corners turn, sides skew). */
    setNodeTransformMode(mode: 'off' | 'scale' | 'rotate') { setNodeTransformMode(mode); },
    getNodeTransformMode() { return nodeTransformMode(); },
    /** Make every selected anchor a corner or a smooth node. */
    setSelectedNodesKind(kind: 'corner' | 'smooth') { return setSelectedNodesKind(kind); },
    /** Delete every selected anchor (a subpath is never taken below 2). */
    deleteSelectedNodes() { return deleteSelectedNodes(); },
    /** Blob brush — paint filled strokes that union into one shape. */
    toggleBlobBrush(active?: boolean) { toggleBlobBrush(active); },
    /** Commit a blob stroke from world points (radius = half-thickness); merges same-colour overlaps. */
    blobStroke(points: { x: number; y: number }[], radius = 14) { return commitBlobStroke(points, radius); },
    /** Path eraser — drag along a path to erase a span of it. */
    togglePathEraser(active?: boolean) { togglePathEraser(active); },
    /**
     * Carve an eraser swath (world points, radius) out of overlapping shapes (destructive).
     * Filled shapes lose the swath's area (their own curves stay exact; the erased edge is fitted
     * with smooth curves); open strokes lose the stretch of curve inside it and stay open
     * strokes. Returns the ids of what is left of the touched shapes.
     */
    pathErase(points: { x: number; y: number }[], radius = 16) { return commitPathErase(points, radius); },
    /** Puppet Warp — drop pins, drag one to deform with the others anchored. */
    togglePuppetWarp(active?: boolean) { togglePuppetWarp(active); },
    /** Add a puppet pin at a world point (returns its index). */
    addPuppetPin(id: string, x: number, y: number) { return addPuppetPin(id, x, y); },
    /** Move puppet pin `idx` to a world point and re-deform the mesh. */
    movePuppetPin(id: string, idx: number, x: number, y: number) { movePuppetPin(id, idx, x, y, true); },
    /** Remove a puppet pin (omit idx to clear all pins + the warp). */
    removePuppetPin(id: string, idx?: number) { removePuppetPin(id, idx); },
    /** Perspective Grid overlay (1-, 2- or 3-point). */
    togglePerspectiveGrid(active?: boolean) { togglePerspectiveGrid(active); },
    /**
     * Configure the perspective grid. Geometry is in world coords; the rest are settings
     * (persisted across sessions).
     *   mode          1 | 2 | 3 — 1-point uses `leftVPx` as the single VP
     *   density       rays drawn per fan, 4–40 (display only; snapping is continuous)
     *   snap          soft-snap drawing to the perspective rays
     *   snapAngle     capture cone half-width in degrees
     *   snapStrength  0 = off, 1 = hard lock inside the cone, in between = proportional pull
     */
    setPerspectiveGrid(g: Partial<PerspectiveGrid>) { setPerspectiveGrid(g); },
    /** Current perspective grid config (null until the grid is first shown). */
    getPerspectiveGrid(): PerspectiveGrid | null { return store.perspectiveGrid; },
    /** Put the vanishing points and settings back to a fresh grid on the current viewport. */
    resetPerspectiveGrid() { resetPerspectiveGrid(); },
    /** Project selected shapes onto a perspective plane ('left'|'right'|'floor'). */
    projectToPlane(plane: 'left' | 'right' | 'floor', ids?: string[]) { return projectToPlane(ids ?? [...store.selection], plane); },
    /** Eyedropper: arm picking a style onto targets (default: selection); next canvas click on an object copies its style. */
    startEyedropper(targetIds?: string[]) { startEyedropper(targetIds); },
    /** Directly apply a source object's style to the armed targets. */
    /** Apply a sampled source's style to the eyedropper targets. colorOnly (Shift-click) samples just the fill colour. */
    applyEyedropperFrom(sourceId: string, colorOnly = false) { applyEyedropperFrom(sourceId, colorOnly); },

    /**
     * Paint the stroke with a gradient (Illustrator "gradient on stroke").
     * Pass `colors: [a, b]` for a quick 2-stop gradient or full `stops`.
     * Architectural/SVG render the true gradient; sketch strokes stay solid.
     */
    setStrokeGradient(
        opts: { type?: 'linear' | 'radial'; angle?: number; stops?: GradientStop[]; colors?: [string, string] } = {},
        ids?: string[],
    ) {
        const targets = ids ?? [...store.selection];
        if (targets.length === 0) return;
        const stops = opts.stops ?? (opts.colors
            ? [{ offset: 0, color: opts.colors[0] }, { offset: 1, color: opts.colors[1] }]
            : [{ offset: 0, color: '#000000' }, { offset: 1, color: '#ffffff' }]);
        pushToHistory();
        targets.forEach(id => updateElement(id, { strokeGradient: { type: opts.type ?? 'linear', angle: opts.angle ?? 0, stops } }));
    },
    /** Remove the stroke gradient, reverting to the solid strokeColor. */
    clearStrokeGradient(ids?: string[]) {
        const targets = ids ?? [...store.selection];
        if (targets.length === 0) return;
        pushToHistory();
        targets.forEach(id => updateElement(id, { strokeGradient: undefined }));
    },
    /** Cancel an armed eyedropper. */
    cancelEyedropper() { cancelEyedropper(); },

    /**
     * Arm a COLOUR pick: the next canvas click reports the exact colour under the pointer.
     * Reads the shape's authored colour from the document — so the result matches the source
     * exactly, unlike the browser's screen eyedropper, which drifts on wide-gamut displays.
     *
     * Falls back to the rendered pixel where there is no single authored colour: images,
     * pattern/mesh fills, bare canvas — and gradients, where the pixel IS the right answer
     * because a gradient is a different colour at every point.
     */
    pickColorFromCanvas(cb: (hex: string) => void) { startColorEyedropper(cb); },

    /**
     * The exact colour an eyedropper would read off an element: its fill, or its stroke when
     * `wantStroke`. Gradients report their first stop here — there is no click point to
     * resolve them against; use `pickColorFromCanvas` for the colour at a specific spot.
     */
    getElementPickColor(id: string, wantStroke = false) {
        const el = store.elements.find(e => e.id === id);
        return el ? elementPickColor(el, wantStroke) : null;
    },

    // Canvas
    setCanvasBackgroundColor(color: string) { setCanvasBackgroundColor(color); },
    setCanvasTexture(texture: 'none' | 'dots' | 'grid' | 'graph' | 'paper' | 'notebook') { pushToHistory(); setCanvasTexture(texture); },
    /** Apply a named canvas background theme (see CANVAS_THEMES): sets background + texture in one go. */
    setCanvasTheme(themeId: string) {
        const t = CANVAS_THEMES.find(x => x.id === themeId);
        if (!t) return false;
        setCanvasBackgroundColor(t.background);
        setCanvasTexture(t.texture);
        return true;
    },
    zoomToFitSlide() { zoomToFitSlide(); },

    // Tool Selection
    setSelectedTool(tool: ElementType | 'selection') { setSelectedTool(tool); },
    /**
     * Pick a shape from the Select tool group: 'box' (the plain Select tool), 'ellipse',
     * 'lasso', 'polygon' (click to click; Enter/double-click finishes) or 'wand' (a click
     * selects everything with the same fill, or the same stroke for an unfilled object).
     */
    setSelectTool(shape: SelectVariant) { setSelectVariant(shape); },
    /** Select what is not selected (groups as one); nothing selected selects everything. Returns the new selection. */
    invertSelection() { return invertSelection(); },
    /** Select the next object up the stack (1, Tab in Pro Vector) or down it (−1, Shift+Tab), a group as one; wraps round. */
    cycleSelection(dir: 1 | -1 = 1) { return cycleSelection(dir); },
    /**
     * Select every object that matches one of the selected objects on ALL of `keys`:
     * 'fill' | 'strokeColor' | 'strokeWidth' | 'type' | 'fontFamily' | 'fontSize' | 'opacity' | 'size'.
     * `opts.scope` 'layer' keeps to the first selected object's layer; `opts.tolerance` is for size (px).
     */
    selectSame(keys: SameKey[], opts?: { scope?: 'all' | 'layer'; tolerance?: number }) { return selectSame(keys, opts); },
    /** The Select group's current shape (meaningful while the Select or Lasso tool is active). */
    getSelectTool(): SelectVariant { return store.selectVariant; },
    moveSelectedElements(dx: number, dy: number) { moveSelectedElements(dx, dy, true); },

    // Template
    loadTemplate(templateData: any) { loadTemplate(templateData); },

    // Animation
    animateElement,
    animateElements,
    animateElementKeyframes,
    animateAlongPath,
    animateMorph,
    animateElementsStagger,
    animateFrom,
    animateFromTo,
    animateElementsFrom,
    playEntranceAnimation,
    playExitAnimation,
    createTimeline,
    fadeIn,
    fadeOut,
    scaleIn,
    bounce,
    pulse,
    shakeX,
    typewriter,
    wordByWord,
    textScramble,
    textCountUp,
    lineByLine,
    charByChar,
    random,
    stopElementAnimation,
    stopAllElementAnimations,
    pauseElementAnimation,
    resumeElementAnimation,
    easings,
    animationEngine,
    createSpring,

    // Image Pixel Effects
    animatePixelEffect,
    stopPixelEffect,
    pixelEffectPresets,

    // Clipboard & Style
    // Note: every paste lands its result selected AND arms the Select tool (Lasso is left
    // alone) — a pasted object is one to place, so its handles are available immediately.
    copyToClipboard,
    cutToClipboard,
    pasteFromClipboard,
    copyStyle,
    pasteStyle,

    // Auto-Save
    forceAutoSave() { forceAutoSave(); },
    clearAutoSave() { clearAutoSave(); },

    // Embed
    getEmbedUrl(docId: string, options?: { theme?: string; slide?: number; background?: string }) {
        const base = `${window.location.origin}${window.location.pathname}#/embed/${encodeURIComponent(docId)}`;
        const params = new URLSearchParams();
        if (options?.theme) params.set('theme', options.theme);
        if (options?.slide) params.set('slide', String(options.slide));
        if (options?.background) params.set('bg', options.background);
        const qs = params.toString();
        return qs ? `${base}?${qs}` : base;
    },
    getEmbedHtml(docId: string, options?: { theme?: string; slide?: number; background?: string; width?: number; height?: number }) {
        const url = this.getEmbedUrl(docId, options);
        const w = options?.width ?? 800;
        const h = options?.height ?? 600;
        return `<iframe src="${url}" width="${w}" height="${h}" frameborder="0" allowfullscreen></iframe>`;
    },

    // --- Pool Lane Management ---

    /**
     * Add a lane to a BPMN pool
     * @param poolId - Pool element ID
     * @param index - Optional index to insert at (defaults to end)
     * @param label - Optional label for the new lane
     */
    addPoolLane(poolId: string, index?: number, label?: string): boolean {
        const el = this.getElement(poolId);
        if (!el || el.type !== 'bpmnPool') return false;
        const laneCount = el.bpmnLaneCount ?? 1;
        if (laneCount >= 6) return false;

        const newCount = laneCount + 1;
        const labels = [...(el.bpmnLaneLabels ?? [])];
        while (labels.length < laneCount) labels.push(`Lane ${labels.length + 1}`);
        const colors = [...(el.bpmnLaneColors ?? [])];
        while (colors.length < laneCount) colors.push('');
        const textColors = [...(el.bpmnLaneTextColors ?? [])];
        while (textColors.length < laneCount) textColors.push('');

        const insertIdx = index ?? labels.length;
        labels.splice(insertIdx, 0, label ?? `Lane ${newCount}`);
        colors.splice(insertIdx, 0, '');
        textColors.splice(insertIdx, 0, '');

        pushToHistory();
        updateElement(poolId, { bpmnLaneCount: newCount, bpmnLaneLabels: labels, bpmnLaneColors: colors, bpmnLaneTextColors: textColors }, false);
        // Shift lane indices for contained elements at or after the insertion point
        if (insertIdx < laneCount) {
            shiftLaneIndicesOnInsert(poolId, insertIdx, store.elements);
        }
        return true;
    },

    /**
     * Remove a lane from a BPMN pool
     * @param poolId - Pool element ID
     * @param index - Lane index to remove
     */
    removePoolLane(poolId: string, index: number): boolean {
        const el = this.getElement(poolId);
        if (!el || el.type !== 'bpmnPool') return false;
        const laneCount = el.bpmnLaneCount ?? 1;
        if (laneCount <= 1 || index < 0 || index >= laneCount) return false;

        const newCount = laneCount - 1;
        const labels = [...(el.bpmnLaneLabels ?? [])];
        if (index < labels.length) labels.splice(index, 1);
        const colors = [...(el.bpmnLaneColors ?? [])];
        if (index < colors.length) colors.splice(index, 1);
        const textColors = [...(el.bpmnLaneTextColors ?? [])];
        if (index < textColors.length) textColors.splice(index, 1);
        const collapsed = [...(el.bpmnLaneCollapsed ?? [])];
        if (index < collapsed.length) collapsed.splice(index, 1);

        pushToHistory();
        updateElement(poolId, {
            bpmnLaneCount: newCount,
            bpmnLaneLabels: labels,
            bpmnLaneColors: colors,
            bpmnLaneTextColors: textColors,
            bpmnLaneCollapsed: collapsed.length > 0 ? collapsed : undefined as any,
        }, false);
        shiftLaneIndicesOnRemove(poolId, index, store.elements);
        return true;
    },

    /**
     * Set a lane label in a BPMN pool
     * @param poolId - Pool element ID
     * @param laneIndex - Lane index
     * @param label - New label text
     */
    setPoolLaneLabel(poolId: string, laneIndex: number, label: string): boolean {
        const el = this.getElement(poolId);
        if (!el || el.type !== 'bpmnPool') return false;
        const laneCount = el.bpmnLaneCount ?? 1;
        if (laneIndex < 0 || laneIndex >= laneCount) return false;

        const labels = [...(el.bpmnLaneLabels ?? [])];
        while (labels.length < laneCount) labels.push(`Lane ${labels.length + 1}`);
        labels[laneIndex] = label;

        pushToHistory();
        updateElement(poolId, { bpmnLaneLabels: labels }, false);
        return true;
    },

    /**
     * Set pool orientation (horizontal or vertical)
     * @param poolId - Pool element ID
     * @param orientation - 'horizontal' or 'vertical'
     */
    setPoolOrientation(poolId: string, orientation: 'horizontal' | 'vertical'): boolean {
        const el = this.getElement(poolId);
        if (!el || el.type !== 'bpmnPool') return false;

        pushToHistory();
        updateElement(poolId, { bpmnOrientation: orientation }, false);
        return true;
    },

    /**
     * Get pool lane information
     * @param poolId - Pool element ID
     */
    getPoolLanes(poolId: string): { labels: string[]; heights: number[]; orientation: string; colors: string[]; textColors: string[] } | null {
        const el = this.getElement(poolId);
        if (!el || el.type !== 'bpmnPool') return null;

        const laneCount = el.bpmnLaneCount ?? 1;
        const labels = el.bpmnLaneLabels ?? Array.from({ length: laneCount }, (_, i) => `Lane ${i + 1}`);
        const heights = el.bpmnLaneHeights ?? Array.from({ length: laneCount }, () => 1 / laneCount);
        const orientation = el.bpmnOrientation ?? 'horizontal';
        const colors = el.bpmnLaneColors ?? [];
        const textColors = el.bpmnLaneTextColors ?? [];

        return { labels: [...labels], heights: [...heights], orientation, colors: [...colors], textColors: [...textColors] };
    },

    /**
     * Set per-lane background color
     */
    setPoolLaneColor(poolId: string, laneIndex: number, color: string): boolean {
        const el = this.getElement(poolId);
        if (!el || el.type !== 'bpmnPool') return false;
        const laneCount = el.bpmnLaneCount ?? 1;
        if (laneIndex < 0 || laneIndex >= laneCount) return false;

        const colors = [...(el.bpmnLaneColors ?? Array(laneCount).fill(''))];
        while (colors.length < laneCount) colors.push('');
        colors[laneIndex] = color;
        pushToHistory();
        updateElement(poolId, { bpmnLaneColors: colors }, false);
        return true;
    },

    /**
     * Set per-lane text color
     */
    setPoolLaneTextColor(poolId: string, laneIndex: number, color: string): boolean {
        const el = this.getElement(poolId);
        if (!el || el.type !== 'bpmnPool') return false;
        const laneCount = el.bpmnLaneCount ?? 1;
        if (laneIndex < 0 || laneIndex >= laneCount) return false;

        const textColors = [...(el.bpmnLaneTextColors ?? Array(laneCount).fill(''))];
        while (textColors.length < laneCount) textColors.push('');
        textColors[laneIndex] = color;
        pushToHistory();
        updateElement(poolId, { bpmnLaneTextColors: textColors }, false);
        return true;
    },

    // --- Pool Lane Containment ---

    /**
     * Assign an element to a pool lane
     * @param elementId - Element ID to assign
     * @param poolId - Pool element ID
     * @param laneIndex - 0-based lane index
     */
    assignToPoolLane(elementId: string, poolId: string, laneIndex: number): boolean {
        const el = this.getElement(elementId);
        const pool = this.getElement(poolId);
        if (!el || !pool || pool.type !== 'bpmnPool') return false;
        const laneCount = pool.bpmnLaneCount ?? 1;
        if (laneIndex < 0 || laneIndex >= laneCount) return false;

        pushToHistory();
        assignToPoolLane(elementId, poolId, laneIndex);
        return true;
    },

    /**
     * Remove an element from its pool lane
     * @param elementId - Element ID to remove from pool
     */
    removeFromPool(elementId: string): boolean {
        const el = this.getElement(elementId);
        if (!el || !el.poolContainerId) return false;

        pushToHistory();
        unassignFromPool(elementId);
        return true;
    },

    /**
     * Get all elements contained in a specific pool or pool lane
     * @param poolId - Pool element ID
     * @param laneIndex - Optional lane index filter (all lanes if omitted)
     */
    getPoolContainedElements(poolId: string, laneIndex?: number): DrawingElement[] {
        return store.elements.filter(el => {
            if (el.poolContainerId !== poolId) return false;
            if (laneIndex !== undefined && el.poolLaneIndex !== laneIndex) return false;
            return true;
        });
    },

    // --- Pool Lane Collapse ---

    /**
     * Set a lane's collapsed state
     * @param poolId - Pool element ID
     * @param laneIndex - Lane index
     * @param collapsed - true to collapse, false to expand
     */
    setPoolLaneCollapsed(poolId: string, laneIndex: number, collapsed: boolean): boolean {
        const el = this.getElement(poolId);
        if (!el || el.type !== 'bpmnPool') return false;
        const laneCount = el.bpmnLaneCount ?? 1;
        if (laneIndex < 0 || laneIndex >= laneCount) return false;

        const collapsedArr = [...(el.bpmnLaneCollapsed ?? Array(laneCount).fill(false))];
        while (collapsedArr.length < laneCount) collapsedArr.push(false);
        collapsedArr[laneIndex] = collapsed;

        pushToHistory();
        updateElement(poolId, { bpmnLaneCollapsed: collapsedArr }, false);
        return true;
    },

    /**
     * Check if a lane is collapsed
     * @param poolId - Pool element ID
     * @param laneIndex - Lane index
     */
    isPoolLaneCollapsed(poolId: string, laneIndex: number): boolean {
        const el = this.getElement(poolId);
        if (!el || el.type !== 'bpmnPool') return false;
        return el.bpmnLaneCollapsed?.[laneIndex] ?? false;
    },

    // ── Cloud Storage ─────────────────────────────────────

    cloudStorage: {
        /** Get the active provider ID (e.g. "google-drive") or null. */
        getActiveProvider(): string | null {
            return cloudStorageManager.getActiveProvider()?.id ?? null;
        },

        /** Check if the active provider is authenticated. */
        isAuthenticated(): boolean {
            return cloudStorageManager.getAuthState().isAuthenticated;
        },

        /** Sign in to the active (or specified) provider. */
        async signIn(providerId?: string): Promise<void> {
            if (providerId && !cloudStorageManager.getActiveProvider()) {
                await cloudStorageManager.setActiveProvider(providerId);
            }
            return cloudStorageManager.signIn();
        },

        /** Sign out of the active provider. */
        async signOut(): Promise<void> {
            return cloudStorageManager.signOut();
        },

        /** Save the current document to the cloud. */
        async save(options?: { fileName?: string; folderId?: string }): Promise<any> {
            const doc = buildSlideDocument(options?.fileName || drawingId() || 'untitled');
            return cloudStorageManager.save(doc, options);
        },

        /** Load a document from the cloud by file ID. */
        async load(fileId: string): Promise<void> {
            const doc = await cloudStorageManager.load(fileId);
            loadDocument(doc);
        },

        /** List files in the cloud. */
        async list(options?: { query?: string; pageSize?: number }): Promise<any> {
            return cloudStorageManager.list(options);
        },
    },

    // ─── DSL Import ──────────────────────────────────────

    /**
     * Parse and render a DSL diagram from JSON string.
     * @param input - JSON DSL string
     * @param options - Render options (clearCanvas, offsetX/Y, zoomToFit, targetWidth).
     *   `targetWidth` lays the diagram out to fit that many px, reflowing rather
     *   than scaling, and overrides the source's `layout.targetWidth` — so one
     *   source renders at several breakpoints unedited.
     * @returns RenderResult with id maps, or null on parse error
     */
    importDSL(input: string, options?: RenderOptions): RenderResult | null {
        const parsed = dslParse(input);
        if (!parsed.success || !parsed.diagram) {
            console.error('[YappyDSL] Parse errors:', parsed.errors);
            if (parsed.warnings.length > 0) console.warn('[YappyDSL] Warnings:', parsed.warnings);
            return null;
        }
        // Nothing meaningful parsed (e.g. garbage the lenient text parser reduced to
        // an empty diagram) → treat as a failed import, not an empty result.
        if (!parsed.diagram.nodes || parsed.diagram.nodes.length === 0) {
            console.error('[YappyDSL] No nodes parsed from input.');
            return null;
        }
        if (parsed.warnings.length > 0) {
            console.warn('[YappyDSL] Warnings:', parsed.warnings);
        }
        return renderDiagram(parsed.diagram, options);
    },

    /**
     * Parse DSL input without rendering (for validation/preview).
     * @param input - DSL string (JSON or text format)
     * @returns ParseResult with success, diagram IR, errors, warnings
     */
    parseDSL(input: string) {
        return dslParse(input);
    },

    /**
     * Import a Mermaid diagram.
     * Parses Mermaid syntax and renders it on canvas.
     * @param input - Mermaid diagram string (e.g. "graph TD\nA-->B")
     * @param options - Render options
     * @returns RenderResult or null on error
     */
    importMermaid(input: string, options?: RenderOptions): RenderResult | null {
        const adapter = adapterRegistry.get('mermaid');
        if (!adapter) {
            console.error('[YappyDSL] Mermaid adapter not registered.');
            return null;
        }
        const result = adapter.parse(input);
        if (!result.success || !result.diagram) {
            console.error('[YappyDSL] Mermaid parse errors:', result.errors);
            if (result.warnings.length > 0) console.warn('[YappyDSL] Warnings:', result.warnings);
            return null;
        }
        if (result.warnings.length > 0) {
            console.warn('[YappyDSL] Warnings:', result.warnings);
        }
        return renderDiagram(result.diagram, options);
    },

    // ─── Rocket Backend Export ──────────────────────────────

    /**
     * Export the current diagram as a Rocket Backend import schema.
     * Extracts entities from UML Class / Table shapes and relations from connectors.
     * The output JSON can be imported into Rocket Backend via POST /api/:app/_admin/import.
     *
     * @param options.appName - Rocket Backend app name (for context)
     * @param options.softDelete - Enable soft delete (adds deleted_at field)
     * @returns RocketExportResult with schema, errors, and warnings
     */
    exportToRocket(options?: { appName?: string; softDelete?: boolean }): RocketExportResult {
        const elements = store.elements;
        const ENTITY_TYPES = new Set(['umlClass', 'umlEnum', 'umlInterface', 'table']);
        const STATE_TYPES = new Set(['umlState', 'stateStart', 'stateEnd', 'stateSync']);
        const BPMN_TYPES = new Set([
            'bpmnStartEvent', 'bpmnEndEvent', 'bpmnIntermediateEvent',
            'bpmnExclusiveGateway', 'bpmnParallelGateway', 'bpmnInclusiveGateway', 'bpmnEventGateway',
            'bpmnTask', 'bpmnSubProcess', 'bpmnCallActivity',
            'bpmnDataObject', 'bpmnAnnotation', 'bpmnPool', 'bpmnDataStore', 'bpmnGroup',
        ]);
        const CONNECTOR_TYPES = new Set(['line', 'arrow', 'bezier', 'elbow', 'polyline', 'organicBranch']);

        // Build DSLDiagram IR from current canvas elements
        const nodes: any[] = [];
        const edges: any[] = [];

        for (const el of elements) {
            if (ENTITY_TYPES.has(el.type)) {
                const shapeMap: Record<string, string> = {
                    umlClass: 'entity', umlEnum: 'enum', umlInterface: 'interface', table: 'table'
                };
                const node: any = {
                    id: el.id,
                    shape: shapeMap[el.type] || el.type,
                    label: el.containerText || el.text || el.id,
                };
                if (el.attributesText) {
                    node.sections = { attributes: el.attributesText };
                    if (el.methodsText) node.sections.methods = el.methodsText;
                }
                if (el.methodsText && !node.sections) {
                    node.sections = { methods: el.methodsText };
                }
                if (el.tableData) {
                    node.properties = { tableData: el.tableData, tableHeaders: el.tableHeaders };
                }
                nodes.push(node);
            } else if (STATE_TYPES.has(el.type)) {
                const stateShapeMap: Record<string, string> = {
                    umlState: 'state', stateStart: 'stateStart', stateEnd: 'stateEnd', stateSync: 'stateSync'
                };
                const node: any = {
                    id: el.id,
                    shape: stateShapeMap[el.type] || el.type,
                    label: el.containerText || el.text || el.id,
                };
                if (el.attributesText) {
                    node.sections = { attributes: el.attributesText };
                }
                nodes.push(node);
            } else if (BPMN_TYPES.has(el.type)) {
                const node: any = {
                    id: el.id,
                    shape: el.type,
                    label: el.containerText || el.text || el.id,
                };
                const bpmnProps: Record<string, any> = {};
                if (el.bpmnEventType) bpmnProps.bpmnEventType = el.bpmnEventType;
                if (el.bpmnTaskType) bpmnProps.bpmnTaskType = el.bpmnTaskType;
                if (el.bpmnLoopType) bpmnProps.bpmnLoopType = el.bpmnLoopType;
                if (el.bpmnNonInterrupting) bpmnProps.bpmnNonInterrupting = el.bpmnNonInterrupting;
                if (el.bpmnLaneCount) bpmnProps.bpmnLaneCount = el.bpmnLaneCount;
                if (el.bpmnLaneLabels) bpmnProps.bpmnLaneLabels = el.bpmnLaneLabels;
                if (Object.keys(bpmnProps).length > 0) node.properties = bpmnProps;
                if (el.poolContainerId) {
                    node.pool = { poolId: el.poolContainerId, lane: el.poolLaneIndex ?? 0 };
                }
                nodes.push(node);
            } else if (CONNECTOR_TYPES.has(el.type)) {
                if (!el.startBinding?.elementId || !el.endBinding?.elementId) continue;
                const edge: any = {
                    id: el.id,
                    from: el.startBinding.elementId,
                    to: el.endBinding.elementId,
                    type: el.type === 'line' ? 'line' : 'arrow',
                };
                if (el.containerText) edge.label = el.containerText;
                if (el.startArrowhead) edge.startArrowhead = el.startArrowhead;
                if (el.endArrowhead) edge.endArrowhead = el.endArrowhead;
                edges.push(edge);
            }
        }

        const diagram = {
            version: 1 as const,
            meta: { sourceFormat: 'yappy-canvas' },
            layout: { strategy: 'manual' as const },
            nodes,
            edges,
        };

        return rocketExport(diagram, options);
    },

    /**
     * Import a Rocket Backend schema as a visual diagram.
     * Converts entities to UML Class shapes and relations to connectors.
     *
     * @param schema - Rocket Backend import/export JSON
     * @param options - Render options
     * @returns RenderResult or null on error
     */
    importRocketSchema(schema: any, options?: RenderOptions): RenderResult | null {
        const diagram = rocketToDSL(schema);
        return renderDiagram(diagram, options);
    },

    // ─── AI Drawing ────────────────────────────────────────
    /**
     * Generate a diagram using AI from a natural language prompt.
     * Requires API keys configured in AI Settings.
     *
     * @param options.rocketMode - Enable Rocket Backend mode (extended prompt for entities, state machines, workflows)
     * @param options.mode - 'quick' (default, single LLM call) or 'deep' (2-stage: research agent → diagram composer — richer output for complex technical topics)
     * @param options.style3D - Render in the 3D concept-diagram style (pastel palette, solidBlock/perspectiveBlock containers, isometric cubes). Ignored when rocketMode is true.
     */
    async generateDiagram(prompt: string, options?: { clearCanvas?: boolean; provider?: string; model?: string; rocketMode?: boolean; mode?: 'quick' | 'deep'; style3D?: boolean }) {
        const { generateDiagram: gen } = await import('./ai/drawing-engine');
        return gen(prompt, options as any);
    },

    /**
     * Generate a diagram from an uploaded sketch image using AI vision.
     * Requires a vision-capable model and API key configured in AI Settings.
     *
     * @param imageFile - The sketch image (File or Blob)
     * @param options.additionalPrompt - Optional text to guide the conversion
     * @param options.style3D - Render in the 3D concept-diagram style.
     */
    async generateDiagramFromSketch(imageFile: File | Blob, options?: { clearCanvas?: boolean; provider?: string; model?: string; additionalPrompt?: string; mode?: 'quick' | 'deep'; style3D?: boolean }) {
        const { generateDiagramFromSketch: gen } = await import('./ai/drawing-engine');
        return gen(imageFile, options as any);
    },

    /**
     * Generate a full slide deck from a text prompt using AI.
     * Requires an API key configured in AI Settings.
     *
     * Slide types generated: title, content, bullets, two-column, quote, section-break,
     * closing, image-text, metrics, timeline, card-grid, comparison.
     * All slides include gradients, shadows, and decorative shapes for rich visuals.
     *
     * @param prompt - Topic or description for the presentation
     * @param options.style - Color palette: 'auto' | 'corporate' | 'forest' | 'royal' | 'sunset' | 'dark' | 'minimalist'
     * @param options.slideCount - Number of slides (0 = auto, or 6-50)
     * @param options.mode - 'quick' (single LLM call, fast) or 'deep' (2-stage agentic, richer content)
     */
    async generatePresentation(prompt: string, options?: { style?: string; slideCount?: number; mode?: 'quick' | 'deep' }) {
        const { generatePresentation: gen } = await import('./ai/slide-generator');
        return gen(prompt, { ...options, clearCanvas: true });
    },

    /**
     * Import markdown text as a slide deck.
     * Headings become slide titles, bullets become content, `---` creates slide breaks.
     *
     * @param markdown - Markdown-formatted text
     * @param palette - Optional color palette name
     */
    async importMarkdownSlides(markdown: string, palette?: string) {
        const { parseMarkdownToSlides } = await import('./utils/markdown-to-slides');
        const { loadDocument } = await import('./store/app-store');
        const doc = parseMarkdownToSlides(markdown, palette);
        loadDocument(doc);
        return { success: true, slideCount: doc.slides?.length || 0 };
    },

    // ─── Deploy to Rocket ──────────────────────────────────
    /**
     * Deploy the current diagram to a Rocket Backend instance.
     * Exports the schema, logs in, ensures the app exists, and imports.
     */
    async deployToRocket() {
        const { loadRocketConfig, hasRocketConfig, rocketLogin, rocketEnsureApp, rocketImportSchema } = await import('./ai/rocket-settings');
        if (!hasRocketConfig()) {
            throw new Error('Rocket Backend not configured. Open Rocket Settings first.');
        }
        const exportResult = this.exportToRocket();
        if (!exportResult.success) {
            throw new Error(exportResult.errors?.map(e => e.message).join(', ') || 'Export failed');
        }
        const config = loadRocketConfig();
        const loginResult = await rocketLogin(config);
        if (!loginResult.success || !loginResult.accessToken) {
            throw new Error(`Login failed: ${loginResult.error}`);
        }
        const token = loginResult.accessToken;
        await rocketEnsureApp(config, token);
        const importResult = await rocketImportSchema(config, token, exportResult.schema!);
        if (!importResult.success) {
            throw new Error(`Import failed: ${importResult.error}`);
        }
        return { success: true, appName: config.appName };
    },
};

declare global {
    interface Window {
        Yappy: typeof YappyAPI;
    }
}

export const initAPI = () => {
    window.Yappy = YappyAPI;
    // Expose the same API to trusted cross-origin parents over postMessage
    // (see embed-bridge.ts). Off by default; operator-controlled allowlist.
    initEmbedBridge(YappyAPI as unknown as Record<string, unknown>);
    console.log("Yappy API initialized. Use window.Yappy to interact.");
};
