import { describe, it, expect, beforeEach } from "bun:test";
import { GLYPHS, GLYPH_CATEGORIES, searchGlyphs, parseCodePoint, codePointLabel, recentGlyphs, rememberGlyph, glyphFace } from "./glyphs";

describe("glyph data", () => {
    it("every glyph is one character with a name, in a known category, with no duplicates", () => {
        expect(GLYPHS.length).toBeGreaterThan(250);
        for (const g of GLYPHS) {
            expect([...g.ch].length).toBe(1);
            expect(g.name.length).toBeGreaterThan(1);
            expect(GLYPH_CATEGORIES).toContain(g.category);
        }
        const seen = GLYPHS.map(g => g.ch);
        expect(new Set(seen).size).toBe(seen.length);
    });
    it("the invisible ones are the real code points, shown with a label", () => {
        const nbsp = GLYPHS.find(g => g.name.includes('non-breaking space'))!;
        expect(nbsp.ch).toBe('\u00a0');
        expect(glyphFace(nbsp.ch)).toBe('nbsp');
        expect(GLYPHS.find(g => g.name === 'soft hyphen')!.ch).toBe('\u00ad');
        expect(glyphFace('→')).toBe('→');
    });
});

describe("search", () => {
    it("by word starts, all words required", () => {
        expect(searchGlyphs('right arrow').map(g => g.ch)).toContain('→');
        expect(searchGlyphs('right arrow').map(g => g.ch)).not.toContain('←');
        expect(searchGlyphs('rupee').map(g => g.ch)).toEqual(['₹', '₨']);
        expect(searchGlyphs('squ').map(g => g.ch)).toContain('√');   // "square root"
    });
    it("by the character itself or its code point", () => {
        expect(searchGlyphs('→').map(g => g.ch)).toEqual(['→']);
        expect(searchGlyphs('U+2192').map(g => g.ch)).toEqual(['→']);
        expect(searchGlyphs('2192').map(g => g.ch)).toEqual(['→']);
    });
    it("an empty query lists everything", () => {
        expect(searchGlyphs('  ').length).toBe(GLYPHS.length);
    });
});

describe("code points", () => {
    it("parses U+, 0x and 4+ digit bare hex; refuses surrogates and past-Unicode", () => {
        expect(parseCodePoint('U+1F600')).toBe(0x1f600);
        expect(parseCodePoint('0x41')).toBe(0x41);
        expect(parseCodePoint('00e9')).toBe(0xe9);
        expect(parseCodePoint('ae')).toBeNull();           // a word, not a code point
        expect(parseCodePoint('U+D800')).toBeNull();
        expect(parseCodePoint('U+110000')).toBeNull();
        expect(parseCodePoint('arrow')).toBeNull();
    });
    it("labels a character as U+XXXX", () => {
        expect(codePointLabel('→')).toBe('U+2192');
        expect(codePointLabel('é')).toBe('U+00E9');
        expect(codePointLabel('😀')).toBe('U+1F600');
    });
});

describe("recently used", () => {
    const mem = new Map<string, string>();
    beforeEach(() => {
        mem.clear();
        (globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); } };
    });
    it("newest first, no repeats, at most 16; junk in storage is ignored", () => {
        rememberGlyph('a'); rememberGlyph('b'); rememberGlyph('a');
        expect(recentGlyphs()).toEqual(['a', 'b']);
        for (let i = 0; i < 20; i++) rememberGlyph(String.fromCharCode(0x41 + i));
        expect(recentGlyphs().length).toBe(16);
        mem.set('yappy-recent-glyphs', '{not json');
        expect(recentGlyphs()).toEqual([]);
        mem.set('yappy-recent-glyphs', JSON.stringify([1, '→', null]));
        expect(recentGlyphs()).toEqual(['→']);
    });
});
