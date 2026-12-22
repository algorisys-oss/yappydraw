/**
 * Pen (vector path) Handler
 * Multi-click tool that builds an editable vector `path` element:
 *   • click              → add a corner anchor
 *   • click-drag         → add a smooth anchor (drag sets symmetric Bézier handles)
 *   • Shift between clicks → constrain the SEGMENT to 45° increments (straight lines)
 *   • Shift while dragging → constrain the HANDLES to 45° (the Clock Method, below)
 *   • Alt while dragging → break the pair: the out handle moves alone, leaving a cusp
 *   • Space while dragging → move the anchor being placed (handles ride along)
 *   • Ctrl/Cmd + drag an anchor or handle of the path → reshape it without leaving the Pen
 *   • click first anchor → close the path
 *   • Enter / Esc / double-click → finish an open path
 *   • Ctrl/Cmd + click empty canvas → finish an open path AND stay on the Pen
 *   • idle Pen over a selected path: click a segment → add an anchor, an anchor → delete it
 *     (see pen-edit-target.ts)
 *   • Backspace / Ctrl+Z → remove the last anchor (see `penUndo`)
 *   • click either END of an existing open path → RESUME it (see below)
 *
 * Resuming an open path: finishing with Enter/Esc/tool-switch leaves the path on the
 * canvas as an ordinary element, so "pause" needs nothing special. To pick it up again,
 * choose the Pen and click on either end anchor: building restarts from that anchor, the
 * rubber-band picks up where you left off, and clicking the OTHER end closes the shape.
 * Clicking the first anchor resumes backwards — the anchor list is reversed (with each
 * anchor's in/out handles swapped so the curve is unchanged) so that new anchors still
 * append at the tail.
 *
 * Shift means two different things, but never at the same time: mid-drag it shapes the
 * handles of the anchor you are pulling, and between clicks it aims the next segment.
 *
 * Internally `pState.penAnchors` are kept relative to the first anchor's world
 * position (`startX/startY`) and may be negative. On every write we re-normalize
 * into the element's `x/y/width/height` + origin-relative `pathAnchors` (matching
 * the createPath convention) — world positions stay stable across normalization.
 */

import type { DrawingElement, PathAnchor } from '../../types';
import type { PointerState } from '../pointer-state';
import type { PointerHelpers, PointerSignals } from '../pointer-helpers';
import { store, addElement, updateElement, setStore, setSelectedTool, shouldRevertToSelect, pushToHistory, applyLiveSymmetry, perspectiveSnapActive, setPerspectiveSnapGuide, isLayerLocked, isLayerVisible, setPenResumeHint } from '../../store/app-store';
import { showToast } from '../../components/toast';
import { gridSnap } from '../grid-lattice';
import { generateId } from '../id-generator';
import { setAnchorHandle } from '../anchor-handle';
import { constrainToAngle } from '../angle-constrain';
import { snapPointToPerspective, snapVectorToPerspective } from '../perspective-snap';
import { snapDrawPoint, clearDrawSnapMarker } from '../draw-snap-store';

function snap(x: number, y: number): { x: number; y: number } {
    if (store.gridSettings.snapToGrid) return gridSnap(x, y, store.gridSettings);
    return { x, y };
}

/**
 * "Clock Method" / Shift-constrain: snap a Bézier handle vector to the nearest
 * 45° increment (so 12/3/6/9 o'clock plus the diagonals), preserving its length.
 * Illustrator's Shift-while-dragging-handles behaviour; here it's also reachable
 * keyboard-free via the second-finger contact or the on-screen constrain toggle.
 */
export function constrainHandleVec(dx: number, dy: number): { x: number; y: number } {
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) return { x: dx, y: dy };
    const step = Math.PI / 4; // 45°
    const ang = Math.round(Math.atan2(dy, dx) / step) * step;
    return { x: Math.cos(ang) * len, y: Math.sin(ang) * len };
}

/**
 * Where the next anchor goes, in world coords.
 *
 * With the constraint on, the point snaps to the nearest 45° increment from the PREVIOUS
 * anchor: Illustrator's Pen, and what someone drawing with it reaches Shift for — straight
 * horizontals, verticals and true diagonals. It used to be 15°, borrowed from the line/arrow
 * tools (`drawOnMove`, which keep 15°); at 15° a stroke meant to be diagonal lands on 30° or
 * 60° with the slightest wobble (Anshika, Sep 2026). Same precedence over grid snap as the
 * line tools.
 *
 * Grid snap and a fixed angle can't both be honoured — snapping the constrained point
 * to the grid is what would bend it back off the angle — so the angle wins, matching
 * the line tool. Without a previous anchor there is no angle to hold, so the very first
 * anchor still grid-snaps.
 */
export const PEN_SEGMENT_STEP_DEG = 45;

function placeAnchor(x: number, y: number, pState: PointerState, constrain: boolean, suppressPerspective = false): { x: number; y: number } {
    const prev = pState.penAnchors[pState.penAnchors.length - 1];
    if (constrain && prev) {
        clearDrawSnapMarker();
        const c = constrainToAngle(pState.startX + prev.x, pState.startY + prev.y, x, y, PEN_SEGMENT_STEP_DEG);
        return { x: c.x, y: c.y };
    }
    // Perspective soft-snap: same precedence as the 15° constraint (it beats grid snap),
    // but it never fires on the first anchor — there is no segment to aim yet.
    const pg = (prev && !suppressPerspective) ? perspectiveSnapActive() : null;
    if (pg) {
        const s = snapPointToPerspective(pg, pState.startX + prev.x, pState.startY + prev.y, x, y);
        setPerspectiveSnapGuide(s.guide);
        if (s.guide) { clearDrawSnapMarker(); return { x: s.x, y: s.y }; }
    } else {
        setPerspectiveSnapGuide(null);
    }
    // Snap to the other shapes' nodes, crossings, midpoints, centres, perpendicular and tangent
    // points (from the previous anchor), or onto their outlines; then the grid. The path being
    // drawn is not a target: its first anchor already has the close gesture.
    const ds = snapDrawPoint(x, y, {
        exclude: pState.currentId ? [pState.currentId] : [],
        from: prev ? { x: pState.startX + prev.x, y: pState.startY + prev.y } : null,
    });
    if (ds) return { x: ds.x, y: ds.y };
    return snap(x, y);
}

/**
 * Re-normalize `penAnchors` (+ optional preview anchor) into the element's bbox and
 * origin-relative `pathAnchors`. World positions are invariant: world.x of anchor i
 * = startX + penAnchors[i].x, regardless of the bbox shift.
 */
function writePenElement(pState: PointerState, preview?: PathAnchor | null, closed?: boolean): void {
    if (!pState.currentId) return;
    const anchors = preview ? [...pState.penAnchors, preview] : [...pState.penAnchors];
    if (anchors.length < 1) return;

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const a of anchors) {
        const pts = [
            [a.x, a.y],
            [a.x + (a.outX ?? 0), a.y + (a.outY ?? 0)],
            [a.x + (a.inX ?? 0), a.y + (a.inY ?? 0)],
        ];
        for (const [hx, hy] of pts) {
            minX = Math.min(minX, hx); minY = Math.min(minY, hy);
            maxX = Math.max(maxX, hx); maxY = Math.max(maxY, hy);
        }
    }
    const width = Math.max(1, maxX - minX);
    const height = Math.max(1, maxY - minY);
    const norm = anchors.map(a => ({ ...a, x: a.x - minX, y: a.y - minY }));

    const updates: Partial<DrawingElement> = {
        x: pState.startX + minX,
        y: pState.startY + minY,
        width,
        height,
        pathAnchors: norm,
    };
    if (closed !== undefined) updates.pathClosed = closed;
    updateElement(pState.currentId, updates, false);
}

/**
 * Drop building state that points at an element which no longer exists.
 *
 * The Pen's building state (`isPenBuilding`, `currentId`, `penAnchors`) lives in a
 * module-level `pState`, but the element it writes to lives in the store — and the store
 * can be rewound underneath it. A global undo mid-path restores a snapshot from before the
 * path existed, so `currentId` names a deleted element while `isPenBuilding` stays true.
 * Every later click then took the "continue the current path" branch and wrote to nothing:
 * the Pen looked dead until the user pressed Escape (which reset the state as a side
 * effect). That is the reported "Undo makes the Pen stop working for a while".
 *
 * Called from every entry point rather than hooked to undo specifically, so ANY removal —
 * undo, redo, deleting the element, a script, a layer being cleared — heals on the next
 * interaction instead of wedging the tool.
 */
function penDropIfOrphaned(pState: PointerState): void {
    if (!pState.isPenBuilding || !pState.currentId) return;
    if (store.elements.some(e => e.id === pState.currentId)) return;
    resetPen(pState);
}

function resetPen(pState: PointerState): void {
    setPerspectiveSnapGuide(null);
    clearDrawSnapMarker();
    setPenResumeHint(null);
    setStore('penCloseHint', null);
    pState.isPenBuilding = false;
    pState.isDrawing = false;
    pState.penAnchors = [];
    pState.penActiveIdx = -1;
    pState.penDragging = false;
    pState.penHandleBroken = false;
    pState.penEdit = null;
    pState.penDragLast = null;
    pState.currentId = null;
}

/** World position of the path's first anchor. Not always (startX, startY): Space and Ctrl-drag
 *  can move anchor 0 after it was placed, and "click the start to close" must follow it. */
function firstAnchorWorld(pState: PointerState): { x: number; y: number } {
    const a = pState.penAnchors[0];
    return { x: pState.startX + (a?.x ?? 0), y: pState.startY + (a?.y ?? 0) };
}

/**
 * The anchor or handle of the path being built under (x, y), for Ctrl-drag. Handles win over
 * anchors (a handle sitting on its own anchor would otherwise be unreachable), and handles are
 * only offered where they exist. Tolerance is in world units.
 */
export function penConstructionHit(pState: PointerState, x: number, y: number, tol: number): { idx: number; part: 'anchor' | 'in' | 'out' } | null {
    let best: { idx: number; part: 'anchor' | 'in' | 'out'; d: number } | null = null;
    const consider = (idx: number, part: 'anchor' | 'in' | 'out', wx: number, wy: number, bias: number) => {
        const d = Math.hypot(x - wx, y - wy) - bias;
        if (d <= tol && (!best || d < best.d)) best = { idx, part, d };
    };
    pState.penAnchors.forEach((a, i) => {
        const ax = pState.startX + a.x, ay = pState.startY + a.y;
        consider(i, 'anchor', ax, ay, 0);
        if (a.outX !== undefined) consider(i, 'out', ax + a.outX, ay + (a.outY ?? 0), 0.5);
        if (a.inX !== undefined) consider(i, 'in', ax + a.inX, ay + (a.inY ?? 0), 0.5);
    });
    if (!best) return null;
    const { idx, part } = best as { idx: number; part: 'anchor' | 'in' | 'out' };
    return { idx, part };
}

// ─── Resume an existing open path ────────────────────────────────────

/** An open path whose end anchor is under the pointer, ready to be continued. */
export interface PenResumeTarget {
    id: string;
    /** true = the LAST anchor was clicked (append forward); false = the FIRST (resume backwards). */
    atEnd: boolean;
    /** World position of that end anchor — used for the hover ring. */
    x: number;
    y: number;
}

/**
 * Can this element be picked back up by the Pen?
 *
 * Deliberately conservative. A rotated path stores its anchors in unrotated local space,
 * so appending a world-space click to one would drop the anchor in the wrong place;
 * a compound path (`pathSubpaths`) has several ends and no single "the" end to continue.
 * Both are refused rather than guessed at — the user can still edit them with the Node tool.
 */
function canResume(el: DrawingElement): boolean {
    if (el.type !== 'path' || el.pathClosed) return false;
    if (!el.pathAnchors || el.pathAnchors.length < 2) return false;
    if ((el.pathSubpaths?.length ?? 0) > 1) return false;
    if (el.angle) return false;
    if (el.locked || el.visible === false) return false;
    return !isLayerLocked(el.layerId) && isLayerVisible(el.layerId);
}

/**
 * The open-path end anchor under `(x, y)`, or null. Searched topmost-first so the
 * hit matches what the user sees, and the LAST anchor wins a tie with the first —
 * continuing forwards is the common case.
 */
export function findPenResumeTarget(x: number, y: number, tol: number): PenResumeTarget | null {
    for (let i = store.elements.length - 1; i >= 0; i--) {
        const el = store.elements[i];
        if (!canResume(el)) continue;
        const anchors = el.pathAnchors!;
        const last = anchors[anchors.length - 1];
        const first = anchors[0];
        const lx = el.x + last.x, ly = el.y + last.y;
        if (Math.hypot(x - lx, y - ly) <= tol) return { id: el.id, atEnd: true, x: lx, y: ly };
        const fx = el.x + first.x, fy = el.y + first.y;
        if (Math.hypot(x - fx, y - fy) <= tol) return { id: el.id, atEnd: false, x: fx, y: fy };
    }
    return null;
}

/** Reverse an anchor list, swapping each anchor's in/out handles so the curve is identical. */
function reverseAnchors(anchors: PathAnchor[]): PathAnchor[] {
    return [...anchors].reverse().map(a => ({
        ...a,
        inX: a.outX, inY: a.outY,
        outX: a.inX, outY: a.inY,
    }));
}

/**
 * Re-enter building mode on an existing open path, with the clicked end as the tail.
 *
 * `penAnchors` are stored relative to `startX/startY` (= the world position of anchor 0),
 * which is also what the close test measures against — so after resuming, clicking the
 * far end of the path closes it, exactly as it would have during the original session.
 */
export function penResume(target: PenResumeTarget, pState: PointerState): boolean {
    const el = store.elements.find(e => e.id === target.id);
    if (!el || !canResume(el)) return false;

    pushToHistory();
    const anchors = target.atEnd ? el.pathAnchors!.map(a => ({ ...a })) : reverseAnchors(el.pathAnchors!);
    const head = anchors[0];

    pState.isPenBuilding = true;
    pState.isDrawing = true;
    pState.currentId = el.id;
    pState.startX = el.x + head.x;
    pState.startY = el.y + head.y;
    pState.penAnchors = anchors.map(a => ({ ...a, x: a.x - head.x, y: a.y - head.y }));
    // -1 / false: the click that resumed must not curve the end anchor. Dragging it would
    // rewrite handles the user already placed, and they only asked to continue the path.
    pState.penActiveIdx = -1;
    pState.penDragging = false;
    pState.penHandleBroken = false;

    setStore('selection', [el.id]);
    setPenResumeHint(null);
    writePenElement(pState); // re-writes the (reversed) anchor order and re-normalizes the bbox
    return true;
}

// ─── Pointer Down ────────────────────────────────────────────────────

export function penOnDown(x: number, y: number, pState: PointerState, _helpers: PointerHelpers, constrain = false, suppressPerspective = false, finishOpen = false, altClick = false): void {
    penDropIfOrphaned(pState);   // an undo may have removed the path we were building
    const { x: px, y: py } = snap(x, y);

    // Alt-click an anchor you have already placed → convert it between SMOOTH and CORNER,
    // Illustrator's Convert Anchor Point gesture. Without it, the anchor that ends a curve keeps
    // its outgoing handle and every following segment is dragged into a curve too, with no way
    // back mid-path: "after a curve the anchor has handles and the next line becomes curved too,
    // there is no way we can make it a corner right now" (Anshika, Sep 2026). Alt-clicking a
    // smooth anchor retracts its handles to make a cusp; alt-clicking a corner restores a smooth
    // pair aimed along its neighbours. Checked before the close test so alt-clicking the FIRST
    // anchor converts it rather than closing the path.
    if (altClick && pState.isPenBuilding && pState.currentId && pState.penAnchors.length >= 1) {
        const tol = 12 / store.viewState.scale;
        let hit = -1, best = tol;
        for (let i = 0; i < pState.penAnchors.length; i++) {
            const a = pState.penAnchors[i];
            const d = Math.hypot(px - (pState.startX + a.x), py - (pState.startY + a.y));
            if (d < best) { best = d; hit = i; }
        }
        if (hit >= 0) {
            const a = pState.penAnchors[hit];
            const hasHandles = a.inX !== undefined || a.outX !== undefined;
            const isLast = hit === pState.penAnchors.length - 1 && hit > 0;
            if (isLast && a.outX !== undefined) {
                // The anchor you just placed: Illustrator retracts only its OUTGOING handle, so
                // the curve you drew into it keeps its shape and the next segment leaves
                // straight. Retracting both (the branch below) flattened the curve behind you.
                // Keep the pointer on it: dragging now pulls a fresh out handle on its own.
                const { outX: _ox, outY: _oy, ...rest } = a;
                pState.penAnchors[hit] = { ...rest, kind: 'corner' };
                pState.penActiveIdx = hit;
                pState.penDragging = true;
                pState.penHandleBroken = true;
                writePenElement(pState);
                return;
            }
            if (a.kind === 'smooth' || hasHandles) {
                pState.penAnchors[hit] = { x: a.x, y: a.y, kind: 'corner' };   // retract → cusp
            } else {
                // Corner → smooth: aim a symmetric handle pair down the chord between neighbours,
                // which is what "make this a curve" means with no handles to preserve.
                const prev = pState.penAnchors[hit - 1] ?? pState.penAnchors[pState.penAnchors.length - 1];
                const next = pState.penAnchors[hit + 1] ?? pState.penAnchors[0];
                const dx = (next.x - prev.x) / 4, dy = (next.y - prev.y) / 4;
                pState.penAnchors[hit] = {
                    x: a.x, y: a.y, kind: 'smooth',
                    inX: -dx, inY: -dy, outX: dx, outY: dy,
                };
            }
            // Placing the next anchor must continue from the end, not from the converted one.
            pState.penActiveIdx = -1;
            pState.penDragging = false;
            writePenElement(pState);
            return;
        }
    }

    // Ctrl/Cmd + click ends the path where it is, OPEN, without adding an anchor there —
    // Photoshop's "click away to drop the pen". Enter/Esc/double-click already did this,
    // but all three are keyboard-or-timing gestures and none of them is discoverable while
    // your hand is on the stylus, so open paths read as impossible: users fell back to
    // drawing the curve with a liner brush, which then behaves like a stroke and not a path.
    // Unlike the other three this keeps the Pen selected, so a run of separate open curves
    // is one continuous gesture instead of re-picking the tool between each.
    if (finishOpen && pState.isPenBuilding) {
        // Ctrl on an anchor or handle of this path = Illustrator's temporary Direct Selection:
        // drag it to fix an earlier point without leaving the Pen or ending the path. Only a
        // Ctrl-press on empty canvas finishes the path, so both gestures keep working.
        const hit = penConstructionHit(pState, px, py, 10 / store.viewState.scale);
        if (hit) {
            pState.penEdit = hit;
            pState.penDragging = false;
            pState.penActiveIdx = -1;
            return;
        }
        penFinalize(pState, { keepTool: true });
        return;
    }

    if (!pState.isPenBuilding) {
        // Continuing an existing open path beats starting a new one on top of its end
        // anchor. Same 12px tolerance as the close test, so "click the end to continue"
        // and "click the start to close" feel like one gesture.
        const resumeTol = 12 / store.viewState.scale;
        const resume = findPenResumeTarget(x, y, resumeTol);
        if (resume && penResume(resume, pState)) {
            showToast('Continuing the path — click the other end to close it', 'info');
            return;
        }

        // The first anchor snaps like the rest (no previous point, so no perpendicular/tangent).
        const first = constrain ? null : snapDrawPoint(x, y);
        const sx = first ? first.x : px, sy = first ? first.y : py;
        pushToHistory();
        // A new path is a new target: drop the path the Pen was editing (Illustrator deselects
        // it too), so its outline and add/delete cursors don't linger while this one is drawn.
        if (store.selection.length) setStore('selection', []);
        setStore('penEditHint', null);
        pState.isPenBuilding = true;
        pState.isDrawing = true;
        pState.startX = sx;
        pState.startY = sy;
        pState.currentId = generateId('path');
        pState.penAnchors = [{ x: 0, y: 0, kind: 'corner' }];
        pState.penActiveIdx = 0;
        pState.penDragging = true;
        pState.penHandleBroken = false;
        pState.penDragLast = { x: 0, y: 0 };

        const newElement = {
            ...store.defaultElementStyles,
            id: pState.currentId,
            type: 'path',
            x: sx,
            y: sy,
            width: 1,
            height: 1,
            seed: Math.floor(Math.random() * 2 ** 31) + 1,
            layerId: store.activeLayerId,
            pathAnchors: [{ x: 0, y: 0, kind: 'corner' as const }],
            pathClosed: false,
            backgroundColor: 'transparent',
        } as DrawingElement;
        addElement(newElement);
        return;
    }

    if (!pState.currentId) return;

    // Close test uses the UNCONSTRAINED point on purpose: holding Shift can aim the
    // candidate anchor away from the first one, and "click the start to close" must not
    // become unreachable just because the segment is being constrained.
    const closeThreshold = 12 / store.viewState.scale;
    const first = firstAnchorWorld(pState);
    if (pState.penAnchors.length >= 2 &&
        Math.hypot(px - first.x, py - first.y) < closeThreshold) {
        const id = pState.currentId;
        writePenElement(pState, null, true);
        // A closed shape takes the current fill. While open the path is built unfilled (a fill
        // across an open curve is a surprise), but closing is the moment it becomes a shape, and
        // leaving it outline-only read as "closing converts it to a stroke" (Anshika, Sep 2026).
        const fill = store.defaultElementStyles.backgroundColor;
        if (fill && fill !== 'transparent') updateElement(id, { backgroundColor: fill }, false);
        resetPen(pState);
        // Closing is finishing a shape, so it follows the same rule as every other draw tool:
        // keep the Pen unless the user turned "keep tool active" off. It used to switch to
        // Select unconditionally — and after setting the selection, which setSelectedTool
        // clears, so the shape you had just closed wasn't even selected.
        if (shouldRevertToSelect()) setSelectedTool('selection');
        setStore('selection', [id]);
        return;
    }

    const p = placeAnchor(x, y, pState, constrain, suppressPerspective);
    const relX = p.x - pState.startX;
    const relY = p.y - pState.startY;

    pState.penAnchors.push({ x: relX, y: relY, kind: 'corner' });
    pState.penActiveIdx = pState.penAnchors.length - 1;
    pState.penDragging = true;
    pState.penDragLast = { x: px - pState.startX, y: py - pState.startY };   // the pointer, not the (maybe constrained) anchor
    pState.penHandleBroken = false; // each anchor starts its own drag un-broken
    writePenElement(pState);
}

// ─── Pointer Move ────────────────────────────────────────────────────

export function penOnMove(x: number, y: number, pState: PointerState, _helpers: PointerHelpers, signals: PointerSignals, constrain = false, breakHandle = false, suppressPerspective = false, moveAnchor = false): void {
    penDropIfOrphaned(pState);
    // Hovering near the first anchor with 2+ anchors down means the next click CLOSES the path.
    // Say so: the 12px close tolerance existed but nothing was drawn for it, so whether a click
    // would close the shape or add another anchor was pure guesswork (Anshika, Sep 2026).
    // Illustrator shows a small circle on the pen cursor for exactly this.
    if (pState.isPenBuilding && pState.penAnchors.length >= 2 && !pState.penDragging && !pState.penEdit) {
        const first = firstAnchorWorld(pState);
        const near = Math.hypot(x - first.x, y - first.y) < 12 / store.viewState.scale;
        const hint = near ? first : null;
        const cur = store.penCloseHint;
        if ((hint === null) !== (cur === null)) setStore('penCloseHint', hint);
    } else if (store.penCloseHint) {
        setStore('penCloseHint', null);
    }
    if (!pState.isPenBuilding || !pState.currentId) return;
    signals.setSuggestedBinding(null);
    const { x: px, y: py } = snap(x, y);
    const relX = px - pState.startX;
    const relY = py - pState.startY;

    // Ctrl-drag of an existing anchor or handle (see penOnDown). An anchor carries its handles
    // with it; a handle follows the pairing rule of its anchor — own-length, as when editing
    // with the Node tool, since the far side belongs to a segment already shaped.
    if (pState.penEdit) {
        const { idx, part } = pState.penEdit;
        const a = pState.penAnchors[idx];
        if (!a) { pState.penEdit = null; return; }
        const next = { ...a };
        if (part === 'anchor') { next.x = relX; next.y = relY; }
        else {
            let hx = relX - a.x, hy = relY - a.y;
            if (constrain) { const c = constrainHandleVec(hx, hy); hx = c.x; hy = c.y; }
            if (breakHandle && next.kind === 'smooth') next.kind = 'corner';
            setAnchorHandle(next, part, hx, hy);
        }
        pState.penAnchors[idx] = next;
        writePenElement(pState);
        return;
    }

    // Space held mid-drag: move the anchor being placed instead of pulling its handle —
    // Illustrator's reposition-while-placing. Handles are relative to the anchor, so they ride
    // along; letting go of Space goes back to shaping the handle from the new position.
    const last = pState.penDragLast;
    if (pState.penDragging) pState.penDragLast = { x: relX, y: relY };
    if (pState.penDragging && pState.penActiveIdx >= 0 && moveAnchor) {
        if (last) {
            const a = pState.penAnchors[pState.penActiveIdx];
            pState.penAnchors[pState.penActiveIdx] = { ...a, x: a.x + (relX - last.x), y: a.y + (relY - last.y) };
            writePenElement(pState);
        }
        return;
    }

    if (pState.penDragging && pState.penActiveIdx >= 0) {
        clearDrawSnapMarker();   // pulling a handle: the anchor is already placed
        // Curving the active anchor: out-handle follows the cursor, in-handle mirrors.
        const a = pState.penAnchors[pState.penActiveIdx];
        let ox = relX - a.x;
        let oy = relY - a.y;
        if (constrain) { const c = constrainHandleVec(ox, oy); ox = c.x; oy = c.y; }
        else if (!suppressPerspective) {
            // Aim the handle down a perspective ray. This is the part that makes the grid
            // useful for curves: the tangent leaving an anchor is what reads as "in
            // perspective", and a soft pull keeps the curve drawable rather than locking it.
            const pg = perspectiveSnapActive();
            if (pg) {
                const s = snapVectorToPerspective(pg, pState.startX + a.x, pState.startY + a.y, ox, oy);
                setPerspectiveSnapGuide(s.guide);
                if (s.guide) { ox = s.dx; oy = s.dy; }
            } else {
                setPerspectiveSnapGuide(null);
            }
        }
        // Alt breaks the pair mid-drag: the out handle keeps following the cursor while
        // the in handle stays wherever it had got to, giving the cusp Illustrator's
        // Alt-drag produces. Sticky (see `penHandleBroken`) so letting Alt go doesn't
        // snap the incoming side back into line.
        if (breakHandle) pState.penHandleBroken = true;
        // A fresh anchor arrives as `corner` with no handles; dragging it is what makes it
        // smooth, so promote first and let setAnchorHandle apply the pairing rule. When the
        // pair is broken it stays a corner, which is exactly the cusp we want.
        const next = { ...a, kind: pState.penHandleBroken ? a.kind : ('smooth' as const) };
        setAnchorHandle(next, 'out', ox, oy, { breakPair: pState.penHandleBroken, symmetric: true });
        pState.penAnchors[pState.penActiveIdx] = next;
        writePenElement(pState);
    } else {
        // Rubber-band: preview a segment from the last anchor to the cursor. Constrained
        // here as well as on the click that commits it, so the preview is honest about
        // where the anchor will land.
        const p = placeAnchor(x, y, pState, constrain, suppressPerspective);
        writePenElement(pState, { x: p.x - pState.startX, y: p.y - pState.startY, kind: 'corner' });
    }
}

// ─── Pointer Up ──────────────────────────────────────────────────────

export function penOnUp(pState: PointerState): void {
    penDropIfOrphaned(pState);
    if (!pState.isPenBuilding) return;
    pState.penDragging = false;
    pState.penActiveIdx = -1;
    pState.penHandleBroken = false;
    pState.penEdit = null;
    pState.penDragLast = null;
    writePenElement(pState); // drop the drag preview; keep committed anchors
}

// ─── Finalize (Enter / Esc / double-click) ───────────────────────────

export function penFinalize(pState: PointerState, opts: { keepTool?: boolean } = {}): void {
    penDropIfOrphaned(pState);
    if (!pState.isPenBuilding || !pState.currentId) return;
    const id = pState.currentId;
    // `keepTool` = finished by the Ctrl/Cmd-click gesture, which exists to draw several
    // open paths in a row; dropping back to Selection after each one is what it avoids.
    const done = () => { if (!opts.keepTool) setSelectedTool('selection'); };
    if (pState.penAnchors.length < 2) {
        setStore('elements', els => els.filter(e => e.id !== id));
        resetPen(pState);
        done();
        return;
    }
    writePenElement(pState);
    applyLiveSymmetry(id); // live mirror / quadrant / mandala copies
    setStore('selection', [id]);
    resetPen(pState);
    done();
}

// ─── Undo last anchor (Backspace / Ctrl+Z) ───────────────────────────

/**
 * Step back ONE anchor.
 *
 * Also bound to Ctrl/Cmd+Z while a path is being built (see `handlePenKeys`). The global
 * undo treats the whole in-progress path as a single history entry — it was pushed once,
 * on the first click — so pressing Ctrl+Z after five anchors threw away all five and left
 * the Pen pointing at a deleted element. Reaching for Undo mid-path is the reflex; making
 * it mean "drop that last point" is what everyone expects it to mean.
 */

export function penUndo(pState: PointerState): void {
    penDropIfOrphaned(pState);
    if (!pState.isPenBuilding || !pState.currentId) return;
    if (pState.penAnchors.length <= 1) {
        const id = pState.currentId;
        setStore('elements', els => els.filter(e => e.id !== id));
        resetPen(pState);
        return;
    }
    pState.penAnchors.pop();
    pState.penActiveIdx = -1;
    pState.penDragging = false;
    writePenElement(pState);
}
