/**
 * Selection geometry for the Pro Vector controls bar — pure, so it is tested without a DOM.
 *
 * Boxes are GEOMETRIC bounds as seen on screen: the element turned by its `angle` (about the
 * frame's centre, like the renderer), then boxed. Stroke and effects do not count —
 * Illustrator's default ("geometric bounds"), and it keeps X/Y/W/H steady when a stroke changes.
 * Lines, arrows, curves, pencil strokes and paths are boxed by their drawn outline (outline.ts),
 * an ellipse exactly, and every other shape by its turned frame. A line drawn right-to-left —
 * negative width — still has a left edge and a positive size.
 */
import { runsBox, turnedStrokeBox, outlineRuns, frameRun, type Mat, type StrokeCap, type StrokeJoin } from "./outline";

export interface Box { x: number; y: number; width: number; height: number }

/** An element as far as these helpers care; point-based fields are read by outline.ts. */
interface Framed { id: string; type?: string; x: number; y: number; width: number; height: number; angle?: number; [k: string]: unknown }

const TAU = Math.PI * 2;
const wrap = (a: number) => ((a % TAU) + TAU) % TAU;
const EPS = 1e-9;

/** How many quarter turns `angle` is (0–3), or null when it is not a whole number of them. */
export function quarterTurns(angle: number | undefined): 0 | 1 | 2 | 3 | null {
    const a = wrap(angle || 0);
    const q = Math.round(a / (Math.PI / 2));
    return Math.abs(a - q * Math.PI / 2) < 1e-6 ? ((q % 4) as 0 | 1 | 2 | 3) : null;
}

/**
 * True when some element can only resize in proportion: it is turned by an angle that is not a
 * whole number of quarter turns, or it is slanted (sheared). Stretching such an element along
 * the page's axes would skew it in a way its frame cannot hold.
 */
export function hasFreeRotation(els: Framed[]): boolean {
    return els.some(el => quarterTurns(el.angle) === null || !!Number(el.shearX) || !!Number(el.shearY));
}

/** Element types whose `strokeColor` is their text colour, not an outline. */
const NO_OUTLINE_STROKE = new Set(['text', 'richtext']);

/**
 * How far the drawn stroke reaches past the outline (px): half the width for a centred stroke,
 * all of it for an outside stroke, none for an inside one or an invisible stroke. Matches
 * `effectiveStrokeAlign`: an open shape always strokes centred.
 */
export function strokeReach(el: Framed): number {
    const sw = Number(el.strokeWidth);
    if (!(sw > 0) || !Number.isFinite(sw)) return 0;
    const col = el.strokeColor;
    if (typeof col !== 'string' || !col || col === 'transparent' || col === 'none') return 0;
    if (NO_OUTLINE_STROKE.has(String(el.type))) return 0;
    const closed = !OPEN_STROKE.has(String(el.type)) && !(el.type === 'path' && !el.pathClosed);
    const align = closed ? el.strokeAlign : 'center';
    return align === 'inside' ? 0 : align === 'outside' ? sw : sw / 2;
}
/** Kept in step with stroke-align.ts's OPEN_TYPES. */
const OPEN_STROKE = new Set(['line', 'arrow', 'connector', 'bezier', 'fineliner', 'inkbrush', 'marker', 'ink', 'laser', 'eraser', 'text', 'richtext', 'image']);

/** The cap and join the renderer strokes with: always round in sketch style, else the element's own (round by default). */
function strokeShape(el: Framed): { cap: StrokeCap; join: StrokeJoin } {
    if (el.renderStyle !== 'architectural') return { cap: 'round', join: 'round' };
    const cap = el.strokeLineCap === 'butt' || el.strokeLineCap === 'square' ? el.strokeLineCap : 'round';
    const join = el.strokeLineJoin === 'bevel' || el.strokeLineJoin === 'miter' ? el.strokeLineJoin : 'round';
    return { cap, join };
}

export interface BoxOptions {
    /**
     * Count the stroke (Illustrator's "preview bounds"): the box reaches the stroke's outer edge,
     * with its caps and corners as drawn. Arrowheads, shadows and other effects still do not count.
     */
    stroke?: boolean;
}

/**
 * The renderer's own linear map about the frame centre (render-pipeline.ts):
 * rotate · flip · shear · renderScale.
 */
export function elementMatrix(el: Framed): Mat {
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

/** True when `m` keeps shapes (a rotation and/or flip times one scale), so offsets stay round. Returns that scale, or 0. */
function conformalScale(m: Mat): number {
    const sx = Math.hypot(m.a, m.b), sy = Math.hypot(m.c, m.d);
    const tol = 1e-9 * Math.max(1, sx, sy);
    return Math.abs(sx - sy) < tol && Math.abs(m.a * m.c + m.b * m.d) < tol ? sx : 0;
}

export function elementBox(el: Framed, opts: BoxOptions = {}): Box {
    const w = Math.abs(el.width), h = Math.abs(el.height);
    const centre = { x: el.x + el.width / 2, y: el.y + el.height / 2 };
    const m = elementMatrix(el);
    // Snap float dust (cos 90° ≈ 6e-17) so an unturned or quarter-turned box reads exact.
    const clean = (n: number) => Math.abs(n - Math.round(n)) < EPS ? Math.round(n) : n;
    const out = (b: { x0: number; y0: number; x1: number; y1: number }): Box =>
        ({ x: clean(b.x0), y: clean(b.y0), width: clean(b.x1 - b.x0), height: clean(b.y1 - b.y0) });

    // Drawn outline (lines, curves, strokes, paths, Turntable, anything warped); else an
    // ellipse exactly; else the frame's four corners.
    const runs = outlineRuns(el);
    const isEllipse = !runs && el.type === 'circle';
    const shape = runs ?? (isEllipse ? null : [frameRun(el)]);
    let geo: { x0: number; y0: number; x1: number; y1: number };
    if (shape) {
        geo = runsBox(shape, centre, m) ?? { x0: centre.x, y0: centre.y, x1: centre.x, y1: centre.y };
    } else {
        // The image of an ellipse under a linear map is an ellipse; its half extents are
        // √((a·rx)² + (c·ry)²) across and √((b·rx)² + (d·ry)²) down.
        const rx = w / 2, ry = h / 2;
        const hw = Math.hypot(m.a * rx, m.c * ry), hh = Math.hypot(m.b * rx, m.d * ry);
        geo = { x0: centre.x - hw, y0: centre.y - hh, x1: centre.x + hw, y1: centre.y + hh };
    }

    const r = opts.stroke ? strokeReach(el) : 0;
    if (!(r > 0)) return out(geo);

    const k = conformalScale(m);
    if (k > 0 && shape) {
        // The stroke is drawn in the element's frame and mapped with it; a shape-keeping map
        // scales its half-width by k and leaves caps and corners their shape.
        const { cap, join } = strokeShape(el);
        const s = turnedStrokeBox(shape, centre, m, r * k, cap, join);
        if (s) return out(s);
    }
    // An ellipse (smooth: the box grows by the reach exactly), or a sheared element: the stroke
    // is the outline swept by a disc of radius r mapped by m — an ellipse with half extents
    // r·√(a²+c²) across and r·√(b²+d²) down. Exact for round caps and corners, which sketch
    // style always draws; a little generous for a butt end or a mitred corner under shear.
    const px = r * Math.hypot(m.a, m.c), py = r * Math.hypot(m.b, m.d);
    return out({ x0: geo.x0 - px, y0: geo.y0 - py, x1: geo.x1 + px, y1: geo.y1 + py });
}

/** Union of the elements' boxes, or null for an empty selection. */
export function selectionBounds(els: Framed[], opts: BoxOptions = {}): Box | null {
    if (!els.length) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const el of els) {
        const b = elementBox(el, opts);
        if (![b.x, b.y, b.width, b.height].every(Number.isFinite)) continue;
        x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y);
        x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
    }
    if (!Number.isFinite(x0)) return null;
    return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}

/**
 * A reference point on a box, as fractions of its size: (0,0) top-left, (0.5,0.5) centre,
 * (1,1) bottom-right — the 3×3 picker in the selection bar. X/Y read and set this point, and a
 * typed W/H keeps it fixed.
 */
export interface RefPoint { fx: 0 | 0.5 | 1; fy: 0 | 0.5 | 1 }

export const REF_POINTS = ['tl', 'tm', 'tr', 'ml', 'mm', 'mr', 'bl', 'bm', 'br'] as const;
export type RefPointId = typeof REF_POINTS[number];

export function refPointOf(id: string | null | undefined): RefPoint {
    const i = REF_POINTS.indexOf(id as RefPointId);
    if (i < 0) return { fx: 0, fy: 0 };
    const f = [0, 0.5, 1] as const;
    return { fx: f[i % 3], fy: f[Math.floor(i / 3)] };
}

/** Where the reference point of `b` is. */
export function refPointAt(b: Box, ref: RefPoint): { x: number; y: number } {
    return { x: b.x + b.width * ref.fx, y: b.y + b.height * ref.fy };
}

export interface FramePatch { id: string; patch: { x?: number; y?: number; width?: number; height?: number; angle?: number } }

/**
 * Patches that resize the whole selection to `newW` × `newH`, anchored at `ref` (top-left by default) —
 * every element scales and moves with it, as one object would. Either size may be omitted;
 * with `lockRatio` the omitted one follows the given one.
 *
 * A turned element cannot be stretched along the page's axes without skewing it, which an
 * element's frame cannot express. So when any element is turned by a free angle (not a whole
 * number of quarter turns), the resize is always in proportion: the typed size is met exactly
 * and the other follows. A quarter-turned element stretches with its sides swapped.
 */
export function scalePatches(
    els: Framed[], bounds: Box, size: { width?: number; height?: number }, lockRatio = false,
    ref: RefPoint = { fx: 0, fy: 0 },
): FramePatch[] {
    const valid = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0;
    let sx = valid(size.width) && bounds.width > 0 ? size.width / bounds.width : undefined;
    let sy = valid(size.height) && bounds.height > 0 ? size.height / bounds.height : undefined;
    if (lockRatio || hasFreeRotation(els)) { sx = sx ?? sy; sy = sy ?? sx; }
    if (sx === undefined && sy === undefined) return [];
    const fx = sx ?? 1, fy = sy ?? 1;
    const { x: ax, y: ay } = refPointAt(bounds, ref);

    return els.map((el) => {
        // Every point of the element maps through the page-axis scale about the reference
        // point (top-left by default), which therefore stays put. That scale is uniform, or (for a quarter turn) lines up with the frame's
        // sides, so it commutes with the turn: the frame CENTRE maps the same way, and scaling
        // the frame scales the drawn outline with it. (Not the box centre: a line's or a
        // path's drawn box need not be centred on its frame.)
        const cx = ax + (el.x + el.width / 2 - ax) * fx;
        const cy = ay + (el.y + el.height / 2 - ay) * fy;
        const swap = quarterTurns(el.angle) === 1 || quarterTurns(el.angle) === 3;
        const w = Math.abs(el.width) * (swap ? fy : fx);
        const h = Math.abs(el.height) * (swap ? fx : fy);
        return { id: el.id, patch: framePatch(el, cx, cy, w, h) };
    });
}

/**
 * The patch that puts an element's frame CENTRE at `cx`,`cy` with size `w`×`h` (magnitudes;
 * `setElementTransform` keeps each element's own direction).
 *
 * - A negative-width element's `x` is its RIGHT edge (and likewise for height), so it is placed there.
 * - A zero size is left out: `setElementTransform` clamps sizes to ≥ 1, so sending 0 would turn
 *   a flat horizontal line into a 1px-tall one. Its size along that axis stays 0.
 */
function framePatch(el: Framed, cx: number, cy: number, w: number, h: number): FramePatch['patch'] {
    const patch: FramePatch['patch'] = {
        x: el.width < 0 ? cx + w / 2 : cx - w / 2,
        y: el.height < 0 ? cy + h / 2 : cy - h / 2,
    };
    if (w > 0) patch.width = w;
    if (h > 0) patch.height = h;
    return patch;
}

/**
 * Patches that scale the whole selection uniformly by `factor` about the centre of its bounds —
 * the keyboard's grow/shrink. A factor that is not a positive finite number gives no patches.
 * Uniform scaling commutes with turning, so a turned element keeps its angle and scales exactly.
 */
export function scaleAboutCentrePatches(els: Framed[], bounds: Box, factor: number): FramePatch[] {
    if (!Number.isFinite(factor) || factor <= 0) return [];
    const px = bounds.x + bounds.width / 2, py = bounds.y + bounds.height / 2;
    return els.map((el) => {
        const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
        return {
            id: el.id,
            patch: framePatch(el, px + (cx - px) * factor, py + (cy - py) * factor,
                Math.abs(el.width) * factor, Math.abs(el.height) * factor),
        };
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
export function rotatePatches(els: Framed[], bounds: Box, angle: number, pivot?: { x: number; y: number }): FramePatch[] {
    if (!Number.isFinite(angle)) return [];
    const px = pivot?.x ?? bounds.x + bounds.width / 2, py = pivot?.y ?? bounds.y + bounds.height / 2;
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
 * The selection's angle as the bar shows it: degrees, counter-clockwise positive (Illustrator's
 * and Inkscape's convention; Yappy stores radians, clockwise on screen), in (−180, 180], with
 * float dust rounded away. Null when the items are not all turned the same way.
 */
export function displayAngle(els: Framed[]): number | null {
    if (!els.length) return null;
    const deg = (el: Framed) => {
        let d = -((Number(el.angle) || 0) * 180 / Math.PI) % 360;
        if (d <= -180) d += 360;
        if (d > 180) d -= 360;
        d = Math.round(d * 1e6) / 1e6;
        return d === -0 ? 0 : d;
    };
    const first = deg(els[0]);
    return els.every(el => Math.abs(deg(el) - first) < 1e-6 || Math.abs(Math.abs(deg(el) - first) - 360) < 1e-6) ? first : null;
}

/**
 * The stored-angle turn (radians, clockwise on screen) that takes the selection from its shown
 * angle to `typedDeg`. With mixed angles (`shown` null) the typed value is a relative turn.
 */
export function angleDelta(shown: number | null, typedDeg: number): number | null {
    if (!Number.isFinite(typedDeg)) return null;
    const d = typedDeg - (shown ?? 0);
    return -d * Math.PI / 180;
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

// ── Transform Each ────────────────────────────────────────────────────────────

/** What Transform Each does to every object. Sizes in %, moves in px, angle in ccw degrees. */
export interface EachSpec {
    scaleX: number;    // % along the object's own width (100 = unchanged)
    scaleY: number;    // % along its own height
    moveX: number;     // px right
    moveY: number;     // px down
    angle: number;     // degrees, counter-clockwise (the bar's convention)
    reflectX: boolean; // mirror across a vertical line (left ↔ right)
    reflectY: boolean; // mirror across a horizontal line (top ↔ bottom)
}

export interface EachPatch extends FramePatch { flipX?: boolean; flipY?: boolean }

type M2 = { a: number; b: number; c: number; d: number };
const mul = (p: M2, q: M2): M2 => ({ a: p.a * q.a + p.c * q.b, b: p.b * q.a + p.d * q.b, c: p.a * q.c + p.c * q.d, d: p.b * q.c + p.d * q.d });
const inv = (m: M2): M2 | null => {
    const det = m.a * m.d - m.b * m.c;
    return Math.abs(det) < 1e-12 ? null : { a: m.d / det, b: -m.b / det, c: -m.c / det, d: m.a / det };
};
const apply2 = (m: M2, x: number, y: number) => ({ x: m.a * x + m.c * y, y: m.b * x + m.d * y });

/**
 * Transform Each — Illustrator's Object ▸ Transform ▸ Transform Each, Inkscape's Transform
 * dialog with "apply to each object separately". Every object is scaled, reflected, turned and
 * moved about ITS OWN reference point (`ref` on its own box), not about the selection's.
 *
 * Scaling acts along the object's own sides, so a turned object grows without skewing. The
 * operations compose into one linear map L about the object's pivot P: the frame centre goes to
 * P + L·(C − P) (+ the move), the frame's size is multiplied by the scale, and reflection
 * becomes a flip plus a mirrored angle — all of which an element's frame can hold exactly.
 *
 * `rand` (Illustrator's Random) takes each value per object somewhere between "no change" and
 * the value given; omit it for exact values. Objects with nothing to do get no patch.
 */
export function transformEachPatches(
    els: Framed[], spec: EachSpec, ref: RefPoint = { fx: 0.5, fy: 0.5 }, opts: { rand?: () => number; stroke?: boolean } = {},
): EachPatch[] {
    const fin = (n: number, d: number) => Number.isFinite(n) ? n : d;
    const out: EachPatch[] = [];
    for (const el of els) {
        const r = opts.rand;
        const k = (v: number, none: number) => r ? none + (v - none) * Math.min(1, Math.max(0, r())) : v;
        const sx = k(fin(spec.scaleX, 100), 100) / 100, sy = k(fin(spec.scaleY, 100), 100) / 100;
        if (!(sx > 0) || !(sy > 0)) continue;
        const mx = k(fin(spec.moveX, 0), 0), my = k(fin(spec.moveY, 0), 0);
        const deg = k(fin(spec.angle, 0), 0);
        const delta = -deg * Math.PI / 180; // stored angles turn clockwise on screen

        const M = elementMatrix(el);
        const Minv = inv(M);
        if (!Minv) continue;
        // Scale along the object's own axes, seen in page space: M · diag(sx, sy) · M⁻¹.
        let L = mul(mul(M, { a: sx, b: 0, c: 0, d: sy }), Minv);
        // Reflect in page space, then turn.
        if (spec.reflectX) L = mul({ a: -1, b: 0, c: 0, d: 1 }, L);
        if (spec.reflectY) L = mul({ a: 1, b: 0, c: 0, d: -1 }, L);
        L = mul({ a: Math.cos(delta), b: Math.sin(delta), c: -Math.sin(delta), d: Math.cos(delta) }, L);

        const box = elementBox(el, { stroke: !!opts.stroke });
        const P = refPointAt(box, ref);
        const C = { x: el.x + el.width / 2, y: el.y + el.height / 2 };
        const v = apply2(L, C.x - P.x, C.y - P.y);
        const cx = P.x + v.x + mx, cy = P.y + v.y + my;

        // New angle and flips: a reflection R·M = M' needs angle −θ and the matching flip
        // toggled (diag(±1)·Rot(θ) = Rot(−θ)·diag(±1)); then the turn adds delta.
        let angle = el.angle || 0;
        let flipX = !!el.flipX, flipY = !!el.flipY;
        if (spec.reflectX) { angle = -angle; flipX = !flipX; }
        if (spec.reflectY) { angle = -angle; flipY = !flipY; }
        angle = wrap(angle + delta);

        const patch: EachPatch = {
            id: el.id,
            patch: { ...framePatch(el, cx, cy, Math.abs(el.width) * sx, Math.abs(el.height) * sy), angle },
        };
        if (flipX !== !!el.flipX) patch.flipX = flipX;
        if (flipY !== !!el.flipY) patch.flipY = flipY;
        out.push(patch);
    }
    return out;
}
