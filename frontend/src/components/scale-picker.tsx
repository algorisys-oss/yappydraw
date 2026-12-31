/**
 * Picks a drawing scale: a list of common ones, and a field for one of your own. With `inherit`
 * the list starts with "same as the drawing", which picks null.
 */
import { For, Show, createEffect, createSignal, on, type Component } from 'solid-js';
import { t } from '../i18n';
import { formatScale, parseScale, SCALE_PRESETS } from '../utils/units';
import './scale-picker.css';

interface ScalePickerProps {
    /** The scale now; null when it follows the drawing's. */
    value: number | null;
    /** The label for following the drawing's scale. Left out where there is nothing to follow. */
    inherit?: string;
    label: string;
    testid: string;
    /** Changes when `value` belongs to something else (another page): leaves Custom. */
    subject?: unknown;
    onPick: (scale: number | null) => void;
}

export const ScalePicker: Component<ScalePickerProps> = (props) => {
    /** Custom was picked, or the scale is one the list does not have. */
    const [custom, setCustom] = createSignal(false);
    createEffect(on(() => props.subject, () => setCustom(false), { defer: true }));
    const choice = () => custom() ? 'custom' : props.value === null ? 'inherit'
        : SCALE_PRESETS.some(p => p.scale === props.value) ? String(props.value) : 'custom';

    return (
        <span class="scale-picker">
            <select
                data-testid={props.testid}
                aria-label={props.label}
                value={choice()}
                onChange={(e) => {
                    const v = e.currentTarget.value;
                    setCustom(v === 'custom');
                    if (v !== 'custom') props.onPick(v === 'inherit' ? null : Number(v));
                }}
            >
                <Show when={props.inherit}><option value="inherit">{props.inherit}</option></Show>
                <For each={SCALE_PRESETS}>{(p) => <option value={String(p.scale)}>{p.label}</option>}</For>
                <option value="custom">{t('settings.scaleCustom')}</option>
            </select>
            <Show when={choice() === 'custom'}>
                <input
                    type="text"
                    class="scale-picker-input"
                    data-testid={`${props.testid}-custom`}
                    aria-label={t('settings.scaleCustom')}
                    placeholder="1:75"
                    value={props.value === null ? '' : formatScale(props.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                    onChange={(e) => {
                        const v = parseScale(e.currentTarget.value);
                        if (v !== null) props.onPick(v);
                        e.currentTarget.value = props.value === null ? '' : formatScale(props.value);
                    }}
                />
            </Show>
        </span>
    );
};
