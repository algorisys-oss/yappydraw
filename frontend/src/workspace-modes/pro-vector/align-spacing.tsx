import { type Component } from "solid-js";
import {
    AlignHorizontalSpaceAround, AlignVerticalSpaceAround,
    AlignHorizontalSpaceBetween, AlignVerticalSpaceBetween,
} from "lucide-solid";
import { store, distributeSpacing } from "../../store/app-store";
import { pxToUnit, type MeasurementUnit } from "../../utils/units";
import MathNumberInput from "../../components/math-number-input";
import { t } from "../../i18n";
import { spacingGap, setSpacingGap } from "./spacing-gap";

const UNITS: MeasurementUnit[] = ['px', 'mm', 'in'];

/**
 * Pro Vector's row in the Align tab: Distribute spacing. Equal gaps keep the two outer objects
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

    return (
        <div class="pv-spacing" data-testid="pv-spacing">
            <div class="pv-spacing-title">{t('workspace.spacing.title')}</div>
            <div class="pv-spacing-row">
                <button class="pv-icon pv-spacing-btn" data-testid="pv-space-equal-h" title={t('workspace.spacing.equalH')}
                    disabled={store.selection.length < 3}
                    onClick={() => distributeSpacing('horizontal')}><AlignHorizontalSpaceAround size={15} /></button>
                <button class="pv-icon pv-spacing-btn" data-testid="pv-space-equal-v" title={t('workspace.spacing.equalV')}
                    disabled={store.selection.length < 3}
                    onClick={() => distributeSpacing('vertical')}><AlignVerticalSpaceAround size={15} /></button>
                <span class="pv-sep" />
                <label class="pv-field" title={t('workspace.spacing.gapField')}>
                    <span class="pv-field-label">{t('workspace.spacing.gap')}</span>
                    <span class="pv-field-input" data-testid="pv-space-gap">
                        <MathNumberInput value={shown()} onCommit={commit} min={0} step={1} title={t('workspace.spacing.gapField')} live={false} />
                    </span>
                    <span class="pv-spacing-unit">{unit()}</span>
                </label>
                <button class="pv-icon pv-spacing-btn" data-testid="pv-space-gap-h" title={t('workspace.spacing.gapH')}
                    onClick={() => distributeSpacing('horizontal', spacingGap())}><AlignHorizontalSpaceBetween size={15} /></button>
                <button class="pv-icon pv-spacing-btn" data-testid="pv-space-gap-v" title={t('workspace.spacing.gapV')}
                    onClick={() => distributeSpacing('vertical', spacingGap())}><AlignVerticalSpaceBetween size={15} /></button>
            </div>
            <div class="pv-spacing-hint" data-testid="pv-spacing-hint">
                {store.alignToKeyObject ? t('workspace.spacing.fromKey') : t('workspace.spacing.fromFirst')}
            </div>
        </div>
    );
};

export default AlignSpacing;
