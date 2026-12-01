/**
 * The drawn outline of point-based elements, for tight on-screen bounds.
 *
 * A turned frame is a loose box for a line, a pencil stroke or a path: a diagonal line fills
 * its frame's corner-to-corner span, and turning that frame swings the unused corners out.
 * These return the points whose box IS the drawn geometry (curves reduced to their exact
 * extremes), in world coordinates BEFORE the element's rotation — the caller turns them about
 * the frame centre, as the renderer does.
 *
 * Null means "no better outline than the frame" — every other shape, and anything a live
 * effect re-shapes at render time (envelope warp, turntable), where the frame stays the
 * honest answer. Stroke width and line-jump bumps are not counted (geometric bounds).
 */
import { normalizePoints } from "../../utils/points";
import { connectorGeometry } from "../../utils/connector-geometry";
import { getPathSubpaths } from "../../utils/math/path-utils";
import { filletAnchors, hasLiveCorners } from "../../utils/path-corners";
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

/** One drawn piece: a straight run through points, or a cubic. World coords, unrotated. */
export type OutlinePiece = { kind: 'poly'; pts: Pt[] } | { kind: 'cubic'; p: [Pt, Pt, Pt, Pt] };

/** The element's drawn geometry as pieces, or null to fall back to the frame. */
export function outlinePieces(el: any): OutlinePiece[] | null {
    if (!el || el.warp || el.turntable) return null;
    const ox = el.x, oy = el.y;

    if (CONNECTOR.has(el.type)) {
        const g = connectorGeometry(el);
        if (g.cp1 && g.cp2) {
            // A quadratic (one control point) is stored as cp1 = cp2 = Q; raise it to the
            // equivalent cubic so one solver serves both.
            const [c1, c2] = g.quadratic
                ? [{ x: g.start.x + (2 / 3) * (g.cp1.x - g.start.x), y: g.start.y + (2 / 3) * (g.cp1.y - g.start.y) },
                   { x: g.end.x + (2 / 3) * (g.cp1.x - g.end.x), y: g.end.y + (2 / 3) * (g.cp1.y - g.end.y) }]
                : [g.cp1, g.cp2];
            return [{ kind: 'cubic', p: [g.start, c1, c2, g.end] }];
        }
        // Elbow: its vertices (rounded bends only cut corners, so stay inside). Straight: the chord.
        return [{ kind: 'poly', pts: g.points ?? [g.start, g.end] }];
    }

    if (FREEHAND.has(el.type)) {
        const pts = normalizePoints(el.points);
        return pts.length ? [{ kind: 'poly', pts: pts.map(p => ({ x: ox + p.x, y: oy + p.y })) }] : null;
    }

    if (el.type === 'path') {
        const subs = getPathSubpaths(el);
        if (!subs.length) return null;
        const pieces: OutlinePiece[] = [];
        for (const sp of subs) {
            const anchors: PathAnchor[] = hasLiveCorners(sp.anchors) ? filletAnchors(sp.anchors, sp.closed) : sp.anchors;
            const n = anchors.length;
            const at = (a: PathAnchor): Pt => ({ x: ox + a.x, y: oy + a.y });
            const segs = sp.closed && n > 2 ? n : n - 1;
            for (let i = 0; i < segs; i++) {
                const from = anchors[i], to = anchors[(i + 1) % n];
                const curved = from.outX !== undefined || from.outY !== undefined || to.inX !== undefined || to.inY !== undefined;
                if (!curved) { pieces.push({ kind: 'poly', pts: [at(from), at(to)] }); continue; }
                pieces.push({ kind: 'cubic', p: [
                    at(from),
                    { x: ox + from.x + (from.outX ?? 0), y: oy + from.y + (from.outY ?? 0) },
                    { x: ox + to.x + (to.inX ?? 0), y: oy + to.y + (to.inY ?? 0) },
                    at(to),
                ] });
            }
        }
        return pieces.length ? pieces : null;
    }

    return null;
}

/**
 * The box of the element's drawn outline after turning it by `angle` about `centre`, or null
 * when the element has no outline better than its frame (see `outlinePieces`).
 */
export function turnedOutlineBox(el: any, centre: Pt, angle: number): { x0: number; y0: number; x1: number; y1: number } | null {
    const pieces = outlinePieces(el);
    if (!pieces) return null;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const turn = (p: Pt): Pt => {
        const dx = p.x - centre.x, dy = p.y - centre.y;
        return { x: centre.x + dx * cos - dy * sin, y: centre.y + dx * sin + dy * cos };
    };
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const add = (p: Pt) => {
        if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) return;
        x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y);
    };
    for (const piece of pieces) {
        if (piece.kind === 'poly') piece.pts.forEach(p => add(turn(p)));
        // Turning is affine, so the turned control polygon describes the turned curve exactly.
        else cubicExtremes(turn(piece.p[0]), turn(piece.p[1]), turn(piece.p[2]), turn(piece.p[3])).forEach(add);
    }
    return Number.isFinite(x0) ? { x0, y0, x1, y1 } : null;
}
