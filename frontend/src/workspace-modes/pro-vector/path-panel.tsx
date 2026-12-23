import { Show, createMemo, createSignal, type Component } from "solid-js";
import {
    store, outlineStroke, offsetPath, simplifyPath, smoothPath, joinPaths, reversePathDirection,
    makeCompoundPath, releaseCompoundPath, convertToPath, convertTextToOutlines,
} from "../../store/app-store";
import { shapeToPath } from "../../utils/shape-to-path";
import { pxToUnit, type MeasurementUnit } from "../../utils/units";
import MathNumberInput from "../../components/math-number-input";
import { t } from "../../i18n";
import { currentJoinStyle } from "../../utils/join-style";
import JoinStylePicker from "./join-style-picker";
import type { DrawingElement } from "../../types";

const UNITS: MeasurementUnit[] = ['px', 'mm', 'in'];
/** Offset distance in px, kept for the session. Negative insets. */
const [offsetPx, setOffsetPx] = createSignal(10);
/** Simplify tolerance in px, kept for the session. Null: automatic (scales with the path). */
const [simplifyTolPx, setSimplifyTolPx] = createSignal<number | null>(null);

/**
 * Path commands, shown under the docked Pathfinder (the `pathfinderPanel` slot) — Illustrator's
 * Object ▸ Path menu as a panel section: Offset Path by a typed
 * distance, Outline Stroke, Simplify, Smooth, Join, compound paths, Convert to Path and Create
 * Outlines. Each button shows when it applies to the selection, by the same rules as the
 * right-click menu, and runs the same store command (one undo step each).
 */
export const PathPanel: Component = () => {
    const els = createMemo(() => {
        const ids = new Set(store.selection);
        return store.elements.filter(e => ids.has(e.id)) as DrawingElement[];
    });
    const ids = () => [...store.selection];
    const paths = () => els().filter(e => e.type === 'path');
    const convertible = () => els().some(e => e.type !== 'path' && !!shapeToPath(e));
    const pathish = () => convertible() || paths().length > 0;
    const openPaths = () => paths().filter(e => e.pathSubpaths ? e.pathSubpaths.some(sp => !sp.closed) : !e.pathClosed).length;
    const compound = () => paths().some(e => (e.pathSubpaths?.length ?? 0) > 1);
    const hasText = () => els().some(e => e.type === 'text');

    const unit = (): MeasurementUnit => {
        const u = store.globalSettings.measurementUnit as MeasurementUnit | undefined;
        return u && UNITS.includes(u) ? u : 'px';
    };
    const perPx = () => pxToUnit(1, unit());

    const btn = (label: string, testId: string, on: () => unknown) => (
        <button class="pv-each-btn" data-testid={testId} onClick={() => { void on(); }}>{label}</button>
    );

    return (
        <div class="pv-each pv-path" data-testid="pv-path">
            <div class="pv-path-heading">{t('workspace.path.heading')}</div>
            <Show when={els().length} fallback={<div class="pv-spacing-hint">{t('workspace.path.empty')}</div>}>
                <Show when={pathish()}>
                    <div class="pv-spacing-title">{t('workspace.path.offset')}</div>
                    <div class="pv-each-row">
                        <label class="pv-each-field" title={t('workspace.path.offsetHint')}>
                            <span class="pv-field-input" data-testid="pv-path-offset">
                                <MathNumberInput value={Math.round(offsetPx() * perPx() * 1000) / 1000} step={1} live={false} unit={unit()}
                                    title={t('workspace.path.offsetHint')}
                                    onCommit={(v) => { if (Number.isFinite(v) && v !== 0) setOffsetPx(v / perPx()); }} />
                            </span>
                            <span class="pv-spacing-unit">{unit()}</span>
                        </label>
                        {btn(t('workspace.path.offsetApply'), 'pv-path-offset-apply', () => offsetPath(ids(), offsetPx()))}
                    </div>
                    <div class="pv-spacing-title">{t('workspace.path.commands')}</div>
                    <div class="pv-path-grid">
                        {btn(t('workspace.path.outlineStroke'), 'pv-path-outline', () => outlineStroke(ids()))}
                        {btn(t('workspace.path.simplify'), 'pv-path-simplify', () => simplifyPath(ids(), { tolerance: simplifyTolPx() ?? undefined }))}
                        {btn(t('workspace.path.smooth'), 'pv-path-smooth', () => smoothPath(ids()))}
                        <Show when={openPaths() >= 2}>{btn(t('workspace.path.join'), 'pv-path-join', () => joinPaths(ids(), currentJoinStyle()))}</Show>
                        <Show when={convertible()}>{btn(t('workspace.path.convert'), 'pv-path-convert', () => convertToPath(ids()))}</Show>
                        <Show when={paths().length > 0}>{btn(t('pathCommands.reverse'), 'pv-path-reverse', () => reversePathDirection(ids()))}</Show>
                    </div>
                    <Show when={openPaths() >= 2}>
                        <div class="pv-each-row">
                            <span class="pv-spacing-title">{t('pathCommands.joinStyle')}</span>
                            <JoinStylePicker testId="pv-path-join-style" />
                        </div>
                    </Show>
                    <div class="pv-each-row">
                        <label class="pv-each-field" title={t('pathCommands.toleranceHint')}>
                            <span class="pv-spacing-title">{t('pathCommands.tolerance')}</span>
                            <span class="pv-field-input" data-testid="pv-path-simplify-tol">
                                <MathNumberInput value={simplifyTolPx() === null ? undefined : Math.round(simplifyTolPx()! * perPx() * 1000) / 1000} step={0.5} live={false} unit={unit()}
                                    title={t('pathCommands.toleranceHint')}
                                    onCommit={(v) => setSimplifyTolPx(Number.isFinite(v) && v > 0 ? v / perPx() : null)} />
                            </span>
                            <span class="pv-spacing-unit">{unit()}</span>
                        </label>
                    </div>
                </Show>
                <Show when={els().length >= 2 || compound()}>
                    <div class="pv-spacing-title">{t('workspace.path.compound')}</div>
                    <div class="pv-path-grid">
                        <Show when={els().length >= 2}>{btn(t('workspace.path.makeCompound'), 'pv-path-compound', () => makeCompoundPath(ids()))}</Show>
                        <Show when={compound()}>{btn(t('workspace.path.releaseCompound'), 'pv-path-release', () => releaseCompoundPath(ids()))}</Show>
                    </div>
                </Show>
                <Show when={hasText()}>
                    <div class="pv-spacing-title">{t('workspace.path.type')}</div>
                    <div class="pv-path-grid">
                        {btn(t('workspace.path.createOutlines'), 'pv-path-outlines', () => convertTextToOutlines(ids()))}
                    </div>
                </Show>
                <Show when={!pathish() && !hasText() && els().length < 2}>
                    <div class="pv-spacing-hint">{t('workspace.path.nothing')}</div>
                </Show>
            </Show>
        </div>
    );
};

export default PathPanel;
