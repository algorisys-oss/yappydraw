/**
 * Segment Delete on the live document: click a stretch of a path to remove it as far as the
 * crossings at its ends, or drag a box to remove every stretch it touches (TraceDraw's virtual
 * segment delete). The geometry is in `utils/segment-delete.ts`.
 *
 * Targets: paths and the basic closed shapes (which become paths when they lose a stretch).
 * Cutters: every visible object on a visible layer, the target's other subpaths, and itself.
 * A target with nothing left is deleted. One undo step per click or drag.
 */
import { store, pushToHistory, isLayerVisible, isLayerLocked, localSubpaths, drawnSubpaths, pieceFromSubpaths, replaceElementsPreservingOrder } from './app-store';
import { crossingsOf, stretches, stretchAt, removeStretches, locate, stretchPolyline, polylineTouchesRect, polylinesCross, flatten, type Pt } from '../utils/segment-delete';
import type { CutSubpath } from '../utils/path-cut';
import type { DrawingElement } from '../types';

/** Element types a stretch can be removed from: paths, lines and strokes, and the basic shapes
 *  (which have nothing inside them that a bare path would lose). */
export const SEGMENT_DELETE_TYPES = new Set<string>([
    'path', 'line', 'arrow', 'polyline', 'bezier', 'fineliner', 'capsule', 'rectangle', 'circle', 'diamond', 'triangle', 'rightTriangle', 'polygon', 'star', 'hexagon',
    'octagon', 'pentagon', 'septagon', 'parallelogram', 'trapezoid', 'burst', 'heart', 'cross', 'cloud',
]);

/** Not outlines: a text or picture box does not cut what runs past it. */
const NOT_CUTTERS = new Set<string>(['text', 'richtext', 'image', 'video', 'laser', 'eraser', 'stickyNote', 'codeBlock', 'qrCode', 'table', 'chart']);
const shown = (el: DrawingElement) => el.visible !== false && isLayerVisible(el.layerId!);
const editable = (el: DrawingElement) => shown(el) && !el.locked && !isLayerLocked(el.layerId!) && SEGMENT_DELETE_TYPES.has(el.type);

const boxOf = (pts: Pt[]) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of pts) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
    return { x0, y0, x1, y1 };
};
const meets = (a: ReturnType<typeof boxOf>, b: ReturnType<typeof boxOf>, pad = 1) =>
    a.x0 <= b.x1 + pad && b.x0 <= a.x1 + pad && a.y0 <= b.y1 + pad && b.y0 <= a.y1 + pad;

/** Drawn outlines of every visible object, as world polylines, worked out once per gesture. */
function outlineCache() {
    const cache = new Map<string, { polys: Pt[][]; box: ReturnType<typeof boxOf> } | null>();
    return (el: DrawingElement) => {
        if (cache.has(el.id)) return cache.get(el.id)!;
        let polys: Pt[][] = [];
        if (!NOT_CUTTERS.has(el.type)) {
            try { polys = drawnSubpaths(el).map(sp => flatten(sp).map(p => ({ x: p.x, y: p.y }))); } catch { polys = []; }
        }
        const all = polys.flat();
        const v = all.length >= 2 ? { polys, box: boxOf(all) } : null;
        cache.set(el.id, v);
        return v;
    };
}

interface Target { el: DrawingElement; local: CutSubpath[]; drawn: CutSubpath[]; crossings: number[][] }

/** The target's subpaths with their crossings against everything else that is shown. */
function prepare(el: DrawingElement, outlines: ReturnType<typeof outlineCache>): Target | null {
    const local = localSubpaths(el);
    if (!local.length) return null;
    const drawn = drawnSubpaths(el, local);
    const box = boxOf(drawn.flatMap(sp => flatten(sp)));
    const cutters: Pt[][] = [];
    for (const other of store.elements) {
        if (other.id === el.id || !shown(other)) continue;
        const o = outlines(other);
        if (o && meets(o.box, box)) cutters.push(...o.polys);
    }
    return { el, local, drawn, crossings: drawn.map((_, i) => crossingsOf(drawn, i, cutters)) };
}

/** Write a target back without the stretches in `remove` (per subpath). Returns whether it changed. */
function apply(t: Target, remove: Map<number, Set<number>>): DrawingElement | null | 'unchanged' {
    let changed = false;
    const rings: CutSubpath[] = [];
    t.local.forEach((sp, i) => {
        const r = remove.get(i);
        if (!r || r.size === 0) { rings.push(sp); return; }
        changed = true;
        rings.push(...removeStretches(sp, t.crossings[i], r));
    });
    if (!changed) return 'unchanged';
    if (rings.length === 0) return null;
    const next = pieceFromSubpaths(t.el, rings, new Set(store.elements.map(e => e.id)));
    // It is the same object with less of it: it keeps its id, so its name, links and any
    // reference to it survive (a shape that became a path keeps its id too).
    return next ? { ...next, id: t.el.id } : null;
}

function commit(results: { id: string; next: DrawingElement | null }[]): number {
    if (results.length === 0) return 0;
    pushToHistory();
    for (const r of results) replaceElementsPreservingOrder([r.id], r.next ? [r.next] : []);
    return results.length;
}

/** The nearest editable outline to `p` within `tolerance` (world), the topmost of equals. */
function pick(p: Pt, tolerance: number): { el: DrawingElement; sub: number; s: number } | null {
    let best: { el: DrawingElement; sub: number; s: number; d: number } | null = null;
    for (let i = store.elements.length - 1; i >= 0; i--) {
        const el = store.elements[i];
        if (!editable(el)) continue;
        let drawn: CutSubpath[];
        try { drawn = drawnSubpaths(el); } catch { continue; }
        if (!drawn.length) continue;
        const hit = locate(drawn, p);
        if (hit && hit.distance <= tolerance && (!best || hit.distance < best.d - 1e-9)) best = { el, sub: hit.sub, s: hit.s, d: hit.distance };
    }
    return best;
}

/** The stretch a click at `p` would remove, as a world polyline (the hover preview), or null. */
export function segmentDeletePreview(p: Pt, tolerance: number): Pt[] | null {
    const hit = pick(p, tolerance);
    if (!hit) return null;
    const t = prepare(hit.el, outlineCache());
    if (!t) return null;
    const sp = t.drawn[hit.sub], c = t.crossings[hit.sub];
    const [a, b] = stretches(sp, c)[stretchAt(sp, c, hit.s)];
    return stretchPolyline(sp, a, b);
}

/** Remove the stretch under `p`. Returns how many objects changed (0 or 1). */
export function segmentDeleteAt(p: Pt, tolerance: number): number {
    const hit = pick(p, tolerance);
    if (!hit) return 0;
    const t = prepare(hit.el, outlineCache());
    if (!t) return 0;
    const i = stretchAt(t.drawn[hit.sub], t.crossings[hit.sub], hit.s);
    const next = apply(t, new Map([[hit.sub, new Set([i])]]));
    if (next === 'unchanged') return 0;
    return commit([{ id: hit.el.id, next }]);
}

/**
 * Remove every stretch that `hits` says yes to, on all editable objects near `near`, at once.
 * All crossings are found before anything changes, so one stretch's removal does not move
 * another's ends. Returns how many objects changed.
 */
function removeWhere(near: { x0: number; y0: number; x1: number; y1: number }, hits: (stretch: Pt[]) => boolean): number {
    const outlines = outlineCache();
    const results: { id: string; next: DrawingElement | null }[] = [];
    for (const el of store.elements) {
        if (!editable(el)) continue;
        const o = outlines(el);
        if (!o || !meets(o.box, near, 0)) continue;
        const t = prepare(el, outlines);
        if (!t) continue;
        const remove = new Map<number, Set<number>>();
        t.drawn.forEach((sp, i) => {
            stretches(sp, t.crossings[i]).forEach(([a, b], k) => {
                if (hits(stretchPolyline(sp, a, b))) (remove.get(i) ?? remove.set(i, new Set()).get(i)!).add(k);
            });
        });
        const next = apply(t, remove);
        if (next !== 'unchanged') results.push({ id: el.id, next });
    }
    return commit(results);
}

/** Remove every stretch the box touches (any part inside it, or crossing its edges). */
export function segmentDeleteInRect(r: { x0: number; y0: number; x1: number; y1: number }): number {
    return removeWhere(r, poly => polylineTouchesRect(poly, r));
}

/** Remove every stretch a freehand stroke (world points) crosses. */
export function segmentDeleteAlongStroke(stroke: Pt[]): number {
    if (stroke.length < 2) return 0;
    return removeWhere(boxOf(stroke), poly => polylinesCross(poly, stroke));
}
