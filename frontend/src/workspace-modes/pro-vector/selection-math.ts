/**
 * Selection geometry for the Pro Vector controls bar — pure, so it is tested without a DOM.
 *
 * Boxes are the elements' own unrotated frames (the same X/Y/W/H the Properties panel's
 * Transform group shows), normalised so a line drawn right-to-left — negative width — still
 * has a left edge and a positive size.
 */

export interface Box { x: number; y: number; width: number; height: number }

interface Framed { id: string; x: number; y: number; width: number; height: number; angle?: number }

export function elementBox(el: Framed): Box {
    return {
        x: Math.min(el.x, el.x + el.width),
        y: Math.min(el.y, el.y + el.height),
        width: Math.abs(el.width),
        height: Math.abs(el.height),
    };
}

/** Union of the elements' boxes, or null for an empty selection. */
export function selectionBounds(els: Framed[]): Box | null {
    if (!els.length) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const el of els) {
        const b = elementBox(el);
        if (![b.x, b.y, b.width, b.height].every(Number.isFinite)) continue;
        x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y);
        x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
    }
    if (!Number.isFinite(x0)) return null;
    return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}

export interface FramePatch { id: string; patch: { x?: number; y?: number; width?: number; height?: number; angle?: number } }

/**
 * Patches that resize the whole selection to `newW` × `newH`, anchored at its top-left —
 * every element scales and moves with it, as one object would. Either size may be omitted;
 * with `lockRatio` the omitted one follows the given one.
 *
 * Widths are sent as MAGNITUDES: `setElementTransform` keeps each element's own direction.
 * For an element with a negative width the anchor `x` is its RIGHT edge, so it is placed there.
 */
export function scalePatches(
    els: Framed[], bounds: Box, size: { width?: number; height?: number }, lockRatio = false,
): FramePatch[] {
    const valid = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0;
    let sx = valid(size.width) && bounds.width > 0 ? size.width / bounds.width : undefined;
    let sy = valid(size.height) && bounds.height > 0 ? size.height / bounds.height : undefined;
    if (lockRatio) { sx = sx ?? sy; sy = sy ?? sx; }
    if (sx === undefined && sy === undefined) return [];
    const fx = sx ?? 1, fy = sy ?? 1;

    return els.map((el) => {
        const b = elementBox(el);
        const left = bounds.x + (b.x - bounds.x) * fx;
        const top = bounds.y + (b.y - bounds.y) * fy;
        return { id: el.id, patch: framePatch(el, left, top, b.width * fx, b.height * fy) };
    });
}

/**
 * The patch that puts an element's normalised box at `left`,`top` with size `w`×`h`.
 *
 * - A negative-width element's `x` is its RIGHT edge (and likewise for height), so it is placed there.
 * - A zero size is left out: `setElementTransform` clamps sizes to ≥ 1, so sending 0 would turn
 *   a flat horizontal line into a 1px-tall one. Its size along that axis stays 0.
 */
function framePatch(el: Framed, left: number, top: number, w: number, h: number): FramePatch['patch'] {
    const patch: FramePatch['patch'] = {
        x: el.width < 0 ? left + w : left,
        y: el.height < 0 ? top + h : top,
    };
    if (w > 0) patch.width = w;
    if (h > 0) patch.height = h;
    return patch;
}

/**
 * Patches that scale the whole selection uniformly by `factor` about the centre of its bounds —
 * the keyboard's grow/shrink. A factor that is not a positive finite number gives no patches.
 */
export function scaleAboutCentrePatches(els: Framed[], bounds: Box, factor: number): FramePatch[] {
    if (!Number.isFinite(factor) || factor <= 0) return [];
    const cx = bounds.x + bounds.width / 2, cy = bounds.y + bounds.height / 2;
    return els.map((el) => {
        const b = elementBox(el);
        const left = cx + (b.x - cx) * factor;
        const top = cy + (b.y - cy) * factor;
        return { id: el.id, patch: framePatch(el, left, top, b.width * factor, b.height * factor) };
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

const TAU = Math.PI * 2;
const wrap = (a: number) => ((a % TAU) + TAU) % TAU;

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
