import { describe, it, expect } from "bun:test";
import { findMatches, replaceInText, replaceInSpans } from "./find-replace";

describe("findMatches", () => {
    it("finds every match, case-insensitive by default", () => {
        expect(findMatches('Cat cat CAT', 'cat')).toEqual([{ start: 0, end: 3 }, { start: 4, end: 7 }, { start: 8, end: 11 }]);
        expect(findMatches('Cat cat CAT', 'cat', { matchCase: true })).toEqual([{ start: 4, end: 7 }]);
    });
    it("whole words only", () => {
        expect(findMatches('cat concat cats cat_x cat.', 'cat', { wholeWord: true }).map(m => m.start)).toEqual([0, 22]);
    });
    it("doesn't overlap, and handles empty input", () => {
        expect(findMatches('aaaa', 'aa').length).toBe(2);
        expect(findMatches('abc', '')).toEqual([]);
        expect(findMatches('', 'a')).toEqual([]);
    });
    it("positions stay on the original string when lowercasing changes length", () => {
        // "İ".toLowerCase() is two code units; per-character folding keeps it as is.
        expect(findMatches('İstanbul x', 'x')).toEqual([{ start: 9, end: 10 }]);
    });
});

describe("replaceInText", () => {
    it("replaces all and counts", () => {
        expect(replaceInText('Acme and acme', 'acme', 'Initech')).toEqual({ text: 'Initech and Initech', count: 2 });
        expect(replaceInText('nothing', 'x', 'y')).toEqual({ text: 'nothing', count: 0 });
        expect(replaceInText('a.b.c', '.', '')).toEqual({ text: 'abc', count: 2 });
    });
});

describe("replaceInSpans", () => {
    it("keeps formatting; the replacement takes the look of the run it starts in", () => {
        const { spans, count } = replaceInSpans([{ text: 'Hello ' }, { text: 'World', bold: true }, { text: '!' }], 'world', 'There');
        expect(count).toBe(1);
        expect(spans).toEqual([{ text: 'Hello ' }, { text: 'There', bold: true }, { text: '!' }]);
    });
    it("a match across runs: the first run gets the text, the rest of the match is removed", () => {
        const { spans } = replaceInSpans([{ text: 'Acme ' }, { text: 'Corp', bold: true }, { text: ' rocks' }], 'acme corp', 'Initech');
        expect(spans).toEqual([{ text: 'Initech' }, { text: ' rocks' }]);
    });
    it("several matches in one run, and in different runs", () => {
        const { spans, count } = replaceInSpans([{ text: 'a-a-a', color: 'red' }, { text: ' a' }], 'a', 'bb');
        expect(count).toBe(4);
        expect(spans).toEqual([{ text: 'bb-bb-bb', color: 'red' }, { text: ' bb' }]);
    });
    it("keeps line-break and list spans", () => {
        const input = [{ text: 'one', listType: 'bullet' as const, listLevel: 0 }, { text: '\n' }, { text: 'two one', listType: 'bullet' as const, listLevel: 0 }];
        const { spans } = replaceInSpans(input, 'one', '1');
        expect(spans.map(s => s.text)).toEqual(['1', '\n', 'two 1']);
        expect(spans[2].listType).toBe('bullet');
    });
    it("returns the same array when nothing matches", () => {
        const input = [{ text: 'x' }];
        expect(replaceInSpans(input, 'y', 'z').spans).toBe(input);
    });
});
