/**
 * Anchor-level path commands: reverse a subpath, cut it at chosen anchors, join two ends.
 *
 * Everything here is pure and works on one frame's anchors (element-local or world, the
 * caller decides), so it can be tested without a store. Handles are offsets from their own
 * anchor, which is why reversing swaps `in` and `out` rather than moving anything.
 */
import type { PathAnchor } from '../types';
import { cutSubpathAt, splitOpenSubpathAt } from './path-cut';

const clone = (a: PathAnchor): PathAnchor => ({ ...a });

/** One anchor walked the other way: its incoming handle becomes its outgoing one. */
export function flipAnchor(a: PathAnchor): PathAnchor {
    const { inX, inY, outX, outY, ...rest } = a;
    const out: PathAnchor = { ...rest };
    if (outX !== undefined) out.inX = outX;
    if (outY !== undefined) out.inY = outY;
    if (inX !== undefined) out.outX = inX;
    if (inY !== undefined) out.outY = inY;
    return out;
}

/**
 * Reverse a subpath's direction without changing its shape.
 *
 * An open path runs end to start. A closed path keeps its first anchor where it is and runs
 * round the other way (a0, a(n-1), …, a1), so the seam does not move.
 */
export function reverseSubpath(anchors: PathAnchor[], closed: boolean): PathAnchor[] {
    if (anchors.length < 2) return anchors.map(clone);
    const r = anchors.slice().reverse().map(flipAnchor);
    if (!closed) return r;
    // [a(n-1) … a0] → [a0, a(n-1) … a1]
    return [r[r.length - 1], ...r.slice(0, -1)];
}

/** Where anchor `i` of a reversed subpath ends up (see `reverseSubpath`). */
export function reversedIndex(i: number, n: number, closed: boolean): number {
    return closed ? (n - i) % n : n - 1 - i;
}

/**
 * Cut a subpath at the anchors `indices` (Illustrator's Cut Path at Selected Anchor Points).
 *
 * A closed subpath opens at the first of them and is then cut at the rest, so k anchors give
 * k open pieces. An open subpath is cut at each interior anchor; its two ends are skipped,
 * since a cut there divides nothing. Returns `null` when no listed anchor can be cut.
 */
export function cutSubpathAtAnchors(anchors: PathAnchor[], closed: boolean, indices: number[]): PathAnchor[][] | null {
    const n = anchors.length;
    const want = [...new Set(indices)].filter(i => i >= 0 && i < n).sort((a, b) => a - b);
    if (n < 2 || !want.length) return null;
    if (closed) {
        const k = want[0];
        const opened = cutSubpathAt(anchors, true, k, 0);
        if (!opened) return null;
        // Opening at k rotates the ring: original index j now sits at (j − k) mod n.
        const rest = want.slice(1).map(j => ({ seg: (j - k + n) % n, t: 0 }));
        return rest.length ? splitOpenSubpathAt(opened[0], rest) : opened;
    }
    const interior = want.filter(i => i > 0 && i < n - 1);
    if (!interior.length) return null;
    return splitOpenSubpathAt(anchors, interior.map(i => ({ seg: i, t: 0 })));
}

/** Which end of an open subpath an anchor index is, if either. */
export function endOf(i: number, n: number): 'start' | 'end' | null {
    if (i === 0) return 'start';
    if (i === n - 1) return 'end';
    return null;
}

/**
 * Join two ends with a straight segment, or merge them into one anchor when they already
 * meet (within `tolerance`). Returns one open subpath that runs through `a` then `b`:
 * `a` is turned so that the joined end is its last anchor, and `b` so it is its first.
 */
export function joinEnds(
    a: PathAnchor[], aEnd: 'start' | 'end',
    b: PathAnchor[], bEnd: 'start' | 'end',
    tolerance = 0.5,
): PathAnchor[] {
    const first = aEnd === 'end' ? a.map(clone) : reverseSubpath(a, false);
    const second = bEnd === 'start' ? b.map(clone) : reverseSubpath(b, false);
    const tail = first[first.length - 1], head = second[0];
    if (Math.hypot(tail.x - head.x, tail.y - head.y) <= tolerance) {
        // One anchor where two met: the curve arrives on the first path's handle and leaves
        // on the second's. A corner, because nothing says the two tangents line up.
        const merged: PathAnchor = { ...tail, kind: 'corner' };
        if (head.outX !== undefined || head.outY !== undefined) { merged.outX = head.outX; merged.outY = head.outY; }
        else { delete merged.outX; delete merged.outY; }
        return [...first.slice(0, -1), merged, ...second.slice(1)];
    }
    return [...first, ...second];
}

/**
 * Close an open subpath by joining its own two ends: merge them into one anchor if they meet,
 * otherwise the closing segment is a straight line (the renderer closes back to anchor 0).
 */
export function closeSubpath(anchors: PathAnchor[], tolerance = 0.5): PathAnchor[] {
    const out = anchors.map(clone);
    const first = out[0], last = out[out.length - 1];
    if (out.length > 2 && Math.hypot(first.x - last.x, first.y - last.y) <= tolerance) {
        const merged: PathAnchor = { ...first, kind: 'corner' };
        if (last.inX !== undefined || last.inY !== undefined) { merged.inX = last.inX; merged.inY = last.inY; }
        out[0] = merged;
        out.pop();
    } else {
        // The closing segment is straight: drop the stray handles that would bend it.
        delete out[out.length - 1].outX; delete out[out.length - 1].outY;
        delete out[0].inX; delete out[0].inY;
    }
    return out;
}

/** How Join meets two ends: a straight segment, or a corner where the ends' own lines cross. */
export type JoinStyle =
    | { kind: 'straight' }
    | { kind: 'extend' }
    | { kind: 'fillet'; radius: number }
    | { kind: 'chamfer'; distance: number };

type Pt = { x: number; y: number };
const has = (dx?: number, dy?: number) => (dx ?? 0) !== 0 || (dy ?? 0) !== 0;

/**
 * One end of a path, as seen from outside: the end anchor, the unit direction in which the
 * path would carry on past it (its tangent there), and whether the segment that reaches the
 * end is a straight line (so the end may slide back along it).
 */
interface End { at: PathAnchor; dir: Pt; straight: boolean; segLen: number }

/** `a` is the end anchor; `aHandle` its handle toward the path; `b` the next anchor in. */
function endOfPath(a: PathAnchor, hx: number | undefined, hy: number | undefined,
                   b: PathAnchor, bhx: number | undefined, bhy: number | undefined): End | null {
    // The tangent at the end points from the nearest control point toward the end.
    let c: Pt;
    if (has(hx, hy)) c = { x: a.x + (hx ?? 0), y: a.y + (hy ?? 0) };
    else if (has(bhx, bhy)) c = { x: b.x + (bhx ?? 0), y: b.y + (bhy ?? 0) };
    else c = b;
    const dx = a.x - c.x, dy = a.y - c.y, l = Math.hypot(dx, dy);
    if (l < 1e-9) return null;
    const straight = !has(hx, hy) && !has(bhx, bhy);
    return { at: a, dir: { x: dx / l, y: dy / l }, straight, segLen: Math.hypot(a.x - b.x, a.y - b.y) };
}

/**
 * The anchors that replace a path's tail anchor and the other's head anchor when the two are
 * joined in a corner (`extend`, `fillet`, `chamfer`): the two ends' tangent lines are carried
 * on until they cross. A straight end segment moves its end anchor to the new point, which also
 * trims it back if the lines cross inside it (as CAD's fillet does); a curved one keeps its end
 * and gets a straight piece added. Returns an error message when the ends cannot meet that way.
 */
function cornerBridge(tail: End, head: End, style: Exclude<JoinStyle, { kind: 'straight' }>): PathAnchor[] | string {
    const u1 = tail.dir, u2 = head.dir;
    const cross = u1.x * u2.y - u1.y * u2.x;
    if (Math.abs(cross) < 1e-6) return 'the two ends are parallel, so their lines never meet';
    // tail + s·u1 = head + t·u2
    const wx = head.at.x - tail.at.x, wy = head.at.y - tail.at.y;
    const s = (wx * u2.y - wy * u2.x) / cross;
    const t = (wx * u1.y - wy * u1.x) / cross;
    const eps = 1e-6;
    const back1 = tail.straight ? tail.segLen * 0.999 : 0, back2 = head.straight ? head.segLen * 0.999 : 0;
    if (s < -back1 - eps || t < -back2 - eps) return 'the ends point away from each other';
    const P = { x: tail.at.x + s * u1.x, y: tail.at.y + s * u1.y };

    // How far each side can be cut back from P: to the curved end, or along the straight segment.
    const room1 = s + back1, room2 = t + back2;
    let cut = 0;
    if (style.kind === 'chamfer') cut = Math.max(0, Math.min(style.distance, room1, room2));

    const at = (u: Pt, d: number): PathAnchor => ({ x: P.x - u.x * d, y: P.y - u.y * d, kind: 'corner' });
    const tailCleared: PathAnchor = { ...tail.at }; delete tailCleared.outX; delete tailCleared.outY;
    const headCleared: PathAnchor = { ...head.at }; delete headCleared.inX; delete headCleared.inY;
    const out: PathAnchor[] = [];
    // Tail side. A curved end stays; a straight one is replaced by the first new anchor.
    const firstNew = cut > 0 ? at(u1, cut) : at(u1, 0);
    if (!tail.straight) {
        out.push(tailCleared);
        if (Math.hypot(firstNew.x - tail.at.x, firstNew.y - tail.at.y) > eps) out.push(firstNew);
    } else {
        if (tail.at.inX !== undefined || tail.at.inY !== undefined) { firstNew.inX = tail.at.inX; firstNew.inY = tail.at.inY; }
        out.push(firstNew);
    }
    if (cut > 0) out.push(at(u2, cut));
    else if (style.kind === 'fillet' && style.radius > 0) out[out.length - 1].cornerRadius = style.radius;
    // Head side.
    if (!head.straight) {
        const last = out[out.length - 1];
        if (Math.hypot(last.x - head.at.x, last.y - head.at.y) > eps) out.push(headCleared);
        else { last.outX = head.at.outX; last.outY = head.at.outY; }
    } else {
        // The head anchor slides to the last new point (same line); keep its outgoing handle.
        const last = out[out.length - 1];
        if (head.at.outX !== undefined || head.at.outY !== undefined) { last.outX = head.at.outX; last.outY = head.at.outY; }
    }
    return out;
}

/** The tail (last anchor) of an open run, seen from outside. */
const tailEnd = (a: PathAnchor[]) => a.length < 2 ? null : endOfPath(a[a.length - 1], a[a.length - 1].inX, a[a.length - 1].inY, a[a.length - 2], a[a.length - 2].outX, a[a.length - 2].outY);
/** The head (first anchor) of an open run, seen from outside. */
const headEnd = (a: PathAnchor[]) => a.length < 2 ? null : endOfPath(a[0], a[0].outX, a[0].outY, a[1], a[1].inX, a[1].inY);

/**
 * `joinEnds` with a join style. `straight` is exactly `joinEnds`. The corner styles carry both
 * ends on along their tangents to where they cross: `extend` stops there, `fillet` rounds that
 * corner with a Live Corner of `radius` (editable afterwards), `chamfer` cuts it off `distance`
 * back along each side. Returns an error message when the ends cannot meet in a corner.
 */
export function joinEndsStyled(
    a: PathAnchor[], aEnd: 'start' | 'end',
    b: PathAnchor[], bEnd: 'start' | 'end',
    style: JoinStyle, tolerance = 0.5,
): PathAnchor[] | string {
    if (style.kind === 'straight') return joinEnds(a, aEnd, b, bEnd, tolerance);
    const first = aEnd === 'end' ? a.map(clone) : reverseSubpath(a, false);
    const second = bEnd === 'start' ? b.map(clone) : reverseSubpath(b, false);
    const te = tailEnd(first), he = headEnd(second);
    if (!te || !he) return 'each path needs at least two anchors';
    const bridge = cornerBridge(te, he, style);
    if (typeof bridge === 'string') return bridge;
    return [...first.slice(0, -1), ...bridge, ...second.slice(1)];
}

/** `closeSubpath` with a join style: the path's own two ends meet in a corner. */
export function closeSubpathStyled(anchors: PathAnchor[], style: JoinStyle, tolerance = 0.5): PathAnchor[] | string {
    if (style.kind === 'straight') return closeSubpath(anchors, tolerance);
    if (anchors.length < 3) return 'a path needs at least three anchors to close in a corner';
    const a = anchors.map(clone);
    const te = tailEnd(a), he = headEnd(a);
    if (!te || !he) return 'a path needs at least two anchors';
    const bridge = cornerBridge(te, he, style);
    if (typeof bridge === 'string') return bridge;
    // The ring runs [a1 … a(n-2)] then the bridge, which ends where a0 was.
    return [...a.slice(1, -1), ...bridge];
}
