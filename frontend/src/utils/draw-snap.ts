/**
 * Snapping while drawing and node editing: the Pen's anchors and the Node tool's dragged anchor
 * land on meaningful points of the other shapes.
 *
 * Built on the exact outlines the boolean engine uses (`geometryContours`): every shape kind, with
 * rotation, flip, slant and render scale applied, as lines and cubics. So a node of a rotated
 * rectangle is its real corner, a circle's quadrants are its own nodes, and where two curves cross
 * is found on the curves, not on straight chords between their anchors (which is what the
 * selection drag's `path-intersection.ts` does, and why it is not reused here).
 *
 * Snap kinds, in the order they win a tie:
 *   node · intersection · centre · midpoint · perpendicular · tangent, then path.
 * The nearest point within reach wins. Perpendicular and tangent are measured from the previous
 * point (the Pen's last anchor) and only exist when there is one. "path" — the nearest point on an
 * outline — only applies when no point is in reach, so a corner always beats the edge beside it.
 *
 * Pure: no store, no DOM. `draw-snap-store.ts` connects it to the editor.
 */

import type { DrawingElement } from '../types';
import { elementAffine, geometryContours, pathContoursWithClosure, type Affine } from './exact-boolean/source';
import { at, deriv, lineSeg, nearestT, segBBox, type Pt, type Seg } from './exact-boolean/cubic';
import { getCentredShapeGeometry } from './shape-geometry';
import { intersectSegs } from './exact-boolean/intersect';
import { nearestGuide } from './guide-snapping';

export type DrawSnapKind = 'node' | 'intersection' | 'centre' | 'midpoint' | 'perpendicular' | 'tangent' | 'guide' | 'path';

export interface DrawSnap {
    x: number;
    y: number;
    kind: DrawSnapKind;
    /** For perpendicular and tangent: the point it was measured from (the marker draws the line). */
    from?: Pt;
    /** The ruler guide(s) the point sits on: a vertical guide's x, a horizontal guide's y. */
    guideX?: number;
    guideY?: number;
}

/** A ruler guide, as far as snapping cares: `'v'` at world x = pos, `'h'` at world y = pos. */
export interface SnapGuide { axis: 'h' | 'v'; pos: number }

type Box = { minX: number; minY: number; maxX: number; maxY: number };

/**
 * What a pointer can snap to: every outline segment (with its box and owner) and every centre.
 * Nodes, midpoints and crossings are NOT precomputed: a point within reach of the pointer lies
 * on a segment whose box is within reach, so the query derives them from the few segments near
 * the pointer. Precomputing every crossing cost 120 ms at 500 dense shapes and 540 ms at 5,000,
 * once per edit; the query-time search costs well under a millisecond and is never incomplete.
 */
export interface DrawSnapScene {
    segs: Seg[];
    boxes: Box[];
    /** Index of the element each segment came from (crossings are between different owners). */
    owner: number[];
    centres: DrawSnap[];
}

const RANK: Record<DrawSnapKind, number> = {
    node: 0, intersection: 1, centre: 2, midpoint: 3, perpendicular: 4, tangent: 5, guide: 8, path: 9,
};

/**
 * Strokes that are drawn open. The boolean engine closes every contour (an area operation needs
 * them closed), which for snapping would add an edge nobody can see: a node-to-node line across
 * an open curve, with its own midpoint and crossings.
 */
const OPEN_STROKE = new Set(['line', 'arrow', 'fineliner', 'inkbrush', 'ink', 'freedraw', 'marker', 'highlighter',
    'polyline', 'bezier', 'elbow']);

function openPolyline(pts: Pt[], A: Affine): Seg[] {
    const q = pts.map(p => A(p));
    const segs: Seg[] = [];
    for (let i = 0; i + 1 < q.length; i++) if (!same(q[i], q[i + 1])) segs.push(lineSeg(q[i], q[i + 1], 0, 0));
    return segs;
}

function contoursOfGeometry(geo: any, A: Affine, open: boolean): Seg[][] {
    if (!geo) return [];
    // Path data says for itself which contours are closed (a Z): an open Pen path stays open.
    if (geo.type === 'path') return pathContoursWithClosure(geo.path, A).map(c => c.segs);
    if (geo.type === 'points' && open) { const c = openPolyline(geo.points, A); return c.length ? [c] : []; }
    if (geo.type === 'multi') return geo.shapes.flatMap((g: any) => contoursOfGeometry(g, A, open));
    return geometryContours(geo, A);
}

/**
 * The outline snapping uses: exact, transformed, and open where the stroke is open. A two-point
 * line or arrow has no geometry the boolean engine reads (it has no area), so it is built from
 * its endpoints here, through the same centred transform.
 */
export function snapContours(el: DrawingElement): Seg[][] {
    const open = OPEN_STROKE.has(el.type) || (el.type === 'path' && (el as any).pathClosed === false);
    const A = elementAffine(el);
    const out = contoursOfGeometry(getCentredShapeGeometry(el), A, open);
    if (out.some(c => c.length) || !(el.type === 'line' || el.type === 'arrow')) return out;
    const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
    const pts: Pt[] = (el as any).points?.length >= 2
        ? (el as any).points.map((p: Pt) => ({ x: el.x + p.x - cx, y: el.y + p.y - cy }))
        : [{ x: -el.width / 2, y: -el.height / 2 }, { x: el.width / 2, y: el.height / 2 }];
    const c = openPolyline(pts, A);
    return c.length ? [c] : [];
}

/** Shapes whose centre is a natural point to aim at. Open strokes and freeform paths have none. */
const NO_CENTRE = new Set(['line', 'arrow', 'path', 'fineliner', 'ink', 'freedraw', 'bezier',
    'polyline', 'elbow', 'marker', 'highlighter', 'text', 'richtext']);

const overlaps = (a: Box, b: Box) => a.minX <= b.maxX && b.minX <= a.maxX && a.minY <= b.maxY && b.minY <= a.maxY;
const same = (a: Pt, b: Pt) => Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.y - b.y) < 1e-9;

export interface SceneOptions {
    /** Elements to leave out: the path being drawn, or the paths being node-edited. */
    exclude?: readonly string[];
    /** Outline source; tests can pass their own. */
    contoursOf?: (el: DrawingElement) => Seg[][];
}

/** The outlines a pointer can snap to among `elements`, built once per document state. */
export function buildDrawSnapScene(elements: readonly DrawingElement[], opts: SceneOptions = {}): DrawSnapScene {
    const exclude = new Set(opts.exclude ?? []);
    const contoursOf = opts.contoursOf ?? snapContours;
    const segs: Seg[] = [], boxes: Box[] = [], owner: number[] = [], centres: DrawSnap[] = [];
    elements.forEach((el, k) => {
        if (exclude.has(el.id) || el.visible === false) return;
        let contours: Seg[][];
        try { contours = contoursOf(el); } catch { return; }
        const before = segs.length;
        for (const c of contours) for (const s of c) { segs.push(s); boxes.push(segBBox(s)); owner.push(k); }
        // Rotation, flip and slant all pivot on the box centre, so it stays the shape's centre.
        if (segs.length > before && !NO_CENTRE.has(el.type)) centres.push({ x: el.x + el.width / 2, y: el.y + el.height / 2, kind: 'centre' });
    });
    return { segs, boxes, owner, centres };
}

/** Parameters in (0, 1) where `f` changes sign, refined by bisection. */
function roots(f: (t: number) => number): number[] {
    const N = 24, out: number[] = [];
    let t0 = 0, f0 = f(0);
    for (let k = 1; k <= N; k++) {
        const t1 = k / N, f1 = f(t1);
        if (f0 === 0 && k > 1) out.push(t0);
        else if (f0 * f1 < 0) {
            let lo = t0, hi = t1, flo = f0;
            for (let i = 0; i < 50; i++) {
                const mid = (lo + hi) / 2, fm = f(mid);
                if (flo * fm <= 0) hi = mid; else { lo = mid; flo = fm; }
            }
            out.push((lo + hi) / 2);
        }
        t0 = t1; f0 = f1;
    }
    return out.filter(t => t > 1e-6 && t < 1 - 1e-6);
}

/**
 * The snap for pointer `p`, or null. `threshold` is in world units (callers divide a screen
 * distance by the zoom). `from` is the previous point, for perpendicular and tangent.
 */
export function findDrawSnap(scene: DrawSnapScene, p: Pt, threshold: number, from?: Pt | null,
    guides?: readonly SnapGuide[]): DrawSnap | null {
    let best: DrawSnap | null = null, bd = Infinity;
    const consider = (c: DrawSnap) => {
        const d = Math.hypot(c.x - p.x, c.y - p.y);
        if (d > threshold) return;
        if (!best || d < bd - 1e-6 || (Math.abs(d - bd) <= 1e-6 && RANK[c.kind] < RANK[best.kind])) { best = c; bd = d; }
    };
    for (const c of scene.centres) consider(c);

    // Outline segments within reach of the pointer: every node, midpoint and crossing in reach
    // lies on one of these.
    const near: Seg[] = [], nearIdx: number[] = [];
    for (let i = 0; i < scene.segs.length; i++) {
        const b = scene.boxes[i];
        if (p.x >= b.minX - threshold && p.x <= b.maxX + threshold && p.y >= b.minY - threshold && p.y <= b.maxY + threshold) {
            near.push(scene.segs[i]); nearIdx.push(i);
        }
    }
    for (const s of near) {
        consider({ x: s.p0.x, y: s.p0.y, kind: 'node' });
        consider({ x: s.p3.x, y: s.p3.y, kind: 'node' });
        if (!(s.line && same(s.p0, s.p3))) { const m = at(s, 0.5); consider({ x: m.x, y: m.y, kind: 'midpoint' }); }
    }
    for (let a = 0; a < near.length; a++) {
        for (let b = a + 1; b < near.length; b++) {
            if (scene.owner[nearIdx[a]] === scene.owner[nearIdx[b]]) continue;
            if (!overlaps(scene.boxes[nearIdx[a]], scene.boxes[nearIdx[b]])) continue;
            for (const h of intersectSegs(near[a], near[b])) consider({ x: h.p.x, y: h.p.y, kind: 'intersection' });
        }
    }

    if (from) {
        const f = { x: from.x, y: from.y };
        for (const s of near) {
            // Perpendicular foot: (C − P) · C′ = 0.
            for (const t of roots(u => { const c = at(s, u), d = deriv(s, u); return (c.x - f.x) * d.x + (c.y - f.y) * d.y; })) {
                const c = at(s, t);
                consider({ x: c.x, y: c.y, kind: 'perpendicular', from: f });
            }
            // Tangent point: (C − P) × C′ = 0. A straight segment has none worth naming.
            if (s.line) continue;
            for (const t of roots(u => { const c = at(s, u), d = deriv(s, u); return (c.x - f.x) * d.y - (c.y - f.y) * d.x; })) {
                const c = at(s, t);
                consider({ x: c.x, y: c.y, kind: 'tangent', from: f });
            }
        }
    }
    if (best) return best;

    // Ruler guides, after every point of an object and before "on the outline". Two guides in
    // reach: their crossing. One: where it crosses an outline near the pointer, else the point
    // moved straight onto the guide (the other axis stays where the pointer is).
    if (guides?.length) {
        const gx = nearestGuide(p.x, 'v', guides, threshold);
        const gy = nearestGuide(p.y, 'h', guides, threshold);
        if (gx !== null && gy !== null) return { x: gx, y: gy, kind: 'guide', guideX: gx, guideY: gy };
        if (gx !== null || gy !== null) {
            const span = 2 * threshold;
            const line = gx !== null
                ? lineSeg({ x: gx, y: p.y - span }, { x: gx, y: p.y + span }, 0, 0)
                : lineSeg({ x: p.x - span, y: gy! }, { x: p.x + span, y: gy! }, 0, 0);
            const on = gx !== null ? { guideX: gx } : { guideY: gy! };
            for (const s of near) for (const h of intersectSegs(s, line)) consider({ x: h.p.x, y: h.p.y, kind: 'intersection', ...on });
            if (best) return best;
            return gx !== null ? { x: gx, y: p.y, kind: 'guide', guideX: gx } : { x: p.x, y: gy!, kind: 'guide', guideY: gy! };
        }
    }

    // Onto the outline itself.
    for (const s of near) {
        let t0 = 0, d0 = Infinity;
        for (let k = 0; k <= 8; k++) {
            const c = at(s, k / 8), d = Math.hypot(c.x - p.x, c.y - p.y);
            if (d < d0) { d0 = d; t0 = k / 8; }
        }
        const c = at(s, nearestT(s, p, t0));
        consider({ x: c.x, y: c.y, kind: 'path' });
    }
    return best;
}
