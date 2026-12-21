/**
 * The renderer's own linear map for an element, about its frame centre (render-pipeline.ts):
 * rotate · flip · shear · renderScale, in canvas order (x' = a·x + c·y, y' = b·x + d·y).
 * Anything that turns an element's geometry into on-screen coordinates must go through this,
 * or a rotated, flipped or slanted element comes out as if it were upright.
 */
export interface Mat { a: number; b: number; c: number; d: number }

interface Transformable {
    x: number; y: number; width: number; height: number;
    angle?: number; flipX?: boolean; flipY?: boolean; shearX?: number; shearY?: number; renderScale?: number;
    [k: string]: unknown;
}

export function elementMatrix(el: Transformable): Mat {
    const ang = Number(el.angle) || 0;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const fx = el.flipX ? -1 : 1, fy = el.flipY ? -1 : 1;
    const shx = Number(el.shearX) || 0, shy = Number(el.shearY) || 0;
    const rs = typeof el.renderScale === 'number' && Number.isFinite(el.renderScale) && el.renderScale > 0 ? el.renderScale : 1;
    // R · F = [cos·fx, sin·fx, −sin·fy, cos·fy] (canvas a,b,c,d); then · Sh = [1, shy, shx, 1]; then · rs.
    const a0 = cos * fx, b0 = sin * fx, c0 = -sin * fy, d0 = cos * fy;
    return {
        a: (a0 + c0 * shy) * rs, b: (b0 + d0 * shy) * rs,
        c: (a0 * shx + c0) * rs, d: (b0 * shx + d0) * rs,
    };
}

/** True when the element is drawn exactly as stored (no turn, flip, slant or scale). */
export function isIdentityTransform(el: Transformable): boolean {
    const m = elementMatrix(el);
    return Math.abs(m.a - 1) < 1e-12 && Math.abs(m.d - 1) < 1e-12 && Math.abs(m.b) < 1e-12 && Math.abs(m.c) < 1e-12;
}

/** Map an untransformed world point of `el` to where it is drawn. */
export function toDrawn(el: Transformable, p: { x: number; y: number }, m: Mat = elementMatrix(el)): { x: number; y: number } {
    const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
    const dx = p.x - cx, dy = p.y - cy;
    return { x: cx + m.a * dx + m.c * dy, y: cy + m.b * dx + m.d * dy };
}

/**
 * The inverse of `toDrawn`: where a drawn point sits in `el`'s untransformed world frame.
 * Null when the transform is singular (a zero scale or a slant that flattens the element).
 */
export function fromDrawn(el: Transformable, q: { x: number; y: number }, m: Mat = elementMatrix(el)): { x: number; y: number } | null {
    const det = m.a * m.d - m.b * m.c;
    if (Math.abs(det) < 1e-12) return null;
    const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
    const dx = q.x - cx, dy = q.y - cy;
    return { x: cx + (m.d * dx - m.c * dy) / det, y: cy + (-m.b * dx + m.a * dy) / det };
}
