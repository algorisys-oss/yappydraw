/**
 * Rich Text Editing Overlay
 * Renders a contenteditable div with a mini formatting toolbar for per-span rich text editing.
 * Used instead of the plain textarea when rich text mode is enabled.
 */

import { type Component, createEffect, createSignal, onCleanup, Show } from "solid-js";
import { Maximize2, List, ListOrdered, CaseSensitive, Superscript, Subscript, Underline, Highlighter, Omega } from "lucide-solid";
import { openGlyphs } from "./glyph-panel";
import { store, setSelectedTool, shouldRevertToSelect, darkenElementColors } from "../store/app-store";
import { RenderPipeline } from "../shapes/base/render-pipeline";
import { resolveFontFamily } from "../utils/text-utils";
import { lineHeightPx as lineHeightOf } from "../utils/text-line-height";
import { spansToHtml, htmlToSpans, spansToPlainText, paragraphFormatOf } from "../utils/rich-text-utils";
import { getElementPreviewBaseState } from "../utils/animation/element-animator";
// WINDOW px, not canvas-local — this overlay lives outside `.canvas-drop-zone`, and the
// canvas is inset by the docked chrome. See text-editing-overlay.tsx for the full note.
import { worldToWindow } from "../utils/overlay-transform";
import type { RichTextSpan } from "../types";
import { changeCase, TEXT_CASE_MODES, type TextCaseMode } from "../utils/text-case";
import { t } from "../i18n";
import "./rich-text-editing-overlay.css";

interface RichTextEditingOverlayProps {
    editingId: () => string | null;
    setEditingId: (v: string | null) => void;
    editingProperty: () => 'text' | 'containerText';
    richTextSpans: () => RichTextSpan[];
    setRichTextSpans: (v: RichTextSpan[]) => void;
    setEditText: (v: string) => void;
    onCommitRichText: () => void;
    onExpand?: () => void;
}

const TOOLBAR_COLORS = [
    '#000000', '#e03131', '#e8590c', '#fcc419',
    '#2f9e44', '#1971c2', '#6741d9', '#ffffff'
];

const TOOLBAR_FONTS = [
    { key: 'hand-drawn', label: 'Virgil' },
    { key: 'caveat', label: 'Caveat' },
    { key: 'marker', label: 'Marker' },
    { key: 'sans-serif', label: 'Inter' },
    { key: 'poppins', label: 'Poppins' },
    { key: 'serif', label: 'Merriweather' },
    { key: 'monospace', label: 'Source Code' },
    { key: 'code', label: 'JetBrains' },
];

/** Underline looks offered for selected words; 'none' removes the underline. */
const UNDERLINE_CHOICES = ['none', 'single', 'double', 'dotted', 'dashed', 'wavy'] as const;
/** Highlighter colours: light tints, so dark text on them stays readable. */
const HIGHLIGHT_COLORS = ['#fff3a3', '#b2f2bb', '#a5d8ff', '#fcc2d7', '#ffd8a8', '#e5dbff'];

/** Sizes offered for a selected run. Absolute px, matching the element's own fontSize units. */
const TOOLBAR_SIZES = [12, 16, 20, 24, 32, 40, 48, 64, 80, 96];

const RichTextEditingOverlay: Component<RichTextEditingOverlayProps> = (props) => {
    let editorRef: HTMLDivElement | undefined;
    const [showColorPicker, setShowColorPicker] = createSignal(false);
    const [showFontPicker, setShowFontPicker] = createSignal(false);
    const [showSizePicker, setShowSizePicker] = createSignal(false);
    const [showCasePicker, setShowCasePicker] = createSignal(false);
    const [showUnderlinePicker, setShowUnderlinePicker] = createSignal(false);
    const [showHighlightPicker, setShowHighlightPicker] = createSignal(false);
    const closePickers = () => {
        setShowColorPicker(false); setShowFontPicker(false); setShowSizePicker(false);
        setShowCasePicker(false); setShowUnderlinePicker(false); setShowHighlightPicker(false);
    };
    const [activeFormats, setActiveFormats] = createSignal<{
        bold: boolean; italic: boolean; underline: boolean; strikethrough: boolean;
        bulletList: boolean; orderedList: boolean; superscript: boolean; subscript: boolean;
    }>({ bold: false, italic: false, underline: false, strikethrough: false, bulletList: false, orderedList: false, superscript: false, subscript: false });

    const activeTextElement = () => {
        const id = props.editingId();
        if (!id) return null;
        return store.elements.find(e => e.id === id);
    };

    const updateActiveFormats = () => {
        setActiveFormats({
            bold: document.queryCommandState('bold'),
            italic: document.queryCommandState('italic'),
            underline: document.queryCommandState('underline'),
            strikethrough: document.queryCommandState('strikeThrough'),
            bulletList: document.queryCommandState('insertUnorderedList'),
            orderedList: document.queryCommandState('insertOrderedList'),
            superscript: document.queryCommandState('superscript'),
            subscript: document.queryCommandState('subscript'),
        });
    };

    /**
     * Raise (+) or lower (−) the selected words by `delta` px: baseline shift. The words are
     * wrapped in a span carrying the new total (data-bs, which htmlToSpans reads; CSS
     * vertical-align shows it in the editor), and any shift inside the selection is replaced by
     * it. A selection across paragraphs or list items is left alone: wrapping it would move
     * the blocks into the span.
     */
    const shiftBaseline = (delta: number): boolean => {
        const sel = window.getSelection();
        if (!editorRef || !sel || sel.rangeCount === 0 || sel.isCollapsed) return false;
        const range = sel.getRangeAt(0);
        if (!editorRef.contains(range.commonAncestorContainer)) return false;
        if (range.cloneContents().querySelector('div,p,li,ul,ol')) return false;
        const startEl = range.startContainer instanceof HTMLElement ? range.startContainer : range.startContainer.parentElement;
        const holder = startEl?.closest('[data-bs]');
        const cur = holder && editorRef.contains(holder) ? Number(holder.getAttribute('data-bs')) || 0 : 0;
        const next = Math.max(-1000, Math.min(1000, Math.round((cur + delta) * 100) / 100));
        const wrap = document.createElement('span');
        wrap.setAttribute('data-bs', String(next));
        wrap.style.verticalAlign = `${next}px`;
        wrap.appendChild(range.extractContents());
        wrap.querySelectorAll('[data-bs]').forEach(n => { n.removeAttribute('data-bs'); (n as HTMLElement).style.verticalAlign = ''; });
        range.insertNode(wrap);
        const r = document.createRange();
        r.selectNodeContents(wrap);
        sel.removeAllRanges();
        sel.addRange(r);
        syncSpans();
        return true;
    };

    /**
     * Wrap the selected words in one span that sets an attribute (data-us underline style,
     * data-hl highlight), clearing the same setting on anything inside the selection, so the
     * new choice wins. Like shiftBaseline, a selection across paragraphs is left alone.
     */
    const wrapSelection = (attr: 'data-us' | 'data-hl', value: string, styleIt: (n: HTMLElement) => void, clean: (n: HTMLElement) => void): boolean => {
        const sel = window.getSelection();
        if (!editorRef || !sel || sel.rangeCount === 0 || sel.isCollapsed) return false;
        const range = sel.getRangeAt(0);
        if (!editorRef.contains(range.commonAncestorContainer)) return false;
        if (range.cloneContents().querySelector('div,p,li,ul,ol')) return false;
        const wrap = document.createElement('span');
        wrap.setAttribute(attr, value);
        styleIt(wrap);
        wrap.appendChild(range.extractContents());
        wrap.querySelectorAll<HTMLElement>('*').forEach(clean);
        range.insertNode(wrap);
        const r = document.createRange();
        r.selectNodeContents(wrap);
        sel.removeAllRanges();
        sel.addRange(r);
        syncSpans();
        updateActiveFormats();
        return true;
    };

    /** Underline the selected words in a style ('none' takes any underline off them). */
    const applyUnderlineStyle = (style: typeof UNDERLINE_CHOICES[number]) => wrapSelection('data-us', style, n => {
        n.style.textDecorationLine = style === 'none' ? 'none' : 'underline';
        if (style !== 'none' && style !== 'single') n.style.textDecorationStyle = style;
    }, n => {
        n.removeAttribute('data-us');
        n.style.textDecorationLine = n.style.textDecorationLine.replace('underline', '').trim();
        n.style.textDecorationStyle = '';
        if (n.tagName === 'U') n.replaceWith(...Array.from(n.childNodes));
    });

    /** Highlight the selected words ('none' clears it). */
    const applyHighlight = (color: string) => wrapSelection('data-hl', color, n => {
        if (color !== 'none') { n.style.backgroundColor = color; n.style.setProperty('--hl', color); }
    }, n => { n.removeAttribute('data-hl'); n.style.backgroundColor = ''; n.style.removeProperty('--hl'); });

    /** Sync the richTextSpans signal with the current contenteditable DOM */
    const syncSpans = () => {
        if (editorRef && props.editingId()) {
            const spans = htmlToSpans(editorRef);
            props.setRichTextSpans(spans);
        }
    };

    const execFormat = (command: string, value?: string) => {
        editorRef?.focus();
        document.execCommand(command, false, value);
        updateActiveFormats();
        syncSpans();
    };

    /**
     * Size just the selected words — the thing you need for a headline where one word is
     * bigger than the rest, and which previously meant splitting the line into separate
     * text objects.
     *
     * `execCommand('fontSize')` only speaks the legacy HTML 1–7 scale, so it is used purely
     * as a MARKER: it handles the fiddly part (splitting partially-selected runs, spanning
     * several nodes), and the `<font size="7">` elements it leaves behind are then rewritten
     * into real inline `font-size` styles, which is what `htmlToSpans` reads back into
     * `RichTextSpan.fontSize`. Size 7 is chosen because nothing else emits it.
     *
     * `px === null` means "back to the element's own size": the wrapper is still written so
     * the run has one definite size, and any nested sizes inside the selection are cleared —
     * without that, a smaller run inside the selection would keep overriding the new size.
     */
    const applyFontSize = (px: number | null, base: number) => {
        editorRef?.focus();
        document.execCommand('fontSize', false, '7');
        editorRef?.querySelectorAll('font[size="7"]').forEach((f) => {
            const span = document.createElement('span');
            span.style.fontSize = `${px ?? base}px`;
            while (f.firstChild) span.appendChild(f.firstChild);
            span.querySelectorAll<HTMLElement>('[style*="font-size"]').forEach(n => { n.style.fontSize = ''; });
            f.replaceWith(span);
        });
        updateActiveFormats();
        syncSpans();
    };

    /**
     * Change Case on the selected words only. The text nodes the selection touches are
     * rewritten in place, so their formatting (each node's own element) stays as it is; the
     * mapping keeps every character's position, so the selection is put back exactly. The
     * text before the selection decides whether it starts a sentence or sits mid-word.
     */
    const applyCase = (mode: TextCaseMode) => {
        if (!editorRef) return;
        editorRef.focus();
        const sel = window.getSelection();
        if (!sel || !sel.rangeCount) return;
        const range = sel.getRangeAt(0);
        if (range.collapsed || !editorRef.contains(range.commonAncestorContainer)) return;
        const walker = document.createTreeWalker(editorRef, NodeFilter.SHOW_TEXT);
        const parts: { node: Text; from: number; to: number }[] = [];
        let before = '';
        for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
            const len = n.data.length;
            if (!range.intersectsNode(n)) { if (!parts.length && range.comparePoint(n, len) < 0) before += n.data; continue; }
            const from = n === range.startContainer ? range.startOffset : 0;
            const to = n === range.endContainer ? range.endOffset : len;
            if (!parts.length) before += n.data.slice(0, from);
            if (to > from) parts.push({ node: n, from, to });
        }
        if (!parts.length) return;
        const changed = changeCase(parts.map(p => p.node.data.slice(p.from, p.to)).join(''), mode, before);
        let at = 0;
        for (const p of parts) {
            const piece = changed.slice(at, at + (p.to - p.from));
            at += p.to - p.from;
            p.node.data = p.node.data.slice(0, p.from) + piece + p.node.data.slice(p.to);
        }
        const r = document.createRange();
        r.setStart(parts[0].node, parts[0].from);
        const last = parts[parts.length - 1];
        r.setEnd(last.node, last.to);
        sel.removeAllRanges(); sel.addRange(r);
        syncSpans();
    };

    const handleCommit = () => {
        if (!editorRef || !props.editingId()) return;
        const spans = htmlToSpans(editorRef);
        props.setRichTextSpans(spans);
        props.setEditText(spansToPlainText(spans));
        props.onCommitRichText();
    };

    const handleBlur = (e: FocusEvent) => {
        // Don't commit if clicking within the toolbar
        const related = e.relatedTarget as HTMLElement | null;
        if (related?.closest('.rt-toolbar')) return;
        if (related?.closest('.rt-color-popover')) return;
        if (related?.closest('.rt-font-popover')) return;
        if (related?.closest('.rt-case-popover')) return;
        // A panel that edits into this text (Glyphs) keeps the editor open; it commits for us
        // when focus leaves it for anything else.
        if (related?.closest('[data-keep-editing]')) return;
        handleCommit();
        if ((store.selectedTool === 'text' || store.selectedTool === 'richtext') && shouldRevertToSelect()) {
            setSelectedTool('selection');
        }
    };

    // Close color/font picker on outside click
    const handleDocClick = (e: MouseEvent) => {
        if (showColorPicker() && !(e.target as HTMLElement)?.closest('.rt-color-wrapper')) {
            setShowColorPicker(false);
        }
        if (showFontPicker() && !(e.target as HTMLElement)?.closest('.rt-font-wrapper')) {
            setShowFontPicker(false);
        }
        if (showSizePicker() && !(e.target as HTMLElement)?.closest('.rt-font-wrapper')) {
            setShowSizePicker(false);
        }
        if (showCasePicker() && !(e.target as HTMLElement)?.closest('.rt-font-wrapper')) {
            setShowCasePicker(false);
        }
        if ((showUnderlinePicker() || showHighlightPicker()) && !(e.target as HTMLElement)?.closest('.rt-font-wrapper')) {
            setShowUnderlinePicker(false); setShowHighlightPicker(false);
        }
    };

    createEffect(() => {
        if (props.editingId()) {
            document.addEventListener('mousedown', handleDocClick);
            onCleanup(() => document.removeEventListener('mousedown', handleDocClick));
        }
    });

    // Populate editor with initial HTML and focus (only when editing starts)
    let lastPopulatedId: string | null = null;
    createEffect(() => {
        const id = props.editingId();
        if (id && id !== lastPopulatedId && editorRef) {
            lastPopulatedId = id;
            const spans = props.richTextSpans();
            requestAnimationFrame(() => {
                if (!editorRef) return;
                // Populate with HTML if there are spans, otherwise clear
                editorRef.innerHTML = spans.length > 0 ? spansToHtml(spans) : '';
                editorRef.focus();
                // Select all text if there's content, otherwise just place cursor at start
                const sel = window.getSelection();
                if (sel) {
                    const range = document.createRange();
                    if (editorRef.childNodes.length > 0) {
                        range.selectNodeContents(editorRef);
                    } else {
                        // For empty editor, just place cursor at the start
                        range.setStart(editorRef, 0);
                        range.setEnd(editorRef, 0);
                    }
                    sel.removeAllRanges();
                    sel.addRange(range);
                }
                updateActiveFormats();
            });
        } else if (!id) {
            lastPopulatedId = null;
        }
    });

    return (
        <Show when={props.editingId() && activeTextElement()}>
            {(_) => {
                const el = activeTextElement()!;
                const baseState = getElementPreviewBaseState(el.id);
                const elX = baseState ? baseState.x : el.x;
                const elY = baseState ? baseState.y : el.y;
                const elW = baseState ? baseState.width : el.width;
                const elH = baseState ? baseState.height : el.height;
                const { scale } = store.viewState;

                const _p = worldToWindow(elX + elW / 2, elY + elH / 2);
                const centerX = _p.x;
                const centerY = _p.y;
                const fontSizeVal = el.fontSize || (el.type === 'text' ? 20 : 28);
                const fontFamily = resolveFontFamily(el.fontFamily);
                const textareaWidth = elW * scale;
                const textareaHeight = elH * scale;
                const textAlign = el.textAlign || (el.type === 'text' ? 'left' : 'center');

                return (
                    <div class="rt-overlay-wrapper" style={{
                        // `fixed`: centerX/centerY are WINDOW px (see worldToWindow above).
                        position: 'fixed',
                        top: `${centerY}px`,
                        left: `${centerX}px`,
                        transform: 'translate(-50%, -50%)',
                    }}>
                        {/* Mini formatting toolbar */}
                        <div class="rt-toolbar" onMouseDown={(e) => e.preventDefault()}>
                            <button
                                class={`rt-toolbar-btn ${activeFormats().bold ? 'active' : ''}`}
                                title="Bold (Ctrl+B)"
                                onClick={() => execFormat('bold')}
                            ><b>B</b></button>
                            <button
                                class={`rt-toolbar-btn ${activeFormats().italic ? 'active' : ''}`}
                                title="Italic (Ctrl+I)"
                                onClick={() => execFormat('italic')}
                            ><i>I</i></button>
                            <button
                                class={`rt-toolbar-btn ${activeFormats().underline ? 'active' : ''}`}
                                title="Underline (Ctrl+U)"
                                onClick={() => execFormat('underline')}
                            ><u>U</u></button>
                            <div class="rt-font-wrapper">
                                <button
                                    class="rt-toolbar-btn rt-font-btn"
                                    data-rt="underline-style"
                                    title={t('commands.text-underline-style')}
                                    onClick={() => { const o = !showUnderlinePicker(); closePickers(); setShowUnderlinePicker(o); }}
                                ><Underline size={14} /><span class="rt-caret">▾</span></button>
                                <Show when={showUnderlinePicker()}>
                                    <div class="rt-font-popover">
                                        {UNDERLINE_CHOICES.map(style => (
                                            <button
                                                class="rt-font-option"
                                                data-us-choice={style}
                                                style={style === 'none' ? {} : { 'text-decoration-line': 'underline', 'text-decoration-style': style === 'single' ? 'solid' : style, 'text-underline-offset': '3px' }}
                                                onClick={() => { applyUnderlineStyle(style); setShowUnderlinePicker(false); }}
                                            >{t(`commands.text-underline-${style}` as any)}</button>
                                        ))}
                                    </div>
                                </Show>
                            </div>
                            <button
                                class={`rt-toolbar-btn ${activeFormats().strikethrough ? 'active' : ''}`}
                                title="Strikethrough"
                                onClick={() => execFormat('strikeThrough')}
                            ><s>S</s></button>
                            <button
                                class={`rt-toolbar-btn ${activeFormats().superscript ? 'active' : ''}`}
                                data-rt="superscript"
                                title={t('commands.text-superscript')}
                                onClick={() => execFormat('superscript')}
                            ><Superscript size={14} /></button>
                            <button
                                class={`rt-toolbar-btn ${activeFormats().subscript ? 'active' : ''}`}
                                data-rt="subscript"
                                title={t('commands.text-subscript')}
                                onClick={() => execFormat('subscript')}
                            ><Subscript size={14} /></button>
                            <span class="rt-toolbar-divider" />
                            <button
                                class={`rt-toolbar-btn ${activeFormats().bulletList ? 'active' : ''}`}
                                title="Bullet List"
                                onClick={() => execFormat('insertUnorderedList')}
                            >
                                <List size={14} />
                            </button>
                            <button
                                class={`rt-toolbar-btn ${activeFormats().orderedList ? 'active' : ''}`}
                                title="Numbered List"
                                onClick={() => execFormat('insertOrderedList')}
                            >
                                <ListOrdered size={14} />
                            </button>
                            <span class="rt-toolbar-divider" />
                            <div class="rt-color-wrapper">
                                <button
                                    class="rt-toolbar-btn rt-color-btn"
                                    title="Text Color"
                                    onClick={() => { setShowColorPicker(!showColorPicker()); setShowFontPicker(false); }}
                                >
                                    <span class="rt-color-icon">A</span>
                                </button>
                                <Show when={showColorPicker()}>
                                    <div class="rt-color-popover">
                                        {TOOLBAR_COLORS.map(color => (
                                            <button
                                                class="rt-color-swatch"
                                                style={{ background: color, border: color === '#ffffff' ? '1px solid #d1d5db' : 'none' }}
                                                onClick={() => {
                                                    execFormat('foreColor', color);
                                                    setShowColorPicker(false);
                                                }}
                                            />
                                        ))}
                                    </div>
                                </Show>
                            </div>
                            <div class="rt-font-wrapper">
                                <button
                                    class="rt-toolbar-btn rt-font-btn"
                                    data-rt="highlight"
                                    title={t('commands.text-highlight')}
                                    onClick={() => { const o = !showHighlightPicker(); closePickers(); setShowHighlightPicker(o); }}
                                ><Highlighter size={14} /></button>
                                <Show when={showHighlightPicker()}>
                                    <div class="rt-color-popover rt-highlight-popover">
                                        {HIGHLIGHT_COLORS.map(color => (
                                            <button
                                                class="rt-color-swatch"
                                                data-hl-choice={color}
                                                title={color}
                                                style={{ background: color }}
                                                onClick={() => { applyHighlight(color); setShowHighlightPicker(false); }}
                                            />
                                        ))}
                                        <button
                                            class="rt-font-option rt-highlight-none"
                                            data-hl-choice="none"
                                            onClick={() => { applyHighlight('none'); setShowHighlightPicker(false); }}
                                        >{t('commands.text-highlight-none')}</button>
                                    </div>
                                </Show>
                            </div>
                            <span class="rt-toolbar-divider" />
                            <div class="rt-font-wrapper">
                                <button
                                    class="rt-toolbar-btn rt-font-btn"
                                    title="Font Family"
                                    onClick={() => { setShowFontPicker(!showFontPicker()); setShowColorPicker(false); }}
                                >
                                    <span class="rt-font-icon">F</span>
                                </button>
                                <Show when={showFontPicker()}>
                                    <div class="rt-font-popover">
                                        {TOOLBAR_FONTS.map(font => (
                                            <button
                                                class="rt-font-option"
                                                style={{ 'font-family': resolveFontFamily(font.key) }}
                                                onClick={() => {
                                                    execFormat('fontName', resolveFontFamily(font.key));
                                                    setShowFontPicker(false);
                                                }}
                                            >{font.label}</button>
                                        ))}
                                    </div>
                                </Show>
                            </div>
                            <div class="rt-font-wrapper">
                                <button
                                    class="rt-toolbar-btn rt-font-btn"
                                    title="Font size for the selected text"
                                    onClick={() => { setShowSizePicker(!showSizePicker()); setShowFontPicker(false); setShowColorPicker(false); }}
                                >
                                    <span class="rt-font-icon">A<sub style={{ 'font-size': '8px' }}>A</sub></span>
                                </button>
                                <Show when={showSizePicker()}>
                                    <div class="rt-font-popover">
                                        <button
                                            class="rt-font-option"
                                            onClick={() => { applyFontSize(null, fontSizeVal); setShowSizePicker(false); }}
                                        >Default ({Math.round(fontSizeVal)})</button>
                                        {TOOLBAR_SIZES.map(size => (
                                            <button
                                                class="rt-font-option"
                                                onClick={() => { applyFontSize(size, fontSizeVal); setShowSizePicker(false); }}
                                            >{size}</button>
                                        ))}
                                    </div>
                                </Show>
                            </div>
                            <div class="rt-font-wrapper">
                                <button
                                    class="rt-toolbar-btn rt-font-btn"
                                    title={t('commands.text-case-menu')}
                                    data-rt="case"
                                    onClick={() => { setShowCasePicker(!showCasePicker()); setShowSizePicker(false); setShowFontPicker(false); setShowColorPicker(false); }}
                                >
                                    <CaseSensitive size={15} />
                                </button>
                                <Show when={showCasePicker()}>
                                    <div class="rt-font-popover rt-case-popover">
                                        {TEXT_CASE_MODES.map(mode => (
                                            <button
                                                class="rt-font-option"
                                                data-case={mode}
                                                onClick={() => { applyCase(mode); setShowCasePicker(false); }}
                                            >{t(`commands.text-case-short-${mode}` as any)}</button>
                                        ))}
                                    </div>
                                </Show>
                            </div>
                            <button
                                class="rt-toolbar-btn"
                                data-rt="glyphs"
                                title={`${t('commands.action-glyphs')} (Ctrl+Alt+G)`}
                                onClick={() => { closePickers(); openGlyphs(); }}
                            ><Omega size={14} /></button>
                            <Show when={props.onExpand}>
                                <span class="rt-toolbar-divider" />
                                <button class="rt-toolbar-btn" title="Expand Editor" onClick={() => props.onExpand?.()}>
                                    <Maximize2 size={14} />
                                </button>
                            </Show>
                        </div>
                        {/* Contenteditable editor */}
                        <div
                            ref={(el) => {
                                editorRef = el;
                                // Native keydown handler — takes full control of Enter to guarantee newlines
                                el.addEventListener('keydown', (e) => {
                                    if (e.key === 'Escape') {
                                        e.preventDefault();
                                        e.stopImmediatePropagation();
                                        handleCommit();
                                        if (shouldRevertToSelect()) {
                                            setSelectedTool('selection');
                                        }
                                        return;
                                    }
                                    // Ctrl/Cmd+Enter: commit and stay on the current shape (selected).
                                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                                        e.preventDefault();
                                        e.stopImmediatePropagation();
                                        handleCommit();
                                        if (shouldRevertToSelect()) {
                                            setSelectedTool('selection');
                                        }
                                        return;
                                    }
                                    // Tab / Shift+Tab inside a list: one level deeper / shallower. The
                                    // browser nests the item in a list inside its parent's list, the
                                    // shape htmlToSpans reads back as listLevel. Shift+Tab on a top-level
                                    // item does nothing (outdenting it would turn it into plain text).
                                    // Outside a list Tab keeps its old meaning: leave the text box.
                                    // Alt+Shift+↑/↓: baseline shift of the selected words, 2 px a press
                                    // (Ctrl too: 10 px), as in Illustrator and TraceDraw.
                                    if (e.altKey && e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
                                        const step = (e.ctrlKey || e.metaKey ? 10 : 2) * (e.key === 'ArrowUp' ? 1 : -1);
                                        if (shiftBaseline(step)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
                                    }
                                    if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) {
                                        const sel = window.getSelection();
                                        const node = sel?.anchorNode;
                                        const at = node instanceof HTMLElement ? node : node?.parentElement;
                                        const li = at?.closest('li');
                                        if (li && editorRef?.contains(li)) {
                                            e.preventDefault();
                                            e.stopImmediatePropagation();
                                            let depth = 0;
                                            for (let p: HTMLElement | null = li; p && p !== editorRef; p = p.parentElement) {
                                                if (p.tagName === 'UL' || p.tagName === 'OL') depth++;
                                            }
                                            if (e.shiftKey && depth <= 1) return;
                                            document.execCommand(e.shiftKey ? 'outdent' : 'indent');
                                            updateActiveFormats();
                                            syncSpans();
                                            return;
                                        }
                                    }
                                    if (e.key === 'Enter') {
                                        // Inside a list, let the browser handle Enter
                                        // so it creates a new <li> naturally
                                        const sel = window.getSelection();
                                        const node = sel?.anchorNode;
                                        const isInList = node && (
                                            node instanceof HTMLElement
                                                ? node.closest('li,ul,ol')
                                                : node.parentElement?.closest('li,ul,ol')
                                        );
                                        if (isInList) {
                                            e.stopImmediatePropagation();
                                            setTimeout(() => { updateActiveFormats(); syncSpans(); }, 0);
                                            return;
                                        }
                                        // Outside lists, manually insert line break
                                        e.preventDefault();
                                        e.stopImmediatePropagation();
                                        document.execCommand('insertLineBreak');
                                        updateActiveFormats();
                                        syncSpans();
                                        return;
                                    }
                                    setTimeout(updateActiveFormats, 0);
                                    // Stop propagation to prevent global hotkeys from interfering
                                    e.stopImmediatePropagation();
                                });
                                // Block middle-click (button 1) so an accidental scroll-wheel press
                                // can't trigger the X11 PRIMARY-selection paste on Linux (it would
                                // inject the last-highlighted text — or arbitrary HTML — into the
                                // rich text). Ctrl/Cmd+V and right-click→Paste are untouched.
                                const blockMiddle = (e: MouseEvent) => { if (e.button === 1) e.preventDefault(); };
                                el.addEventListener('mousedown', blockMiddle);
                                el.addEventListener('auxclick', blockMiddle);
                            }}
                            contentEditable
                            class="rt-editor"
                            style={{
                                width: `${Math.max(50, textareaWidth)}px`,
                                'min-height': `${textareaHeight}px`,
                                font: `${fontSizeVal * scale}px ${fontFamily}`,
                                // Match the committed colour (per-colour dark adjust, see
                                // docs/design/dark-mode.md) so editing text reads the same.
                                color: RenderPipeline.adjustColor(el.textColor || el.strokeColor || '#000000', darkenElementColors()),
                                'text-align': textAlign,
                                'line-height': `${lineHeightOf(fontSizeVal, el) * scale}px`,
                                // All Caps: shown in capitals, typed and stored as typed.
                                'text-transform': el.allCaps ? 'uppercase' : undefined,
                                'font-variant-caps': el.smallCaps ? 'small-caps' : undefined,
                                'font-kerning': el.fontKerning === 'none' ? 'none' : undefined,
                                // First-line indent of each paragraph (space after shows once committed).
                                'text-indent': paragraphFormatOf(el).firstLineIndent ? `${paragraphFormatOf(el).firstLineIndent! * scale}px` : undefined,
                                filter: 'none',
                            }}
                            onBlur={handleBlur}
                            onInput={() => { updateActiveFormats(); syncSpans(); }}
                            onMouseUp={() => updateActiveFormats()}
                        />
                    </div>
                );
            }}
        </Show>
    );
};

export default RichTextEditingOverlay;
