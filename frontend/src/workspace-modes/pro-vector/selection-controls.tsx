import { Show, createMemo, createSignal, type Component } from "solid-js";
import {
    RotateCcw, RotateCw, FlipHorizontal2, FlipVertical2, Lock, Unlock,
    ArrowUpToLine, ArrowDownToLine, SquareSquare,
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
                <MathNumberInput value={get()} onCommit={set} step={1} title={title} live={false} />
            </span>
        </label>
    );

    return (
        <>
        <NodeBar />
        <Show when={visible()}>
            <div class="pv-selection-controls" data-testid="pv-selection-controls">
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

                <span class="pv-sep" />
                <button class="pv-icon" title={t('workspace.selection.rotateCcw')} onClick={() => rotate(-1)}><RotateCcw size={14} /></button>
                <button class="pv-icon" title={t('workspace.selection.rotateCw')} onClick={() => rotate(1)}><RotateCw size={14} /></button>
                <button class="pv-icon" title={t('workspace.selection.flipH')} onClick={() => flipSelected('horizontal')}><FlipHorizontal2 size={14} /></button>
                <button class="pv-icon" title={t('workspace.selection.flipV')} onClick={() => flipSelected('vertical')}><FlipVertical2 size={14} /></button>

                <span class="pv-sep" />
                <button class="pv-icon" title={t('workspace.selection.raise')} onClick={() => bringToFront(ids())}><ArrowUpToLine size={14} /></button>
                <button class="pv-icon" title={t('workspace.selection.lower')} onClick={() => sendToBack(ids())}><ArrowDownToLine size={14} /></button>

            </div>
        </Show>
        </>
    );
};

export default SelectionControls;
