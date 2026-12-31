import type { ElementAnimation } from './types/motion-types';
import type { DoodleRole, DoodleSpec } from './utils/doodles';

/** Colours a doodle's roles are painted in. `paper` may be 'transparent' (no backdrop). */
export interface DoodlePalette { paper: string; ink: string; fill1: string; fill2: string }

/** What a doodle member remembers about the doodle it belongs to (see `DrawingElement.doodle`). */
export interface DoodleStamp {
    /** Shared by every member of one doodle. */
    id: string;
    role: DoodleRole;
    spec: DoodleSpec;
    palette: DoodlePalette;
    lineWeight: number;
    /** Line art only — fill roles are not drawn. */
    colouring: boolean;
    /** This element's box when it was generated. Comparing it with the element's current
     *  box tells a rebuild how far the doodle has since been moved or resized. */
    frame: { x: number; y: number; width: number; height: number };
}
export type ElementType = 'rectangle' | 'circle' | 'line' | 'arrow' | 'text' | 'richtext' | 'fineliner' | 'inkbrush' | 'marker' | 'eraser' | 'pan' | 'selection' | 'image' | 'bezier' | 'diamond' | 'triangle' | 'hexagon' | 'octagon' | 'parallelogram' | 'star' | 'cloud' | 'heart' | 'cross' | 'checkmark' | 'arrowLeft' | 'arrowUp' | 'arrowDown' | 'arrowRight' | 'capsule' | 'stickyNote' | 'callout' | 'burst' | 'speechBubble' | 'ribbon' | 'bracketLeft' | 'bracketRight' | 'database' | 'document' | 'predefinedProcess' | 'internalStorage' | 'server' | 'loadBalancer' | 'firewall' | 'user' | 'messageQueue' | 'lambda' | 'router' | 'browser' | 'trapezoid' | 'rightTriangle' | 'pentagon' | 'septagon' | 'starPerson' | 'scroll' | 'wavyDivider' | 'doubleBanner' | 'lightbulb' | 'signpost' | 'burstBlob' | 'browserWindow' | 'mobilePhone' | 'ghostButton' | 'inputField' | 'organicBranch' | 'polygon' | 'dfdProcess' | 'dfdDataStore' | 'isometricCube' | 'cylinder' | 'stateStart' | 'stateEnd' | 'stateSync' | 'activationBar' | 'externalEntity' | 'ink' | 'laser' | 'umlClass' | 'umlInterface' | 'umlActor' | 'umlUseCase' | 'umlNote' | 'umlPackage' | 'solidBlock' | 'perspectiveBlock' | 'openBox' | 'umlComponent' | 'umlState' | 'umlLifeline' | 'umlFragment' | 'umlEnum' | 'umlSignalSend' | 'umlSignalReceive' | 'umlProvidedInterface' | 'umlRequiredInterface' | 'umlNode' | 'umlArtifact' | 'umlObject' | 'umlPort' | 'umlHistory' | 'umlAction'
    | 'trophy' | 'clock' | 'gear' | 'target' | 'rocket' | 'flag'
    | 'key' | 'magnifyingGlass' | 'book' | 'megaphone' | 'eye' | 'thoughtBubble'
    | 'stickFigure' | 'sittingPerson' | 'presentingPerson' | 'handPointRight' | 'thumbsUp' | 'faceHappy' | 'faceSad' | 'faceConfused'
    | 'checkbox' | 'checkboxChecked' | 'numberedBadge' | 'questionMark' | 'exclamationMark' | 'tag' | 'pin' | 'stamp'
    | 'kubernetes' | 'container' | 'apiGateway' | 'cdn' | 'storageBlob' | 'eventBus' | 'microservice' | 'shield'
    | 'barChart' | 'pieChart' | 'trendUp' | 'trendDown' | 'funnel' | 'gauge' | 'ganttChart' | 'journeyDiagram' | 'quadrantChart' | 'xyChart' | 'table' | 'chart'
    | 'puzzlePiece' | 'chainLink' | 'bridge' | 'magnet' | 'scale' | 'seedling' | 'tree' | 'mountain'
    | 'polyline' | 'elbow' | 'codeBlock' | 'qrCode'
    | 'dsArray' | 'dsStack' | 'dsQueue' | 'dsLinkedList' | 'dsBinaryTree' | 'dsHashTable'
    | 'solidButton' | 'dropdown' | 'uiCheckbox' | 'radioButton' | 'toggleSwitch'
    | 'card' | 'searchBar' | 'progressBar' | 'avatar' | 'navbar'
    | 'tabBar' | 'badge' | 'tooltip' | 'slider'
    | 'bpmnStartEvent' | 'bpmnEndEvent' | 'bpmnIntermediateEvent'
    | 'bpmnExclusiveGateway' | 'bpmnParallelGateway' | 'bpmnInclusiveGateway'
    | 'bpmnTask' | 'bpmnSubProcess' | 'bpmnCallActivity'
    | 'bpmnDataObject' | 'bpmnAnnotation' | 'bpmnPool'
    | 'bpmnEventGateway' | 'bpmnDataStore' | 'bpmnGroup'
    | 'path'
    | 'stickRig'
    | 'video' | 'symbolInstance';

/** A reusable symbol definition: a normalized (origin-0) snapshot of elements.
 *  `kind` absent = 'graphic' (a static symbol, the original behavior). A 'movieclip'
 *  carries its own frame `timeline` (Animation mode) whose keyframes reference ids
 *  inside `elements`; instances play it independently of the document timeline. */
export interface SymbolDef {
    id: string; name: string; width: number; height: number; elements: DrawingElement[];
    kind?: 'graphic' | 'movieclip';
    timeline?: import('./types/anim-types').AnimTimeline;
    /**
     * Opt in to RECURSIVE rendering: the definition may contain an instance of itself, and the
     * renderer draws that nesting instead of bailing out. Each level re-applies the same
     * transform the nested instance carries, so composing it N times traces an iterated
     * function system — translate alone gives a receding chain, translate+rotate+scale gives a
     * logarithmic spiral. Off by default: without it a self-referencing symbol renders as the
     * grey "cyclic" placeholder, which is the safe behaviour every existing document expects.
     */
    recursive?: boolean;
    /** Hard cap on nesting levels. The renderer also stops once a level is sub-pixel, which is
     *  usually what ends it first; this bounds the non-contracting case (scale >= 1). */
    recursionDepth?: number;
}

/** A named rectangular export region on the infinite canvas. */
export interface Artboard { id: string; name: string; x: number; y: number; width: number; height: number; background?: string; }

/** A reusable named appearance (fill/stroke/gradient/mesh/appearance/effects)
 *  applied to objects in one click. `style` is a subset of DrawingElement props. */
export interface GraphicStyle { id: string; name: string; style: Partial<DrawingElement>; }

/** A document-level named colour. Objects that link to it (via fillSwatchId /
 *  strokeSwatchId) update automatically when the swatch's colour changes.
 *
 *  `darkColor` is the optional dark-theme counterpart. Nothing on the canvas uses
 *  it (the canvas renders one theme at a time); it exists so a themeable SVG
 *  export can emit a light/dark pair per swatch and let the viewer's theme pick. */
export interface Swatch {
    id: string; name: string; color: string; darkColor?: string; group?: string;
    /**
     * Print colour, ink percentages C M Y K (0–100). When set it is the source of truth for a
     * CMYK PDF — exported exactly, not converted — and `color` is its on-screen preview (see
     * utils/color-management). Absent: the CMYK export converts `color` through the profile.
     */
    cmyk?: [number, number, number, number];
    /**
     * A named spot ink (e.g. "PANTONE 186 C"), exported as a PDF Separation colour space. `cmyk`
     * is then required: it is the alternate a CMYK-only device prints.
     */
    spot?: { name: string };
}

/** A reusable, document-level pattern swatch — a named `PatternFill` that can be
 *  applied to any shape from the Patterns panel. */
export interface PatternSwatch { id: string; name: string; fill: PatternFill; }

export type ToolType = ElementType | 'lasso' | 'crop';

/**
 * An anchor on an editable vector path. Position is relative to the element origin
 * (top-left, same convention as `points`). Bézier handles (`in`/`out`) are stored
 * relative to the anchor; absent = no handle (a straight segment on that side).
 * `kind: 'smooth'` keeps the two handles collinear; `'corner'` lets them move freely.
 */
export interface PathAnchor {
    x: number;
    y: number;
    inX?: number;
    inY?: number;
    outX?: number;
    outY?: number;
    kind: 'corner' | 'smooth';
    /**
     * Live Corners: round this corner by `cornerRadius` PX (element-local units, the same
     * frame as `x`/`y` — unlike a rectangle's `borderRadius`, which is a percent of the
     * shorter side; an open path has no shorter side). Non-destructive: the fillet is built
     * at serialization time by `filletAnchors`, so this anchor stays the one you edit.
     */
    cornerRadius?: number;
    /**
     * How a corner with a `cornerRadius` is cut. Absent means 'round' (a fillet, the arc of
     * radius `cornerRadius` tangent to both sides). 'chamfer' is a straight cut and
     * 'scallop' a concave arc centred on the corner; for both, `cornerRadius` is the
     * DISTANCE from the corner along each side, the way a chamfer is specified.
     */
    cornerStyle?: CornerStyle;
}

/** Corner treatment shared by path anchors (`PathAnchor.cornerStyle`) and rectangles. */
export type CornerStyle = 'round' | 'scallop' | 'chamfer';

/**
 * One subpath of a multi-subpath `path` element — its own ordered anchor list (relative
 * to the element origin) plus a closed flag. Multiple subpaths let a single `path` hold
 * holes (a donut, the counter of an 'O') and disjoint islands; fill uses the even-odd
 * rule so overlapping closed subpaths punch holes. When `pathSubpaths` is present it is
 * the source of truth; the legacy single-subpath `pathAnchors`/`pathClosed` is the
 * fallback for older paths and for node-editable results.
 */
export interface PathSubpath {
    anchors: PathAnchor[];
    closed: boolean;
}

export type AppMode = 'design' | 'presentation' | 'prototype' | 'embed';
export type FillStyle = 'hachure' | 'solid' | 'cross-hatch' | 'zigzag' | 'dots' | 'dashed' | 'zigzag-line' | 'linear' | 'radial' | 'conic' | 'image' | 'mesh' | 'pattern' | 'freeform';

/** One colour point of a freeform gradient, in the element's box (0..1). `spread` scales its reach (default 1). */
export interface FreeformPoint { x: number; y: number; color: string; spread?: number }
/** Freeform gradient (fillStyle 'freeform'): colour points blended across the shape. See utils/freeform-gradient.ts. */
export interface FreeformGradient { points: FreeformPoint[] }

/** Pattern-fill motifs (active when fillStyle === 'pattern'). The built-ins are
 *  procedural; 'custom' tiles a captured raster of selected artwork (see `tile`). */
export type PatternType = 'stripes' | 'grid' | 'dots' | 'checker' | 'crosshatch' | 'noise' | 'grunge' | 'custom' | HatchType;
/** Material hatches, drawn as lines at any zoom and written to DXF as real hatches (see `utils/hatch.ts`). */
export type HatchType = 'section' | 'steel' | 'brick' | 'herringbone' | 'stone' | 'concrete' | 'gravel' | 'sand' | 'earth' | 'insulation' | 'foam' | 'wood';

/**
 * Vector pattern fill (active when fillStyle === 'pattern') — a parameterised,
 * seamless repeating motif painted in `color` over an optional `background`.
 * Rasterized + tiled into a shape-clipped buffer at render time (see
 * `utils/pattern-fill.ts`); exports as a real SVG `<pattern>` (`utils/svg-paint.ts`).
 */
export interface PatternFill {
    type: PatternType;
    color: string;          // foreground colour (#rrggbb)
    background?: string;    // tile background; 'transparent' (default) shows the canvas through
    scale?: number;         // overall motif zoom, 0.1–8 (default 1)
    spacing?: number;       // base motif spacing in px (default 12)
    strokeWidth?: number;   // line thickness / dot radius in px (default 2)
    angle?: number;         // rotation of the whole pattern in degrees (default 0)
    /** Seed for the procedural 'noise'/'grunge' motifs. Stored so a texture looks
     *  identical on every redraw, reload and export; vary it for a different grain. */
    seed?: number;

    // Custom pattern (type === 'custom') — a tile captured from selected artwork.
    tile?: string;          // data-URL raster of the source artwork (one tile)
    tileWidth?: number;     // intrinsic tile width in px (before scale)
    tileHeight?: number;    // intrinsic tile height in px (before scale)
}

/**
 * Gradient mesh fill (active when fillStyle === 'mesh'). An `rows × cols` grid
 * of coloured nodes (rows/cols are node counts, each ≥ 2); colours interpolate
 * bilinearly across each cell. Nodes sit on an even grid over the element's
 * bounding box, so only colours are stored (positions are derived).
 */
export interface MeshGradient {
    rows: number;       // node rows (≥ 2)
    cols: number;       // node columns (≥ 2)
    colors: string[];   // row-major node colours, length rows*cols (#rrggbb)
    /** Optional normalized (0..1) node positions, row-major, length rows*cols.
     *  Absent → an even grid. Boundary nodes stay on the 0/1 edges so the mesh
     *  always covers the element; interior nodes may move freely (warped mesh). */
    points?: { x: number; y: number }[];
    /** Smooth (bicubic Catmull-Rom) colour interpolation instead of per-cell
     *  bilinear — removes the soft creases at cell borders (C1). Even grid only. */
    smooth?: boolean;
}
export type StrokeStyle = 'solid' | 'dashed' | 'dotted';
// Built-in font keys, plus any custom-font key (e.g. "custom-1") added at runtime.
// The `(string & {})` keeps literal autocomplete for the built-ins while allowing
// arbitrary custom-font keys (see utils/custom-fonts.ts).
export type FontFamily = 'hand-drawn' | 'sans-serif' | 'monospace' | 'caveat' | 'poppins' | 'serif' | 'marker' | 'code' | (string & {});
export type TextAlign = 'left' | 'center' | 'right';
export type VerticalAlign = 'top' | 'middle' | 'bottom';
export type ArrowHead = 'arrow' | 'triangle' | 'dot' | 'circle' | 'bar' | 'diamond' | 'diamondFilled' | 'crowsfoot' | null;

export interface RichTextSpan {
    text: string;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    strikethrough?: boolean;
    color?: string;
    fontSize?: number;
    fontFamily?: FontFamily;
    // List properties
    listType?: 'bullet' | 'ordered' | 'none';  // Type of list item
    listLevel?: number;                         // Indent level (0-based, 0 = no indent)
    listIndex?: number;                         // For ordered lists, the item number
    // Marker overrides (set by PowerPoint import; absent = Yappy's default "•" / "1." look).
    listMarker?: string;                        // Bullet glyph, e.g. "▪", "–", "✓"
    listNumberStyle?: ListNumberStyle;          // Ordered: 1 / a / A / i / I
    listNumberSuffix?: ListNumberSuffix;        // Ordered: "1." / "1)" / "(1)" / "1"
    listMarkerColor?: string;                   // Marker colour when it differs from the text
    listMarkerScale?: number;                   // Marker size as a fraction of the text size
    listIndent?: number;                        // px from the text box's left edge to the item text
    listMarkerIndent?: number;                  // px from the text box's left edge to the marker
    paragraphSpaceBefore?: number;              // px of extra space above the paragraph this span starts
    paragraphAlign?: TextAlign;                 // alignment of the paragraph this span starts (absent = the element's textAlign)
    script?: 'super' | 'sub';                   // superscript / subscript: drawn at 60% size, raised / lowered
    baselineShift?: number;                     // px the run is raised (+) or lowered (−) from the line's baseline
    underlineStyle?: UnderlineStyle;            // with `underline`: the line's look (absent = one solid line)
    highlight?: string;                         // background colour behind just this run (a highlighter)
}

export type UnderlineStyle = 'single' | 'double' | 'dotted' | 'dashed' | 'wavy';

export type ListNumberStyle = 'decimal' | 'lower-alpha' | 'upper-alpha' | 'lower-roman' | 'upper-roman';
export type ListNumberSuffix = 'period' | 'paren' | 'parens' | 'none';

export interface GradientStop {
    offset: number; // 0 to 1
    color: string;
}

export type GradientType = 'linear' | 'radial' | 'conic';

export type BlendMode =
    | 'normal'
    | 'multiply'
    | 'screen'
    | 'overlay'
    | 'darken'
    | 'lighten'
    | 'color-dodge'
    | 'color-burn'
    | 'hard-light'
    | 'soft-light'
    | 'difference'
    | 'exclusion'
    | 'hue'
    | 'saturation'
    | 'color'
    | 'luminosity'
    | 'source-over'
    | 'destination-over'; // standard composite ops



export type Point = {
    x: number;
    y: number;
    p?: number; // pressure (0-1)
    t?: number; // timestamp for velocity calculation
};

export type EntranceAnimation = 'none' |
    // Attention seekers
    'bounce' | 'flash' | 'pulse' | 'rubberBand' | 'shakeX' | 'shakeY' | 'headShake' | 'swing' | 'tada' | 'wobble' | 'jello' | 'heartBeat' |
    // Back entrances
    'backInDown' | 'backInLeft' | 'backInRight' | 'backInUp' |
    // Bouncing entrances
    'bounceIn' | 'bounceInDown' | 'bounceInLeft' | 'bounceInRight' | 'bounceInUp' |
    // Fading entrances
    'fadeIn' | 'fadeInDown' | 'fadeInDownBig' | 'fadeInLeft' | 'fadeInLeftBig' | 'fadeInRight' | 'fadeInRightBig' | 'fadeInUp' | 'fadeInUpBig' | 'fadeInTopLeft' | 'fadeInTopRight' | 'fadeInBottomLeft' | 'fadeInBottomRight' |
    // Flippers
    'flip' | 'flipInX' | 'flipInY' |
    // Lightspeed
    'lightSpeedInRight' | 'lightSpeedInLeft' |
    // Rotating entrances
    'rotateIn' | 'rotateInDownLeft' | 'rotateInDownRight' | 'rotateInUpLeft' | 'rotateInUpRight' |
    // Specials
    'rollIn' | 'jackInTheBox' |
    'scaleIn' | // Added for compatibility
    // Draw effect
    'drawIn' |
    // Zooming entrances
    'zoomIn' | 'zoomInDown' | 'zoomInLeft' | 'zoomInRight' | 'zoomInUp' |
    // Sliding entrances
    'slideInDown' | 'slideInLeft' | 'slideInRight' | 'slideInUp' |
    // Text animations (for text elements only)
    'typewriter' | 'typewriterCursor' | 'wordByWord' | 'textScramble' | 'lineByLine' | 'charByChar' |
    // Table animations (for table elements only)
    'tableRowReveal' | 'tableColReveal' | 'tableCellFill' | 'tableHeatmapFadeIn' |
    'tableRowHighlight' | 'tableColPulse' | 'tableGridDraw' | 'tableHeaderSlam' |
    'tableCountUp' | 'tableAccordion' |
    'tableCellsAssemble' | 'tableLightningSplit' |
    // Code Block animations
    'codeLineHighlight' |
    // Data Structure animations
    'dsItemReveal' | 'dsHighlightSweep' | 'dsPointerWalk';

export type ExitAnimation = 'none' |
    // Back exits
    'backOutDown' | 'backOutLeft' | 'backOutRight' | 'backOutUp' |
    // Bouncing exits
    'bounceOut' | 'bounceOutDown' | 'bounceOutLeft' | 'bounceOutRight' | 'bounceOutUp' |
    // Fading exits
    'fadeOut' | 'fadeOutDown' | 'fadeOutDownBig' | 'fadeOutLeft' | 'fadeOutLeftBig' | 'fadeOutRight' | 'fadeOutRightBig' | 'fadeOutUp' | 'fadeOutUpBig' | 'fadeOutTopLeft' | 'fadeOutTopRight' | 'fadeOutBottomRight' | 'fadeOutBottomLeft' |
    // Flippers
    'flipOutX' | 'flipOutY' |
    // Lightspeed
    'lightSpeedOutRight' | 'lightSpeedOutLeft' |
    // Rotating exits
    'rotateOut' | 'rotateOutDownLeft' | 'rotateOutDownRight' | 'rotateOutUpLeft' | 'rotateOutUpRight' |
    // Specials
    'rollOut' | 'hinge' |
    'scaleOut' | // Added for compatibility
    // Draw effect
    'drawOut' |
    // Zooming exits
    'zoomOut' | 'zoomOutDown' | 'zoomOutLeft' | 'zoomOutRight' | 'zoomOutUp' |
    // Sliding exits
    'slideOutDown' | 'slideOutLeft' | 'slideOutRight' | 'slideOutUp' |
    // Text exit animations (for text elements only)
    'textDelete';

/** One extra fill in the appearance stack. */
export interface PaintFill { color: string; opacity?: number; visible?: boolean; pattern?: PatternFill; }
/** One extra stroke in the appearance stack. */
export interface PaintStroke { color: string; width: number; opacity?: number; dash?: 'solid' | 'dashed' | 'dotted'; dashArray?: number[]; visible?: boolean; }

/**
 * Live "Transform effect" (Illustrator's Effect ▸ Distort & Transform ▸ Transform):
 * a non-destructive modifier that renders `copies` accumulating ghost copies of the
 * element at draw time. Copy k (1..copies) has the transform applied k times, so a
 * per-step rotate/move/scale builds spirals, echoes, and radial fans. `expandTransformEffect`
 * bakes the ghosts into real elements. Rotate/scale pivot about `origin` (bbox fraction,
 * default centre). Absent = no effect (fully back-compatible).
 */
export interface TransformEffect {
    copies: number;        // additional copies beyond the original (0 = no-op)
    moveX?: number;        // per-step translation (element-local px, pre-rotation)
    moveY?: number;
    scaleX?: number;       // per-step scale multiplier (1 = none)
    scaleY?: number;
    rotate?: number;       // per-step rotation, degrees
    reflectX?: boolean;    // reflect each copy horizontally about the origin
    reflectY?: boolean;    // reflect each copy vertically about the origin
    originX?: number;      // rotate/scale pivot, bbox fraction 0..1 (default 0.5)
    originY?: number;
}

/**
 * Live 3D Extrude effect (Illustrator's Effect ▸ 3D ▸ Extrude & Bevel, "3D text" look):
 * a non-destructive modifier that draws an extruded back face + shaded side walls behind
 * the shape at render time, giving it depth. `angle` is the extrusion direction (degrees,
 * 0=right, 90=down), `depth` the length in px, `shade` the wall darkening (0..1). Absent =
 * flat shape (fully back-compatible). Bake with `expandExtrude`.
 */
/**
 * Live "Inflate" 3D effect (Illustrator's Effect ▸ 3D and Materials ▸ Inflate): puff a flat
 * closed shape into a lit, rounded body. Non-destructive — the outline is untouched; what
 * changes is that the fill becomes a shaded surface.
 *
 * There is no 3D geometry behind it. The shape is treated as a HEIGHT FIELD derived from the
 * distance transform of its own silhouette, so the puff follows whatever outline the shape
 * has, at any size. See `utils/inflate.ts` and `docs/inflate-3d-spec.md`.
 */
export interface Inflate3D {
    /** Dome height as a multiple of the shape's inscribed radius. 0 = off (`hasInflate`). */
    bulge: number;
    /** 0..1 extra smoothing of the form — rounder and softer, at the cost of fine relief. */
    softness?: number;
    /** Degrees; the direction the light comes FROM. 0 = the right, increasing anticlockwise.
     *  Page-space: the element's own rotation is taken out, so turning a shape does not drag
     *  its highlight round with it. */
    lightAngle: number;
    /** Degrees above the page, 0..90. 90 is straight on, which flattens the shading out. */
    lightHeight: number;
    /** 0..1 key light strength. */
    intensity?: number;
    /** 0..1 fill light — in practice, how dark the unlit side is allowed to go. */
    ambient?: number;
    /** 0..1. 0 is a tight glossy highlight, 1 is matte. */
    roughness?: number;
    /** 0..1 tints the highlight toward the fill colour, for a metal rather than a plastic. */
    metallic?: number;
    /** Specular colour (default white). */
    highlight?: string;
}

export interface Extrude3D {
    depth: number;
    angle: number;
    shade?: number;
    rotX?: number;   // tilt about the horizontal axis (deg) — foreshortens vertically
    rotY?: number;   // tilt about the vertical axis (deg) — foreshortens horizontally
    bevel?: number;  // bevel/chamfer size in px on the front edge (0 = flat front)
}

/**
 * Live "Turntable" effect (Adobe Project Turntable / Illustrator Mar-2026): spin a flat
 * 2D vector path around a vertical (or horizontal) axis as if it were a 3D object, keeping
 * the result a clean editable path at every angle. Non-destructive: a per-anchor depth `z`
 * is derived from `depthModel`, each point is rotated by `yaw`/`pitch` and projected back
 * to 2D at render time. `Bake` (`bakeTurntable`) commits the rotated path into `pathAnchors`
 * /`pathSubpaths` and drops this field. Absent = untouched flat path (fully back-compatible).
 * See `docs/turntable-plan.md`.
 */
export interface Turntable {
    axis: 'y' | 'x' | 'free';      // spin about the vertical (default), horizontal, or both
    yaw: number;                    // degrees about the vertical axis (the main slider)
    pitch?: number;                 // degrees of tilt about the horizontal axis
    depthModel: 'flat' | 'symmetry'; // how per-anchor z is derived (flat | symmetry bulge)
    depthScale?: number;            // symmetry bulge strength, px per unit half-width (default 0.6)
    axisX?: number;                 // symmetry mirror axis, element-local x (default: auto-detected)
    perspective?: number;           // 0 = orthographic (default); >0 = perspective divide strength
    baked?: boolean;                // once committed, anchors are replaced and this is cleared
    // ── Phase 2 ──
    reveal?: boolean;               // symmetry back-face: draw a mirrored back layer so the turn
                                    //   reveals occluded parts (reads as a closed 3D volume)
    cx?: number;                    // rotation-centre x, element-local (default: axisX ?? width/2).
    cy?: number;                    // rotation-centre y, element-local (default: height/2).
                                    //   For a GROUP turntable these hold the shared rig centre
                                    //   expressed in each member's own frame, so members orbit
                                    //   the common axis (position + shape) — not just spin in place.
    group?: boolean;                // this element is one member of a multi-element turntable rig
}

export interface DrawingElement {
    id: string;
    type: ElementType;
    x: number;
    y: number;
    width: number;
    height: number;

    // Common Styles
    strokeColor: string;
    backgroundColor: string;
    lidColor?: string; // Optional lid fill color for openBox shape
    lidStrokeColor?: string; // Optional lid stroke color for openBox shape
    backfaceStrokeColor?: string; // Optional stroke color for back-facing surfaces (facing away from viewer)
    fillStyle: FillStyle;
    strokeWidth: number;
    strokeStyle: StrokeStyle;
    /** Custom dash pattern (on/off pixel lengths, e.g. [12,4,3,4]). Overrides `strokeStyle`'s
     *  preset dash when present & non-empty. Empty/undefined → use the `strokeStyle` preset. */
    strokeDashArray?: number[];
    roughness: number;
    opacity: number; // 0-100
    angle: number; // radians
    renderStyle: 'sketch' | 'architectural';
    seed: number;
    roundness: null | { type: number };
    locked: boolean;
    /**
     * Hidden in the object tree. **Absent means visible** — every check must be
     * `visible !== false`, never `visible === true`, or every element saved
     * before this field existed disappears. (`Layer.visible` is a required
     * boolean and the layer panel already reads it that way, for the same
     * reason.) Hidden elements are skipped by rendering, hit-testing, area
     * select and export alike: something you cannot see must not be selectable,
     * and must not turn up in an exported file.
     */
    visible?: boolean;
    /**
     * Display name in the object tree. Absent → the tree shows a derived label
     * (the text content, or the shape type). Distinct from `id`, which is the
     * script-addressable handle that `renameElement` changes.
     */
    name?: string;
    link: string | null;
    tag?: string | null;
    /** Semantic part role for stick-figure-library imports:
     *  'body' | 'head' | 'accent' | 'prop' | 'face' | 'hair'.
     *  Enables one-click per-part recolour (outline vs accent vs hair) of a dropped figure. */
    sfRole?: string;
    /** On a `head` part: the face/hair it currently wears, so it can be restyled
     *  later from the Properties panel (the face is regenerated from the head's bbox). */
    sfFace?: { face: string; hair: string; hairColor: string; headFill: boolean };
    /** On a `face` / `hair` part: the id of the head part it belongs to. Lets a
     *  restyle replace exactly the right marks in a multi-figure scene. */
    sfHeadId?: string;
    /** Finer-grained stick-figure part tag, currently `'leg'` on the leg bones. Garments
     *  are derived from the leg polylines, so this is how a flattened figure gets its
     *  trousers restyled. */
    sfPart?: string;
    /** Which symbol of a typeset equation this path came from (e.g. `'\\pi'`, `'='`, `'2'`).
     *  Set by `Yappy.tex`, which stamps `data-tex-part` on MathJax's token groups before
     *  import; `Yappy.texPart(id, token)` looks elements up by it so a single symbol can be
     *  recoloured, highlighted or morphed on its own. */
    texPart?: string;
    /** Group id of the equation a `texPart` belongs to, so parts of two equations on the
     *  same canvas stay distinguishable. */
    texGroupId?: string;
    /** Animated stick-figure rig payload (element type 'stickRig'). The figure is drawn
     *  procedurally from a motion clip + the global clock; stroke/width come from this element. */
    stickRig?: {
        clip: string;
        speed?: number;
        facing?: 1 | -1;
        playing?: boolean;
        previewPhase?: number;
        /** TRANSIENT (render-override only, set by the frame-timeline evaluator during a
         *  pose tween): blend this pose toward another clip's pose by fraction `f`. */
        blendTo?: { clip: string; phase: number; f: number };
        /** Walk-along-a-path: the figure traverses element `pathId` over `dur` seconds. */
        path?: { pathId: string; dur: number; loop?: boolean; autoFace?: boolean };
        /** Timed action sequence (loops): each step plays `clip` for `dur` seconds. Overrides `clip`. */
        sequence?: { clip: string; dur: number }[];
        /** Expression drawn on the head each frame (see library/stick-figures/face.ts). */
        face?: string;
        /** Hair style drawn on the head each frame. */
        hair?: string;
        /** Fill for solid hair styles. */
        hairColor?: string;
        /** Fill the head white so the face reads over busy artwork. */
        headFill?: boolean;
        /** Face-part overrides on top of `face`; 'auto' = the expression's own. */
        eyes?: string;
        brows?: string;
        mouth?: string;
        accent?: string;
        /** Blink now and then while playing (library/stick-figures/anim/face-motion.ts). */
        blink?: boolean;
        /** Talking mouth: 'auto' (during the Talk clip), 'on' or 'off'. */
        talk?: 'auto' | 'on' | 'off';
        /** Expression changes at scene times (seconds); steps, not tweens. */
        faceKeys?: { t: number; face?: string; eyes?: string; brows?: string; mouth?: string; accent?: string }[];
        /** Trousers drawn under the leg bones (see library/stick-figures/garments.ts). */
        trousers?: string;
        trouserColor?: string;
        shoes?: string;
        shoeColor?: string;
        top?: string;
        topColor?: string;
        neck?: string;
        neckColor?: string;
    };

    // Specific to Linear (Line, Arrow, Pencil)
    points?: Point[] | number[];
    pointsEncoding?: 'packed' | 'flat'; // flat is [x, y, x, y...], packed could be delta encoded in future

    // Non-destructive partial erase ("erase mask"). Each stroke punches holes into
    // the rendered shape at render time via destination-out compositing — the shape
    // keeps its type/identity and stays fully editable. Points are element-local
    // (relative to x/y, in the unrotated/unscaled frame), flat-encoded [x, y, x, y...].
    // radius is in world units (eraser threshold + half stroke width).
    eraseStrokes?: { points: number[]; radius: number }[];
    // Control points for bezier curves and smart elbow routing
    // For bezier: [ { x, y } ] (absolute coordinates ideally, or relative to start/center?)
    // Let's use absolute coordinates for simplicity in hit testing, but they must move with shape
    controlPoints?: { x: number; y: number }[];
    startArrowhead?: ArrowHead;
    endArrowhead?: ArrowHead;
    startArrowheadSize?: number;
    endArrowheadSize?: number;

    // Specific to Text
    text?: string;
    rawText?: string;
    fontSize?: number;
    fontFamily?: FontFamily;
    /**
     * Weight on the CSS 100–900 axis. `boolean`/`string` are the legacy encodings (the old
     * Bold toggle wrote `true`, templates and the API write `'bold'`) and are still accepted
     * from saved documents — read it through `normalizeFontWeight`, never raw. `400` is
     * truthy, so `el.fontWeight ? …` reports a plain Regular as bold.
     */
    fontWeight?: number | boolean | string;
    /** CSS font-stretch keyword ('condensed' … 'expanded'): a variable font's width (`wdth`). */
    fontStretch?: string;
    /**
     * All Caps: shown, measured and exported in capitals while the text keeps the case it was
     * typed in (turn it off and the original comes back). Change Case rewrites the text instead.
     */
    allCaps?: boolean;
    /** Small Caps: lower-case letters drawn as small capitals (the font's own, or made from its capitals). */
    smallCaps?: boolean;
    /** Kerning: 'none' turns off the font's pair kerning (letters keep their plain advance widths). Absent = on. */
    fontKerning?: 'auto' | 'none';
    /** Text wrap: this object pushes the text of text boxes it overlaps aside (utils/text-wrap.ts).
     *  'box' around its bounding box, 'contour' around its outline, 'jump' none beside it. */
    textWrap?: 'none' | 'box' | 'contour' | 'jump';
    /** Distance kept between wrapped text and this object, px (default 12). */
    textWrapGap?: number;
    /** This text box ignores every object's text wrap. */
    ignoreTextWrap?: boolean;
    /** Rich text: px the first line of each paragraph starts in from the left (list items excluded). */
    paragraphIndent?: number;
    /** Rich text: px of extra space after each paragraph. */
    paragraphSpaceAfter?: number;
    /** 'normal' | 'italic'. `boolean` is the legacy encoding; read via `normalizeFontStyle`. */
    fontStyle?: boolean | string;
    textAlign?: TextAlign;
    verticalAlign?: VerticalAlign;
    /** Extra spacing between characters, in px (tracking). Can be negative to tighten. */
    letterSpacing?: number;
    /**
     * Horizontal scale of standalone text glyphs (Illustrator's Horizontal Scale), 1 = normal.
     * Set by dragging a text box's corner freely: font size follows the height and this
     * carries the rest of the stretch. The box (`width`) is the SCALED width; text lays out in
     * `width / textScaleX` and is drawn stretched to fill it.
     */
    textScaleX?: number;
    /** Line spacing (leading) as a MULTIPLE of the font size, CSS `line-height`-style —
     *  1.2 when unset, which is what every text element used before this was settable.
     *  A multiple rather than px so it survives resizing and still means something when
     *  rich-text spans on the same line have different sizes. Read it via
     *  `lineHeightFactorOf`/`lineHeightPx` (utils/text-line-height), never inline. */
    lineHeight?: number;
    /** Vertical Type: stack characters top→bottom, paragraphs as left→right columns. */
    verticalText?: boolean;
    /** Touch Type: per-character transforms (single-line text). dx/dy in px, scale (1=none), rot in radians.
     *  Optional `color` overrides the element's text colour for that one glyph. */
    charTransforms?: { dx: number; dy: number; scale: number; rot: number; color?: string; font?: string }[];
    /** Arcade visual builder: WHEN→DO game rules attached to this sprite. */
    behaviors?: import('./game/behavior-types').Behavior[];
    /** Width tool: per-point stroke widths along an open path (t in 0..1). */
    widthProfile?: { t: number; width: number }[];
    /** Live Paint: this element is a source outline of the named live-paint group. */
    livePaintGroupId?: string;
    /** Live Paint: this element is a generated region fill for the named group… */
    livePaintFillFor?: string;
    /** …filling the atomic face with this key (subset bitmask). */
    livePaintFaceKey?: string;
    containerId?: string | null;
    textColor?: string;
    textHighlightEnabled?: boolean;
    textHighlightColor?: string;
    textHighlightPadding?: number;
    textHighlightRadius?: number;
    // Text outline (Hollow/Splice text effects): stroke drawn around each glyph
    textStrokeEnabled?: boolean;
    textStrokeColor?: string;
    textStrokeWidth?: number;
    /** Active text-effect preset id (see config/text-effect-presets.ts) */
    textEffect?: string;

    // Rich text: per-span formatting (when present, takes priority over plain text)
    richText?: RichTextSpan[];
    richContainerText?: RichTextSpan[];

    // Text inside shapes (for labels on rectangles, circles, etc.)
    containerText?: string;
    /** Draggable in-shape label offset from its aligned position, in the element's
     *  unrotated local frame (px). Lets the user reposition the text within the shape. */
    textOffsetX?: number;
    textOffsetY?: number;
    labelPosition?: 'start' | 'middle' | 'end'; // For line/arrow labels

    // UML Specific (Multi-section text)
    attributesText?: string;
    methodsText?: string;

    // UML Class section layout (persisted when user drags dividers)
    umlHeaderHeight?: number;
    umlAttrHeight?: number;
    umlAttrScrollY?: number;
    umlMethodsScrollY?: number;

    // Specific to Image
    fileId?: string | null;
    scale?: [number, number]; // [x, y]
    crop?: { x: number; y: number; width: number; height: number } | null;
    status?: 'pending' | 'loaded' | 'error';
    dataURL?: string;
    mimeType?: string;

    // Image Filter Properties
    filterBrightness?: number;   // 0-200, default 100 (CSS brightness %)
    filterContrast?: number;     // 0-200, default 100 (CSS contrast %)
    filterSaturate?: number;     // 0-200, default 100 (CSS saturate %)
    filterBlur?: number;         // 0-20, default 0 (CSS blur in px)
    filterHueRotate?: number;    // 0-360, default 0 (CSS hue-rotate in degrees)
    filterInvert?: number;       // 0-100, default 0 (CSS invert %)
    filterSepia?: number;        // 0-100, default 0 (CSS sepia %)
    filterPreset?: string;       // Preset ID or 'custom'

    // Image Pixel Effect Properties (animated reveal/transform)
    pixelEffect?: 'sequential-ltr' | 'sequential-rtl' | 'sequential-ttb' | 'sequential-btt' |
    'random-pixels' | 'wave-center' | 'wave-corner' | 'scan-lines' |
    'block-reveal' | 'spiral' | 'glitch' | 'curtain-vertical' |
    'curtain-horizontal' | 'dissolve' | 'pixel-rain';
    pixelEffectProgress?: number; // 0-1, current progress of pixel effect animation
    pixelEffectDuration?: number; // Duration in ms for pixel effect animation
    pixelEffectParams?: {         // Effect-specific parameters
        lineHeight?: number;      // For scan-lines
        blockSize?: number;       // For block-reveal
        glitchIntensity?: number; // For glitch (0-1)
        waveCount?: number;       // For wave effects
        columnCount?: number;     // For pixel-rain: number of columns
        columnWidth?: number;     // For pixel-rain: width of each column
        trailLength?: number;     // For pixel-rain: trail length
    };

    // Specific to Video
    videoURL?: string;              // Source URL (MP4, WebM, YouTube, Vimeo)
    videoEmbedURL?: string;         // Computed embed URL for YouTube/Vimeo iframe
    videoPosterURL?: string;        // Poster/thumbnail image URL
    videoPosterDataURL?: string;    // Poster cached as data URL for canvas rendering
    videoAutoplay?: boolean;        // Auto-play in presentation mode
    videoLoop?: boolean;            // Loop playback
    videoMuted?: boolean;           // Muted by default
    videoLocked?: boolean;          // Lock position while playing
    videoProvider?: 'direct' | 'youtube' | 'vimeo' | 'unknown';

    // Meta
    groupIds?: string[];
    /** User-given names for the groups this element belongs to, keyed by the group id from
     *  `groupIds`. A group is not an entity — it exists only as an id shared by its members —
     *  so its name has to live on the members, and every member of a named group carries the
     *  same entry. Kept here rather than in a document-level map so the name travels with the
     *  elements through save/load, history, duplication and copy-paste for free. Read it with
     *  `groupNameOf` (utils/object-label), write it with `setGroupName` (store). */
    groupNames?: Record<string, string>;
    /** Membership of a generated doodle (`Yappy.createDoodle`): which doodle, which colour
     *  role this element draws, and everything needed to rebuild it — so selecting a doodle
     *  can reopen its knobs instead of leaving dead paths. On EVERY member, for the reason
     *  given on `groupNames`. */
    doodle?: DoodleStamp;
    boundElements?: { id: string; type: 'arrow' | 'text' | 'organicBranch' }[] | null;
    isSelected?: boolean;
    layerId: string; // Reference to parent layer
    startBinding?: { elementId: string; focus: number; gap: number; position?: string; anchorFractionX?: number; anchorFractionY?: number } | null;
    endBinding?: { elementId: string; focus: number; gap: number; position?: string; anchorFractionX?: number; anchorFractionY?: number } | null;
    arrowAnchorAlign?: 'top' | 'middle' | 'bottom'; // Bias left/right arrow anchors vertically
    curveType?: 'straight' | 'bezier' | 'elbow';
    /** Elbow only: the user has dragged a bend or segment, so `points` are theirs. Bound
     *  shapes moving re-attach the ends and keep the waypoints instead of re-routing;
     *  "Re-route automatically" (context menu) or `manualRoute: false` clears it. */
    manualRoute?: boolean;
    /** Elbow only: radius (px) of the rounded corner at each bend; 0 / unset = sharp. New
     *  elbows get 8 from the tool defaults and `connect()`; older drawings keep sharp bends. */
    elbowRadius?: number;
    constrained?: boolean; // Keep proportions
    autoResize?: boolean; // Auto-resize based on text
    /** Threaded text: the next text frame the story flows into (see utils/text-thread.ts). */
    threadNext?: string;
    /** Threaded text: the frame this one continues from. The story lives in the first frame's `text`. */
    threadPrev?: string;
    /** Threaded text, DERIVED: the part of the story this frame shows. Drawn instead of `text`. */
    threadText?: string;
    /** Threaded text, DERIVED: set on the last frame when the story does not fit (Illustrator's red +). */
    threadOverset?: boolean;
    /** Alternative text, read aloud by screen readers and written to PowerPoint, SVG and HTML exports. */
    altText?: string;
    /** Purely decorative: screen readers skip it, and the accessibility check doesn't ask for alt text. */
    decorative?: boolean;
    /** 'shrink': draw the text smaller (down to 25%) when it doesn't fit its box; sizes stay as set. Text boxes that don't auto-size, and shape labels. */
    textFit?: 'none' | 'shrink';
    flipX?: boolean; // Mirror horizontally
    flipY?: boolean; // Mirror vertically
    // Clipping / opacity mask. The mask shape has isClipMask=true (not drawn on its own);
    // each clipped element points at it via clipMaskId. maskType 'clip' = hard vector clip,
    // 'opacity' = the mask's luminance becomes the clipped content's alpha (soft fade).
    isClipMask?: boolean;
    clipMaskId?: string | null;
    maskType?: 'clip' | 'opacity';
    symbolId?: string; // for type 'symbolInstance' — id of the SymbolDef it instances
    /** Animation mode, movieclip instances only: how the clip's own timeline plays
     *  relative to the document playhead. 'loop' (default) wraps, 'once' clamps at
     *  the last frame, 'single' shows only `firstFrame`. */
    loopMode?: 'loop' | 'once' | 'single';
    /** Animation mode, movieclip instances only: the clip-local frame playback starts at (default 0). */
    firstFrame?: number;
    /** Animation mode: stable identity ACROSS keyframes of the same timeline row.
     *  F6 (Insert Keyframe) duplicates elements with fresh ids but copies contentId,
     *  so a motion tween knows which element in the next keyframe continues this one. */
    contentId?: string;
    // Appearance stack — extra fills/strokes drawn OVER the base shape, bottom-to-top.
    // Absent = just the base backgroundColor/strokeColor (fully back-compatible).
    appearance?: { fills?: PaintFill[]; strokes?: PaintStroke[] };
    // Live Transform effect — non-destructive accumulating copies (see TransformEffect).
    // Absent = no effect. Bakeable via expandTransformEffect.
    transformEffect?: TransformEffect;
    // Live 3D Extrude effect — shaded depth behind the shape (see Extrude3D). Bakeable via expandExtrude.
    extrude?: Extrude3D;
    // Live Inflate 3D effect — the fill becomes a lit, rounded surface (see Inflate3D).
    // Absent = flat fill. Owns the fill while present; the stroke still draws normally.
    inflate?: Inflate3D;
    // Live 3D Revolve (lathe) effect — spins the silhouette around its vertical axis into a solid.
    revolve3d?: { on?: boolean };
    // Live Turntable effect — rotate this vector path in pseudo-3D, staying editable (see Turntable).
    // Absent = flat path. Bakeable via bakeTurntable.
    turntable?: Turntable;
    // General Free-Transform shear factors (NOT the perspectiveBlock-specific skewX/skewY
    // below, which warp that shape's 3D back face). Applied about the element centre as the
    // matrix [[1, shearX],[shearY, 1]] — shearX shifts x by shearX·y, shearY shifts y by shearY·x.
    shearX?: number; // Horizontal shear factor (default: 0)
    shearY?: number; // Vertical shear factor (default: 0)
    // Envelope / mesh warp — non-affine free-distort by an R×C control-point grid (row-major
    // `points`, in the centred-local frame). `corners` [TL,TR,BR,BL] is the legacy 2×2 form,
    // still read for back-compat. Absent = no warp. See utils/envelope-warp.ts.
    warp?: { corners?: { x: number; y: number }[]; rows?: number; cols?: number; points?: { x: number; y: number }[]; smooth?: boolean;
        // Named warp preset (Arc/Arch/Flag/Wave/Rise/Bulge) + its bend amount [-1..1]. When set,
        // the control `points` are regenerated from the preset, so a bend slider stays live.
        preset?: string; bend?: number;
        /** Map the 4-corner cage projectively (a homography) rather than bilinearly — set by
         *  shapes drawn on a perspective plane, where bilinear puts the centre in the wrong
         *  place, and by the Ctrl/Cmd + corner-handle free distort, where pulling one corner
         *  of a quad IS a perspective change (bilinear would bow the two adjacent edges).
         *  Absent on every other warp, which stays bilinear. */
        projective?: boolean };
    /** Puppet Warp pins (centred-local coords): `base` = rest position, current = {x,y}. The
     *  warp grid is recomputed from pin displacements via RBF interpolation. */
    puppetPins?: { baseX: number; baseY: number; x: number; y: number }[];
    renderScale?: number; // Canvas-level scale for zoom animations (default: 1)
    parentId?: string | null;
    /** After-Effects transform parent: this element inherits the animated
     *  position/rotation/scale of `transformParentId` (composed at render time by the
     *  composition evaluator). Distinct from `parentId` (mindmap tree). See
     *  `docs/after-effects-plan.md` §12. */
    transformParentId?: string | null;
    /** Null object: an invisible transform holder used purely as an animation parent
     *  (renders as a small crosshair gizmo, excluded from export). */
    isNullObject?: boolean;
    /** Non-destructive compound shape (Illustrator "Compound Shapes"). A `path` element
     *  whose `pathSubpaths` are the live boolean result of these RETAINED source elements —
     *  the sources stay editable (release to get them back) and the operation can be changed
     *  after the fact. See `docs/compound-shapes-plan.md` / `makeCompoundShape`. */
    compoundOperands?: DrawingElement[];
    /** The boolean operation combining `compoundOperands` (default 'union'). */
    compoundOp?: 'union' | 'subtract' | 'intersect' | 'exclude';
    /** Adjustment layer: applies its CSS filter (blur/brightness/contrast/…) to everything
     *  rendered BENEATH it, within its bounds. Renders as a dashed gizmo while editing;
     *  the filter effect shows in presentation. See `createAdjustmentLayer`. */
    isAdjustmentLayer?: boolean;
    isCollapsed?: boolean;
    // Editable vector path ('path' element): ordered anchors (relative to origin) +
    // closed flag. The SVG `d` for rendering/hit-test is derived from these.
    pathAnchors?: PathAnchor[];
    pathClosed?: boolean;
    /** Which single-line (stroke) font this path was written with, when it came from `strokeText`. */
    strokeFontId?: string;
    // Multiple subpaths (holes / disjoint islands). When set, supersedes pathAnchors;
    // rendered + hit-tested with the even-odd fill rule. See PathSubpath.
    pathSubpaths?: PathSubpath[];
    // Per-tree mindmap layout direction (set on the root node); drives auto-reflow.
    mindmapDir?: 'horizontal-right' | 'horizontal-left' | 'vertical-down' | 'vertical-up' | 'radial' | 'balanced';
    poolContainerId?: string | null;   // ID of containing bpmnPool element
    poolLaneIndex?: number;            // 0-based lane index within the pool
    starPoints?: number; // Number of points for star shapes (3-12, default: 5)
    polygonSides?: number; // Number of sides for polygon shapes (3-20, default: 6)
    borderRadius?: number; // Corner radius percentage (0-50, default: 0)
    /** Per-corner overrides for `borderRadius`, in the SAME unit (percent of the shorter side)
     *  so resizing keeps the shape's character. A corner left undefined follows `borderRadius`,
     *  so setting one corner doesn't square the rest. Resolve via `utils/corner-radius`. */
    radiusTL?: number;
    radiusTR?: number;
    radiusBR?: number;
    radiusBL?: number;
    /** How the rounded corners are cut: 'round' (absent), 'scallop' or 'chamfer'. The
     *  radii keep their meaning: for scallop and chamfer they are the distance from the corner. */
    cornerStyle?: CornerStyle;
    /** Live corner rounding for triangles, polygons, stars and bursts: a PERCENT of the
     *  shorter side (0–50). Absent = sharp. Not `borderRadius`, which every element carries
     *  from the default styles. Cut in the shape `cornerStyle` picks. */
    cornerRoundness?: number;
    burstPoints?: number; // Number of points for burst shapes (8-32, default: 16)
    shapeRatio?: number; // 0-100 (Vertical ratio for cube, inner radius for star)
    sideRatio?: number; // 0-100 (Horizontal rotation for isometricCube)
    depth?: number; // 0-200 (Extrusion depth for solidBlock/perspectiveBlock/openBox)
    viewAngle?: number; // 0-360 (View angle for solidBlock/perspectiveBlock/openBox; axis direction for cylinder, 90 = upright)
    capRatio?: number; // 2-100 (Cylinder cap perspective: the cap's along-axis radius as a % of its cross-section radius)
    openAmount?: number; // 0-100 (How open the box lid is - lid lifts up and tilts back)
    lidPosition?: 'back' | 'front' | 'left' | 'right'; // Which edge the lid hinges on
    lidStyle?: 'single' | 'split' | 'double' | 'quad' | 'flaps'; // Single lid, split (French doors), double (opposite sides), quad (4 quarters), or flaps (2 half-lids meeting at center)
    openBoxPreset?: string; // Predefined openBox style preset ID
    showLidHinge?: boolean; // Show the hinge edge face of the lid for complete 3D appearance
    // OpenBox interaction properties
    enableClickToOpen?: boolean; // Enable click-to-open animation in presentation mode
    revealElementId?: string; // ID of element to reveal when box opens
    openAnimationDuration?: number; // Duration of open animation in ms
    revealAnimationType?: 'fadeIn' | 'slideUp' | 'scaleUp' | 'pop'; // Type of reveal animation
    restoreAfterReveal?: boolean; // Restore box and reveal element to initial state after animation
    taper?: number; // perspectiveBlock: 0-1, scaling of the back face.
                    // cylinder: -0.95..0.95, narrows one end into a truncated cone
                    // (+ the far cap, − the near cap; 0 = a plain tube).

    // Code block properties
    codeShowLineNumbers?: boolean; // Show line numbers in gutter (default true)
    codeStartLineNumber?: number;  // First line number (default 1)
    codeHighlightLine?: number;    // Currently highlighted line (for animation, -1 = none)
    codeScrollOffset?: number;     // Vertical scroll offset in px (for animation auto-scroll)
    // QR code properties (modules use strokeColor, the area behind uses backgroundColor)
    qrData?: string;               // Encoded text or URL
    qrErrorCorrection?: 'L' | 'M' | 'Q' | 'H'; // Error-correction level (default 'M')
    qrQuietZone?: number;          // Blank margin in modules, 0-10 (default 2)
    qrModuleStyle?: 'square' | 'rounded' | 'dots'; // Shape of the data modules (default 'square')
    qrFinderStyle?: 'square' | 'rounded' | 'circle'; // Shape of the three corner eyes (default 'square')
    qrFinderColor?: string;        // Corner-eye colour (default: strokeColor)
    qrLogo?: string;               // Image URL or data URL drawn in the centre; modules behind it are cleared
    qrLogoSize?: number;           // Logo width as a fraction of the code, 0.1-0.35 (default 0.2)
    // Data Structure visualization properties
    dsShowIndices?: boolean;       // Show index/position labels
    dsDirection?: 'horizontal' | 'vertical';  // Layout direction
    dsItemColor?: string;          // Cell/node fill color
    dsHighlightIndex?: number;     // Highlighted item index (-1 = none)
    dsPointerIndex?: number;       // Pointer/cursor position (for animations)
    dsCapacity?: number;           // Max visible cells / buckets
    dsAnimProgress?: number;       // Animation progress 0-100
    dsAnimStyle?: string;          // Active animation type name
    dsPersistChanges?: boolean;    // Keep CRUD changes after presentation (default false = reset)
    // BPMN properties
    bpmnEventType?: 'none' | 'message' | 'timer' | 'error' | 'signal' | 'conditional' | 'escalation' | 'compensation' | 'link' | 'terminate' | 'cancel';
    bpmnTaskType?: 'none' | 'user' | 'service' | 'script' | 'manual' | 'send' | 'receive' | 'businessRule';
    bpmnLoopType?: 'none' | 'standard' | 'parallel' | 'sequential' | 'compensation';
    bpmnNonInterrupting?: boolean;  // Non-interrupting event (dashed border)
    bpmnLaneCount?: number;         // Number of lanes inside a pool (1–6)
    bpmnLaneLabels?: string[];      // Per-lane label text array
    bpmnLaneHeights?: number[];     // Per-lane height ratios (fractions summing to 1.0)
    bpmnOrientation?: 'horizontal' | 'vertical';  // Pool orientation (default: horizontal)
    bpmnLaneColors?: string[];      // Per-lane background colors
    bpmnLaneTextColors?: string[];  // Per-lane text/label colors
    bpmnLaneCollapsed?: boolean[];  // Per-lane collapsed state
    bpmnPoolLabelSize?: number;     // Pool header column width (horizontal) or row height (vertical), in px
    bpmnLaneLabelSize?: number;     // Lane label column width (horizontal) or row height (vertical), in px
    bpmnIconScale?: number;      // Scale factor for BPMN icons/markers (0.5–2.0, default 1.0)
    bpmnIconColor?: string;      // Override color for BPMN icons (defaults to strokeColor)
    bpmnIconFilled?: boolean;    // Fill event/gateway icons instead of outline only
    dsHighlightIndex2?: number;    // Second highlighted item (for sort comparison/swap)
    dsHighlightColor?: string;     // Color token: 'comparing' | 'swapping' | 'sorted' | 'searching' | 'found' | 'notfound'
    dsHighlightColor2?: string;    // Color token for second highlight
    dsSortedBoundary?: number;     // Items with index < this are sorted (green tint, from left)
    dsSortedBoundaryEnd?: number;  // Items with index >= this are sorted (green tint, from right)
    // Pie Chart data (from Mermaid pie DSL)
    pieSlices?: Array<{ label: string; value: number; color?: string }>;
    // Bar Chart data (interactive Graph tool) — values normalised to the tallest bar.
    barValues?: number[];
    barLabels?: string[];
    // Gantt Chart data (from Mermaid gantt DSL)
    ganttTasks?: Array<{ id: string; label: string; section: string; startDate: string; endDate: string; duration: number; isCritical?: boolean; status?: 'done' | 'active' | 'default'; color?: string }>;
    // Journey Diagram data (from Mermaid journey DSL)
    journeyTasks?: Array<{ label: string; score: number; actors: string[]; section: string; color?: string }>;
    // Quadrant Chart data (from Mermaid quadrantChart DSL)
    quadrantData?: { title?: string; xAxisLabel?: [string, string]; yAxisLabel?: [string, string]; quadrantLabels: [string, string, string, string]; points: Array<{ label: string; x: number; y: number; color?: string }> };
    /** Data chart (`chart` elements): kind, categories, series and options. Edited in the chart
     *  data dialog; round-trips PowerPoint charts. See utils/chart/chart-layout.ts. */
    chart?: import('./utils/chart/chart-layout').ChartSpec;
    // XY Chart data (from Mermaid xychart DSL)
    xyChartData?: { title?: string; xAxis: { labels?: string[]; label?: string }; yAxis: { label?: string; min?: number; max?: number }; bars?: number[]; lines?: number[][] };
    skewX?: number; // -1 to 1 (X offset of back face)
    skewY?: number; // -1 to 1 (Y offset of back face)
    frontTaper?: number; // 0-1 (Scaling of front face)
    frontSkewX?: number; // -1 to 1 (X offset of front face)
    frontSkewY?: number; // -1 to 1 (Y offset of front face)
    tailX?: number;
    tailY?: number;
    innerRadius?: number;
    /**
     * Ellipse (`circle`) drawn as a pie, an open arc or a ring (utils/ellipse-arc.ts). Live:
     * the angles stay editable. Absent = a whole ellipse.
     */
    ellipseKind?: 'ellipse' | 'pie' | 'arc' | 'ring';
    /** Pie / arc / ring start and end, degrees counter-clockwise from +x (y up). Defaults 0 and 270. */
    arcStart?: number;
    arcEnd?: number;
    /** Ring: inner radius, percent of the outer one (1–95, default 50). */
    ringInner?: number;
    tailPosition?: number; // Tail position percentage (0-100, default: 20)
    drawInnerBorder?: boolean; // Toggle for double border
    innerBorderColor?: string; // Optional color (defaults to strokeColor if null)
    innerBorderDistance?: number; // Distance from outer border (padding)
    strokeLineJoin?: 'round' | 'bevel' | 'miter'; // Corner style (default: 'round')
    /**
     * End-cap style for OPEN strokes (pen paths, lines, freehand). 'butt' ends the line
     * flush at the last point; 'round'/'square' extend it by half the stroke width.
     * Default 'round' — the look every existing drawing was authored against.
     */
    strokeLineCap?: 'butt' | 'round' | 'square';
    /**
     * Where the stroke sits relative to the outline. 'center' (default) straddles it, the
     * way canvas strokes natively work; 'inside'/'outside' keep the stroke wholly within or
     * wholly outside the shape, so a border never eats into the artwork it frames.
     * Only meaningful for shapes with a closed outline — see utils/stroke-align.ts.
     */
    strokeAlign?: 'center' | 'inside' | 'outside';
    fillDensity?: number;
    // Shadow Properties
    shadowEnabled?: boolean;
    shadowColor?: string;
    shadowBlur?: number;
    shadowOffsetX?: number;
    shadowOffsetY?: number;
    // Effects — Feather (soft blurred edges) and Outer Glow (coloured halo, 0 offset)
    featherRadius?: number;            // px; >0 blurs the element's edges
    glowEnabled?: boolean;
    glowColor?: string;
    glowBlur?: number;                 // halo radius (px)
    objectCropMarks?: boolean;         // draw printer crop marks at this element's corners
    // Gradient Properties
    gradientStart?: string; // Deprecated in favor of gradientStops
    gradientEnd?: string;   // Deprecated in favor of gradientStops
    gradientDirection?: number; // Angle in degrees (0-360)
    gradientStops?: GradientStop[];
    gradientType?: GradientType;
    gradientPreset?: string; // Predefined gradient preset ID
    gradientHandlePositions?: { start: Point; end: Point };
    // Stroke gradient (Illustrator "gradient on stroke"). When present, the
    // architectural/SVG stroke is painted with this gradient; sketch strokes stay
    // solid (rough.js can't gradient a hand-drawn stroke) and fall back to strokeColor.
    strokeGradient?: {
        type?: 'linear' | 'radial';
        angle?: number;                // degrees, linear only (default 0 = left→right)
        stops: GradientStop[];         // need ≥2 to render a gradient
    };

    // Image Fill (active when fillStyle === 'image') — paints an image clipped to the shape outline
    backgroundImage?: string;          // Image URL or data URL used as the fill
    backgroundImageFit?: 'cover' | 'contain' | 'fill' | 'tile'; // How the image maps into the shape bounds (default 'cover')
    backgroundOpacity?: number;        // 0-1, opacity of the fill image (default 1)

    // Gradient mesh fill (active when fillStyle === 'mesh') — see MeshGradient
    /** Freeform gradient points (used when fillStyle === 'freeform'). */
    freeformGradient?: FreeformGradient;
    meshGradient?: MeshGradient;

    // Vector pattern fill (active when fillStyle === 'pattern') — see PatternFill
    patternFill?: PatternFill;

    // Global swatch links — when set, the colour follows the swatch's colour.
    // Cleared automatically if the fill/stroke colour is edited directly.
    fillSwatchId?: string;
    strokeSwatchId?: string;
    // Pattern-swatch link — when set, the pattern fill follows the library swatch
    // (redefining the swatch updates this element). Cleared on any direct pattern edit.
    patternSwatchId?: string;

    // Effects
    blendMode?: BlendMode;
    filter?: string; // CSS filter string (e.g. "blur(5px)")
    isEditing?: boolean;

    // Draw-in animation progress (0-100, undefined = not animating)
    drawProgress?: number;
    /** Fill mode (Alchemy-style): this freehand stroke renders as a filled silhouette.
     *  An explicit flag, NOT inferred from backgroundColor — freehand inherits a
     *  background from defaultElementStyles, so keying off that filled every stroke. */
    fillSilhouette?: boolean;


    // NEW: Robust Animation System
    /** @deprecated Use animations array instead */
    entranceAnimation?: EntranceAnimation;
    animations?: ElementAnimation[];
    isMotionPath?: boolean; // Can this element act as a path for others?

    // Text rendering on paths
    curvedText?: boolean;
    textPathOffset?: number;          // 0..1 start position along the path (default 0 = start / top of a loop)
    textPathSpacing?: number;         // extra px between glyphs for curved text (default 0)
    /** LEGACY baseline placement ('on' = just above, 'outside' = 0.4em to the right of travel —
     *  which was INSIDE a clockwise loop despite the name). Read only while neither
     *  `textPathPosition` nor `textPathDistance` is set; the panel no longer writes it. */
    textPathSide?: 'on' | 'outside';
    /** Which side of the path the letters sit on: a closed shape's outside / inside (above /
     *  below on an open path), or centred on the line. */
    textPathPosition?: 'outside' | 'center' | 'inside';
    /** Gap in px between the path and the near edge of the letters (0 = touching). */
    textPathDistance?: number;
    /** A Type-on-Path object (Illustrator model): a path that exists to carry its text. The path
     *  itself is an unpainted guide; you select it by its letters, and its text is styled only by
     *  the text controls. Created when text is put on a shape's outline. */
    typeOnPath?: boolean;
    /** On a Type-on-Path object made from a shape's outline: that shape's id. The shape's Text
     *  controls read and write this object, and Text on Path off there brings the text back. */
    textPathHostId?: string;
    textPathAlign?: 'start' | 'center'; // 'center' = textPathOffset marks the MIDDLE of the text (default 'start')
    textPathFlip?: boolean;           // run the text the other way round the path, on the other side (bottom-of-a-badge text)
    /** How each letter stands on the path: 'rotate' (default) turns with it, 'upright' stays vertical,
     *  'skew' keeps its sides vertical and leans with it (Illustrator's Rainbow / Stair Step / Skew). */
    textPathOrientation?: 'rotate' | 'upright' | 'skew';
    /** The shape a Type-on-Path object was made in from a text (Arch, Wave…); choosing another
     *  redraws its path, 'none' turns it back into plain text. Absent on paths you drew. */
    textPathPreset?: 'arch' | 'archDown' | 'wave' | 'circle';

    // Motion Graphics
    flowAnimation?: boolean;
    flowSpeed?: number;          // 0 to 10
    flowStyle?: 'dashes' | 'dots' | 'pulse';
    flowColor?: string;
    flowDensity?: number;        // 1 to 10
    flowReverse?: boolean;       // Reverse flow direction

    // NEW: Persistent Animations
    spinEnabled?: boolean;
    spinSpeed?: number;          // Degrees per frame or similar

    orbitEnabled?: boolean;
    orbitCenterId?: string;      // ID of element to orbit
    orbitRadius?: number;
    orbitSpeed?: number;
    orbitDirection?: 'cw' | 'ccw';
    ttl?: number; // Expiry timestamp (ms)
    presentationDrawn?: boolean; // Element created during presentation mode (erasable in presentation)

    // Pen Specific
    smoothing?: number;
    taperAmount?: number;
    /** Ink brush calligraphic nib angle, degrees (counter-clockwise from horizontal). See utils/calligraphy.ts. */
    nibAngle?: number;
    /** Ink brush nib roundness, 0–100 %. 100 (or absent) = a round nib, i.e. no calligraphy. */
    nibRoundness?: number;
    velocitySensitivity?: number;
    pressures?: number[];  // Per-point input pressure (0-1), aligned 1:1 with points. Apple Pencil force / pointer pressure. Drives variable width on inkbrush.

    // Table Specific
    tableRows?: number;           // number of data rows (default 3)
    tableCols?: number;           // number of columns (default 3)
    tableHeaders?: boolean;       // whether header row is shown (default true)
    tableData?: string[][];       // row-major cell data [row][col]
    tableColWidths?: number[];    // fractional widths per column (sum ≈ 1.0)
    tableRowHeights?: number[];   // fractional heights per row (sum ≈ 1.0, includes header)
    tableColOrder?: number[];     // column display order
    tableSortCol?: number;        // column index currently sorted (-1 = none)
    tableSortDir?: 'asc' | 'desc'; // sort direction
    tableHeaderColor?: string;    // header row background
    tableHeaderTextColor?: string; // header text color
    tableRowColor?: string;       // body row base color (even rows, or all if no alt)
    tableAltRowColor?: string;    // alternating (odd) row color
    tableColAlignments?: ('left' | 'center' | 'right')[]; // text alignment per column
    tableVerticalAlign?: 'top' | 'middle' | 'bottom'; // where text sits in its cell, whole table (default middle)
    tableSortArrows?: boolean;    // header sort arrows (click to sort); default true, off for tables opened from PowerPoint
    tableMergedCells?: { startRow: number; startCol: number; endRow: number; endCol: number }[]; // merged cell regions
    tableCellFormats?: TableCellFormat[][];  // per-cell format settings [row][col]
    tableCellBorders?: TableCellBorders[][]; // per-cell border settings [row][col]

    // Table animation
    tableAnimProgress?: number;   // 0-100, animated by animateElement()
    tableAnimStyle?: string;      // which table animation is active (e.g. 'rowReveal', 'colReveal')
}

// Helper type for table cell selection
export interface TableCellSelection {
    startRow: number;
    startCol: number;
    endRow: number;
    endCol: number;
}

// Table cell formatting
export type TableCellFormatType = 'text' | 'number' | 'currency' | 'percentage' | 'date';

export interface TableCellFormat {
    type: TableCellFormatType;
    // Number options
    decimalPlaces?: number;           // 0-10, default 2
    thousandsSeparator?: boolean;     // default true for number/currency
    // Currency options
    currencySymbol?: string;          // '$', '€', '£', '₹', '¥', etc.
    currencyPosition?: 'before' | 'after'; // default 'before'
    // Date options
    datePattern?: string;             // 'MM/DD/YYYY', 'DD-MMM-YYYY', 'YYYY-MM-DD', etc.
}

// Table cell border styling
export type TableBorderStyle = 'none' | 'thin' | 'medium' | 'thick';

export interface TableCellBorder {
    style: TableBorderStyle;
    color: string;
}

export interface TableCellBorders {
    top?: TableCellBorder;
    bottom?: TableCellBorder;
    left?: TableCellBorder;
    right?: TableCellBorder;
}

export interface Layer {
    id: string;
    name: string;
    visible: boolean;
    locked: boolean;
    opacity: number;    // 0-1
    order: number;      // Z-index for layer ordering (lower = background)
    backgroundColor?: string; // HEX or transparent
    colorTag?: string;     // Color name or hex for organizational tagging
    parentId?: string;     // ID of parent group layer
    isGroup?: boolean;     // Whether this layer is a container/group
    expanded?: boolean;    // For groups: whether child layers are visible in panel
    isMaster?: boolean;    // Master layer content repeats on every slide
    /** Blend mode applied to every object on the layer that doesn't set its own (see utils/layer-blend.ts). */
    blendMode?: BlendMode;
}

export interface GridSettings {
    enabled: boolean;       // Show grid
    snapToGrid: boolean;    // Snap to grid
    objectSnapping: boolean; // Snap to other elements
    gridSize: number;       // Grid spacing in pixels (default 20)
    gridColor: string;      // Grid line color
    gridOpacity: number;    // Grid opacity (0-1)
    /** Grid style. 'diagonal' (45°) and 'isometric' (30° + verticals) are angled
     *  lattices — see utils/grid-lattice.ts, which both the renderer and the snapper use. */
    style: 'lines' | 'dots' | 'diagonal' | 'isometric';
    /** Rotation of the whole grid in degrees. Snapping follows it. Default 0. */
    angle?: number;
    /** World point the lattice and the axes pass through. Default (0,0). */
    originX?: number;
    originY?: number;
    /** Draw every Nth line stronger (a major line). ≤ 1 or unset = all lines alike. */
    majorEvery?: number;
    /** Unit the Properties panel shows spacing and origin in. `gridSize` stays in world px. */
    unit?: 'px' | 'mm' | 'cm' | 'in';
    /** Draw the grid over the artwork instead of under it. Default false. */
    onTop?: boolean;
    /** Draw the two axis lines through the origin — shown even with the grid itself hidden. */
    showAxes?: boolean;
    axisColor?: string;
}

/**
 * A persistent ruler guide line. `axis: 'h'` is a horizontal guide at world y=`pos`;
 * `axis: 'v'` is a vertical guide at world x=`pos`. Created by dragging off a ruler.
 */
export interface Guide {
    id: string;
    axis: 'h' | 'v';
    pos: number;
}

export interface ViewState {
    scale: number;
    panX: number;
    panY: number;
    /**
     * Canvas (view) rotation in radians, about the viewport center. Default 0.
     * Rotates the whole canvas Procreate-style for comfortable freehand sketching
     * on large illustrations — orthogonal to pan/zoom. Optional so existing
     * persisted/serialized view states (which omit it) load as un-rotated.
     */
    rotation?: number;
}
