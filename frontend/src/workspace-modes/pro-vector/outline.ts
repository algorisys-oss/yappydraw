/**
 * The drawn outline of point-based elements, for tight on-screen bounds.
 *
 * A turned frame is a loose box for a line, a pencil stroke or a path: a diagonal line fills
 * its frame's corner-to-corner span, and turning that frame swings the unused corners out.
 * These return the points whose box IS the drawn geometry (curves reduced to their exact
 * extremes), in world coordinates BEFORE the element's rotation — the caller turns them about
 * the frame centre, as the renderer does.
 *
 * Null means "no better outline than the frame" — every other unwarped shape. A live envelope
 * warp is read from the same sampled outline the renderer draws (`getShapeGeometry`), and a
 * live Turntable from the same turned subpaths (`applyTurntable`). Line-jump bumps are not
 * counted; the stroke only by `turnedStrokeBox`.
 */
import { normalizePoints } from "../../utils/points";
import { connectorGeometry } from "../../utils/connector-geometry";
import { getPathSubpaths } from "../../utils/math/path-utils";
import { filletAnchors, hasLiveCorners } from "../../utils/path-corners";
import { applyTurntable } from "../../utils/turntable";
import { getShapeGeometry } from "../../utils/shape-geometry";
import type { PathAnchor } from "../../types";

export interface Pt { x: number; y: number }

const FREEHAND = new Set(['fineliner', 'inkbrush', 'marker', 'ink']);
const CONNECTOR = new Set(['line', 'arrow', 'bezier']);

/** Parameters in (0,1) where one coordinate of a cubic Bézier turns (dB/dt = 0). */
function cubicTurns(a: number, b: number, c: number, d: number): number[] {
    // B'(t)/3 = (−a+3b−3c+d)t² + 2(a−2b+c)t + (b−a)
    const qa = -a + 3 * b - 3 * c + d, qb = 2 * (a - 2 * b + c), qc = b - a;
    const out: number[] = [];
    if (Math.abs(qa) < 1e-12) {
        if (Math.abs(qb) > 1e-12) out.push(-qc / qb);
    } else {
        const disc = qb * qb - 4 * qa * qc;
        if (disc >= 0) {
            const r = Math.sqrt(disc);
            out.push((-qb + r) / (2 * qa), (-qb - r) / (2 * qa));
        }
    }
    return out.filter(t => t > 0 && t < 1);
}

const cubicAt = (a: number, b: number, c: number, d: number, t: number) => {
    const u = 1 - t;
    return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};

/**
 * The end points of a cubic plus its turning points on each axis — their box is the curve's
 * exact upright box. For a turned curve, turn the control points first and solve on those:
 * the extremes move when the curve turns.
 */
export function cubicExtremes(p0: Pt, p1: Pt, p2: Pt, p3: Pt): Pt[] {
    const out: Pt[] = [p0, p3];
    for (const t of [...cubicTurns(p0.x, p1.x, p2.x, p3.x), ...cubicTurns(p0.y, p1.y, p2.y, p3.y)]) {
        out.push({ x: cubicAt(p0.x, p1.x, p2.x, p3.x, t), y: cubicAt(p0.y, p1.y, p2.y, p3.y, t) });
    }
    return out;
}

/** One drawn segment, in world coordinates before the element's rotation. */
export type OutlineSeg = { kind: 'line'; a: Pt; b: Pt } | { kind: 'cubic'; p: [Pt, Pt, Pt, Pt] };

/**
 * A connected stretch of outline: segments end to end, from `start`. Open runs have two ends
 * (where caps go); closed runs join back to `start`. No segments = a single dot.
 */
export interface OutlineRun { start: Pt; segs: OutlineSeg[]; closed: boolean }

const polyRun = (pts: Pt[], closed: boolean): OutlineRun => {
    const segs: OutlineSeg[] = [];
    for (let i = 0; i + 1 < pts.length; i++) segs.push({ kind: 'line', a: pts[i], b: pts[i + 1] });
    if (closed && pts.length > 2) segs.push({ kind: 'line', a: pts[pts.length - 1], b: pts[0] });
    return { start: pts[0], segs, closed: closed && pts.length > 2 };
};

/** Types the renderer never warps (glyphs have no outline to bend), so their frame stands. */
const UNWARPED = new Set(['text', 'richtext']);

/**
 * Runs from a warped geometry's `d`. warpGeometry emits only M / L / Z, in the centred frame;
 * `cx`,`cy` put it back in world coordinates (before the element's own transform).
 */
function runsFromPolylineData(d: string, cx: number, cy: number): OutlineRun[] {
    const runs: OutlineRun[] = [];
    let pts: Pt[] = [], closed = false;
    const flush = () => { if (pts.length) runs.push(polyRun(pts, closed)); pts = []; closed = false; };
    const tok = d.match(/[MLZmlz]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? [];
    let cmd = '';
    for (let i = 0; i < tok.length; i++) {
        const t = tok[i];
        if (/^[MLZmlz]$/.test(t)) {
            cmd = t.toUpperCase();
            if (cmd === 'M') flush();
            if (cmd === 'Z') { closed = true; flush(); }
            continue;
        }
        const x = Number(t), y = Number(tok[i + 1]);
        i++;
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
        if (cmd === 'M' || cmd === 'L') pts.push({ x: cx + x, y: cy + y });
    }
    flush();
    return runs;
}

/** The element's drawn geometry as runs, or null to fall back to the frame. */
export function outlineRuns(el: any): OutlineRun[] | null {
    if (!el) return null;
    const ox = el.x, oy = el.y;

    if (el.warp) {
        if (UNWARPED.has(el.type)) return null;
        let geo: any = null;
        try { geo = getShapeGeometry(el); } catch { geo = null; }
        // Only a `path` result means the warp applied (the renderer checks the same thing).
        if (!geo || geo.type !== 'path' || typeof geo.path !== 'string') return null;
        const runs = runsFromPolylineData(geo.path, ox + el.width / 2, oy + el.height / 2);
        return runs.length ? runs : null;
    }

    if (CONNECTOR.has(el.type)) {
        const g = connectorGeometry(el);
        if (g.cp1 && g.cp2) {
            // A quadratic (one control point) is stored as cp1 = cp2 = Q; raise it to the
            // equivalent cubic so one solver serves both.
            const [c1, c2] = g.quadratic
                ? [{ x: g.start.x + (2 / 3) * (g.cp1.x - g.start.x), y: g.start.y + (2 / 3) * (g.cp1.y - g.start.y) },
                   { x: g.end.x + (2 / 3) * (g.cp1.x - g.end.x), y: g.end.y + (2 / 3) * (g.cp1.y - g.end.y) }]
                : [g.cp1, g.cp2];
            return [{ start: g.start, segs: [{ kind: 'cubic', p: [g.start, c1, c2, g.end] }], closed: false }];
        }
        // Elbow: its vertices (rounded bends only cut corners, so stay inside). Straight: the chord.
        return [polyRun(g.points ?? [g.start, g.end], false)];
    }

    if (FREEHAND.has(el.type)) {
        const pts = normalizePoints(el.points);
        return pts.length ? [polyRun(pts.map(p => ({ x: ox + p.x, y: oy + p.y })), false)] : null;
    }

    if (el.type === 'path') {
        // A live Turntable draws its turned subpaths instead of the stored ones.
        let turned: ReturnType<typeof applyTurntable> = null;
        try { turned = el.turntable ? applyTurntable(el) : null; } catch { turned = null; }
        const subs = turned ?? getPathSubpaths(el);
        if (!subs.length) return null;
        const runs: OutlineRun[] = [];
        for (const sp of subs) {
            const anchors: PathAnchor[] = hasLiveCorners(sp.anchors) ? filletAnchors(sp.anchors, sp.closed) : sp.anchors;
            const n = anchors.length;
            if (!n) continue;
            const at = (a: PathAnchor): Pt => ({ x: ox + a.x, y: oy + a.y });
            const closed = sp.closed && n > 2;
            const segCount = closed ? n : n - 1;
            const segs: OutlineSeg[] = [];
            for (let i = 0; i < segCount; i++) {
                const from = anchors[i], to = anchors[(i + 1) % n];
                const curved = from.outX !== undefined || from.outY !== undefined || to.inX !== undefined || to.inY !== undefined;
                if (!curved) { segs.push({ kind: 'line', a: at(from), b: at(to) }); continue; }
                segs.push({ kind: 'cubic', p: [
                    at(from),
                    { x: ox + from.x + (from.outX ?? 0), y: oy + from.y + (from.outY ?? 0) },
                    { x: ox + to.x + (to.inX ?? 0), y: oy + to.y + (to.inY ?? 0) },
                    at(to),
                ] });
            }
            runs.push({ start: at(anchors[0]), segs, closed });
        }
        return runs.length ? runs : null;
    }

    return null;
}

/** @deprecated name kept for callers and tests: the runs, or null. */
export const outlinePieces = outlineRuns;

type Rect = { x0: number; y0: number; x1: number; y1: number };

/**
 * A 2×2 linear map in canvas order: x' = a·x + c·y, y' = b·x + d·y. Applied about an element's
 * frame centre, the way the renderer applies rotate · flip · shear · scale.
 */
export interface Mat { a: number; b: number; c: number; d: number }

/** `angle` (radians) as a Mat, or a Mat as is. */
const asMat = (m: Mat | number): Mat => typeof m === 'number'
    ? { a: Math.cos(m), b: Math.sin(m), c: -Math.sin(m), d: Math.cos(m) }
    : m;

const turner = (centre: Pt, m: Mat | number) => {
    const { a, b, c, d } = asMat(m);
    return (p: Pt): Pt => {
        const dx = p.x - centre.x, dy = p.y - centre.y;
        return { x: centre.x + a * dx + c * dy, y: centre.y + b * dx + d * dy };
    };
};

const turnSeg = (s: OutlineSeg, turn: (p: Pt) => Pt): OutlineSeg =>
    s.kind === 'line' ? { kind: 'line', a: turn(s.a), b: turn(s.b) } : { kind: 'cubic', p: s.p.map(turn) as [Pt, Pt, Pt, Pt] };

const turnRun = (r: OutlineRun, turn: (p: Pt) => Pt): OutlineRun =>
    ({ start: turn(r.start), segs: r.segs.map(s => turnSeg(s, turn)), closed: r.closed });

/** Grows to hold every finite point given. */
class BoxAcc {
    x0 = Infinity; y0 = Infinity; x1 = -Infinity; y1 = -Infinity;
    add(x: number, y: number) {
        if (!Number.isFinite(x) || !Number.isFinite(y)) return;
        if (x < this.x0) this.x0 = x; if (x > this.x1) this.x1 = x;
        if (y < this.y0) this.y0 = y; if (y > this.y1) this.y1 = y;
    }
    result(): Rect | null { return Number.isFinite(this.x0) ? { x0: this.x0, y0: this.y0, x1: this.x1, y1: this.y1 } : null; }
}

/**
 * The box of the element's drawn outline after mapping it about `centre` by `m` (an angle in
 * radians, or the full matrix), or null when the element has no outline better than its frame
 * (see `outlineRuns`).
 */
export function turnedOutlineBox(el: any, centre: Pt, m: Mat | number): Rect | null {
    return runsBox(outlineRuns(el), centre, m);
}

/** Box of `runs` mapped about `centre` by `m`; null for no runs. */
export function runsBox(runs: OutlineRun[] | null, centre: Pt, m: Mat | number): Rect | null {
    if (!runs) return null;
    const turn = turner(centre, m);
    const box = new BoxAcc();
    for (const run of runs.map(r => turnRun(r, turn))) {
        box.add(run.start.x, run.start.y);
        for (const s of run.segs) {
            // Turning is affine, so the turned control polygon describes the turned curve exactly.
            if (s.kind === 'line') { box.add(s.a.x, s.a.y); box.add(s.b.x, s.b.y); }
            else cubicExtremes(...s.p).forEach(p => box.add(p.x, p.y));
        }
    }
    return box.result();
}

// ── Stroked bounds ("preview bounds") ─────────────────────────────────────────

export type StrokeCap = 'butt' | 'round' | 'square';
export type StrokeJoin = 'round' | 'bevel' | 'miter';

/** Canvas's default miter limit: past it a miter join is drawn bevelled. */
const MITER_LIMIT = 10;

const unit = (x: number, y: number): Pt | null => {
    const l = Math.hypot(x, y);
    return l > 1e-12 ? { x: x / l, y: y / l } : null;
};

/** Direction a segment leaves its start / arrives at its end (unit), or null if it has no length. */
function startTangent(s: OutlineSeg): Pt | null {
    if (s.kind === 'line') return unit(s.b.x - s.a.x, s.b.y - s.a.y);
    const [p0, p1, p2, p3] = s.p;
    return unit(p1.x - p0.x, p1.y - p0.y) ?? unit(p2.x - p0.x, p2.y - p0.y) ?? unit(p3.x - p0.x, p3.y - p0.y);
}
function endTangent(s: OutlineSeg): Pt | null {
    if (s.kind === 'line') return unit(s.b.x - s.a.x, s.b.y - s.a.y);
    const [p0, p1, p2, p3] = s.p;
    return unit(p3.x - p2.x, p3.y - p2.y) ?? unit(p3.x - p1.x, p3.y - p1.y) ?? unit(p3.x - p0.x, p3.y - p0.y);
}
const segEnd = (s: OutlineSeg): Pt => s.kind === 'line' ? s.b : s.p[3];

/**
 * Add the stroked extent of one run (already turned) at half-width `r`.
 *
 * The stroke's edge is the centreline pushed out by `r` along its normal, and that offset
 * curve is parallel to the centreline, so its upright extremes sit where the CENTRELINE's do:
 * at a turning point on x the stroke reaches exactly x ± r (and on y, y ± r). The rest of the
 * box comes from the corners — joins between segments and caps at the two open ends — which
 * are added as the shapes they are: a round one is a disc of radius r, a bevel its two edge
 * points, a miter its tip (inside the limit), a butt cap its two edge points, a square cap
 * those pushed out by r. Exact for the default round caps and joins and for the others.
 */
function addStrokedRun(box: BoxAcc, run: OutlineRun, r: number, cap: StrokeCap, join: StrokeJoin) {
    const disc = (p: Pt) => { box.add(p.x - r, p.y - r); box.add(p.x + r, p.y + r); };
    const edges = (p: Pt, d: Pt) => { box.add(p.x - d.y * r, p.y + d.x * r); box.add(p.x + d.y * r, p.y - d.x * r); };

    if (!run.segs.length) { if (cap !== 'butt') disc(run.start); else box.add(run.start.x, run.start.y); return; }

    // Smooth extremes inside each segment (a straight segment has none).
    for (const s of run.segs) {
        if (s.kind !== 'cubic') continue;
        const [p0, p1, p2, p3] = s.p;
        for (const t of cubicTurns(p0.x, p1.x, p2.x, p3.x)) {
            const x = cubicAt(p0.x, p1.x, p2.x, p3.x, t), y = cubicAt(p0.y, p1.y, p2.y, p3.y, t);
            box.add(x - r, y); box.add(x + r, y);
        }
        for (const t of cubicTurns(p0.y, p1.y, p2.y, p3.y)) {
            const x = cubicAt(p0.x, p1.x, p2.x, p3.x, t), y = cubicAt(p0.y, p1.y, p2.y, p3.y, t);
            box.add(x, y - r); box.add(x, y + r);
        }
    }

    const joinAt = (v: Pt, d1: Pt | null, d2: Pt | null) => {
        box.add(v.x, v.y);
        if (!d1 || !d2 || join === 'round') { disc(v); return; }
        edges(v, d1); edges(v, d2);
        if (join !== 'miter') return;
        // Normals of the two sides; the miter tip lies along their bisector at r / cos(α/2).
        const mx = -d1.y - d2.y, my = d1.x + d2.x;
        const ml = Math.hypot(mx, my);
        if (ml < 1e-9) return;                    // a full U-turn: drawn bevelled
        const ratio = 2 / ml;                     // miter length / stroke width
        if (ratio > MITER_LIMIT) return;          // past the limit: bevelled
        const k = (2 * r) / (ml * ml);            // (r / cos) along the unit bisector = 2r/|m| · m/|m|
        box.add(v.x + mx * k, v.y + my * k); box.add(v.x - mx * k, v.y - my * k);
    };

    const capAt = (v: Pt, out: Pt | null) => {
        box.add(v.x, v.y);
        if (!out || cap === 'round') { disc(v); return; }
        if (cap === 'butt') { edges(v, out); return; }
        edges({ x: v.x + out.x * r, y: v.y + out.y * r }, out);
    };

    const segs = run.segs;
    for (let i = 0; i + 1 < segs.length; i++) joinAt(segEnd(segs[i]), endTangent(segs[i]), startTangent(segs[i + 1]));
    if (run.closed) {
        joinAt(run.start, endTangent(segs[segs.length - 1]), startTangent(segs[0]));
    } else {
        const t0 = startTangent(segs[0]), t1 = endTangent(segs[segs.length - 1]);
        capAt(run.start, t0 && { x: -t0.x, y: -t0.y });
        capAt(segEnd(segs[segs.length - 1]), t1);
    }
}

/** The four corners of a (possibly negative-size) frame, in drawing order. */
export function frameRun(el: { x: number; y: number; width: number; height: number }): OutlineRun {
    const x0 = el.x, y0 = el.y, x1 = el.x + el.width, y1 = el.y + el.height;
    return polyRun([{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }], true);
}

/**
 * Box of the STROKED outline (half-width `r`, in world units) after mapping by `m` about
 * `centre`. Exact when `m` keeps shapes (rotation, flip, uniform scale): the caller passes `r`
 * already scaled. Pass `frameRun(el)` for a frame-shaped element. Null when there is nothing to box.
 */
export function turnedStrokeBox(
    runs: OutlineRun[] | null, centre: Pt, m: Mat | number, r: number, cap: StrokeCap, join: StrokeJoin,
): Rect | null {
    if (!runs) return null;
    const turn = turner(centre, m);
    const box = new BoxAcc();
    for (const run of runs) addStrokedRun(box, turnRun(run, turn), Math.max(0, r), cap, join);
    return box.result();
}
