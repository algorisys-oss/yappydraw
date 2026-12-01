/**
 * Selection geometry for the Pro Vector controls bar — pure, so it is tested without a DOM.
 *
 * Boxes are GEOMETRIC bounds as seen on screen: the element turned by its `angle` (about the
 * frame's centre, like the renderer), then boxed. Stroke and effects do not count —
 * Illustrator's default ("geometric bounds"), and it keeps X/Y/W/H steady when a stroke changes.
 * Lines, arrows, curves, pencil strokes and paths are boxed by their drawn outline (outline.ts),
 * an ellipse exactly, and every other shape by its turned frame. A line drawn right-to-left —
 * negative width — still has a left edge and a positive size.
 */
import { turnedOutlineBox, turnedStrokeBox, outlineRuns, frameRun, type StrokeCap, type StrokeJoin } from "./outline";

export interface Box { x: number; y: number; width: number; height: number }

/** An element as far as these helpers care; point-based fields are read by outline.ts. */
interface Framed { id: string; type?: string; x: number; y: number; width: number; height: number; angle?: number; [k: string]: unknown }

const TAU = Math.PI * 2;
const wrap = (a: number) => ((a % TAU) + TAU) % TAU;
const EPS = 1e-9;

/** How many quarter turns `angle` is (0–3), or null when it is not a whole number of them. */
export function quarterTurns(angle: number | undefined): 0 | 1 | 2 | 3 | null {
    const a = wrap(angle || 0);
    const q = Math.round(a / (Math.PI / 2));
    return Math.abs(a - q * Math.PI / 2) < 1e-6 ? ((q % 4) as 0 | 1 | 2 | 3) : null;
}

/** True when some element is turned by an angle that is not a whole number of quarter turns. */
export function hasFreeRotation(els: Framed[]): boolean {
    return els.some(el => quarterTurns(el.angle) === null);
}

/** Element types whose `strokeColor` is their text colour, not an outline. */
const NO_OUTLINE_STROKE = new Set(['text', 'richtext']);

/**
 * How far the drawn stroke reaches past the outline (px): half the width for a centred stroke,
 * all of it for an outside stroke, none for an inside one or an invisible stroke. Matches
 * `effectiveStrokeAlign`: an open shape always strokes centred.
 */
export function strokeReach(el: Framed): number {
    const sw = Number(el.strokeWidth);
    if (!(sw > 0) || !Number.isFinite(sw)) return 0;
    const col = el.strokeColor;
    if (typeof col !== 'string' || !col || col === 'transparent' || col === 'none') return 0;
    if (NO_OUTLINE_STROKE.has(String(el.type))) return 0;
    const closed = !OPEN_STROKE.has(String(el.type)) && !(el.type === 'path' && !el.pathClosed);
    const align = closed ? el.strokeAlign : 'center';
    return align === 'inside' ? 0 : align === 'outside' ? sw : sw / 2;
}
/** Kept in step with stroke-align.ts's OPEN_TYPES. */
const OPEN_STROKE = new Set(['line', 'arrow', 'connector', 'bezier', 'fineliner', 'inkbrush', 'marker', 'ink', 'laser', 'eraser', 'text', 'richtext', 'image']);

/** The cap and join the renderer strokes with: always round in sketch style, else the element's own (round by default). */
function strokeShape(el: Framed): { cap: StrokeCap; join: StrokeJoin } {
    if (el.renderStyle !== 'architectural') return { cap: 'round', join: 'round' };
    const cap = el.strokeLineCap === 'butt' || el.strokeLineCap === 'square' ? el.strokeLineCap : 'round';
    const join = el.strokeLineJoin === 'bevel' || el.strokeLineJoin === 'miter' ? el.strokeLineJoin : 'round';
    return { cap, join };
}

export interface BoxOptions {
    /**
     * Count the stroke (Illustrator's "preview bounds"): the box reaches the stroke's outer edge,
     * with its caps and corners as drawn. Arrowheads, shadows and other effects still do not count.
     */
    stroke?: boolean;
}

export function elementBox(el: Framed, opts: BoxOptions = {}): Box {
    const w = Math.abs(el.width), h = Math.abs(el.height);
    const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
    const a = el.angle || 0;
    // Snap float dust (cos 90° ≈ 6e-17) so an unturned or quarter-turned box reads exact.
    const clean = (n: number) => Math.abs(n - Math.round(n)) < EPS ? Math.round(n) : n;
    const r = opts.stroke ? strokeReach(el) : 0;
    if (r > 0) {
        const geo = elementBox(el);
        const { cap, join } = strokeShape(el);
        // Drawn outline; else a plain frame shape as its four sides. An ellipse (smooth) and
        // anything a live effect re-shapes are their geometric box grown by r on every side.
        const runs = outlineRuns(el) ?? (el.type !== 'circle' && !el.warp && !el.turntable ? [frameRun(el)] : null);
        const s = turnedStrokeBox(runs, { x: cx, y: cy }, a, r, cap, join);
        const b = s ?? { x0: geo.x - r, y0: geo.y - r, x1: geo.x + geo.width + r, y1: geo.y + geo.height + r };
        return { x: clean(b.x0), y: clean(b.y0), width: clean(b.x1 - b.x0), height: clean(b.y1 - b.y0) };
    }
    const drawn = turnedOutlineBox(el, { x: cx, y: cy }, a);
    if (drawn) return { x: clean(drawn.x0), y: clean(drawn.y0), width: clean(drawn.x1 - drawn.x0), height: clean(drawn.y1 - drawn.y0) };
    const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
    let hw: number, hh: number;
    if (el.type === 'circle') {
        // Exact box of a turned ellipse with semi-axes rx, ry.
        const rx = w / 2, ry = h / 2;
        hw = Math.sqrt((rx * c) ** 2 + (ry * s) ** 2);
        hh = Math.sqrt((rx * s) ** 2 + (ry * c) ** 2);
    } else {
        hw = (w * c + h * s) / 2;
        hh = (w * s + h * c) / 2;
    }
    return { x: clean(cx - hw), y: clean(cy - hh), width: clean(hw * 2), height: clean(hh * 2) };
}

/** Union of the elements' boxes, or null for an empty selection. */
export function selectionBounds(els: Framed[], opts: BoxOptions = {}): Box | null {
    if (!els.length) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const el of els) {
        const b = elementBox(el, opts);
        if (![b.x, b.y, b.width, b.height].every(Number.isFinite)) continue;
        x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y);
        x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
    }
    if (!Number.isFinite(x0)) return null;
    return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}

/**
 * A reference point on a box, as fractions of its size: (0,0) top-left, (0.5,0.5) centre,
 * (1,1) bottom-right — the 3×3 picker in the selection bar. X/Y read and set this point, and a
 * typed W/H keeps it fixed.
 */
export interface RefPoint { fx: 0 | 0.5 | 1; fy: 0 | 0.5 | 1 }

export const REF_POINTS = ['tl', 'tm', 'tr', 'ml', 'mm', 'mr', 'bl', 'bm', 'br'] as const;
export type RefPointId = typeof REF_POINTS[number];

export function refPointOf(id: string | null | undefined): RefPoint {
    const i = REF_POINTS.indexOf(id as RefPointId);
    if (i < 0) return { fx: 0, fy: 0 };
    const f = [0, 0.5, 1] as const;
    return { fx: f[i % 3], fy: f[Math.floor(i / 3)] };
}

/** Where the reference point of `b` is. */
export function refPointAt(b: Box, ref: RefPoint): { x: number; y: number } {
    return { x: b.x + b.width * ref.fx, y: b.y + b.height * ref.fy };
}

export interface FramePatch { id: string; patch: { x?: number; y?: number; width?: number; height?: number; angle?: number } }

/**
 * Patches that resize the whole selection to `newW` × `newH`, anchored at `ref` (top-left by default) —
 * every element scales and moves with it, as one object would. Either size may be omitted;
 * with `lockRatio` the omitted one follows the given one.
 *
 * A turned element cannot be stretched along the page's axes without skewing it, which an
 * element's frame cannot express. So when any element is turned by a free angle (not a whole
 * number of quarter turns), the resize is always in proportion: the typed size is met exactly
 * and the other follows. A quarter-turned element stretches with its sides swapped.
 */
export function scalePatches(
    els: Framed[], bounds: Box, size: { width?: number; height?: number }, lockRatio = false,
    ref: RefPoint = { fx: 0, fy: 0 },
): FramePatch[] {
    const valid = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0;
    let sx = valid(size.width) && bounds.width > 0 ? size.width / bounds.width : undefined;
    let sy = valid(size.height) && bounds.height > 0 ? size.height / bounds.height : undefined;
    if (lockRatio || hasFreeRotation(els)) { sx = sx ?? sy; sy = sy ?? sx; }
    if (sx === undefined && sy === undefined) return [];
    const fx = sx ?? 1, fy = sy ?? 1;
    const { x: ax, y: ay } = refPointAt(bounds, ref);

    return els.map((el) => {
        // Every point of the element maps through the page-axis scale about the reference
        // point (top-left by default), which therefore stays put. That scale is uniform, or (for a quarter turn) lines up with the frame's
        // sides, so it commutes with the turn: the frame CENTRE maps the same way, and scaling
        // the frame scales the drawn outline with it. (Not the box centre: a line's or a
        // path's drawn box need not be centred on its frame.)
        const cx = ax + (el.x + el.width / 2 - ax) * fx;
        const cy = ay + (el.y + el.height / 2 - ay) * fy;
        const swap = quarterTurns(el.angle) === 1 || quarterTurns(el.angle) === 3;
        const w = Math.abs(el.width) * (swap ? fy : fx);
        const h = Math.abs(el.height) * (swap ? fx : fy);
        return { id: el.id, patch: framePatch(el, cx, cy, w, h) };
    });
}

/**
 * The patch that puts an element's frame CENTRE at `cx`,`cy` with size `w`×`h` (magnitudes;
 * `setElementTransform` keeps each element's own direction).
 *
 * - A negative-width element's `x` is its RIGHT edge (and likewise for height), so it is placed there.
 * - A zero size is left out: `setElementTransform` clamps sizes to ≥ 1, so sending 0 would turn
 *   a flat horizontal line into a 1px-tall one. Its size along that axis stays 0.
 */
function framePatch(el: Framed, cx: number, cy: number, w: number, h: number): FramePatch['patch'] {
    const patch: FramePatch['patch'] = {
        x: el.width < 0 ? cx + w / 2 : cx - w / 2,
        y: el.height < 0 ? cy + h / 2 : cy - h / 2,
    };
    if (w > 0) patch.width = w;
    if (h > 0) patch.height = h;
    return patch;
}

/**
 * Patches that scale the whole selection uniformly by `factor` about the centre of its bounds —
 * the keyboard's grow/shrink. A factor that is not a positive finite number gives no patches.
 * Uniform scaling commutes with turning, so a turned element keeps its angle and scales exactly.
 */
export function scaleAboutCentrePatches(els: Framed[], bounds: Box, factor: number): FramePatch[] {
    if (!Number.isFinite(factor) || factor <= 0) return [];
    const px = bounds.x + bounds.width / 2, py = bounds.y + bounds.height / 2;
    return els.map((el) => {
        const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
        return {
            id: el.id,
            patch: framePatch(el, px + (cx - px) * factor, py + (cy - py) * factor,
                Math.abs(el.width) * factor, Math.abs(el.height) * factor),
        };
    });
}

/**
 * The uniform factor that changes the selection's LARGER side by `stepPx` (negative shrinks).
 * Null when the selection has no size, or when the step would shrink it to nothing.
 */
export function stepScaleFactor(bounds: Box, stepPx: number): number | null {
    const side = Math.max(bounds.width, bounds.height);
    if (!(side > 0) || !Number.isFinite(stepPx)) return null;
    const next = side + stepPx;
    return next >= 1 ? next / side : null;
}

/**
 * Patches that turn the selection a quarter turn about the centre of its bounds.
 * `dir` 1 = clockwise on screen (y points down), -1 = counter-clockwise. Each element turns
 * about its own centre via `angle`, and that centre orbits the selection's centre — so a
 * single element just turns in place.
 */
export function rotate90Patches(els: Framed[], bounds: Box, dir: 1 | -1): FramePatch[] {
    const px = bounds.x + bounds.width / 2, py = bounds.y + bounds.height / 2;
    return els.map((el) => {
        const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
        const dx = cx - px, dy = cy - py;
        // Quarter turn in y-down screen space: clockwise maps (dx,dy) → (−dy, dx).
        const nx = px + (dir === 1 ? -dy : dy);
        const ny = py + (dir === 1 ? dx : -dx);
        return {
            id: el.id,
            patch: {
                x: nx - el.width / 2,
                y: ny - el.height / 2,
                angle: wrap((el.angle || 0) + dir * Math.PI / 2),
            },
        };
    });
}

/**
 * Patches that turn the selection by `angle` radians about the centre of its bounds
 * (positive = clockwise on screen). Same model as `rotate90Patches`, for any angle — the
 * keyboard's 15° steps. Each element turns about its own centre, which orbits the selection's.
 */
export function rotatePatches(els: Framed[], bounds: Box, angle: number): FramePatch[] {
    if (!Number.isFinite(angle)) return [];
    const px = bounds.x + bounds.width / 2, py = bounds.y + bounds.height / 2;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    return els.map((el) => {
        const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
        const dx = cx - px, dy = cy - py;
        const nx = px + dx * cos - dy * sin;
        const ny = py + dx * sin + dy * cos;
        return {
            id: el.id,
            patch: { x: nx - el.width / 2, y: ny - el.height / 2, angle: wrap((el.angle || 0) + angle) },
        };
    });
}

/**
 * The one value every item shares, `'mixed'` when they differ, or null for no items — the
 * status bar's opacity and stroke-width readouts. Missing values count as `fallback`.
 */
export function commonNumber(values: (number | undefined)[], fallback: number): number | 'mixed' | null {
    if (!values.length) return null;
    const first = values[0] ?? fallback;
    return values.every(v => (v ?? fallback) === first) ? first : 'mixed';
}

/** A stroke width for display: up to two decimals, no trailing zeros. */
export function formatWidth(n: number): string {
    return String(Math.round(n * 100) / 100);
}
