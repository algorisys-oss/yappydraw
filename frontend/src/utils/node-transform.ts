/**
 * Transforming the selected nodes as a group: scale, stretch, rotate, skew and flip, about a
 * frame drawn round them (TraceDraw's Stretch and Scale / Rotate and Skew Nodes, Inkscape's
 * node transform handles). Pure: no store.
 *
 * Positions are world coordinates; a Bézier handle is an offset from its anchor, so it takes
 * only the linear part of a transform (it turns and stretches with the shape, it does not
 * move by the translation).
 */

/** x' = a·x + c·y + e, y' = b·x + d·y + f (the canvas/SVG order). */
export type Affine = [number, number, number, number, number, number];

export const IDENTITY: Affine = [1, 0, 0, 1, 0, 0];

export const apply = (m: Affine, x: number, y: number) => ({ x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] });
export const applyLinear = (m: Affine, x: number, y: number) => ({ x: m[0] * x + m[2] * y, y: m[1] * x + m[3] * y });

/** Scale by (sx, sy) about (ox, oy). */
export const scaleAbout = (ox: number, oy: number, sx: number, sy: number): Affine => [sx, 0, 0, sy, ox - sx * ox, oy - sy * oy];

/** Turn by `rad` (clockwise on screen, y down) about (ox, oy). */
export const rotateAbout = (ox: number, oy: number, rad: number): Affine => {
    const c = Math.cos(rad), s = Math.sin(rad);
    return [c, s, -s, c, ox - c * ox + s * oy, oy - s * ox - c * oy];
};

/** Shear along x by `k` per unit of y from `oy` (x' = x + k(y − oy)), or along y. */
export const skewAbout = (axis: 'x' | 'y', ox: number, oy: number, k: number): Affine =>
    axis === 'x' ? [1, 0, k, 1, -k * oy, 0] : [1, k, 0, 1, 0, -k * ox];

export interface Frame { x0: number; y0: number; x1: number; y1: number }

/** The box round some points, or null for none. */
export function frameOf(points: { x: number; y: number }[]): Frame | null {
    if (points.length === 0) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of points) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
    return { x0, y0, x1, y1 };
}

/** Flip about the frame's middle: horizontally (left ↔ right) or vertically. */
export const flipFrame = (f: Frame, dir: 'h' | 'v'): Affine =>
    dir === 'h' ? scaleAbout((f.x0 + f.x1) / 2, 0, -1, 1) : scaleAbout(0, (f.y0 + f.y1) / 2, 1, -1);

/** The eight frame handles: compass points. */
export type FrameHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
export const FRAME_HANDLES: FrameHandle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

/** Where a handle sits on the frame. */
export function handlePoint(f: Frame, h: FrameHandle): { x: number; y: number } {
    const cx = (f.x0 + f.x1) / 2, cy = (f.y0 + f.y1) / 2;
    const x = h.includes('w') ? f.x0 : h.includes('e') ? f.x1 : cx;
    const y = h.startsWith('n') ? f.y0 : h.startsWith('s') ? f.y1 : cy;
    return { x, y };
}
const isCorner = (h: FrameHandle) => h.length === 2;

/**
 * Scale mode: dragging handle `h` from `start` to `cur`. Corners scale in proportion about the
 * opposite corner (`free`: each axis on its own); sides stretch one axis about the opposite
 * side. `fromCentre` scales about the frame's middle instead. A flat frame (all the nodes on
 * one line) does not scale across: that axis stays 1.
 */
export function scaleDrag(f: Frame, h: FrameHandle, start: { x: number; y: number }, cur: { x: number; y: number },
    opts: { free?: boolean; fromCentre?: boolean } = {}): Affine {
    const hp = handlePoint(f, h);
    const cx = (f.x0 + f.x1) / 2, cy = (f.y0 + f.y1) / 2;
    const opp = handlePoint(f, ({ nw: 'se', n: 's', ne: 'sw', e: 'w', se: 'nw', s: 'n', sw: 'ne', w: 'e' } as const)[h]);
    const ox = opts.fromCentre ? cx : opp.x, oy = opts.fromCentre ? cy : opp.y;
    // The handle follows the pointer: where it would be now.
    const tx = hp.x + (cur.x - start.x), ty = hp.y + (cur.y - start.y);
    const ratio = (t: number, p: number, o: number) => (Math.abs(p - o) < 1e-9 ? 1 : (t - o) / (p - o));
    let sx = h === 'n' || h === 's' ? 1 : ratio(tx, hp.x, ox);
    let sy = h === 'e' || h === 'w' ? 1 : ratio(ty, hp.y, oy);
    if (isCorner(h) && !opts.free) {
        // In proportion: project the pointer onto the diagonal through the handle.
        const vx = hp.x - ox, vy = hp.y - oy, len2 = vx * vx + vy * vy;
        const s = len2 < 1e-12 ? 1 : ((tx - ox) * vx + (ty - oy) * vy) / len2;
        sx = Math.abs(vx) < 1e-9 ? 1 : s;
        sy = Math.abs(vy) < 1e-9 ? 1 : s;
    }
    return scaleAbout(ox, oy, sx, sy);
}

/**
 * Rotate mode: a corner turns the nodes about the frame's middle by the angle the pointer
 * turned (`snapDeg`: in steps of that many degrees); a side skews along itself about the
 * middle, the shear being the side's travel over half the frame.
 */
export function rotateDrag(f: Frame, h: FrameHandle, start: { x: number; y: number }, cur: { x: number; y: number },
    opts: { snapDeg?: number } = {}): Affine {
    const cx = (f.x0 + f.x1) / 2, cy = (f.y0 + f.y1) / 2;
    if (isCorner(h)) {
        let a = Math.atan2(cur.y - cy, cur.x - cx) - Math.atan2(start.y - cy, start.x - cx);
        if (opts.snapDeg) { const st = opts.snapDeg * Math.PI / 180; a = Math.round(a / st) * st; }
        return rotateAbout(cx, cy, a);
    }
    const hp = handlePoint(f, h);
    if (h === 'n' || h === 's') {
        const half = hp.y - cy;
        return Math.abs(half) < 1e-9 ? IDENTITY : skewAbout('x', cx, cy, (cur.x - start.x) / half);
    }
    const half = hp.x - cx;
    return Math.abs(half) < 1e-9 ? IDENTITY : skewAbout('y', cx, cy, (cur.y - start.y) / half);
}

/**
 * Transform one anchor in place. `ox, oy` is its element's origin (anchors are stored
 * relative to it); its Bézier handles take the linear part only.
 */
export function transformAnchor(a: { x: number; y: number; inX?: number; inY?: number; outX?: number; outY?: number },
    ox: number, oy: number, m: Affine): void {
    const p = apply(m, ox + a.x, oy + a.y);
    a.x = p.x - ox; a.y = p.y - oy;
    if (a.inX !== undefined || a.inY !== undefined) { const h = applyLinear(m, a.inX ?? 0, a.inY ?? 0); a.inX = h.x; a.inY = h.y; }
    if (a.outX !== undefined || a.outY !== undefined) { const h = applyLinear(m, a.outX ?? 0, a.outY ?? 0); a.outX = h.x; a.outY = h.y; }
}
