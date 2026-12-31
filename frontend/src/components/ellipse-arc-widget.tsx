import { Show, For, createSignal, createMemo, onMount, onCleanup } from 'solid-js';
import { store, pushToHistory, updateElement, isLayerLocked } from '../store/app-store';
import { worldToWindow, windowToWorld } from '../utils/overlay-transform';
import { arcParams, angleOfPoint, pointAt, sweepOf, norm360, type EllipseKind } from '../utils/ellipse-arc';
import { t } from '../i18n';
import type { DrawingElement } from '../types';
import './node-tool-overlay.css';

/**
 * Pie / arc / ring handles on a selected ellipse (TraceDraw's Ellipse node drag), live: the
 * shape stays an ellipse with angles, editable at any time.
 *
 * - A whole ellipse shows one handle just inside its right edge (0°). Drag it round: the
 *   ellipse opens into a **pie** while the pointer is inside the outline, an **arc** (an open
 *   line) while it is outside.
 * - A pie or an arc shows a handle at each end (inside the outline for a pie, outside for an
 *   arc); dragging either switches between the two by the same rule.
 * - A ring shows its two ends on the band, and a third handle on the inner edge sets the hole.
 * - Ctrl/⌘ while dragging: 15° steps. Ending on the other angle (within 3°) closes the shape.
 *
 * Handles sit off the outline so they never land on a resize handle (those are at 0°, 90°…).
 */
const HANDLE_OFFSET = 14;      // screen px from the outline
const HIT = 7;
const MIN_SIDE = 40;           // screen px: smaller than this, no handles

type Which = 'start' | 'end' | 'inner';
interface Handle { which: Which; x: number; y: number }

export const EllipseArcWidget = () => {
    const [tag, setTag] = createSignal<{ x: number; y: number; text: string } | null>(null);
    let drag: { id: string; which: Which; pushed: boolean } | null = null;

    const target = createMemo((): DrawingElement | null => {
        if (store.nodeToolActive || store.appMode === 'presentation') return null;
        if (store.blobBrushActive || store.pathEraserActive || store.puppetWarpActive || store.measureActive || store.dimensionToolActive) return null;
        if (store.selection.length !== 1) return null;
        const el = store.elements.find(e => e.id === store.selection[0]);
        if (!el || el.type !== 'circle' || el.locked || isLayerLocked(el.layerId)) return null;
        if (Math.min(Math.abs(el.width), Math.abs(el.height)) * store.viewState.scale < MIN_SIDE) return null;
        return el;
    });

    /** Centred, unrotated frame ⇄ world. */
    const frame = (el: DrawingElement) => {
        const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
        const a = el.angle || 0, cos = Math.cos(a), sin = Math.sin(a);
        return {
            rx: Math.abs(el.width) / 2, ry: Math.abs(el.height) / 2,
            toWorld: (lx: number, ly: number) => ({ x: cx + lx * cos - ly * sin, y: cy + lx * sin + ly * cos }),
            toLocal: (wx: number, wy: number) => ({ x: (wx - cx) * cos + (wy - cy) * sin, y: -(wx - cx) * sin + (wy - cy) * cos }),
        };
    };

    /** The point at `deg`, moved `off` world units off the outline along the radius (+ out). */
    const offPoint = (rx: number, ry: number, deg: number, scale: number, off: number) => {
        const p = pointAt(rx, ry, deg), len = Math.hypot(p.x, p.y) || 1;
        return { x: p.x * scale + (p.x / len) * off, y: p.y * scale + (p.y / len) * off };
    };

    const handles = createMemo((): Handle[] => {
        const el = target();
        if (!el) return [];
        const f = frame(el), ap = arcParams(el);
        const off = HANDLE_OFFSET / store.viewState.scale;
        const place = (which: Which, l: { x: number; y: number }) => { const w = f.toWorld(l.x, l.y); return { which, x: w.x, y: w.y }; };
        if (ap.kind === 'ellipse') return [place('start', offPoint(f.rx, f.ry, 0, 1, -off))];
        const whole = sweepOf(ap.start, ap.end) >= 360;
        if (ap.kind === 'ring') {
            const k = ap.inner / 100, mid = (1 + k) / 2;
            const midDeg = ap.start + sweepOf(ap.start, ap.end) / 2;
            const out = [place('start', offPoint(f.rx, f.ry, ap.start, mid, 0))];
            if (!whole) out.push(place('end', offPoint(f.rx, f.ry, ap.end, mid, 0)));
            out.push(place('inner', offPoint(f.rx, f.ry, whole ? 90 : midDeg, k, 0)));
            return out;
        }
        const o = ap.kind === 'arc' ? off : -off;
        const out = [place('start', offPoint(f.rx, f.ry, ap.start, 1, o))];
        if (!whole) out.push(place('end', offPoint(f.rx, f.ry, ap.end, 1, o)));
        return out;
    });

    const handleAt = (sx: number, sy: number): Handle | null => {
        let best: { h: Handle; d: number } | null = null;
        for (const h of handles()) {
            const p = worldToWindow(h.x, h.y);
            const d = Math.hypot(p.x - sx, p.y - sy);
            if (d <= HIT && (!best || d < best.d)) best = { h, d };
        }
        return best?.h ?? null;
    };

    const onDown = (e: PointerEvent) => {
        if (e.button !== 0) return;
        const el = target();
        if (!el) return;
        const h = handleAt(e.clientX, e.clientY);
        if (!h) return;
        e.preventDefault();
        e.stopPropagation();
        drag = { id: el.id, which: h.which, pushed: false };
    };

    const onMove = (e: PointerEvent) => {
        if (!drag) return;
        const el = store.elements.find(x => x.id === drag!.id);
        if (!el) { drag = null; return; }
        const f = frame(el), ap = arcParams(el);
        const w = windowToWorld(e.clientX, e.clientY);
        const p = f.toLocal(w.x, w.y);
        if (!drag.pushed) { pushToHistory(); drag.pushed = true; }   // the whole drag: one undo step
        const r = Math.hypot(p.x / (f.rx || 1), p.y / (f.ry || 1));
        if (drag.which === 'inner') {
            const pct = Math.round(Math.min(95, Math.max(1, r * 100)));
            updateElement(el.id, { ringInner: pct });
            setTag({ x: e.clientX + 14, y: e.clientY + 16, text: t('ellipseArc.holeTag', { value: String(pct) }) });
            return;
        }
        let deg = angleOfPoint(f.rx, f.ry, p.x, p.y);
        deg = (e.ctrlKey || e.metaKey) ? Math.round(deg / 15) * 15 : Math.round(deg);
        deg = norm360(deg);
        // The other end stays; from a whole ellipse, the end is where the handle started (0°).
        const other = ap.kind === 'ellipse' ? 0 : drag.which === 'start' ? ap.end : ap.start;
        if (Math.abs(((deg - norm360(other) + 540) % 360) - 180) <= 3) deg = norm360(other);
        let kind: EllipseKind = ap.kind;
        if (ap.kind !== 'ring') kind = r <= 1 ? 'pie' : 'arc';
        const patch: Partial<DrawingElement> = { ellipseKind: kind };
        if (ap.kind === 'ellipse') { patch.arcStart = deg; patch.arcEnd = 0; }
        else if (drag.which === 'start') patch.arcStart = deg;
        else patch.arcEnd = deg;
        updateElement(el.id, patch);
        setTag({ x: e.clientX + 14, y: e.clientY + 16, text: t('ellipseArc.angleTag', { value: String(deg), kind: t(`ellipseArc.kind_${kind}`) }) });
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
                <For each={handles()}>{(h) => (
                    <rect x={worldToWindow(h.x, h.y).x - 4.5} y={worldToWindow(h.x, h.y).y - 4.5} width="9" height="9"
                        transform={`rotate(45 ${worldToWindow(h.x, h.y).x} ${worldToWindow(h.x, h.y).y})`}
                        class="arc-handle" data-arc-handle={h.which} />
                )}</For>
            </svg>
            <Show when={tag()}>{(tg) => (
                <div class="corner-tag" style={{ left: `${tg().x}px`, top: `${tg().y}px` }}>{tg().text}</div>
            )}</Show>
        </Show>
    );
};
