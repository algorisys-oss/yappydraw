/**
 * Operations on the SEGMENTS between selected nodes: make them straight lines or curves,
 * add a node in the middle of each, or delete them. A segment counts as selected when both
 * of its end nodes are (Inkscape's rule). Pure: anchors in, anchors out.
 *
 * Segment `s` runs from anchor `s` to anchor `s + 1`; on a closed subpath the last one,
 * `n − 1`, runs back to anchor 0.
 */
import type { PathAnchor } from '../types';
import { splitSegmentAt } from './path-cut';

export interface Sub { anchors: PathAnchor[]; closed: boolean }

const hasOut = (a: PathAnchor) => a.outX !== undefined || a.outY !== undefined;
const hasIn = (a: PathAnchor) => a.inX !== undefined || a.inY !== undefined;
export const segmentCount = (sp: Sub) => (sp.closed ? sp.anchors.length : Math.max(0, sp.anchors.length - 1));
const next = (sp: Sub, s: number) => (s + 1) % sp.anchors.length;

/** The segments whose two end nodes are both in `sel` (anchor indices), in order. */
export function selectedSegments(sp: Sub, sel: Set<number>): number[] {
    const out: number[] = [];
    if (sp.anchors.length < 2) return out;
    for (let s = 0; s < segmentCount(sp); s++) if (sel.has(s) && sel.has(next(sp, s))) out.push(s);
    return out;
}

/** Make the segments straight: their handles go, and their two ends become corners. */
export function segmentsToLine(sp: Sub, segs: number[]): boolean {
    let changed = false;
    for (const s of segs) {
        const a = sp.anchors[s], b = sp.anchors[next(sp, s)];
        if (!hasOut(a) && !hasIn(b)) continue;
        delete a.outX; delete a.outY; delete b.inX; delete b.inY;
        a.kind = 'corner'; b.kind = 'corner';
        changed = true;
    }
    return changed;
}

/**
 * Make straight segments curves with their handles at thirds, so they look the same until a
 * handle is dragged. Segments that already curve are left alone.
 */
export function segmentsToCurve(sp: Sub, segs: number[]): boolean {
    let changed = false;
    for (const s of segs) {
        const a = sp.anchors[s], b = sp.anchors[next(sp, s)];
        if (hasOut(a) || hasIn(b)) continue;
        const dx = (b.x - a.x) / 3, dy = (b.y - a.y) / 3;
        a.outX = dx; a.outY = dy; b.inX = -dx; b.inY = -dy;
        changed = true;
    }
    return changed;
}

/**
 * A node in the middle of each segment (exact: the outline does not move). Returns the new
 * anchor list and the indices to keep selected: the old selected nodes and the new ones, so
 * pressing again halves the same segments again.
 */
export function addNodesToSegments(sp: Sub, segs: number[], sel: Set<number>): { anchors: PathAnchor[]; selected: number[] } {
    const split = new Set(segs);
    const n = sp.anchors.length;
    const work = sp.anchors.map(a => ({ ...a }));
    const out: PathAnchor[] = [];
    const selected: number[] = [];
    for (let i = 0; i < n; i++) {
        out.push(work[i]);
        if (sel.has(i)) selected.push(out.length - 1);
        if (split.has(i)) {
            // splitSegmentAt shortens work[i].out and work[next].in in place (same objects).
            out.push(splitSegmentAt(work[i], work[(i + 1) % n], 0.5));
            selected.push(out.length - 1);
        }
    }
    return { anchors: out, selected };
}

/**
 * Delete the segments; their nodes stay. An open subpath splits there (or loses its end), a
 * closed one opens there. Pieces left with no segment (a lone node) are dropped. The handles
 * that pointed into a deleted segment go too.
 */
export function deleteSegments(sp: Sub, segs: number[]): Sub[] {
    const del = new Set(segs.filter(s => s >= 0 && s < segmentCount(sp)));
    if (del.size === 0) return [{ anchors: sp.anchors.map(a => ({ ...a })), closed: sp.closed }];
    const n = sp.anchors.length;
    // Walk the anchors in order as an open chain. A closed subpath is opened at its first
    // deleted segment, so the walk starts just after it and that segment is the one not walked.
    const start = sp.closed ? (Math.min(...del) + 1) % n : 0;
    const order = Array.from({ length: n }, (_, k) => (start + k) % n);
    const pieces: Sub[] = [];
    let run: PathAnchor[] = [];
    const flush = () => {
        if (run.length >= 2) {
            const first = run[0], last = run[run.length - 1];
            delete first.inX; delete first.inY; delete last.outX; delete last.outY;
            pieces.push({ anchors: run, closed: false });
        }
        run = [];
    };
    for (let k = 0; k < n; k++) {
        const i = order[k];
        run.push({ ...sp.anchors[i] });
        const isLast = k === n - 1;
        if (isLast || del.has(i)) flush();
    }
    return pieces;
}
