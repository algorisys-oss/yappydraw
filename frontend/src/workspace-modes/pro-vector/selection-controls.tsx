import { For, Show, createEffect, createMemo, createSignal, onCleanup, onMount, type Component, type JSX } from "solid-js";
import {
    RotateCcw, RotateCw, FlipHorizontal2, FlipVertical2, Lock, Unlock,
    ArrowUpToLine, ArrowDownToLine, SquareSquare, MoreHorizontal,
} from "lucide-solid";
import {
    store, moveSelectedElements, updateGlobalSettings, bringToFront, sendToBack,
} from "../../store/app-store";
import { flipSelected } from "../../utils/object-context-actions";
import { pxToUnit, type MeasurementUnit } from "../../utils/units";
import MathNumberInput from "../../components/math-number-input";
import { t } from "../../i18n";
import { selectionBounds, scalePatches, hasFreeRotation, refPointAt, displayAngle, angleDelta, rotatePatches } from "./selection-math";
import { currentRefPoint } from "./ref-point";
import { previewBounds, setPreviewBounds } from "./preview-bounds";
import RefPointPicker from "./ref-point-picker";
import NodeBar from "./node-bar";
import { applyPatches, rotateSelection90 } from "./actions";

const UNITS: MeasurementUnit[] = ['px', 'mm', 'in'];

/**
 * Pro Vector's selection controls — the top bar's contextual middle while something is
 * selected: a reference-point picker, then X / Y (of that point) / W / H of the selection's on-screen
 * box (rotation included) in the document's measurement unit, lock ratio,
 * quarter turns, flips and stacking. Edits act on the selection as a whole (its
 * bounds), the way one object would move; each committed edit is one undo step.
 */
export const SelectionControls: Component = () => {
    const [lockRatio, setLockRatio] = createSignal(false);

    const selected = createMemo(() => {
        const ids = new Set(store.selection);
        return store.elements.filter(e => ids.has(e.id));
    });
    /** What the bar shows: the outline, or with preview bounds on, the stroke's outer edge. */
    const bounds = createMemo(() => selectionBounds(selected() as any, { stroke: previewBounds() }));
    /** The outline alone — what a resize scales. */
    const geometric = createMemo(() => selectionBounds(selected() as any));
    /** A freely turned object can only resize in proportion (see scalePatches), so the lock shows as on. */
    const forcedRatio = createMemo(() => hasFreeRotation(selected() as any));
    const ratioOn = () => lockRatio() || forcedRatio();
    const visible = () => !store.nodeToolActive && store.selectedTool === 'selection' && !!bounds();

    const unit = (): MeasurementUnit => {
        const u = store.globalSettings.measurementUnit as MeasurementUnit | undefined;
        return u && UNITS.includes(u) ? u : 'px';
    };
    const perPx = () => pxToUnit(1, unit());
    const show = (px: number) => Math.round(pxToUnit(px, unit()) * 100) / 100;
    const toPx = (v: number) => v / perPx();

    /** The reference point of the selection — what X/Y show and set. */
    const ref = () => { const b = bounds(); return b ? refPointAt(b, currentRefPoint()) : { x: 0, y: 0 }; };

    const setPos = (axis: 'x' | 'y', v: number) => {
        const b = bounds();
        if (!b || !Number.isFinite(v)) return;
        const d = toPx(v) - ref()[axis];
        if (Math.abs(d) < 1e-9) return;
        moveSelectedElements(axis === 'x' ? d : 0, axis === 'y' ? d : 0, true);
    };

    const setSize = (axis: 'width' | 'height', v: number) => {
        const b = bounds(), g = geometric();
        if (!b || !g || !Number.isFinite(v) || v <= 0) return;
        // Strokes keep their width when a shape is resized, so with preview bounds the outline
        // is scaled to the typed size less the stroke it carries. Scaling about the reference
        // point of the outline keeps the same point of the stroked box still (the stroke's
        // reach on each side does not change). A size smaller than the stroke alone is refused.
        const target = toPx(v) - (b[axis] - g[axis]);
        if (!(target > 0)) return;
        applyPatches(scalePatches(selected() as any, g, { [axis]: target }, lockRatio(), currentRefPoint()));
    };

    const rotate = (dir: 1 | -1) => { rotateSelection90(dir); };

    /** Shown angle (null = mixed). */
    const angle = createMemo(() => displayAngle(selected() as any));
    /** A typed angle turns the selection about the reference point, as Illustrator's Transform panel does. */
    const setAngle = (v: number) => {
        const b = bounds();
        const d = angleDelta(angle(), v);
        if (!b || d === null || Math.abs(d) < 1e-12) return;
        applyPatches(rotatePatches(selected() as any, b, d, ref()));
    };

    const ids = () => [...store.selection];

    const field = (label: string, title: string, get: () => number, set: (v: number) => void, testId: string) => (
        <label class="pv-field" title={title}>
            <span class="pv-field-label">{label}</span>
            <span class="pv-field-input" data-testid={testId}>
                <MathNumberInput value={get()} onCommit={set} step={1} title={title} live={false} unit={unit()} />
            </span>
        </label>
    );

    // ── Groups after the core fields. When the top bar is narrow (a laptop at 1280px leaves the
    // bar ~400px), they move into the "⋯" menu, last group first, instead of scrolling out of
    // sight. Their natural widths are measured while shown and remembered for the decision.
    const groups: (() => JSX.Element)[] = [
        () => (<>
            <select
                class="pv-unit"
                data-testid="pv-unit"
                title={t('workspace.selection.unit')}
                value={unit()}
                onChange={(e) => {
                    // Same as Settings ▸ Measurement Units, which this mirrors: the store
                    // value plus its own localStorage key, so it survives a reload.
                    const u = e.currentTarget.value as MeasurementUnit;
                    updateGlobalSettings({ measurementUnit: u });
                    try { localStorage.setItem('measurementUnit', u); } catch { /* ignore */ }
                }}
            >
                {UNITS.map(u => <option value={u}>{u}</option>)}
            </select>
            <button
                class="pv-icon"
                classList={{ 'is-on': previewBounds() }}
                aria-pressed={previewBounds()}
                data-testid="pv-preview-bounds"
                title={previewBounds() ? t('workspace.selection.previewBoundsOn') : t('workspace.selection.previewBoundsOff')}
                onClick={() => setPreviewBounds(!previewBounds())}
            ><SquareSquare size={14} /></button>
        </>),
        () => (<>
            <button class="pv-icon" data-testid="pv-rotate-ccw" title={t('workspace.selection.rotateCcw')} onClick={() => rotate(-1)}><RotateCcw size={14} /></button>
            <button class="pv-icon" data-testid="pv-rotate-cw" title={t('workspace.selection.rotateCw')} onClick={() => rotate(1)}><RotateCw size={14} /></button>
            <button class="pv-icon" data-testid="pv-flip-h" title={t('workspace.selection.flipH')} onClick={() => flipSelected('horizontal')}><FlipHorizontal2 size={14} /></button>
            <button class="pv-icon" data-testid="pv-flip-v" title={t('workspace.selection.flipV')} onClick={() => flipSelected('vertical')}><FlipVertical2 size={14} /></button>
        </>),
        () => (<>
            <button class="pv-icon" data-testid="pv-raise" title={t('workspace.selection.raise')} onClick={() => bringToFront(ids())}><ArrowUpToLine size={14} /></button>
            <button class="pv-icon" data-testid="pv-lower" title={t('workspace.selection.lower')} onClick={() => sendToBack(ids())}><ArrowDownToLine size={14} /></button>
        </>),
    ];
    const [shownGroups, setShownGroups] = createSignal(groups.length);
    const [menuOpen, setMenuOpen] = createSignal(false);
    /** Narrower number fields, when even the core fields would not fit beside "⋯". */
    const [tight, setTight] = createSignal(false);
    let coreNatural = 0;
    const widths: number[] = [];
    let barRef: HTMLDivElement | undefined;
    let coreRef: HTMLDivElement | undefined;
    const groupRefs: HTMLElement[] = [];
    const MORE_W = 30, GAP = 4;
    const relayout = () => {
        if (!barRef || !coreRef) return;
        groupRefs.forEach((g, i) => { if (g?.isConnected && g.offsetWidth > 0) widths[i] = g.offsetWidth; });
        // The bar shrinks to what it shows, so its own width can't say how much room there is.
        // Ask the slot it sits in, less anything else sharing that slot.
        const slot = barRef.parentElement;
        let avail = barRef.clientWidth;
        if (slot) {
            const gap = parseFloat(getComputedStyle(slot).columnGap || '0') || 0;
            const others = [...slot.children].filter(c => c !== barRef && (c as HTMLElement).offsetWidth > 0);
            avail = slot.clientWidth - others.reduce((s, c) => s + (c as HTMLElement).offsetWidth + gap, 0);
        }
        if (!tight()) coreNatural = coreRef.offsetWidth;
        const needTight = coreNatural + MORE_W + GAP > avail;
        if (needTight !== tight()) { setTight(needTight); queueMicrotask(relayout); return; }
        let used = coreRef.offsetWidth;
        let n = 0;
        for (let i = 0; i < groups.length; i++) {
            const w = (widths[i] ?? 80) + GAP;
            const rest = i < groups.length - 1 ? MORE_W + GAP : 0; // room for "⋯" if more follow
            if (used + w + rest <= avail) { used += w; n = i + 1; } else break;
        }
        if (n !== shownGroups()) setShownGroups(n);
        if (n === groups.length) setMenuOpen(false);
    };
    onMount(() => {
        const ro = new ResizeObserver(() => relayout());
        const watch = () => { if (barRef) { ro.observe(barRef); if (barRef.parentElement) ro.observe(barRef.parentElement); } };
        watch();
        createEffect(() => { void visible(); queueMicrotask(() => { watch(); relayout(); }); });
        const onDoc = (e: PointerEvent) => {
            if (!menuOpen()) return;
            const tgt = e.target as HTMLElement;
            if (!tgt.closest('.pv-more-menu') && !tgt.closest('[data-testid="pv-more"]')) setMenuOpen(false);
        };
        window.addEventListener('pointerdown', onDoc, true);
        onCleanup(() => { ro.disconnect(); window.removeEventListener('pointerdown', onDoc, true); });
    });

    return (
        <>
        <NodeBar />
        <Show when={visible()}>
            <div class="pv-selection-controls" classList={{ 'is-tight': tight() }} data-testid="pv-selection-controls" ref={barRef}>
                <div class="pv-core" ref={coreRef}>
                <RefPointPicker />
                {field('X', t('workspace.selection.x'), () => show(ref().x), v => setPos('x', v), 'pv-x')}
                {field('Y', t('workspace.selection.y'), () => show(ref().y), v => setPos('y', v), 'pv-y')}
                {field('W', t('workspace.selection.width'), () => show(bounds()!.width), v => setSize('width', v), 'pv-w')}
                <button
                    class="pv-icon"
                    classList={{ 'is-on': ratioOn() }}
                    aria-pressed={ratioOn()}
                    aria-disabled={forcedRatio()}
                    data-testid="pv-lock-ratio"
                    title={forcedRatio() ? t('workspace.selection.lockRatioRotated') : t('workspace.selection.lockRatio')}
                    onClick={() => { if (!forcedRatio()) setLockRatio(!lockRatio()); }}
                >
                    <Show when={ratioOn()} fallback={<Unlock size={14} />}><Lock size={14} /></Show>
                </button>
                {field('H', t('workspace.selection.height'), () => show(bounds()!.height), v => setSize('height', v), 'pv-h')}
                <label class="pv-field" title={t('workspace.selection.angle')}>
                    <span class="pv-field-label">∠</span>
                    <span class="pv-field-input pv-angle" data-testid="pv-angle">
                        <MathNumberInput value={angle() ?? undefined} onCommit={setAngle} step={1} title={t('workspace.selection.angle')} live={false} />
                    </span>
                </label>
                </div>
                <For each={groups}>{(g, i) => (
                    <Show when={i() < shownGroups()}>
                        <span class="pv-group" ref={(el) => { groupRefs[i()] = el; }}>
                            <span class="pv-sep" />
                            {g()}
                        </span>
                    </Show>
                )}</For>
                <Show when={shownGroups() < groups.length}>
                    <button class="pv-icon" classList={{ 'is-on': menuOpen() }} data-testid="pv-more"
                        aria-expanded={menuOpen()} title={t('workspace.selection.more')}
                        onClick={() => setMenuOpen(!menuOpen())}><MoreHorizontal size={14} /></button>
                </Show>
            </div>
            <Show when={menuOpen() && shownGroups() < groups.length}>
                <div class="pv-more-menu" data-testid="pv-more-menu" style={(() => {
                    const r = barRef?.querySelector('[data-testid="pv-more"]')?.getBoundingClientRect();
                    return r ? { left: `${Math.max(8, r.right - 220)}px`, top: `${r.bottom + 6}px` } : {};
                })()}>
                    <For each={groups.slice(shownGroups())}>{(g) => <div class="pv-more-row">{g()}</div>}</For>
                </div>
            </Show>
        </Show>
        </>
    );
};

export default SelectionControls;
