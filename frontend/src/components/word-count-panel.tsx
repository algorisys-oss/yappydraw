/**
 * Word count: a small floating panel with words, characters (with and without spaces),
 * paragraphs and text objects, for the selection, this page and the whole document, plus the
 * text being edited, live as you type. Opened from the status bar ("· N words" beside the
 * selection count), or the command palette ("Word count…"). Counts are over the text Find &
 * Replace searches (store/find-replace.ts textStatsIn).
 */
import { createMemo, createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { store } from '../store/app-store';
import { textStatsIn } from '../store/find-replace';
import { countText, type TextStats } from '../utils/text-stats';
import { openEditorText } from '../utils/text-editor-dom';
import { isPagedDocType } from '../types/slide-types';
import { onEscapeKey } from '../utils/use-escape';
import { t } from '../i18n';

const [isOpen, setIsOpen] = createSignal(false);
export const openWordCount = () => setIsOpen(true);
export const wordCountOpen = isOpen;

type Stats = TextStats & { objects?: number };
type Column = { key: string; label: string; stats: Stats };

const ROWS: { key: keyof Stats; label: () => string }[] = [
    { key: 'words', label: () => t('wordCount.words') },
    { key: 'characters', label: () => t('wordCount.characters') },
    { key: 'charactersNoSpaces', label: () => t('wordCount.charactersNoSpaces') },
    { key: 'paragraphs', label: () => t('wordCount.paragraphs') },
    { key: 'objects', label: () => t('wordCount.objects') },
];

export const WordCountPanel = () => {
    onEscapeKey(isOpen, () => setIsOpen(false));
    // The editor's text isn't in the store until the edit is committed: follow it from its input events.
    const [editing, setEditing] = createSignal(null as string | null);
    const follow = () => queueMicrotask(() => setEditing(openEditorText()));
    onMount(() => {
        for (const ev of ['input', 'focusin', 'focusout']) document.addEventListener(ev, follow, true);
        follow();
    });
    onCleanup(() => { for (const ev of ['input', 'focusin', 'focusout']) document.removeEventListener(ev, follow, true); });

    const paged = () => isPagedDocType(store.docType) && store.slides.length > 1;
    const columns = createMemo((): Column[] => {
        if (!isOpen()) return [];
        void store.dirtyRevision; void store.elements.length; void store.activeSlideIndex; void store.selection.length;
        const cols: Column[] = [];
        const ed = editing();
        if (ed !== null) cols.push({ key: 'editing', label: t('wordCount.editing'), stats: countText(ed) });
        if (store.selection.length) cols.push({ key: 'selection', label: t('wordCount.selection'), stats: textStatsIn('selection') });
        if (paged()) cols.push({ key: 'page', label: t('wordCount.page'), stats: textStatsIn('page') });
        cols.push({ key: 'document', label: t('wordCount.document'), stats: textStatsIn('document') });
        return cols;
    });
    const fmt = (n: number | undefined) => n === undefined ? '–' : n.toLocaleString();

    return (
        <Show when={isOpen()}>
            <div
                class="word-count-panel"
                role="dialog"
                aria-label={t('wordCount.title')}
                onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); setIsOpen(false); } }}
                style={{
                    position: 'fixed', right: '16px', bottom: '56px', width: 'min(400px, calc(100vw - 32px))', 'box-sizing': 'border-box',
                    background: 'var(--bg-panel, #fff)', color: 'var(--text-primary, #1f2937)', 'border-radius': '10px',
                    'box-shadow': '0 12px 40px rgba(0,0,0,0.25)', border: '1px solid var(--border-color, #e5e7eb)',
                    display: 'flex', 'flex-direction': 'column', gap: '8px', padding: '10px 12px', 'z-index': 15000, 'font-size': '13px',
                }}
            >
                <div style={{ display: 'flex', 'align-items': 'center', 'justify-content': 'space-between' }}>
                    <strong>{t('wordCount.title')}</strong>
                    <button
                        data-wc="close"
                        title={t('wordCount.close')}
                        aria-label={t('wordCount.close')}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setIsOpen(false)}
                        style={{ padding: '4px 8px', border: 'none', background: 'transparent', color: 'inherit', cursor: 'pointer', 'border-radius': '6px' }}
                    >✕</button>
                </div>
                <div style={{ overflow: 'auto' }}>
                    <table data-wc="table" style={{ width: '100%', 'border-collapse': 'collapse', 'font-variant-numeric': 'tabular-nums' }}>
                        <thead>
                            <tr>
                                <th />
                                <For each={columns()}>{(c) => <th data-wc-col={c.key} style={{ 'text-align': 'right', 'font-weight': 600, padding: '3px 0 5px 10px', 'white-space': 'nowrap' }}>{c.label}</th>}</For>
                            </tr>
                        </thead>
                        <tbody>
                            <For each={ROWS}>{(r) => (
                                <tr data-wc-row={r.key} style={{ 'border-top': '1px solid var(--border-color, #e5e7eb)' }}>
                                    <td style={{ padding: '4px 0', opacity: 0.8 }}>{r.label()}</td>
                                    <For each={columns()}>{(c) => <td data-wc-cell={c.key} style={{ 'text-align': 'right', padding: '4px 0 4px 10px' }}>{fmt(c.stats[r.key])}</td>}</For>
                                </tr>
                            )}</For>
                        </tbody>
                    </table>
                </div>
                <div style={{ 'font-size': '11px', opacity: 0.65 }}>{t('wordCount.note')}</div>
            </div>
        </Show>
    );
};
