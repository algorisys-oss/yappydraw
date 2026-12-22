import { describe, it, expect } from "bun:test";
import { countText, addStats, EMPTY_STATS } from "./text-stats";

describe("countText", () => {
    it("counts words, characters with and without spaces, and non-empty paragraphs", () => {
        expect(countText('Hello world, again.\n\nSecond  paragraph')).toEqual({ words: 5, characters: 36, charactersNoSpaces: 32, paragraphs: 2 })   // 19 + 17; spaces 2 + 2;
    });
    it("punctuation and numbers: hyphenated and apostrophe words count once; a lone dash is no word", () => {
        expect(countText("don't stop — re-use 3.5 x").words).toBe(5);
    });
    it("an emoji or a decomposed accent is one character", () => {
        expect(countText('👍🏽').characters).toBe(1);
        expect(countText('e\u0301').characters).toBe(1);
    });
    it("Japanese without spaces is counted in words, not as one", () => {
        expect(countText('今日は良い天気です').words).toBeGreaterThan(1);
    });
    it("empty and whitespace-only text count nothing but the spaces", () => {
        expect(countText('')).toEqual(EMPTY_STATS);
        expect(countText('  \n ')).toEqual({ words: 0, characters: 3, charactersNoSpaces: 0, paragraphs: 0 });
    });
    it("addStats sums field by field", () => {
        expect(addStats(countText('a b'), countText('c'))).toEqual({ words: 3, characters: 4, charactersNoSpaces: 3, paragraphs: 2 });
    });
});
