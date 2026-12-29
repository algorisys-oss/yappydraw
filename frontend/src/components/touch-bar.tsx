/**
 * Undo, redo, delete, duplicate and deselect within reach of a thumb, for drawing without a
 * keyboard. On by default on touch screens; drag the grip to move it (remembered). Phones have
 * their own undo and redo buttons above the toolbar.
 */
import { For, Show, createSignal, onCleanup, onMount, type Component } from 'solid-js';
import { BoxSelect, Copy, GripHorizontal, Redo2, Trash2, Undo2 } from 'lucide-solid';
import { store, deleteElements, redo, setStore, smartDuplicate, undo } from '../store/app-store';
import { isPhoneWidth } from '../utils/dock-layout';
import { tryPointUndo } from '../utils/point-undo';
import { t } from '../i18n';
import './touch-bar.css';

const KEY = 'yappy:touchBarPos';

export const TouchBar: Component = () => {
    let bar: HTMLDivElement | undefined;
    const [pos, setPos] = createSignal<{ x: number; y: number } | null>(null);
    /** On screen, whatever the window's size is now. */
    const clamp = (p: { x: number; y: number }) => ({
        x: Math.max(4, Math.min(p.x, window.innerWidth - (bar?.offsetWidth ?? 54) - 4)),
        y: Math.max(56, Math.min(p.y, window.innerHeight - (bar?.offsetHeight ?? 254) - 32)),
    });
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
        if (Number.isFinite(saved?.x) && Number.isFinite(saved?.y)) setPos({ x: saved.x, y: saved.y });
    } catch { /* storage blocked, or not ours */ }
    const refit = () => setPos(p => p && clamp(p));
    onMount(() => { refit(); window.addEventListener('resize', refit); });
    onCleanup(() => window.removeEventListener('resize', refit));

    const drag = (e: PointerEvent) => {
        const r = bar!.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
        const move = (ev: PointerEvent) => { if (ev.pointerId === e.pointerId) setPos(clamp({ x: ev.clientX - dx, y: ev.clientY - dy })); };
        const up = (ev: PointerEvent) => {
            if (ev.pointerId !== e.pointerId) return;
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
            window.removeEventListener('pointercancel', up);
            try { localStorage.setItem(KEY, JSON.stringify(pos())); } catch { /* storage blocked */ }
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
    };

    const none = () => store.selection.length === 0;
    const buttons: { icon: Component<{ size?: number }>; label: () => string; off: () => boolean; run: () => void }[] = [
        { label: () => t('touchBar.undo'), icon: Undo2, off: () => store.undoStackLength === 0, run: () => { if (!tryPointUndo()) undo(); } },
        { label: () => t('touchBar.redo'), icon: Redo2, off: () => store.redoStackLength === 0, run: redo },
        { label: () => t('touchBar.duplicate'), icon: Copy, off: none, run: () => { smartDuplicate(); } },
        { label: () => t('touchBar.delete'), icon: Trash2, off: none, run: () => deleteElements([...store.selection]) },
        { label: () => t('touchBar.deselect'), icon: BoxSelect, off: none, run: () => setStore('selection', []) },
    ];

    return (
        <Show when={store.showTouchBar && !isPhoneWidth()}>
            <div ref={bar} class="touch-bar" classList={{ placed: !!pos() }} role="toolbar" aria-label={t('touchBar.name')}
                style={pos() ? { left: `${pos()!.x}px`, top: `${pos()!.y}px` } : {}}>
                <div class="touch-bar-grip" title={t('touchBar.move')} onPointerDown={drag}><GripHorizontal size={18} /></div>
                <For each={buttons}>{b => (
                    <button type="button" title={b.label()} aria-label={b.label()} disabled={b.off()} onClick={b.run}><b.icon size={20} /></button>
                )}</For>
            </div>
        </Show>
    );
};
