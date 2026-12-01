import { For, Show, type Component } from "solid-js";
import {
    store, setFreeformPoint, addFreeformPoint, removeFreeformPoint, clearFreeformGradient, toggleFreeformEdit,
} from "../store/app-store";
import { t } from "../i18n";
import type { DrawingElement } from "../types";

/**
 * Freeform-gradient editor (Properties panel) — one colour swatch per point with its spread,
 * Add point, Edit on canvas, Remove. Self-gating: renders only when the element has a
 * freeform fill. Points are dragged and recoloured on the canvas by FreeformOverlay.
 */
export const FreeformGradientEditor: Component<{ el: () => DrawingElement | undefined }> = (props) => {
    const g = () => (props.el()?.fillStyle === 'freeform' ? props.el()?.freeformGradient : undefined);
    const id = () => props.el()?.id ?? '';
    const btn = { padding: '1px 7px', cursor: 'pointer', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', 'border-radius': '4px', 'font-size': '11px' } as any;
    return (
        <Show when={g()}>
            <div class="property-group" data-testid="freeform-editor">
                <div class="group-title"><span>{t('freeform.title')}</span></div>
                <For each={g()!.points}>{(p, i) => (
                    <div class="control-row" style={{ gap: '6px', 'align-items': 'center', 'margin-bottom': '3px' }}>
                        <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(p.color) ? p.color : '#000000'}
                            title={t('freeform.color')} data-testid={`freeform-color-${i()}`}
                            style={{ width: '34px', height: '20px', padding: '0', border: '1px solid var(--border-color)', 'border-radius': '3px' }}
                            onInput={(e) => setFreeformPoint(id(), i(), { color: e.currentTarget.value }, false)}
                            onChange={(e) => setFreeformPoint(id(), i(), { color: e.currentTarget.value })} />
                        <span style={{ 'font-size': '11px', color: 'var(--text-secondary)' }}>{t('freeform.spread')}</span>
                        <input type="range" min="0.2" max="3" step="0.1" value={p.spread ?? 1} style={{ flex: '1' }}
                            title={t('freeform.spreadHint')}
                            onPointerDown={() => setFreeformPoint(id(), i(), {})}
                            onInput={(e) => setFreeformPoint(id(), i(), { spread: Number(e.currentTarget.value) }, false)} />
                        <button style={btn} title={t('freeform.remove')} disabled={g()!.points.length <= 1}
                            onClick={() => removeFreeformPoint(id(), i())}>×</button>
                    </div>
                )}</For>
                <div class="control-row" style={{ gap: '6px', 'margin-top': '6px', 'flex-wrap': 'wrap' }}>
                    <button style={btn} data-testid="freeform-add" onClick={() => addFreeformPoint(id())}>{t('freeform.add')}</button>
                    <button data-testid="freeform-edit"
                        style={{ ...btn, ...(store.freeformEditActive ? { background: 'var(--primary-color, #3b82f6)', color: '#fff', 'border-color': 'var(--primary-color, #3b82f6)' } : {}) }}
                        title={t('freeform.editHint')}
                        onClick={() => toggleFreeformEdit()}>{store.freeformEditActive ? t('freeform.editing') : t('freeform.edit')}</button>
                    <button style={btn} onClick={() => clearFreeformGradient([id()])}>{t('freeform.clear')}</button>
                </div>
            </div>
        </Show>
    );
};

export default FreeformGradientEditor;
