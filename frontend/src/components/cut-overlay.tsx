import { Show, createSignal, createEffect, onMount, onCleanup } from 'solid-js';
import { store, toggleCutTool, knifeCut, splitPathAt, locateScissorsCut } from '../store/app-store';
import { windowToWorld, worldToWindow } from '../utils/overlay-transform';
import { hitTestElement } from '../utils/hit-testing';
import type { DrawingElement } from '../types';
import { t } from '../i18n';
import './cut-overlay.css';

/**
 * Knife + Scissors. While the cut tool is active:
 *  • drag a line across shapes → Knife slices each crossed shape into separate pieces.
 *  • a short click on a path → Scissors splits that path where you clicked, or AT an anchor
 *    when the click is within SNAP_PX of one. A marker shows the cut before you click:
 *    filled when it snapped to an anchor, red-crossed where no cut is possible.
 * Knife targets default to the selection (or all shapes when nothing is selected). Esc exits.
 */

/** Screen pixels within which a Scissors click snaps to an anchor (and picks its path). */
const SNAP_PX = 8;
const PICK_PX = 4;
export const CutOverlay = () => {
    const [a, setA] = createSignal<{ x: number; y: number } | null>(null); // world start
    const [b, setB] = createSignal<{ x: number; y: number } | null>(null); // world current
    let dragging = false;
    let downScreen = { x: 0, y: 0 };
    // Where a click here would cut, in world coords — the same answer the click itself uses.
    const [hover, setHover] = createSignal<{ x: number; y: number; snapped: boolean; cuttable: boolean } | null>(null);

    const zoom = () => store.viewState.scale || 1;
    /** The topmost unlocked element under `p`, for the Scissors. */
    const scissorsTarget = (p: { x: number; y: number }): DrawingElement | undefined => {
        const emap = new Map<string, DrawingElement>();
        for (const el of store.elements) emap.set(el.id, el);
        const tol = PICK_PX / zoom();
        return [...store.elements].reverse().find(el => !el.locked && hitTestElement(el, p.x, p.y, tol, store.elements, emap));
    };
    let hoverRaf = 0;
    // Leaving the tool must not leave a marker behind for the next time it opens.
    createEffect(() => { if (!active()) { cancelAnimationFrame(hoverRaf); setHover(null); } });
    const updateHover = (p: { x: number; y: number }) => {
        cancelAnimationFrame(hoverRaf);
        hoverRaf = requestAnimationFrame(() => {
            const hit = scissorsTarget(p);
            const loc = hit ? locateScissorsCut(hit.id, p, SNAP_PX / zoom()) : null;
            setHover(loc ? { x: loc.x, y: loc.y, snapped: loc.snapped, cuttable: loc.cuttable } : null);
        });
    };

    const active = () => store.cutToolActive;
    const toWorld = (e: PointerEvent) => windowToWorld(e.clientX, e.clientY);

    const onDown = (e: PointerEvent) => {
        if (!active()) return;
        e.preventDefault();
        downScreen = { x: e.clientX, y: e.clientY };
        const w = toWorld(e); setA(w); setB(w); dragging = true;
    };
    const onMove = (e: PointerEvent) => {
        if (!active()) return;
        if (dragging) {
            setB(toWorld(e));
            // A drag is the Knife; the Scissors marker would only mislead.
            if (Math.hypot(e.clientX - downScreen.x, e.clientY - downScreen.y) >= 6) setHover(null);
        } else updateHover(toWorld(e));
    };
    const onUp = (e: PointerEvent) => {
        if (!dragging) return;
        dragging = false;
        const dist = Math.hypot(e.clientX - downScreen.x, e.clientY - downScreen.y);
        const p0 = a(), p1 = b();
        if (p0 && p1) {
            if (dist < 6) {
                // Scissors — the topmost path under the click, cut where the marker showed.
                const hit = scissorsTarget(p1);
                if (hit) splitPathAt(hit.id, p1, { snapRadius: SNAP_PX / zoom() });
                updateHover(p1);
            } else {
                knifeCut(p0, p1, store.selection.length ? [...store.selection] : undefined);
            }
        }
        setA(null); setB(null);
        // Illustrator behaviour: the tool stays active after a cut (make several in a row).
        // Exit by picking another tool, clicking Done, or pressing Esc.
    };

    onMount(() => {
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', () => { dragging = false; setA(null); setB(null); });
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && store.cutToolActive) { e.preventDefault(); toggleCutTool(false); } };
        window.addEventListener('keydown', onKey);
        onCleanup(() => {
            cancelAnimationFrame(hoverRaf);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('keydown', onKey);
        });
    });

    /** The Scissors marker in window coordinates. */
    const markerScreen = () => {
        const h = hover(); if (!h) return null;
        const p = worldToWindow(h.x, h.y);
        return { ...h, sx: p.x, sy: p.y };
    };

    const lineScreen = () => {
        const p0 = a(), p1 = b(); if (!p0 || !p1) return null;
        const s0 = worldToWindow(p0.x, p0.y);
        const s1 = worldToWindow(p1.x, p1.y);
        return { x1: s0.x, y1: s0.y, x2: s1.x, y2: s1.y };
    };

    return (
        <Show when={active()}>
            <div class="cut-overlay" onPointerDown={onDown}>
                <svg class="cut-svg">
                    <Show when={lineScreen()}>
                        {(l) => <line x1={l().x1} y1={l().y1} x2={l().x2} y2={l().y2} class="cut-line" />}
                    </Show>
                    <Show when={markerScreen()}>
                        {(m) => (
                            <g class="cut-marker" classList={{ snapped: m().snapped, blocked: !m().cuttable }} data-testid="scissors-marker">
                                <circle cx={m().sx} cy={m().sy} r={m().snapped ? 5 : 4} />
                                <Show when={!m().cuttable}>
                                    <line x1={m().sx - 4} y1={m().sy - 4} x2={m().sx + 4} y2={m().sy + 4} />
                                </Show>
                            </g>
                        )}
                    </Show>
                </svg>
                <div class="cut-hint">
                    {t('cutTool.hint')}
                    <button class="cut-done" onPointerDown={(e) => { e.stopPropagation(); e.preventDefault(); toggleCutTool(false); }}>{t('cutTool.done')}</button>
                </div>
            </div>
        </Show>
    );
};
