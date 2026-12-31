/**
 * DXF export: the drawing's outlines and text, for CAD, laser and CNC software.
 *
 * It reads the SVG export, drawn without the sketchy look, so everything that export draws is
 * here too: connectors with their heads, class boxes, labels, wrapped text and dimensions.
 * Outlines only: fills, stroke widths and dashes have no place in the file, and pictures are
 * left out and counted. `dxf.ts` writes the file. Loaded when first used.
 */
import type { DrawingElement } from '../types';
import { store } from '../store/app-store';
import { buildExportSvg } from './export';
import { saveBlob } from './save-file';
import { snapContours } from './draw-snap';
import { applyMatrix, mulMatrix, nodeToSubs, parseTransform, styleOf, type Matrix, type SvgStyle } from './svg-import';
import { lineSeg, type Pt, type Seg } from './exact-boolean/cubic';
import { straight, writeDxf, type DxfContour, type DxfItem, type DxfUnit } from './dxf';
import { measureScale, measureUnit } from './measure-settings';
import { pxToUnit } from './units';
import type { PageSelection } from './page-range';

export type { DxfUnit };
export interface DxfExportOptions {
    /** Defaults to the drawing's own unit, or mm when that is px. */
    unit?: DxfUnit;
    /** `'real'` (the default) applies the drawing scale, as CAD drawings do: a 3 m wall is 3 m long. `'page'` keeps the size on the page. */
    size?: 'real' | 'page';
    /** Only these pages of a paged document: page numbers ('1-3, 5') or indexes ([0, 2]). */
    pages?: PageSelection;
}
export interface DxfResult {
    dxf: string;
    /** How many pictures and videos were left out. */
    pictures: number;
    /** How many clipped objects were written whole. */
    clipped: number;
}

/** Pen strokes: the line that was drawn, not the outline of its thickness. */
const PEN = new Set(['fineliner', 'inkbrush', 'marker', 'ink', 'freedraw', 'highlighter']);
const SKIP = new Set(['defs', 'style', 'title', 'desc', 'clippath', 'mask', 'filter', 'metadata']);
const DIMENSIONS_LAYER = 'Dimensions';

const plain = (el: DrawingElement): DrawingElement => ({
    ...el, renderStyle: 'architectural', roughness: 0, fillStyle: 'solid', strokeStyle: 'solid', strokeDashArray: undefined,
    strokeAlign: 'center', shadowEnabled: false, glowEnabled: false, featherRadius: 0, clipMaskId: null,
} as DrawingElement);

export const defaultDxfUnit = (): DxfUnit => { const u = measureUnit(); return u === 'px' ? 'mm' : u; };

/** Any CSS colour as #rrggbb, or null when nothing would be painted. */
function painted(css: string | undefined, probe: CanvasRenderingContext2D | null): string | null {
    const c = css?.trim();
    if (!c || c === 'none' || c === 'transparent') return null;
    if (c.startsWith('url(') || !probe) return '#000000';
    probe.fillStyle = '#000000';
    probe.fillStyle = c;
    const v = String(probe.fillStyle);
    if (v.startsWith('#')) return v;
    const m = /^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/.exec(v);
    if (!m) return '#000000';
    if (m[4] !== undefined && +m[4] === 0) return null;
    return '#' + [m[1], m[2], m[3]].map(n => Math.round(+n).toString(16).padStart(2, '0')).join('');
}

/** An SVG node's own outline, in the coordinates `m` maps to. */
function contoursOf(node: Element, m: Matrix): DxfContour[] {
    return nodeToSubs(node).map(({ anchors, closed }) => {
        const segs: Seg[] = [];
        const add = (a: typeof anchors[number], b: typeof anchors[number]) => {
            const p0 = applyMatrix(m, a.x, a.y), p3 = applyMatrix(m, b.x, b.y);
            if (!(a.outX || a.outY || b.inX || b.inY)) {
                if (Math.hypot(p0.x - p3.x, p0.y - p3.y) > 1e-9) segs.push(lineSeg(p0, p3, 0, 0));
                return;
            }
            segs.push({
                p0, p1: applyMatrix(m, a.x + (a.outX ?? 0), a.y + (a.outY ?? 0)),
                p2: applyMatrix(m, b.x + (b.inX ?? 0), b.y + (b.inY ?? 0)), p3, line: false, op: 0, contour: 0,
            });
        };
        for (let i = 0; i + 1 < anchors.length; i++) add(anchors[i], anchors[i + 1]);
        if (closed) add(anchors[anchors.length - 1], anchors[0]);
        return { segs, closed };
    }).filter(c => c.segs.length);
}

/** The same line, whichever way it runs. */
function contourKey(c: DxfContour): string {
    const r = (p: Pt) => `${Math.round(p.x * 100)},${Math.round(p.y * 100)}`;
    // Handles on a straight line say nothing about where it runs.
    const key = (s: Seg, pts: Pt[]) => (straight(s) ? [pts[0], pts[3]] : pts).map(r).join(' ');
    const pts = c.segs.map(s => key(s, [s.p0, s.p1, s.p2, s.p3]));
    const back = [...c.segs].reverse().map(s => key(s, [s.p3, s.p2, s.p1, s.p0]));
    const [a, b] = [pts.join('|'), back.join('|')];
    return a < b ? a : b;
}

interface Box { minX: number; minY: number; maxX: number; maxY: number }

/** A single straight line without the part inside `b`; anything else as it is. */
function cutOut(c: DxfContour, b: Box): DxfContour[] {
    if (c.segs.length !== 1 || !c.segs[0].line) return [c];
    const { p0, p3 } = c.segs[0], d = { x: p3.x - p0.x, y: p3.y - p0.y };
    let t0 = 0, t1 = 1;
    for (const [from, along, lo, hi] of [[p0.x, d.x, b.minX, b.maxX], [p0.y, d.y, b.minY, b.maxY]]) {
        if (Math.abs(along) < 1e-9) { if (from < lo || from > hi) return [c]; continue; }
        const a = (lo - from) / along, z = (hi - from) / along;
        t0 = Math.max(t0, Math.min(a, z)); t1 = Math.min(t1, Math.max(a, z));
    }
    if (t0 >= t1) return [c];
    const p = (t: number): Pt => ({ x: p0.x + d.x * t, y: p0.y + d.y * t });
    return [[0, t0], [t1, 1]].filter(([a, z]) => z - a > 1e-6).map(([a, z]) => ({ segs: [lineSeg(p(a), p(z), 0, 0)], closed: false }));
}

const inherited = (node: Element, name: string): string | null => {
    for (let n: Element | null = node; n; n = n.parentElement) { const v = n.getAttribute(name); if (v !== null) return v; }
    return null;
};

/** Collects one element's outlines and text from its part of the SVG. */
function collect(root: Element, base: Matrix, layer: string, textOnly: boolean, probe: CanvasRenderingContext2D | null, out: DxfItem[]): { drawn: number; images: number } {
    const seen = new Set<string>();
    let images = 0;
    // A dimension's label sits on its line; on the canvas a white patch hides the line behind it.
    const patch = root.querySelector('[data-yappy-backing]');
    const num = (n: string) => parseFloat(patch!.getAttribute(n)!);
    const gap = patch && { minX: num('x'), minY: num('y'), maxX: num('x') + num('width'), maxY: num('y') + num('height') };
    const before = out.length;

    const text = (node: Element, m: Matrix, style: SvgStyle) => {
        const runs = node.querySelectorAll('tspan').length ? Array.from(node.querySelectorAll('tspan')) : [node];
        for (const run of runs) {
            const value = run.textContent ?? '';
            const color = painted(styleOf(run, style).fill, probe);
            if (!value.trim() || !color) continue;
            const x = parseFloat(run.getAttribute('x') ?? node.getAttribute('x') ?? '0') || 0;
            const y = parseFloat(run.getAttribute('y') ?? node.getAttribute('y') ?? '0') || 0;
            const size = parseFloat(inherited(run, 'font-size') ?? '16') || 16;
            const anchor = inherited(run, 'text-anchor');
            // `central` puts the middle of the line on y, and `hanging` its top; DXF wants the baseline.
            const line = inherited(run, 'dominant-baseline');
            const drop = line === 'central' || line === 'middle' ? size * 0.35 : line === 'hanging' ? size * 0.75 : 0;
            const drawn = size * Math.hypot(m[2], m[3]);
            if (probe) probe.font = `${drawn}px Arial, sans-serif`; // the font the file names
            out.push({
                kind: 'text', layer, color, text: value, at: applyMatrix(m, x, y + drop),
                align: anchor === 'middle' ? 'center' : anchor === 'end' ? 'right' : 'left',
                size: drawn, angle: Math.atan2(m[1], m[0]), width: probe?.measureText(value.trimEnd()).width,
            });
        }
    };

    const walk = (node: Element, matrix: Matrix, parent: SvgStyle) => {
        const tag = node.tagName.toLowerCase();
        if (SKIP.has(tag) || node.hasAttribute('data-yappy-backing')) return; // the backing is the white behind a label
        if (tag === 'image') { images++; return; }
        const m = mulMatrix(matrix, parseTransform(node.getAttribute('transform')));
        const style = styleOf(node, parent);
        if (tag === 'text') { text(node, m, style); return; }
        if (!textOnly) {
            const contours = contoursOf(node, m).flatMap(c => gap ? cutOut(c, gap) : [c]);
            const color = contours.length ? (style.strokeWidth > 0 ? painted(style.stroke, probe) : null) ?? painted(style.fill, probe) : null;
            // A fill and its stroke are often two nodes with one outline. A cutter would cut it twice.
            const fresh = color ? contours.filter(c => { const k = contourKey(c); return !seen.has(k) && !!seen.add(k); }) : [];
            if (fresh.length) out.push({ kind: 'path', layer, color: color!, contours: fresh });
        }
        for (const child of Array.from(node.children)) walk(child, m, style);
    };
    walk(root, base, { fill: '#000000', stroke: 'none', strokeWidth: 1, opacity: 1 });
    return { drawn: out.length - before, images };
}

/** Build the DXF without saving it. Undefined when there is nothing to export. */
export function renderDxf(onlySelected = false, options: DxfExportOptions = {}): DxfResult | undefined {
    const built = buildExportSvg(onlySelected, { pages: options.pages, elementIds: true, prepare: plain });
    if (!built) return undefined;
    const host = Array.from(built.svg.children).find(n => n.tagName.toLowerCase() === 'g');
    const byId = new Map(built.elements.map(e => [e.id, e]));
    const layers = new Map(store.layers.map(l => [l.id, l.name]));
    const probe = document.createElement('canvas').getContext('2d');
    const world: Matrix = [1, 0, 0, 1, 0, 0]; // inside the host group, coordinates are the document's

    const items: DxfItem[] = [];
    let pictures = 0;
    for (const node of Array.from(host?.children ?? [])) {
        if (node.hasAttribute('data-yappy-page-bg')) continue;
        const tag = node.matches('[data-yappy-id]') ? node : node.querySelector('[data-yappy-id]');
        const el = tag ? byId.get(tag.getAttribute('data-yappy-id')!) : undefined;
        if (!el) {
            if (node.hasAttribute('data-yappy-dimension')) collect(node, world, DIMENSIONS_LAYER, false, probe, items);
            continue;
        }
        const layer = layers.get(el.layerId) ?? '0';
        const pen = PEN.has(el.type);
        const { drawn, images } = collect(node, world, layer, pen || el.type === 'text' || el.type === 'richtext', probe, items);
        if (!images && !pen) continue;
        if (el.type === 'image' || el.type === 'video') { pictures++; continue; }
        if (drawn && !pen) continue;
        // Pen strokes, and shapes the SVG export can only show as a picture.
        let segs: Seg[][] = [];
        try { segs = snapContours(el).filter(c => c.length); } catch { /* no outline: counted below */ }
        const color = painted(el.strokeColor, probe) ?? painted(el.backgroundColor, probe);
        if (segs.length && color) items.push({ kind: 'path', layer, color, contours: segs.map(s => ({ segs: s, closed: false })) });
        else if (images) pictures++;
    }

    const unit = options.unit ?? defaultDxfUnit();
    const perPx = pxToUnit(1, unit, options.size === 'page' ? 1 : measureScale());
    // `prepare` dropped the masks, so ask the document which objects had one.
    const clipped = store.elements.filter(e => e.clipMaskId && byId.has(e.id)).length;
    return { dxf: writeDxf(items, { unit, perPx }), pictures, clipped };
}

/** Export as a file: builds the DXF and saves it. */
export async function exportToDxf(onlySelected = false, options: DxfExportOptions = {}): Promise<DxfResult | undefined> {
    const result = renderDxf(onlySelected, options);
    if (result) await saveBlob(new Blob([result.dxf], { type: 'image/vnd.dxf' }), 'yappy_drawing.dxf', { description: 'DXF drawing', accept: { 'image/vnd.dxf': ['.dxf'] } });
    return result;
}
