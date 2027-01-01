import { isArcKind } from './ellipse-arc';
import { BUILTIN_FONTS_CSS_URL } from "../config/builtin-fonts";
import { wrapTextBox, flowPlainLines, alignedTextTop, type FlowLine } from './text-wrap';
import { caseText } from './text-case';
import { inkbrushWidths, inkbrushPieces } from "./inkbrush-geometry";
import { hasNib } from "./calligraphy";
import { displayText } from "./text-thread";
import { arrowheadSize } from './arrowhead-size';
import { setJumpScene } from './connector-jumps';
import { setLabelScene, connectorLabelPlacement, estimateLabelSize } from './connector-labels';
import { lineHeightPx } from './text-line-height';
import { store, isLayerVisible, elementsInRenderOrder } from "../store/app-store";
import { unwrap } from "solid-js/store";
import { isPagedDocType, type Slide } from '../types/slide-types';
import { saveBlob, saveCanvas } from './save-file';
import { getSocialTarget, shapeMatches, encodeWithinBudget, socialFileName } from './social-export';
import { ownerSlideIndex, projectMasterPosition } from './slide-utils';
import { resolvePages, type PageSelection } from './page-range';
import { altTextsOf, writeAltTexts } from './pdf-alt-text';
import { hasFields, resolveFieldText } from './slide-fields';
import { renderElement } from "./render-element";
import { resolveDash } from "./stroke-dash";
import { renderSlideBackground, renderOpacityMasked } from "./canvas-renderer";
import { buildClipPath2D, maskFillRule } from "./clip-mask";
import { calculateAllAnimatedStates } from "./animation-utils";
import { applyCompositionOverrides } from "./animation/composition-evaluator";
import { evaluateTinyflyClips } from "./animation/tinyfly-clips";
import { evaluateTimelineAt } from "./animation/frame-timeline-evaluator";
import { effectiveTime } from "./animation/animation-engine";
import { sceneTime } from "./animation/scene-clock";
import rough from 'roughjs/bin/rough';
// jspdf (and the PPTX writer) are reached ONLY by exportToPdf / exportToPptx,
// but this module is statically imported by api.ts, the export dialog, doc-thumbnails
// and others for plain PNG/SVG export — so importing them at module level put the whole
// vendor-export chunk on the cold-load critical path. Loaded inside the two functions
// that need them instead; the other exports are unaffected.
import { resolveFontFamily, wrapText, getMeasurementRenderer, measureContainerText, getFontString } from "./text-utils";
import { drawTextAlongPath, getElementTextPath, textPathOptionsFor, curvedTextColor } from "./text-on-path";
import { fontShorthand, normalizeFontWeight, normalizeFontStyle } from "./font-variants";

/** Small caps and kerning-off on an exported text node: the canvas carries both beside the font. */
function svgTypeFeatures(node: Element, el: { smallCaps?: boolean; fontKerning?: string }): void {
    if (el.smallCaps) node.setAttribute('font-variant', 'small-caps');
    if (el.fontKerning === 'none') {
        const style = node.getAttribute('style');
        node.setAttribute('style', `${style ? `${style};` : ''}font-kerning:none`);
    }
}
import { calculateUmlClassLayout, calculateUml2SectionLayout } from "./uml-layout-utils";
import type { DrawingElement, Swatch, RichTextSpan } from "../types";
import {
    DEFAULT_VAR_PREFIX, elementColorVars, applyColorVars, buildThemeStyleSheet,
    type SvgThemeOptions,
} from "./svg-theme";
import { buildFilterString } from "./image-filter-utils";
import { spanDrawSize, layoutRichText, listMarkerText, listMarkerX, alignedLineX, type RichTextSegment, paragraphFormatOf, underlineGeometry, highlightBox } from "./rich-text-utils";
import { getShapeGeometry, getCentredShapeGeometry, type ShapeGeometry } from "./shape-geometry";
import { effectiveStrokeAlign } from "./stroke-align";
import { connectorGeometry } from "./connector-geometry";
import { layHatchGrounds, svgFillPaint, svgPatternDef } from "./svg-paint";
import { hasInflate } from "./inflate";
import { SvgRenderer } from "../rendering/SvgRenderer";
import { getImage, preloadImages } from "./image-cache";
import { rasterizeWarpedImage } from "./image-warp";
import { transformEffectRenderCopies, hasTransformEffect } from "./transform-effect";
import { elementsBounds, setPaintedBounds } from "./element-bounds";
import { growToInk } from "./ink-bounds";
export { elementsBounds };
import { hasExtrude, extrudeOwnsFront, renderExtrudeBody } from "./extrude";
import { hasRevolve, renderRevolve } from "./revolve";
import { showToast } from "../components/toast";
import { t } from "../i18n";
import type { PdfPageRegion } from "./pdf-vector";
import type { PrintProfileId } from "./color-management";
import { renderDimensions } from "./dimension-renderer";
import { dimensionShapeIds, dimensionsBounds } from "./dimension-ends";
import type { DimensionAnnotation } from "./dimension-geometry";
import { measureUnit, scaleAt } from "./measure-settings";
import { pxToUnit } from "./units";
import { appendDimensionSvg } from "./dimension-svg";

const SVGNS = 'http://www.w3.org/2000/svg';

/**
 * The bullet / number that sits in a list item's gutter, as a `<tspan>`.
 *
 * The canvas renderers (`text-renderer.ts`, `render-pipeline.ts`) draw it beside the
 * item's *first* segment — `seg.listMarker`, which word-wrapped continuation lines
 * never carry — at `xOffset + listMarkerX(span)`, in that span's own font. SVG export
 * emitted a tspan per segment but never the marker, so an exported list kept the indent
 * `layoutRichText` reserved for it and lost every bullet. Returns null for non-markers
 * so callers can just append the result.
 */
const listMarkerTspan = (
    seg: RichTextSegment,
    xOffset: number,
    fallback: { color: string; fontFamily: DrawingElement['fontFamily']; fontSize: number },
): SVGTSpanElement | null => {
    const span = seg.span;
    if (!seg.listMarker || !span.listType || span.listType === 'none') return null;
    const tspan = document.createElementNS(SVGNS, 'tspan') as SVGTSpanElement;
    tspan.textContent = listMarkerText(span);
    tspan.setAttribute('x', `${xOffset + listMarkerX(span)}`);
    tspan.setAttribute('fill', span.listMarkerColor || span.color || fallback.color);
    tspan.setAttribute('font-family', resolveFontFamily(span.fontFamily || fallback.fontFamily));
    tspan.setAttribute('font-size', `${(span.fontSize || fallback.fontSize) * (span.listMarkerScale ?? 1)}px`);
    if (span.bold) tspan.setAttribute('font-weight', 'bold');
    if (span.italic) tspan.setAttribute('font-style', 'italic');
    return tspan;
};

/**
 * The dimension annotations an export of `elements` carries — opt-in via Settings. One that
 * belongs to a shape left out is left out too, and so, when exporting a selection, is one with
 * no shape at all.
 */
function exportedDimensions(elements: DrawingElement[], onlySelected = false): DimensionAnnotation[] {
    if (!store.globalSettings.exportIncludeDimensions) return [];
    const ids = new Set(elements.map(e => e.id));
    return store.dimensionAnnotations.filter(d => {
        const needs = dimensionShapeIds(d);
        return needs.every(id => ids.has(id)) && (needs.length > 0 || !onlySelected);
    });
}

/**
 * Bake dimension annotations onto a world-space export ctx. Drawn at page size (scale 1), as the
 * SVG has them: they used to keep their size on screen, so a 2× picture had half-size labels.
 */
function paintDimensions(ctx: CanvasRenderingContext2D, elements: DrawingElement[], onlySelected = false) {
    renderDimensions(ctx, exportedDimensions(elements, onlySelected), elements, new Map(), 1, false, measureUnit(), scaleAt);
}

/** The box of everything `elements` paint, parts that lie outside their own boxes included. */
const paintedBounds = (elements: DrawingElement[], from = elementsBounds(elements)): Bounds =>
    growToInk(from, elements, (ctx, near) => {
        const rc = rough.canvas(ctx.canvas);
        for (const el of near) { try { renderElWithEffects(rc, ctx, el); } catch { /* the export skips or reports it */ } }
    });

setPaintedBounds(elements => paintedBounds(elements.filter(isExportable), elementsBounds(elements)));

/** `b`, grown to what `elements` of this posed scene paint past it: a video is framed to all of its moments. */
export function growToScene(b: Bounds, scene: DrawingElement[], elements = scene): Bounds {
    const before = scenePose;
    scenePose = new Map(scene.map(el => [el.id, el]));
    try { return paintedBounds(elements, b); } finally { scenePose = before; }
}

/** The area an export covers: the shapes, and the dimension lines and labels beside them. */
function exportBounds(elements: DrawingElement[], onlySelected = false): Bounds {
    const b = paintedBounds(elements);
    const d = dimensionsBounds(exportedDimensions(elements, onlySelected), elements, measureUnit(), scaleAt);
    return d ? {
        minX: Math.min(b.minX, d.minX), minY: Math.min(b.minY, d.minY),
        maxX: Math.max(b.maxX, d.maxX), maxY: Math.max(b.maxY, d.maxY),
    } : b;
}

interface Bounds { minX: number; minY: number; maxX: number; maxY: number; }

/** Decode every image the export will draw (element images + slide backgrounds) into the cache
 *  first — exporters render synchronously, so an un-cached image (e.g. one just placed on top of
 *  another) would otherwise export blank. */
export async function ensureExportImages(): Promise<void> {
    // Every field a renderer passes to getImage(). This once read `fillImageUrl`, a key nothing
    // writes, so image fills that the canvas had not drawn yet exported blank.
    await preloadImages([
        ...store.elements.filter(e => e.type === 'image').map(e => e.dataURL),
        ...store.elements.map(e => e.backgroundImage),
        ...store.elements.map(e => e.patternFill?.type === 'custom' ? e.patternFill.tile : undefined),
        ...store.elements.map(e => e.videoPosterDataURL || e.videoPosterURL),
        ...store.elements.map(e => e.qrLogo),
        ...store.slides.map(s => (s as any).backgroundImage),
    ]);
}

/**
 * Render one element to a raster canvas INCLUDING its live effects — the 3D-extrude body and
 * Transform-effect copies. `renderElement` alone draws only the flat base shape (effects live in
 * the canvas render hook), so exports must replay that hook or effects vanish from the output.
 */
function renderElWithEffects(rc: ReturnType<typeof rough.canvas>, ctx: CanvasRenderingContext2D, el: DrawingElement): void {
    // A mask shape is never artwork: the canvas skips it and uses it to clip its targets.
    if (el.isClipMask) return;
    const mask = el.clipMaskId ? (scenePose?.get(el.clipMaskId) ?? store.elements.find(e => e.id === el.clipMaskId)) : undefined;
    if (mask && el.maskType === 'opacity') {
        renderOpacityMasked(ctx, el, mask, false, 1);
        return;
    }
    const clipPath = mask ? buildClipPath2D(mask) : null;
    if (clipPath) { ctx.save(); ctx.clip(clipPath, maskFillRule(mask!)); }
    try { renderElUnmasked(rc, ctx, el); } finally { if (clipPath) ctx.restore(); }
}

function renderElUnmasked(rc: ReturnType<typeof rough.canvas>, ctx: CanvasRenderingContext2D, el: DrawingElement): void {
    if (el.isAdjustmentLayer) {
        // Filter everything already drawn beneath this region (no authoring gizmo in export).
        const filterStr = buildFilterString(el);
        if (filterStr !== 'none') {
            const canvas = ctx.canvas;
            const temp = document.createElement('canvas');
            temp.width = canvas.width; temp.height = canvas.height;
            const tctx = temp.getContext('2d');
            if (tctx) {
                tctx.drawImage(canvas, 0, 0);
                ctx.save();
                ctx.beginPath();
                ctx.rect(el.x, el.y, el.width, el.height);
                ctx.clip();
                ctx.filter = filterStr;
                const t = ctx.getTransform();
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.drawImage(temp, 0, 0);
                ctx.setTransform(t);
                ctx.filter = 'none';
                ctx.restore();
            }
        }
        return;
    }
    if (hasRevolve(el)) { renderRevolve(ctx, el); return; } // full lathe solid replaces the shape
    if (hasExtrude(el)) {
        renderExtrudeBody(ctx, el);
        if (extrudeOwnsFront(el)) return; // full 3D solid (tilt/bevel front) already drawn
    }
    if (hasTransformEffect(el)) {
        for (const copy of transformEffectRenderCopies(el)) renderElement(rc, ctx, copy);
        return;
    }
    renderElement(rc, ctx, el);
}

/** The posed scene from the latest `exportScene()` call, so masks clip with their posed shape. */
let scenePose: Map<string, DrawingElement> | null = null;

/**
 * Every element, in render order, as the canvas is showing it right now.
 *
 * Exports used to draw the STORED element, while the canvas draws the element with its
 * keyframe, tinyfly-clip and transform-parenting pose applied (and, in an animation document,
 * only the current frame's cels). A head parented to a neck, or anything with a track, came
 * out of PNG/JPG in its rest pose, displaced from the body it was attached to on screen. Same
 * override pipeline as `canvas.tsx` `draw`; every exporter starts here instead of from
 * `exportScene()`.
 */
function exportScene(): DrawingElement[] {
    const all = store.elements;
    const clock = effectiveTime();
    const anim = calculateAllAnimatedStates(all, clock, false);
    if (store.compositionTracks.length > 0 || store.tinyflyClips.length > 0 || all.some(e => e.transformParentId)) {
        const t = sceneTime(clock);
        const clipOverrides = store.tinyflyClips.length > 0 ? evaluateTinyflyClips(t, store.tinyflyClips, all) : undefined;
        applyCompositionOverrides(anim, all, t, store.compositionTracks, clipOverrides);
    }
    let visible: Set<string> | null = null;
    if (store.docType === 'animation' && store.animTimeline) {
        const ev = evaluateTimelineAt(store.animCurrentFrame, store.animTimeline, all);
        visible = ev.visible;
        for (const id in ev.overrides) {
            const existing = anim.get(id);
            if (existing) Object.assign(existing, ev.overrides[id]);
            else anim.set(id, { ...ev.overrides[id] } as any);
        }
    }
    const posed = elementsInRenderOrder(all)
        .filter(el => !visible || visible.has(el.id))
        .map(el => { const ov = anim.get(el.id); return ov ? { ...el, ...ov } as DrawingElement : el; });
    const scene = isPagedDocType(store.docType) && store.slides.length > 0 ? pagedScene(posed) : posed;
    scenePose = new Map(scene.map(el => [el.id, el]));
    return scene;
}

/**
 * One page's elements as the page shows them — its own artwork, the Slide Master's copy for that
 * page and field text filled in — in render order. Used by the Morph transition to draw the two
 * slides it moves between.
 */
export function pageScene(pageIndex: number): DrawingElement[] {
    const pages = [...store.slides].sort((a, b) => a.order - b.order);
    const page = store.slides[pageIndex];
    const idx = page ? pages.indexOf(page) : -1;
    if (idx < 0) return [];
    return exportScene().filter(el => isExportable(el) && ownerSlideIndex(el, pages) === idx);
}

/**
 * A paged document as its pages show it, which is what every exporter draws:
 *  - Slide Master artwork appears on EVERY page. It is stored once (on the page it was drawn
 *    on), and the canvas projects it onto whichever slide is showing; exports used to draw only
 *    the stored copy, so a master logo or footer came out on page 1 alone (bug #464). Each page
 *    gets its own copy at that page's position; copies off the home page get `<id>@page<n>`
 *    ids, with references between master elements (bindings, masks, parents) remapped to match.
 *  - Field text (`=Page ${slideNumber} of ${totalSlides}`, `${date}`) is filled in for the page
 *    it lands on. Exports used to print the raw formula.
 */
function pagedScene(posed: DrawingElement[]): DrawingElement[] {
    const pages = [...store.slides].sort((a, b) => a.order - b.order);
    const total = pages.length;
    const masterLayers = new Set(store.layers.filter(l => l.isMaster).map(l => l.id));
    const masterIds = new Set(posed.filter(el => masterLayers.has(el.layerId)).map(el => el.id));
    const date = new Date();
    const withFields = (el: DrawingElement, page: number): DrawingElement =>
        el.type === 'text' && hasFields(el.text) && page >= 0
            ? { ...el, text: resolveFieldText(el.text, { slideNumber: page + 1, totalSlides: total, date }) }
            : el;
    const out: DrawingElement[] = [];
    for (const el of posed) {
        if (!masterIds.has(el.id) || total < 2) {
            out.push(withFields(el, ownerSlideIndex(el, pages)));
            continue;
        }
        const home = ownerSlideIndex(el, pages);
        pages.forEach((page, i) => {
            const { x, y } = projectMasterPosition(el, page, pages);
            if (i === home) { out.push(withFields({ ...el, x, y }, i)); return; }
            const re = (id: string | null | undefined) => (id && masterIds.has(id) ? `${id}@page${i + 1}` : id);
            const copy: DrawingElement = {
                ...el, id: `${el.id}@page${i + 1}`, x, y,
                ...(el.clipMaskId && { clipMaskId: re(el.clipMaskId) }),
                ...(el.parentId && { parentId: re(el.parentId) }),
                ...(el.startBinding && { startBinding: { ...el.startBinding, elementId: re(el.startBinding.elementId)! } }),
                ...(el.endBinding && { endBinding: { ...el.endBinding, elementId: re(el.endBinding.elementId)! } }),
                ...(el.boundElements && { boundElements: el.boundElements.map(b => ({ ...b, id: re(b.id)! })) }),
            } as DrawingElement;
            out.push(withFields(copy, i));
        });
    }
    return out;
}

/** The fills rough.js draws itself; `svgFillPaint` makes the others. */
const ROUGH_FILLS = new Set<string>(['solid', 'hachure', 'cross-hatch', 'zigzag', 'dots', 'dashed', 'zigzag-line']);

/** Build an SVG <g> of the element's appearance-stack extras (centred frame), or null. */
function buildAppearanceSvgGroup(el: any, rc: any, options: any, defs: SVGElement): SVGGElement | null {
    const ap = el.appearance;
    if (!ap) return null;
    const fills = (ap.fills || []).filter((f: any) => f.visible !== false && f.color && f.color !== 'transparent');
    const strokes = (ap.strokes || []).filter((s: any) => s.visible !== false && s.color && s.color !== 'transparent' && s.width > 0);
    if (!fills.length && !strokes.length) return null;
    const geo = getShapeGeometry(el);
    const { ds, evenOdd } = geo ? geometryToDs(geo) : { ds: [] as string[], evenOdd: false };
    if (!ds.length) return null;
    const sketch = (el.renderStyle ?? 'sketch') === 'sketch';
    const g = document.createElementNS(SVGNS, 'g');
    g.setAttribute('transform', `translate(${el.x + el.width / 2}, ${el.y + el.height / 2})`);
    fills.forEach((f: any, fi: number) => {
        // A pattern is a real tiling <pattern>, filled plainly in both styles, as on the canvas.
        const patUrl = f.pattern ? svgPatternDef(f.pattern, defs, `${el.id}-ap${fi}`) : null;
        const fillColor = f.pattern ? (f.pattern.color || f.color) : f.color;
        for (const d of ds) {
            if (sketch && !patUrl) {
                g.appendChild(rc.path(d, { ...options, fill: fillColor, fillStyle: 'solid', stroke: 'none' }));
            } else {
                const p = document.createElementNS(SVGNS, 'path');
                p.setAttribute('d', d); p.setAttribute('fill', patUrl || fillColor); p.setAttribute('stroke', 'none');
                if (evenOdd) p.setAttribute('fill-rule', 'evenodd');
                if (f.opacity != null) p.setAttribute('fill-opacity', `${f.opacity}`);
                g.appendChild(p);
            }
        }
    });
    for (const s of strokes) {
        const daArr = resolveDash(s.dash, s.dashArray, [10, 10], [2, 8]);
        const da = daArr ? daArr.join(' ') : undefined;
        for (const d of ds) {
            if (sketch) {
                g.appendChild(rc.path(d, { ...options, stroke: s.color, strokeWidth: s.width, fill: 'none', strokeLineDash: daArr }));
            } else {
                const p = document.createElementNS(SVGNS, 'path');
                p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', s.color);
                p.setAttribute('stroke-width', `${s.width}`); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
                if (da) p.setAttribute('stroke-dasharray', da);
                if (s.opacity != null) p.setAttribute('stroke-opacity', `${s.opacity}`);
                g.appendChild(p);
            }
        }
    }
    return g;
}

/**
 * Build the full vector SVG for a `umlClass` / `umlInterface` element — header
 * (stereotype + name), the attribute / method compartments, and the divider lines.
 *
 * The generic export path only drew the box + `containerText` (the class name), so
 * the member compartments were silently dropped from exported SVG (the on-canvas
 * uml-class-renderer draws them via a clipped path that the geometry/containerText
 * export path never runs). This mirrors that renderer's layout — reusing
 * `calculateUmlClassLayout` / `calculateUml2SectionLayout` for identical geometry —
 * but emits plain `<text>`/`<line>` so it is crisp vector in both render styles.
 */
function buildUmlClassNode(el: DrawingElement): SVGGElement {
    const g = document.createElementNS(SVGNS, 'g') as SVGGElement;
    const mr = getMeasurementRenderer();
    const stroke = el.strokeColor || '#000';
    const strokeWidth = el.strokeWidth || 2;
    const textColor = el.textColor || el.strokeColor || '#000';
    const family = resolveFontFamily(el.fontFamily);
    const baseSize = el.fontSize || 20;
    const isInterface = el.type === 'umlInterface';

    // Outer box (fill + stroke).
    const box = document.createElementNS(SVGNS, 'rect');
    box.setAttribute('x', `${el.x}`); box.setAttribute('y', `${el.y}`);
    box.setAttribute('width', `${el.width}`); box.setAttribute('height', `${el.height}`);
    box.setAttribute('fill', el.backgroundColor && el.backgroundColor !== 'transparent' ? el.backgroundColor : 'none');
    box.setAttribute('stroke', stroke); box.setAttribute('stroke-width', `${strokeWidth}`);
    { const eda = resolveDash(el.strokeStyle, el.strokeDashArray, [10, 10], [2, 8]); if (eda) box.setAttribute('stroke-dasharray', eda.join(' ')); }
    g.appendChild(box);

    const divider = (y: number) => {
        if (y >= el.y + el.height) return;
        const l = document.createElementNS(SVGNS, 'line');
        l.setAttribute('x1', `${el.x}`); l.setAttribute('y1', `${y}`);
        l.setAttribute('x2', `${el.x + el.width}`); l.setAttribute('y2', `${y}`);
        l.setAttribute('stroke', stroke); l.setAttribute('stroke-width', `${strokeWidth}`);
        g.appendChild(l);
    };

    const centerText = (text: string, cy: number, size: number, weight?: string, fontStyle?: string) => {
        if (!text) return;
        const t = document.createElementNS(SVGNS, 'text');
        t.setAttribute('x', `${el.x + el.width / 2}`); t.setAttribute('y', `${cy}`);
        t.setAttribute('font-size', `${size}`); t.setAttribute('font-family', family);
        svgTypeFeatures(t, el);
        if (weight) t.setAttribute('font-weight', weight);
        if (fontStyle) t.setAttribute('font-style', fontStyle);
        t.setAttribute('fill', textColor);
        t.setAttribute('text-anchor', 'middle');
        t.setAttribute('dominant-baseline', 'central');
        t.textContent = text;
        g.appendChild(t);
    };

    // Member compartment: left-aligned, wrapped exactly like the on-canvas renderer.
    const memberFontSize = baseSize * 0.9;
    const memberEl = { ...el, fontSize: memberFontSize } as DrawingElement;
    const emitBand = (text: string, top: number) => {
        if (!text) return;
        const metrics = measureContainerText(mr, memberEl, text, el.width - 20);
        metrics.lines.forEach((ln: string, i: number) => {
            if (!ln) return;
            const t = document.createElementNS(SVGNS, 'text');
            t.setAttribute('x', `${el.x + 10}`);
            t.setAttribute('y', `${top + 10 + i * metrics.lineHeight}`);
            t.setAttribute('font-size', `${memberFontSize}`); t.setAttribute('font-family', family);
            svgTypeFeatures(t, el);
            t.setAttribute('fill', textColor);
            t.setAttribute('text-anchor', 'start');
            t.setAttribute('dominant-baseline', 'hanging');
            t.textContent = ln;
            g.appendChild(t);
        });
    };

    if (isInterface) {
        const layout = calculateUml2SectionLayout(mr, el, 'methodsText');
        divider(el.y + layout.headerHeight);
        centerText('«interface»', el.y + layout.headerHeight * 0.33, baseSize * 0.7, 'normal', 'italic');
        centerText(el.containerText || '', el.y + layout.headerHeight * 0.67, baseSize, 'bold');
        emitBand(el.methodsText || '', el.y + layout.headerHeight);
    } else {
        const layout = calculateUmlClassLayout(mr, el);
        centerText(el.containerText || '', el.y + layout.headerHeight / 2, baseSize, 'bold');
        divider(el.y + layout.headerHeight);
        if (layout.hasAttributes && layout.hasMethods) {
            divider(el.y + layout.headerHeight + layout.attrHeight);
        }
        emitBand(el.attributesText || '', el.y + layout.headerHeight);
        emitBand(el.methodsText || '', el.y + layout.headerHeight + layout.attrHeight);
    }

    return g;
}

/**
 * Shapes that draw more than their outline (a chart's bars, a cylinder's rim, a face's eyes) or
 * draw it differently. `getShapeGeometry` has a plain outline (it is for hit testing and
 * clipping), so exporting that lost the rest. These are recorded from the renderer instead.
 * `tests/svg-shape-detail.spec.ts` compares every shape with the canvas and fails if one is missing here.
 */
const DRAWS_MORE_THAN_OUTLINE = new Set<string>([
    'stickyNote', 'database', 'predefinedProcess', 'internalStorage', 'umlActor', 'umlNote', 'umlPackage',
    'umlComponent', 'umlState', 'umlLifeline', 'umlFragment', 'umlNode', 'umlArtifact', 'trophy', 'clock',
    'gear', 'target', 'rocket', 'key', 'book', 'eye', 'thoughtBubble', 'stickFigure', 'sittingPerson',
    'presentingPerson', 'thumbsUp', 'faceHappy', 'faceSad', 'faceConfused', 'checkboxChecked', 'tag', 'pin',
    'stamp', 'kubernetes', 'container', 'apiGateway', 'cdn', 'storageBlob', 'eventBus', 'microservice',
    'shield', 'barChart', 'pieChart', 'trendUp', 'trendDown', 'funnel', 'gauge', 'table', 'chart', 'bridge',
    'magnet', 'scale', 'seedling', 'mountain', 'bpmnExclusiveGateway', 'bpmnParallelGateway',
    'bpmnInclusiveGateway', 'bpmnSubProcess', 'bpmnDataObject', 'bpmnPool', 'bpmnEventGateway',
    'bpmnDataStore',
    'scroll', 'wavyDivider', 'doubleBanner', 'lightbulb', 'burstBlob', 'cylinder', 'umlHistory', 'flag',
    'handPointRight', 'questionMark', 'exclamationMark', 'checkbox', 'chainLink', 'bpmnAnnotation',
    'solidBlock', 'perspectiveBlock', 'openBox', 'isometricCube',   // each face has its own shade
]);

/** UML arrowheads that export as a filled/hollow glyph rather than an open-V. */
const UML_ARROWHEADS = new Set(['triangle', 'diamond', 'diamondFilled']);

/**
 * Build the polygon for a UML arrowhead glyph at (tipX, tipY), oriented along
 * `ang` (the line's travel direction, tip pointing forward). Hollow triangle =
 * generalization/realization; hollow diamond = aggregation; filled diamond =
 * composition. Mirrors the on-canvas path-renderer so exported SVG matches.
 */
function umlArrowheadGlyph(
    tipX: number, tipY: number, ang: number, headLen: number,
    kind: string, stroke: string, strokeWidth: number
): SVGPolygonElement {
    const c = Math.cos(ang), s = Math.sin(ang);
    const local: number[][] = kind === 'triangle'
        ? [[0, 0], [-headLen * Math.cos(Math.PI / 6), -headLen * Math.sin(Math.PI / 6)], [-headLen * Math.cos(Math.PI / 6), headLen * Math.sin(Math.PI / 6)]]
        : [[0, 0], [-headLen, -headLen / 2], [-2 * headLen, 0], [-headLen, headLen / 2]];
    const points = local
        .map(([lx, ly]) => `${(tipX + lx * c - ly * s).toFixed(2)},${(tipY + lx * s + ly * c).toFixed(2)}`)
        .join(' ');
    const poly = document.createElementNS(SVGNS, 'polygon');
    poly.setAttribute('points', points);
    poly.setAttribute('fill', kind === 'diamondFilled' ? stroke : '#ffffff');
    poly.setAttribute('stroke', stroke);
    poly.setAttribute('stroke-width', `${strokeWidth}`);
    return poly;
}

/*
 * `connectorCurvePath` used to live here, re-implementing the canvas's curve maths — which
 * is how the arrowheads came to be rotated to the bounding-box chord instead of the path's
 * tangent (docs/arrowhead-orientation-spec.md). The arrow branch below now takes both the
 * path and the angles from the shared `connectorGeometry` helper, so export and canvas
 * cannot disagree.
 */

/** Plain SVG <path> for a connector stroke `d`, styled from the element. */
function connectorPathEl(el: DrawingElement, d: string): SVGPathElement {
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', el.strokeColor || '#000');
    p.setAttribute('stroke-width', `${el.strokeWidth || 2}`);
    p.setAttribute('stroke-linecap', 'round');
    { const eda = resolveDash(el.strokeStyle, el.strokeDashArray, [10, 10], [2, 8]); if (eda) p.setAttribute('stroke-dasharray', eda.join(' ')); }
    return p;
}

/**
 * Convert a shape's geometry (centred frame: origin at the element centre) into one or
 * more SVG path `d` strings. Used to export shapes as true vector `<path>`s instead of
 * embedded raster images. Returns `{ ds, evenOdd }` — `evenOdd` requests the even-odd
 * fill rule (compound paths / holes).
 */
function geometryToDs(geo: ShapeGeometry): { ds: string[]; evenOdd: boolean } {
    const round = (n: number) => Math.round(n * 1000) / 1000;
    const collect = (g: ShapeGeometry, out: string[]): boolean => {
        let eo = false;
        if (g.type === 'rect') {
            const { x, y, w, h, r } = g;
            // `r` is a single radius for a uniformly rounded rect, or four (TL,TR,BR,BL) when
            // the corners are set independently. Each is capped at half the shorter side, and
            // a zero corner simply omits its arc so the two edges meet square.
            const cap = Math.min(Math.abs(w) / 2, Math.abs(h) / 2);
            const [tl, tr, br, bl] = (Array.isArray(r) ? r : [r || 0, r || 0, r || 0, r || 0])
                .map(v => Math.max(0, Math.min(v || 0, cap)));
            if (tl || tr || br || bl) {
                const arc = (rad: number, ex: number, ey: number) =>
                    rad ? ` A ${round(rad)} ${round(rad)} 0 0 1 ${round(ex)} ${round(ey)}` : '';
                out.push(
                    `M ${round(x + tl)} ${round(y)}`
                    + ` H ${round(x + w - tr)}` + arc(tr, x + w, y + tr)
                    + ` V ${round(y + h - br)}` + arc(br, x + w - br, y + h)
                    + ` H ${round(x + bl)}` + arc(bl, x, y + h - bl)
                    + ` V ${round(y + tl)}` + arc(tl, x + tl, y)
                    + ' Z');
            } else {
                out.push(`M ${round(x)} ${round(y)} h ${round(w)} v ${round(h)} h ${round(-w)} Z`);
            }
        } else if (g.type === 'ellipse') {
            const { cx, cy, rx, ry } = g;
            out.push(`M ${round(cx - rx)} ${round(cy)} a ${round(rx)} ${round(ry)} 0 1 0 ${round(rx * 2)} 0 a ${round(rx)} ${round(ry)} 0 1 0 ${round(-rx * 2)} 0 Z`);
        } else if (g.type === 'points') {
            const pts = g.points;
            if (pts.length >= 2) {
                let d = `M ${round(pts[0].x)} ${round(pts[0].y)}`;
                for (let i = 1; i < pts.length; i++) d += ` L ${round(pts[i].x)} ${round(pts[i].y)}`;
                if (g.isClosed !== false) d += ' Z';
                out.push(d);
            }
        } else if (g.type === 'path') {
            out.push(g.path);
            if ((g as any).evenOdd) eo = true;
        } else if (g.type === 'multi') {
            for (const s of g.shapes) eo = collect(s, out) || eo;
        }
        return eo;
    };
    const ds: string[] = [];
    const evenOdd = collect(geo, ds);
    return { ds, evenOdd };
}


/**
 * The pages an export writes, in order, each with the elements it owns (one page owns each
 * element: the same rule the editor uses, so a shape straddling the gutter between two pages is
 * not dropped from both). Every element is looked up once, whatever the number of pages.
 */
const pagesToExport = (elements: DrawingElement[], pages?: PageSelection): { slide: Slide; elements: DrawingElement[] }[] => {
    const chosen = resolvePages(pages, store.slides.length)?.map(i => store.slides[i].id);
    const sorted = [...store.slides].sort((a, b) => a.order - b.order);
    const all = sorted.map(slide => ({ slide, elements: [] as DrawingElement[] }));
    const raw = sorted.map(s => unwrap(s));     // tracked reads are far slower, and this is every object by every page
    for (const el of elements) all[ownerSlideIndex(unwrap(el), raw)]?.elements.push(el);
    return chosen ? all.filter(p => chosen.includes(p.slide.id)) : all;
};

/**
 * Render every page of a paged doc (design / slides), or those in `pages`, into one canvas — the
 * whole-document PNG/JPG export. Each page is drawn at its exact page bounds
 * (clipped, with its own background) and the pages are stacked vertically with
 * a gap, so the *entire* design is exported, not just the crop around elements.
 * The widest page sets the canvas width; narrower pages are centred.
 */
const PAGED_EXPORT_GAP = 40; // world-unit gap between stacked pages
function renderPagedDocToCanvas(scale: number, whiteBackground: boolean, selection?: PageSelection): HTMLCanvasElement | null {
    const pages = pagesToExport(exportScene().filter(isExportable), selection);
    const sortedSlides = pages.map(p => p.slide);
    if (sortedSlides.length === 0) return null;

    const maxW = Math.max(...sortedSlides.map(s => s.dimensions.width));
    const totalH = sortedSlides.reduce((sum, s) => sum + s.dimensions.height, 0)
        + PAGED_EXPORT_GAP * (sortedSlides.length - 1);

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(maxW * scale));
    canvas.height = Math.max(1, Math.round(totalH * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (whiteBackground) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.scale(scale, scale);

    const rc = rough.canvas(canvas);
    let destY = 0;
    for (const { slide, elements } of pages) {
        const { width: sW, height: sH } = slide.dimensions;
        const { x: sX, y: sY } = slide.spatialPosition;
        const destX = (maxW - sW) / 2; // centre narrower pages

        ctx.save();
        // Map this page's world rect onto its slot in the stacked output.
        ctx.translate(destX - sX, destY - sY);
        ctx.beginPath(); ctx.rect(sX, sY, sW, sH); ctx.clip();
        renderSlideBackground(ctx, rc, slide, sX, sY, sW, sH, store.theme);
        for (const el of elements) {
            try { renderElWithEffects(rc, ctx, el); } catch { /* skip */ }
        }
        paintDimensions(ctx, elements);
        ctx.restore();
        destY += sH + PAGED_EXPORT_GAP;
    }
    return canvas;
}

/**
 * The colour the document is actually drawn on.
 *
 * Every non-slide exporter used to hardcode `#ffffff` here, ignoring the canvas background
 * the user had set. Set the canvas to black and write in white, a perfectly ordinary thing
 * to do, and the exported file came back as blank white paper with invisible white text on
 * it. The drawing was in the file and nothing could be seen. Reported by a user, and the
 * failure is total rather than cosmetic, which is why it read as "export is broken".
 *
 * Slides never had this: they already read `slide.backgroundColor`. This is the same idea
 * for the infinite canvas, where `canvasBackgroundColor` is the equivalent. It defaults to
 * white, so nothing changes for anyone who never touched the setting.
 */
const documentBackground = (): string => store.canvasBackgroundColor || '#ffffff';

export const exportToPng = async (scale: number, background: boolean, onlySelected: boolean, pages?: PageSelection) => {
    const canvas = await renderPngCanvas(scale, background, onlySelected, pages);
    if (!canvas) return;
    // Save — prompts for a name and folder where the browser supports it (see save-file.ts).
    const paged = isPagedDocType(store.docType) && store.slides.length > 0 && !onlySelected;
    const name = !paged ? 'yappy_drawing.png' : store.docType === 'design' ? 'yappy_design.png' : 'yappy_slides.png';
    await saveCanvas(canvas, name, 'image/png');
};

/**
 * The PNG export's picture, without saving it: the whole drawing (or the selection), cropped to
 * its visual bounds — or, for paged documents, every page at full page bounds. Undefined when
 * there is nothing to draw. Shared by Export PNG and the editable `.yappy.png` save.
 */
export const renderPngCanvas = async (scale: number, background: boolean, onlySelected: boolean, pages?: PageSelection): Promise<HTMLCanvasElement | undefined> => {
    await ensureExportImages();
    // Paged docs (design / slides): export every page at full page bounds with its
    // background, not just the element-bounding-box crop.
    if (isPagedDocType(store.docType) && store.slides.length > 0 && !onlySelected) {
        return renderPagedDocToCanvas(scale, background, pages) ?? undefined;
    }

    let elements = exportScene().filter(isExportable); // drops hidden elements and null objects (adjustment layers still render their filter)
    setJumpScene(elements, store.globalSettings.connectorJumps !== false); // line jumps, same as the canvas
    setLabelScene(elements);                                                  // label lanes, same as the canvas
    if (onlySelected) {
        if (store.selection.length === 0) { showToast('Nothing selected — uncheck “Only selected” to export the whole drawing', 'info'); return undefined; }
        elements = elements.filter(el => store.selection.includes(el.id));
    }
    if (elements.length === 0) return undefined;

    // Visual bounds — rotation / stroke / shadow / extrude / transform-effect aware, so nothing
    // is cropped off the export (the raw x/y/w/h box misses all of those).
    const { minX, minY, maxX, maxY } = exportBounds(elements, onlySelected);

    // Padding
    const padding = 2;   // tight crop — avoid a transparent border (visual bounds already include stroke/effects)
    const width = maxX - minX + padding * 2;
    const height = maxY - minY + padding * 2;

    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    // Background
    if (background) {
        ctx.fillStyle = documentBackground();
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.scale(scale, scale);
    ctx.translate(-minX + padding, -minY + padding);

    // Render
    const rc = rough.canvas(canvas);
    elements.forEach(el => {
        renderElWithEffects(rc, ctx, el);
    });
    paintDimensions(ctx, elements, onlySelected);
    return canvas;
};

/**
 * Hidden objects (the object tree's eye toggle) must not appear in ANY export.
 * `visible !== false` — absent means visible, so documents predating the field
 * export exactly as before. Every element walk in this file goes through this.
 *
 * A hidden LAYER counts too. The canvas renderer skips whole layers whose eye is off
 * (`renderElements`), but this gate only ever looked at the element's own flag, so every
 * export — PNG, JPG, SVG, PDF, PPTX, Rasterize, Slice — quietly put the hidden layers back:
 * they were drawn, AND they widened the crop box that PNG/JPG/SVG size themselves from.
 * That is how a drawing exports as a small object off in one corner of a mostly empty
 * image — the box is being stretched by something the canvas never showed you.
 *
 * `isLayerVisible` is also false for a layer that does not exist, which deliberately matches
 * the canvas: it buckets elements by `layerId` and never draws a bucket with no layer, so an
 * element pointing at a deleted layer is invisible there too. Exporting it would be exporting
 * something the document does not show.
 *
 * Null objects are authoring gizmos (a crosshair to parent animation to), so they are never
 * exportable either. Three exporters used to filter them themselves and the rest drew the
 * crosshair; checking here covers every exporter that goes through this gate.
 */
const hasStyledUnderline = (span: RichTextSpan) => !!span.underlineStyle && span.underlineStyle !== 'single';

/**
 * A run's highlight (a rect behind the line) and styled underline (a path over it), placed as
 * the canvas places them: from the line's middle `midY`, the run's own size and raise.
 */
function svgRunDecorations(seg: RichTextSegment, xOffset: number, midY: number, baseFontSize: number, color: string): { behind: Element[]; over: Element[] } {
    const NS = 'http://www.w3.org/2000/svg';
    const behind: Element[] = [], over: Element[] = [];
    if (!seg.text) return { behind, over };
    const fs = spanDrawSize(seg.span, { fontSize: baseFontSize });
    const segY = midY + (seg.dy ?? 0);
    if (seg.span.highlight) {
        const b = highlightBox(segY, fs);
        const r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', `${xOffset + seg.x}`); r.setAttribute('y', `${b.y}`);
        r.setAttribute('width', `${seg.width}`); r.setAttribute('height', `${b.h}`);
        r.setAttribute('fill', seg.span.highlight);
        behind.push(r);
    }
    if (seg.span.underline && hasStyledUnderline(seg.span)) {
        const g = underlineGeometry(seg.span.underlineStyle, xOffset + seg.x, xOffset + seg.x + seg.width, segY + fs * 0.35, Math.max(1, fs / 14));
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', g.d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', color);
        p.setAttribute('stroke-width', `${g.width}`);
        if (g.dash) p.setAttribute('stroke-dasharray', g.dash.join(' '));
        over.push(p);
    }
    return { behind, over };
}

export const isExportable = (el: DrawingElement): boolean =>
    !el.isNullObject && !el.isClipMask && el.visible !== false && isLayerVisible(el.layerId);

/** Largest canvas edge browsers reliably allocate; beyond this `toDataURL` returns a blank image. */
const MAX_RASTER_EDGE = 16384;

/**
 * Render exactly the given elements to a PNG (Object ▸ Rasterize).
 *
 * Unlike `exportRegion`, which paints everything overlapping a rectangle, this
 * paints ONLY `ids` — so rasterizing a shape that overlaps other art doesn't
 * bake the neighbours into the bitmap. Bounds are the visual bounds (rotation /
 * stroke / shadow / effects aware) so nothing is clipped off, and the returned
 * rect is where the bitmap belongs in world space.
 */
export const rasterizeElements = async (
    ids: string[], scale = 2, background?: string,
): Promise<{ dataURL: string; x: number; y: number; width: number; height: number; pixelWidth: number; pixelHeight: number } | null> => {
    await ensureExportImages();
    const idSet = new Set(ids);
    // Layer order first, then document order — the order the CANVAS draws in, so the raster
    // stacks the same way the artwork does (see elementsInRenderOrder).
    const elements = exportScene().filter(el => idSet.has(el.id) && !el.isClipMask && isExportable(el));
    return rasterizePosed(elements, scale, background);
};

/**
 * `rasterizeElements` for elements that are already posed (from `exportScene()`), so a caller
 * rasterizing many objects one at a time — the PPTX exporter's per-object fallback — poses the
 * scene once instead of once per object.
 */
const rasterizePosed = (
    elements: DrawingElement[], scale = 2, background?: string,
): { dataURL: string; x: number; y: number; width: number; height: number; pixelWidth: number; pixelHeight: number } | null => {
    if (elements.length === 0) return null;

    const { minX, minY, maxX, maxY } = paintedBounds(elements);
    const padding = 2;                       // matches exportToPng's tight crop
    const width = maxX - minX + padding * 2;
    const height = maxY - minY + padding * 2;
    if (!(width >= 1) || !(height >= 1)) return null;

    // Clamp the resolution rather than handing the browser a canvas it will
    // silently fail to allocate.
    const safeScale = Math.max(0.05, Math.min(scale, MAX_RASTER_EDGE / Math.max(width, height)));

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * safeScale));
    canvas.height = Math.max(1, Math.round(height * safeScale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (background) {
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.scale(safeScale, safeScale);
    ctx.translate(-minX + padding, -minY + padding);

    const rc = rough.canvas(canvas);
    for (const el of elements) {
        try { renderElWithEffects(rc, ctx, el); } catch { /* skip a shape rather than lose the whole raster */ }
    }

    let dataURL: string;
    try { dataURL = canvas.toDataURL('image/png'); } catch { return null; }
    return {
        dataURL, x: minX - padding, y: minY - padding, width, height,
        pixelWidth: canvas.width, pixelHeight: canvas.height,
    };
};

/** Export an arbitrary world-space rectangle to PNG (Slice tool). Elements are clipped to it. */
export const exportRegion = (x: number, y: number, w: number, h: number, name = 'slice', scale = 2, download = true): string | undefined => {
    if (w < 1 || h < 1) return undefined;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    ctx.scale(scale, scale);
    ctx.translate(-x, -y);
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const rc = rough.canvas(canvas);
    for (const el of exportScene()) {
        if (el.isClipMask || !isExportable(el)) continue;
        if (el.x + el.width < x || el.x > x + w || el.y + el.height < y || el.y > y + h) continue;
        try { renderElWithEffects(rc, ctx, el); } catch { /* skip */ }
    }
    paintDimensions(ctx, exportScene());
    const url = canvas.toDataURL('image/png');
    if (download) { const link = document.createElement('a'); link.download = `${name}.png`; link.href = url; link.click(); }
    return url;
};

/** Export a single artboard region to PNG (elements clipped to its bounds). */
export const exportArtboard = (artboardId: string, scale = 1, download = true): string | undefined => {
    const ab = store.artboards.find(a => a.id === artboardId);
    if (!ab) return undefined;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(ab.width * scale));
    canvas.height = Math.max(1, Math.round(ab.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    if (ab.background && ab.background !== 'none' && ab.background !== 'transparent') {
        ctx.fillStyle = ab.background; ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.scale(scale, scale);
    ctx.translate(-ab.x, -ab.y);
    ctx.beginPath(); ctx.rect(ab.x, ab.y, ab.width, ab.height); ctx.clip();
    const rc = rough.canvas(canvas);
    for (const el of exportScene()) {
        if (el.isClipMask || !isExportable(el)) continue;
        if (el.x + el.width < ab.x || el.x > ab.x + ab.width || el.y + el.height < ab.y || el.y > ab.y + ab.height) continue; // outside the artboard
        try { renderElWithEffects(rc, ctx, el); } catch { /* skip */ }
    }
    paintDimensions(ctx, exportScene());
    const url = canvas.toDataURL('image/png');
    if (download) { const link = document.createElement('a'); link.download = `${ab.name}.png`; link.href = url; link.click(); }
    return url;
};

/**
 * Export a single page/slide to PNG at exact page bounds (elements clipped,
 * page background rendered). Used by paged docs (slides + design documents).
 */
/**
 * Render one page into a canvas of exactly `width` × `height` pixels. The page is scaled on each
 * axis separately, so a target a hair off the page's aspect ratio (see social-export's
 * shapeMatches) still comes out at the exact size instead of a pixel short from rounding.
 * `opaque` fills with the document background first — JPEG has no transparency.
 */
export const renderPageAtSize = (pageIndex: number, width: number, height: number, opaque: boolean): HTMLCanvasElement | undefined => {
    const slide = store.slides[pageIndex];
    if (!slide) return undefined;
    const { x: sX, y: sY } = slide.spatialPosition;
    const { width: sW, height: sH } = slide.dimensions;
    if (!(sW > 0 && sH > 0)) return undefined;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    if (opaque) {
        // The fill is the document's own background, not an assumed white.
        ctx.fillStyle = documentBackground();
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.scale(canvas.width / sW, canvas.height / sH);
    ctx.translate(-sX, -sY);
    ctx.beginPath(); ctx.rect(sX, sY, sW, sH); ctx.clip();
    const rc = rough.canvas(canvas);
    renderSlideBackground(ctx, rc, slide, sX, sY, sW, sH, store.theme);
    for (const el of exportScene()) {
        if (el.isClipMask || !isExportable(el)) continue;
        // Ownership (not overlap) — see renderPagedDocToCanvas.
        if (ownerSlideIndex(el, store.slides) !== pageIndex) continue;
        try { renderElWithEffects(rc, ctx, el); } catch { /* skip */ }
    }
    paintDimensions(ctx, exportScene().filter(el => ownerSlideIndex(el, store.slides) === pageIndex));
    return canvas;
};

export const exportPageToPng = (pageIndex: number, scale = 1, download = true, format: 'png' | 'jpeg' = 'png'): string | undefined => {
    const slide = store.slides[pageIndex];
    if (!slide) return undefined;
    const { width: sW, height: sH } = slide.dimensions;
    const canvas = renderPageAtSize(pageIndex, sW * scale, sH * scale, format === 'jpeg');
    if (!canvas) return undefined;
    const ext = format === 'jpeg' ? 'jpg' : 'png';
    const url = format === 'jpeg' ? canvas.toDataURL('image/jpeg', 0.92) : canvas.toDataURL('image/png');
    if (download) {
        const link = document.createElement('a');
        link.download = `${slide.name || `page-${pageIndex + 1}`}.${ext}`;
        link.href = url;
        link.click();
    }
    return url;
};

export type PlatformExportResult =
    | { ok: true; presetId: string; width: number; height: number; bytes: number; quality: number; overBudget: boolean; fileName: string; saved: boolean; blob: Blob }
    | { ok: false; reason: 'unknown-platform' | 'not-paged' | 'no-page' | 'shape-mismatch' | 'encode-failed' };

/**
 * Export one page for a social platform: the platform's exact pixel size and format, re-encoded
 * at lower quality if needed to stay under its upload limit. Only pages with the platform's
 * shape qualify — anything else would crop or distort the design, and Magic Resize is the tool
 * for changing shape. `download: false` returns the blob without saving.
 */
export const exportPageForPlatform = async (
    presetId: string,
    opts: { pageIndex?: number; download?: boolean; docName?: string } = {},
): Promise<PlatformExportResult> => {
    const target = getSocialTarget(presetId);
    if (!target) return { ok: false, reason: 'unknown-platform' };
    if (!isPagedDocType(store.docType) || store.slides.length === 0) return { ok: false, reason: 'not-paged' };
    const pageIndex = opts.pageIndex ?? store.activeSlideIndex;
    const slide = store.slides[pageIndex];
    if (!slide) return { ok: false, reason: 'no-page' };
    const { width: sW, height: sH } = slide.dimensions;
    if (!shapeMatches(sW, sH, target.width, target.height)) return { ok: false, reason: 'shape-mismatch' };

    await ensureExportImages();
    const canvas = renderPageAtSize(pageIndex, target.width, target.height, target.mime === 'image/jpeg');
    if (!canvas) return { ok: false, reason: 'encode-failed' };
    const encoded = await encodeWithinBudget(
        (mime, quality) => new Promise(res => canvas.toBlob(res, mime, quality)),
        target.mime, target.maxBytes,
    );
    if (!encoded) return { ok: false, reason: 'encode-failed' };

    const fileName = socialFileName(opts.docName, target);
    let saved = false;
    if (opts.download !== false) {
        const ext = target.mime === 'image/png' ? '.png' : '.jpg';
        saved = await saveBlob(encoded.blob, fileName, {
            description: `${target.name} image`,
            accept: { [target.mime]: [ext] },
        });
    }
    return {
        ok: true, presetId, width: canvas.width, height: canvas.height, bytes: encoded.blob.size,
        quality: encoded.quality, overBudget: encoded.overBudget, fileName, saved, blob: encoded.blob,
    };
};

export const exportToJpg = async (scale: number, onlySelected: boolean, pages?: PageSelection) => {
    await ensureExportImages();
    // Paged docs (design / slides): export every page at full page bounds.
    if (isPagedDocType(store.docType) && store.slides.length > 0 && !onlySelected) {
        const canvas = renderPagedDocToCanvas(scale, true, pages); // JPEG has no transparency
        if (!canvas) return;
        await saveCanvas(canvas, store.docType === 'design' ? 'yappy_design.jpg' : 'yappy_slides.jpg', 'image/jpeg', 0.92);
        return;
    }

    let elements = exportScene().filter(isExportable); // drops hidden elements and null objects (adjustment layers still render their filter)
    if (onlySelected) {
        if (store.selection.length === 0) { showToast('Nothing selected — uncheck “Only selected” to export the whole drawing', 'info'); return; }
        elements = elements.filter(el => store.selection.includes(el.id));
    }
    if (elements.length === 0) return;

    const __eb = exportBounds(elements, onlySelected);
    let minX = __eb.minX, minY = __eb.minY, maxX = __eb.maxX, maxY = __eb.maxY;

    const padding = 2;   // tight crop — avoid a transparent border (visual bounds already include stroke/effects)
    const width = maxX - minX + padding * 2;
    const height = maxY - minY + padding * 2;

    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // JPEG has no transparency, so this fill is always painted, with the document's own
    // background colour rather than an assumed white.
    ctx.fillStyle = documentBackground();
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.scale(scale, scale);
    ctx.translate(-minX + padding, -minY + padding);

    const rc = rough.canvas(canvas);
    elements.forEach(el => {
        renderElWithEffects(rc, ctx, el);
    });
    paintDimensions(ctx, elements, onlySelected);

    await saveCanvas(canvas, 'yappy_drawing.jpg', 'image/jpeg', 0.92);
};

export const copyCanvasAsPng = async (scale: number) => {
    await ensureExportImages();
    const elements = exportScene().filter(isExportable);
    if (elements.length === 0) return;

    const __eb = exportBounds(elements);
    let minX = __eb.minX, minY = __eb.minY, maxX = __eb.maxX, maxY = __eb.maxY;

    const padding = 2;   // tight crop — avoid a transparent border (visual bounds already include stroke/effects)
    const width = maxX - minX + padding * 2;
    const height = maxY - minY + padding * 2;

    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = documentBackground();
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.scale(scale, scale);
    ctx.translate(-minX + padding, -minY + padding);

    const rc = rough.canvas(canvas);
    elements.forEach(el => {
        renderElWithEffects(rc, ctx, el);
    });
    paintDimensions(ctx, elements);

    canvas.toBlob(async (blob) => {
        if (!blob) return;
        try {
            await navigator.clipboard.write([
                new ClipboardItem({ 'image/png': blob })
            ]);
        } catch (_) {
            // Clipboard API may not be available in all contexts
        }
    }, 'image/png');
};

export interface SvgExportOptions extends SvgThemeOptions {
    /** Only these pages of a paged document, cropped exactly to them: page numbers ('1-3, 5') or indexes ([0, 2]). */
    pages?: PageSelection;
    /**
     * Wrap every element in a bare `<g data-yappy-id="…">` so an animation library can
     * target it. The wrapper has no transform: the element's own rotate/flip stays on the
     * node inside, so a `transform` written to the wrapper composes with it rather than
     * replacing it. An attribute, not `id`, because two sketches on one page would
     * otherwise both contain `rect-1`.
     */
    elementIds?: boolean;
    /**
     * The unit the file's width and height are written in. `'mm'`, `'cm'` and `'in'` say how big
     * the drawing is on paper, so another app opens it at its true size; `'px'` (the default)
     * writes plain numbers, which some apps read at a different density. The size is the page's:
     * a drawing scale is not applied.
     */
    unit?: 'px' | 'mm' | 'cm' | 'in';
    /**
     * Internal (vector PDF): emit what svg2pdf can't render — SVG filters (shadow, glow,
     * feather) and `<mask>` (opacity masks) — as per-object bitmaps instead. The shape itself
     * stays vector wherever it can: a shadow/glow becomes a bitmap halo *under* the vector
     * shape; only feathered and opacity-masked objects are rasterised whole.
     */
    rasterEffects?: boolean;
    /** Internal (DXF): draw each element as this returns it, for example without the sketchy look. */
    prepare?: (el: DrawingElement) => DrawingElement;
}

/** A length for the SVG's own width/height: bare pixels, or a real unit to a thousandth of a millimetre. */
const svgLength = (px: number, unit: NonNullable<SvgExportOptions['unit']>): string =>
    unit === 'px' ? `${px}` : `${+pxToUnit(px, unit).toFixed(unit === 'mm' ? 3 : 4)}${unit}`;

/** Export as a file: builds the SVG, saves it, and returns the markup. */
export const exportToSvg = (onlySelected: boolean, themeOpts?: SvgExportOptions) => {
    const str = renderSvgString(onlySelected, themeOpts);
    if (str === undefined) return;
    const blob = new Blob([str], { type: 'image/svg+xml' });
    void saveBlob(blob, 'yappy_drawing.svg', { description: 'SVG image', accept: { 'image/svg+xml': ['.svg'] } });
    return str;
};

/** Build the SVG markup without saving it — the SDK's path, which must never download. */
export const renderSvgString = (onlySelected: boolean, themeOpts?: SvgExportOptions): string | undefined => {
    const built = buildExportSvg(onlySelected, themeOpts);
    return built ? new XMLSerializer().serializeToString(built.svg) : undefined;
};

/**
 * The export SVG as a live element, plus where world coordinates land in it.
 *
 * A world point (x, y) sits at (x - originX, y - originY) in the SVG's user space — which
 * is what lets the vector PDF exporter crop one page per slide out of a single build with
 * a viewBox, instead of re-running this whole function per page.
 */
export interface BuiltExportSvg {
    svg: SVGSVGElement;
    originX: number;
    originY: number;
    /** The elements that were drawn, after the hidden/selection filters. */
    elements: DrawingElement[];
}

/** Scale for the per-object bitmaps the SVG builder embeds (effects, opacity masks). */
const EFFECT_RASTER_SCALE = 2;

const hasEffect = (el: DrawingElement) => !!el.shadowEnabled || !!el.glowEnabled || (el.featherRadius ?? 0) > 0;

/**
 * The world-space box an element's effects can reach. `elementsBounds` pads by the stored
 * blur, but the renderer defaults an unset shadow blur to 10 and glow to 12 — pad for what is
 * actually drawn, plus the Gaussian's tail (it extends ~2σ past the nominal radius).
 */
function effectBounds(el: DrawingElement): Bounds {
    const b = paintedBounds([el]);
    const blur = Math.max(el.shadowEnabled ? (el.shadowBlur || 10) : 0, el.glowEnabled ? (el.glowBlur ?? 12) : 0, el.featherRadius || 0);
    const off = el.shadowEnabled ? Math.max(Math.abs(el.shadowOffsetX || 5), Math.abs(el.shadowOffsetY || 5)) : 0;
    const pad = blur + off + 4;
    return { minX: b.minX - pad, minY: b.minY - pad, maxX: b.maxX + pad, maxY: b.maxY + pad };
}

/**
 * Draw into a world-space box on a fresh canvas and return it as an SVG `<image>` placed at
 * that box. `draw` gets a context already transformed so world coordinates just work.
 */
function rasterImageNode(b: Bounds, draw: (ctx: CanvasRenderingContext2D, rc: ReturnType<typeof rough.canvas>) => void): SVGImageElement | null {
    const w = b.maxX - b.minX, h = b.maxY - b.minY;
    if (!(w > 0 && h > 0)) return null;
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * EFFECT_RASTER_SCALE);
    c.height = Math.ceil(h * EFFECT_RASTER_SCALE);
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    ctx.scale(EFFECT_RASTER_SCALE, EFFECT_RASTER_SCALE);
    ctx.translate(-b.minX, -b.minY);
    draw(ctx, rough.canvas(c));
    const img = document.createElementNS(SVGNS, 'image') as SVGImageElement;
    img.setAttribute('href', c.toDataURL('image/png'));
    img.setAttribute('x', `${b.minX}`);
    img.setAttribute('y', `${b.minY}`);
    img.setAttribute('width', `${w}`);
    img.setAttribute('height', `${h}`);
    return img;
}

/**
 * Shadow / glow / feather as an SVG filter on a wrapper outside the element's own transform —
 * the canvas offsets a shadow in unrotated space, and so does this. Mirrors
 * RenderPipeline.applyTransformations: feather blurs the shape (CSS `blur(r)` is σ = r), then a
 * shadow wins over a glow (canvas has one shadow slot), with σ = shadowBlur / 2.
 */
function effectFilter(el: DrawingElement, defs: SVGElement): string {
    const id = `yd-fx-${el.id}`;
    const b = effectBounds(el);
    const f = document.createElementNS(SVGNS, 'filter');
    f.setAttribute('id', id);
    f.setAttribute('filterUnits', 'userSpaceOnUse');
    f.setAttribute('x', `${b.minX}`);
    f.setAttribute('y', `${b.minY}`);
    f.setAttribute('width', `${b.maxX - b.minX}`);
    f.setAttribute('height', `${b.maxY - b.minY}`);
    f.setAttribute('color-interpolation-filters', 'sRGB');
    let input = 'SourceGraphic';
    if ((el.featherRadius ?? 0) > 0) {
        const blur = document.createElementNS(SVGNS, 'feGaussianBlur');
        blur.setAttribute('in', input);
        blur.setAttribute('stdDeviation', `${el.featherRadius}`);
        blur.setAttribute('result', 'feathered');
        f.appendChild(blur);
        input = 'feathered';
    }
    const shadow = el.shadowEnabled
        ? { color: el.shadowColor || 'rgba(0,0,0,0.3)', blur: el.shadowBlur || 10, dx: el.shadowOffsetX || 5, dy: el.shadowOffsetY || 5 }
        : el.glowEnabled ? { color: el.glowColor || '#ffd400', blur: el.glowBlur ?? 12, dx: 0, dy: 0 } : null;
    if (shadow) {
        const ds = document.createElementNS(SVGNS, 'feDropShadow');
        ds.setAttribute('in', input);
        ds.setAttribute('dx', `${shadow.dx}`);
        ds.setAttribute('dy', `${shadow.dy}`);
        ds.setAttribute('stdDeviation', `${shadow.blur / 2}`);
        ds.setAttribute('flood-color', shadow.color);
        f.appendChild(ds);
    }
    defs.appendChild(f);
    return `url(#${id})`;
}

/**
 * Just the shadow/glow of an element, as a bitmap, with none of the element in it: the shape is
 * drawn far off the canvas and its shadow offset by the same distance back into view. A glow is a zero-offset
 * shadow (RenderPipeline), so it is expressed as one here.
 *
 * This is the whole canvas shadow, including the part under the shape — which is what the
 * canvas shows through a semi-transparent fill. Knocking the shape out of a normal render
 * instead left a light seam (both edges anti-aliased) or, eroded, a dark rim of the bitmap's
 * own stroke peeking past the vector one.
 */
function haloImage(el: DrawingElement): SVGImageElement | null {
    const FAR = 100000; // world px — far enough that no shape pixel lands on the canvas
    const shadow = el.shadowEnabled
        ? { color: el.shadowColor || 'rgba(0,0,0,0.3)', blur: el.shadowBlur || 10, dx: el.shadowOffsetX || 5, dy: el.shadowOffsetY || 5 }
        : { color: el.glowColor || '#ffd400', blur: el.glowBlur ?? 12, dx: 0, dy: 0 };
    const moved = {
        ...el,
        x: el.x - FAR,
        featherRadius: 0, clipMaskId: null, glowEnabled: false,
        shadowEnabled: true,
        shadowColor: shadow.color,
        shadowBlur: shadow.blur,
        shadowOffsetX: shadow.dx + FAR, // world px; RenderPipeline scales it to device px
        shadowOffsetY: shadow.dy || 0.0001, // 0 would read as "unset" and default to 5
    } as DrawingElement;
    return rasterImageNode(effectBounds(el), (ctx, rc) => renderElUnmasked(rc, ctx, moved));
}

/** The mask element as the scene is posing it, or undefined when it isn't in the document. */
const maskFor = (el: DrawingElement): DrawingElement | undefined =>
    el.clipMaskId ? (scenePose?.get(el.clipMaskId) ?? store.elements.find(e => e.id === el.clipMaskId && e.isClipMask)) : undefined;

/** A `<clipPath>` for a mask shape, once per mask: its geometry, lifted to world space. */
function clipPathFor(mask: DrawingElement, defs: SVGElement): string | null {
    const id = `yd-clip-${mask.id}`;
    if (!defs.querySelector(`#${CSS.escape(id)}`)) {
        const geo = getCentredShapeGeometry(mask);
        if (!geo) return null;
        const { ds, evenOdd } = geometryToDs(geo);
        if (ds.length === 0) return null;
        const cp = document.createElementNS(SVGNS, 'clipPath');
        cp.setAttribute('id', id);
        cp.setAttribute('clipPathUnits', 'userSpaceOnUse');
        const cx = mask.x + mask.width / 2, cy = mask.y + mask.height / 2;
        const t = [`translate(${cx}, ${cy})`];
        if (mask.angle) t.push(`rotate(${(mask.angle * 180) / Math.PI})`);
        if (mask.flipX || mask.flipY) t.push(`scale(${mask.flipX ? -1 : 1}, ${mask.flipY ? -1 : 1})`);
        const path = document.createElementNS(SVGNS, 'path');
        path.setAttribute('d', ds.join(' '));
        path.setAttribute('transform', t.join(' '));
        // clip-rule, not fill-rule: same as maskFillRule on the canvas.
        if (evenOdd || maskFillRule(mask) === 'evenodd') path.setAttribute('clip-rule', 'evenodd');
        cp.appendChild(path);
        defs.appendChild(cp);
    }
    return `url(#${id})`;
}

/**
 * An SVG `<mask>` (luminance) for an opacity mask: the mask shape rendered as it looks, as a
 * bitmap — the content it masks stays vector. Same rule as the canvas: content α *= mask
 * luminance (renderOpacityMasked).
 */
function opacityMaskFor(mask: DrawingElement, defs: SVGElement): string | null {
    const id = `yd-mask-${mask.id}`;
    if (!defs.querySelector(`#${CSS.escape(id)}`)) {
        const shown = { ...mask, isClipMask: false, clipMaskId: null } as DrawingElement;
        const b = paintedBounds([shown]);
        const img = rasterImageNode(b, (ctx, rc) => renderElement(rc, ctx, shown));
        if (!img) return null;
        const m = document.createElementNS(SVGNS, 'mask');
        m.setAttribute('id', id);
        m.setAttribute('maskUnits', 'userSpaceOnUse');
        m.setAttribute('x', `${b.minX}`);
        m.setAttribute('y', `${b.minY}`);
        m.setAttribute('width', `${b.maxX - b.minX}`);
        m.setAttribute('height', `${b.maxY - b.minY}`);
        m.setAttribute('style', 'mask-type: luminance');
        m.appendChild(img);
        defs.appendChild(m);
    }
    return `url(#${id})`;
}

const wrapG = (child: SVGElement, attrs: Record<string, string>): SVGGElement => {
    const w = document.createElementNS(SVGNS, 'g') as SVGGElement;
    for (const [k, v] of Object.entries(attrs)) w.setAttribute(k, v);
    w.appendChild(child);
    return w;
};

export const buildExportSvg = (onlySelected: boolean, themeOpts?: SvgExportOptions): BuiltExportSvg | undefined => {
    let elements = exportScene().filter(isExportable); // drops hidden elements and null objects (adjustment layers still render their filter)
    if (onlySelected) {
        if (store.selection.length === 0) { showToast('Nothing selected — uncheck “Only selected” to export the whole drawing', 'info'); return; }
        elements = elements.filter(el => store.selection.includes(el.id));
    }
    // Paged docs (design / slides): include the full page area so the entire
    // design is exported, not just the element-bounding box.
    const paged = isPagedDocType(store.docType) && store.slides.length > 0 && !onlySelected;
    const pages = paged ? pagesToExport(elements, themeOpts?.pages) : [];
    if (themeOpts?.pages !== undefined && paged) {
        const kept = new Set(pages.flatMap(p => p.elements));
        elements = elements.filter(el => kept.has(el));
    }
    if (elements.length === 0 && !paged) return;
    if (themeOpts?.prepare) elements = elements.map(themeOpts.prepare);

    // Calculate Bounds
    const cropToPages = paged && themeOpts?.pages !== undefined;
    const __eb = cropToPages ? { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity } : exportBounds(elements, onlySelected);
    let minX = __eb.minX, minY = __eb.minY, maxX = __eb.maxX, maxY = __eb.maxY;
    if (paged) {
        pages.forEach(({ slide: s }) => {
            minX = Math.min(minX, s.spatialPosition.x);
            minY = Math.min(minY, s.spatialPosition.y);
            maxX = Math.max(maxX, s.spatialPosition.x + s.dimensions.width);
            maxY = Math.max(maxY, s.spatialPosition.y + s.dimensions.height);
        });
    }

    const padding = cropToPages ? 0 : 2;   // tight crop — avoid a transparent border (visual bounds already include stroke/effects)
    const width = maxX - minX + padding * 2;
    const height = maxY - minY + padding * 2;

    // Themed exports reference swatch colours as CSS variables so one file works
    // on a light page and a dark one. See utils/svg-theme.
    const themed = themeOpts?.theme === 'variables';
    const varPrefix = themeOpts?.varPrefix ?? DEFAULT_VAR_PREFIX;
    const swatchById = new Map(store.swatches.map(sw => [sw.id, sw]));
    const usedSwatches = new Map<string, Swatch>();

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg') as SVGSVGElement;
    const unit = themeOpts?.unit ?? 'px';
    svg.setAttribute('width', svgLength(width, unit));
    svg.setAttribute('height', svgLength(height, unit));
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    // A themed export stays transparent: the page it is embedded in owns the
    // background, and a baked white one defeats the point of theming.
    if (!themed) svg.style.backgroundColor = '#ffffff';

    // Embed Google Fonts for accurate text rendering in standalone SVG
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const fontStyle = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    fontStyle.textContent = `@import url('${BUILTIN_FONTS_CSS_URL}');`; // raw &: the serializer escapes it
    defs.appendChild(fontStyle);
    svg.appendChild(defs);

    const rc = rough.svg(svg);

    // Group for Translation
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('transform', `translate(${-minX + padding}, ${-minY + padding})`);
    svg.appendChild(g);

    // Paged docs: draw each page's background rect beneath its elements. Solid
    // colours export exactly; gradient/texture/image backgrounds fall back to the
    // page's base colour (full vector parity for those is out of scope here).
    if (paged) {
        pages.forEach(({ slide: s }) => {
            const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            rect.setAttribute('x', `${s.spatialPosition.x}`);
            rect.setAttribute('y', `${s.spatialPosition.y}`);
            rect.setAttribute('width', `${s.dimensions.width}`);
            rect.setAttribute('height', `${s.dimensions.height}`);
            rect.setAttribute('fill', s.backgroundColor || (store.theme !== 'light' ? '#121212' : '#ffffff'));
            // Marked so the PDF exporter can drop it when "background" is off.
            rect.setAttribute('data-yappy-page-bg', '');
            g.appendChild(rect);
        });
    }

    elements.forEach(el => {
        let node: SVGElement | null = null;
        let isCanvasFallback = false;
        let isPicture = false; // the raster kind of fallback, which has shadow, glow and feather baked in

        // Options
        const options: any = {
            seed: el.seed,
            roughness: el.roughness,
            stroke: el.strokeColor,
            strokeWidth: el.strokeWidth,
            fill: el.backgroundColor === 'transparent' ? undefined : el.backgroundColor,
            fillStyle: el.fillStyle,
            strokeLineDash: resolveDash(el.strokeStyle, el.strokeDashArray, [10, 10], [5, 10]),
        };

        // Architectural rect/circle/diamond fall through to the clean-path branch below
        // (leave node null) so they export as crisp vectors instead of rough/sketchy SVG.
        // So do sketchy ones whose fill rough.js doesn't have: a gradient, mesh, picture or pattern.
        const viaPath = (el.renderStyle ?? 'sketch') === 'architectural' || !ROUGH_FILLS.has(el.fillStyle ?? 'solid')
            || hasInflate(el) || (!!el.gradientType && (el.gradientType as string) !== 'none');

        if (el.type === 'umlClass' || el.type === 'umlInterface') {
            // Full UML box: header + attribute/method compartments + dividers.
            // Owns its own header-name text, so the generic containerText block
            // below is skipped for these types (see the `el.type !==` guards there).
            node = buildUmlClassNode(el);
        } else if (el.type === 'rectangle' && !viaPath) {
            node = rc.rectangle(el.x, el.y, el.width, el.height, options);
        } else if (el.type === 'circle' && !viaPath && !isArcKind(el)) {
            node = rc.ellipse(el.x + el.width / 2, el.y + el.height / 2, Math.abs(el.width), Math.abs(el.height), options);
        } else if (el.type === 'diamond' && !viaPath) {
            const dcx = el.x + el.width / 2;
            const dcy = el.y + el.height / 2;
            node = rc.polygon([
                [dcx, el.y],
                [el.x + el.width, dcy],
                [dcx, el.y + el.height],
                [el.x, dcy]
            ], options);
        } else if (el.type === 'line' || el.type === 'arrow' || el.type === 'bezier') {
            // Endpoints come from the shared helper so a rerouted connector (el.points) is
            // honoured rather than being flattened back onto the bounding box. `bezier` is a
            // connector too (the canvas draws it with the connector renderer); it used to fall
            // through to the shape path and export as "M NaN NaN …" (#502).
            const geom = connectorGeometry(el);
            const startX = geom.start.x, startY = geom.start.y;
            const endX = geom.end.x, endY = geom.end.y;

            const curveD = geom.d;

            // Heads wherever the canvas draws them: any connector with a start/end head set (a
            // line or curve with arrowheads exported bare before #502), plus the legacy default
            // end head on an `arrow` that has none recorded.
            if (el.type === 'arrow' || el.startArrowhead || el.endArrowhead) {
                const arrowG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                arrowG.appendChild(curveD ? connectorPathEl(el, curveD) : rc.line(startX, startY, endX, endY, options));

                // The tangent of the path at each end, NOT the bounding-box chord. These
                // differ by up to 45° on a default-control-point curve, which is the whole
                // of docs/arrowhead-orientation-spec.md.
                const startAngle = geom.startAngle;
                const angle = geom.endAngle;
                const startHeadLen = arrowheadSize(el, 'start');
                const endHeadLen = arrowheadSize(el, 'end');

                const headStroke = el.strokeColor || '#000';
                const headWidth = el.strokeWidth || 2;

                if (el.startArrowhead) {
                    // `startAngle` is already the OUTWARD direction at the start, so there is
                    // no `+ π` here any more — that term existed only to flip the single
                    // chord angle around for this end.
                    if (UML_ARROWHEADS.has(el.startArrowhead)) {
                        arrowG.appendChild(umlArrowheadGlyph(startX, startY, startAngle, startHeadLen, el.startArrowhead, headStroke, headWidth));
                    } else {
                        const p1 = { x: startX - startHeadLen * Math.cos(startAngle - Math.PI / 6), y: startY - startHeadLen * Math.sin(startAngle - Math.PI / 6) };
                        const p2 = { x: startX - startHeadLen * Math.cos(startAngle + Math.PI / 6), y: startY - startHeadLen * Math.sin(startAngle + Math.PI / 6) };
                        arrowG.appendChild(rc.line(startX, startY, p1.x, p1.y, options));
                        arrowG.appendChild(rc.line(startX, startY, p2.x, p2.y, options));
                    }
                }

                if (el.endArrowhead || (el.type === 'arrow' && !el.startArrowhead && !el.endArrowhead)) { // Default to end arrow if none specified for legacy
                    if (el.endArrowhead && UML_ARROWHEADS.has(el.endArrowhead)) {
                        arrowG.appendChild(umlArrowheadGlyph(endX, endY, angle, endHeadLen, el.endArrowhead, headStroke, headWidth));
                    } else {
                        const p1 = { x: endX - endHeadLen * Math.cos(angle - Math.PI / 6), y: endY - endHeadLen * Math.sin(angle - Math.PI / 6) };
                        const p2 = { x: endX - endHeadLen * Math.cos(angle + Math.PI / 6), y: endY - endHeadLen * Math.sin(angle + Math.PI / 6) };
                        arrowG.appendChild(rc.line(endX, endY, p1.x, p1.y, options));
                        arrowG.appendChild(rc.line(endX, endY, p2.x, p2.y, options));
                    }
                }
                node = arrowG;
            } else {
                node = curveD ? connectorPathEl(el, curveD) : rc.line(startX, startY, endX, endY, options);
            }
        } else if ((el.type === 'text' || el.type === 'richtext') && (displayText(el) || (el.richText && el.richText.length > 0))) {
            const textGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            // Horizontal scale: lay out in the unscaled width, then stretch the lines about the
            // box's left edge (inner <g>, so the outer node's rotate/flip transform still applies).
            const sx = el.textScaleX && el.textScaleX > 0 ? el.textScaleX : 1;
            const lw = el.width / sx;
            const fontSize = el.fontSize || 20;
            const fontFamily = resolveFontFamily(el.fontFamily);
            const textColor = el.textColor || el.strokeColor;
            const textAlign = el.textAlign || 'left';
            const padding = 4;

            // Rich text path
            if (el.richText && el.richText.length > 0) {
                const measureRenderer = getMeasurementRenderer();
                const availableWidth = Math.max(lw - padding * 2, 20);
                const defaults = { fontSize, fontFamily: el.fontFamily || 'sans-serif', lineHeight: el.lineHeight, allCaps: el.allCaps, smallCaps: el.smallCaps, fontKerning: el.fontKerning, ...paragraphFormatOf(el) };
                let layout = layoutRichText(measureRenderer, el.richText, availableWidth, defaults);
                // Aligned as on the canvas (Vertical Align): export used to centre every box.
                let verticalPadding = alignedTextTop(el.verticalAlign, el.height, layout.totalHeight, padding);
                // Text wrap around objects: the canvas's layout and alignment (utils/text-wrap.ts).
                const richSpans = el.richText;
                const wrapped = wrapTextBox(el, unwrap(store).elements, { left: el.x + padding, width: availableWidth }, padding, fontSize,
                    verticalPadding, flow => {
                        const l = layoutRichText(measureRenderer, richSpans, availableWidth, defaults, flow);
                        return { result: l, height: l.totalHeight };
                    });
                if (wrapped) { layout = wrapped.result; verticalPadding = wrapped.top; }

                let lineY = el.y + verticalPadding;
                for (let lineIdx = 0; lineIdx < layout.lineCount; lineIdx++) {
                    lineY += layout.lineGaps[lineIdx] ?? 0;
                    const box = layout.lineBoxes?.[lineIdx];
                    if (box) lineY = el.y + verticalPadding + box.top;
                    const lineHeight = layout.lineHeights[lineIdx];
                    const lineSegments = layout.segments.filter(s => s.lineIndex === lineIdx);
                    let lineWidth = 0;
                    if (lineSegments.length > 0) {
                        const last = lineSegments[lineSegments.length - 1];
                        lineWidth = last.x + last.width;
                    }

                    const boxLeft = el.x + padding + (box?.left ?? 0);
                    const xOffset = box
                        ? alignedLineX(layout.lineAligns[lineIdx], textAlign, lineWidth, boxLeft, boxLeft + box.width / 2, boxLeft + box.width)
                        : alignedLineX(layout.lineAligns[lineIdx], textAlign, lineWidth, el.x + padding, el.x + lw / 2, el.x + lw - padding);

                    const baselineY = lineY + lineHeight * 0.75;

                    // Create a <text> per line with <tspan> per segment
                    const textEl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                    textEl.setAttribute('y', `${baselineY}`);
                    svgTypeFeatures(textEl, el);
                    const runBehind: Element[] = [], runOver: Element[] = [];

                    for (const seg of lineSegments) {
                        const marker = listMarkerTspan(seg, xOffset, { color: textColor, fontFamily: el.fontFamily, fontSize });
                        if (marker) textEl.appendChild(marker);
                        const tspan = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
                        tspan.textContent = seg.text;
                        tspan.setAttribute('x', `${xOffset + seg.x}`);
                        tspan.setAttribute('fill', seg.span.color || textColor);
                        tspan.setAttribute('font-family', resolveFontFamily(seg.span.fontFamily || el.fontFamily));
                        tspan.setAttribute('font-size', `${spanDrawSize(seg.span, { fontSize })}px`);
                        // Every run gets its own y, so a raised or lowered one doesn't carry the next.
                        tspan.setAttribute('y', `${baselineY + (seg.dy ?? 0)}`);
                        if (seg.span.bold) tspan.setAttribute('font-weight', 'bold');
                        if (seg.span.italic) tspan.setAttribute('font-style', 'italic');
                        const deco: string[] = [];
                        // A styled underline is drawn as a path (svgRunDecorations); a plain one stays text-decoration.
                        if (seg.span.underline && !hasStyledUnderline(seg.span)) deco.push('underline');
                        if (seg.span.strikethrough) deco.push('line-through');
                        if (deco.length) tspan.setAttribute('text-decoration', deco.join(' '));
                        textEl.appendChild(tspan);
                        const dec = svgRunDecorations(seg, xOffset, lineY + lineHeight / 2, fontSize, seg.span.color || textColor);
                        runBehind.push(...dec.behind); runOver.push(...dec.over);
                    }
                    for (const n of runBehind) textGroup.appendChild(n);
                    textGroup.appendChild(textEl);
                    for (const n of runOver) textGroup.appendChild(n);
                    lineY += lineHeight;
                }
            } else {
                // Plain text path (original)
                // The numeric weight goes straight into SVG's `font-weight`, which takes the
                // 100–900 axis natively. The old `'bold' : 'normal'` collapsed every weight
                // to one of two, so a Light or SemiBold wordmark exported as Regular.
                const fontWeight = String(normalizeFontWeight(el.fontWeight));
                const fontStyleStr = normalizeFontStyle(el.fontStyle);
                const lineHeight = lineHeightPx(fontSize, el);
                const measureRenderer = getMeasurementRenderer();
                measureRenderer.font = fontShorthand(el.fontWeight, el.fontStyle, fontSize, fontFamily, el.fontStretch, !!el.smallCaps);
                const availableWidth = Math.max(lw - padding * 2, 20);
                const paragraphs = displayText(el).split('\n'); // a threaded frame's own share
                const lines: string[] = [];
                paragraphs.forEach(para => {
                    if (para === '') lines.push('');
                    else lines.push(...wrapText(measureRenderer, para, availableWidth));
                });

                let textAnchor = 'start';
                let xPos = el.x + padding;
                if (textAlign === 'center') { textAnchor = 'middle'; xPos = el.x + lw / 2; }
                else if (textAlign === 'right') { textAnchor = 'end'; xPos = el.x + lw - padding; }

                // The canvas's block height and Vertical Align (export used to centre every box,
                // measuring a full line height under the last line).
                const totalTextHeight = lines.length > 0 ? (lines.length - 1) * lineHeight + fontSize : 0;
                let verticalPadding = alignedTextTop(el.verticalAlign, el.height, totalTextHeight, padding);

                // Text wrap around objects: lines in their own spans, aligned as on the canvas.
                let flowLines: FlowLine[] | null = null;
                if (!el.autoResize) {
                    const wrapped = wrapTextBox(el, unwrap(store).elements, { left: el.x + padding, width: availableWidth }, padding, fontSize, verticalPadding, flow => {
                        const fl = flowPlainLines(t => measureRenderer.measureText(t).width, paragraphs, lineHeight, availableWidth, flow);
                        return { result: fl, height: fl.length ? Math.max(...fl.map(l => l.top)) + fontSize : 0 };
                    });
                    if (wrapped) { flowLines = wrapped.result; verticalPadding = wrapped.top; lines.length = 0; lines.push(...flowLines.map(l => l.text)); }
                }

                lines.forEach((line, index) => {
                    const textEl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                    textEl.textContent = line || '\u00A0';
                    const fb = flowLines?.[index];
                    const fx = fb ? el.x + padding + fb.left + (textAlign === 'center' ? fb.width / 2 : textAlign === 'right' ? fb.width : 0) : xPos;
                    textEl.setAttribute('x', `${fx}`);
                    textEl.setAttribute('y', `${el.y + verticalPadding + (fb ? fb.top : index * lineHeight) + fontSize}`);
                    textEl.setAttribute('fill', textColor);
                    textEl.setAttribute('font-family', fontFamily);
                    textEl.setAttribute('font-size', `${fontSize}px`);
                    textEl.setAttribute('font-weight', fontWeight);
                    textEl.setAttribute('font-style', fontStyleStr);
                    if (el.fontStretch && el.fontStretch !== 'normal') textEl.setAttribute('font-stretch', el.fontStretch);
                    svgTypeFeatures(textEl, el);
                    textEl.setAttribute('text-anchor', textAnchor);
                    textGroup.appendChild(textEl);
                });
            }
            if (Math.abs(sx - 1) > 1e-3) {
                const stretch = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                stretch.setAttribute('transform', `translate(${el.x}, 0) scale(${sx}, 1) translate(${-el.x}, 0)`);
                while (textGroup.firstChild) stretch.appendChild(textGroup.firstChild);
                textGroup.appendChild(stretch);
            }
            node = textGroup;
        } else if ((el.type === 'fineliner' || el.type === 'inkbrush' || el.type === 'marker' || el.type === 'ink') && el.points) {
            // Helper to normalize
            // Detect encoding by the actual runtime type, not el.pointsEncoding —
            // finalized strokes are {x,y} objects but may carry a stale 'flat' flag.
            let points: { x: number, y: number }[] = [];
            if (el.points.length > 0 && typeof el.points[0] === 'number') {
                const flat = el.points as number[];
                for (let i = 0; i < flat.length; i += 2) points.push({ x: flat[i], y: flat[i + 1] });
            } else {
                points = el.points as { x: number, y: number }[];
            }
            if (points.length > 1) {
                // Simplified SVG Path for these tools
                // Ideally we duplicate the exact bezier logic from renderElement.ts, 
                // but for now a simple polyline or standard curve is better than nothing.
                // Or better: use roughjs linearPath or curve
                const absPoints = points.map(p => [el.x + p.x, el.y + p.y] as [number, number]);
                if (el.type === 'inkbrush') {
                    // The ink brush varies its width (pressure, speed, taper, calligraphic nib).
                    // Export exactly the pieces the canvas fills — a quad per segment and a disc
                    // per sample, from the shared geometry — instead of an even-width curve.
                    const pressures = (el as any).pressures as number[] | undefined;
                    const { pts, widths } = inkbrushWidths(
                        points.map((p, i) => ({ x: el.x + p.x, y: el.y + p.y, p: pressures?.[i] })),
                        el.strokeWidth || 2, el.taperAmount, el.velocitySensitivity,
                        hasNib(el) ? { angle: el.nibAngle, roundness: el.nibRoundness } : undefined);
                    const { quads, discs } = inkbrushPieces(pts, widths);
                    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                    g.setAttribute('fill', el.strokeColor || '#000000');
                    const f = (n: number) => String(Math.round(n * 100) / 100);
                    const d = quads.map(q => `M${q.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')} Z`).join(' ');
                    if (d) { const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', d); g.appendChild(path); }
                    for (const c of discs) {
                        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                        circle.setAttribute('cx', f(c.x)); circle.setAttribute('cy', f(c.y)); circle.setAttribute('r', f(c.r));
                        g.appendChild(circle);
                    }
                    node = g;
                } else {
                    node = rc.curve(absPoints, options);
                }
            }
        } else if (el.type === 'image' && el.dataURL && el.warp) {
            // Warped image: bake the mesh into a raster and embed that bitmap at the warped
            // bbox (SVG can't express a non-affine image warp directly).
            const img = getImage(el.dataURL);
            const r = img ? rasterizeWarpedImage(el, img) : null;
            if (r) {
                const image = document.createElementNS('http://www.w3.org/2000/svg', 'image');
                image.setAttribute('href', r.dataURL);
                image.setAttribute('x', `${r.x}`);
                image.setAttribute('y', `${r.y}`);
                image.setAttribute('width', `${r.width}`);
                image.setAttribute('height', `${r.height}`);
                node = image;
            }
        } else if (el.type === 'image' && el.dataURL && !el.crop) {
            const image = document.createElementNS('http://www.w3.org/2000/svg', 'image');
            image.setAttribute('href', el.dataURL);
            image.setAttribute('x', `${el.x}`);
            image.setAttribute('y', `${el.y}`);
            image.setAttribute('width', `${el.width}`);
            image.setAttribute('height', `${el.height}`);
            // Apply CSS filter if any image filter properties are set
            const filterStr = buildFilterString(el);
            if (filterStr !== 'none') {
                image.setAttribute('style', `filter: ${filterStr}`);
            }
            node = image;
        } else if (el.type === 'video' && (el.videoPosterDataURL || el.videoPosterURL)) {
            // Export video as poster frame image
            const image = document.createElementNS('http://www.w3.org/2000/svg', 'image');
            image.setAttribute('href', el.videoPosterDataURL || el.videoPosterURL!);
            image.setAttribute('x', `${el.x}`);
            image.setAttribute('y', `${el.y}`);
            image.setAttribute('width', `${el.width}`);
            image.setAttribute('height', `${el.height}`);
            node = image;
        }

        // True vector export for shapes with clean geometry (path elements + the ~150
        // specialty shapes that previously fell back to a raster image). Emits real SVG
        // <path>s — sketch style uses rough.js (still vector), architectural uses a clean
        // path — wrapped in a <g> that places/rotates/flips the centred geometry.
        if (!node && el.type !== 'text' && !DRAWS_MORE_THAN_OUTLINE.has(el.type)) {
            const geo = getShapeGeometry(el);
            const { ds, evenOdd } = geo ? geometryToDs(geo) : { ds: [], evenOdd: false };
            if (ds.length > 0) {
                const cx = el.x + el.width / 2;
                const cy = el.y + el.height / 2;
                // Inner <g> places the centred geometry at the element centre; the outer <g>
                // (the `node`) is where the downstream finalizer applies opacity + rotate/flip
                // (around the same centre), so the two transforms compose correctly.
                const grp = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                const inner = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                inner.setAttribute('transform', `translate(${cx}, ${cy})`);
                grp.appendChild(inner);
                // Solid colour, or a real <linearGradient>/<radialGradient>/<pattern>
                // (gradient & mesh fills) appended to <defs> → true-vector fill.
                // An open arc is a line: no fill (its geometry says so).
                const noFill = geo?.type === 'path' && !!geo.noFill;
                const fill = noFill ? 'none' : svgFillPaint(el, defs, el.id);
                const strokeVisible = el.strokeColor && el.strokeColor !== 'transparent' && el.strokeColor !== 'none' && el.strokeWidth > 0;
                const isSketch = (el.renderStyle ?? 'sketch') === 'sketch';
                // Stroke alignment: SVG has no `stroke-alignment` attribute, so mirror the
                // canvas trick (utils/stroke-align.ts) — double the stroke width and clip away
                // the wrong half with a <clipPath> built from the same centred geometry.
                const align = strokeVisible && !isSketch ? effectiveStrokeAlign(el) : 'center';
                let strokeHost: Element = inner;
                if (align !== 'center') {
                    const clipId = `salign-${el.id}`;
                    const clipPath = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
                    clipPath.setAttribute('id', clipId);
                    if (align === 'outside') {
                        // Huge rect minus the outline, via even-odd → only the exterior clips in.
                        const pad = Math.max(Math.abs(el.width), Math.abs(el.height)) * 4 + el.strokeWidth * 8 + 1000;
                        const cover = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                        const x0 = -Math.abs(el.width) / 2 - pad, y0 = -Math.abs(el.height) / 2 - pad;
                        const w = Math.abs(el.width) + pad * 2, h = Math.abs(el.height) + pad * 2;
                        cover.setAttribute('d', `M ${x0} ${y0} h ${w} v ${h} h ${-w} Z ` + ds.join(' '));
                        cover.setAttribute('clip-rule', 'evenodd');
                        clipPath.appendChild(cover);
                    } else {
                        for (const d of ds) {
                            const cp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                            cp.setAttribute('d', d);
                            if (evenOdd) cp.setAttribute('clip-rule', 'evenodd');
                            clipPath.appendChild(cp);
                        }
                    }
                    defs.appendChild(clipPath);

                    // Fill first, unclipped — matching the canvas two-pass render, so the two
                    // agree on which half of the stroke covers the fill edge.
                    for (const d of ds) {
                        const fillEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                        fillEl.setAttribute('d', d);
                        fillEl.setAttribute('fill', fill);
                        if (evenOdd) fillEl.setAttribute('fill-rule', 'evenodd');
                        fillEl.setAttribute('stroke', 'none');
                        inner.appendChild(fillEl);
                    }
                    const clippedG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                    clippedG.setAttribute('clip-path', `url(#${clipId})`);
                    inner.appendChild(clippedG);
                    strokeHost = clippedG;
                }

                for (const d of ds) {
                    if (isSketch) {
                        // rough.js produces a vector (sketchy) <g> from the path data.
                        // It has only flat colours and its own hatching, so a gradient, mesh, picture or
                        // pattern is filled plainly under the sketchy line, as on the canvas.
                        const painted = fill.startsWith('url(');
                        if (painted) {
                            const under = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                            under.setAttribute('d', d);
                            under.setAttribute('fill', fill);
                            under.setAttribute('stroke', 'none');
                            if (evenOdd) under.setAttribute('fill-rule', 'evenodd');
                            inner.appendChild(under);
                        }
                        const rNode = rc.path(d, { ...options, fillStyle: el.fillStyle, ...(noFill || painted ? { fill: undefined } : {}) });
                        inner.appendChild(rNode);
                    } else {
                        const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                        pathEl.setAttribute('d', d);
                        // When aligned, the fill was already emitted unclipped above.
                        pathEl.setAttribute('fill', align === 'center' ? fill : 'none');
                        if (evenOdd) pathEl.setAttribute('fill-rule', 'evenodd');
                        if (strokeVisible) {
                            pathEl.setAttribute('stroke', el.strokeColor);
                            pathEl.setAttribute('stroke-width', `${align === 'center' ? el.strokeWidth : el.strokeWidth * 2}`);
                            pathEl.setAttribute('stroke-linejoin', el.strokeLineJoin || 'round');
                            pathEl.setAttribute('stroke-linecap', el.strokeLineCap || 'round');
                            { const eda = resolveDash(el.strokeStyle, el.strokeDashArray, [10, 10], [2, 8]); if (eda) pathEl.setAttribute('stroke-dasharray', eda.join(' ')); }
                        } else {
                            pathEl.setAttribute('stroke', 'none');
                        }
                        strokeHost.appendChild(pathEl);
                    }
                }
                node = grp;
            }
        }

        // Vector fallback for shapes without geometry coverage (data-structures, BPMN, tables)
        // or with more than an outline: record the renderer's draw calls as real SVG via
        // SvgRenderer, the sketchy ones too. Safe — discards on anything it can't represent,
        // letting the raster fallback below take over.
        if (!node && el.type !== 'text') {
            try {
                const svgR = new SvgRenderer(defs);
                const tmpC = document.createElement('canvas');
                renderElement(svgR.roughCanvas(rough.svg(svg)) as any, tmpC.getContext('2d') as any, el, false, 1, svgR as any);
                if (!svgR.failed && svgR.root.childNodes.length > 0) {
                    node = svgR.root;
                    isCanvasFallback = true; // transform/opacity baked into the emitted matrix attrs
                }
            } catch { /* fall through to raster */ }
        }

        // Canvas fallback for shape types without native SVG rendering
        // Renders the element via the canvas pipeline and embeds as a raster image
        if (!node && el.type !== 'text') {
            const absW = Math.abs(el.width);
            const absH = Math.abs(el.height);
            if (absW > 0 && absH > 0) {
                isCanvasFallback = true;
                isPicture = true;
                const fbScale = 2; // 2x for crisp rendering
                let pad = Math.max(30, (el.strokeWidth || 2) * 3);
                // Extra padding for rotation (rotated shapes extend beyond original bounds)
                if (el.angle) {
                    pad += Math.ceil((Math.sqrt(absW * absW + absH * absH) - Math.min(absW, absH)) / 2);
                }
                // Extra padding for drop shadows
                if (el.shadowEnabled) {
                    pad += (el.shadowBlur || 10) + Math.max(Math.abs(el.shadowOffsetX || 0), Math.abs(el.shadowOffsetY || 0));
                }

                const minElX = Math.min(el.x, el.x + el.width);
                const minElY = Math.min(el.y, el.y + el.height);

                const fbCanvas = document.createElement('canvas');
                fbCanvas.width = (absW + pad * 2) * fbScale;
                fbCanvas.height = (absH + pad * 2) * fbScale;
                const tmpCtx = fbCanvas.getContext('2d');
                if (tmpCtx) {
                    tmpCtx.scale(fbScale, fbScale);
                    tmpCtx.translate(-minElX + pad, -minElY + pad);
                    const tmpRc = rough.canvas(fbCanvas);
                    renderElement(tmpRc, tmpCtx, el);

                    const fbImage = document.createElementNS('http://www.w3.org/2000/svg', 'image');
                    fbImage.setAttribute('href', fbCanvas.toDataURL('image/png'));
                    fbImage.setAttribute('x', `${minElX - pad}`);
                    fbImage.setAttribute('y', `${minElY - pad}`);
                    fbImage.setAttribute('width', `${absW + pad * 2}`);
                    fbImage.setAttribute('height', `${absH + pad * 2}`);
                    node = fbImage;
                }
            }
        }

        // Render containerText inside shapes (rectangles, circles, etc.)
        // Skip for canvas fallback shapes — container text is already rendered by the canvas pipeline
        if (node && !isCanvasFallback && (el.containerText || (el.richContainerText && el.richContainerText.length > 0)) && el.type !== 'text' && el.type !== 'umlClass' && el.type !== 'umlInterface') {
            const wrapper = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            wrapper.appendChild(node);

            const fontSize = el.fontSize || 16;
            const fontFamily = resolveFontFamily(el.fontFamily);
            const textColor = el.textColor || el.strokeColor;
            const textAlign = el.textAlign || 'center';

            /* A connector is not a container: its "box" is the chord's bounding rect, which
               is a degenerate stand-in for the shape holding the text. Wrapping a label to
               `el.width` therefore breaks it to the chord's dx — ZERO, or negative after the
               -20 padding, for a vertical connector — so `a -> b "one at a time"` exported as
               four stacked single-word lines dropped down the line. The canvas renderer never
               wrapped connector labels (it splits on \n only), so this was another export-only
               divergence. Labels also belong on the PATH midpoint, not the bounding-box
               centre; for a curve the two differ. See docs/connector-anchor-direction-spec.md. */
            const isConnector = el.type === 'line' || el.type === 'arrow' || el.type === 'bezier';
            const connGeom = isConnector ? connectorGeometry(el) : null;
            const labelAt = isConnector ? connectorLabelPlacement(el, estimateLabelSize) : null;
            const cx = labelAt ? labelAt.x : el.x + el.width / 2;
            const cy = labelAt ? labelAt.y : el.y + el.height / 2;
            const maxWidth = connGeom ? Infinity : el.width - 20;

            // Curved text: the canvas lays glyphs along the path (text-on-path.ts); this block
            // used to write the label as one centred <text>, so SVG lost every curve and badge.
            // Same engine, drawn into an SvgRenderer, but MEASURED with the real canvas —
            // SvgRenderer's measureText is a 0.55em estimate, which would space the glyphs
            // differently from the PNG. Rich text still wins, as it does in renderText.
            const curvedPath = el.curvedText && el.containerText && !(el.richContainerText && el.richContainerText.length > 0)
                ? getElementTextPath(el) : null;
            if (curvedPath) {
                const svgText = new SvgRenderer(defs);
                const measure = getMeasurementRenderer();
                svgText.measureText = (t: string) => { measure.font = svgText.font; return measure.measureText(t); };
                svgText.font = getFontString(el);
                svgText.fillStyle = curvedTextColor(el);
                drawTextAlongPath(svgText, el.containerText!, curvedPath.points, fontSize, textPathOptionsFor(el, fontSize, curvedPath.closed));
                wrapper.appendChild(svgText.root);
            } else if (el.richContainerText && el.richContainerText.length > 0) {
                // Rich text path
                const measureRenderer = getMeasurementRenderer();
                const defaults = { fontSize, fontFamily: el.fontFamily || 'hand-drawn', lineHeight: el.lineHeight, allCaps: el.allCaps, smallCaps: el.smallCaps, fontKerning: el.fontKerning };
                const layout = layoutRichText(measureRenderer, el.richContainerText, maxWidth, defaults);
                const startY = cy - layout.totalHeight / 2;

                let lineY = startY;
                for (let lineIdx = 0; lineIdx < layout.lineCount; lineIdx++) {
                    lineY += layout.lineGaps[lineIdx] ?? 0;
            const lineHeight = layout.lineHeights[lineIdx];
                    const lineSegments = layout.segments.filter(s => s.lineIndex === lineIdx);
                    let lineWidth = 0;
                    if (lineSegments.length > 0) {
                        const last = lineSegments[lineSegments.length - 1];
                        lineWidth = last.x + last.width;
                    }

                    const xOffset = alignedLineX(layout.lineAligns[lineIdx], textAlign, lineWidth, cx - maxWidth / 2, cx, cx + maxWidth / 2);

                    const baselineY = lineY + lineHeight * 0.75;
                    const textEl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                    textEl.setAttribute('y', `${baselineY}`);
                    svgTypeFeatures(textEl, el);
                    const runBehind: Element[] = [], runOver: Element[] = [];

                    for (const seg of lineSegments) {
                        const marker = listMarkerTspan(seg, xOffset, { color: textColor, fontFamily: el.fontFamily, fontSize });
                        if (marker) textEl.appendChild(marker);
                        const tspan = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
                        tspan.textContent = seg.text;
                        tspan.setAttribute('x', `${xOffset + seg.x}`);
                        tspan.setAttribute('fill', seg.span.color || textColor);
                        tspan.setAttribute('font-family', resolveFontFamily(seg.span.fontFamily || el.fontFamily));
                        tspan.setAttribute('font-size', `${spanDrawSize(seg.span, { fontSize })}px`);
                        // Every run gets its own y, so a raised or lowered one doesn't carry the next.
                        tspan.setAttribute('y', `${baselineY + (seg.dy ?? 0)}`);
                        if (seg.span.bold) tspan.setAttribute('font-weight', 'bold');
                        if (seg.span.italic) tspan.setAttribute('font-style', 'italic');
                        const deco: string[] = [];
                        // A styled underline is drawn as a path (svgRunDecorations); a plain one stays text-decoration.
                        if (seg.span.underline && !hasStyledUnderline(seg.span)) deco.push('underline');
                        if (seg.span.strikethrough) deco.push('line-through');
                        if (deco.length) tspan.setAttribute('text-decoration', deco.join(' '));
                        textEl.appendChild(tspan);
                        const dec = svgRunDecorations(seg, xOffset, lineY + lineHeight / 2, fontSize, seg.span.color || textColor);
                        runBehind.push(...dec.behind); runOver.push(...dec.over);
                    }
                    for (const n of runBehind) wrapper.appendChild(n);
                    wrapper.appendChild(textEl);
                    for (const n of runOver) wrapper.appendChild(n);
                    lineY += lineHeight;
                }
            } else if (el.containerText) {
                // Plain text path (original)
                const lineHeight = lineHeightPx(fontSize, el);
                const measureRenderer = getMeasurementRenderer();
                measureRenderer.font = `${fontSize}px ${fontFamily}`;
                const paragraphs = caseText(el, el.containerText).split('\n');
                const lines: string[] = [];
                paragraphs.forEach(para => {
                    if (para === '') lines.push('');
                    else lines.push(...wrapText(measureRenderer, para, maxWidth));
                });

                // Connector labels are always centred on the path (the canvas renderer hard-codes
                // `textAlign = 'center'`); `el.x`/`el.width` here are the chord's corner and dx,
                // which do not describe a text box to align inside.
                let textAnchor = 'middle';
                let xPos = cx;
                if (!isConnector) {
                    if (textAlign === 'left') { textAnchor = 'start'; xPos = el.x + 10; }
                    else if (textAlign === 'right') { textAnchor = 'end'; xPos = el.x + el.width - 10; }
                }

                const totalHeight = lines.length * lineHeight;
                const startY = cy - totalHeight / 2 + lineHeight / 2;

                lines.forEach((line, index) => {
                    const textEl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                    textEl.textContent = line || '\u00A0';
                    textEl.setAttribute('x', `${xPos}`);
                    textEl.setAttribute('y', `${startY + index * lineHeight}`);
                    textEl.setAttribute('fill', textColor);
                    textEl.setAttribute('font-family', fontFamily);
                    textEl.setAttribute('font-size', `${fontSize}px`);
                    // Shape labels never carried their weight/slant into SVG: a Bold or Light
                    // label exported as Regular.
                    const labelWeight = normalizeFontWeight(el.fontWeight);
                    if (labelWeight !== 400) textEl.setAttribute('font-weight', String(labelWeight));
                    if (normalizeFontStyle(el.fontStyle) === 'italic') textEl.setAttribute('font-style', 'italic');
                    if (el.fontStretch && el.fontStretch !== 'normal') textEl.setAttribute('font-stretch', el.fontStretch);
                    svgTypeFeatures(textEl, el);
                    textEl.setAttribute('text-anchor', textAnchor);
                    textEl.setAttribute('dominant-baseline', 'central');
                    wrapper.appendChild(textEl);
                });
            }
            node = wrapper;
        }

        // Appearance stack → extra fills/strokes over the base, as real SVG. Canvas-fallback
        // shapes already have them baked into the raster, so skip those. Wrapping the base +
        // an extras <g> lets the finalizer's rotate/flip apply to both together.
        if (node && !isCanvasFallback && el.appearance) {
            const apG = buildAppearanceSvgGroup(el, rc, options, defs);
            if (apG) {
                const wrap = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                wrap.appendChild(node);
                wrap.appendChild(apG);
                node = wrap;
            }
        }

        if (node) {
            if (!isCanvasFallback) {
                // Apply SVG-level properties for natively rendered shapes
                // Canvas fallback shapes already have opacity, rotation, flip baked in
                node.setAttribute('opacity', `${(el.opacity ?? 100) / 100}`);
                const transforms: string[] = [];
                if (el.angle) {
                    const tcx = el.x + el.width / 2;
                    const tcy = el.y + el.height / 2;
                    transforms.push(`rotate(${el.angle * (180 / Math.PI)}, ${tcx}, ${tcy})`);
                }
                if (el.flipX || el.flipY) {
                    const tcx = el.x + el.width / 2;
                    const tcy = el.y + el.height / 2;
                    transforms.push(`translate(${tcx}, ${tcy}) scale(${el.flipX ? -1 : 1}, ${el.flipY ? -1 : 1}) translate(${-tcx}, ${-tcy})`);
                }
                if (el.shearX || el.shearY) {
                    const tcx = el.x + el.width / 2;
                    const tcy = el.y + el.height / 2;
                    // matrix(1, shearY, shearX, 1, 0, 0) == the canvas transform(1, shearY, shearX, 1, 0, 0)
                    // used in render-pipeline, so SVG matches the canvas exactly (skewX/skewY pairs would not).
                    transforms.push(`translate(${tcx}, ${tcy}) matrix(1, ${el.shearY || 0}, ${el.shearX || 0}, 1, 0, 0) translate(${-tcx}, ${-tcy})`);
                }
                if (transforms.length > 0) {
                    node.setAttribute('transform', transforms.join(' '));
                }
            }
            if (themed) {
                const colorVars = elementColorVars(el, swatchById, varPrefix);
                if (colorVars.size > 0) {
                    applyColorVars(node, colorVars);
                    if (el.fillSwatchId && swatchById.has(el.fillSwatchId)) usedSwatches.set(el.fillSwatchId, swatchById.get(el.fillSwatchId)!);
                    if (el.strokeSwatchId && swatchById.has(el.strokeSwatchId)) usedSwatches.set(el.strokeSwatchId, swatchById.get(el.strokeSwatchId)!);
                }
            }
            // ── Effects (shadow / glow / feather) and masks ────────────────────────────
            // Fallback bitmaps already have their effects baked in, but not their mask.
            const rasterFx = !!themeOpts?.rasterEffects;
            const mask = maskFor(el);
            if (mask && el.maskType === 'opacity' && rasterFx) {
                // svg2pdf has no <mask>: the whole masked object becomes one bitmap.
                const img = rasterImageNode(effectBounds(el), (ctx) => renderOpacityMasked(ctx, el, mask, false, 1));
                if (img) node = img;
            } else {
                if (!isPicture && hasEffect(el)) {
                    if (!rasterFx) {
                        node = wrapG(node, { filter: effectFilter(el, defs) });
                    } else if ((el.featherRadius ?? 0) > 0) {
                        // Feather blurs the shape itself — nothing vector is left to keep.
                        const img = rasterImageNode(effectBounds(el), (ctx, rc) => renderElUnmasked(rc, ctx, { ...el, clipMaskId: null } as DrawingElement));
                        if (img) node = img;
                    } else {
                        const halo = haloImage(el);
                        if (halo) {
                            const both = document.createElementNS(SVGNS, 'g');
                            both.appendChild(halo);
                            both.appendChild(node);
                            node = both;
                        }
                    }
                }
                if (mask) {
                    const ref = el.maskType === 'opacity' ? opacityMaskFor(mask, defs) : clipPathFor(mask, defs);
                    if (ref) node = wrapG(node, el.maskType === 'opacity' ? { mask: ref } : { 'clip-path': ref });
                }
            }
            if (themeOpts?.elementIds) {
                const tag = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                tag.setAttribute('data-yappy-id', el.id);
                tag.appendChild(node);
                node = tag;
            }
            // Alt text: an image role named by a <title>, which screen readers read; a decorative
            // object is hidden from them instead.
            const alt = el.altText?.trim();
            if (alt || el.decorative) {
                const a11y = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                if (el.decorative) a11y.setAttribute('aria-hidden', 'true');
                else {
                    a11y.setAttribute('role', 'img');
                    const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
                    title.textContent = alt!;
                    a11y.appendChild(title);
                }
                a11y.appendChild(node);
                node = a11y;
            }
            g.appendChild(node);
        }
    });

    // Bake dimension annotations into the vector output (opt-in).
    if (store.globalSettings.exportIncludeDimensions) {
        appendDimensionSvg(g, exportedDimensions(elements, onlySelected), elements, measureUnit(), scaleAt);
    }

    if (themed && usedSwatches.size > 0) {
        const themeStyle = document.createElementNS('http://www.w3.org/2000/svg', 'style');
        themeStyle.textContent = buildThemeStyleSheet([...usedSwatches.values()], varPrefix);
        defs.appendChild(themeStyle);
    }

    layHatchGrounds(svg, defs);
    return { svg, originX: minX - padding, originY: minY - padding, elements };
};

/**
 * Encode an export canvas for a PDF page.
 *
 * JPEG has no alpha channel. With "background" switched off nothing fills the canvas, so
 * every transparent pixel encoded to JPEG came out **black**: the PDF opened as a black
 * page with the artwork nearly invisible on it. That is what "PDF export is broken" looked
 * like from the outside, and it only happened on the one setting nobody tests by default.
 *
 * PNG keeps the alpha, and a jsPDF page is white underneath, so a transparent export now
 * renders as artwork on white paper while still compositing correctly if the PDF is placed
 * over something else. JPEG is kept for the opaque case, where it is a good deal smaller
 * and the alpha channel would be wasted.
 *
 * `exportToPptx` already used PNG throughout, which is why it never had this fault.
 */
const pdfImage = (canvas: HTMLCanvasElement, background: boolean) =>
    background
        ? { data: canvas.toDataURL('image/jpeg', 0.92), format: 'JPEG' as const }
        : { data: canvas.toDataURL('image/png'), format: 'PNG' as const };

export interface PdfExportOptions {
    /** Only these pages of a paged document: page numbers ('1-3, 5') or indexes ([0, 2]). */
    pages?: PageSelection;
    /**
     * `true` (the default): real vector paths and selectable, embedded-font text, built from
     * the SVG export. `false`: the older raster PDF — one bitmap per page at `scale`.
     */
    vector?: boolean;
    /** `false` returns the PDF as a Blob without saving it (the API's path). Default true. */
    download?: boolean;
    /**
     * `'cmyk'`: a print PDF — every colour, gradient and image separated to DeviceCMYK through
     * the ICC `profile` (swatches with an exact `cmyk` keep it). Vector PDF only. Default 'rgb'.
     */
    colorMode?: 'rgb' | 'cmyk';
    /** Press profile for `colorMode: 'cmyk'`. Default FOGRA39. */
    profile?: PrintProfileId;
    /**
     * PDF/X-4 for a print shop (implies `colorMode: 'cmyk'`): output intent with the embedded
     * profile, XMP identification, trim/bleed boxes, every font embedded. The document's bleed
     * setting (Settings → bleed) is added around every page.
     */
    pdfx?: boolean;
    /** Document title written into the PDF (required by PDF/X). Default "Yappy drawing". */
    title?: string;
}

const finishPdf = async (pdf: { output(type: 'blob'): Blob } | Uint8Array, download: boolean): Promise<Blob> => {
    const blob = pdf instanceof Uint8Array ? new Blob([pdf as BlobPart], { type: 'application/pdf' }) : pdf.output('blob');
    if (download) await saveBlob(blob, 'yappy_drawing.pdf', { description: 'PDF document', accept: { 'application/pdf': ['.pdf'] } });
    return blob;
};

/**
 * Vector PDF: build the export SVG once, then render one page per slide (paged documents) or
 * a single page around the drawing/selection. See utils/pdf-vector for what it adds on top of
 * the SVG export — page cropping, embedded fonts, baked image filters.
 */
const exportToVectorPdf = async (background: boolean, onlySelected: boolean, download: boolean, options: PdfExportOptions = {}): Promise<Blob | undefined> => {
    const isSlides = isPagedDocType(store.docType) && store.slides.length > 0 && !onlySelected;
    const pdfx = !!options.pdfx;
    // PDF/X pages carry the document's bleed past the trim edge, so artwork running off the page
    // prints to the cut instead of leaving a white sliver.
    const bleed = pdfx ? Math.max(0, store.globalSettings.bleed ?? 0) : 0;
    // Wrappers carry each element's id, which is how a page drops the elements it doesn't own.
    const built = buildExportSvg(onlySelected, { elementIds: isSlides, rasterEffects: true, pages: isSlides ? options.pages : undefined });
    if (!built) return;
    const { svg, originX, originY, elements } = built;

    let regions: PdfPageRegion[];
    if (isSlides) {
        regions = pagesToExport(elements, options.pages).map(({ slide, elements: own }) => ({
            x: slide.spatialPosition.x - bleed,
            y: slide.spatialPosition.y - bleed,
            width: slide.dimensions.width + bleed * 2,
            height: slide.dimensions.height + bleed * 2,
            keep: new Set(own.map(el => el.id)),
            background: background ? (slide.backgroundColor || (store.theme !== 'light' ? '#121212' : '#ffffff')) : null,
            alt: altTextsOf(own),
        }));
    } else {
        const w = Number(svg.getAttribute('width'));
        const h = Number(svg.getAttribute('height'));
        regions = [{ x: originX - bleed, y: originY - bleed, width: w + bleed * 2, height: h + bleed * 2, background: background ? documentBackground() : null, alt: altTextsOf(elements) }];
    }

    const { renderSvgPagesToPdf } = await import('./pdf-vector');
    let cmyk: import('./pdf-vector').PdfCmykOptions | undefined;
    if (options.colorMode === 'cmyk' || pdfx) {
        const [{ loadColorEngine }, { exactCmykFromSwatches, spotsFromSwatches }] = await Promise.all([import('./color-management'), import('./pdf-cmyk')]);
        cmyk = {
            engine: await loadColorEngine(options.profile),
            exact: exactCmykFromSwatches(store.swatches),
            spots: spotsFromSwatches(store.swatches),
            // jsPDF's px_scaling unit: 1 px = 0.75 pt.
            pdfx: pdfx ? { title: options.title?.trim() || 'Yappy drawing', bleedPt: bleed * 0.75 } : undefined,
        };
    }
    const { bytes, substitutedFonts, rgbImages } = await renderSvgPagesToPdf(svg, originX, originY, regions, cmyk);
    if (substitutedFonts.length > 0) {
        showToast(t('pdfExport.fontsSubstituted', { fonts: substitutedFonts.join(', ') }), 'info', 6000);
    }
    if (rgbImages > 0) console.warn(`[pdf] ${rgbImages} image(s) could not be converted to CMYK and stay RGB`);
    return finishPdf(bytes, download);
};

export const exportToPdf = async (scale: number, background: boolean, onlySelected: boolean, options: PdfExportOptions = {}): Promise<Blob | undefined> => {
    const { vector = true, download = true } = options;
    await ensureExportImages();
    // Hidden objects never reach a PDF/PPTX page (see isExportable).
    const allElements = exportScene().filter(isExportable);
    if (allElements.length === 0) return;
    if (vector) return exportToVectorPdf(background, onlySelected, download, options);
    const { jsPDF } = await import("jspdf");

    const isSlides = isPagedDocType(store.docType) && store.slides.length > 0 && !onlySelected;

    if (isSlides) {
        // Multi-page: one page per slide
        const pages = pagesToExport(allElements, options.pages);
        const firstSlide = pages[0].slide;
        const { width: pw, height: ph } = firstSlide.dimensions;
        const orientation = pw >= ph ? 'landscape' : 'portrait';

        const pdf = new jsPDF({
            orientation,
            unit: 'px',
            format: [pw, ph],
            hotfixes: ['px_scaling'],
        });

        for (let i = 0; i < pages.length; i++) {
            const { slide, elements: slideElements } = pages[i];
            const { width: sW, height: sH } = slide.dimensions;
            const { x: sX, y: sY } = slide.spatialPosition;

            // Create offscreen canvas
            const canvas = document.createElement('canvas');
            canvas.width = sW * scale;
            canvas.height = sH * scale;
            const ctx = canvas.getContext('2d');
            if (!ctx) continue;

            // Background
            if (background) {
                ctx.fillStyle = slide.backgroundColor || (store.theme !== 'light' ? '#121212' : '#ffffff');
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }

            ctx.scale(scale, scale);
            ctx.translate(-sX, -sY);

            // Render elements
            const rc = rough.canvas(canvas);
            slideElements.forEach(el => {
                renderElWithEffects(rc, ctx, el);
            });
            paintDimensions(ctx, slideElements);

            // Add page (first page already exists)
            if (i > 0) {
                const slideOrientation = sW >= sH ? 'landscape' : 'portrait';
                pdf.addPage([sW, sH], slideOrientation);
            }

            const img = pdfImage(canvas, background);
            pdf.addImage(img.data, img.format, 0, 0, sW, sH);
            writeAltTexts(pdf, altTextsOf(slideElements), sX, sY);
        }

        return finishPdf(pdf, download);
    } else {
        // Single page: selection or infinite canvas
        let elements = allElements;
        if (onlySelected) {
            if (store.selection.length === 0) return;
            elements = elements.filter(el => store.selection.includes(el.id));
        }
        if (elements.length === 0) return;

        // Calculate bounds
        const __eb = exportBounds(elements, onlySelected);
        let minX = __eb.minX, minY = __eb.minY, maxX = __eb.maxX, maxY = __eb.maxY;

        const padding = 20;
        const width = maxX - minX + padding * 2;
        const height = maxY - minY + padding * 2;

        // Create offscreen canvas
        const canvas = document.createElement('canvas');
        canvas.width = width * scale;
        canvas.height = height * scale;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        if (background) {
            ctx.fillStyle = documentBackground();
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.scale(scale, scale);
        ctx.translate(-minX + padding, -minY + padding);

        const rc = rough.canvas(canvas);
        elements.forEach(el => {
            renderElWithEffects(rc, ctx, el);
        });
        paintDimensions(ctx, elements, onlySelected);

        const orientation = width >= height ? 'landscape' : 'portrait';
        const pdf = new jsPDF({
            orientation,
            unit: 'px',
            format: [width, height],
            hotfixes: ['px_scaling'],
        });

        const img = pdfImage(canvas, background);
        pdf.addImage(img.data, img.format, 0, 0, width, height);
        writeAltTexts(pdf, altTextsOf(elements), minX - padding, minY - padding);
        return finishPdf(pdf, download);
    }
};

export type PptxMode = 'editable' | 'pictures';

/**
 * PowerPoint export. `editable` (the default) writes native shapes, text, connectors and pictures
 * (utils/pptx/from-yappy); `pictures` writes each page as one image — pixel-exact, sketch strokes
 * and all, but nothing in it can be edited. Paged documents get one slide per page, sized from
 * the first page; a page of another size is scaled to fit and centred rather than stretched.
 */
export const exportToPptx = async (
    scale: number, background: boolean, onlySelected: boolean,
    mode: PptxMode = 'editable', download = true, pageSelection?: PageSelection,
): Promise<Blob | undefined> => {
    await ensureExportImages();
    // Hidden objects never reach a PDF/PPTX page (see isExportable).
    const allElements = exportScene().filter(isExportable);
    if (allElements.length === 0) return;

    const [{ buildPptx }, { pageToSlide, fitInto, transitionOf, showFields, mediaOf: pictureMedia }] = await Promise.all([import('./pptx/write'), import('./pptx/from-yappy')]);
    type PageInput = import('./pptx/from-yappy').PageInput;
    type DeckSlide = import('./pptx/deck').Slide;

    const isSlides = isPagedDocType(store.docType) && store.slides.length > 0 && !onlySelected;
    const pages: PageInput[] = [];
    if (isSlides) {
        pagesToExport(allElements, pageSelection).forEach(({ slide, elements }) => {
            const { width: w, height: h } = slide.dimensions;
            pages.push({
                x: slide.spatialPosition.x, y: slide.spatialPosition.y, w, h, name: slide.name, slide,
                elements,
                layers: store.layers,
            });
        });
    } else {
        let elements = allElements;
        if (onlySelected) {
            if (store.selection.length === 0) return;
            elements = elements.filter(el => store.selection.includes(el.id));
        }
        if (elements.length === 0) return;
        const b = paintedBounds(elements);
        const padding = 20;
        pages.push({
            x: b.minX - padding, y: b.minY - padding, w: b.maxX - b.minX + padding * 2, h: b.maxY - b.minY + padding * 2,
            background: background ? documentBackground() : undefined, elements,
        });
    }

    const deckW = pages[0].w, deckH = pages[0].h;
    const report: import("./pptx/from-yappy").ConvertReport = { native: 0, pictures: 0 };
    const hooks = {
        rasterize: (els: DrawingElement[]) => rasterizePosed(els, Math.max(2, scale)),
        rasterizeBackground: (slide: Slide) => {
            const { width: w, height: h } = slide.dimensions;
            const k = Math.max(0.05, Math.min(scale, MAX_RASTER_EDGE / Math.max(w, h)));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(w * k)); canvas.height = Math.max(1, Math.round(h * k));
            const ctx = canvas.getContext('2d');
            if (!ctx) return null;
            ctx.scale(k, k);
            renderSlideBackground(ctx, rough.canvas(canvas), slide, 0, 0, w, h, store.theme);
            try { return canvas.toDataURL('image/png'); } catch { return null; }
        },
    };

    const slides: DeckSlide[] = [];
    for (const page of pages) {
        let slide: DeckSlide;
        if (mode === 'pictures') {
            const k = Math.max(0.05, Math.min(scale, MAX_RASTER_EDGE / Math.max(page.w, page.h)));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(page.w * k)); canvas.height = Math.max(1, Math.round(page.h * k));
            const ctx = canvas.getContext('2d');
            if (!ctx) continue;
            ctx.scale(k, k);
            if (background) {
                if (page.slide) renderSlideBackground(ctx, rough.canvas(canvas), page.slide, 0, 0, page.w, page.h, store.theme);
                else { ctx.fillStyle = page.background || documentBackground(); ctx.fillRect(0, 0, page.w, page.h); }
            }
            ctx.translate(-page.x, -page.y);
            const rc = rough.canvas(canvas);
            page.elements.forEach(el => renderElWithEffects(rc, ctx, el));
            const media = pictureMedia(canvas.toDataURL('image/png'));
            slide = {
                name: page.name, transition: transitionOf(page.slide?.transition),
                // A picture of the slide still keeps its notes: they are for the presenter.
                notes: page.slide?.notes?.trim() ? page.slide.notes : undefined,
                key: page.slide?.id,
                ...showFields(page.slide),
                items: media ? [{ kind: 'picture', id: 2, name: page.name || 'Page', x: 0, y: 0, w: page.w, h: page.h, media }] : [],
            };
        } else {
            slide = pageToSlide(page, hooks, report);
            if (!background) slide.background = undefined;
        }
        slide.fit = fitInto(page.w, page.h, deckW, deckH);
        slides.push(slide);
    }

    const bytes = buildPptx({ width: deckW, height: deckH, slides, title: 'YappyDraw presentation', ...(isSlides && store.globalSettings.slideShowLoop && { loop: true }) });
    if (mode === 'editable' && report.pictures > 0) showToast(t('pptxExport.someAsPictures', { count: report.pictures }), 'info', 6000);
    if (mode === 'editable' && report.animsSkipped) showToast(t('pptxExport.animsSkipped', { count: report.animsSkipped }), 'info', 6000);
    const blob = new Blob([bytes as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
    if (download) {
        await saveBlob(blob, 'yappy_drawing.pptx', {
            description: 'PowerPoint presentation',
            accept: { 'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'] },
        });
    }
    return blob;
};
