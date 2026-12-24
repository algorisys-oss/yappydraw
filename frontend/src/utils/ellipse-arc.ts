/**
 * An ellipse drawn as a pie, an open arc or a ring (TraceDraw's Ellipse tool: ellipse / pie /
 * arc, plus a ring, an annulus or a sector of one). Live: the element stays a `circle` with
 * `ellipseKind`, `arcStart`, `arcEnd` (degrees, counter-clockwise from +x as on a chart,
 * y up) and `ringInner` (inner radius, percent of the outer one), so the angles can be
 * changed at any time on the canvas or in the Properties panel.
 *
 * Pure: path data in a frame centred on the ellipse (origin = centre, y down, unrotated).
 */

export type EllipseKind = 'ellipse' | 'pie' | 'arc' | 'ring';

export interface ArcParams { kind: EllipseKind; start: number; end: number; inner: number }

/** First Pie or Arc: 0° to 270°, as TraceDraw's bar starts. */
export const DEFAULT_ARC_START = 0;
export const DEFAULT_ARC_END = 270;
export const DEFAULT_RING_INNER = 50;

interface ArcFields { ellipseKind?: EllipseKind; arcStart?: number; arcEnd?: number; ringInner?: number }

export function arcParams(el: ArcFields): ArcParams {
    const kind = el.ellipseKind === 'pie' || el.ellipseKind === 'arc' || el.ellipseKind === 'ring' ? el.ellipseKind : 'ellipse';
    const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
    const inner = Math.min(95, Math.max(1, num(el.ringInner, DEFAULT_RING_INNER)));
    return { kind, start: num(el.arcStart, DEFAULT_ARC_START), end: num(el.arcEnd, DEFAULT_ARC_END), inner };
}

/** Whether the element draws as anything other than a whole ellipse. */
export const isArcKind = (el: ArcFields): boolean => arcParams(el).kind !== 'ellipse';

export const norm360 = (deg: number): number => ((deg % 360) + 360) % 360;

/** Degrees from start to end going counter-clockwise, in (0, 360]; equal angles = a whole turn. */
export function sweepOf(start: number, end: number): number {
    const s = norm360(end - start);
    return s < 1e-9 ? 360 : s;
}

/** The point at `deg` on the ellipse (rx, ry), centred frame, y down. */
export const pointAt = (rx: number, ry: number, deg: number): { x: number; y: number } => {
    const a = (deg * Math.PI) / 180;
    return { x: rx * Math.cos(a), y: -ry * Math.sin(a) };
};

const r3 = (n: number) => Math.round(n * 1000) / 1000;

function fullEllipse(rx: number, ry: number, ox: number, oy: number, reverse = false): string {
    // Two half arcs (one A command cannot draw a whole turn).
    const s = reverse ? 1 : 0;
    return `M ${r3(ox + rx)} ${r3(oy)} A ${r3(rx)} ${r3(ry)} 0 1 ${s} ${r3(ox - rx)} ${r3(oy)} A ${r3(rx)} ${r3(ry)} 0 1 ${s} ${r3(ox + rx)} ${r3(oy)} Z`;
}

export interface ArcPath { d: string; closed: boolean; evenOdd: boolean }

/**
 * SVG path data for the shape, centred on (ox, oy). `closed` false = an open arc (stroke
 * only); `evenOdd` = a whole ring (two ellipses, the hole cut by the fill rule).
 * SVG's sweep flag 0 goes counter-clockwise on screen (y down), which is our positive angle.
 */
export function ellipseArcPath(rx: number, ry: number, p: ArcParams, ox = 0, oy = 0): ArcPath {
    rx = Math.abs(rx); ry = Math.abs(ry);
    const sweep = sweepOf(p.start, p.end);
    const whole = sweep >= 360;
    const at = (r: number, s: number, deg: number) => { const q = pointAt(r, s, deg); return `${r3(ox + q.x)} ${r3(oy + q.y)}`; };
    const large = sweep > 180 ? 1 : 0;
    if (p.kind === 'ellipse' || (whole && p.kind === 'pie')) return { d: fullEllipse(rx, ry, ox, oy), closed: true, evenOdd: false };
    if (p.kind === 'arc') {
        if (whole) return { d: fullEllipse(rx, ry, ox, oy).replace(/ Z$/, ''), closed: false, evenOdd: false };
        return { d: `M ${at(rx, ry, p.start)} A ${r3(rx)} ${r3(ry)} 0 ${large} 0 ${at(rx, ry, p.end)}`, closed: false, evenOdd: false };
    }
    if (p.kind === 'pie') {
        return { d: `M ${r3(ox)} ${r3(oy)} L ${at(rx, ry, p.start)} A ${r3(rx)} ${r3(ry)} 0 ${large} 0 ${at(rx, ry, p.end)} Z`, closed: true, evenOdd: false };
    }
    // Ring.
    const k = p.inner / 100, irx = rx * k, iry = ry * k;
    if (whole) return { d: `${fullEllipse(rx, ry, ox, oy)} ${fullEllipse(irx, iry, ox, oy, true)}`, closed: true, evenOdd: true };
    return {
        d: `M ${at(rx, ry, p.start)} A ${r3(rx)} ${r3(ry)} 0 ${large} 0 ${at(rx, ry, p.end)}`
            + ` L ${at(irx, iry, p.end)} A ${r3(irx)} ${r3(iry)} 0 ${large} 1 ${at(irx, iry, p.start)} Z`,
        closed: true, evenOdd: false,
    };
}

/** The angle (degrees, [0, 360)) of a point in the centred frame, measured on the unit circle the ellipse maps to. */
export function angleOfPoint(rx: number, ry: number, x: number, y: number): number {
    const u = rx ? x / Math.abs(rx) : 0, v = ry ? -y / Math.abs(ry) : 0;
    return norm360((Math.atan2(v, u) * 180) / Math.PI);
}

/** Whether `deg` lies on the sweep from start counter-clockwise to end. */
export function inSweep(deg: number, start: number, end: number): boolean {
    const sweep = sweepOf(start, end);
    return sweep >= 360 || norm360(deg - start) <= sweep + 1e-9;
}

/**
 * Hit test in the centred frame: inside a pie or ring (or within `threshold` of its edge),
 * on the line of an arc. Distances are measured along the radius, scaled to the shorter axis.
 */
export function hitEllipseArc(rx: number, ry: number, p: ArcParams, x: number, y: number, threshold: number): boolean {
    rx = Math.abs(rx); ry = Math.abs(ry);
    if (rx < 1e-9 || ry < 1e-9) return false;
    const r = Math.hypot(x / rx, y / ry);
    const tol = threshold / Math.min(rx, ry);
    const deg = angleOfPoint(rx, ry, x, y);
    if (p.kind === 'ellipse') return r <= 1 + tol;
    // Near the centre of a pie every angle counts (the apex).
    const angular = inSweep(deg, p.start, p.end) || (p.kind === 'pie' && r <= tol)
        || nearRadialEdge(rx, ry, p, x, y, threshold);
    if (!angular) return false;
    if (p.kind === 'arc') return Math.abs(r - 1) <= tol;
    if (p.kind === 'pie') return r <= 1 + tol;
    const k = p.inner / 100;
    return r <= 1 + tol && r >= k - tol;
}

/** Within `threshold` of the straight edge (centre → start or end point), for clicks just outside the sweep. */
function nearRadialEdge(rx: number, ry: number, p: ArcParams, x: number, y: number, threshold: number): boolean {
    if (p.kind === 'arc') return false;
    for (const deg of [p.start, p.end]) {
        const e = pointAt(rx, ry, deg);
        const k = p.kind === 'ring' ? p.inner / 100 : 0;
        const a = { x: e.x * k, y: e.y * k };
        const dx = e.x - a.x, dy = e.y - a.y, len2 = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / len2));
        if (Math.hypot(x - (a.x + t * dx), y - (a.y + t * dy)) <= threshold) return true;
    }
    return false;
}

/** `hitEllipseArc` for an element, with `p` in un-rotated world space (as the hit tests pass it). */
export function hitEllipseArcElement(el: ArcFields & { x: number; y: number; width: number; height: number }, p: { x: number; y: number }, threshold: number): boolean {
    const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
    return hitEllipseArc(el.width / 2, el.height / 2, arcParams(el), p.x - cx, p.y - cy, threshold);
}
