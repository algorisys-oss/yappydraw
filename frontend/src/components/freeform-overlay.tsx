import { Show, For, createMemo, createSignal, onMount, onCleanup } from 'solid-js';
import { store, setFreeformPoint, removeFreeformPoint, pushToHistory } from '../store/app-store';
import { worldToWindow, windowToWorld } from '../utils/overlay-transform';
import { elementMatrix } from '../utils/element-matrix';
import { t } from '../i18n';
import './mesh-overlay.css';

/**
 * Freeform-gradient points on the canvas. While `store.freeformEditActive` and one element with
 * a freeform fill is selected, each point is a draggable colour dot on the shape: drag to move,
 * click to recolour, Alt+click to remove. Points map through the element's own render transform
 * (rotate/flip/shear) so they sit on the drawn shape.
 */
export const FreeformOverlay = () => {
    let colorInput: HTMLInputElement | undefined;
    const [pending, setPending] = createSignal<number | null>(null);

    const target = () => {
        if (!store.freeformEditActive || store.selection.length !== 1) return null;
        const el = store.elements.find(e => e.id === store.selection[0]);
        return el?.fillStyle === 'freeform' && el.freeformGradient ? el : null;
    };

    const ctx = createMemo(() => {
        const el = target();
        if (!el) return null;
        const M = elementMatrix(el as any);
        const det = M.a * M.d - M.b * M.c;
        const Minv = Math.abs(det) > 1e-9 ? { a: M.d / det, b: -M.b / det, c: -M.c / det, d: M.a / det } : null;
        return { el, M, Minv, cx: el.x + el.width / 2, cy: el.y + el.height / 2, w: el.width, h: el.height };
    });

    const toScreen = (nx: number, ny: number) => {
        const c = ctx()!;
        const lx = (nx - 0.5) * c.w, ly = (ny - 0.5) * c.h;
        return worldToWindow(c.cx + c.M.a * lx + c.M.c * ly, c.cy + c.M.b * lx + c.M.d * ly);
    };
    const toNorm = (sx: number, sy: number) => {
        const c = ctx();
        if (!c || !c.Minv) return null;
        const w = windowToWorld(sx, sy);
        const dx = w.x - c.cx, dy = w.y - c.cy;
        return { x: (c.Minv.a * dx + c.Minv.c * dy) / c.w + 0.5, y: (c.Minv.b * dx + c.Minv.d * dy) / c.h + 0.5 };
    };

    const dots = createMemo(() => {
        const c = ctx();
        if (!c) return null;
        return c.el.freeformGradient!.points.map((p, i) => ({ i, color: p.color, ...toScreen(p.x, p.y) }));
    });

    let drag: { i: number; sx: number; sy: number; moved: boolean } | null = null;
    const onDown = (i: number, e: PointerEvent) => {
        e.preventDefault(); e.stopPropagation();
        if (e.altKey) { removeFreeformPoint(store.selection[0], i); return; }
        drag = { i, sx: e.clientX, sy: e.clientY, moved: false };
    };
    const onMove = (e: PointerEvent) => {
        if (!drag) return;
        if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 3) return;
        if (!drag.moved) { pushToHistory(); drag.moved = true; }
        const n = toNorm(e.clientX, e.clientY);
        if (n) setFreeformPoint(store.selection[0], drag.i, { x: n.x, y: n.y }, false);
    };
    const onUp = () => {
        if (!drag) return;
        const d = drag; drag = null;
        if (!d.moved && colorInput) {
            const p = target()?.freeformGradient?.points[d.i];
            setPending(d.i);
            colorInput.value = p && /^#[0-9a-fA-F]{6}$/.test(p.color) ? p.color : '#000000';
            colorInput.click();
        }
    };
    const cancel = () => { drag = null; };

    onMount(() => {
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', cancel);
        onCleanup(() => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', cancel);
        });
    });

    return (
        <Show when={dots()}>
            <div class="mesh-overlay" data-testid="freeform-overlay">
                <For each={dots()!}>{(d) => (
                    <div class="mesh-node freeform-node" data-testid={`freeform-point-${d.i}`}
                        style={{ left: `${d.x}px`, top: `${d.y}px`, background: d.color }}
                        title={t('freeform.pointHint')}
                        onPointerDown={(e) => onDown(d.i, e)} />
                )}</For>
                <input ref={colorInput} type="color" class="mesh-color-input"
                    onInput={(e) => { const i = pending(); if (i !== null) setFreeformPoint(store.selection[0], i, { color: e.currentTarget.value }, false); }}
                    onChange={(e) => { const i = pending(); if (i !== null) setFreeformPoint(store.selection[0], i, { color: e.currentTarget.value }); }} />
            </div>
        </Show>
    );
};

export default FreeformOverlay;
