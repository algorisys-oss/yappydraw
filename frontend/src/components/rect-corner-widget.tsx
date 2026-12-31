import { Show, For, createSignal, createMemo, onMount, onCleanup } from 'solid-js';
import { store, pushToHistory, updateElement, isLayerLocked } from '../store/app-store';
import { cornerRadiiPx, rectCornerStyle } from '../utils/corner-radius';
import { cornerDepth, cornerSizeForDepth, cornerFrame, maxCornerRadius } from '../utils/path-corners';
import { ROUNDABLE_POLYGON_TYPES, polygonCornerPx } from '../utils/polygon-corners';
import { getPolygonCornerPoints } from '../utils/shape-geometry';
import { worldToWindow, windowToWorld } from '../utils/overlay-transform';
import { t } from '../i18n';
import type { CornerStyle, DrawingElement, PathAnchor } from '../types';
import './node-tool-overlay.css';

/**
 * Corner rings on a live shape, with the Select tool: a rectangle's own corners
 * (`borderRadius`, `radiusTL…BL`) or a polygon's or star's (`cornerRoundness`), in
 * `cornerStyle`, adjusted on the canvas without converting the shape to a path. Each ring sits
 * on its corner's bisector a fixed distance beyond the middle of the cut, the same placement
 * the Node tool's path rings use. A polygon shows rings on its outer (convex) corners only:
 * a star's inner corners round with them, and ten rings on a small star would bury it.
 *
 * - Drag a ring into its corner: all corners round together.
 * - Ctrl/⌘ + drag (rectangles): that corner only (TraceDraw's gesture). A polygon has one
 *   roundness for every corner.
 * - Alt + click: the next corner shape, Round → Scallop → Chamfer.
 *
 * Sizes are stored the way the Properties panel stores them, as a percent of the shorter
 * side, so the rounding keeps its proportions when the shape is resized.
 */

/** Unit steps into each corner, in `cornerRadiiPx` order: TL, TR, BR, BL. */
const INWARD: [number, number][] = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, y]) => [x * Math.SQRT1_2, y * Math.SQRT1_2]) as [number, number][];
const CORNER_KEYS = ['radiusTL', 'radiusTR', 'radiusBR', 'radiusBL'] as const;
const HALF = Math.PI / 4;
/** Screen px from the middle of the cut to the ring: clear of the resize handle. */
const RING_OFFSET = 20;
const RING_HIT = 7;
/** Smaller than this on screen (shorter side, px), and there is no room for rings. */
const MIN_SIDE = 48;

interface Ring { corner: number; x: number; y: number; size: number }

/** A polygon corner in the geometry frame (origin = centre, unrotated). */
interface PolyCorner { index: number; x: number; y: number; bisector: { x: number; y: number }; half: number; max: number }

/**
 * The polygon's convex corners with their bisector and half-angle. Convex = turning the same
 * way as the outline winds (sign of the cross product matches the signed area).
 */
function polygonCorners(points: { x: number; y: number }[], style: CornerStyle): PolyCorner[] {
    const n = points.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const a = points[i], b = points[(i + 1) % n]; area += a.x * b.y - b.x * a.y; }
    const anchors: PathAnchor[] = points.map(p => ({ x: p.x, y: p.y, kind: 'corner' }));
    const out: PolyCorner[] = [];
    for (let i = 0; i < n; i++) {
        const a = points[(i - 1 + n) % n], p = points[i], b = points[(i + 1) % n];
        const cross = (p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x);
        if (cross * area <= 0) continue;
        const f = cornerFrame(anchors, true, i);
        if (!f) continue;
        out.push({ index: i, x: p.x, y: p.y, bisector: f.bisector, half: f.half, max: maxCornerRadius(anchors, true, i, style) });
    }
    return out;
}

export const RectCornerWidget = () => {
    const [tag, setTag] = createSignal<{ x: number; y: number; text: string } | null>(null);
    let drag: { id: string; corner: number; one: boolean } | null = null;

    /**
     * The one rectangle, polygon or star the rings belong to, whenever it is selected on its
     * own. Not only with the Select tool: a shape you just drew stays selected with its drawing
     * tool still active (picking a drawing tool clears the selection, so that is the only way
     * to get there), and that is exactly when you want to round it. Hidden where another
     * on-canvas mode owns the pointer: the Node tool (it has its own rings), presenting, and
     * the Blob Brush / Path Eraser / Puppet Warp / Measure overlays.
     */
    const target = createMemo((): DrawingElement | null => {
        if (store.nodeToolActive || store.appMode === 'presentation') return null;
        if (store.blobBrushActive || store.pathEraserActive || store.puppetWarpActive || store.measureActive || store.dimensionToolActive) return null;
        if (store.selection.length !== 1) return null;
        const el = store.elements.find(e => e.id === store.selection[0]);
        if (!el || el.locked || isLayerLocked(el.layerId)) return null;
        if (el.type !== 'rectangle' && !ROUNDABLE_POLYGON_TYPES.has(el.type)) return null;
        if (el.type !== 'rectangle' && !getPolygonCornerPoints(el)) return null;   // morph frame
        if (Math.min(Math.abs(el.width), Math.abs(el.height)) * store.viewState.scale < MIN_SIDE) return null;
        return el;
    });

    /** Element-local (unrotated) ⇄ world, about the rectangle's centre. */
    const frame = (el: DrawingElement) => {
        const x0 = Math.min(el.x, el.x + el.width), y0 = Math.min(el.y, el.y + el.height);
        const w = Math.abs(el.width), h = Math.abs(el.height);
        const cx = x0 + w / 2, cy = y0 + h / 2;
        const a = el.angle || 0, cos = Math.cos(a), sin = Math.sin(a);
        const toWorld = (lx: number, ly: number) => ({ x: cx + (lx - cx) * cos - (ly - cy) * sin, y: cy + (lx - cx) * sin + (ly - cy) * cos });
        const toLocal = (wx: number, wy: number) => ({ x: cx + (wx - cx) * cos + (wy - cy) * sin, y: cy - (wx - cx) * sin + (wy - cy) * cos });
        const corners: [number, number][] = [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]];
        return { w, h, corners, toWorld, toLocal };
    };

    /** Geometry frame (centre-relative, unrotated) ⇄ world, for polygons. */
    const polyFrame = (el: DrawingElement) => {
        const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
        const a = el.angle || 0, cos = Math.cos(a), sin = Math.sin(a);
        return {
            toWorld: (lx: number, ly: number) => ({ x: cx + lx * cos - ly * sin, y: cy + lx * sin + ly * cos }),
            toLocal: (wx: number, wy: number) => ({ x: (wx - cx) * cos + (wy - cy) * sin, y: -(wx - cx) * sin + (wy - cy) * cos }),
        };
    };
    const cornersOf = (el: DrawingElement) => {
        const pts = getPolygonCornerPoints(el);
        return pts ? polygonCorners(pts, rectCornerStyle(el)) : [];
    };

    const rings = createMemo((): Ring[] => {
        const el = target();
        if (!el) return [];
        if (el.type !== 'rectangle') {
            const style = rectCornerStyle(el), r = polygonCornerPx(el), pf = polyFrame(el);
            const off = RING_OFFSET / store.viewState.scale;
            return cornersOf(el).map(c => {
                const size = Math.min(r, c.max);
                const d = cornerDepth(style, size, c.half) + off;
                const w = pf.toWorld(c.x + c.bisector.x * d, c.y + c.bisector.y * d);
                return { corner: c.index, x: w.x, y: w.y, size };
            });
        }
        const f = frame(el);
        const radii = cornerRadiiPx({ ...el, width: f.w, height: f.h } as any);
        const style = rectCornerStyle(el);
        const off = RING_OFFSET / store.viewState.scale;
        return radii.map((r, corner) => {
            const d = cornerDepth(style, r, HALF) + off;
            const [px, py] = f.corners[corner], [ix, iy] = INWARD[corner];
            const w = f.toWorld(px + ix * d, py + iy * d);
            return { corner, x: w.x, y: w.y, size: r };
        });
    });

    /**
     * A star's or burst's inner-radius handle (`shapeRatio`), drawn on the canvas on the centre
     * line (handle-detection's `control-1`). The top point's ring travels down that line as the
     * corners round, so it can land on the handle: a press nearer the handle goes to it.
     */
    const ratioHandle = (el: DrawingElement) => {
        if (el.type !== 'star' && el.type !== 'burst') return null;
        const ratio = (el.shapeRatio !== undefined ? el.shapeRatio : 25) / 100;
        const local = { x: 0, y: el.height * ratio - el.height / 2 };        // centre-relative
        const w = polyFrame(el).toWorld(local.x, local.y);
        return worldToWindow(w.x, w.y);
    };

    const ringAt = (sx: number, sy: number): Ring | null => {
        let best: { r: Ring; d: number } | null = null;
        for (const r of rings()) {
            const p = worldToWindow(r.x, r.y);
            const d = Math.hypot(p.x - sx, p.y - sy);
            if (d <= RING_HIT && (!best || d < best.d)) best = { r, d };
        }
        const el = target();
        const h = el && best ? ratioHandle(el) : null;
        if (h && Math.hypot(h.x - sx, h.y - sy) <= best!.d) return null;
        return best?.r ?? null;
    };

    const onDown = (e: PointerEvent) => {
        if (e.button !== 0) return;
        const el = target();
        if (!el) return;
        const ring = ringAt(e.clientX, e.clientY);
        if (!ring) return;
        e.preventDefault();
        e.stopPropagation();
        if (e.altKey) {
            const cur = rectCornerStyle(el);
            const next: CornerStyle = cur === 'round' ? 'scallop' : cur === 'scallop' ? 'chamfer' : 'round';
            updateElement(el.id, { cornerStyle: next }, true);
            return;
        }
        pushToHistory();                 // the whole drag is one undo step
        drag = { id: el.id, corner: ring.corner, one: el.type === 'rectangle' && (e.ctrlKey || e.metaKey) };
    };

    const onMove = (e: PointerEvent) => {
        if (!drag) return;
        const el = store.elements.find(x => x.id === drag!.id);
        if (!el) { drag = null; return; }
        if (el.type !== 'rectangle') { movePolygon(el, e); return; }
        const f = frame(el);
        const w = windowToWorld(e.clientX, e.clientY);
        const p = f.toLocal(w.x, w.y);
        const [cx, cy] = f.corners[drag.corner], [ix, iy] = INWARD[drag.corner];
        const along = (p.x - cx) * ix + (p.y - cy) * iy;
        const depth = Math.max(0, along - RING_OFFSET / store.viewState.scale);
        const style = rectCornerStyle(el);
        const shorter = Math.min(f.w, f.h);
        // Percent of the shorter side, capped at 50 (half the side: where the arcs meet).
        const pct = shorter > 0 ? Math.min(50, (cornerSizeForDepth(style, depth, HALF) / shorter) * 100) : 0;
        const rounded = Math.round(pct * 10) / 10;
        if (drag.one) updateElement(el.id, { [CORNER_KEYS[drag.corner]]: rounded } as Partial<DrawingElement>);
        // All corners: the shared value, and no per-corner overrides left to disagree with it.
        else updateElement(el.id, { borderRadius: rounded, radiusTL: undefined, radiusTR: undefined, radiusBR: undefined, radiusBL: undefined });
        const value = (Math.round((rounded / 100) * shorter * 10) / 10).toString();
        setTag({
            x: e.clientX + 14, y: e.clientY + 16,
            text: style === 'round' ? t('pathCommands.cornerRadiusTag', { value }) : t('pathCommands.cornerDistanceTag', { value }),
        });
    };

    /** A polygon's ring: depth along that corner's bisector → one `cornerRoundness` for all. */
    const movePolygon = (el: DrawingElement, e: PointerEvent) => {
        const c = cornersOf(el).find(k => k.index === drag!.corner);
        if (!c) return;
        const w = windowToWorld(e.clientX, e.clientY);
        const p = polyFrame(el).toLocal(w.x, w.y);
        const along = (p.x - c.x) * c.bisector.x + (p.y - c.y) * c.bisector.y;
        const depth = Math.max(0, along - RING_OFFSET / store.viewState.scale);
        const style = rectCornerStyle(el);
        const shorter = Math.min(Math.abs(el.width), Math.abs(el.height));
        // The fillet caps each corner at what its edges allow; store no more than that.
        const size = Math.min(c.max, cornerSizeForDepth(style, depth, c.half));
        const pct = shorter > 0 ? Math.min(50, (size / shorter) * 100) : 0;
        const rounded = Math.round(pct * 10) / 10;
        updateElement(el.id, { cornerRoundness: rounded });
        const value = (Math.round((rounded / 100) * shorter * 10) / 10).toString();
        setTag({
            x: e.clientX + 14, y: e.clientY + 16,
            text: style === 'round' ? t('pathCommands.cornerRadiusTag', { value }) : t('pathCommands.cornerDistanceTag', { value }),
        });
    };

    const onUp = () => { drag = null; setTag(null); };

    onMount(() => {
        window.addEventListener('pointerdown', onDown, true);   // capture: beat the canvas
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
        onCleanup(() => {
            window.removeEventListener('pointerdown', onDown, true);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
        });
    });

    return (
        <Show when={target()}>
            <svg class="node-tool-layer" width="100%" height="100%">
                <For each={rings()}>{(r) => (
                    <circle cx={worldToWindow(r.x, r.y).x} cy={worldToWindow(r.x, r.y).y} r="4.5" class="corner-ring"
                        classList={{ rounded: r.size > 0 }} data-rect-corner-ring={r.corner} />
                )}</For>
            </svg>
            <Show when={tag()}>{(tg) => (
                <div class="corner-tag" style={{ left: `${tg().x}px`, top: `${tg().y}px` }}>{tg().text}</div>
            )}</Show>
        </Show>
    );
};
