/**
 * Area and outline length measured on a shape's real outline: the curves the snapping and
 * Pathfinder code use, with rotation, flip, slant and render scale applied. The Measure tool
 * used the box around a shape, so a star read as big as its square.
 *
 * Exact for straight edges; curves are integrated (area is exact for a cubic too, length is
 * good to about one part in a million).
 */
import type { DrawingElement } from '../types';
import { at, deriv, type Pt, type Seg } from './exact-boolean/cubic';
import { getCentredShapeGeometry } from './shape-geometry';
import { snapContours } from './draw-snap';
import { elementMatrix } from './element-matrix';
import { shapeMetrics, type ShapeMetrics } from './measure-readout';

export interface OutlineMetrics { area: number; length: number; closed: boolean }

/** 5-point Gauss–Legendre on [0, 1]. */
const GX = [0.04691007703066802, 0.23076534494715845, 0.5, 0.7692346550528415, 0.953089922969332];
const GW = [0.11846344252809454, 0.23931433524968324, 0.28444444444444444, 0.23931433524968324, 0.11846344252809454];

function segLength(s: Seg): number {
    if (s.line) return Math.hypot(s.p3.x - s.p0.x, s.p3.y - s.p0.y);
    const N = 16;
    let sum = 0;
    for (let k = 0; k < N; k++) for (let i = 0; i < 5; i++) {
        const d = deriv(s, (k + GX[i]) / N);
        sum += GW[i] * Math.hypot(d.x, d.y) / N;
    }
    return sum;
}

/** ½∮(x dy − y dx). The integrand of a cubic is a degree-5 polynomial, so 5 points are exact. */
function segArea(s: Seg): number {
    if (s.line) return (s.p0.x * s.p3.y - s.p3.x * s.p0.y) / 2;
    let sum = 0;
    for (let i = 0; i < 5; i++) {
        const p = at(s, GX[i]), d = deriv(s, GX[i]);
        sum += GW[i] * (p.x * d.y - p.y * d.x);
    }
    return sum / 2;
}

const closes = (c: Seg[]) => {
    const a = c[0].p0, b = c[c.length - 1].p3;
    return Math.hypot(a.x - b.x, a.y - b.y) < 1e-6;
};

const polygon = (c: Seg[]): Pt[] => c.flatMap(s => s.line ? [s.p0] : [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875].map(t => at(s, t)));

function inside(p: Pt, poly: Pt[]): boolean {
    let hit = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const a = poly[i], b = poly[j];
        if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) hit = !hit;
    }
    return hit;
}

/**
 * Contours → area and length. A contour inside an odd number of others is a hole (`holes`);
 * otherwise nested contours are decoration drawn on the shape and only the outermost count.
 */
export function contourMetrics(contours: Seg[][], holes = true): OutlineMetrics {
    const cs = contours.filter(c => c.length);
    const closed = cs.filter(closes);
    const polys = closed.length > 1 ? closed.map(polygon) : [];
    let area = 0, length = 0;
    closed.forEach((c, i) => {
        const depth = polys.length ? polys.reduce((n, q, j) => n + (j !== i && inside(polys[i][0], q) ? 1 : 0), 0) : 0;
        if (depth && !holes) return;
        area += (depth % 2 ? -1 : 1) * Math.abs(c.reduce((s, g) => s + segArea(g), 0));
        length += c.reduce((s, g) => s + segLength(g), 0);
    });
    for (const c of cs) if (!closes(c)) length += c.reduce((s, g) => s + segLength(g), 0);
    return { area: Math.max(0, area), length, closed: closed.length > 0 };
}

const cache = new Map<string, { sig: string; m: OutlineMetrics }>();
const CACHE_MAX = 200;

/** What the outline depends on, apart from where the shape stands. */
const signature = (el: any): string => {
    const { x, y, id, name, layerId, seed, opacity, strokeColor, backgroundColor, containerText, text, dataURL, dataUrl, ...rest } = el;
    return JSON.stringify(rest);
};

/** A whole ellipse has formulas; the four cubics that stand in for it are 0.03% off. */
function ellipseMetrics(el: DrawingElement): OutlineMetrics | null {
    const geo: any = getCentredShapeGeometry(el);
    if (geo?.type !== 'ellipse') return null;
    const { a, b, c, d } = elementMatrix(el as any);
    const rigid = Math.abs(a * c + b * d) < 1e-9 && Math.abs(Math.hypot(a, b) - 1) < 1e-9 && Math.abs(Math.hypot(c, d) - 1) < 1e-9;
    if (!rigid) return null;
    const m = shapeMetrics({ type: 'circle', width: geo.rx * 2, height: geo.ry * 2 });
    return { area: m.area, length: m.perimeter, closed: true };
}

/** Real area and outline length of `el`, in world px. Falls back to its box when it has no outline. */
export function outlineMetrics(el: DrawingElement): OutlineMetrics {
    const sig = signature(el);
    const hit = cache.get(el.id);
    if (hit?.sig === sig) return hit.m;
    let m: OutlineMetrics | null = ellipseMetrics(el);
    if (!m) try {
        const contours = snapContours(el);
        if (contours.some(c => c.length)) m = contourMetrics(contours, getCentredShapeGeometry(el)?.type !== 'multi');
    } catch { /* no usable outline: the box, below */ }
    if (!m) {
        const w = Math.abs(el.width), h = Math.abs(el.height);
        m = { area: w * h, length: 2 * (w + h), closed: true };
    }
    if (cache.size >= CACHE_MAX) cache.clear();
    cache.set(el.id, { sig, m });
    return m;
}

/** The Measure tool's readout: the shape's own size, with area and perimeter from its real outline. */
export function measureElement(el: DrawingElement): ShapeMetrics {
    const m = outlineMetrics(el);
    return { width: Math.abs(el.width), height: Math.abs(el.height), area: m.closed ? m.area : 0, perimeter: m.length };
}
