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
