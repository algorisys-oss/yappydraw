import { type Component } from "solid-js";
import {
    AlignHorizontalSpaceAround, AlignVerticalSpaceAround,
    AlignHorizontalSpaceBetween, AlignVerticalSpaceBetween,
    AlignHorizontalDistributeStart, AlignHorizontalDistributeEnd,
    AlignVerticalDistributeStart, AlignVerticalDistributeEnd,
} from "lucide-solid";
import {
    store, distributeSpacing, distributeSelectedElements, toggleAlignToKey, toggleAlignToArtboard,
} from "../../store/app-store";
import { pxToUnit, type MeasurementUnit } from "../../utils/units";
import MathNumberInput from "../../components/math-number-input";
import { t } from "../../i18n";
import { spacingGap, setSpacingGap } from "./spacing-gap";

const UNITS: MeasurementUnit[] = ['px', 'mm', 'in'];

type AlignTarget = 'selection' | 'key' | 'artboard';

/**
 * Pro Vector's rows in the Align tab: Align to (selection / key object / artboard), Distribute
 * objects by their edges, and Distribute spacing. Equal gaps keep the two outer objects
 * where they are; a set gap packs the objects outward from the key object (Align to key) or
 * from the first one. The gap is in the document's measurement unit, like the X/Y/W/H bar.
 */
export const AlignSpacing: Component = () => {
    const unit = (): MeasurementUnit => {
        const u = store.globalSettings.measurementUnit as MeasurementUnit | undefined;
        return u && UNITS.includes(u) ? u : 'px';
    };
    const perPx = () => pxToUnit(1, unit());
    const shown = () => Math.round(spacingGap() * perPx() * 1000) / 1000;
    const commit = (v: number) => { if (Number.isFinite(v) && v >= 0) setSpacingGap(v / perPx()); };

    const target = (): AlignTarget => store.alignToArtboard ? 'artboard' : store.alignToKeyObject ? 'key' : 'selection';
    const pick = (to: AlignTarget) => {
        if (to === 'key') toggleAlignToKey(true);
        else if (to === 'artboard') toggleAlignToArtboard(true);
        else { toggleAlignToKey(false); toggleAlignToArtboard(false); }
    };
    const minDistribute = () => store.alignToArtboard ? 2 : 3;
    const targets: { id: AlignTarget; key: string }[] = [
        { id: 'selection', key: 'workspace.alignTo.selection' },
        { id: 'key', key: 'workspace.alignTo.key' },
        { id: 'artboard', key: 'workspace.alignTo.artboard' },
    ];
    const edges = [
        { type: 'horizontal' as const, edge: 'start' as const, icon: AlignHorizontalDistributeStart, key: 'workspace.alignTo.distLeft', id: 'left' },
        { type: 'horizontal' as const, edge: 'end' as const, icon: AlignHorizontalDistributeEnd, key: 'workspace.alignTo.distRight', id: 'right' },
        { type: 'vertical' as const, edge: 'start' as const, icon: AlignVerticalDistributeStart, key: 'workspace.alignTo.distTop', id: 'top' },
        { type: 'vertical' as const, edge: 'end' as const, icon: AlignVerticalDistributeEnd, key: 'workspace.alignTo.distBottom', id: 'bottom' },
    ];

    return (
        <div class="pv-spacing" data-testid="pv-spacing">
            <div class="pv-spacing-title">{t('workspace.alignTo.title')}</div>
            <div class="pv-seg" role="radiogroup" aria-label={t('workspace.alignTo.title')}>
                {targets.map(o => (
                    <button
                        class="pv-seg-btn" classList={{ 'is-on': target() === o.id }}
                        role="radio" aria-checked={target() === o.id}
                        data-testid={`pv-align-to-${o.id}`}
                        onClick={() => pick(o.id)}
                    >{t(o.key as any)}</button>
                ))}
            </div>
            <div class="pv-spacing-title">{t('workspace.alignTo.distribute')}</div>
            <div class="pv-spacing-row">
                {edges.map(e => (
                    <button class="pv-icon pv-spacing-btn" data-testid={`pv-dist-${e.id}`} title={t(e.key as any)}
                        disabled={store.selection.length < minDistribute()}
                        onClick={() => distributeSelectedElements(e.type, e.edge)}><e.icon size={15} /></button>
                ))}
            </div>
            <div class="pv-spacing-title">{t('workspace.spacing.title')}</div>
            <div class="pv-spacing-row">
                <button class="pv-icon pv-spacing-btn" data-testid="pv-space-equal-h" title={t('workspace.spacing.equalH')}
                    disabled={store.selection.length < minDistribute()}
                    onClick={() => distributeSpacing('horizontal')}><AlignHorizontalSpaceAround size={15} /></button>
                <button class="pv-icon pv-spacing-btn" data-testid="pv-space-equal-v" title={t('workspace.spacing.equalV')}
                    disabled={store.selection.length < minDistribute()}
                    onClick={() => distributeSpacing('vertical')}><AlignVerticalSpaceAround size={15} /></button>
                <span class="pv-sep" />
                <label class="pv-field" title={t('workspace.spacing.gapField')}>
                    <span class="pv-field-label">{t('workspace.spacing.gap')}</span>
                    <span class="pv-field-input" data-testid="pv-space-gap">
                        <MathNumberInput value={shown()} onCommit={commit} min={0} step={1} title={t('workspace.spacing.gapField')} live={false} unit={unit()} />
                    </span>
                    <span class="pv-spacing-unit">{unit()}</span>
                </label>
                <button class="pv-icon pv-spacing-btn" data-testid="pv-space-gap-h" title={t('workspace.spacing.gapH')}
                    onClick={() => distributeSpacing('horizontal', spacingGap())}><AlignHorizontalSpaceBetween size={15} /></button>
                <button class="pv-icon pv-spacing-btn" data-testid="pv-space-gap-v" title={t('workspace.spacing.gapV')}
                    onClick={() => distributeSpacing('vertical', spacingGap())}><AlignVerticalSpaceBetween size={15} /></button>
            </div>
            <div class="pv-spacing-hint" data-testid="pv-spacing-hint">
                {store.alignToArtboard ? t('workspace.alignTo.artboardHint')
                    : store.alignToKeyObject ? t('workspace.spacing.fromKey') : t('workspace.spacing.fromFirst')}
            </div>
        </div>
    );
};

export default AlignSpacing;
