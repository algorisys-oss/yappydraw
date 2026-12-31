/**
 * Where dimension annotations are, given the shapes they are attached to. Shared by the canvas,
 * the SVG export, the Dimension tool and the API, so all four agree. No store.
 */
import type { DrawingElement } from '../types';
import { elementAffine } from './exact-boolean/source';
import { elementMatrix } from './element-matrix';
import { nearestT, at, segBBox } from './exact-boolean/cubic';
import { snapContours } from './draw-snap';
import { outlineMetrics } from './outline-metrics';
import type { MeasurementUnit } from './units';
import {
    dimensionGeometry, dimensionLabel, pointsGeometry,
    type DimensionAnnotation, type DimensionEnd, type DimensionGeometry, type Pt,
} from './dimension-geometry';

/** `p` in `el`'s own frame: fractions of its size from its centre, before turning or flipping. */
export function toShapeFrame(el: DrawingElement, p: Pt): { u: number; v: number } {
    const m = elementMatrix(el as any);
    const dx = p.x - (el.x + el.width / 2), dy = p.y - (el.y + el.height / 2);
    const det = m.a * m.d - m.b * m.c;
    const lx = Math.abs(det) < 1e-12 ? dx : (m.d * dx - m.c * dy) / det;
    const ly = Math.abs(det) < 1e-12 ? dy : (m.a * dy - m.b * dx) / det;
    return { u: Math.abs(el.width) < 1e-6 ? 0 : lx / el.width, v: Math.abs(el.height) < 1e-6 ? 0 : ly / el.height };
}

/** Where an end is now. Free, or attached to a shape that is gone: where it was last. */
export function endPoint(end: DimensionEnd, el: DrawingElement | undefined): Pt {
    if (!end.el || !el) return { x: end.x, y: end.y };
    return elementAffine(el)({ x: (end.u ?? 0) * el.width, y: (end.v ?? 0) * el.height });
}

/** A free end, or one attached to the topmost shape in `elements` that has `p` on its outline or centre. */
export function attachEnd(p: Pt, elements: readonly DrawingElement[], tolerance = 0.05): DimensionEnd {
    for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (!touches(el, p, tolerance)) continue;
        return { x: p.x, y: p.y, el: el.id, ...toShapeFrame(el, p) };
    }
    return { x: p.x, y: p.y };
}

function touches(el: DrawingElement, p: Pt, tol: number): boolean {
    if (el.visible === false) return false;
    if (Math.hypot(p.x - (el.x + el.width / 2), p.y - (el.y + el.height / 2)) <= tol) return true;
    let contours;
    try { contours = snapContours(el); } catch { return false; }
    for (const c of contours) for (const s of c) {
        const b = segBBox(s);
        if (p.x < b.minX - tol || p.x > b.maxX + tol || p.y < b.minY - tol || p.y > b.maxY + tol) continue;
        let t0 = 0, d0 = Infinity;
        for (let k = 0; k <= 8; k++) { const q = at(s, k / 8), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < d0) { d0 = d; t0 = k / 8; } }
        const q = at(s, nearestT(s, p, t0));
        if (Math.min(d0, Math.hypot(q.x - p.x, q.y - p.y)) <= tol) return true;
    }
    return false;
}

/** The shapes a dimension needs. */
export const dimensionShapeIds = (d: DimensionAnnotation): string[] =>
    d.measure === 'points' ? [d.a?.el, d.b?.el].filter((v): v is string => !!v) : [d.targetId];

/**
 * A dimension's drawn geometry, or null when a shape it belongs to is not among those `find`
 * knows (deleted, or left out of an export).
 */
export function resolveDimension(d: DimensionAnnotation, find: (id: string) => DrawingElement | undefined): DimensionGeometry | null {
    if (d.measure === 'points') {
        if (!d.a || !d.b) return null;
        const ea = d.a.el ? find(d.a.el) : undefined, eb = d.b.el ? find(d.b.el) : undefined;
        if ((d.a.el && !ea) || (d.b.el && !eb)) return null;
        return pointsGeometry(endPoint(d.a, ea), endPoint(d.b, eb), d.direction ?? 'aligned', d.offset ?? 24);
    }
    const el = find(d.targetId);
    if (!el) return null;
    const label = d.measure === 'length' || d.measure === 'area';
    return dimensionGeometry(d, {
        x: el.x, y: el.y, width: el.width, height: el.height, angle: el.angle ?? 0,
        ...(label ? { outline: outlineMetrics(el), hasText: !!(el.containerText || (el as any).text) } : {}),
    });
}

/**
 * The dimensions left after `deleted` shapes go. One attached to a deleted shape at a single end
 * keeps that end where it is, as a free point; one with both ends on deleted shapes goes too.
 */
export function withoutShapes(list: readonly DimensionAnnotation[], deleted: ReadonlySet<string>,
    find: (id: string) => DrawingElement | undefined): DimensionAnnotation[] {
    return list.flatMap(d => {
        const ids = dimensionShapeIds(d);
        const gone = ids.filter(id => deleted.has(id));
        if (!gone.length) return [d];
        if (d.measure !== 'points' || gone.length === 2) return [];
        const free = (e: DimensionEnd): DimensionEnd => (e.el && deleted.has(e.el) ? { ...endPoint(e, find(e.el)) } : { ...e });
        return [{ ...d, a: free(d.a!), b: free(d.b!) }];
    });
}

interface Place { x: number; y: number; width: number; height: number }
/** One scale for everything, or the scale at a place (pages can have scales of their own). */
export type ScaleFor = number | ((at: Place) => number);

/** Where the thing a dimension measures is. Its line may have been put elsewhere, even on another page. */
export function dimensionPlace(d: DimensionAnnotation, g: DimensionGeometry, find: (id: string) => DrawingElement | undefined): Place {
    const el = d.measure === 'points' ? undefined : find(d.targetId);
    if (el) return el;
    const a = g.e1 ?? g.mid, b = g.e2 ?? g.mid;
    return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(b.x - a.x), height: Math.abs(b.y - a.y) };
}

/** The scale a dimension is read at. */
export const dimensionScale = (d: DimensionAnnotation, g: DimensionGeometry, find: (id: string) => DrawingElement | undefined, scale: ScaleFor): number =>
    typeof scale === 'number' ? scale : scale(dimensionPlace(d, g, find));

/** The box these dimensions are drawn in at page size, lines, arrowheads and labels included. Null for none. */
export function dimensionsBounds(
    list: readonly DimensionAnnotation[], elements: readonly DrawingElement[], unit: MeasurementUnit, scale: ScaleFor,
): { minX: number; minY: number; maxX: number; maxY: number } | null {
    if (!list.length) return null;
    const byId = new Map(elements.map(e => [e.id, e]));
    const b = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    const add = (p: Pt, rx: number, ry = rx) => {
        b.minX = Math.min(b.minX, p.x - rx); b.maxX = Math.max(b.maxX, p.x + rx);
        b.minY = Math.min(b.minY, p.y - ry); b.maxY = Math.max(b.maxY, p.y + ry);
    };
    for (const d of list) {
        const find = (id: string) => byId.get(id);
        const g = resolveDimension(d, find);
        if (!g) continue;
        for (const p of [g.d1, g.d2]) if (p) add(p, 6);
        if (g.center) add(g.center, g.radius ?? 0);
        add(g.mid, dimensionLabel(d, g, unit, dimensionScale(d, g, find, scale)).length * 11 * 0.3 + 4, 10);
    }
    return b.minX <= b.maxX ? b : null;
}
