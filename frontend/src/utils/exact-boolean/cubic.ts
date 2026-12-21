/**
 * Cubic Bézier primitives for the exact-curve boolean rebuild.
 *
 * A straight segment is stored as a cubic with its controls at 1/3 and 2/3 of the chord, which
 * makes it *linear in t* — so a parameter found on it means the same thing as on the line, and
 * the same split / evaluate code serves both.
 */

export type Pt = { x: number; y: number };

/** One source segment of an operand's outline, in drawn (world) coordinates. */
export interface Seg {
    p0: Pt; p1: Pt; p2: Pt; p3: Pt;
    /** Straight: rebuilt pieces get no handles. */
    line: boolean;
    /** A stand-in outline (an Eraser swath made of disk polygons): edges on it are not kept as
     *  traced, but fitted with smooth curves like an untraced run. */
    fit?: boolean;
    /** Which operand (input element, or extra cutter) it belongs to. */
    op: number;
    /** Which closed contour of that operand. */
    contour: number;
}

export const lineSeg = (a: Pt, b: Pt, op: number, contour: number): Seg => ({
    p0: a,
    p1: { x: a.x + (b.x - a.x) / 3, y: a.y + (b.y - a.y) / 3 },
    p2: { x: a.x + (2 * (b.x - a.x)) / 3, y: a.y + (2 * (b.y - a.y)) / 3 },
    p3: b, line: true, op, contour,
});

export function at(s: Seg, t: number): Pt {
    const u = 1 - t;
    const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return { x: a * s.p0.x + b * s.p1.x + c * s.p2.x + d * s.p3.x, y: a * s.p0.y + b * s.p1.y + c * s.p2.y + d * s.p3.y };
}

export function deriv(s: Seg, t: number): Pt {
    const u = 1 - t;
    const a = 3 * u * u, b = 6 * u * t, c = 3 * t * t;
    return {
        x: a * (s.p1.x - s.p0.x) + b * (s.p2.x - s.p1.x) + c * (s.p3.x - s.p2.x),
        y: a * (s.p1.y - s.p0.y) + b * (s.p2.y - s.p1.y) + c * (s.p3.y - s.p2.y),
    };
}

const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** The part of `s` between t0 and t1 as control points (reversed when t1 < t0). */
export function subCubic(s: Seg, t0: number, t1: number): [Pt, Pt, Pt, Pt] {
    const rev = t1 < t0;
    const a = rev ? t1 : t0, b = rev ? t0 : t1;
    let q: [Pt, Pt, Pt, Pt] = [s.p0, s.p1, s.p2, s.p3];
    if (a <= 0 && b >= 1) {
        // whole segment: the original control points, verbatim
    } else {
        // Right part from a, then left part of that up to b (re-parameterised).
        if (a > 0) q = splitAt(q, a)[1];
        const tb = a >= 1 ? 1 : (b - a) / (1 - a);
        if (tb < 1) q = splitAt(q, tb)[0];
    }
    return rev ? [q[3], q[2], q[1], q[0]] : q;
}

export function splitAt(q: [Pt, Pt, Pt, Pt], t: number): [[Pt, Pt, Pt, Pt], [Pt, Pt, Pt, Pt]] {
    const [p0, p1, p2, p3] = q;
    const a = lerp(p0, p1, t), b = lerp(p1, p2, t), c = lerp(p2, p3, t);
    const d = lerp(a, b, t), e = lerp(b, c, t), m = lerp(d, e, t);
    return [[p0, a, d, m], [m, e, c, p3]];
}

/** Nearest parameter on `s` to `p`, starting from `t0` (a few Newton steps on the distance). */
export function nearestT(s: Seg, p: Pt, t0: number): number {
    let t = Math.max(0, Math.min(1, t0));
    for (let i = 0; i < 12; i++) {
        const q = at(s, t), d1 = deriv(s, t);
        const h = 1e-6, d1b = deriv(s, Math.min(1, t + h));
        const dd = { x: (d1b.x - d1.x) / h, y: (d1b.y - d1.y) / h };
        const fx = q.x - p.x, fy = q.y - p.y;
        const f = fx * d1.x + fy * d1.y;
        const fp = d1.x * d1.x + d1.y * d1.y + fx * dd.x + fy * dd.y;
        if (!Number.isFinite(fp) || Math.abs(fp) < 1e-18) break;
        const nt = Math.max(0, Math.min(1, t - f / fp));
        if (Math.abs(nt - t) < 1e-13) { t = nt; break; }
        t = nt;
    }
    return t;
}

export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

export function segBBox(s: Seg): { minX: number; minY: number; maxX: number; maxY: number } {
    // Control-point hull: conservative, which is all a sweep needs.
    return {
        minX: Math.min(s.p0.x, s.p1.x, s.p2.x, s.p3.x), minY: Math.min(s.p0.y, s.p1.y, s.p2.y, s.p3.y),
        maxX: Math.max(s.p0.x, s.p1.x, s.p2.x, s.p3.x), maxY: Math.max(s.p0.y, s.p1.y, s.p2.y, s.p3.y),
    };
}
