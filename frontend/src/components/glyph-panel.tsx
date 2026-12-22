/**
 * Glyphs panel (Ctrl+Alt+G, command palette "Glyphs…", Ω on the rich-text toolbar): special
 * characters by category or by search (name, the character, or a code point), recently used
 * first. A click inserts the glyph at the caret of the text being edited (plain or rich text, and
 * shape labels), as typing would, so it is part of that edit's undo step. With no text being
 * edited, it is copied to paste anywhere.
 *
 * The panel keeps the editor open while you type in its search box: both editors skip their
 * commit-on-blur when focus moves into [data-keep-editing], and the panel commits for them when
 * focus leaves it for anything else (as clicking elsewhere would have).
 */
import { createEffect, createMemo, createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { GLYPHS, GLYPH_CATEGORIES, searchGlyphs, parseCodePoint, codePointLabel, recentGlyphs, rememberGlyph, glyphFace, type Glyph, type GlyphCategory } from '../utils/glyphs';
import { onEscapeKey } from '../utils/use-escape';
import { t } from '../i18n';

const [isOpen, setIsOpen] = createSignal(false);
export const glyphPanelOpen = isOpen;

/** The text editor that is open: the rich-text editor, or the plain-text / label textarea. */
const openEditor = (): HTMLElement | null =>
    (document.querySelector('.rt-editor') as HTMLElement | null) ?? (document.querySelector('textarea[data-text-editor]') as HTMLElement | null);

/** Where the caret was in the rich editor, so a glyph lands there after the search box had focus. */
let lastRange: Range | null = null;
const trackSelection = () => {
    const sel = window.getSelection();
    const ed = document.querySelector('.rt-editor');
    if (ed && sel && sel.rangeCount && ed.contains(sel.getRangeAt(0).startContainer)) lastRange = sel.getRangeAt(0).cloneRange();
};

/**
 * Insert `text` at the open editor's caret, replacing any selected text. Returns false when no
 * editor is open. execCommand('insertText') keeps the editor's own undo and fires its input
 * event; where a browser refuses it, the text is put in by hand and the event sent.
 */
export function insertIntoEditor(text: string): boolean {
    const ed = openEditor();
    if (!ed || !text) return false;
    ed.focus();
    if (!(ed instanceof HTMLTextAreaElement) && lastRange && ed.contains(lastRange.startContainer)) {
        const sel = window.getSelection()!;
        sel.removeAllRanges();
        sel.addRange(lastRange);
    }
    if (!document.execCommand('insertText', false, text)) {
        if (ed instanceof HTMLTextAreaElement) {
            ed.setRangeText(text, ed.selectionStart, ed.selectionEnd, 'end');
        } else {
            const sel = window.getSelection();
            if (!sel || !sel.rangeCount) return false;
            const r = sel.getRangeAt(0);
            r.deleteContents();
            const node = document.createTextNode(text);
            r.insertNode(node);
            r.setStartAfter(node);
            sel.removeAllRanges(); sel.addRange(r);
        }
        ed.dispatchEvent(new Event('input', { bubbles: true }));
    }
    trackSelection();
    return true;
}

/** Open the panel. Keeps the editor's caret, so the first click inserts where you were typing. */
export const openGlyphs = () => { trackSelection(); setIsOpen(true); };

const CATEGORY_LABEL: Record<GlyphCategory, () => string> = {
    punctuation: () => t('glyphs.catPunctuation'),
    arrows: () => t('glyphs.catArrows'),
    math: () => t('glyphs.catMath'),
    greek: () => t('glyphs.catGreek'),
    currency: () => t('glyphs.catCurrency'),
    symbols: () => t('glyphs.catSymbols'),
    latin: () => t('glyphs.catLatin'),
    scripts: () => t('glyphs.catScripts'),
};

const byChar = new Map(GLYPHS.map(g => [g.ch, g]));
const describe = (ch: string): Glyph => byChar.get(ch) ?? { ch, name: '', category: 'symbols' };

export const GlyphPanel = () => {
    onEscapeKey(isOpen, () => close());
    const [query, setQuery] = createSignal('');
    const [category, setCategory] = createSignal('punctuation' as GlyphCategory);
    const [recent, setRecent] = createSignal(recentGlyphs());
    const [hover, setHover] = createSignal(null as Glyph | null);
    const [code, setCode] = createSignal('');
    const [status, setStatus] = createSignal('');
    const [editing, setEditing] = createSignal(false);
    const [font, setFont] = createSignal('');
    let panelRef: HTMLDivElement | undefined;

    const refresh = () => {
        const ed = openEditor();
        setEditing(!!ed);
        // Show the glyphs in the font being typed in, so a missing glyph shows as one.
        setFont(ed ? getComputedStyle(ed).fontFamily : '');
    };
    const onFocusChange = () => queueMicrotask(refresh);
    // Each time it opens: what's being edited now, and the recent list (another tab may have added to it).
    createEffect(() => { if (isOpen()) { setRecent(recentGlyphs()); refresh(); } });

    // Ctrl+Alt+G opens and closes it, also while typing (capture phase, ahead of the editors).
    // AltGr arrives as Ctrl+Alt on Windows: those presses type characters, so they are left alone.
    const onKey = (e: KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.altKey && !e.shiftKey && e.code === 'KeyG' && !e.getModifierState?.('AltGraph')) {
            e.preventDefault();
            e.stopPropagation();
            if (isOpen()) close(); else openGlyphs();
        }
    };
    onMount(() => {
        document.addEventListener('selectionchange', trackSelection);
        document.addEventListener('focusin', onFocusChange);
        document.addEventListener('focusout', onFocusChange);
        window.addEventListener('keydown', onKey, true);
    });
    onCleanup(() => {
        document.removeEventListener('selectionchange', trackSelection);
        document.removeEventListener('focusin', onFocusChange);
        document.removeEventListener('focusout', onFocusChange);
        window.removeEventListener('keydown', onKey, true);
    });

    let closing = false;
    function close() {
        // Back to typing where you were, BEFORE the panel goes: removing a focused search box
        // would otherwise read as focus leaving for elsewhere, and commit the edit.
        closing = true;
        const ed = openEditor();
        if (ed) { ed.focus(); restoreRange(ed); }
        setIsOpen(false);
        setStatus('');
        closing = false;
    }
    const restoreRange = (ed: HTMLElement) => {
        if (ed instanceof HTMLTextAreaElement || !lastRange || !ed.contains(lastRange.startContainer)) return;
        const sel = window.getSelection()!;
        sel.removeAllRanges(); sel.addRange(lastRange);
    };

    const use = async (ch: string) => {
        setRecent(rememberGlyph(ch));
        if (insertIntoEditor(ch)) { setStatus(''); refresh(); return; }
        try {
            await navigator.clipboard.writeText(ch);
            setStatus(t('glyphs.copied', { glyph: glyphFace(ch) }));
        } catch {
            setStatus(t('glyphs.copyFailed'));
        }
    };

    const codeGlyph = createMemo(() => { const cp = parseCodePoint(code()); return cp === null ? '' : String.fromCodePoint(cp); });
    const shown = createMemo(() => query().trim() ? searchGlyphs(query()) : GLYPHS.filter(g => g.category === category()));

    /** Focus moving from the panel to anything but the editor: the editor commits, as a click elsewhere would. */
    const onPanelFocusOut = (e: FocusEvent) => {
        if (closing) return;
        const to = e.relatedTarget as HTMLElement | null;
        if (to && (panelRef?.contains(to) || to.closest('.rt-editor, textarea[data-text-editor], .rt-toolbar'))) return;
        const ed = openEditor();
        if (ed && document.activeElement !== ed) { ed.focus(); ed.blur(); }
    };

    const input = { flex: 1, 'min-width': 0, padding: '5px 7px', 'border-radius': '6px', border: '1px solid var(--border-color, #d1d5db)', background: 'var(--bg-secondary, #fff)', color: 'inherit', 'font-size': '13px' } as const;
    const btn = { padding: '5px 10px', 'border-radius': '6px', border: '1px solid var(--border-color, #d1d5db)', background: 'transparent', color: 'inherit', cursor: 'pointer', 'font-size': '12px', 'white-space': 'nowrap' } as const;

    const cell = (g: Glyph) => GlyphCell({ g, font, onHover: setHover, onUse: use });

    return (
        <Show when={isOpen()}>
            <div
                ref={panelRef}
                class="glyph-panel"
                data-keep-editing
                role="dialog"
                aria-label={t('glyphs.title')}
                onFocusOut={onPanelFocusOut}
                onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); close(); } }}
                style={{
                    position: 'fixed', top: '64px', right: '16px', width: 'min(330px, calc(100vw - 32px))', 'box-sizing': 'border-box', 'max-height': 'calc(100vh - 120px)',
                    background: 'var(--bg-panel, #fff)', color: 'var(--text-primary, #1f2937)', 'border-radius': '10px',
                    'box-shadow': '0 12px 40px rgba(0,0,0,0.25)', border: '1px solid var(--border-color, #e5e7eb)',
                    display: 'flex', 'flex-direction': 'column', gap: '8px', padding: '10px 12px', 'z-index': 15000, 'font-size': '13px',
                }}
            >
                <style>{`
.glyph-panel .glyph-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(34px, 1fr)); gap: 3px; }
.glyph-panel .glyph-cell { height: 34px; padding: 0; border: 1px solid transparent; border-radius: 6px; background: var(--bg-secondary, #f3f4f6); color: inherit; cursor: pointer; line-height: 1; overflow: hidden; }
.glyph-panel .glyph-cell:hover, .glyph-panel .glyph-cell:focus-visible { border-color: var(--accent, #3b82f6); outline: none; }
.glyph-panel button:disabled { opacity: 0.45; cursor: default; }
`}</style>
                <div style={{ display: 'flex', 'align-items': 'center', 'justify-content': 'space-between' }}>
                    <strong>{t('glyphs.title')}</strong>
                    <button style={{ ...btn, border: 'none' }} data-gl="close" title={t('glyphs.close')} aria-label={t('glyphs.close')} onMouseDown={(e) => e.preventDefault()} onClick={close}>✕</button>
                </div>
                <div data-gl="mode" style={{ 'font-size': '12px', opacity: 0.75 }}>
                    {editing() ? t('glyphs.modeInsert') : t('glyphs.modeCopy')}
                </div>
                <input
                    style={input}
                    data-gl="search"
                    type="search"
                    placeholder={t('glyphs.searchPlaceholder')}
                    aria-label={t('glyphs.search')}
                    value={query()}
                    onInput={(e) => setQuery(e.currentTarget.value)}
                />
                <Show when={!query().trim()}>
                    <Show when={recent().length}>
                        <div>
                            <div style={{ 'font-size': '11px', opacity: 0.7, 'margin-bottom': '3px' }}>{t('glyphs.recent')}</div>
                            <div class="glyph-grid" data-gl="recent"><For each={recent()}>{(ch) => cell(describe(ch))}</For></div>
                        </div>
                    </Show>
                    <select style={{ ...input, flex: 'none' }} data-gl="category" aria-label={t('glyphs.category')} value={category()} onChange={(e) => setCategory(e.currentTarget.value as GlyphCategory)}>
                        <For each={GLYPH_CATEGORIES}>{(c) => <option value={c}>{CATEGORY_LABEL[c]()}</option>}</For>
                    </select>
                </Show>
                <div style={{ overflow: 'auto', 'min-height': '80px', 'max-height': '250px' }}>
                    <Show when={shown().length} fallback={<div data-gl="none" style={{ opacity: 0.7, padding: '8px 0' }}>{t('glyphs.noMatch')}</div>}>
                        <div class="glyph-grid" data-gl="grid"><For each={shown()}>{cell}</For></div>
                    </Show>
                </div>
                <div data-gl="preview" style={{ display: 'flex', gap: '10px', 'align-items': 'center', 'min-height': '40px', 'border-top': '1px solid var(--border-color, #e5e7eb)', 'padding-top': '8px' }}>
                    <Show when={hover()} fallback={<span style={{ opacity: 0.6, 'font-size': '12px' }}>{t('glyphs.hint')}</span>}>
                        {(g) => <>
                            <span style={{ 'font-size': '30px', 'min-width': '36px', 'text-align': 'center', 'font-family': font() || undefined }}>{glyphFace(g().ch)}</span>
                            <span style={{ display: 'flex', 'flex-direction': 'column', 'min-width': 0 }}>
                                <span style={{ overflow: 'hidden', 'text-overflow': 'ellipsis', 'white-space': 'nowrap' }}>{g().name}</span>
                                <span style={{ opacity: 0.65, 'font-size': '11px', 'font-family': 'monospace' }}>{codePointLabel(g().ch)}</span>
                            </span>
                        </>}
                    </Show>
                </div>
                <div style={{ display: 'flex', gap: '6px', 'align-items': 'center' }}>
                    <input
                        style={input}
                        data-gl="code"
                        placeholder="U+2192"
                        aria-label={t('glyphs.codePoint')}
                        value={code()}
                        onInput={(e) => setCode(e.currentTarget.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter' && codeGlyph()) { e.preventDefault(); use(codeGlyph()); } }}
                    />
                    <span data-gl="code-preview" style={{ 'min-width': '24px', 'text-align': 'center', 'font-size': '18px', 'font-family': font() || undefined }}>{codeGlyph() ? glyphFace(codeGlyph()) : ''}</span>
                    <button style={btn} data-gl="insert-code" disabled={!codeGlyph()} onMouseDown={(e) => e.preventDefault()} onClick={() => use(codeGlyph())}>
                        {editing() ? t('glyphs.insert') : t('glyphs.copy')}
                    </button>
                </div>
                <Show when={status()}>
                    <div data-gl="status" role="status" style={{ 'font-size': '12px', opacity: 0.85 }}>{status()}</div>
                </Show>
            </div>
        </Show>
    );
};

/** One glyph button. A click inserts it; mousedown is cancelled so the editor keeps its focus and caret. */
function GlyphCell(p: { g: Glyph; font: () => string; onHover: (g: Glyph) => void; onUse: (ch: string) => void }) {
    const face = glyphFace(p.g.ch);
    return (
        <button
            class="glyph-cell"
            data-gl="glyph"
            data-ch={p.g.ch}
            title={`${p.g.name} (${codePointLabel(p.g.ch)})`}
            aria-label={`${p.g.name} ${codePointLabel(p.g.ch)}`}
            onMouseDown={(e) => e.preventDefault()}
            onMouseEnter={() => p.onHover(p.g)}
            onFocus={() => p.onHover(p.g)}
            onClick={() => p.onUse(p.g.ch)}
            style={{ 'font-family': p.font() || undefined, 'font-size': face === p.g.ch ? '18px' : '10px' }}
        >{face}</button>
    );
}
