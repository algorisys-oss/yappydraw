import { For, Show, createMemo, type Component } from "solid-js";
import { store, setStrokeDash } from "../../store/app-store";
import { pxToUnit, type MeasurementUnit } from "../../utils/units";
import { parseDashInput, dashToString } from "../../utils/stroke-dash";
import MathNumberInput from "../../components/math-number-input";
import { t } from "../../i18n";
import type { DrawingElement } from "../../types";
import { selectedElements, setStrokeProperty } from "./actions";
import { sharedValue, supporting } from "./stroke-props";

const UNITS: MeasurementUnit[] = ['px', 'mm', 'in'];
const ARROWS = ['none', 'arrow', 'triangle', 'diamond', 'diamondFilled', 'crowsfoot', 'circle', 'dot', 'bar'] as const;

/**
 * Stroke (dock tab) — Illustrator's Stroke panel: weight, cap, corner, align, dashes and
 * arrowheads for the selection. Each control appears when some selected object supports it and
 * writes only to those (the same rules as the Properties panel); a mixed value lights nothing.
 * Every change is one undo step.
 */
export const StrokePanel: Component = () => {
    const els = createMemo(() => { void store.elements; void store.selection; return selectedElements() as DrawingElement[]; });
    const unit = (): MeasurementUnit => {
        const u = store.globalSettings.measurementUnit as MeasurementUnit | undefined;
        return u && UNITS.includes(u) ? u : 'px';
    };
    const perPx = () => pxToUnit(1, unit());
    const val = <T,>(key: string, fallback: T, supportKey = key) => sharedValue<T>(els(), key, fallback, supportKey);

    const seg = (key: string, fallback: string, options: { v: string; label: string }[]) => (
        <Show when={val(key, fallback) !== undefined}>
            <div class="pv-seg" role="radiogroup" data-testid={`pv-stroke-${key}`}>
                <For each={options}>{(o) => (
                    <button class="pv-seg-btn" classList={{ 'is-on': val(key, fallback) === o.v }}
                        role="radio" aria-checked={val(key, fallback) === o.v}
                        data-testid={`pv-stroke-${key}-${o.v}`}
                        onClick={() => setStrokeProperty(key, o.v)}>{o.label}</button>
                )}</For>
            </div>
        </Show>
    );
    const title = (key: string, text: string, fallback: unknown) => (
        <Show when={val(key, fallback) !== undefined}><div class="pv-spacing-title">{text}</div></Show>
    );
    const weight = () => { const w = val<number>('strokeWidth', 1); return typeof w === 'number' ? Math.round(w * perPx() * 1000) / 1000 : undefined; };
    const dashIds = () => supporting(els(), 'strokeStyle').map(e => e.id);
    const dash = () => { const d = val<number[] | null>('strokeDashArray', null, 'strokeStyle'); return d === 'mixed' || d === undefined ? '' : dashToString(d ?? undefined); };
    const arrow = (key: 'startArrowhead' | 'endArrowhead') => {
        const v = val<string | null>(key, null);
        return v === undefined || v === 'mixed' ? '' : (v ?? 'none');
    };

    return (
        <div class="pv-each pv-stroke" data-testid="pv-stroke">
            <Show when={els().length} fallback={<div class="pv-spacing-hint">{t('workspace.stroke.empty')}</div>}>
                <Show when={val('strokeWidth', 1) !== undefined}>
                    <div class="pv-spacing-title">{t('workspace.stroke.weight')}</div>
                    <label class="pv-each-field">
                        <span class="pv-field-input" data-testid="pv-stroke-weight">
                            <MathNumberInput value={weight()} min={0} step={1} title={t('workspace.stroke.weight')} live={false} unit={unit()}
                                onCommit={(v) => { if (Number.isFinite(v) && v >= 0) setStrokeProperty('strokeWidth', v / perPx()); }} />
                        </span>
                        <span class="pv-spacing-unit">{unit()}</span>
                    </label>
                </Show>
                {title('strokeLineCap', t('workspace.stroke.cap'), 'round')}
                {seg('strokeLineCap', 'round', [
                    { v: 'butt', label: t('workspace.stroke.butt') }, { v: 'round', label: t('workspace.stroke.round') }, { v: 'square', label: t('workspace.stroke.square') }])}
                {title('strokeLineJoin', t('workspace.stroke.corner'), 'round')}
                {seg('strokeLineJoin', 'round', [
                    { v: 'miter', label: t('workspace.stroke.miter') }, { v: 'round', label: t('workspace.stroke.round') }, { v: 'bevel', label: t('workspace.stroke.bevel') }])}
                {title('strokeAlign', t('workspace.stroke.align'), 'center')}
                {seg('strokeAlign', 'center', [
                    { v: 'center', label: t('workspace.stroke.center') }, { v: 'inside', label: t('workspace.stroke.inside') }, { v: 'outside', label: t('workspace.stroke.outside') }])}
                {title('strokeStyle', t('workspace.stroke.style'), 'solid')}
                {seg('strokeStyle', 'solid', [
                    { v: 'solid', label: t('workspace.stroke.solid') }, { v: 'dashed', label: t('workspace.stroke.dashed') }, { v: 'dotted', label: t('workspace.stroke.dotted') }])}
                <Show when={dashIds().length}>
                    <label class="pv-each-field pv-stroke-dash" title={t('workspace.stroke.dashHint')}>
                        <span class="pv-each-label">{t('workspace.stroke.dash')}</span>
                        <input type="text" data-testid="pv-stroke-dash" placeholder="12 4" value={dash()}
                            onChange={(e) => setStrokeDash(dashIds(), parseDashInput(e.currentTarget.value))} />
                    </label>
                </Show>
                <Show when={val('startArrowhead', null) !== undefined}>
                    <div class="pv-spacing-title">{t('workspace.stroke.arrowheads')}</div>
                    <div class="pv-each-row">
                        <For each={['startArrowhead', 'endArrowhead'] as const}>{(key) => (
                            <label class="pv-each-field">
                                <span class="pv-each-label">{key === 'startArrowhead' ? t('workspace.stroke.start') : t('workspace.stroke.end')}</span>
                                <select class="pv-unit pv-stroke-arrow" data-testid={`pv-stroke-${key}`} value={arrow(key)}
                                    onChange={(e) => setStrokeProperty(key, e.currentTarget.value === 'none' ? null : e.currentTarget.value)}>
                                    <Show when={arrow(key) === ''}><option value="">—</option></Show>
                                    <For each={ARROWS}>{(a) => <option value={a}>{t(`workspace.stroke.arrow.${a}` as any)}</option>}</For>
                                </select>
                            </label>
                        )}</For>
                    </div>
                </Show>
            </Show>
        </div>
    );
};

export default StrokePanel;
