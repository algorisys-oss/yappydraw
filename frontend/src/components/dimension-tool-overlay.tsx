import { For, Show, createMemo, createSignal, onCleanup, onMount } from 'solid-js';
import {
    store, addPointDimension, isLayerVisible, pushToHistory, removeDimension, toggleDimensionTool, updateDimension,
} from '../store/app-store';
import {
    autoDirection, dimensionLabel, offsetThrough, pointsGeometry,
    type DimensionDirection, type DimensionEnd, type DimensionGeometry, type Pt,
} from '../utils/dimension-geometry';
import { attachEnd, dimensionScale, resolveDimension } from '../utils/dimension-ends';
import { clearDrawSnapMarker, snapDrawPoint } from '../utils/draw-snap-store';
import { constrainToAngle } from '../utils/angle-constrain';
import { windowToWorld, worldToWindow } from '../utils/overlay-transform';
import { measureUnit, scaleAt } from '../utils/measure-settings';
import { t } from '../i18n';
import './cut-overlay.css';
import './dimension-tool-overlay.css';

const MODES = ['auto', 'aligned', 'horizontal', 'vertical'] as const;
type Mode = typeof MODES[number];

/** Screen px a press may move and still be a click. */
const CLICK_PX = 5;
/** Screen px from an existing dimension's line or label that picks it. */
const PICK_PX = 7;
/** A click this close (screen px) to the measured line itself gives the line its usual gap. */
const NEAR_PX = 6;

/** Kept while the app is open: someone dimensioning a plan stays in the mode they chose. */
const [mode, setMode] = createSignal<Mode>('auto');

/**
 * The Dimension tool. While it is on:
 *  • click a point, click a second, click where the line goes → a dimension that stays on the
 *    drawing. Dragging from the first point to the second works too;
 *  • points snap to corners, midpoints, centres and crossings. On a shape, they stay on it;
 *  • with nothing started, drag an existing dimension to move its line, or click it and press
 *    Delete.
 * Esc steps back: the point just placed, then the picked dimension, then the tool.
 */
const DimensionToolOverlay = () => {
    const [first, setFirst] = createSignal<DimensionEnd | null>(null);
    const [second, setSecond] = createSignal<DimensionEnd | null>(null);
    const [at, setAt] = createSignal<Pt | null>(null);
    const [picked, setPicked] = createSignal<string | null>(null);
    const [over, setOver] = createSignal<string | null>(null);
    let press: { x: number; y: number; startedFirst: boolean } | null = null;
    let moving: { id: string; grab: number; saved: boolean } | null = null;

    const zoom = () => store.viewState.scale || 1;
    const find = (id: string) => store.elements.find(e => e.id === id);
    const visible = () => store.elements.filter(e => isLayerVisible(e.layerId));
    const canMove = (id: string) => store.dimensionAnnotations.find(d => d.id === id)?.measure === 'points';

    /** The point the pointer means: snapped, or with Shift held to clean 15° steps from the first. */
    const aim = (e: PointerEvent): Pt & { snapped: boolean } => {
        const w = windowToWorld(e.clientX, e.clientY), a = first();
        const s = snapDrawPoint(w.x, w.y, { from: a });
        if (s) return { x: s.x, y: s.y, snapped: s.kind !== 'guide' };
        if (a && e.shiftKey) return { ...constrainToAngle(a.x, a.y, w.x, w.y, 15), snapped: false };
        return { ...w, snapped: false };
    };
    const toEnd = (p: Pt & { snapped: boolean }): DimensionEnd =>
        p.snapped ? attachEnd(p, visible()) : { x: p.x, y: p.y };

    const direction = (a: Pt, b: Pt, p: Pt): DimensionDirection => {
        const m = mode();
        return m === 'auto' ? autoDirection(a, b, p) : m;
    };
    const offsetAt = (a: Pt, b: Pt, dir: DimensionDirection, p: Pt) => {
        const off = offsetThrough(a, b, dir, p);
        return Math.abs(off) * zoom() < NEAR_PX && dir === 'aligned' ? (off < 0 ? -24 : 24) / zoom() : off;
    };

    /** Every dimension as drawn, for picking. */
    const drawn = createMemo(() => store.dimensionAnnotations.flatMap(d => {
        const g = resolveDimension(d, find);
        return g ? [{ id: d.id, g }] : [];
    }));
    const pickAt = (p: Pt): string | null => {
        const reach = PICK_PX / zoom();
        for (let i = drawn().length - 1; i >= 0; i--) {
            const { id, g } = drawn()[i];
            if (Math.abs(p.x - g.mid.x) < 24 / zoom() && Math.abs(p.y - g.mid.y) < 10 / zoom()) return id;
            if (!g.d1 || !g.d2) continue;
            const dx = g.d2.x - g.d1.x, dy = g.d2.y - g.d1.y, len2 = dx * dx + dy * dy;
            const u = len2 ? Math.max(0, Math.min(1, ((p.x - g.d1.x) * dx + (p.y - g.d1.y) * dy) / len2)) : 0;
            if (Math.hypot(g.d1.x + u * dx - p.x, g.d1.y + u * dy - p.y) < reach) return id;
        }
        return null;
    };

    const reset = () => { setFirst(null); setSecond(null); press = null; clearDrawSnapMarker(); };
    const place = (p: Pt) => {
        const a = first()!, b = second()!, dir = direction(a, b, p);
        setPicked(addPointDimension(a, b, dir, offsetAt(a, b, dir, p)));
        reset();
    };

    const onDown = (e: PointerEvent) => {
        if (e.button !== 0) return;
        e.preventDefault();
        const w = windowToWorld(e.clientX, e.clientY);
        if (second()) { place(w); return; }
        const p = aim(e);
        setAt(p);
        if (!first()) {
            // An existing dimension under the pointer, unless the pointer is on a point to measure from.
            const hit = p.snapped ? null : pickAt(w);
            setPicked(hit);
            if (hit) {
                clearDrawSnapMarker();
                const d = store.dimensionAnnotations.find(x => x.id === hit)!, g = drawn().find(x => x.id === hit)!.g;
                if (canMove(hit)) moving = { id: hit, grab: d.offset - offsetThrough(g.e1!, g.e2!, d.direction ?? 'aligned', w), saved: false };
                return;
            }
            setFirst(toEnd(p));
            press = { x: e.clientX, y: e.clientY, startedFirst: true };
        } else {
            press = { x: e.clientX, y: e.clientY, startedFirst: false };
        }
    };

    const onMove = (e: PointerEvent) => {
        const w = windowToWorld(e.clientX, e.clientY);
        if (moving) {
            const d = store.dimensionAnnotations.find(x => x.id === moving!.id), g = drawn().find(x => x.id === moving!.id)?.g;
            if (!d || !g) { moving = null; return; }
            const offset = offsetThrough(g.e1!, g.e2!, d.direction ?? 'aligned', w) + moving.grab;
            if (Math.abs(offset - d.offset) < 0.5 / zoom()) return;
            if (!moving.saved) { pushToHistory(); moving.saved = true; }
            updateDimension(d.id, { offset });
            return;
        }
        if (second()) { setAt(w); clearDrawSnapMarker(); return; }
        const p = aim(e);
        setAt(p);
        setOver(!first() && !p.snapped ? pickAt(w) : null);
    };

    const onUp = (e: PointerEvent) => {
        if (moving) { moving = null; return; }
        if (!press) return;
        const { startedFirst, x, y } = press;
        press = null;
        // A press that placed the first point needs a drag to place the second as well.
        if (startedFirst && Math.hypot(e.clientX - x, e.clientY - y) <= CLICK_PX) return;
        const p = aim(e), a = first();
        if (!a || Math.hypot(p.x - a.x, p.y - a.y) * zoom() < 2) return;
        setSecond(toEnd(p));
        setAt(p);
        clearDrawSnapMarker();
    };
    const onCancel = () => { moving = null; reset(); };

    onMount(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.target as HTMLElement)?.closest?.('input, textarea, [contenteditable="true"]')) return;
            const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
            if (e.key === 'Escape') {
                eat();
                if (second()) setSecond(null);
                else if (first()) reset();
                else if (picked()) setPicked(null);
                else toggleDimensionTool(false);
            } else if ((e.key === 'Delete' || e.key === 'Backspace') && picked()) {
                // Ours before the canvas's, which would delete the selected shapes.
                eat();
                removeDimension(picked()!);
                setPicked(null);
            }
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onCancel);
        window.addEventListener('keydown', onKey, true);
        onCleanup(() => {
            clearDrawSnapMarker();
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onCancel);
            window.removeEventListener('keydown', onKey, true);
        });
    });

    /** What the next click would make. */
    const preview = (): { g: DimensionGeometry; label: string } | null => {
        const a = first(), p = at();
        if (!a || !p) return null;
        const b = second() ?? p, dir = second() ? direction(a, b, p) : 'aligned';
        const g = pointsGeometry(a, b, dir, second() ? offsetAt(a, b, dir, p) : 0);
        const dim = { id: '', targetId: '', measure: 'points' as const, offset: 0 };
        return { g, label: dimensionLabel(dim, g, measureUnit(), dimensionScale(dim, g, () => undefined, scaleAt)) };
    };
    const line = (p: Pt, q: Pt, cls: string) => {
        const a = worldToWindow(p.x, p.y), b = worldToWindow(q.x, q.y);
        return <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} class={cls} />;
    };
    const marked = () => {
        const id = picked() ?? over();
        return id ? drawn().find(d => d.id === id)?.g ?? null : null;
    };
    const hint = () => second() ? t('dimensionTool.hintPlace') : first() ? t('dimensionTool.hintSecond')
        : picked() ? t('dimensionTool.hintPicked') : t('dimensionTool.hintFirst');

    return (
        <div class="cut-overlay dim-overlay" classList={{ 'is-over': !!over() && canMove(over()!) }} data-testid="dimension-tool-overlay"
            onPointerDown={onDown}
            onWheel={(e) => {
                // Two points of a plan are often a zoom apart: scrolling still moves the canvas.
                document.querySelector('.canvas-drop-zone canvas')?.dispatchEvent(new WheelEvent('wheel', e));
            }}>
            <svg class="cut-svg">
                <Show when={marked()}>
                    {(g) => <Show when={g().d1 && g().d2} fallback={(() => {
                        const c = worldToWindow(g().mid.x, g().mid.y);
                        return <rect x={c.x - 30} y={c.y - 11} width={60} height={22} rx={4} class="dim-marked" />;
                    })()}>{line(g().d1!, g().d2!, 'dim-marked')}</Show>}
                </Show>
                <Show when={preview()}>
                    {(p) => (
                        <>
                            {line(p().g.e1!, p().g.d1!, 'dim-ext')}
                            {line(p().g.e2!, p().g.d2!, 'dim-ext')}
                            {line(p().g.d1!, p().g.d2!, 'dim-line')}
                        </>
                    )}
                </Show>
            </svg>
            <Show when={preview()}>
                {(p) => {
                    const c = () => worldToWindow(p().g.mid.x, p().g.mid.y);
                    return <div class="dim-label" data-testid="dimension-preview" style={{ left: `${c().x}px`, top: `${c().y}px` }}>{p().label}</div>;
                }}
            </Show>
            <div class="cut-hint dim-hint">
                <span aria-live="polite">{hint()}</span>
                <select class="dim-mode" data-testid="dimension-mode" aria-label={t('dimensionTool.mode')} title={t('dimensionTool.mode')}
                    value={mode()} onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) => { setMode(e.currentTarget.value as Mode); e.currentTarget.blur(); }}>
                    <For each={MODES}>{(m) => <option value={m}>{t(`dimensionTool.${m}`)}</option>}</For>
                </select>
                <button class="cut-done" onPointerDown={(e) => { e.stopPropagation(); e.preventDefault(); toggleDimensionTool(false); }}>{t('segmentDelete.done')}</button>
            </div>
        </div>
    );
};

export default DimensionToolOverlay;
