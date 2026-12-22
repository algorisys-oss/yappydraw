/**
 * Text wrap around objects. An object with `textWrap` set pushes the text of any text box it
 * overlaps aside, as in InDesign and Word:
 *   - 'box'     — around its bounding box (turned with the object);
 *   - 'contour' — around its outline as drawn (an ellipse, a star, a path);
 *   - 'jump'    — nothing beside it: text continues below it.
 * `textWrapGap` keeps the text that far away (default 12 px).
 *
 * Which text wraps: rich text, and plain text in a fixed-width box. Auto-width text, vertical
 * text, linked frames and Touch Type text keep their own layout; `ignoreTextWrap` opts a box out.
 *
 * The layouts ask a `WrapFlow` for the free spans of each line band, in the text area's own
 * coordinates: x from the area's left edge, y from its top. Obstacles are mapped into the text
 * box's frame first, so a turned or flipped text box wraps correctly too. Text fills every span
 * wide enough on a row (both sides of an object), then moves to the next row.
 *
 * Pure: the scene is a parameter, so the canvas, SVG export and tests all use the same rules.
 */
import type { DrawingElement } from '../types';
import { elementToMultiPolygon } from './path-boolean';

export type TextWrapMode = 'none' | 'box' | 'contour' | 'jump';
export const DEFAULT_TEXT_WRAP_GAP = 12;

type Pt = [number, number];
/** [[a c],[b d]] in canvas order: x' = a·x + c·y, y' = b·x + d·y. */
interface M2 { a: number; b: number; c: number; d: number }

/** A line band's free spans, in text-area coordinates, and where to look next when there are none. */
export interface WrapFlow {
    slots(top: number, height: number): [number, number][];
    /** A y below `top` worth trying when the band at `top` has no room. */
    next(top: number, height: number): number;
}

/** Does this element's text take part in text wrap? */
export function receivesTextWrap(el: DrawingElement): boolean {
    if (el.ignoreTextWrap) return false;
    if (el.type !== 'richtext' && !(el.type === 'text' && !el.autoResize)) return false;
    if (el.verticalText || el.threadPrev || el.threadNext) return false;
    if (el.charTransforms && el.charTransforms.length) return false;
    const sx = el.textScaleX;
    if (sx && sx > 0 && Math.abs(sx - 1) > 1e-3) return false;
    return true;
}

const isObstacle = (o: DrawingElement) =>
    !!o.textWrap && o.textWrap !== 'none' && o.visible !== false && !o.isClipMask && !o.isNullObject
    && o.type !== 'line' && o.type !== 'arrow';

/** The render transform about the centre, as render-pipeline applies it: rotate, flip, shear, render scale. */
function frameMatrix(el: DrawingElement): M2 {
    const t = el.angle || 0, cos = Math.cos(t), sin = Math.sin(t);
    const fx = el.flipX ? -1 : 1, fy = el.flipY ? -1 : 1;
    const shX = el.shearX || 0, shY = el.shearY || 0;
    const rs = el.renderScale !== undefined && el.renderScale > 0 ? el.renderScale : 1;
    // R · F
    let m: M2 = { a: cos * fx, b: sin * fx, c: -sin * fy, d: cos * fy };
    // · Sh  ([[1, shX],[shY, 1]])
    m = { a: m.a + m.c * shY, b: m.b + m.d * shY, c: m.a * shX + m.c, d: m.b * shX + m.d };
    // · S
    return { a: m.a * rs, b: m.b * rs, c: m.c * rs, d: m.d * rs };
}
const isIdentity = (m: M2) => Math.abs(m.a - 1) < 1e-9 && Math.abs(m.d - 1) < 1e-9 && Math.abs(m.b) < 1e-9 && Math.abs(m.c) < 1e-9;
function invert(m: M2): M2 | null {
    const det = m.a * m.d - m.b * m.c;
    if (Math.abs(det) < 1e-12) return null;
    return { a: m.d / det, b: -m.b / det, c: -m.c / det, d: m.a / det };
}

/** The box's corners in world space, turned as drawn. */
function boxRing(o: DrawingElement): Pt[] {
    const cx = o.x + o.width / 2, cy = o.y + o.height / 2;
    const m = frameMatrix(o);
    const corners: Pt[] = [[o.x, o.y], [o.x + o.width, o.y], [o.x + o.width, o.y + o.height], [o.x, o.y + o.height]];
    if (isIdentity(m)) return corners;
    return corners.map(([x, y]) => { const dx = x - cx, dy = y - cy; return [cx + m.a * dx + m.c * dy, cy + m.b * dx + m.d * dy] as Pt; });
}

// Outlines are costly to trace, so each obstacle keeps its last one until any of its own
// properties changes (store updates replace arrays, so comparing references catches edits).
const contourCache = new WeakMap<object, { vals: unknown[]; rings: Pt[][] }>();
function contourRings(o: DrawingElement): Pt[][] {
    const vals = Object.values(o);
    const hit = contourCache.get(o);
    if (hit && hit.vals.length === vals.length && hit.vals.every((v, i) => v === vals[i])) return hit.rings;
    let rings: Pt[][] = [];
    try {
        rings = elementToMultiPolygon(o).map(poly => poly[0]).filter(r => r && r.length >= 3) as Pt[][];
    } catch { rings = []; }
    if (!rings.length) rings = [boxRing(o)];   // an image, text or anything without an outline
    contourCache.set(o, { vals, rings });
    return rings;
}

/** The x extent of the rings inside the band y0..y1, or null when they do not reach it. */
function xExtentInBand(rings: Pt[][], y0: number, y1: number): [number, number] | null {
    let lo = Infinity, hi = -Infinity;
    const take = (x: number) => { if (x < lo) lo = x; if (x > hi) hi = x; };
    for (const ring of rings) {
        for (let i = 0; i < ring.length; i++) {
            const [ax, ay] = ring[i], [bx, by] = ring[(i + 1) % ring.length];
            if (ay >= y0 && ay <= y1) take(ax);
            if ((ay < y0) !== (by < y0) && by !== ay) take(ax + (bx - ax) * (y0 - ay) / (by - ay));
            if ((ay < y1) !== (by < y1) && by !== ay) take(ax + (bx - ax) * (y1 - ay) / (by - ay));
        }
    }
    return lo <= hi ? [lo, hi] : null;
}

interface Obstacle { mode: 'box' | 'contour' | 'jump'; rings: Pt[][]; gap: number; minY: number; maxY: number }

/**
 * The flow for one text box, or null when nothing wraps it (callers then keep their usual
 * layout, unchanged). `areaLeft`/`areaTop` are the text area's top-left in the box's own,
 * unturned frame (as the renderer draws it, before the box's rotation); `areaWidth` its width.
 */
export function textWrapFlow(
    el: DrawingElement,
    scene: readonly DrawingElement[],
    area: { left: number; top: number; width: number },
    minSlot: number,
): WrapFlow | null {
    if (!receivesTextWrap(el)) return null;
    const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
    const inv = invert(frameMatrix(el));
    if (!inv) return null;
    const toArea = ([x, y]: Pt): Pt => {
        const dx = x - cx, dy = y - cy;
        return [cx + inv.a * dx + inv.c * dy - area.left, cy + inv.b * dx + inv.d * dy - area.top];
    };
    // The box in area coordinates; obstacles must overlap it (plus their gap) to count.
    const boxL = el.x - area.left, boxR = el.x + el.width - area.left;
    const boxT = el.y - area.top, boxB = el.y + el.height - area.top;

    const obstacles: Obstacle[] = [];
    for (const o of scene) {
        if (o === el || o.id === el.id || !isObstacle(o)) continue;
        const mode = o.textWrap as Obstacle['mode'];
        const gap = Math.max(0, Number.isFinite(o.textWrapGap) ? o.textWrapGap! : DEFAULT_TEXT_WRAP_GAP);
        const rings = (mode === 'contour' ? contourRings(o) : [boxRing(o)]).map(r => r.map(toArea));
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (const r of rings) for (const [x, y] of r) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
        if (maxX + gap <= boxL || minX - gap >= boxR || maxY + gap <= boxT || minY - gap >= boxB) continue;
        obstacles.push({ mode, rings, gap, minY, maxY });
    }
    if (!obstacles.length) return null;

    const W = area.width;
    const blocking = (top: number, height: number) =>
        obstacles.filter(o => o.maxY + o.gap > top && o.minY - o.gap < top + height);

    return {
        slots(top, height) {
            let free: [number, number][] = [[0, W]];
            for (const o of blocking(top, height)) {
                if (o.mode === 'jump') return [];
                const ext = xExtentInBand(o.rings, top - o.gap, top + height + o.gap);
                if (!ext) continue;
                const a = ext[0] - o.gap, b = ext[1] + o.gap;
                const next: [number, number][] = [];
                for (const [l, r] of free) {
                    if (b <= l || a >= r) { next.push([l, r]); continue; }
                    if (a > l) next.push([l, a]);
                    if (b < r) next.push([b, r]);
                }
                free = next;
            }
            return free.filter(([l, r]) => r - l >= minSlot);
        },
        next(top, height) {
            // A box or a jump frees the band only below it; an outline can narrow sooner.
            let y = Infinity;
            for (const o of blocking(top, height)) {
                const below = o.maxY + o.gap;
                y = Math.min(y, o.mode === 'contour' ? Math.min(below, top + Math.max(2, height / 4)) : below);
            }
            return Number.isFinite(y) && y > top ? y : top + Math.max(2, height / 4);
        },
    };
}

/** Narrowest span a line is set in: narrower gaps beside an object stay empty. */
export const minWrapSlot = (fontSize: number) => Math.max(24, fontSize * 2);

/** Where a line goes when text wraps: its band's top and its span, in text-area coordinates. */
export interface LineBox { top: number; left: number; width: number }

/**
 * Hands out line boxes in reading order: every wide-enough span of a row, then the next row.
 * `place` gives the current line its box (moving past spans too narrow for `need`, its first
 * word); `finish` closes the line with its final height.
 */
export function lineBoxPlacer(flow: WrapFlow, fullWidth: number) {
    let rowTop = 0, rowSlots: [number, number][] | null = null, slotIdx = 0, rowH = 0;
    const advance = (h: number) => {
        rowH = Math.max(rowH, h);
        slotIdx++;
        if (!rowSlots || slotIdx >= rowSlots.length) { rowTop += rowH || h; rowSlots = null; rowH = 0; }
    };
    return {
        /** Add space above the next row (a paragraph gap); ignored part-way through a row. */
        gap(px: number) { if (!rowSlots && px > 0) rowTop += px; },
        place(height: number, need: number): LineBox {
            for (let guard = 0; guard < 10000; guard++) {
                if (!rowSlots) {
                    const s = flow.slots(rowTop, height);
                    if (!s.length) { rowTop = Math.max(rowTop + 1, flow.next(rowTop, height)); continue; }
                    rowSlots = s; slotIdx = 0; rowH = 0;
                }
                const [l, r] = rowSlots[slotIdx];
                // A word wider than any span would never fit: set it in the first one.
                if (r - l >= need || need > fullWidth) return { top: rowTop, left: l, width: r - l };
                // Skipping a span leaves it empty on this row; its height doesn't count.
                slotIdx++;
                if (slotIdx >= rowSlots.length) { rowTop += rowH || height; rowSlots = null; rowH = 0; }
            }
            return { top: rowTop, left: 0, width: fullWidth };
        },
        finish(height: number) { advance(height); },
    };
}

export interface FlowLine extends LineBox { text: string }

/**
 * Plain text laid out around objects: the same word breaking as `wrapText` (whitespace kept,
 * trailing spaces dropped where a line breaks), each line in its own box. One line height.
 */
export function flowPlainLines(measure: (s: string) => number, paragraphs: string[], lineHeight: number, fullWidth: number, flow: WrapFlow): FlowLine[] {
    const out: FlowLine[] = [];
    const placer = lineBoxPlacer(flow, fullWidth);
    for (const para of paragraphs) {
        if (para === '') { out.push({ text: '', ...placer.place(lineHeight, 0) }); placer.finish(lineHeight); continue; }
        let cur = '';
        let box: LineBox | null = null;
        for (const part of para.split(/(\s+)/)) {
            if (!part) continue;
            const isSpace = /^\s+$/.test(part);
            if (!box) box = placer.place(lineHeight, isSpace ? 0 : measure(part));
            const test = cur + part;
            if (!isSpace && measure(test) > box.width && cur.trim()) {
                out.push({ text: cur.replace(/\s+$/, ''), ...box });
                placer.finish(lineHeight);
                box = placer.place(lineHeight, measure(part));
                cur = part;
            } else cur = test;
        }
        if (box) { out.push({ text: cur, ...box }); placer.finish(lineHeight); }
    }
    return out;
}

/** Top of the text block in a box of height `boxH`, as the text renderer aligns it. */
export function alignedTextTop(verticalAlign: string | undefined, boxH: number, contentH: number, padding: number): number {
    const va = verticalAlign || 'middle';
    if (va === 'top') return padding;
    if (va === 'bottom') return Math.max(0, boxH - contentH - padding);
    return Math.max(0, (boxH - contentH) / 2);
}

/**
 * Lay a text box out around objects. Vertical alignment needs the text's height, and wrapping
 * changes it, so: lay out from `firstTop` (the unwrapped alignment), align the result, and
 * lay out once more from there if the top moved. Null when nothing wraps the box.
 * `run` lays the text out with a flow and reports the height it took.
 */
export function wrapTextBox<T>(
    el: DrawingElement,
    scene: readonly DrawingElement[],
    area: { left: number; width: number },
    padding: number,
    fontSize: number,
    firstTop: number,
    run: (flow: WrapFlow) => { result: T; height: number },
): { result: T; top: number } | null {
    const flowAt = (top: number) => textWrapFlow(el, scene, { left: area.left, top: el.y + top, width: area.width }, minWrapSlot(fontSize));
    const f1 = flowAt(firstTop);
    if (!f1) return null;
    let r = run(f1);
    const top = alignedTextTop(el.verticalAlign, el.height, r.height, padding);
    if (Math.abs(top - firstTop) > 0.5) {
        const f2 = flowAt(top);
        if (!f2) return null;
        r = run(f2);
    }
    return { result: r.result, top };
}
