/**
 * Find & Replace (Ctrl+F / Ctrl+H): a floating panel, so the canvas stays visible and usable
 * while you step through matches. Text tab: find in text, rich text, shape labels and UML
 * compartments, step through matches (each is selected and brought into view, on its page),
 * replace one or all. Fonts tab: every font the document uses, with a one-step swap.
 * The work is in store/find-replace.ts.
 */
import { createMemo, createSignal, For, Show } from 'solid-js';
import { store } from '../store/app-store';
import { findInDocument, replaceAllInDocument, replaceInHit, revealFindHit, listDocumentFonts, replaceDocumentFont, type FindHit, type FindScope } from '../store/find-replace';
import { isPagedDocType } from '../types/slide-types';
import { properties } from '../config/properties';
import { onEscapeKey } from '../utils/use-escape';
import { t } from '../i18n';

const [isOpen, setIsOpen] = createSignal(false);
const [tab, setTab] = createSignal<'text' | 'fonts'>('text');
let findInput: HTMLInputElement | undefined;
let replaceInput: HTMLInputElement | undefined;

/** Open the panel on the Text tab with the Find (Ctrl+F) or Replace (Ctrl+H) box focused. */
export const openFindReplace = (focus: 'find' | 'replace' = 'find') => {

    setTab('text');
    setIsOpen(true);
    queueMicrotask(() => {
        const el = focus === 'replace' ? replaceInput : findInput;
        el?.focus(); el?.select();
    });
};
export const findReplaceOpen = isOpen;

const FIELD_LABEL: Record<FindHit['field'], () => string> = {
    text: () => t('findReplace.fieldText'),
    containerText: () => t('findReplace.fieldLabel'),
    attributesText: () => t('findReplace.fieldAttributes'),
    methodsText: () => t('findReplace.fieldMethods'),
};

const fontLabel = (key: string) =>
    properties.find(p => p.key === 'fontFamily')?.options?.find(o => o.value === key)?.label ?? key;

export const FindReplaceDialog = () => {
    onEscapeKey(isOpen, () => setIsOpen(false));
    const [query, setQuery] = createSignal('');
    const [replacement, setReplacement] = createSignal('');
    const [matchCase, setMatchCase] = createSignal(false);
    const [wholeWord, setWholeWord] = createSignal(false);
    const [scope, setScope] = createSignal('page' as FindScope);
    const [current, setCurrent] = createSignal(-1);
    const [status, setStatus] = createSignal('');
    const [fontFrom, setFontFrom] = createSignal('');
    const [fontTo, setFontTo] = createSignal('');

    const paged = () => isPagedDocType(store.docType) && store.slides.length > 1;
    const effectiveScope = (): FindScope => paged() ? scope() : 'page';
    const opts = () => ({ matchCase: matchCase(), wholeWord: wholeWord() });

    const hits = createMemo(() => {
        void store.dirtyRevision; void store.elements.length; void store.activeSlideIndex;
        return isOpen() && tab() === 'text' ? findInDocument(query(), opts(), effectiveScope()) : [];
    });
    const total = () => hits().reduce((n, h) => n + h.count, 0);
    const fonts = createMemo(() => {
        void store.dirtyRevision; void store.elements.length;
        return isOpen() && tab() === 'fonts' ? listDocumentFonts(effectiveScope()) : [];
    });
    const fontChoices = () => {
        const opts = properties.find(p => p.key === 'fontFamily')?.options ?? [];
        const keys = new Set(opts.map(o => String(o.value)));
        return [...opts.map(o => ({ value: String(o.value), label: o.label })),
            ...fonts().filter(f => !keys.has(f.font)).map(f => ({ value: f.font, label: f.font }))];
    };

    const go = (i: number) => {
        const list = hits();
        if (!list.length) { setCurrent(-1); return; }
        const k = ((i % list.length) + list.length) % list.length;
        setCurrent(k);
        void revealFindHit(list[k]);
    };
    const next = () => go(current() + 1);
    const replaceOne = () => {
        const list = hits();
        if (!list.length) return;
        const k = current() >= 0 && current() < list.length ? current() : 0;
        const n = replaceInHit(list[k], query(), replacement(), opts());
        setStatus(n ? t('findReplace.replaced', { count: n }) : '');
        // The list re-runs; stay at this position, which is now the next hit.
        queueMicrotask(() => { if (hits().length) go(Math.min(k, hits().length - 1)); else setCurrent(-1); });
    };
    const replaceAll = () => {
        const r = replaceAllInDocument(query(), replacement(), opts(), effectiveScope());
        setCurrent(-1);
        setStatus(t('findReplace.replaced', { count: r.replaced }) + (r.skippedLocked ? ' · ' + t('findReplace.lockedSkipped', { count: r.skippedLocked }) : ''));
    };
    const replaceFont = () => {
        const n = replaceDocumentFont(fontFrom(), fontTo(), effectiveScope());
        setStatus(t('findReplace.fontReplaced', { count: n }));
        setFontFrom('');
    };

    const onFindKey = (e: KeyboardEvent) => {
        if (e.key === 'Enter') { e.preventDefault(); go(e.shiftKey ? current() - 1 : current() + 1); }
    };

    const row = { display: 'flex', gap: '6px', 'align-items': 'center' } as const;
    const input = { flex: 1, 'min-width': 0, padding: '5px 7px', 'border-radius': '6px', border: '1px solid var(--border-color, #d1d5db)', background: 'var(--bg-secondary, #fff)', color: 'inherit', 'font-size': '13px' } as const;
    // Disabled buttons are dimmed by the .find-replace-panel rule below (inline styles can't use :disabled).
    const btn = (primary = false) => ({ padding: '5px 10px', 'border-radius': '6px', border: '1px solid var(--border-color, #d1d5db)', background: primary ? 'var(--accent, #3b82f6)' : 'transparent', color: primary ? '#fff' : 'inherit', cursor: 'pointer', 'font-size': '12px', 'white-space': 'nowrap' } as const);
    const tabBtn = (on: boolean) => ({ ...btn(false), border: 'none', 'border-bottom': on ? '2px solid var(--accent, #3b82f6)' : '2px solid transparent', 'border-radius': '0', 'font-weight': on ? 600 : 400 } as const);

    return (
        <Show when={isOpen()}>
            <div
                class="find-replace-panel"
                role="dialog"
                aria-label={t('findReplace.title')}
                // Keys typed here are the panel's, not canvas hotkeys. That also hides them from
                // onEscapeKey's window listener, so Esc is handled here as well.
                onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); setIsOpen(false); } }}
                style={{
                    position: 'fixed', top: '64px', right: '16px', width: 'min(340px, calc(100vw - 32px))', 'box-sizing': 'border-box', 'max-height': 'calc(100vh - 120px)',
                    background: 'var(--bg-panel, #fff)', color: 'var(--text-primary, #1f2937)', 'border-radius': '10px',
                    'box-shadow': '0 12px 40px rgba(0,0,0,0.25)', border: '1px solid var(--border-color, #e5e7eb)',
                    display: 'flex', 'flex-direction': 'column', gap: '8px', padding: '10px 12px', 'z-index': 15000, 'font-size': '13px',
                }}
            >
                <style>{'.find-replace-panel button:disabled { opacity: 0.45; cursor: default; }'}</style>
                <div style={{ ...row, 'justify-content': 'space-between' }}>
                    <strong>{t('findReplace.title')}</strong>
                    <button style={{ ...btn(), border: 'none' }} data-fr="close" title={t('findReplace.close')} aria-label={t('findReplace.close')} onClick={() => setIsOpen(false)}>✕</button>
                </div>
                <div style={row}>
                    <button style={tabBtn(tab() === 'text')} data-fr="tab-text" onClick={() => { setTab('text'); setStatus(''); }}>{t('findReplace.tabText')}</button>
                    <button style={tabBtn(tab() === 'fonts')} data-fr="tab-fonts" onClick={() => { setTab('fonts'); setStatus(''); }}>{t('findReplace.tabFonts')}</button>
                    <span style={{ flex: 1 }} />
                    <Show when={paged()}>
                        <select style={{ ...input, flex: 'none', width: 'auto' }} data-fr="scope" value={scope()} onChange={(e) => { setScope(e.currentTarget.value as FindScope); setCurrent(-1); }}>
                            <option value="page">{t('findReplace.scopePage')}</option>
                            <option value="document">{t('findReplace.scopeDocument')}</option>
                        </select>
                    </Show>
                </div>

                <Show when={tab() === 'text'}>
                    <label style={row}>
                        <span style={{ width: '84px' }}>{t('findReplace.find')}</span>
                        <input ref={findInput} style={input} data-fr="find" placeholder={t('findReplace.placeholderFind')} value={query()}
                            onInput={(e) => { setQuery(e.currentTarget.value); setCurrent(-1); setStatus(''); }} onKeyDown={onFindKey} />
                    </label>
                    <label style={row}>
                        <span style={{ width: '84px' }}>{t('findReplace.replaceWith')}</span>
                        <input ref={replaceInput} style={input} data-fr="replace-with" placeholder={t('findReplace.placeholderReplace')} value={replacement()}
                            onInput={(e) => setReplacement(e.currentTarget.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); replaceOne(); } }} />
                    </label>
                    <div style={{ ...row, gap: '12px' }}>
                        <label style={row}><input type="checkbox" data-fr="match-case" checked={matchCase()} onChange={(e) => { setMatchCase(e.currentTarget.checked); setCurrent(-1); }} />{t('findReplace.matchCase')}</label>
                        <label style={row}><input type="checkbox" data-fr="whole-word" checked={wholeWord()} onChange={(e) => { setWholeWord(e.currentTarget.checked); setCurrent(-1); }} />{t('findReplace.wholeWord')}</label>
                    </div>
                    <div style={row}>
                        <button style={btn()} data-fr="next" disabled={!hits().length} onClick={next}>{t('findReplace.next')}</button>
                        <button style={btn()} data-fr="replace" disabled={!hits().length} onClick={replaceOne}>{t('findReplace.replace')}</button>
                        <button style={btn(true)} data-fr="replace-all" disabled={!hits().length} onClick={replaceAll}>{t('findReplace.replaceAll')}</button>
                    </div>
                    <div data-fr="summary" style={{ color: 'var(--text-secondary, #6b7280)', 'font-size': '12px' }}>
                        <Show when={query()}>
                            {!hits().length ? t('findReplace.noMatches') : total() === 1 ? t('findReplace.matchesOne') : hits().length === 1 ? t('findReplace.matchesOneObject', { count: total() }) : t('findReplace.matches', { count: total(), objects: hits().length })}
                        </Show>
                    </div>
                    <div style={{ overflow: 'auto', 'max-height': '260px', display: 'flex', 'flex-direction': 'column', gap: '2px' }}>
                        <For each={hits()}>
                            {(h, i) => (
                                <button
                                    data-fr="hit"
                                    onClick={() => go(i())}
                                    style={{
                                        'text-align': 'left', padding: '4px 6px', border: 'none', 'border-radius': '5px', cursor: 'pointer', color: 'inherit',
                                        background: i() === current() ? 'var(--accent-soft, rgba(59,130,246,0.15))' : 'transparent', 'font-size': '12px',
                                    }}
                                >
                                    <span style={{ color: 'var(--text-secondary, #6b7280)' }}>
                                        {(paged() ? (h.slideIndex >= 0 ? t('findReplace.page', { n: h.slideIndex + 1 }) : t('findReplace.offPage')) + ' · ' : '')
                                            + FIELD_LABEL[h.field]() + (h.count > 1 ? ` ×${h.count}` : '') + (h.locked ? ` · ${t('findReplace.locked')}` : '')}
                                    </span>
                                    <div>{h.preview}</div>
                                </button>
                            )}
                        </For>
                    </div>
                </Show>

                <Show when={tab() === 'fonts'}>
                    <div style={{ color: 'var(--text-secondary, #6b7280)', 'font-size': '12px' }}>{t('findReplace.fontsUsed')}</div>
                    <div style={{ overflow: 'auto', 'max-height': '220px', display: 'flex', 'flex-direction': 'column', gap: '2px' }}>
                        <For each={fonts()}>
                            {(f) => (
                                <button
                                    data-fr="font"
                                    data-font={f.font}
                                    onClick={() => setFontFrom(f.font)}
                                    style={{
                                        display: 'flex', 'justify-content': 'space-between', padding: '4px 6px', border: 'none', 'border-radius': '5px', cursor: 'pointer', color: 'inherit',
                                        background: fontFrom() === f.font ? 'var(--accent-soft, rgba(59,130,246,0.15))' : 'transparent',
                                    }}
                                >
                                    <span>{fontLabel(f.font)}</span>
                                    <span style={{ color: 'var(--text-secondary, #6b7280)', 'font-size': '12px' }}>{f.count === 1 ? t('findReplace.fontObjectsOne') : t('findReplace.fontObjects', { count: f.count })}</span>
                                </button>
                            )}
                        </For>
                    </div>
                    <label style={row}>
                        <span style={{ width: '84px' }}>{t('findReplace.replaceWith')}</span>
                        <select style={input} data-fr="font-to" value={fontTo()} onChange={(e) => setFontTo(e.currentTarget.value)}>
                            <option value="" />
                            <For each={fontChoices()}>{(o) => <option value={o.value}>{o.label}</option>}</For>
                        </select>
                    </label>
                    <div style={row}>
                        <button style={btn(true)} data-fr="font-replace" disabled={!fontFrom() || !fontTo() || fontFrom() === fontTo()} onClick={replaceFont}>{t('findReplace.fontReplace')}</button>
                    </div>
                </Show>

                <Show when={status()}>
                    <div data-fr="status" style={{ 'font-size': '12px', color: 'var(--text-secondary, #6b7280)' }}>{status()}</div>
                </Show>
            </div>
        </Show>
    );
};
