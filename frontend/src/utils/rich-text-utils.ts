import { lineHeightPx } from './text-line-height';
/**
 * Rich Text Utilities
 * Conversion between DOM ↔ RichTextSpan[], layout engine for canvas rendering.
 */

import { lineBoxPlacer, type LineBox, type WrapFlow } from './text-wrap';
import { changeCase } from './text-case';
import type { RichTextSpan, FontFamily, ListNumberStyle, ListNumberSuffix, TextAlign, UnderlineStyle } from '../types';
import { resolveFontFamily, reverseFontFamily } from './text-utils';
import type { IRenderer } from '../rendering/IRenderer';
import { CanvasRenderer } from '../rendering/CanvasRenderer';

// ============ List markers ============

/** Indent per list level and the room left for the marker — Yappy's default list look. */
export const LIST_INDENT_SIZE = 20;
export const LIST_MARKER_WIDTH = 20;

/** The marker overrides a list item may carry (all optional; see RichTextSpan). */
type MarkerProps = Pick<RichTextSpan, 'listMarker' | 'listNumberStyle' | 'listNumberSuffix' | 'listMarkerColor' | 'listMarkerScale' | 'listIndent' | 'listMarkerIndent'>;
const NUMBER_STYLES: ListNumberStyle[] = ['decimal', 'lower-alpha', 'upper-alpha', 'lower-roman', 'upper-roman'];
const NUMBER_SUFFIXES: ListNumberSuffix[] = ['period', 'paren', 'parens', 'none'];
const isTextAlign = (v: unknown): v is TextAlign => v === 'left' || v === 'center' || v === 'right';

const MARKER_KEYS = ['listMarker', 'listNumberStyle', 'listNumberSuffix', 'listMarkerColor', 'listMarkerScale', 'listIndent', 'listMarkerIndent'] as const;

/** The span's marker overrides, validated — anything malformed is dropped, never rendered. */
export function markerPropsOf(src: Record<string, unknown> | null | undefined): MarkerProps {
    const out: MarkerProps = {};
    if (!src) return out;
    const finite = (v: unknown, lo: number, hi: number) => typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : undefined;
    if (typeof src.listMarker === 'string' && src.listMarker) out.listMarker = [...src.listMarker].slice(0, 4).join('');
    if (NUMBER_STYLES.includes(src.listNumberStyle as ListNumberStyle)) out.listNumberStyle = src.listNumberStyle as ListNumberStyle;
    if (NUMBER_SUFFIXES.includes(src.listNumberSuffix as ListNumberSuffix)) out.listNumberSuffix = src.listNumberSuffix as ListNumberSuffix;
    if (typeof src.listMarkerColor === 'string' && src.listMarkerColor.length <= 64) out.listMarkerColor = src.listMarkerColor;
    const scale = finite(src.listMarkerScale, 0.25, 4); if (scale !== undefined) out.listMarkerScale = scale;
    const ind = finite(src.listIndent, 0, 4000); if (ind !== undefined) out.listIndent = ind;
    const mind = finite(src.listMarkerIndent, 0, 4000); if (mind !== undefined) out.listMarkerIndent = mind;
    return out;
}

const toAlpha = (n: number, upper: boolean) => {
    let s = '';
    for (let k = Math.max(1, Math.floor(n)); k > 0; k = Math.floor((k - 1) / 26)) s = String.fromCharCode(97 + ((k - 1) % 26)) + s;
    return upper ? s.toUpperCase() : s;
};
const toRoman = (n: number, upper: boolean) => {
    let k = Math.max(1, Math.min(3999, Math.floor(n))), s = '';
    for (const [v, r] of [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']] as const) {
        while (k >= v) { s += r; k -= v; }
    }
    return upper ? s.toUpperCase() : s;
};

/** The text drawn before a list item: its bullet glyph, or its formatted number. */
export function listMarkerText(span: RichTextSpan): string {
    if (span.listType === 'bullet') return span.listMarker || '\u2022';
    if (span.listType !== 'ordered') return '';
    const n = span.listIndex || 1;
    const st = span.listNumberStyle;
    const num = st === 'lower-alpha' ? toAlpha(n, false) : st === 'upper-alpha' ? toAlpha(n, true)
        : st === 'lower-roman' ? toRoman(n, false) : st === 'upper-roman' ? toRoman(n, true) : String(n);
    const sfx = span.listNumberSuffix;
    return sfx === 'paren' ? `${num})` : sfx === 'parens' ? `(${num})` : sfx === 'none' ? num : `${num}.`;
}

/** Where the marker starts, in px from the text area's left edge. */
export function listMarkerX(span: RichTextSpan): number {
    return span.listMarkerIndent ?? (span.listLevel || 0) * LIST_INDENT_SIZE;
}

/** The marker's own font size and colour (PowerPoint bullets are often smaller and accent-coloured). */
export function listMarkerStyle(span: RichTextSpan, defaults: { fontSize?: number; fontFamily?: string }, textColor: string) {
    const size = (span.fontSize || defaults.fontSize || 28) * (span.listMarkerScale ?? 1);
    // The marker belongs to the line, not to a raised first word: no script size on it.
    return { font: buildSpanFontString({ ...span, script: undefined, fontSize: size }, defaults), size, color: span.listMarkerColor || textColor };
}

// ============ Superscript / subscript / baseline shift ============

/** How big superscript and subscript are drawn, as a fraction of the run's size. */
export const SCRIPT_SCALE = 0.6;

/** A run's size as drawn: its own (or the element's) size, shrunk when it is super/subscript. */
export function spanDrawSize(span: RichTextSpan, defaults: { fontSize?: number }): number {
    const base = span.fontSize || defaults.fontSize || 28;
    return span.script === 'super' || span.script === 'sub' ? base * SCRIPT_SCALE : base;
}

/**
 * How far a run's text sits below the line's own middle, in px (canvas y: + is down). A
 * superscript is raised by a third of the full size, a subscript lowered by a fifth, and a
 * baseline shift adds its own amount (+ raises). The renderers add it to the line's y.
 */
export function spanBaselineOffset(span: RichTextSpan, defaults: { fontSize?: number }): number {
    const base = span.fontSize || defaults.fontSize || 28;
    let dy = span.script === 'super' ? -base / 3 : span.script === 'sub' ? base / 5 : 0;
    const shift = Number(span.baselineShift);
    if (Number.isFinite(shift)) dy -= shift;
    return dy;
}

// ============ Span ↔ HTML Conversion ============

/** One span's text as inline HTML — wrapped in a styled <span> only when it carries formatting. */
function spanInlineHtml(span: RichTextSpan): string {
    const styles: string[] = [];
    if (span.bold) styles.push('font-weight:bold');
    if (span.italic) styles.push('font-style:italic');
    const decorations: string[] = [];
    if (span.underline) decorations.push('underline');
    if (span.strikethrough) decorations.push('line-through');
    if (decorations.length) styles.push(`text-decoration:${decorations.join(' ')}`);
    if (span.color) styles.push(`color:${span.color}`);
    if (span.fontSize) styles.push(`font-size:${span.fontSize}px`);
    if (span.fontFamily) styles.push(`font-family:${resolveFontFamily(span.fontFamily)}`);
    const shift = Number(span.baselineShift);
    const hasShift = Number.isFinite(shift) && shift !== 0;
    // CSS vertical-align in px raises the run by that much: what the editor shows matches the canvas.
    if (hasShift) styles.push(`vertical-align:${Math.round(shift * 100) / 100}px`);

    const escaped = span.text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br>');

    const psb = (span.paragraphSpaceBefore && Number.isFinite(span.paragraphSpaceBefore) ? ` data-psb="${Math.round(span.paragraphSpaceBefore * 100) / 100}"` : '')
        + (isTextAlign(span.paragraphAlign) ? ` data-pa="${span.paragraphAlign}"` : '');
    const bs = hasShift ? ` data-bs="${Math.round(shift * 100) / 100}"` : '';
    // Underline style and highlight: CSS shows them in the editor, data-* carries them back.
    const us = span.underline && isUnderlineStyle(span.underlineStyle) && span.underlineStyle !== 'single' ? span.underlineStyle : '';
    if (us) styles.push(`text-decoration-style:${us}`);
    const hl = span.highlight && isCssColorish(span.highlight) ? span.highlight : '';
    if (hl) styles.push(`background-color:${hl}`, `--hl:${hl}`);
    const extra = bs + (us ? ` data-us="${us}"` : '') + (hl ? ` data-hl="${hl}"` : '');
    const inner = span.script === 'super' ? `<sup>${escaped}</sup>` : span.script === 'sub' ? `<sub>${escaped}</sub>` : escaped;
    if (psb || extra) return `<span${psb}${extra}${styles.length ? ` style="${styles.join(';')}"` : ''}>${inner}</span>`;
    return styles.length > 0 ? `<span style="${styles.join(';')}">${inner}</span>` : inner;
}

/**
 * Render a run of list spans as nested <ul>/<ol>. A deeper level opens a list
 * *inside* the parent list, as a sibling of the preceding <li> — the same shape
 * browsers produce for execCommand('indent'), so editing round-trips cleanly.
 */
function listToHtml(items: RichTextSpan[]): string {
    let html = '';
    const open: string[] = []; // one entry per currently open list level
    for (const item of items) {
        const level = Math.max(0, item.listLevel || 0);
        const tag = item.listType === 'ordered' ? 'ol' : 'ul';
        while (open.length > level + 1) html += `</${open.pop()}>`;
        // Same level but the other list kind — close it and start the new one.
        if (open.length === level + 1 && open[level] !== tag) html += `</${open.pop()}>`;
        while (open.length < level + 1) {
            // A numbered list that doesn't start at 1 (an imported "3." run) keeps its start.
            const start = tag === 'ol' && open.length === level && (item.listIndex || 1) > 1 ? ` start="${Math.floor(item.listIndex!)}"` : '';
            html += `<${tag}${start}>`; open.push(tag);
        }
        const marker = markerPropsOf(item as unknown as Record<string, unknown>);
        const data = Object.keys(marker).length
            ? ` data-list="${JSON.stringify(marker).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}"` : '';
        html += `<li${data}>${spanInlineHtml(item)}</li>`;
    }
    while (open.length) html += `</${open.pop()}>`;
    return html;
}

/**
 * Convert RichTextSpan[] to HTML string for contenteditable rendering.
 */
export function spansToHtml(spans: RichTextSpan[]): string {
    if (spans.length === 0) return '';

    let html = '';
    let i = 0;
    // A <ul>/<ol> is a block: it already ends the line, so the newline spans that
    // butt against one must not also become a <br> (that would grow an extra blank
    // line on every edit round-trip).
    let dropLeadingNewline = false;

    while (i < spans.length) {
        const span = spans[i];

        // Check if this is a list item
        if (span.listType && span.listType !== 'none') {
            // Collect the run of consecutive list items (of any level/kind). The
            // plain newline spans that separate them on canvas carry no list info
            // and are dropped — <li> boundaries encode those breaks in HTML.
            const listItems: RichTextSpan[] = [];

            while (i < spans.length) {
                const currentSpan = spans[i];

                // Skip newline spans between list items
                if (currentSpan.text === '\n' && !currentSpan.listType) {
                    i++;
                    continue;
                }

                // Stop if we hit a non-list span
                if (!currentSpan.listType || currentSpan.listType === 'none') {
                    break;
                }

                listItems.push(currentSpan);
                i++;
            }

            html += listToHtml(listItems);
            dropLeadingNewline = true;
        } else {
            // Regular span (not a list item)
            let text = span.text;
            if (dropLeadingNewline && text.startsWith('\n')) text = text.slice(1);
            const next = spans[i + 1];
            if (text.endsWith('\n') && next?.listType && next.listType !== 'none') text = text.slice(0, -1);
            if (text) html += spanInlineHtml({ ...span, text });
            dropLeadingNewline = false;
            i++;
        }
    }

    return html;
}

/**
 * Parse a contenteditable div's DOM back into RichTextSpan[].
 */
export function htmlToSpans(container: HTMLElement): RichTextSpan[] {
    const spans: RichTextSpan[] = [];

    /** End the current line, unless nothing has been emitted yet or we're already at a line start. */
    const pushBreak = () => {
        if (spans.length === 0) return;
        if (spans[spans.length - 1].text.endsWith('\n')) return;
        spans.push({ text: '\n' });
    };

    /** Is there anything after this node worth breaking the line for? (Pasted markup
     *  is often pretty-printed, so a trailing whitespace text node means nothing.) */
    const hasContentAfter = (node: Node): boolean => {
        for (let s = node.nextSibling; s; s = s.nextSibling) {
            if (s.nodeType === Node.ELEMENT_NODE) return true;
            if (s.nodeType === Node.TEXT_NODE && (s.textContent || '').trim()) return true;
        }
        return false;
    };

    function walk(node: Node, inherited: Partial<RichTextSpan>, listContext: { type?: 'bullet' | 'ordered'; level: number; index: number; marker?: MarkerProps } = { level: -1, index: 0 }) {
        if (node.nodeType === Node.TEXT_NODE) {
            const text = node.textContent || '';
            if (text.length > 0) {
                const span: RichTextSpan = { text };
                if (inherited.bold) span.bold = true;
                if (inherited.italic) span.italic = true;
                if (inherited.underline) span.underline = true;
                if (inherited.strikethrough) span.strikethrough = true;
                if (inherited.color) span.color = inherited.color;
                if (inherited.fontSize) span.fontSize = inherited.fontSize;
                if (inherited.fontFamily) span.fontFamily = inherited.fontFamily;
                if (inherited.paragraphSpaceBefore) span.paragraphSpaceBefore = inherited.paragraphSpaceBefore;
                if (inherited.paragraphAlign) span.paragraphAlign = inherited.paragraphAlign;
                if (inherited.script) span.script = inherited.script;
                if (inherited.baselineShift) span.baselineShift = inherited.baselineShift;
                if (inherited.underline && inherited.underlineStyle) span.underlineStyle = inherited.underlineStyle;
                if (inherited.highlight) span.highlight = inherited.highlight;

                // Apply list context if we're inside a list item
                if (listContext.type) {
                    span.listType = listContext.type;
                    span.listLevel = listContext.level;
                    if (listContext.type === 'ordered') {
                        span.listIndex = listContext.index;
                    }
                    if (listContext.marker) Object.assign(span, listContext.marker);
                }

                spans.push(span);
            }
            return;
        }

        if (node.nodeType !== Node.ELEMENT_NODE) return;
        const el = node as HTMLElement;

        // Handle <br> as newline
        if (el.tagName === 'BR') {
            spans.push({ text: '\n' });
            return;
        }

        // Build inherited style from this element
        const style = { ...inherited };
        const tag = el.tagName.toLowerCase();

        // Handle list elements
        if (tag === 'ul' || tag === 'ol') {
            const listType: 'bullet' | 'ordered' = tag === 'ul' ? 'bullet' : 'ordered';
            const newLevel = listContext.level + 1;

            // Walk the children in document order. Besides <li>, that includes any
            // nested <ul>/<ol> the browser parks *between* items when indenting
            // (execCommand('indent') emits the nested list as a sibling of the
            // <li>, not inside it) — skipping those dropped the nested items.
            const start = tag === 'ol' ? parseInt(el.getAttribute('start') || '1', 10) : 1;
            let index = Number.isFinite(start) && start > 0 ? Math.min(start, 100000) - 1 : 0;
            for (const child of Array.from(el.children)) {
                const childTag = child.tagName.toLowerCase();
                if (childTag === 'li') {
                    index++;
                    pushBreak(); // every item starts on its own line
                    walk(child, style, { type: listType, level: newLevel, index });
                } else if (childTag === 'ul' || childTag === 'ol') {
                    walk(child, style, { type: listType, level: newLevel, index });
                }
            }
            // A list is a block: whatever follows it starts on a new line.
            if (hasContentAfter(el)) pushBreak();
            return;
        }

        // Handle list item - just process children with current context
        if (tag === 'li') {
            // Marker overrides ride on the <li> (see listToHtml); the browser copies the
            // attribute when Enter splits an item, so new items keep the list's look.
            let marker: MarkerProps | undefined;
            const raw = el.getAttribute('data-list');
            if (raw) { try { marker = markerPropsOf(JSON.parse(raw)); } catch { /* ignore a mangled attribute */ } }
            listContext = { ...listContext, marker };
            const children = Array.from(el.childNodes);
            for (let ci = 0; ci < children.length; ci++) {
                const child = children[ci];
                // Skip trailing <br> in list items — browsers insert a
                // placeholder <br> that would create a spurious blank line
                if (child instanceof HTMLElement && child.tagName === 'BR' && ci === children.length - 1) {
                    continue;
                }
                walk(child, style, listContext);
            }
            return;
        }

        const psb = Number(el.getAttribute('data-psb'));
        if (Number.isFinite(psb) && psb > 0) style.paragraphSpaceBefore = Math.min(psb, 1000);
        const pa = el.getAttribute('data-pa');
        if (isTextAlign(pa)) style.paragraphAlign = pa;

        // Underline style (data-us, or a text-decoration-style the browser wrote).
        const us = el.getAttribute('data-us') || el.style.textDecorationStyle;
        if (us === 'none') { delete style.underline; delete style.underlineStyle; }
        else if (isUnderlineStyle(us)) { style.underline = true; if (us === 'single' || us === 'solid') delete style.underlineStyle; else style.underlineStyle = us; }
        // Highlight: data-hl="none" clears an outer one; execCommand('hiliteColor') writes background-color.
        const hl = el.getAttribute('data-hl');
        if (hl === 'none') delete style.highlight;
        else if (hl && isCssColorish(hl)) style.highlight = hl;
        else if (el.style.backgroundColor && !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(el.style.backgroundColor)) style.highlight = el.style.backgroundColor;

        // data-bs="0" is meaningful: it cancels an outer shift for the words inside.
        const bs = Number(el.getAttribute('data-bs'));
        if (el.hasAttribute('data-bs') && Number.isFinite(bs)) style.baselineShift = Math.max(-1000, Math.min(1000, bs));

        // Semantic tags
        if (tag === 'sup') style.script = 'super';
        if (tag === 'sub') style.script = 'sub';
        // execCommand('superscript') can also write vertical-align on a span.
        if (el.style.verticalAlign === 'super') style.script = 'super';
        if (el.style.verticalAlign === 'sub') style.script = 'sub';
        if (tag === 'b' || tag === 'strong') style.bold = true;
        if (tag === 'i' || tag === 'em') style.italic = true;
        if (tag === 'u') style.underline = true;
        if (tag === 's' || tag === 'strike' || tag === 'del') style.strikethrough = true;

        // Inline styles
        if (el.style.fontWeight === 'bold' || el.style.fontWeight === '700') style.bold = true;
        if (el.style.fontStyle === 'italic') style.italic = true;
        if (el.style.textDecoration?.includes('underline')) style.underline = true;
        if (el.style.textDecoration?.includes('line-through')) style.strikethrough = true;
        if (el.style.textDecorationLine?.includes('underline')) style.underline = true;
        if (el.style.textDecorationLine?.includes('line-through')) style.strikethrough = true;
        if (el.style.color) style.color = el.style.color;
        if (el.style.fontSize) {
            const px = parseFloat(el.style.fontSize);
            if (!isNaN(px)) style.fontSize = px;
        }
        if (el.style.fontFamily) {
            const key = reverseFontFamily(el.style.fontFamily);
            if (key) style.fontFamily = key as FontFamily;
        }
        // Handle <font> attributes from execCommand('fontName'/'foreColor')
        if (tag === 'font') {
            if ((el as HTMLFontElement).face) {
                const key = reverseFontFamily((el as HTMLFontElement).face);
                if (key) style.fontFamily = key as FontFamily;
            }
            if ((el as HTMLFontElement).color) {
                style.color = (el as HTMLFontElement).color;
            }
        }

        // Block elements (div/p): add newline before if preceded by non-block sibling
        // Handles DOM structures like: text<div>next line</div> where the browser
        // wraps subsequent lines in divs but leaves the first line as a text node
        const isBlock = tag === 'div' || tag === 'p';
        if (isBlock && el.previousSibling) {
            const prevTag = (el.previousSibling as HTMLElement).tagName?.toLowerCase?.();
            // Skip if previous sibling is already a block (handled by post-block \n)
            // or a <br> (which already emits its own \n)
            if (prevTag !== 'div' && prevTag !== 'p' && prevTag !== 'br') {
                spans.push({ text: '\n' });
            }
        }

        // Recurse children
        for (const child of Array.from(el.childNodes)) {
            walk(child, style, listContext);
        }

        // Block elements (div/p) insert newline after unless it's the last child
        if (isBlock && el.nextSibling) {
            spans.push({ text: '\n' });
        }
    }

    for (const child of Array.from(container.childNodes)) {
        walk(child, {});
    }

    return mergeAdjacentSpans(spans);
}

/**
 * Merge adjacent spans with identical formatting.
 */
export function mergeAdjacentSpans(spans: RichTextSpan[]): RichTextSpan[] {
    if (spans.length === 0) return [];
    const result: RichTextSpan[] = [{ ...spans[0] }];
    for (let i = 1; i < spans.length; i++) {
        const prev = result[result.length - 1];
        const cur = spans[i];
        if (sameFormatting(prev, cur)) {
            prev.text += cur.text;
        } else {
            result.push({ ...cur });
        }
    }
    return result;
}

function sameFormatting(a: RichTextSpan, b: RichTextSpan): boolean {
    return (!!a.bold === !!b.bold) &&
        (!!a.italic === !!b.italic) &&
        (!!a.underline === !!b.underline) &&
        (!!a.strikethrough === !!b.strikethrough) &&
        ((a.color || '') === (b.color || '')) &&
        ((a.fontSize || 0) === (b.fontSize || 0)) &&
        ((a.fontFamily || '') === (b.fontFamily || '')) &&
        ((a.listType || 'none') === (b.listType || 'none')) &&
        ((a.listLevel || 0) === (b.listLevel || 0)) &&
        ((a.listIndex || 0) === (b.listIndex || 0)) &&
        MARKER_KEYS.every(k => a[k] === b[k]) &&
        (a.paragraphSpaceBefore || 0) === (b.paragraphSpaceBefore || 0) &&
        (a.paragraphAlign || '') === (b.paragraphAlign || '') &&
        (a.script || '') === (b.script || '') &&
        (a.baselineShift || 0) === (b.baselineShift || 0) &&
        (a.underline ? a.underlineStyle || 'single' : '') === (b.underline ? b.underlineStyle || 'single' : '') &&
        (a.highlight || '') === (b.highlight || '');
}

const UNDERLINE_STYLES = ['single', 'double', 'dotted', 'dashed', 'wavy', 'solid'] as const;
/** 'solid' is CSS's name for a single line; it reads back as single. */
function isUnderlineStyle(v: unknown): v is UnderlineStyle | 'solid' {
    return typeof v === 'string' && (UNDERLINE_STYLES as readonly string[]).includes(v);
}
/** A colour value safe to put in a style attribute (no quotes, semicolons or angle brackets). */
function isCssColorish(v: string): boolean {
    return /^[#a-zA-Z0-9(),.%\s-]{1,64}$/.test(v);
}

/**
 * A run's underline as an SVG path, so the canvas (strokePath) and the SVG export draw the same
 * line. `y` is where a single underline sits; `lw` its stroke width. `width` is the stroke
 * width to use (a double line is two thinner ones).
 */
export function underlineGeometry(style: UnderlineStyle | undefined, x0: number, x1: number, y: number, lw: number): { d: string; dash?: number[]; width: number } {
    const r = (n: number) => Math.round(n * 100) / 100;
    switch (style) {
        case 'double': {
            const w = Math.max(0.75, lw * 0.7);
            return { d: `M${r(x0)} ${r(y - w)}H${r(x1)}M${r(x0)} ${r(y + w * 1.4)}H${r(x1)}`, width: w };
        }
        case 'dotted': return { d: `M${r(x0)} ${r(y)}H${r(x1)}`, dash: [lw, lw * 1.5], width: lw };
        case 'dashed': return { d: `M${r(x0)} ${r(y)}H${r(x1)}`, dash: [lw * 4, lw * 2.5], width: lw };
        case 'wavy': {
            const a = Math.max(1, lw * 1.1), half = Math.max(2, lw * 2.5);
            let d = `M${r(x0)} ${r(y)}`, x = x0, up = true;
            while (x < x1 - 0.01) {
                const nx = Math.min(x1, x + half);
                d += `Q${r((x + nx) / 2)} ${r(up ? y - a * 2 : y + a * 2)} ${r(nx)} ${r(y)}`;
                x = nx; up = !up;
            }
            return { d, width: Math.max(0.75, lw * 0.8) };
        }
        default: return { d: `M${r(x0)} ${r(y)}H${r(x1)}`, width: lw };
    }
}

/**
 * A highlight on a dark canvas: the colour mixed 35% into the dark background, so it reads as a
 * marker on dark paper and the (light) dark-mode text stays readable on it. The same mix as the
 * editor's CSS (color-mix in rich-text-editing-overlay.css). Unparseable colours pass through.
 */
export function darkModeHighlight(color: string): string {
    let m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
    let rgb: number[] | null = null;
    if (m) {
        const h = m[1].length === 3 ? m[1].split('').map(c => c + c).join('') : m[1];
        rgb = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
    } else if ((m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(color.trim()))) {
        rgb = [Number(m[1]), Number(m[2]), Number(m[3])];
    }
    if (!rgb || rgb.some(v => !Number.isFinite(v))) return color;
    const mix = rgb.map(v => Math.round(v * 0.35 + 0x1e * 0.65));
    return `rgb(${mix[0]},${mix[1]},${mix[2]})`;
}

/** Where a run's highlight goes: around its glyphs, following its own size and raise. */
export function highlightBox(segY: number, fontSize: number): { y: number; h: number } {
    return { y: segY - fontSize * 0.62, h: fontSize * 1.24 };
}

/**
 * Draw a line's highlights (before its text, so a highlight never covers a neighbour's glyphs)
 * and, after the text, its underlines. Shared by text boxes and shape labels.
 */
export function drawRunHighlights(renderer: IRenderer, segs: RichTextSegment[], xOffset: number, baselineY: number, defaults: { fontSize?: number }, adjust: (c: string) => string): void {
    for (const seg of segs) {
        if (!seg.span.highlight || !seg.text) continue;
        const fs = spanDrawSize(seg.span, defaults);
        const b = highlightBox(baselineY + (seg.dy ?? 0), fs);
        renderer.fillStyle = adjust(seg.span.highlight);
        renderer.fillRect(xOffset + seg.x, b.y, seg.width, b.h);
    }
}
export function drawRunUnderline(renderer: IRenderer, span: RichTextSpan, x0: number, x1: number, segY: number, fontSize: number): void {
    const lw = Math.max(1, fontSize / 14);
    const g = underlineGeometry(span.underlineStyle, x0, x1, segY + fontSize * 0.35, lw);
    renderer.strokeStyle = renderer.fillStyle as string;
    renderer.lineWidth = g.width;
    renderer.setLineDash(g.dash ?? []);
    renderer.strokePath(g.d);
    renderer.setLineDash([]);
}

/**
 * Convert RichTextSpan[] to plain text.
 */
export function spansToPlainText(spans: RichTextSpan[]): string {
    return spans.map(s => s.text).join('');
}

/**
 * Convert plain text to a single RichTextSpan.
 */
export function plainTextToSpans(text: string): RichTextSpan[] {
    if (!text) return [];
    return [{ text }];
}

// ============ Layout Engine ============

/**
 * Where a list item's text starts. Yappy's default: one indent per level plus the marker's
 * room. An explicit indent (PowerPoint's marL) wins — but never over the marker itself:
 * like PowerPoint, text that would start inside the marker moves to just past it.
 */
/**
 * Where a list item's text starts. An explicit `listIndent` past the marker wins (an imported
 * hanging indent); otherwise the text clears the marker by 0.3 em, and Yappy's default never
 * starts closer than LIST_MARKER_WIDTH. A fixed 20 px used to put "IV." or "a)" at 28 px over
 * the text. `measure` is the canvas's measureText where there is one (layout); PPTX export
 * passes its own, so the file puts the text where the canvas drew it.
 */
export function listTextXWith(measure: (text: string, font: string) => number, span: RichTextSpan, defaults: { fontSize?: number; fontFamily?: string }): number {
    const markerX = listMarkerX(span);
    if (span.listIndent !== undefined && span.listIndent > markerX) return span.listIndent;
    const m = listMarkerStyle(span, defaults, '');
    const clear = markerX + measure(listMarkerText(span), m.font) + m.size * 0.3;
    return span.listIndent === undefined ? Math.max(markerX + LIST_MARKER_WIDTH, clear) : clear;
}

/**
 * Text start for every list item of a rich text, so the items of one level line up: an item
 * on Yappy's default indent takes the position its level's WIDEST marker needs ("10." and "1."
 * alike), as PowerPoint gives a whole level one hanging indent. Explicit indents stay as set.
 */
export function listTextXResolver(measure: (text: string, font: string) => number, spans: RichTextSpan[], defaults: { fontSize?: number; fontFamily?: string }): (span: RichTextSpan) => number {
    const key = (s: RichTextSpan) => `${s.listLevel || 0}|${s.listMarkerIndent ?? ''}`;
    const widest = new Map<string, number>();
    for (const s of spans) {
        if (!s.listType || s.listType === 'none' || s.listIndent !== undefined) continue;
        const x = listTextXWith(measure, s, defaults);
        if (x > (widest.get(key(s)) ?? -Infinity)) widest.set(key(s), x);
    }
    return (s) => (s.listIndent === undefined ? widest.get(key(s)) : undefined) ?? listTextXWith(measure, s, defaults);
}

/** A positioned segment ready for canvas rendering. */
export interface RichTextSegment {
    text: string;
    x: number;
    width: number;
    span: RichTextSpan;
    lineIndex: number;
    /** px to add to the line's y for this run (superscript, subscript, baseline shift). */
    dy?: number;
    /** True on the first segment of a list item — the one the bullet/number is drawn beside.
     *  Word-wrapped continuation lines of the same item never carry it. */
    listMarker?: boolean;
}

export interface RichTextLayout {
    segments: RichTextSegment[];
    totalHeight: number;
    lineCount: number;
    lineHeights: number[];
    /** Extra space above each line (paragraph spacing); renderers add it before placing the line. */
    lineGaps: number[];
    /** Each line's own alignment (its paragraphAlign); undefined = the element's. */
    lineAligns: (TextAlign | undefined)[];
    /**
     * Only when text wraps around objects: each line's band top and span, in text-area
     * coordinates. Segment x is then from the span's left edge, and lineGaps are all 0 (the
     * tops already include paragraph spacing).
     */
    lineBoxes?: LineBox[];
}

/**
 * Where a laid-out line starts. `lineAlign` (the paragraph's own alignment) wins over the
 * element's; `left`/`right` are the text area's edges and `mid` its centre line (passed on its
 * own because a connector label's area is unbounded: left/right are ±Infinity there).
 */
export function alignedLineX(lineAlign: TextAlign | undefined, elementAlign: string | undefined, lineWidth: number, left: number, mid: number, right: number): number {
    const a = lineAlign ?? elementAlign;
    if (a === 'center') return mid - lineWidth / 2;
    if (a === 'right') return right - lineWidth;
    return left;
}

interface Token {
    text: string;
    span: RichTextSpan;
    isNewline: boolean;
    isWhitespace: boolean;
}

/**
 * Build a CSS font string from a span + element defaults.
 */
export function buildSpanFontString(
    span: RichTextSpan,
    defaults: { fontSize?: number; fontFamily?: string; smallCaps?: boolean }
): string {
    const fontSize = spanDrawSize(span, defaults);
    const fontFamily = resolveFontFamily((span.fontFamily || defaults.fontFamily) as FontFamily);
    const weight = span.bold ? 'bold ' : '';
    const style = span.italic ? 'italic ' : '';
    const caps = defaults.smallCaps ? 'small-caps ' : '';
    return `${style}${caps}${weight}${fontSize}px ${fontFamily}`;
}

/** Paragraph settings a rich-text element passes to the layout: first-line indent, space after. */
export interface ParagraphFormat { firstLineIndent?: number; spaceAfter?: number }

const clampPx = (v: unknown, max: number) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0; };

/** A rich-text element's paragraph settings (none for other types: shape labels keep their own layout). */
export function paragraphFormatOf(el: { type?: string; paragraphIndent?: number; paragraphSpaceAfter?: number }): ParagraphFormat {
    if (el.type !== 'richtext') return {};
    const firstLineIndent = clampPx(el.paragraphIndent, 1000), spaceAfter = clampPx(el.paragraphSpaceAfter, 1000);
    return { ...(firstLineIndent ? { firstLineIndent } : {}), ...(spaceAfter ? { spaceAfter } : {}) };
}

/** Line box for a run. `factor` is the element's line-spacing multiple (see text-line-height). */
function getLineHeight(fontSize: number, factor?: number): number {
    return lineHeightPx(fontSize, { lineHeight: factor });
}

/**
 * Layout rich text spans within a max width, handling word wrapping across
 * span boundaries. Returns positioned segments for canvas rendering.
 */
/** Element-wide settings a rich layout reads. */
export type RichTextDefaults = { fontSize?: number; fontFamily?: string; lineHeight?: number; allCaps?: boolean; smallCaps?: boolean; fontKerning?: string } & ParagraphFormat;

export function layoutRichText(
    ctx: IRenderer,
    spans: RichTextSpan[],
    maxWidth: number,
    elementDefaults: RichTextDefaults,
    /** Text wrap around objects (utils/text-wrap.ts). Absent: one span per line, as always. */
    flow?: WrapFlow | null,
): RichTextLayout {
    // Kerning off: measure the runs without it, as they are drawn, then leave the context as it was.
    if (elementDefaults.fontKerning !== 'none' || ctx.fontKerning === 'none') return layoutRichTextRuns(ctx, spans, maxWidth, elementDefaults, flow);
    const prev = ctx.fontKerning;
    ctx.fontKerning = 'none';
    try { return layoutRichTextRuns(ctx, spans, maxWidth, elementDefaults, flow); } finally { ctx.fontKerning = prev; }
}

function layoutRichTextRuns(
    ctx: IRenderer,
    spans: RichTextSpan[],
    maxWidth: number,
    elementDefaults: RichTextDefaults,
    flow?: WrapFlow | null,
): RichTextLayout {
    const firstIndent = clampPx(elementDefaults.firstLineIndent, 1000);
    const spaceAfter = clampPx(elementDefaults.spaceAfter, 1000);
    const segments: RichTextSegment[] = [];
    const lineHeights: number[] = [];
    const lineGaps: number[] = [];
    const lineAligns: (TextAlign | undefined)[] = [];
    let paraAlign: TextAlign | undefined; // the current paragraph's own alignment


    let currentX = 0;
    let currentLineIndex = 0;
    let currentLineHeight = 0;
    let currentListIndent = 0; // Track current list indentation
    let lineFromNewline = true; // Track if current line started from an explicit newline
    let lineHasContent = false; // No segment placed on this line yet
    let atItemStart = true; // Next placed segment begins a new list item (gets the marker)
    // Text wrap: each line gets a box from the placer; `lineMax` is the current line's width.
    const placer = flow ? lineBoxPlacer(flow, maxWidth) : null;
    const lineBoxes: LineBox[] = [];
    let lineMax = maxWidth;
    let gapDoneFor = -1;
    const placeLine = (height: number, need: number) => {
        if (!placer || lineBoxes[currentLineIndex]) return;
        const box = placer.place(height, need);
        lineBoxes[currentLineIndex] = box;
        lineMax = box.width;
    };

    // Tokenize spans into words and whitespace
    const tokens: Token[] = [];
    const listTextX = listTextXResolver((text, font) => { ctx.font = font; return ctx.measureText(text).width; }, spans, elementDefaults);
    for (const span of spans) {
        // All Caps: laid out and drawn in capitals (the spans keep the typed case).
        const parts = (elementDefaults.allCaps ? changeCase(span.text, 'upper') : span.text).split(/(\n)/);
        for (const part of parts) {
            if (part === '\n') {
                tokens.push({ text: '\n', span, isNewline: true, isWhitespace: false });
                continue;
            }
            const words = part.split(/(\s+)/);
            for (const word of words) {
                if (!word) continue;
                tokens.push({
                    text: word,
                    span,
                    isNewline: false,
                    isWhitespace: /^\s+$/.test(word)
                });
            }
        }
    }

    const finishLine = (fromNewline: boolean) => {
        const h = currentLineHeight || getLineHeight(elementDefaults.fontSize || 28, elementDefaults.lineHeight);
        if (placer) { placeLine(h, 0); placer.finish(h); }   // an empty line still takes a box
        lineHeights.push(h);
        currentLineIndex++;
        currentX = currentListIndent; // Reset to indent position, not 0
        currentLineHeight = 0;
        lineFromNewline = fromNewline;
        lineHasContent = false;
    };

    for (const token of tokens) {
        if (token.isNewline) {
            finishLine(true);
            atItemStart = true; // an explicit break ends the list item
            continue;
        }

        const fontSize = token.span.fontSize || elementDefaults.fontSize || 28;
        const lh = getLineHeight(fontSize, elementDefaults.lineHeight);
        currentLineHeight = Math.max(currentLineHeight, lh);

        // Calculate indentation for list items
        const isListItem = !!token.span.listType && token.span.listType !== 'none';

        // The indent belongs to whatever starts the line, so recompute it there:
        // a deeper (or shallower) list level — or leaving the list altogether —
        // has to take effect immediately, not stay on the previous item's indent.
        ctx.font = buildSpanFontString(token.span, elementDefaults);
        const measured = ctx.measureText(token.text);

        if (!lineHasContent) {
            // Space before a paragraph — never above the first line, as in PowerPoint.
            // Space after a paragraph is space before the next one; never above the first line.
            if (lineFromNewline && currentLineIndex > 0 && (token.span.paragraphSpaceBefore || spaceAfter)) {
                const gap = (token.span.paragraphSpaceBefore || 0) + spaceAfter;
                // Wrapping: the gap moves the next row down instead (once per line).
                if (placer) { if (gapDoneFor !== currentLineIndex && !lineBoxes[currentLineIndex]) { placer.gap(gap); gapDoneFor = currentLineIndex; } }
                else lineGaps[currentLineIndex] = gap;
            }
            // A paragraph's alignment rides on its first span; its wrapped lines keep it.
            if (lineFromNewline) paraAlign = isTextAlign(token.span.paragraphAlign) ? token.span.paragraphAlign : undefined;
            lineAligns[currentLineIndex] = paraAlign;
            currentListIndent = isListItem ? listTextX(token.span) : 0;
            // First-line indent: only the line a paragraph starts on; its wrapped lines don't.
            currentX = currentListIndent + (!isListItem && lineFromNewline ? firstIndent : 0);
            if (!token.isWhitespace || lineFromNewline) placeLine(lh, currentX + (token.isWhitespace ? 0 : measured.width));
        }

        // Word wrap
        if (!token.isWhitespace && currentX + measured.width > lineMax && lineHasContent) {
            finishLine(false);
            currentLineHeight = Math.max(currentLineHeight, lh);
            lineAligns[currentLineIndex] = paraAlign;
            placeLine(lh, currentX + measured.width);
        }

        // Skip leading whitespace only after word-wrap, not after explicit newlines
        if (token.isWhitespace && !lineHasContent && !lineFromNewline) continue;

        const segment: RichTextSegment = {
            text: token.text,
            x: currentX,
            width: measured.width,
            span: token.span,
            lineIndex: currentLineIndex
        };
        if (isListItem && atItemStart) segment.listMarker = true;
        const dy = spanBaselineOffset(token.span, elementDefaults);
        if (dy) segment.dy = dy;
        segments.push(segment);
        atItemStart = false;
        lineHasContent = true;

        currentX += measured.width;
    }

    // Finish last line
    if (currentX > 0 || segments.length === 0) {
        const h = currentLineHeight || getLineHeight(elementDefaults.fontSize || 28, elementDefaults.lineHeight);
        if (placer) placeLine(h, 0);
        lineHeights.push(h);
    }

    for (let i = 0; i < lineHeights.length; i++) lineGaps[i] ??= 0;
    lineGaps.length = lineHeights.length;
    lineAligns.length = lineHeights.length;
    if (placer) {
        lineBoxes.length = lineHeights.length;
        const bottom = lineBoxes.reduce((m, b, i) => Math.max(m, (b?.top ?? 0) + lineHeights[i]), 0);
        return { segments, totalHeight: bottom, lineCount: lineHeights.length, lineHeights, lineGaps, lineAligns, lineBoxes };
    }
    return {
        segments,
        totalHeight: lineHeights.reduce((a, b) => a + b, 0) + lineGaps.reduce((a, b) => a + b, 0),
        lineCount: lineHeights.length,
        lineHeights,
        lineGaps,
        lineAligns,
    };
}

/**
 * Measure the total height of rich text within a given width.
 */
export function measureRichTextHeight(
    spans: RichTextSpan[],
    width: number,
    defaults: RichTextDefaults
): number {
    if (!spans || spans.length === 0) return getLineHeight(defaults.fontSize || 28, defaults.lineHeight);
    // Use an offscreen canvas for measurement
    const canvas = document.createElement('canvas');
    const ctx = new CanvasRenderer(canvas.getContext('2d')!);
    const layout = layoutRichText(ctx, spans, width - 8, defaults);
    return layout.totalHeight;
}

/**
 * How a rich-text box is sized when it has paragraph settings (first-line indent, space after),
 * or null when it has none, so callers keep their usual sizing for everything else.
 * - auto-width: the extra width of an indented first line and the gaps between paragraphs;
 * - fixed width: the height the real rich layout needs (4px padding each side, as drawn).
 */
export function richParagraphSizing(
    el: { type?: string; paragraphIndent?: number; paragraphSpaceAfter?: number; fontSize?: number; fontFamily?: string; lineHeight?: number; allCaps?: boolean; smallCaps?: boolean; fontKerning?: string; richText?: RichTextSpan[] },
    text: string,
): { extraWidth: number; extraHeight: number; heightForWidth: (width: number) => number } | null {
    const f = paragraphFormatOf(el);
    if (!f.firstLineIndent && !f.spaceAfter) return null;
    const paragraphs = Math.max(1, text.split('\n').length);
    const spans = el.richText && el.richText.length ? el.richText : plainTextToSpans(text);
    return {
        extraWidth: f.firstLineIndent || 0,
        extraHeight: (f.spaceAfter || 0) * (paragraphs - 1),
        heightForWidth: (width: number) => measureRichTextHeight(spans, width,
            { fontSize: el.fontSize || 20, fontFamily: el.fontFamily || 'sans-serif', lineHeight: el.lineHeight, allCaps: el.allCaps, smallCaps: el.smallCaps, fontKerning: el.fontKerning, ...f }) + 8,
    };
}
