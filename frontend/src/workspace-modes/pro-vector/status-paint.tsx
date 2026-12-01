import { Show, type Component } from "solid-js";
import { store, currentPaintColor, paintColorIsMixed, isNoPaint } from "../../store/app-store";
import { t } from "../../i18n";
import { pxToUnit, type MeasurementUnit } from "../../utils/units";
import { commonNumber, formatWidth } from "./selection-math";

/**
 * Pro Vector's status-bar readout: what the selection is painted with (or what the next shape
 * will be, with nothing selected), its opacity, and the layer new shapes go to.
 */
export const StatusPaint: Component = () => {
    const chip = (channel: 'fill' | 'stroke') => {
        const mixed = () => paintColorIsMixed(channel);
        const color = () => currentPaintColor(channel);
        const label = channel === 'fill' ? t('workspace.status.fill') : t('workspace.status.stroke');
        return (
            <span class="pv-paint" title={`${label}: ${mixed() ? t('workspace.status.mixed') : color()}`}>
                <span class="pv-paint-label">{label}</span>
                <span
                    class="pv-chip"
                    data-testid={`pv-status-${channel}`}
                    data-color={mixed() ? 'mixed' : color()}
                    classList={{ 'is-none': !mixed() && isNoPaint(color()), 'is-mixed': mixed(), 'is-stroke': channel === 'stroke' }}
                    style={mixed() || isNoPaint(color()) ? undefined : { [channel === 'fill' ? 'background' : 'border-color']: color() }}
                />
            </span>
        );
    };

    const selected = () => store.elements.filter(e => store.selection.includes(e.id));

    const opacity = () => {
        const v = commonNumber(selected().map(e => e.opacity), 100);
        return v === null ? null : v === 'mixed' ? t('workspace.status.mixed') : `${Math.round(v)}%`;
    };

    /** Stroke width of the selection — or of the next shape, with nothing selected — in the document's unit. */
    const strokeWidth = () => {
        const sel = selected();
        const v = sel.length
            ? commonNumber(sel.map(e => e.strokeWidth), 1)
            : (store.defaultElementStyles.strokeWidth ?? 1);
        if (v === null) return null;
        if (v === 'mixed') return t('workspace.status.mixed');
        const unit = (store.globalSettings.measurementUnit as MeasurementUnit | undefined) ?? 'px';
        return `${formatWidth(pxToUnit(v, unit))} ${unit}`;
    };

    const layerName = () => store.layers.find(l => l.id === store.activeLayerId)?.name ?? '';

    return (
        <div class="status-section pv-status" data-testid="pv-status">
            {chip('fill')}
            {chip('stroke')}
            <Show when={strokeWidth()}>
                <span class="pv-status-item" data-testid="pv-status-stroke-width" title={t('workspace.status.strokeWidth')}>{strokeWidth()}</span>
            </Show>
            <Show when={opacity()}>
                <span class="pv-status-item" title={t('workspace.status.opacity')}>O: {opacity()}</span>
            </Show>
            <Show when={layerName()}>
                <span class="pv-status-item" title={t('workspace.status.layer')}>▤ {layerName()}</span>
            </Show>
        </div>
    );
};

export default StatusPaint;
