import { Show, createSignal, createEffect, onMount, onCleanup } from 'solid-js';
import { store, toggleSegmentDelete } from '../store/app-store';
import { segmentDeleteAt, segmentDeleteInRect, segmentDeleteAlongStroke, segmentDeletePreview } from '../store/segment-delete';
import { windowToWorld, worldToWindow } from '../utils/overlay-transform';
import { t } from '../i18n';
import './cut-overlay.css';

type WorldPt = { x: number; y: number };

/** Screen pixels within which a click picks an outline (TraceDraw: 5). */
const PICK_PX = 5;
/** A drag shorter than this that removes nothing is a click at the press. */
const CLICK_PX = 8;

/**
 * Segment Delete. While it is on:
 *  • click a stretch of a line → it goes, as far as the crossings at its ends (or the line's end);
 *  • drag a box → every stretch the box touches goes;
 *  • Alt+drag → every stretch the freehand stroke crosses goes.
 * The stretch under the pointer is shown in red before you click. Esc or Done exits.
 */
export const SegmentDeleteOverlay = () => {
    const [press, setPress] = createSignal(null as WorldPt | null);
    const [now, setNow] = createSignal(null as WorldPt | null);
    const [freehand, setFreehand] = createSignal(false);
    const [trail, setTrail] = createSignal([] as WorldPt[]);
    const [preview, setPreview] = createSignal(null as WorldPt[] | null);
    let dragging = false;
    let downScreen = { x: 0, y: 0 };
    let raf = 0;

    const active = () => store.segmentDeleteActive;
    const zoom = () => store.viewState.scale || 1;
    const toWorld = (e: PointerEvent) => windowToWorld(e.clientX, e.clientY);

    createEffect(() => { if (!active()) { cancelAnimationFrame(raf); setPreview(null); } });
    const hover = (p: WorldPt) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => setPreview(segmentDeletePreview(p, PICK_PX / zoom())));
    };

    const onDown = (e: PointerEvent) => {
        if (!active() || e.button !== 0) return;
        e.preventDefault();
        downScreen = { x: e.clientX, y: e.clientY };
        const w = toWorld(e);
        setPress(w); setNow(w); setTrail([w]); setFreehand(e.altKey); dragging = true;
    };
    const onMove = (e: PointerEvent) => {
        if (!active()) return;
        const w = toWorld(e);
        if (!dragging) { hover(w); return; }
        setNow(w);
        if (freehand()) setTrail(tr => [...tr, w]);
        if (Math.hypot(e.clientX - downScreen.x, e.clientY - downScreen.y) >= CLICK_PX) { cancelAnimationFrame(raf); setPreview(null); }
    };
    const onUp = (e: PointerEvent) => {
        if (!dragging) return;
        dragging = false;
        const p0 = press(), p1 = toWorld(e);
        const dist = Math.hypot(e.clientX - downScreen.x, e.clientY - downScreen.y);
        if (p0) {
            let changed = 0;
            if (dist >= 2) {
                changed = freehand()
                    ? segmentDeleteAlongStroke([...trail(), p1])
                    : segmentDeleteInRect({ x0: Math.min(p0.x, p1.x), y0: Math.min(p0.y, p1.y), x1: Math.max(p0.x, p1.x), y1: Math.max(p0.y, p1.y) });
            }
            // A click, or a short drag that reached nothing: the stretch under the press.
            if (!changed && dist < CLICK_PX) segmentDeleteAt(p0, PICK_PX / zoom());
        }
        setPress(null); setNow(null); setTrail([]);
        hover(p1);
    };
    const onCancel = () => { dragging = false; setPress(null); setNow(null); setTrail([]); };

    onMount(() => {
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onCancel);
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && store.segmentDeleteActive) { e.preventDefault(); toggleSegmentDelete(false); } };
        window.addEventListener('keydown', onKey);
        onCleanup(() => {
            cancelAnimationFrame(raf);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onCancel);
            window.removeEventListener('keydown', onKey);
        });
    });

    const screenPts = (pts: WorldPt[]) => pts.map(p => { const q = worldToWindow(p.x, p.y); return `${q.x},${q.y}`; }).join(' ');
    const box = () => {
        const a = press(), b = now();
        if (!a || !b || freehand()) return null;
        const s0 = worldToWindow(a.x, a.y), s1 = worldToWindow(b.x, b.y);
        if (Math.hypot(s1.x - s0.x, s1.y - s0.y) < CLICK_PX) return null;
        return { x: Math.min(s0.x, s1.x), y: Math.min(s0.y, s1.y), w: Math.abs(s1.x - s0.x), h: Math.abs(s1.y - s0.y) };
    };

    return (
        <Show when={active()}>
            <div class="cut-overlay" onPointerDown={onDown} data-testid="segment-delete-overlay">
                <svg class="cut-svg">
                    <Show when={preview()}>
                        {(pts) => <polyline points={screenPts(pts())} class="segdel-preview" data-testid="segment-delete-preview" />}
                    </Show>
                    <Show when={box()}>
                        {(b) => <rect x={b().x} y={b().y} width={b().w} height={b().h} class="cut-line segdel-box" />}
                    </Show>
                    <Show when={freehand() && trail().length > 1}>
                        <polyline points={screenPts(trail())} class="cut-line" fill="none" />
                    </Show>
                </svg>
                <div class="cut-hint">
                    {t('segmentDelete.hint')}
                    <button class="cut-done" onPointerDown={(e) => { e.stopPropagation(); e.preventDefault(); toggleSegmentDelete(false); }}>{t('segmentDelete.done')}</button>
                </div>
            </div>
        </Show>
    );
};
