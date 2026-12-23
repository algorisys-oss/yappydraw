/**
 * node-editing — operations over a *set* of path anchors.
 *
 * The existing per-anchor helpers in `selection-handler` (convertPathAnchor,
 * deletePathAnchor, insertPathAnchorAt) each act on one `path-anchor-{sub}-{i}` handle,
 * which is all the Selection tool's modifier bindings ever needed. The Node tool selects
 * many anchors at once, so these apply the same edits across a selection — grouped into
 * ONE history entry and ONE write per element, which per-anchor calls in a loop could
 * not give you.
 *
 * Anchor coordinates are element-origin relative (0..width / 0..height), matching
 * `editableSubpaths`; callers converting from world must subtract the element's x/y.
 */

import { store, setStore, pushToHistory, bumpDirtyRevision, withCommandHistory, deleteElements } from '../store/app-store';
import { editableSubpaths, writeEditableSubpaths, findClosestPathSegment, type EditSub } from './tool-handlers/selection-handler';
import { bendSegment } from './segment-bend';
import { setAnchorHandle } from './anchor-handle';
import { arrowNudge } from './nudge';
import { selectedSegments, segmentsToLine, segmentsToCurve, addNodesToSegments, deleteSegments } from './segment-ops';
import { transformAnchor, frameOf, flipFrame, type Affine, type Frame } from './node-transform';

/** One anchor, addressed across the whole document. */
export interface NodeRef { id: string; sub: number; i: number }

export const sameNode = (a: NodeRef, b: NodeRef) => a.id === b.id && a.sub === b.sub && a.i === b.i;

export const isNodeSelected = (ref: NodeRef) => store.nodeSelection.some(n => sameNode(n, ref));

export const setNodeSelection = (refs: NodeRef[]) => setStore('nodeSelection', refs);

export const clearNodeSelection = () => setStore('nodeSelection', []);

/**
 * The anchor command a key asks for in the Node tool, if any. Shared by the Node tool's own
 * listener and the app-wide one, which runs FIRST (both are window capture listeners, and the
 * app's is registered earlier) and would otherwise read Shift+B as B, the Bezier tool, and
 * leave the Node tool before it saw the key.
 *  - Shift+B: Cut Path at Selected Anchors (Inkscape's Break Path).
 *  - Shift+J or Ctrl/Cmd+J with exactly two anchors: Join them (Inkscape / Illustrator).
 */
export const nodeToolKeyCommand = (e: KeyboardEvent): 'cut' | 'join' | 'flipH' | 'flipV' | 'toLine' | 'toCurve' | 'addNodes' | null => {
    if (!store.nodeToolActive || store.nodeSelection.length === 0 || e.altKey) return null;
    const mod = e.ctrlKey || e.metaKey;
    if (e.code === 'KeyB' && e.shiftKey && !mod) return 'cut';
    // Shift+H / Shift+V flip the selected nodes, as they flip a selected shape elsewhere.
    if (e.shiftKey && !mod && store.nodeSelection.length >= 2 && (e.code === 'KeyH' || e.code === 'KeyV')) return e.code === 'KeyH' ? 'flipH' : 'flipV';
    // With a segment selected (both its ends): Shift+L line, Shift+U curve, + a node in the
    // middle. Otherwise these keys keep their usual meaning (Shift+L picks the Lasso).
    if (!mod && store.nodeSelection.length >= 2 && ((e.shiftKey && (e.code === 'KeyL' || e.code === 'KeyU')) || e.key === '+' || e.code === 'NumpadAdd')
        && selectedSegmentCount() > 0) {
        return e.code === 'KeyL' ? 'toLine' : e.code === 'KeyU' ? 'toCurve' : 'addNodes';
    }
    if (e.code === 'KeyJ' && store.nodeSelection.length === 2 && ((e.shiftKey && !mod) || (mod && !e.shiftKey))) return 'join';
    return null;
};

/** The selected node indices, by element and subpath. */
const selectionBySub = (): Map<string, Map<number, Set<number>>> => {
    const m = new Map<string, Map<number, Set<number>>>();
    for (const r of store.nodeSelection) {
        let subs = m.get(r.id);
        if (!subs) m.set(r.id, (subs = new Map()));
        let set = subs.get(r.sub);
        if (!set) subs.set(r.sub, (set = new Set()));
        set.add(r.i);
    }
    return m;
};

/** How many segments have both their ends selected (what the segment commands act on). */
export const selectedSegmentCount = (): number => {
    let n = 0;
    for (const [id, subs] of selectionBySub()) {
        const el = store.elements.find(e => e.id === id);
        if (!el) continue;
        const sps = editableSubpaths(el);
        for (const [sub, sel] of subs) if (sps[sub]) n += selectedSegments(sps[sub], sel).length;
    }
    return n;
};

/** Make the selected segments straight lines ('line') or curves ('curve'). One undo step. */
export const setSelectedSegmentsKind = (kind: 'line' | 'curve'): boolean => {
    const writes: { id: string; x: number; y: number; subs: EditSub[] }[] = [];
    for (const [id, subs] of selectionBySub()) {
        const el = store.elements.find(e => e.id === id);
        if (!el) continue;
        const sps = editableSubpaths(el);
        let changed = false;
        for (const [sub, sel] of subs) {
            const sp = sps[sub];
            if (!sp) continue;
            const segs = selectedSegments(sp, sel);
            if (kind === 'line' ? segmentsToLine(sp, segs) : segmentsToCurve(sp, segs)) changed = true;
        }
        if (changed) writes.push({ id, x: el.x, y: el.y, subs: sps });
    }
    if (writes.length === 0) return false;
    pushToHistory();
    for (const w of writes) writeEditableSubpaths(w.id, w.x, w.y, w.subs);
    bumpDirtyRevision();
    return true;
};

/**
 * A node in the middle of each selected segment. The new nodes join the selection, so doing
 * it again halves the same stretch again (a square with every node selected: 4, 8, 16 nodes).
 */
export const addNodesToSelectedSegments = (): boolean => {
    const writes: { id: string; x: number; y: number; subs: EditSub[] }[] = [];
    const nextSel: NodeRef[] = [];
    for (const [id, subs] of selectionBySub()) {
        const el = store.elements.find(e => e.id === id);
        if (!el) continue;
        const sps = editableSubpaths(el);
        let changed = false;
        for (const [sub, sel] of subs) {
            const sp = sps[sub];
            if (!sp) continue;
            const segs = selectedSegments(sp, sel);
            if (segs.length === 0) { for (const i of sel) nextSel.push({ id, sub, i }); continue; }
            const r = addNodesToSegments(sp, segs, sel);
            sp.anchors = r.anchors;
            for (const i of r.selected) nextSel.push({ id, sub, i });
            changed = true;
        }
        if (changed) writes.push({ id, x: el.x, y: el.y, subs: sps });
    }
    if (writes.length === 0) return false;
    pushToHistory();
    for (const w of writes) writeEditableSubpaths(w.id, w.x, w.y, w.subs);
    setStore('nodeSelection', nextSel);
    bumpDirtyRevision();
    return true;
};

/**
 * Delete the selected segments; their nodes stay. An open path splits there, a closed one
 * opens there, and a path left with no segment at all is deleted. One undo step.
 */
export const deleteSelectedSegments = (): boolean => {
    const writes: { id: string; x: number; y: number; subs: EditSub[] }[] = [];
    const gone: string[] = [];
    for (const [id, subs] of selectionBySub()) {
        const el = store.elements.find(e => e.id === id);
        if (!el) continue;
        const sps = editableSubpaths(el);
        let changed = false;
        const out: EditSub[] = [];
        sps.forEach((sp, sub) => {
            const sel = subs.get(sub);
            const segs = sel ? selectedSegments(sp, sel) : [];
            if (segs.length === 0) { out.push(sp); return; }
            changed = true;
            out.push(...deleteSegments(sp, segs));
        });
        if (!changed) continue;
        if (out.length === 0) gone.push(id); else writes.push({ id, x: el.x, y: el.y, subs: out });
    }
    if (writes.length === 0 && gone.length === 0) return false;
    withCommandHistory('Delete Segment', () => {
        pushToHistory();
        for (const w of writes) writeEditableSubpaths(w.id, w.x, w.y, w.subs);
        if (gone.length) deleteElements(gone);
        setStore('nodeSelection', []);
    });
    bumpDirtyRevision();
    return true;
};

/** The box round the selected nodes (world), or null with fewer than two. */
export const selectedNodesFrame = (): Frame | null => {
    if (store.nodeSelection.length < 2) return null;
    const pts: { x: number; y: number }[] = [];
    for (const ref of store.nodeSelection) {
        const el = store.elements.find(e => e.id === ref.id);
        const a = el ? editableSubpaths(el)[ref.sub]?.anchors[ref.i] : undefined;
        if (el && a) pts.push({ x: el.x + a.x, y: el.y + a.y });
    }
    return pts.length >= 2 ? frameOf(pts) : null;
};

/** Transform every selected node (and its handles) by `m`, world coordinates. */
export const transformSelectedNodes = (m: Affine, record = true): boolean =>
    editSelected(store.nodeSelection, (a, _sp, ref) => {
        const el = store.elements.find(e => e.id === ref.id)!;
        transformAnchor(a, el.x, el.y, m);
    }, record);

/** Flip the selected nodes about their middle (two or more nodes). */
export const flipSelectedNodes = (dir: 'h' | 'v'): boolean => {
    const f = selectedNodesFrame();
    return f ? transformSelectedNodes(flipFrame(f, dir)) : false;
};

/** The selected nodes' paths as they are now: a drag transforms from this, not cumulatively. */
export interface NodeTransformBase { refs: NodeRef[]; els: Map<string, { x: number; y: number; subs: EditSub[] }> }
export const snapshotSelectedNodes = (): NodeTransformBase => {
    const els = new Map<string, { x: number; y: number; subs: EditSub[] }>();
    for (const ref of store.nodeSelection) {
        if (els.has(ref.id)) continue;
        const el = store.elements.find(e => e.id === ref.id);
        if (el) els.set(ref.id, { x: el.x, y: el.y, subs: editableSubpaths(el) });
    }
    return { refs: [...store.nodeSelection], els };
};
/** Write `base` transformed by `m`: the selected nodes move, the rest of each path stays. */
export const transformNodesFrom = (base: NodeTransformBase, m: Affine): void => {
    for (const [id, b] of base.els) {
        const subs: EditSub[] = b.subs.map(sp => ({ closed: sp.closed, anchors: sp.anchors.map(a => ({ ...a })) }));
        for (const ref of base.refs) {
            if (ref.id !== id) continue;
            const a = subs[ref.sub]?.anchors[ref.i];
            if (a) transformAnchor(a, b.x, b.y, m);
        }
        writeEditableSubpaths(id, b.x, b.y, subs);
    }
    bumpDirtyRevision();
};

/**
 * Arrow keys in the Node tool with anchors selected: the move for the selected anchors (the
 * same steps as moving a shape, Settings → Input), or null when the arrows are not the Node
 * tool's (no anchors picked: they move the shape as usual).
 */
export const nodeNudgeKey = (e: KeyboardEvent): { dx: number; dy: number } | null =>
    store.nodeToolActive && store.nodeSelection.length > 0 ? arrowNudge(e, store.globalSettings) : null;

/** Shift-click semantics: add when absent, remove when present. */
export const toggleNodeInSelection = (ref: NodeRef) => {
    setStore('nodeSelection', prev =>
        prev.some(n => sameNode(n, ref)) ? prev.filter(n => !sameNode(n, ref)) : [...prev, ref]);
};

/** Group a flat NodeRef list by element, so each element is written exactly once. */
const byElement = (refs: NodeRef[]): Map<string, NodeRef[]> => {
    const m = new Map<string, NodeRef[]>();
    for (const r of refs) {
        const list = m.get(r.id);
        if (list) list.push(r); else m.set(r.id, [r]);
    }
    return m;
};

/**
 * Apply `mutate` to every selected anchor, one write per element.
 *
 * `mutate` receives the anchor object to edit in place, plus its subpath — deleting is
 * handled by the caller instead (indices shift), see deleteSelectedNodes.
 */
function editSelected(
    refs: NodeRef[],
    mutate: (anchor: any, sub: EditSub, ref: NodeRef) => void,
    record = true,
): boolean {
    if (refs.length === 0) return false;
    let changed = false;
    if (record) pushToHistory();

    for (const [id, group] of byElement(refs)) {
        const el = store.elements.find(e => e.id === id);
        if (!el) continue;
        const subs = editableSubpaths(el);
        if (subs.length === 0) continue;

        let touched = false;
        for (const ref of group) {
            const sp = subs[ref.sub];
            if (!sp) continue;
            const anchor = sp.anchors[ref.i];
            if (!anchor) continue;
            mutate(anchor, sp, ref);
            touched = true;
        }
        if (touched) {
            writeEditableSubpaths(id, el.x, el.y, subs);
            changed = true;
        }
    }

    if (changed) bumpDirtyRevision();
    return changed;
}

/**
 * Move every selected anchor by the same delta (element-origin units).
 *
 * `record` is false while a drag is in flight — the caller pushes history once at
 * pointer-down so the whole drag is a single undo step.
 */
export const moveSelectedNodes = (dx: number, dy: number, record = false): boolean =>
    editSelected(store.nodeSelection, (a) => { a.x += dx; a.y += dy; }, record);

/**
 * Make every selected anchor a corner (handles dropped) or smooth (handles derived from
 * its neighbours, mirrored so the curve passes through cleanly).
 */
export const setSelectedNodesKind = (kind: 'corner' | 'smooth'): boolean =>
    editSelected(store.nodeSelection, (a, sp, ref) => {
        if (kind === 'corner') {
            delete a.inX; delete a.inY; delete a.outX; delete a.outY;
            a.kind = 'corner';
            return;
        }
        const anchors = sp.anchors;
        const n = anchors.length;
        // Wrap on a closed subpath; clamp on an open one so the ends stay put.
        const prev = sp.closed ? anchors[(ref.i - 1 + n) % n] : anchors[Math.max(0, ref.i - 1)];
        const next = sp.closed ? anchors[(ref.i + 1) % n] : anchors[Math.min(n - 1, ref.i + 1)];
        let tx = next.x - prev.x, ty = next.y - prev.y;
        const len = Math.hypot(tx, ty) || 1;
        tx /= len; ty /= len;
        const dOut = Math.hypot(next.x - a.x, next.y - a.y) / 3 || 20;
        const dIn = Math.hypot(a.x - prev.x, a.y - prev.y) / 3 || 20;
        a.outX = tx * dOut; a.outY = ty * dOut;
        a.inX = -tx * dIn; a.inY = -ty * dIn;
        a.kind = 'smooth';
    });

/**
 * Delete every selected anchor. Handled separately from editSelected because removing
 * shifts the indices of everything after it: each subpath's victims are collected and
 * spliced highest-index-first so the earlier indices stay valid.
 *
 * A subpath is never reduced below 2 anchors — it would stop being a path.
 */
export const deleteSelectedNodes = (): boolean => {
    const refs = store.nodeSelection;
    if (refs.length === 0) return false;

    let changed = false;
    pushToHistory();

    for (const [id, group] of byElement(refs)) {
        const el = store.elements.find(e => e.id === id);
        if (!el) continue;
        const subs = editableSubpaths(el);
        if (subs.length === 0) continue;

        // Victims per subpath, descending, so a splice never invalidates a later index.
        const perSub = new Map<number, number[]>();
        for (const r of group) {
            if (!subs[r.sub]) continue;
            const list = perSub.get(r.sub);
            if (list) list.push(r.i); else perSub.set(r.sub, [r.i]);
        }

        let touched = false;
        for (const [subIdx, indices] of perSub) {
            const anchors = subs[subIdx].anchors;
            const unique = [...new Set(indices)].sort((a, b) => b - a);
            // Keep at least 2 — drop the lowest-index victims first if we'd go under.
            const removable = unique.slice(0, Math.max(0, anchors.length - 2));
            for (const i of removable) {
                if (i >= 0 && i < anchors.length) { anchors.splice(i, 1); touched = true; }
            }
        }
        if (touched) { writeEditableSubpaths(id, el.x, el.y, subs); changed = true; }
    }

    if (changed) { clearNodeSelection(); bumpDirtyRevision(); }
    return changed;
};

/** Every anchor of every path in the current element selection, in document order. */
export const allNodesOfSelection = (): NodeRef[] => {
    const out: NodeRef[] = [];
    for (const id of store.selection) {
        const el = store.elements.find(e => e.id === id);
        if (!el) continue;
        editableSubpaths(el).forEach((sp, sub) =>
            sp.anchors.forEach((_a, i) => out.push({ id, sub, i })));
    }
    return out;
};

/**
 * Anchors of the selected paths, with their positions in WORLD space — what the overlay
 * draws and hit-tests against.
 */
export const selectedPathNodes = (): { ref: NodeRef; x: number; y: number; kind: string }[] => {
    const out: { ref: NodeRef; x: number; y: number; kind: string }[] = [];
    for (const id of store.selection) {
        const el = store.elements.find(e => e.id === id);
        if (!el) continue;
        editableSubpaths(el).forEach((sp, sub) => sp.anchors.forEach((a, i) => {
            out.push({ ref: { id, sub, i }, x: el.x + a.x, y: el.y + a.y, kind: a.kind ?? 'corner' });
        }));
    }
    return out;
};

/** A Bézier handle: which side of which anchor. */
export interface HandleRef { ref: NodeRef; which: 'in' | 'out' }

/**
 * Handles of the *selected* anchors, in world space, with the anchor they belong to.
 *
 * Only selected anchors, deliberately: showing every handle on a busy path is noise,
 * and it is what Inkscape's node tool does.
 */
export const selectedNodeHandles = (): {
    h: HandleRef; x: number; y: number; ax: number; ay: number;
}[] => {
    const out: { h: HandleRef; x: number; y: number; ax: number; ay: number }[] = [];
    for (const ref of store.nodeSelection) {
        const el = store.elements.find(e => e.id === ref.id);
        if (!el) continue;
        const sp = editableSubpaths(el)[ref.sub];
        const a = sp?.anchors[ref.i];
        if (!a) continue;
        const ax = el.x + a.x, ay = el.y + a.y;
        if (a.inX !== undefined || a.inY !== undefined) {
            out.push({ h: { ref, which: 'in' }, x: ax + (a.inX ?? 0), y: ay + (a.inY ?? 0), ax, ay });
        }
        if (a.outX !== undefined || a.outY !== undefined) {
            out.push({ h: { ref, which: 'out' }, x: ax + (a.outX ?? 0), y: ay + (a.outY ?? 0), ax, ay });
        }
    }
    return out;
};

/**
 * Drag one Bézier handle to a world point.
 *
 * On a `smooth` anchor the opposite handle is mirrored — kept opposite in direction and
 * unchanged in length — which is what makes the node smooth. Hold Alt to break that (pass
 * `mirror: false`) and the two sides move independently, as a cusp would.
 *
 * Breaking is *permanent*, not just for the duration of the drag: the anchor is demoted to
 * `corner`. Otherwise it stays `smooth`, and the very next drag without Alt re-mirrors and
 * snaps the handle you just broke back into line — the break would never survive being let
 * go of. Illustrator's Convert Anchor Point does the same demotion. Geometry is untouched
 * (`anchorsToPathData` emits a curve from the handles regardless of `kind`), so only the
 * mirroring rule and the node's shape in the overlay change.
 */
export const moveNodeHandle = (
    h: HandleRef, wx: number, wy: number, mirror = true, record = false,
): boolean => {
    const el = store.elements.find(e => e.id === h.ref.id);
    if (!el) return false;
    const subs = editableSubpaths(el);
    const sp = subs[h.ref.sub];
    const a = sp?.anchors[h.ref.i];
    if (!a) return false;

    if (record) pushToHistory();

    setAnchorHandle(a, h.which, wx - (el.x + a.x), wy - (el.y + a.y), { breakPair: !mirror });

    writeEditableSubpaths(h.ref.id, el.x, el.y, subs);
    bumpDirtyRevision();
    return true;
};

/** A segment grabbed for bending: which one, where along it, and the path as it was at the press. */
export interface SegmentGrab {
    id: string; sub: number; seg: number; t: number;
    baseX: number; baseY: number; base: EditSub[];
}

/**
 * The segment of a selected path under a world point, or null. `tol` is in world units.
 * Snapshots the path, so a drag can always be computed from where it started.
 */
export const segmentAt = (wx: number, wy: number, tol: number): SegmentGrab | null => {
    for (let k = store.selection.length - 1; k >= 0; k--) {
        const el = store.elements.find(e => e.id === store.selection[k]);
        if (!el || el.locked) continue;
        const subs = editableSubpaths(el);
        if (!subs.length) continue;
        const hit = findClosestPathSegment(el, subs, wx, wy, tol);
        if (hit) return { id: el.id, sub: hit.sub, seg: hit.seg, t: hit.t, baseX: el.x, baseY: el.y, base: subs };
    }
    return null;
};

/**
 * Bend the grabbed segment so the point that was under the pointer moves by (dx, dy) from
 * where it was at the press. The two end anchors stay put; their handles on this segment
 * move (Inkscape's weighting, see segment-bend.ts). A smooth anchor keeps its other handle in
 * line, so the curve stays smooth through it. No history: the caller pushes once per drag.
 */
export const bendGrabbedSegment = (g: SegmentGrab, dx: number, dy: number): boolean => {
    const subs: EditSub[] = g.base.map(sp => ({ closed: sp.closed, anchors: sp.anchors.map(a => ({ ...a })) }));
    const sp = subs[g.sub];
    if (!sp) return false;
    const n = sp.anchors.length;
    const a = sp.anchors[g.seg], b = sp.anchors[(g.seg + 1) % n];
    if (!a || !b || a === b) return false;
    const p0 = { x: a.x, y: a.y }, p3 = { x: b.x, y: b.y };
    const p1 = { x: a.x + (a.outX ?? 0), y: a.y + (a.outY ?? 0) };
    const p2 = { x: b.x + (b.inX ?? 0), y: b.y + (b.inY ?? 0) };
    const r = bendSegment(p0, p1, p2, p3, g.t, dx, dy);
    setAnchorHandle(a, 'out', r.p1.x - a.x, r.p1.y - a.y);
    setAnchorHandle(b, 'in', r.p2.x - b.x, r.p2.y - b.y);
    writeEditableSubpaths(g.id, g.baseX, g.baseY, subs);
    bumpDirtyRevision();
    return true;
};
