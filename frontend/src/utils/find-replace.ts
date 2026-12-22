/**
 * Find & Replace — the text side, pure (no store, no DOM) so it can be tested on its own.
 *
 * A search runs over plain strings and over rich-text spans. Spans are searched as the text
 * they make together (a match may cross a bold/plain boundary), and a replacement takes the
 * formatting of the span the match starts in, so "Acme **Corp**" → "Acme Inc" keeps "Acme "
 * plain and gives "Inc" the plain run's look.
 */
import type { RichTextSpan } from '../types';

export interface FindOptions {
    /** Upper and lower case must match exactly. Default: off (as in every editor's Find). */
    matchCase?: boolean;
    /** Only whole words: the match may not have a letter, digit or underscore on either side. */
    wholeWord?: boolean;
}

export interface TextMatch { start: number; end: number }

const isWordChar = (ch: string | undefined): boolean => !!ch && /[\p{L}\p{N}_]/u.test(ch);

/**
 * Every match of `query` in `text`, left to right, not overlapping. Empty query: none.
 * Case-insensitive search compares per character (`toLocaleLowerCase` can change a string's
 * length — "İ" — which would shift every position after it), so positions always index `text`.
 */
export function findMatches(text: string, query: string, opts: FindOptions = {}): TextMatch[] {
    if (!query || !text || query.length > text.length) return [];
    const fold = (s: string) => opts.matchCase ? s : [...s].map(c => { const l = c.toLowerCase(); return l.length === c.length ? l : c; }).join('');
    const hay = fold(text), needle = fold(query);
    const out: TextMatch[] = [];
    let from = 0;
    while (from <= hay.length - needle.length) {
        const i = hay.indexOf(needle, from);
        if (i < 0) break;
        const end = i + needle.length;
        if (!opts.wholeWord || (!isWordChar(text[i - 1]) && !isWordChar(text[end]))) {
            out.push({ start: i, end });
            from = end;
        } else {
            from = i + 1;
        }
    }
    return out;
}

/** `text` with every match replaced, and how many there were. */
export function replaceInText(text: string, query: string, replacement: string, opts: FindOptions = {}): { text: string; count: number } {
    const matches = findMatches(text, query, opts);
    if (!matches.length) return { text, count: 0 };
    let out = '', at = 0;
    for (const m of matches) { out += text.slice(at, m.start) + replacement; at = m.end; }
    return { text: out + text.slice(at), count: matches.length };
}

/**
 * Spans with every match replaced. Matches are found in the spans' joined text; each
 * replacement goes into the span its match starts in (with that span's formatting), and the
 * matched characters are removed from every span they covered. Spans left empty are dropped,
 * except that a line break span is never merged away. Returns the input array when nothing
 * matched.
 */
export function replaceInSpans(spans: RichTextSpan[], query: string, replacement: string, opts: FindOptions = {}): { spans: RichTextSpan[]; count: number } {
    const joined = spans.map(s => s.text).join('');
    const matches = findMatches(joined, query, opts);
    if (!matches.length) return { spans, count: 0 };

    // Span boundaries in the joined text.
    const starts: number[] = [];
    let pos = 0;
    for (const s of spans) { starts.push(pos); pos += s.text.length; }
    const spanAt = (offset: number) => {
        // The span containing `offset` (the last one starting at or before it that is non-empty there).
        let idx = 0;
        for (let i = 0; i < spans.length; i++) if (starts[i] <= offset && offset < starts[i] + spans[i].text.length) { idx = i; break; }
        return idx;
    };

    const texts = spans.map(s => s.text);
    // Right to left, so earlier offsets stay valid while later text changes.
    for (let k = matches.length - 1; k >= 0; k--) {
        const { start, end } = matches[k];
        const first = spanAt(start);
        for (let i = 0; i < spans.length; i++) {
            const s0 = starts[i], s1 = starts[i] + spans[i].text.length;
            const a = Math.max(start, s0), b = Math.min(end, s1);
            if (a >= b) continue;
            // Replacements already made are all to the right of this match, so this span's text
            // up to `b` is still the original: local positions index it directly.
            const t = texts[i], localA = a - s0, localB = b - s0;
            texts[i] = t.slice(0, localA) + (i === first ? replacement : '') + t.slice(localB);
        }
    }
    const out = spans.map((s, i) => ({ ...s, text: texts[i] })).filter(s => s.text.length > 0);
    return { spans: out.length ? out : [{ ...spans[0], text: '' }], count: matches.length };
}
