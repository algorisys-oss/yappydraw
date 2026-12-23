import { currentJoinStyle } from "../utils/join-style";
import { Show, For, createSignal, createMemo, onMount, onCleanup } from 'solid-js';
import { store, setStore, toggleNodeTool, pushToHistory, moveSelectedElements, recordTransform, isLayerVisible, isLayerLocked, cutPathAtSelectedAnchors, joinSelectedAnchors, setPathCornerRadius, setPathCornerStyle } from '../store/app-store';
import { cornerFrame, cornerDepth, cornerSizeForDepth, maxCornerRadius, styleOf } from '../utils/path-corners';
import { editableSubpaths } from '../utils/tool-handlers/selection-handler';
import { t } from '../i18n';
import { recordRepeat } from '../store/repeat-record';
import type { CornerStyle } from '../types';
import { hitTestElement } from '../utils/hit-testing';
import type { DrawingElement } from '../types';
import {
    selectedPathNodes, setNodeSelection, toggleNodeInSelection, clearNodeSelection,
    isNodeSelected, moveSelectedNodes, deleteSelectedNodes,
    allNodesOfSelection, selectedNodeHandles, moveNodeHandle, nodeToolKeyCommand, nodeNudgeKey,
    selectedNodesFrame, snapshotSelectedNodes, transformNodesFrom, flipSelectedNodes, type NodeTransformBase,
    setSelectedSegmentsKind, addNodesToSelectedSegments,
    segmentAt, bendGrabbedSegment, type SegmentGrab,
    type NodeRef, type HandleRef,
} from '../utils/node-editing';
import { insertPathAnchorAt, convertPathAnchor, deletePathAnchor } from '../utils/tool-handlers/selection-handler';
import { worldToWindow, windowToWorld } from '../utils/overlay-transform';
import { snapDrawPoint, clearDrawSnapMarker } from '../utils/draw-snap-store';
import { nodeTransformMode } from '../store/node-transform-mode';
import { FRAME_HANDLES, handlePoint, scaleDrag, rotateDrag, type Frame, type FrameHandle } from '../utils/node-transform';
import './node-tool-overlay.css';

/**
 * Node tool — the mode that makes path editing visible.
 *
 * Everything here already existed as behaviour: anchors could be dragged, converted
 * (Alt-click), inserted (Alt-click a segment) and deleted (Ctrl-click) under the
 * Selection tool. None of it was discoverable, and all of it worked on exactly one
 * anchor. This shows every anchor, lets you select several — click, Shift-click, or
 * rubber-band — and applies the operations to the whole set from a visible toolbar.
 *
 * Selecting a non-path shape converts it to a path on entry, so "make this rectangle
 * curvy" is one click rather than a menu hunt.
 */
/** A corner widget: where it sits (world), the corner it belongs to, and how to read a drag. */
interface CornerRing {
    ref: NodeRef; style: CornerStyle; half: number; bis: { x: number; y: number }; size: number;
    ax: number; ay: number; x: number; y: number;
}
/** Screen px from the middle of the cut to the ring, so it never sits on the anchor. */
const RING_OFFSET = 14;
const RING_HIT = 7;
/** Past this many corners on one path, rings show only on picked anchors (TraceDraw: 32). */
const MAX_RINGS = 32;

export const NodeToolOverlay = () => {
    const [marquee, setMarquee] = createSignal<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
    const [hover, setHover] = createSignal<NodeRef | null>(null);
    // Drag state lives outside the signal graph: it changes every pointermove.
    // `grab` is the anchor under the pointer at press time, `off` its offset from the pointer:
    // that anchor is the one that snaps, and the rest of the selection moves with it.
    let drag: { last: { x: number; y: number }; grab: NodeRef; off: { x: number; y: number } } | null = null;
    // Dragging a Bézier handle is its own gesture: it reshapes ONE anchor's curvature
    // rather than moving the selection.
    let handleDrag: { h: HandleRef; mirror: boolean } | null = null;
    // Dragging a corner ring: rounds the corner (or the picked corners, or Shift: all of the
    // path's corners) by how far the ring is pulled along the corner's bisector.
    let ringDrag: { ring: CornerRing; nodes: NodeRef[] } | null = null;
    // Dragging a segment (the line between two anchors): bends it, the grabbed point
    // following the pointer. `moved` turns true past a few px; only then is history pushed,
    // so a plain click on an edge is still just a click.
    // Dragging the body of a path being edited moves the whole shape (Illustrator's Direct
    // Selection does the same). Box-selecting anchors starts on empty canvas instead.
    let bodyDrag: { last: { x: number; y: number }; dx: number; dy: number; x0: number; y0: number; moved: boolean } | null = null;
    let segDrag: { g: SegmentGrab; x0: number; y0: number; w0: { x: number; y: number }; moved: boolean } | null = null;
    // A drag on the transform frame round the selected nodes: from a snapshot, so it never compounds.
    let frameDrag: { h: FrameHandle; frame: Frame; start: { x: number; y: number }; base: NodeTransformBase; moved: boolean } | null = null;
    const [cornerTag, setCornerTag] = createSignal<{ x: number; y: number; text: string } | null>(null);
    let marqueeAdditive = false;
    /** This band picks SHAPES, not anchors — set when there was nothing to node-edit. */
    let marqueePicksElements = false;
    /** A click (not a drag) on empty space with no anchors selected clears the object. */
    let emptyPressDeselects = false;

    const active = () => store.nodeToolActive;
    // World ⇄ WINDOW, not world ⇄ canvas-local. `.node-tool-layer` is `position: fixed;
    // inset: 0`, so it is in window space, but these used viewport-transforms directly —
    // which speaks canvas-local px. Every anchor was therefore drawn (--dock-left,
    // --dock-top) away from the path it belonged to: 46px left and 52px up in the default
    // layout, a whole square's width at low zoom. Worse, `nodeAt()` compares clientX/Y
    // against these, so the hit targets were displaced by the same amount — you had to
    // click 46px right of an anchor to grab it, which is what made the tool feel broken.
    //
    // Same bug the rulers, symmetry axes and artboard frames had in 0.8.163, and the same
    // cure: overlay-transform owns the origin. It also supplies the rotation centre, which
    // the old `store.viewState as any` cast silently left at 0 — so a rotated view was
    // wrong too, about the top-left corner instead of the canvas centre.
    const toWorld = (e: PointerEvent) => windowToWorld(e.clientX, e.clientY);
    const toScreen = (x: number, y: number) => worldToWindow(x, y);

    /** Anchors of every selected path, in world space. Recomputed as geometry changes. */
    const nodes = createMemo(() => {
        store.dirtyRevision; // re-read after any edit
        return active() ? selectedPathNodes() : [];
    });

    const HIT = 9; // screen px

    /** The transform frame (Scale / Rotate mode, two or more nodes), in world space. */
    const frame = createMemo(() => (active() && nodeTransformMode() !== 'off' ? selectedNodesFrame() : null));
    /** Its handles on screen, set 10 px out from the frame so they never sit on a node. */
    const frameHandles = createMemo(() => {
        const f = frame();
        if (!f) return [];
        const a = toScreen(f.x0, f.y0), b = toScreen(f.x1, f.y1);
        const sf = { x0: Math.min(a.x, b.x) - 10, y0: Math.min(a.y, b.y) - 10, x1: Math.max(a.x, b.x) + 10, y1: Math.max(a.y, b.y) + 10 };
        return FRAME_HANDLES.map(h => ({ h, ...handlePoint(sf, h) }));
    });
    const frameHandleAt = (sx: number, sy: number): FrameHandle | null => {
        let best: { h: FrameHandle; d: number } | null = null;
        for (const fh of frameHandles()) {
            const d = Math.hypot(fh.x - sx, fh.y - sy);
            if (d <= HIT && (!best || d < best.d)) best = { h: fh.h, d };
        }
        return best?.h ?? null;
    };

    /** Handles of the selected anchors, world space. Drawn and hit-tested above nodes. */
    const handles = createMemo(() => {
        store.dirtyRevision;
        return active() ? selectedNodeHandles() : [];
    });

    const handleAt = (sx: number, sy: number): HandleRef | null => {
        let best: { h: HandleRef; d: number } | null = null;
        for (const hd of handles()) {
            const p = toScreen(hd.x, hd.y);
            const d = Math.hypot(p.x - sx, p.y - sy);
            if (d <= HIT && (!best || d < best.d)) best = { h: hd.h, d };
        }
        return best?.h ?? null;
    };

    /**
     * Topmost interactable element under a window point, or null. Mirrors the canvas's own
     * narrow-phase: reverse z-order, skipping locked elements and hidden/locked layers so
     * the Node tool can't reach what the Selection tool wouldn't.
     */
    const elementAt = (sx: number, sy: number): DrawingElement | null => {
        const w = windowToWorld(sx, sy);
        const threshold = 8 / store.viewState.scale;
        const map = new Map(store.elements.map(el => [el.id, el]));
        for (let i = store.elements.length - 1; i >= 0; i--) {
            const el = store.elements[i];
            if (el.locked || !isLayerVisible(el.layerId) || isLayerLocked(el.layerId)) continue;
            if (hitTestElement(el, w.x, w.y, threshold, store.elements, map)) return el;
        }
        return null;
    };

    const nodeAt = (sx: number, sy: number): NodeRef | null => {
        let best: { ref: NodeRef; d: number } | null = null;
        for (const n of nodes()) {
            const p = toScreen(n.x, n.y);
            const d = Math.hypot(p.x - sx, p.y - sy);
            if (d <= HIT && (!best || d < best.d)) best = { ref: n.ref, d };
        }
        return best?.ref ?? null;
    };

    /**
     * Corner rings — TraceDraw's / Illustrator's corner widget. One per roundable corner of
     * each selected path, on the corner's bisector a fixed distance beyond the middle of the
     * cut, so pulling it into the corner rounds it and the ring rides on the curve. A path
     * with many corners shows rings only on picked anchors, or there would be a ring storm.
     */
    const rings = createMemo((): CornerRing[] => {
        store.dirtyRevision;
        if (!active()) return [];
        const scale = store.viewState.scale;
        const out: CornerRing[] = [];
        for (const id of store.selection) {
            const el = store.elements.find(e => e.id === id);
            if (!el || el.type !== 'path' || el.locked) continue;
            const subs = editableSubpaths(el);
            const per: CornerRing[] = [];
            subs.forEach((sp, sub) => sp.anchors.forEach((a, i) => {
                const f = cornerFrame(sp.anchors, sp.closed, i);
                if (!f) return;
                const style = styleOf(a);
                const max = maxCornerRadius(sp.anchors, sp.closed, i, style);
                // Too small on screen to round by hand: no ring (TraceDraw's 2 px rule, roomier).
                if (cornerDepth(style, max, f.half) * scale < 3) return;
                const depth = cornerDepth(style, a.cornerRadius ?? 0, f.half) + RING_OFFSET / scale;
                per.push({
                    ref: { id, sub, i }, style, half: f.half, bis: f.bisector, size: a.cornerRadius ?? 0,
                    ax: el.x + a.x, ay: el.y + a.y,
                    x: el.x + a.x + f.bisector.x * depth, y: el.y + a.y + f.bisector.y * depth,
                });
            }));
            out.push(...(per.length > MAX_RINGS ? per.filter(r => isNodeSelected(r.ref)) : per));
        }
        return out;
    });

    const ringAt = (sx: number, sy: number): CornerRing | null => {
        let best: { r: CornerRing; d: number } | null = null;
        for (const r of rings()) {
            const p = toScreen(r.x, r.y);
            const d = Math.hypot(p.x - sx, p.y - sy);
            if (d <= RING_HIT && (!best || d < best.d)) best = { r, d };
        }
        return best?.r ?? null;
    };

    /** The corners a ring gesture acts on: Shift = every corner of that path; a picked
     *  anchor = all picked anchors; otherwise that corner alone. */
    const ringScope = (r: CornerRing, shift: boolean): NodeRef[] => {
        if (shift) {
            const el = store.elements.find(e => e.id === r.ref.id);
            if (!el) return [r.ref];
            const all: NodeRef[] = [];
            editableSubpaths(el).forEach((sp, sub) => sp.anchors.forEach((_a, i) => all.push({ id: r.ref.id, sub, i })));
            return all;
        }
        return isNodeSelected(r.ref) ? [...store.nodeSelection] : [r.ref];
    };

    const onDown = (e: PointerEvent) => {
        if (!active() || e.button !== 0) return;
        const target = e.target as HTMLElement;
        // Let the buttons handle themselves: the shell's options bar, and any chrome that acts
        // on the node selection (`data-keeps-nodes`, e.g. Pro Vector's Average/Align bar) —
        // a press there is not a click on empty canvas, so it must not clear the anchors.
        if (target.closest('.tool-options-bar, [data-keeps-nodes]')) return;
        // The listener is on the window (capture, to beat the canvas), so it also hears presses
        // on the panels, toolbars and menus. Only a press in the drawing area is Node tool
        // input: a click on a panel tab is not "a click on empty canvas" (bug #534).
        if (!target.closest('.canvas-drop-zone')) return;

        // Handles sit on top of anchors — they're what you reach for to bend a curve,
        // and they're often right next to their own anchor.
        const hHit = handleAt(e.clientX, e.clientY);
        if (hHit) {
            e.preventDefault();
            e.stopPropagation();
            pushToHistory();
            // Alt breaks the mirror, so a smooth node can be given a cusp.
            handleDrag = { h: hHit, mirror: !e.altKey };
            return;
        }

        // The transform frame's handles (Scale / Rotate mode) sit outside the nodes.
        const fh = frameHandleAt(e.clientX, e.clientY);
        const f = frame();
        if (fh && f) {
            e.preventDefault();
            e.stopPropagation();
            frameDrag = { h: fh, frame: f, start: toWorld(e), base: snapshotSelectedNodes(), moved: false };
            return;
        }

        const ring = nodeAt(e.clientX, e.clientY) ? null : ringAt(e.clientX, e.clientY);
        if (ring) {
            e.preventDefault();
            e.stopPropagation();
            const nodes = ringScope(ring, e.shiftKey);
            const ids = [...new Set(nodes.map(n => n.id))];
            if (e.altKey) {
                // Alt-click cycles the corner's shape, as Illustrator's corner widget does.
                const next: CornerStyle = ring.style === 'round' ? 'scallop' : ring.style === 'scallop' ? 'chamfer' : 'round';
                setPathCornerStyle(ids, next, { nodes });
                return;
            }
            pushToHistory();       // the whole drag is one undo step
            ringDrag = { ring, nodes };
            return;
        }

        const hit = nodeAt(e.clientX, e.clientY);
        if (hit) {
            e.preventDefault();
            e.stopPropagation();
            // Alt-click converts corner ↔ smooth, Ctrl/⌘-click deletes — the two modifier
            // gestures the Selection tool used to own before node editing moved here. They
            // are documented, muscle memory for Illustrator users, and were the only way to
            // convert a node without going through the options bar.
            if (e.altKey) {
                convertPathAnchor(hit.id, hit.sub, hit.i);
                return;
            }
            if (e.ctrlKey || e.metaKey) {
                deletePathAnchor(hit.id, hit.sub, hit.i);
                clearNodeSelection();
                return;
            }
            if (e.shiftKey) {
                toggleNodeInSelection(hit);
            } else if (!isNodeSelected(hit)) {
                setNodeSelection([hit]);
            }
            // Push once here so a whole drag collapses into one undo step.
            pushToHistory();
            const w0 = toWorld(e);
            const at0 = nodes().find(n => n.ref.id === hit.id && n.ref.sub === hit.sub && n.ref.i === hit.i);
            drag = { last: w0, grab: hit, off: at0 ? { x: at0.x - w0.x, y: at0.y - w0.y } : { x: 0, y: 0 } };
            return;
        }

        // Alt-click on a segment inserts an anchor there (the pre-existing binding,
        // kept because it is the natural gesture and now has visible feedback).
        if (e.altKey && store.selection.length === 1) {
            const w = toWorld(e);
            if (insertPathAnchorAt(store.selection[0], w.x, w.y, store.viewState.scale)) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }
        }

        // Press on a segment of a path being edited (no modifier): drag bends it.
        if (!e.altKey && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
            const w = toWorld(e);
            const g = segmentAt(w.x, w.y, HIT / store.viewState.scale);
            if (g) {
                e.preventDefault();
                e.stopPropagation();
                segDrag = { g, x0: e.clientX, y0: e.clientY, w0: w, moved: false };
                return;
            }
        }

        const under = elementAt(e.clientX, e.clientY);
        if (under && !e.shiftKey && !e.altKey && store.selection.includes(under.id) && !under.locked) {
            e.preventDefault();
            e.stopPropagation();
            bodyDrag = { last: toWorld(e), dx: 0, dy: 0, x0: e.clientX, y0: e.clientY, moved: false };
            return;
        }

        // Clicked a DIFFERENT shape: make it the one being edited, without leaving the
        // tool. Every branch here stopPropagation()s, so the canvas never saw the click —
        // switching shapes meant exiting the Node tool, selecting, and re-entering. This
        // is Inkscape's `NodeTool::select_point`: an item under the cursor is selected
        // (Shift toggles it in, so several paths can be node-edited at once).
        const el = elementAt(e.clientX, e.clientY);
        if (el && !(store.selection.length === 1 && store.selection[0] === el.id)) {
            e.preventDefault();
            e.stopPropagation();
            if (e.shiftKey) {
                // Add to the edit set; anchors already picked on other paths survive.
                if (!store.selection.includes(el.id)) setStore('selection', [...store.selection, el.id]);
            } else if (!store.selection.includes(el.id)) {
                clearNodeSelection();
                setStore('selection', [el.id]);
            }
            return;
        }

        e.preventDefault();
        e.stopPropagation();

        // Empty space (or the shape already being edited): rubber-band. What the band
        // catches depends on whether there is anything to node-edit — Inkscape's
        // `select_area` makes the same split on `_multipath->empty()`. With no anchors on
        // screen a drag can only sensibly mean "pick a shape".
        marqueeAdditive = e.shiftKey;
        marqueePicksElements = nodes().length === 0;
        // Two-stage deselect, again from Inkscape: the first click on empty space drops
        // the node selection, and only a second one drops the object. Missing an anchor
        // by a few px shouldn't cost you the path you were working on.
        emptyPressDeselects = !el && !marqueeAdditive && store.nodeSelection.length === 0;
        if (!marqueeAdditive) clearNodeSelection();
        setMarquee({ x0: e.clientX, y0: e.clientY, x1: e.clientX, y1: e.clientY });
    };

    const onMove = (e: PointerEvent) => {
        if (!active()) return;

        if (ringDrag) {
            const { ring, nodes } = ringDrag;
            const w = toWorld(e);
            // Distance along the bisector, less the ring's resting offset, is the cut's depth.
            const along = (w.x - ring.ax) * ring.bis.x + (w.y - ring.ay) * ring.bis.y;
            const depth = Math.max(0, along - RING_OFFSET / store.viewState.scale);
            const size = cornerSizeForDepth(ring.style, depth, ring.half);
            setPathCornerRadius([...new Set(nodes.map(n => n.id))], size, { nodes, history: false });
            // Read back what the corner took: the setter caps at what the edges can carry.
            const el = store.elements.find(x => x.id === ring.ref.id);
            const got = el ? editableSubpaths(el)[ring.ref.sub]?.anchors[ring.ref.i]?.cornerRadius ?? 0 : 0;
            const value = (Math.round(got * 10) / 10).toString();
            setCornerTag({
                x: e.clientX + 14, y: e.clientY + 16,
                text: ring.style === 'round' ? t('pathCommands.cornerRadiusTag', { value }) : t('pathCommands.cornerDistanceTag', { value }),
            });
            return;
        }

        if (frameDrag) {
            if (!frameDrag.moved) {
                frameDrag.moved = true;
                pushToHistory();   // the whole drag is one undo step
            }
            const cur = toWorld(e);
            const m = nodeTransformMode() === 'rotate'
                // Shift turns in 15° steps.
                ? rotateDrag(frameDrag.frame, frameDrag.h, frameDrag.start, cur, { snapDeg: e.shiftKey ? 15 : undefined })
                // Shift lets a corner scale each way on its own; Alt scales about the middle.
                : scaleDrag(frameDrag.frame, frameDrag.h, frameDrag.start, cur, { free: e.shiftKey, fromCentre: e.altKey });
            transformNodesFrom(frameDrag.base, m);
            return;
        }

        if (bodyDrag) {
            if (!bodyDrag.moved) {
                if (Math.hypot(e.clientX - bodyDrag.x0, e.clientY - bodyDrag.y0) < 3) return;
                bodyDrag.moved = true;
                pushToHistory();   // the whole move is one undo step
            }
            const w = toWorld(e);
            const dx = w.x - bodyDrag.last.x, dy = w.y - bodyDrag.last.y;
            moveSelectedElements(dx, dy, false);
            bodyDrag.dx += dx; bodyDrag.dy += dy; bodyDrag.last = w;
            return;
        }

        if (segDrag) {
            if (!segDrag.moved) {
                if (Math.hypot(e.clientX - segDrag.x0, e.clientY - segDrag.y0) < 3) return;
                segDrag.moved = true;
                pushToHistory();   // the whole bend is one undo step
            }
            const w = toWorld(e);
            bendGrabbedSegment(segDrag.g, w.x - segDrag.w0.x, w.y - segDrag.w0.y);
            return;
        }

        if (handleDrag) {
            const w = toWorld(e);
            moveNodeHandle(handleDrag.h, w.x, w.y, handleDrag.mirror, false);
            return;
        }

        if (drag) {
            const w = toWorld(e);
            const g = drag.grab;
            const cur = selectedPathNodes().find(n => n.ref.id === g.id && n.ref.sub === g.sub && n.ref.i === g.i);
            if (cur) {
                // Move so the grabbed anchor lands on the pointer (plus where it was grabbed),
                // snapped to the other shapes' points and outlines. The paths being edited are
                // not targets: their anchors move under the pointer. Shift skips snapping.
                const want = { x: w.x + drag.off.x, y: w.y + drag.off.y };
                const ds = e.shiftKey ? (clearDrawSnapMarker(), null)
                    : snapDrawPoint(want.x, want.y, { exclude: [...new Set(store.nodeSelection.map(r => r.id))] });
                const to = ds ?? want;
                moveSelectedNodes(to.x - cur.x, to.y - cur.y, false);
            } else {
                moveSelectedNodes(w.x - drag.last.x, w.y - drag.last.y, false);
            }
            drag.last = w;
            return;
        }

        const m = marquee();
        if (m) {
            const next = { ...m, x1: e.clientX, y1: e.clientY };
            setMarquee(next);
            // A drag is not a click — whatever happens now, don't also deselect on release.
            if (Math.abs(next.x1 - next.x0) > 2 || Math.abs(next.y1 - next.y0) > 2) {
                emptyPressDeselects = false;
            }
            const lo = { x: Math.min(next.x0, next.x1), y: Math.min(next.y0, next.y1) };
            const hi = { x: Math.max(next.x0, next.x1), y: Math.max(next.y0, next.y1) };

            // Nothing to node-edit → the band picks shapes instead (Inkscape's split).
            if (marqueePicksElements) {
                const a = windowToWorld(lo.x, lo.y), b = windowToWorld(hi.x, hi.y);
                const ids = store.elements.filter(el => {
                    if (el.locked || !isLayerVisible(el.layerId) || isLayerLocked(el.layerId)) return false;
                    const ex1 = Math.min(el.x, el.x + el.width), ex2 = Math.max(el.x, el.x + el.width);
                    const ey1 = Math.min(el.y, el.y + el.height), ey2 = Math.max(el.y, el.y + el.height);
                    return a.x < ex2 && b.x > ex1 && a.y < ey2 && b.y > ey1;
                }).map(el => el.id);
                setStore('selection', ids);
                return;
            }

            const inside = nodes().filter(n => {
                const p = toScreen(n.x, n.y);
                return p.x >= lo.x && p.x <= hi.x && p.y >= lo.y && p.y <= hi.y;
            }).map(n => n.ref);
            // Additive marquee keeps whatever was already picked.
            setNodeSelection(marqueeAdditive
                ? [...store.nodeSelection.filter(s => !inside.some(i => i.id === s.id && i.sub === s.sub && i.i === s.i)), ...inside]
                : inside);
            return;
        }

        setHover(nodeAt(e.clientX, e.clientY));
    };

    const onUp = () => {
        // A click on an edge that never became a bend drops the anchor selection, as a
        // click on the path's body does.
        if (segDrag && !segDrag.moved) clearNodeSelection();
        // One drag is one move for Repeat (Ctrl+R) and Transform Again, not its last few px.
        if (bodyDrag?.moved) {
            recordTransform({ dx: bodyDrag.dx, dy: bodyDrag.dy });
            recordRepeat({ kind: 'move', dx: bodyDrag.dx, dy: bodyDrag.dy });
        } else if (bodyDrag) clearNodeSelection();
        bodyDrag = null;
        segDrag = null;
        frameDrag = null;
        // Second stage of the empty-space deselect: this press hit nothing, had no anchors
        // to drop, and never became a drag — so it means "let go of the path too".
        if (emptyPressDeselects && store.selection.length > 0) setStore('selection', []);
        emptyPressDeselects = false;
        marqueePicksElements = false;
        drag = null; handleDrag = null; setMarquee(null);
        ringDrag = null; setCornerTag(null);
        clearDrawSnapMarker();
    };

    onMount(() => {
        window.addEventListener('pointerdown', onDown, true); // capture: beat the canvas
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
        const onKey = (e: KeyboardEvent) => {
            if (!store.nodeToolActive) return;
            // Same exemption the global hotkey handler uses: focus inside a field, a
            // font picker or any dialog means the keys belong to that widget. This is a
            // CAPTURE-phase listener, so without the check it would steal Ctrl+A and
            // Backspace from every text input on the page while the mode is on.
            const t = e.target as HTMLElement | null;
            if (t && (
                t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' ||
                t.isContentEditable ||
                !!t.closest?.('.fp-trigger, .fp-popup, .gf-modal, [role="dialog"]')
            )) return;

            if (e.key === 'Escape') {
                e.preventDefault();
                // Esc clears a node selection first, and only then leaves the mode.
                if (store.nodeSelection.length > 0) clearNodeSelection();
                else toggleNodeTool(false);
            } else if ((e.key === 'Delete' || e.key === 'Backspace') && store.nodeSelection.length > 0) {
                e.preventDefault();
                e.stopPropagation(); // don't let the canvas delete the whole element
                deleteSelectedNodes();
            } else if (nodeNudgeKey(e)) {
                // Arrows move the selected anchors by the nudge steps (Shift large, Ctrl fine).
                // A held key is one undo step: only the first press records.
                e.preventDefault();
                e.stopPropagation();
                const d = nodeNudgeKey(e)!;
                moveSelectedNodes(d.dx, d.dy, !e.repeat);
            } else if (nodeToolKeyCommand(e)) {
                // Shift+B cut at anchors; Shift+J / Ctrl+J join two anchors.
                e.preventDefault();
                e.stopPropagation();
                const cmd = nodeToolKeyCommand(e);
                if (cmd === 'cut') cutPathAtSelectedAnchors();
                else if (cmd === 'flipH' || cmd === 'flipV') flipSelectedNodes(cmd === 'flipH' ? 'h' : 'v');
                else if (cmd === 'toLine' || cmd === 'toCurve') setSelectedSegmentsKind(cmd === 'toLine' ? 'line' : 'curve');
                else if (cmd === 'addNodes') addNodesToSelectedSegments();
                else joinSelectedAnchors(undefined, currentJoinStyle());
            } else if ((e.ctrlKey || e.metaKey) && (e.key === 'a' || e.key === 'A')) {
                // Ctrl+A means "all NODES of the selected path" here, as it does in
                // Inkscape's node tool. With no path selected there are no nodes to
                // take, so fall through and let it select all elements as usual.
                const all = allNodesOfSelection();
                if (all.length === 0) return;
                e.preventDefault();
                e.stopPropagation();
                setNodeSelection(all);
            }
        };
        window.addEventListener('keydown', onKey, true);
        onCleanup(() => {
            window.removeEventListener('pointerdown', onDown, true);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            window.removeEventListener('keydown', onKey, true);
        });
    });



    return (
        <Show when={active()}>
            {/* Anchors */}
            <svg class="node-tool-layer" width="100%" height="100%">
                <For each={nodes()}>{(n) => {
                    const p = () => toScreen(n.x, n.y);
                    const sel = () => isNodeSelected(n.ref);
                    const hot = () => {
                        const h = hover();
                        return !!h && h.id === n.ref.id && h.sub === n.ref.sub && h.i === n.ref.i;
                    };
                    return n.kind === 'smooth'
                        ? <circle cx={p().x} cy={p().y} r={sel() ? 6 : 5}
                            class="node-dot" classList={{ selected: sel(), hover: hot() }} />
                        : <rect x={p().x - (sel() ? 5.5 : 4.5)} y={p().y - (sel() ? 5.5 : 4.5)}
                            width={sel() ? 11 : 9} height={sel() ? 11 : 9}
                            class="node-dot" classList={{ selected: sel(), hover: hot() }} />;
                }}</For>

                {/* Corner rings: drag into the corner to round it; Alt-click to change its shape. */}
                <For each={rings()}>{(r) => (
                    <circle cx={toScreen(r.x, r.y).x} cy={toScreen(r.x, r.y).y} r="4.5" class="corner-ring"
                        classList={{ rounded: r.size > 0 }} data-corner-ring={`${r.ref.sub}:${r.ref.i}`} />
                )}</For>

                {/* The transform frame round the selected nodes, and its eight handles. */}
                <Show when={frameHandles().length > 0}>
                    {(() => {
                        const box = () => {
                            const hs = frameHandles();
                            return { x: hs[0].x, y: hs[0].y, w: hs[4].x - hs[0].x, h: hs[4].y - hs[0].y };
                        };
                        return <rect x={box().x} y={box().y} width={box().w} height={box().h} class="node-frame" />;
                    })()}
                    <For each={frameHandles()}>{(fh) => (
                        nodeTransformMode() === 'rotate' && fh.h.length === 2
                            ? <circle cx={fh.x} cy={fh.y} r="5" class="node-frame-handle rotate" data-frame-handle={fh.h} />
                            : nodeTransformMode() === 'rotate'
                                ? <path d={`M${fh.x - 6} ${fh.y}L${fh.x} ${fh.y - 4}L${fh.x + 6} ${fh.y}L${fh.x} ${fh.y + 4}Z`} class="node-frame-handle skew" data-frame-handle={fh.h} />
                                : <rect x={fh.x - 4.5} y={fh.y - 4.5} width="9" height="9" class="node-frame-handle" data-frame-handle={fh.h} />
                    )}</For>
                </Show>

                {/* Bézier handles of the selected anchors — leader line + grip. */}
                <For each={handles()}>{(hd) => {
                    const a = () => toScreen(hd.ax, hd.ay);
                    const p = () => toScreen(hd.x, hd.y);
                    return (
                        <>
                            <line x1={a().x} y1={a().y} x2={p().x} y2={p().y} class="node-handle-line" />
                            <rect x={p().x - 3.5} y={p().y - 3.5} width="7" height="7" class="node-handle" />
                        </>
                    );
                }}</For>
            </svg>

            <Show when={cornerTag()}>{(tag) => (
                <div class="corner-tag" style={{ left: `${tag().x}px`, top: `${tag().y}px` }}>{tag().text}</div>
            )}</Show>

            {/* Rubber band */}
            <Show when={marquee()}>{(m) => (
                <div class="node-marquee" style={{
                    left: `${Math.min(m().x0, m().x1)}px`,
                    top: `${Math.min(m().y0, m().y1)}px`,
                    width: `${Math.abs(m().x1 - m().x0)}px`,
                    height: `${Math.abs(m().y1 - m().y0)}px`,
                }} />
            )}</Show>

            {/* The operations live in the shell's contextual tool-options bar
                (components/tool-options-bar.tsx) rather than in another floating
                panel — that bar is what the docking work was for. */}
        </Show>
    );
};
