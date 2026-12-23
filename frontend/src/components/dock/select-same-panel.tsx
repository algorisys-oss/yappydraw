/**
 * Select Same (TraceDraw's docker): tick the properties that must match, then Select picks
 * every object that matches one of the selected objects on all of them. Body-only (chrome
 * comes from PanelChrome).
 */
import { type Component, For, Show, createSignal } from "solid-js";
import { store } from "../../store/app-store";
import { selectSame } from "../../store/select-commands";
import { SAME_KEYS, type SameKey } from "../../utils/selection-commands";
import { t } from "../../i18n";

// Kept between openings of the panel (not saved): fill and kind of object to start with, as
// TraceDraw does.
const initialTicks: Set<SameKey> = new Set(['fill', 'type'] as SameKey[]);
const [ticked, setTicked] = createSignal(initialTicks);
const [scope, setScope] = createSignal('all' as 'all' | 'layer');

const DockSelectSamePanel: Component = () => {
    const [result, setResult] = createSignal(null as number | null);
    const toggle = (k: SameKey) => {
        const next = new Set(ticked());
        if (next.has(k)) next.delete(k); else next.add(k);
        setTicked(next);
        setResult(null);
    };
    const canRun = () => store.selection.length > 0 && ticked().size > 0;
    const run = () => {
        const ids = selectSame(SAME_KEYS.filter(k => ticked().has(k)), { scope: scope() });
        setResult(ids.length);
    };
    const row = { display: 'flex', 'align-items': 'center', gap: '8px', padding: '3px 2px', 'font-size': '12px', cursor: 'pointer' } as any;
    return (
        <div style={{ padding: '8px' }} data-testid="select-same-panel">
            <div style={{ 'font-size': '11px', opacity: '0.75', 'margin-bottom': '6px' }}>{t('selectSame.intro')}</div>
            <For each={SAME_KEYS}>{(k) => (
                <label style={row}>
                    <input type="checkbox" checked={ticked().has(k)} onChange={() => toggle(k)} data-same-key={k} />
                    {t(`selectSame.${k}`)}
                </label>
            )}</For>
            <label style={{ ...row, 'margin-top': '6px' }}>
                {t('selectSame.searchIn')}
                <select value={scope()} onChange={(e) => { setScope(e.currentTarget.value as 'all' | 'layer'); setResult(null); }} data-testid="select-same-scope">
                    <option value="all">{t('selectSame.scopeAll')}</option>
                    <option value="layer">{t('selectSame.scopeLayer')}</option>
                </select>
            </label>
            <button
                style={{
                    width: '100%', 'margin-top': '8px', padding: '6px', 'border-radius': '5px', cursor: canRun() ? 'pointer' : 'default',
                    background: canRun() ? 'var(--primary-color, #3b82f6)' : 'var(--bg-secondary)', color: canRun() ? '#fff' : 'inherit',
                    border: '1px solid var(--border-color)', 'font-size': '12px',
                }}
                disabled={!canRun()} onClick={run} data-testid="select-same-run"
            >{t('selectSame.select')}</button>
            <Show when={store.selection.length === 0 && result() === null}>
                <div style={{ 'font-size': '11px', opacity: '0.6', 'margin-top': '6px' }}>{t('selectSame.needSelection')}</div>
            </Show>
            <Show when={result() !== null}>
                <div style={{ 'font-size': '11px', 'margin-top': '6px' }} data-testid="select-same-result">{t('selectSame.result', { count: String(result()) })}</div>
            </Show>
        </div>
    );
};

export default DockSelectSamePanel;
