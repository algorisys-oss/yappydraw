/**
 * Simplify a path by FITTING curves to it, within a distance tolerance.
 *
 * Simplify used to run Douglas–Peucker on the anchor positions. That measures each dropped
 * anchor against the straight chord between the survivors, while the survivors kept their
 * old handles, so the result could drift far from the original wherever the path curved, and
 * the tolerance meant "distance from a chord", not "distance from the path".
 *
 * This samples the path as drawn, splits it at its real corners, and fits each run between
 * corners with as few cubic Béziers as keep every sample within `tolerance` (Philip J.
 * Schneider, "An Algorithm for Automatically Fitting Digitized Curves", Graphics Gems, 1990).
 * The tolerance is therefore the promise the user reads it as: no point of the simplified
 * path is further than that from the original.
 */
import type { PathAnchor } from '../types';
import { cubicAt, segmentCount } from './path-cut';

type Pt = { x: number; y: number };
type Cubic = [Pt, Pt, Pt, Pt];

const add = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y });
const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
const mul = (a: Pt, s: number): Pt => ({ x: a.x * s, y: a.y * s });
const dot = (a: Pt, b: Pt) => a.x * b.x + a.y * b.y;
const len = (a: Pt) => Math.hypot(a.x, a.y);
const norm = (a: Pt): Pt => { const l = len(a); return l < 1e-12 ? { x: 0, y: 0 } : { x: a.x / l, y: a.y / l }; };

function bez(c: Cubic, t: number): Pt {
    const mt = 1 - t;
    const w0 = mt * mt * mt, w1 = 3 * mt * mt * t, w2 = 3 * mt * t * t, w3 = t * t * t;
    return { x: w0 * c[0].x + w1 * c[1].x + w2 * c[2].x + w3 * c[3].x, y: w0 * c[0].y + w1 * c[1].y + w2 * c[2].y + w3 * c[3].y };
}
function bezD1(c: Cubic, t: number): Pt {
    const mt = 1 - t;
    return add(add(mul(sub(c[1], c[0]), 3 * mt * mt), mul(sub(c[2], c[1]), 6 * mt * t)), mul(sub(c[3], c[2]), 3 * t * t));
}
function bezD2(c: Cubic, t: number): Pt {
    return add(mul(add(sub(c[2], mul(c[1], 2)), c[0]), 6 * (1 - t)), mul(add(sub(c[3], mul(c[2], 2)), c[1]), 6 * t));
}

function chordLengthParams(pts: Pt[]): number[] {
    const u = [0];
    for (let i = 1; i < pts.length; i++) u.push(u[i - 1] + len(sub(pts[i], pts[i - 1])));
    const total = u[u.length - 1] || 1;
    return u.map(v => v / total);
}

/** Least-squares cubic through `pts` at parameters `u`, with fixed end tangents. */
function generateBezier(pts: Pt[], u: number[], t1: Pt, t2: Pt): Cubic {
    const first = pts[0], last = pts[pts.length - 1];
    let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0;
    for (let i = 0; i < pts.length; i++) {
        const t = u[i], mt = 1 - t;
        const b0 = mt * mt * mt, b1 = 3 * mt * mt * t, b2 = 3 * mt * t * t, b3 = t * t * t;
        const a1 = mul(t1, b1), a2 = mul(t2, b2);
        c00 += dot(a1, a1); c01 += dot(a1, a2); c11 += dot(a2, a2);
        const tmp = sub(pts[i], add(mul(first, b0 + b1), mul(last, b2 + b3)));
        x0 += dot(a1, tmp); x1 += dot(a2, tmp);
    }
    const det = c00 * c11 - c01 * c01;
    let alpha1 = det === 0 ? 0 : (x0 * c11 - x1 * c01) / det;
    let alpha2 = det === 0 ? 0 : (c00 * x1 - c01 * x0) / det;
    const segLen = len(sub(last, first));
    const eps = 1e-6 * segLen;
    // Degenerate or backwards solution: fall back to the Wu/Barsky heuristic.
    if (alpha1 < eps || alpha2 < eps) alpha1 = alpha2 = segLen / 3;
    return [first, add(first, mul(t1, alpha1)), add(last, mul(t2, alpha2)), last];
}

/** One Newton step per sample towards the parameter of its nearest point on `c`. */
function reparameterize(c: Cubic, pts: Pt[], u: number[]): number[] {
    return u.map((t, i) => {
        const d = sub(bez(c, t), pts[i]), d1 = bezD1(c, t), d2 = bezD2(c, t);
        const den = dot(d1, d1) + dot(d, d2);
        if (Math.abs(den) < 1e-12) return t;
        return Math.max(0, Math.min(1, t - dot(d, d1) / den));
    });
}

function maxError(c: Cubic, pts: Pt[], u: number[]): { err: number; at: number } {
    let err = 0, at = Math.floor(pts.length / 2);
    for (let i = 1; i < pts.length - 1; i++) {
        const d = len(sub(bez(c, u[i]), pts[i]));
        if (d > err) { err = d; at = i; }
    }
    return { err, at };
}

function fitCubic(pts: Pt[], t1: Pt, t2: Pt, tol: number, out: Cubic[], depth = 0): void {
    if (pts.length === 2) {
        const d = len(sub(pts[1], pts[0])) / 3;
        out.push([pts[0], add(pts[0], mul(t1, d)), add(pts[1], mul(t2, d)), pts[1]]);
        return;
    }
    let u = chordLengthParams(pts);
    let c = generateBezier(pts, u, t1, t2);
    let { err, at } = maxError(c, pts, u);
    if (err <= tol) { out.push(c); return; }
    if (err <= tol * 4) {
        for (let k = 0; k < 20; k++) {
            u = reparameterize(c, pts, u);
            c = generateBezier(pts, u, t1, t2);
            ({ err, at } = maxError(c, pts, u));
            if (err <= tol) { out.push(c); return; }
        }
    }
    if (depth > 40 || pts.length < 3) { out.push(c); return; }
    // Split at the worst point, with a tangent there that both halves share.
    const centre = norm(sub(pts[Math.max(0, at - 1)], pts[Math.min(pts.length - 1, at + 1)]));
    fitCubic(pts.slice(0, at + 1), t1, centre, tol, out, depth + 1);
    fitCubic(pts.slice(at), mul(centre, -1), t2, tol, out, depth + 1);
}

/** Fit cubics to an ordered run of points, every point within `tol`. */
export function fitCubics(pts: Pt[], tol: number, t1?: Pt, t2?: Pt): Cubic[] {
    const clean = pts.filter((p, i) => i === 0 || len(sub(p, pts[i - 1])) > 1e-9);
    if (clean.length < 2) return [];
    const out: Cubic[] = [];
    fitCubic(clean, t1 ?? norm(sub(clean[1], clean[0])), t2 ?? norm(sub(clean[clean.length - 2], clean[clean.length - 1])), tol, out);
    return out;
}

/** Unit tangents leaving and arriving at anchor `i`, taken from the curve itself. */
function tangentsAt(a: PathAnchor[], closed: boolean, i: number): { inDir: Pt | null; outDir: Pt | null } {
    const n = a.length, segs = segmentCount({ anchors: a, closed });
    const dirOf = (g: number, t: number, dt: number): Pt => {
        const p = cubicAt(a[g], a[(g + 1) % n], t), q = cubicAt(a[g], a[(g + 1) % n], t + dt);
        return norm(sub(q, p));
    };
    const outSeg = i < segs ? i : null;
    const inSeg = i > 0 ? i - 1 : (closed ? n - 1 : null);
    return {
        outDir: outSeg === null ? null : dirOf(outSeg, 0, 1e-4),
        inDir: inSeg === null ? null : dirOf(inSeg, 1 - 1e-4, 1e-4),
    };
}

/** Is anchor `i` a real corner of the drawn path (the tangent turns by more than `deg`)? */
function isCorner(a: PathAnchor[], closed: boolean, i: number, deg: number): boolean {
    const { inDir, outDir } = tangentsAt(a, closed, i);
    if (!inDir || !outDir) return true; // the ends of an open path
    const cos = Math.max(-1, Math.min(1, dot(inDir, outDir)));
    return (Math.acos(cos) * 180) / Math.PI > deg;
}

export interface SimplifyOptions {
    /** Turn (degrees) at an anchor above which it is kept as a corner. */
    cornerAngleDeg?: number;
    /** Samples per original segment. */
    samplesPerSegment?: number;
}

/**
 * Simplify one subpath so no point of the result is further than `tolerance` from it.
 * Returns the original anchors (as a copy) when fitting would not reduce the anchor count.
 */
export function simplifySubpath(anchors: PathAnchor[], closed: boolean, tolerance: number, opts: SimplifyOptions = {}): PathAnchor[] {
    const n = anchors.length;
    if (n < 3 || tolerance <= 0) return anchors.map(a => ({ ...a }));
    const cornerDeg = opts.cornerAngleDeg ?? 35;
    const per = opts.samplesPerSegment ?? 12;

    let breaks: number[] = [];
    for (let i = 0; i < n; i++) if (isCorner(anchors, closed, i, cornerDeg)) breaks.push(i);
    // A smooth closed ring has no corner to start from: start at anchor 0, and make the fit
    // leave and return along the same tangent so the seam stays smooth.
    const smoothSeam = closed && breaks.length === 0;
    if (smoothSeam) breaks = [0];

    const runs: { from: number; to: number }[] = [];
    if (closed) {
        for (let k = 0; k < breaks.length; k++) runs.push({ from: breaks[k], to: breaks[(k + 1) % breaks.length] });
    } else {
        for (let k = 0; k < breaks.length - 1; k++) runs.push({ from: breaks[k], to: breaks[k + 1] });
    }

    const cubics: Cubic[][] = runs.map(({ from, to }) => {
        const pts: Pt[] = [{ x: anchors[from].x, y: anchors[from].y }];
        let g = from;
        do {
            const a = anchors[g], b = anchors[(g + 1) % n];
            for (let k = 1; k <= per; k++) pts.push(cubicAt(a, b, k / per));
            g = (g + 1) % n;
        } while (g !== to);
        let t1: Pt | undefined, t2: Pt | undefined;
        if (smoothSeam) {
            const { outDir } = tangentsAt(anchors, true, 0);
            if (outDir) { t1 = outDir; t2 = mul(outDir, -1); }
        }
        return fitCubics(pts, tolerance, t1, t2);
    });

    // Assemble anchors: each cubic starts an anchor (its out handle) and gives the next its in.
    const result: PathAnchor[] = [];
    const straight = (c: Cubic) => {
        const d = sub(c[3], c[0]), l = len(d);
        if (l < 1e-9) return false;
        const off = (p: Pt) => Math.abs(d.x * (p.y - c[0].y) - d.y * (p.x - c[0].x)) / l;
        return off(c[1]) <= tolerance * 0.1 && off(c[2]) <= tolerance * 0.1;
    };
    runs.forEach((_run, ri) => {
        const cs = cubics[ri];
        cs.forEach((c, ci) => {
            const startIsBreak = ci === 0;
            const startAnchor: PathAnchor = startIsBreak
                ? { x: c[0].x, y: c[0].y, kind: smoothSeam ? 'smooth' : 'corner' }
                : { x: c[0].x, y: c[0].y, kind: 'smooth' };
            if (startIsBreak && ri === 0 && result.length === 0) result.push(startAnchor);
            else if (!startIsBreak) result.push(startAnchor);
            else if (result.length && (result[result.length - 1].x !== c[0].x || result[result.length - 1].y !== c[0].y)) result.push(startAnchor);
            const from = result[result.length - 1];
            if (!straight(c)) {
                from.outX = c[1].x - c[0].x; from.outY = c[1].y - c[0].y;
            }
            // The end anchor is pushed by the next cubic (or closed back onto anchor 0).
            const isLastOverall = ri === runs.length - 1 && ci === cs.length - 1;
            if (isLastOverall && closed) {
                if (!straight(c)) { result[0].inX = c[2].x - c[3].x; result[0].inY = c[2].y - c[3].y; }
            } else {
                const end: PathAnchor = { x: c[3].x, y: c[3].y, kind: ci === cs.length - 1 ? 'corner' : 'smooth' };
                if (!straight(c)) { end.inX = c[2].x - c[3].x; end.inY = c[2].y - c[3].y; }
                result.push(end);
            }
        });
    });

    if (result.length < 2 || result.length >= n) return anchors.map(a => ({ ...a }));
    return result;
}
