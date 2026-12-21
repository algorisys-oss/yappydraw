/**
 * An element's outline as exact source segments (cubics and lines) in drawn coordinates —
 * the geometry the exact-curve boolean rebuild snaps results back to.
 *
 * Every shape kind the polygon flattener understood is covered here (rect, rounded rect,
 * ellipse, point lists, SVG path data, multi-part shapes), and the element's whole transform is
 * applied through `elementMatrix` — rotation, flip, slant and render scale. The old flattener
 * applied the rotation only, so a flipped or slanted shape went through Pathfinder, the Knife or
 * the Shape Builder as if it were upright.
 */

import type { DrawingElement } from '../../types';
import { getCentredShapeGeometry } from '../shape-geometry';
import { PathUtils, type PathCommand } from '../math/path-utils';
import { roundedRectPath } from '../corner-radius';
import { elementMatrix, type Mat } from '../element-matrix';
import { lineSeg, type Pt, type Seg } from './cubic';

/** An affine map from geometry-local to drawn coordinates. */
export type Affine = (p: Pt) => Pt;

export const affineFor = (cx: number, cy: number, m: Mat): Affine =>
    (p: Pt) => ({ x: cx + m.a * p.x + m.c * p.y, y: cy + m.b * p.x + m.d * p.y });

export const rotationAffine = (cx: number, cy: number, angle: number): Affine => {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    return affineFor(cx, cy, { a: cos, b: sin, c: -sin, d: cos });
};

/** The affine that draws `el`'s centred geometry where the renderer puts it. */
export function elementAffine(el: DrawingElement): Affine {
    return affineFor(el.x + el.width / 2, el.y + el.height / 2, elementMatrix(el as any));
}

/** Magic constant for a quarter ellipse as one cubic (radial error ≈ 0.027%). */
const KAPPA = 0.5522847498307936;

function normalizeRectRadii(
    r: number | [number, number, number, number] | undefined, w: number, h: number,
): [number, number, number, number] | null {
    if (r === undefined) return null;
    const cap = Math.min(Math.abs(w), Math.abs(h)) / 2;
    const clamp = (v: number) => Math.max(0, Math.min(cap, v || 0));
    const out: [number, number, number, number] = typeof r === 'number'
        ? [clamp(r), clamp(r), clamp(r), clamp(r)]
        : [clamp(r[0]), clamp(r[1]), clamp(r[2]), clamp(r[3])];
    return out.some(v => v > 0) ? out : null;
}

/**
 * Closed contours of `geo` (centre-local shape geometry), each a list of segments, mapped
 * through `A`. Segment `op` is set by the caller (`withOp`); `contour` numbers start at `c0`.
 */
export function geometryContours(geo: any, A: Affine): Seg[][] {
    if (!geo) return [];
    if (geo.type === 'rect') {
        const { x, y, w, h } = geo;
        const radii = normalizeRectRadii(geo.r, w, h);
        if (radii) return geometryContours({ type: 'path', path: roundedRectPath(x, y, w, h, radii) }, A);
        return [polygonContour([{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }], A)];
    }
    if (geo.type === 'ellipse') {
        const { cx, cy, rx, ry } = geo;
        const kx = rx * KAPPA, ky = ry * KAPPA;
        // Four quarter arcs, clockwise on screen from the right-hand point (as ctx.ellipse runs).
        const P = [{ x: cx + rx, y: cy }, { x: cx, y: cy + ry }, { x: cx - rx, y: cy }, { x: cx, y: cy - ry }];
        const C: [Pt, Pt][] = [
            [{ x: cx + rx, y: cy + ky }, { x: cx + kx, y: cy + ry }],
            [{ x: cx - kx, y: cy + ry }, { x: cx - rx, y: cy + ky }],
            [{ x: cx - rx, y: cy - ky }, { x: cx - kx, y: cy - ry }],
            [{ x: cx + kx, y: cy - ry }, { x: cx + rx, y: cy - ky }],
        ];
        return [P.map((p, i) => ({
            p0: A(p), p1: A(C[i][0]), p2: A(C[i][1]), p3: A(P[(i + 1) % 4]), line: false, op: 0, contour: 0,
        }))];
    }
    if (geo.type === 'points') {
        const c = polygonContour(geo.points, A);
        return c.length >= 2 ? [c] : [];
    }
    if (geo.type === 'path') {
        const cmds = PathUtils.parsePath(geo.path);
        if (!cmds.length) return [];
        const byContour = new Map<number, PathCommand[]>();
        for (const c of cmds) {
            const list = byContour.get(c.subpath);
            if (list) list.push(c); else byContour.set(c.subpath, [c]);
        }
        const out: Seg[][] = [];
        for (const list of byContour.values()) {
            const segs = commandContour(list, A);
            if (segs.length >= 2 || (segs.length === 1 && !segs[0].line)) out.push(segs);
        }
        return out;
    }
    if (geo.type === 'multi') return geo.shapes.flatMap((s: any) => geometryContours(s, A));
    return [];
}

const same = (a: Pt, b: Pt) => Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.y - b.y) < 1e-9;

/** A closed polygon through `pts` (a duplicated closing point is ignored). */
function polygonContour(pts: Pt[], A: Affine): Seg[] {
    const q = pts.map(p => A({ x: p.x, y: p.y }));
    while (q.length > 1 && same(q[0], q[q.length - 1])) q.pop();
    const segs: Seg[] = [];
    for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        if (!same(a, b)) segs.push(lineSeg(a, b, 0, 0));
    }
    return segs;
}

/** One contour's parsed commands as segments, closed back to its start. */
function commandContour(cmds: PathCommand[], A: Affine, close = true): Seg[] {
    const segs: Seg[] = [];
    const first = A(cmds[0].start);
    for (const c of cmds) {
        const s = A(c.start);
        if (c.type === 'L') {
            const e = A(c.points[0]);
            if (!same(s, e)) segs.push(lineSeg(s, e, 0, 0));
        } else if (c.type === 'C') {
            const e = A(c.points[2]);
            segs.push({ p0: s, p1: A(c.points[0]), p2: A(c.points[1]), p3: e, line: false, op: 0, contour: 0 });
        } else if (c.type === 'Q') {
            const [q, end] = c.points;
            const c1 = { x: c.start.x + (2 / 3) * (q.x - c.start.x), y: c.start.y + (2 / 3) * (q.y - c.start.y) };
            const c2 = { x: end.x + (2 / 3) * (q.x - end.x), y: end.y + (2 / 3) * (q.y - end.y) };
            segs.push({ p0: s, p1: A(c1), p2: A(c2), p3: A(end), line: false, op: 0, contour: 0 });
        }
    }
    // Close the contour (an area operation treats every contour as closed).
    if (segs.length && close) {
        const last = segs[segs.length - 1].p3;
        if (!same(last, first)) segs.push(lineSeg(last, first, 0, 0));
        else segs[segs.length - 1] = { ...segs[segs.length - 1], p3: first };
    }
    // Drop zero-length curves (a `C` whose points all coincide).
    return segs.filter(s => !(same(s.p0, s.p3) && same(s.p0, s.p1) && same(s.p0, s.p2)));
}

/**
 * Path data as contours that say whether they are closed (a `Z`), for stroke outlining —
 * where an open contour must not grow a closing segment. Mapped through `A`.
 */
export function pathContoursWithClosure(path: string, A: Affine): { segs: Seg[]; closed: boolean }[] {
    const cmds = PathUtils.parsePath(path);
    const byContour = new Map<number, PathCommand[]>();
    for (const c of cmds) {
        const list = byContour.get(c.subpath);
        if (list) list.push(c); else byContour.set(c.subpath, [c]);
    }
    const out: { segs: Seg[]; closed: boolean }[] = [];
    for (const list of byContour.values()) {
        const closed = list.some(c => c.type === 'Z');
        const segs = closed ? commandContour(list, A) : commandContour(list, A, false);
        if (segs.length) out.push({ segs, closed });
    }
    return out;
}

/** `el`'s outline as source contours, as drawn. */
export function elementContours(el: DrawingElement): Seg[][] {
    return geometryContours(getCentredShapeGeometry(el), elementAffine(el));
}
