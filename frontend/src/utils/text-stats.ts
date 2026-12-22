/**
 * Word and character counts, as a word processor reports them.
 *
 * Words come from Intl.Segmenter (word granularity, word-like segments), so Japanese and Chinese
 * text, which has no spaces, is counted in words rather than as one long word; where the
 * segmenter is missing, runs of non-space are counted. Characters are graphemes, so an emoji or
 * an accented letter typed as two code points counts once.
 */
export interface TextStats {
    words: number;
    characters: number;
    charactersNoSpaces: number;
    paragraphs: number;
}

export const EMPTY_STATS: TextStats = { words: 0, characters: 0, charactersNoSpaces: 0, paragraphs: 0 };

type Seg = { segment: string; isWordLike?: boolean };
const segmenter = (granularity: 'word' | 'grapheme'): { segment(s: string): Iterable<Seg> } | null => {
    const S = (Intl as any).Segmenter;
    return typeof S === 'function' ? new S(undefined, { granularity }) : null;
};
const WORDS = segmenter('word');
const GRAPHEMES = segmenter('grapheme');

export function countText(text: string): TextStats {
    if (!text) return { ...EMPTY_STATS };
    let words = 0;
    if (WORDS) { for (const s of WORDS.segment(text)) if (s.isWordLike) words++; }
    else words = (text.match(/\S+/g) || []).length;
    let characters = 0, charactersNoSpaces = 0;
    const graphemes: Iterable<string> = GRAPHEMES ? Array.from(GRAPHEMES.segment(text), s => s.segment) : Array.from(text);
    for (const g of graphemes) {
        if (g === '\n' || g === '\r\n' || g === '\r') continue;   // line breaks aren't characters you typed
        characters++;
        if (!/^\s+$/u.test(g)) charactersNoSpaces++;
    }
    const paragraphs = text.split(/\r?\n/).filter(l => l.trim()).length;
    return { words, characters, charactersNoSpaces, paragraphs };
}

export function addStats(a: TextStats, b: TextStats): TextStats {
    return { words: a.words + b.words, characters: a.characters + b.characters, charactersNoSpaces: a.charactersNoSpaces + b.charactersNoSpaces, paragraphs: a.paragraphs + b.paragraphs };
}
