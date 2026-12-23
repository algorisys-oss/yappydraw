import { createSignal, type Component, type JSX } from "solid-js";
import { store } from "../../store/app-store";
import { pxToUnit, type MeasurementUnit } from "../../utils/units";
import MathNumberInput from "../../components/math-number-input";
import { t } from "../../i18n";
import RefPointPicker from "./ref-point-picker";
import { transformEachSelection } from "./actions";
import type { EachSpec } from "./selection-math";

const UNITS: MeasurementUnit[] = ['px', 'mm', 'in'];

/**
 * Transform Each (dock tab) — Illustrator's Object ▸ Transform ▸ Transform Each, Inkscape's
 * Transform dialog applied to each object separately. Scale, move, turn and reflect every
 * selected object about its OWN reference point (the same 3×3 choice as the selection bar).
 * Apply, or Copy to transform duplicates. Values stay between uses this session.
 */
const [scaleX, setScaleX] = createSignal(100);
const [scaleY, setScaleY] = createSignal(100);
const [moveX, setMoveX] = createSignal(0);
const [moveY, setMoveY] = createSignal(0);
const [angle, setAngle] = createSignal(0);
const [reflectX, setReflectX] = createSignal(false);
const [reflectY, setReflectY] = createSignal(false);
const [random, setRandom] = createSignal(false);

export const TransformEachPanel: Component = () => {
    const unit = (): MeasurementUnit => {
        const u = store.globalSettings.measurementUnit as MeasurementUnit | undefined;
        return u && UNITS.includes(u) ? u : 'px';
    };
    const perPx = () => pxToUnit(1, unit());
    const shown = (px: number) => Math.round(px * perPx() * 1000) / 1000;

    const spec = (): EachSpec => ({
        scaleX: scaleX(), scaleY: scaleY(), moveX: moveX(), moveY: moveY(), angle: angle(),
        reflectX: reflectX(), reflectY: reflectY(),
    });
    const run = (copy: boolean) => transformEachSelection(spec(), { copy, random: random() });
    const none = () => store.selection.length === 0;

    const num = (label: string, testId: string, get: () => number, set: (v: number) => void, suffix: string, min?: number): JSX.Element => (
        <label class="pv-each-field">
            <span class="pv-each-label">{label}</span>
            <span class="pv-field-input" data-testid={testId}>
                <MathNumberInput value={get()} onCommit={(v) => { if (Number.isFinite(v)) set(v); }} min={min} step={1} title={label} live={false}
                    unit={suffix === unit() ? unit() : undefined} />
            </span>
            <span class="pv-spacing-unit">{suffix}</span>
        </label>
    );
    const check = (label: string, testId: string, get: () => boolean, set: (v: boolean) => void) => (
        <label class="pv-each-check">
            <input type="checkbox" checked={get()} data-testid={testId} onChange={(e) => set(e.currentTarget.checked)} />
            {label}
        </label>
    );

    return (
        <div class="pv-each" data-testid="pv-transform-each">
            <div class="pv-spacing-title">{t('workspace.each.scale')}</div>
            <div class="pv-each-row">
                {num(t('workspace.each.horizontal'), 'pv-each-sx', scaleX, v => { if (v > 0) setScaleX(v); }, '%', 0)}
                {num(t('workspace.each.vertical'), 'pv-each-sy', scaleY, v => { if (v > 0) setScaleY(v); }, '%', 0)}
            </div>
            <div class="pv-spacing-title">{t('workspace.each.move')}</div>
            <div class="pv-each-row">
                {num(t('workspace.each.horizontal'), 'pv-each-mx', () => shown(moveX()), v => setMoveX(v / perPx()), unit())}
                {num(t('workspace.each.vertical'), 'pv-each-my', () => shown(moveY()), v => setMoveY(v / perPx()), unit())}
            </div>
            <div class="pv-spacing-title">{t('workspace.each.rotate')}</div>
            <div class="pv-each-row">
                {num(t('workspace.each.angle'), 'pv-each-angle', angle, setAngle, '°')}
            </div>
            <div class="pv-each-row pv-each-checks">
                {check(t('workspace.each.reflectX'), 'pv-each-rx', reflectX, setReflectX)}
                {check(t('workspace.each.reflectY'), 'pv-each-ry', reflectY, setReflectY)}
                {check(t('workspace.each.random'), 'pv-each-random', random, setRandom)}
            </div>
            <div class="pv-each-row pv-each-origin">
                <RefPointPicker testId="pv-each-ref" />
                <span class="pv-spacing-hint">{t('workspace.each.origin')}</span>
            </div>
            <div class="pv-each-actions">
                <button class="pv-each-btn" data-testid="pv-each-copy" disabled={none()} onClick={() => run(true)}>{t('workspace.each.copy')}</button>
                <button class="pv-each-btn is-primary" data-testid="pv-each-apply" disabled={none()} onClick={() => run(false)}>{t('workspace.each.apply')}</button>
            </div>
        </div>
    );
};

export default TransformEachPanel;
