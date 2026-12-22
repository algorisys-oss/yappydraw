/**
 * Missing Fonts: opens by itself after a document loads with fonts this browser can't draw
 * (they would otherwise show in the hand-drawn stand-in without a word). A floating panel, not
 * a modal: the document stays usable. Each font can be loaded from Google Fonts, replaced by a
 * font file, or replaced by any available font. Also in the command palette.
 */
import { createSignal, For, Show } from 'solid-js';
import { unwrap } from 'solid-js/store';
import { store, onDocumentLoaded } from '../store/app-store';
import { replaceDocumentFont } from '../store/find-replace';
import { findMissingFonts, type MissingFont } from '../utils/missing-fonts';
import { addGoogleFont, addCustomFontFromFile, customFontOptions } from '../utils/custom-fonts';
import { properties } from '../config/properties';
import { onEscapeKey } from '../utils/use-escape';
import { t } from '../i18n';

const [isOpen, setIsOpen] = createSignal(false);
const [missing, setMissing] = createSignal<MissingFont[]>([]);

const scan = () => setMissing(findMissingFonts(unwrap(store).elements));

/** Open the panel (the command palette's "Missing Fonts…"); it lists what is missing now. */
export const openMissingFonts = () => { scan(); setIsOpen(true); };
/** The fonts the open document uses that this browser can't draw. */
export const listMissingFonts = (): MissingFont[] => findMissingFonts(unwrap(store).elements);

// After every document load, open only when something is missing.
onDocumentLoaded(() => { scan(); if (missing().length) setIsOpen(true); });

const builtInChoices = () =>
    (properties.find(p => p.key === 'fontFamily')?.options ?? []).map(o => ({ value: String(o.value), label: o.label }));

export const MissingFontsDialog = () => {
    onEscapeKey(isOpen, () => setIsOpen(false));
    const [busy, setBusy] = createSignal(null as string | null);
    const [error, setError] = createSignal('');
    const [choice, setChoice] = createSignal({} as Record<string, string>);
    let fileInput: HTMLInputElement | undefined;
    let fileFor = '';

    const choices = () => [...builtInChoices(), ...customFontOptions().map(o => ({ value: o.value, label: o.label }))];
    const done = () => { scan(); };

    const loadGoogle = async (f: MissingFont) => {
        setBusy(f.key); setError('');
        try {
            const added = await addGoogleFont(f.name);
            // The family's key is `google-<Family>`, the same key the document uses.
            if (added.key !== f.key) replaceDocumentFont(f.key, added.key, 'document');
        } catch { setError(t('missingFonts.failed', { name: f.name })); }
        setBusy(null); done();
    };
    const loadAllGoogle = async () => { for (const f of missing().filter(m => m.kind === 'google')) await loadGoogle(f); };
    const pickFile = (f: MissingFont) => { fileFor = f.key; fileInput?.click(); };
    const onFile = async (file: File | undefined) => {
        if (!file || !fileFor) return;
        setBusy(fileFor); setError('');
        try {
            const added = await addCustomFontFromFile(file);
            replaceDocumentFont(fileFor, added.key, 'document');
        } catch { setError(t('missingFonts.failed', { name: file.name })); }
        setBusy(null); fileFor = ''; done();
    };
    const replace = (f: MissingFont) => {
        const to = choice()[f.key];
        if (!to) return;
        replaceDocumentFont(f.key, to, 'document');
        done();
    };

    const kindLabel = (f: MissingFont) => f.kind === 'google' ? t('missingFonts.kindGoogle') : f.kind === 'file' ? t('missingFonts.kindFile') : t('missingFonts.kindUnknown');
    const btn = (primary = false) => ({ padding: '4px 9px', 'border-radius': '6px', border: '1px solid var(--border-color, #d1d5db)', background: primary ? 'var(--accent, #3b82f6)' : 'transparent', color: primary ? '#fff' : 'inherit', cursor: 'pointer', 'font-size': '12px', 'white-space': 'nowrap' } as const);

    return (
        <Show when={isOpen()}>
            <div
                class="missing-fonts-panel"
                role="dialog"
                aria-label={t('missingFonts.title')}
                onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); setIsOpen(false); } }}
                style={{
                    position: 'fixed', right: '16px', bottom: '56px', 'box-sizing': 'border-box', width: 'min(380px, calc(100vw - 32px))', 'max-height': 'calc(100vh - 140px)', overflow: 'auto',
                    background: 'var(--bg-panel, #fff)', color: 'var(--text-primary, #1f2937)', 'border-radius': '10px',
                    'box-shadow': '0 12px 40px rgba(0,0,0,0.25)', border: '1px solid var(--border-color, #e5e7eb)',
                    display: 'flex', 'flex-direction': 'column', gap: '10px', padding: '12px', 'z-index': 15000, 'font-size': '13px',
                }}
            >
                <style>{'.missing-fonts-panel button:disabled { opacity: 0.45; cursor: default; }'}</style>
                <div style={{ display: 'flex', 'justify-content': 'space-between', 'align-items': 'center' }}>
                    <strong>{t('missingFonts.title')}</strong>
                    <button style={{ ...btn(), border: 'none' }} data-mf="close" title={t('missingFonts.close')} aria-label={t('missingFonts.close')} onClick={() => setIsOpen(false)}>✕</button>
                </div>
                <Show when={missing().length} fallback={<div data-mf="all-fixed">{t('missingFonts.allFixed')}</div>}>
                    <div style={{ color: 'var(--text-secondary, #6b7280)', 'font-size': '12px' }}>{t('missingFonts.intro')}</div>
                    <For each={missing()}>
                        {(f) => (
                            <div data-mf="font" data-font={f.key} style={{ display: 'flex', 'flex-direction': 'column', gap: '6px', padding: '8px', 'border-radius': '8px', border: '1px solid var(--border-color, #e5e7eb)' }}>
                                <div style={{ display: 'flex', 'justify-content': 'space-between', gap: '8px' }}>
                                    <strong style={{ 'word-break': 'break-word' }}>{f.name}</strong>
                                    <span style={{ color: 'var(--text-secondary, #6b7280)', 'font-size': '12px', 'white-space': 'nowrap' }}>{f.count === 1 ? t('missingFonts.objectsOne') : t('missingFonts.objects', { count: f.count })}</span>
                                </div>
                                <div style={{ color: 'var(--text-secondary, #6b7280)', 'font-size': '12px' }}>{kindLabel(f)}</div>
                                <div style={{ display: 'flex', gap: '6px', 'flex-wrap': 'wrap', 'align-items': 'center' }}>
                                    <Show when={f.kind === 'google'}>
                                        <button style={btn(true)} data-mf="load-google" disabled={!!busy()} onClick={() => void loadGoogle(f)}>
                                            {busy() === f.key ? t('missingFonts.loading') : t('missingFonts.loadGoogle')}
                                        </button>
                                    </Show>
                                    <Show when={f.kind !== 'google'}>
                                        <button style={btn()} data-mf="add-file" disabled={!!busy()} onClick={() => pickFile(f)}>
                                            {busy() === f.key ? t('missingFonts.loading') : t('missingFonts.addFile')}
                                        </button>
                                    </Show>
                                </div>
                                <div style={{ display: 'flex', gap: '6px', 'align-items': 'center' }}>
                                    <span style={{ 'font-size': '12px', 'white-space': 'nowrap' }}>{t('missingFonts.replaceWith')}</span>
                                    <select
                                        data-mf="replace-with"
                                        style={{ flex: 1, 'min-width': 0, padding: '4px 6px', 'border-radius': '6px', border: '1px solid var(--border-color, #d1d5db)', background: 'var(--bg-secondary, #fff)', color: 'inherit', 'font-size': '12px' }}
                                        value={choice()[f.key] ?? ''}
                                        onChange={(e) => setChoice({ ...choice(), [f.key]: e.currentTarget.value })}
                                    >
                                        <option value="" />
                                        <For each={choices()}>{(o) => <option value={o.value}>{o.label}</option>}</For>
                                    </select>
                                    <button style={btn()} data-mf="replace" disabled={!choice()[f.key] || !!busy()} onClick={() => replace(f)}>{t('missingFonts.replace')}</button>
                                </div>
                            </div>
                        )}
                    </For>
                    <Show when={missing().filter(m => m.kind === 'google').length > 1}>
                        <button style={btn(true)} data-mf="load-all-google" disabled={!!busy()} onClick={() => void loadAllGoogle()}>{t('missingFonts.loadAllGoogle')}</button>
                    </Show>
                </Show>
                <Show when={error()}>
                    <div data-mf="error" style={{ color: 'var(--danger, #c92a2a)', 'font-size': '12px' }}>{error()}</div>
                </Show>
                <input ref={fileInput} type="file" accept=".ttf,.otf,.woff,.woff2" style={{ display: 'none' }}
                    onChange={(e) => { void onFile(e.currentTarget.files?.[0]); e.currentTarget.value = ''; }} />
            </div>
        </Show>
    );
};
