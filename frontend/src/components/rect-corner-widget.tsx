import { Show, For, createSignal, createMemo, onMount, onCleanup } from 'solid-js';
import { store, pushToHistory, updateElement, isLayerLocked } from '../store/app-store';
import { cornerRadiiPx, rectCornerStyle } from '../utils/corner-radius';
import { cornerDepth, cornerSizeForDepth } from '../utils/path-corners';
import { worldToWindow, windowToWorld } from '../utils/overlay-transform';
import { t } from '../i18n';
import type { CornerStyle, DrawingElement } from '../types';
import './node-tool-overlay.css';

/**
 * Corner rings on a live rectangle, with the Select tool — the rectangle's own corners
 * (`borderRadius`, `radiusTL…BL`, `cornerStyle`) adjusted on the canvas, without converting
 * it to a path. Each ring sits on its corner's diagonal a fixed distance beyond the middle of
 * the cut, the same placement the Node tool's path rings use.
 *
 * - Drag a ring into its corner: all four corners round together.
 * - Ctrl/⌘ + drag: that corner only (TraceDraw's gesture; Illustrator's is to pick it first).
 * - Alt + click: the next corner shape, Round → Scallop → Chamfer.
 *
 * Sizes are stored the way the Properties panel stores them, as a percent of the shorter
 * side, so the rounding keeps its proportions when the rectangle is resized.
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

export const RectCornerWidget = () => {
    const [tag, setTag] = createSignal<{ x: number; y: number; text: string } | null>(null);
    let drag: { id: string; corner: number; one: boolean } | null = null;

    /** The one rectangle the rings belong to, when the Select tool is idle on it. */
    const target = createMemo((): DrawingElement | null => {
        if (store.selectedTool !== 'selection' || store.nodeToolActive || store.appMode === 'presentation') return null;
        if (store.selection.length !== 1) return null;
        const el = store.elements.find(e => e.id === store.selection[0]);
        if (!el || el.type !== 'rectangle' || el.locked || isLayerLocked(el.layerId)) return null;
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

    const rings = createMemo((): Ring[] => {
        const el = target();
        if (!el) return [];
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

    const ringAt = (sx: number, sy: number): Ring | null => {
        let best: { r: Ring; d: number } | null = null;
        for (const r of rings()) {
            const p = worldToWindow(r.x, r.y);
            const d = Math.hypot(p.x - sx, p.y - sy);
            if (d <= RING_HIT && (!best || d < best.d)) best = { r, d };
        }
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
        drag = { id: el.id, corner: ring.corner, one: e.ctrlKey || e.metaKey };
    };

    const onMove = (e: PointerEvent) => {
        if (!drag) return;
        const el = store.elements.find(x => x.id === drag!.id);
        if (!el) { drag = null; return; }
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
