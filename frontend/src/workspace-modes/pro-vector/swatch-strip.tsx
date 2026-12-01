import { For, type Component } from "solid-js";
import { store, setPaintColor, isNoPaint } from "../../store/app-store";
import { getColorPalette } from "../../config/color-palettes";
import { t } from "../../i18n";
import { stripSwatches } from "./swatches";

/**
 * Pro Vector's palette strip — one row of the active palette under the canvas.
 * Click paints the fill, Shift+click the stroke: on the selection, and as the default for the
 * next shape when nothing is selected (that is `setPaintColor`'s contract). The first swatch
 * of every palette is `transparent`, which is how a fill or stroke is removed.
 *
 * The active palette comes first (it follows the palette picker); after a divider, a fixed grey
 * ramp and hue × shade grid, because a 10-swatch palette is too thin to work from on its own.
 */
export const SwatchStrip: Component = () => {
    const swatches = () => getColorPalette(store.globalSettings.colorPalette).swatches;
    const extended = stripSwatches();

    const paint = (e: MouseEvent, color: string) => {
        e.preventDefault();
        setPaintColor(e.shiftKey ? 'stroke' : 'fill', color);
    };

    return (
        <div class="pv-swatch-strip" data-testid="pv-swatch-strip" role="toolbar" aria-label={t('workspace.strip')} title={t('workspace.strip')}>
            <For each={swatches()}>{(s) => (
                <button
                    class="pv-swatch"
                    classList={{ 'is-none': isNoPaint(s.value) }}
                    style={isNoPaint(s.value) ? undefined : { background: s.value }}
                    data-color={s.value}
                    aria-label={isNoPaint(s.value) ? t('workspace.noPaint') : s.label}
                    title={isNoPaint(s.value) ? t('workspace.noPaint') : `${s.label} — ${s.value}`}
                    onClick={(e) => paint(e, s.value)}
                />
            )}</For>
            <span class="pv-strip-sep" aria-hidden="true" />
            <For each={extended}>{(s) => (
                <button
                    class="pv-swatch"
                    style={{ background: s.value }}
                    data-color={s.value}
                    aria-label={s.label}
                    title={`${s.label} — ${s.value}`}
                    onClick={(e) => paint(e, s.value)}
                />
            )}</For>
        </div>
    );
};

export default SwatchStrip;
