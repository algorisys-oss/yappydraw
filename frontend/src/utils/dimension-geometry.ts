/**
 * Persistent dimension annotations (precision-measurement plan, Phase 5 + polish).
 *
 * A `DimensionAnnotation` attaches to an element and measures a span of it, drawing a
 * CAD-style dimension that AUTO-UPDATES as the target moves / resizes / rotates /
 * animates. This module is the pure, testable geometry core shared by the renderer
 * and the tests — no canvas, no store.
 *
 * Measures:
 *  - `width` / `height` — linear, now **rotation-aware** (measured along the rotated
 *    element's edge, dimension line offset along that edge's outward normal),
 *  - `radius` / `diameter` — radial, for circle/ellipse-like elements,
 *  - `angle` — angular, the element's rotation drawn as an arc from the +x axis,
 *  - `points` — linear, between two points (`a`, `b`) that are free or attached to shapes,
 *  - `length` / `area` — a label only: the outline's length, or the area inside it.
 */

import { formatArea, formatLength, type MeasurementUnit } from './units';

export type DimensionMeasure = 'width' | 'height' | 'radius' | 'diameter' | 'angle' | 'points' | 'length' | 'area';

/** How a two-point dimension measures: straight between the points, or one direction only. */
export type DimensionDirection = 'aligned' | 'horizontal' | 'vertical';

/**
 * One end of a two-point dimension. With `el` it is attached: `u`, `v` place it in that
 * shape's own frame, as fractions of its size from the centre, so it follows every move,
 * resize, turn and flip. `x`, `y` is where it was last, used when it is free.
 */
export interface DimensionEnd { x: number; y: number; el?: string; u?: number; v?: number }

export interface DimensionAnnotation {
    id: string;
    targetId: string;          // '' for a two-point dimension, whose ends name their shapes
    measure: DimensionMeasure;
    offset: number;            // gap (world px) from the element edge to the dimension line
    color?: string;
    label?: string;            // optional label override (else the measured value)
    a?: DimensionEnd;          // `points` only
    b?: DimensionEnd;
    direction?: DimensionDirection; // `points` only; default 'aligned'
}

/** Minimal element shape the geometry needs. `angle` (radians) makes it rotation-aware. */
export interface DimBox {
    x: number; y: number; width: number; height: number; angle?: number;
    /** For `length` and `area` labels: the outline's own measurements. */
    outline?: { area: number; length: number };
    /** The shape has text in its middle, which an area label must not cover. */
    hasText?: boolean;
}

export interface Pt { x: number; y: number }

export interface DimensionGeometry {
    kind: 'linear' | 'radial' | 'angular' | 'label';
    /** Measured value: world px for linear/radial/length, px² for area, degrees for angular. */
    value: number;
    mid: Pt;                    // label anchor
    // linear / radial:
    e1?: Pt; e2?: Pt;           // measured endpoints (edge or centre→rim)
    d1?: Pt; d2?: Pt;           // dimension-line endpoints
    extension?: boolean;        // draw extension lines (linear only)
    arrowsBothEnds?: boolean;   // 2 arrowheads (linear/diameter) vs 1 (radius)
    orientation?: 'horizontal' | 'vertical';
    // angular:
    center?: Pt; radius?: number; startAngle?: number; endAngle?: number;
}

const rot = (px: number, py: number, cx: number, cy: number, a: number): Pt => {
    if (!a) return { x: px, y: py };
    const c = Math.cos(a), s = Math.sin(a), dx = px - cx, dy = py - cy;
    return { x: cx + dx * c - dy * s, y: cy + dx * s + dy * c };
};

export function dimensionGeometry(dim: DimensionAnnotation, box: DimBox): DimensionGeometry {
    const off = dim.offset ?? 24;
    const a = box.angle ?? 0;
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2;

    // ── Labels: outline length above the shape, area in its middle ──
    if (dim.measure === 'length' || dim.measure === 'area') {
        const m = box.outline ?? { area: 0, length: 0 };
        if (dim.measure === 'length') {
            // Above the drawn top, whichever way the shape is turned.
            const top = Math.abs(box.width / 2 * Math.sin(a)) + Math.abs(box.height / 2 * Math.cos(a));
            return { kind: 'label', value: m.length, mid: { x: cx, y: cy - top - off } };
        }
        return { kind: 'label', value: m.area, mid: box.hasText ? rot(cx, box.y + box.height * 0.85, cx, cy, a) : { x: cx, y: cy } };
    }

    // ── Radial ──
    if (dim.measure === 'radius' || dim.measure === 'diameter') {
        const rx = box.width / 2;
        const center: Pt = { x: cx, y: cy };
        const right = rot(cx + rx, cy, cx, cy, a);
        if (dim.measure === 'radius') {
            return { kind: 'radial', value: rx, e1: center, e2: right, d1: center, d2: right,
                arrowsBothEnds: false, mid: { x: (center.x + right.x) / 2, y: (center.y + right.y) / 2 } };
        }
        const left = rot(cx - rx, cy, cx, cy, a);
        return { kind: 'radial', value: box.width, e1: left, e2: right, d1: left, d2: right,
            arrowsBothEnds: true, mid: { x: cx, y: cy } };
    }

    // ── Angular (element rotation as an arc from +x) ──
    if (dim.measure === 'angle') {
        const deg = ((a * 180 / Math.PI) % 360 + 360) % 360;
        const radius = Math.max(12, Math.min(box.width, box.height) / 3 + off);
        return { kind: 'angular', value: deg, center: { x: cx, y: cy }, radius,
            startAngle: 0, endAngle: a, mid: rot(cx + radius, cy, cx, cy, a / 2) };
    }

    // ── Linear width/height (rotation-aware) ──
    // Corners of the (possibly rotated) box.
    const isWidth = dim.measure === 'width';
    // width → bottom edge (BL→BR); height → right edge (TR→BR).
    const p1 = isWidth ? { x: box.x, y: box.y + box.height } : { x: box.x + box.width, y: box.y };
    const p2 = { x: box.x + box.width, y: box.y + box.height };
    const e1 = rot(p1.x, p1.y, cx, cy, a);
    const e2 = rot(p2.x, p2.y, cx, cy, a);
    // Outward normal of the edge (pointing away from the centre).
    const ex = e2.x - e1.x, ey = e2.y - e1.y, len = Math.hypot(ex, ey) || 1;
    let nx = -ey / len, ny = ex / len;
    const emx = (e1.x + e2.x) / 2, emy = (e1.y + e2.y) / 2;
    if ((emx - cx) * nx + (emy - cy) * ny < 0) { nx = -nx; ny = -ny; }
    const d1: Pt = { x: e1.x + nx * off, y: e1.y + ny * off };
    const d2: Pt = { x: e2.x + nx * off, y: e2.y + ny * off };
    return {
        kind: 'linear',
        value: isWidth ? box.width : box.height,
        e1, e2, d1, d2, extension: true, arrowsBothEnds: true,
        orientation: isWidth ? 'horizontal' : 'vertical',
        mid: { x: (d1.x + d2.x) / 2, y: (d1.y + d2.y) / 2 },
    };
}

/** The text drawn on a dimension: the override, or the value in the active unit. */
export function dimensionLabel(dim: DimensionAnnotation, geo: DimensionGeometry, unit: MeasurementUnit = 'px', scale = 1): string {
    if (dim.label) return dim.label;
    if (geo.kind === 'angular') return `${Math.round(geo.value)}°`;
    if (dim.measure === 'area') return formatArea(geo.value, unit, scale);
    return formatLength(geo.value, unit, scale);
}

/**
 * The geometry of a dimension between two points. `offset` moves the line: along its normal
 * when aligned, down (horizontal) or right (vertical) from halfway between the points.
 */
export function pointsGeometry(e1: Pt, e2: Pt, direction: DimensionDirection, offset: number): DimensionGeometry {
    let d1: Pt, d2: Pt, value: number;
    if (direction === 'horizontal') {
        const y = (e1.y + e2.y) / 2 + offset;
        d1 = { x: e1.x, y }; d2 = { x: e2.x, y };
        value = Math.abs(e2.x - e1.x);
    } else if (direction === 'vertical') {
        const x = (e1.x + e2.x) / 2 + offset;
        d1 = { x, y: e1.y }; d2 = { x, y: e2.y };
        value = Math.abs(e2.y - e1.y);
    } else {
        value = Math.hypot(e2.x - e1.x, e2.y - e1.y);
        const n = value ? { x: -(e2.y - e1.y) / value, y: (e2.x - e1.x) / value } : { x: 0, y: 1 };
        d1 = { x: e1.x + n.x * offset, y: e1.y + n.y * offset };
        d2 = { x: e2.x + n.x * offset, y: e2.y + n.y * offset };
    }
    return {
        kind: 'linear', value, e1, e2, d1, d2, extension: true, arrowsBothEnds: true,
        orientation: direction === 'vertical' ? 'vertical' : 'horizontal',
        mid: { x: (d1.x + d2.x) / 2, y: (d1.y + d2.y) / 2 },
    };
}

/** The offset that puts a two-point dimension's line under point `p` (the inverse of the above). */
export function offsetThrough(e1: Pt, e2: Pt, direction: DimensionDirection, p: Pt): number {
    if (direction === 'horizontal') return p.y - (e1.y + e2.y) / 2;
    if (direction === 'vertical') return p.x - (e1.x + e2.x) / 2;
    const len = Math.hypot(e2.x - e1.x, e2.y - e1.y);
    if (!len) return p.y - e1.y;
    return ((p.x - e1.x) * -(e2.y - e1.y) + (p.y - e1.y) * (e2.x - e1.x)) / len;
}

/**
 * What Automatic measures, from where the line is being put: beside the points measures the
 * height between them, above or below them the width, and anywhere between them the distance.
 */
export function autoDirection(e1: Pt, e2: Pt, p: Pt): DimensionDirection {
    if (Math.abs(e1.x - e2.x) < 0.5 || Math.abs(e1.y - e2.y) < 0.5) return 'aligned';
    const outX = Math.max(Math.min(e1.x, e2.x) - p.x, p.x - Math.max(e1.x, e2.x));
    const outY = Math.max(Math.min(e1.y, e2.y) - p.y, p.y - Math.max(e1.y, e2.y));
    if (outX <= 0 && outY <= 0) return 'aligned';
    return outY >= outX ? 'horizontal' : 'vertical';
}
