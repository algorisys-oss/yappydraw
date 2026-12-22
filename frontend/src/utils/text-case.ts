/**
 * Change Case and All Caps.
 *
 * Every mapping here is LENGTH-PRESERVING, per UTF-16 code unit position: a character whose
 * upper/lower form has another length ("ß" → "SS", "İ" → "i̇") is left as it is. That is what
 * lets a case change keep rich-text spans, per-letter Touch Type transforms and text-thread
 * splits aligned with the text they belong to — they all index into the string.
 */
import type { RichTextSpan } from '../types';

export type TextCaseMode = 'sentence' | 'lower' | 'upper' | 'title' | 'toggle';
export const TEXT_CASE_MODES: TextCaseMode[] = ['sentence', 'lower', 'upper', 'title', 'toggle'];

const sameLength = (from: string, to: string) => to.length === from.length ? to : from;
const up = (c: string) => sameLength(c, c.toUpperCase());
const low = (c: string) => sameLength(c, c.toLowerCase());
const isLetter = (c: string) => c.toUpperCase() !== c.toLowerCase();
/** Inside a word: letters, digits and the apostrophes of "don't" / "it’s". */
const isWordChar = (c: string) => isLetter(c) || /[0-9'’]/.test(c);

/**
 * `before` is the text that precedes `text` (the rest of the line or document), so a case
 * change on part of a text still knows whether it starts a sentence or sits mid-word.
 */
export function changeCase(text: string, mode: TextCaseMode, before = ''): string {
    if (!text) return text;
    const chars = [...text];
    if (mode === 'upper') return chars.map(up).join('');
    if (mode === 'lower') return chars.map(low).join('');
    if (mode === 'toggle') return chars.map(c => (c === up(c) ? low(c) : up(c))).join('');
    if (mode === 'title') {
        let prev = [...before].pop() ?? '';
        return chars.map(c => {
            const out = isLetter(c) ? (isWordChar(prev) ? low(c) : up(c)) : c;
            prev = c;
            return out;
        }).join('');
    }
    // Sentence case: a sentence starts at the beginning, after a line break, or after . ! ?
    // followed by white space. Everything else goes lower case.
    let start = sentenceStartsAfter(before);
    let sawEnd = false;
    return chars.map(c => {
        let out = c;
        if (isLetter(c)) { out = start ? up(c) : low(c); start = false; sawEnd = false; }
        else if (c === '\n') { start = true; sawEnd = false; }
        else if (/[.!?]/.test(c)) sawEnd = true;
        else if (/\s/.test(c)) { if (sawEnd) start = true; }
        else if (!/["'“”‘’)\]]/.test(c)) sawEnd = false;   // closing quotes keep the sentence end
        return out;
    }).join('');
}

/** Does text that follows `before` begin a new sentence? */
function sentenceStartsAfter(before: string): boolean {
    const t = before.replace(/[ \t]+$/, '');
    if (!t || t.endsWith('\n')) return true;
    if (t.length === before.length) return false;        // no space between: mid-word
    return /[.!?]["'“”‘’)\]]*$/.test(t);
}

/**
 * Change the case of rich-text spans as one text (a sentence can cross a bold word), keeping
 * every span's formatting. Returns new span objects; the input is not touched.
 */
export function changeCaseSpans(spans: RichTextSpan[], mode: TextCaseMode, before = ''): RichTextSpan[] {
    const whole = spans.map(s => s.text).join('');
    const changed = changeCase(whole, mode, before);
    let at = 0;
    return spans.map(s => {
        const text = changed.slice(at, at + s.text.length);
        at += s.text.length;
        return { ...s, text };
    });
}

/** All Caps: the text as drawn and measured (the stored text keeps what was typed). */
export function caseText(el: { allCaps?: boolean } | null | undefined, text: string): string {
    return el?.allCaps && text ? changeCase(text, 'upper') : text;
}
