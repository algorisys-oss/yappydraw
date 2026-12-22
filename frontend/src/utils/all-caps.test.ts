import { describe, it, expect } from "bun:test";
import { displayText, storyText } from "./text-thread";
import { layoutRichText } from "./rich-text-utils";
import { layoutTextAlongPath, textPathOptionsFor } from "./text-on-path";

const ctx: any = { font: '', measureText: (t: string) => ({ width: t.length * 10 }) };

describe("All Caps (shown in capitals, stored as typed)", () => {
    it("display text is capitals, the story text is as typed", () => {
        const el = { text: 'Hello ß world', allCaps: true };
        expect(displayText(el)).toBe('HELLO ß WORLD');           // ß has no one-letter capital: kept
        expect(storyText(el)).toBe('Hello ß world');
        expect(displayText({ text: 'Hello' })).toBe('Hello');
        expect(displayText({ text: 'abc', threadText: 'b', allCaps: true })).toBe('B');
    });
    it("rich text lays out capitals and leaves the spans alone", () => {
        const spans = [{ text: 'big ', bold: true }, { text: 'news' }];
        const l = layoutRichText(ctx, spans, 1000, { fontSize: 20, allCaps: true });
        expect(l.segments.map(s => s.text).join('')).toBe('BIG NEWS');
        expect(spans.map(s => s.text).join('')).toBe('big news');
        expect(layoutRichText(ctx, spans, 1000, { fontSize: 20 }).segments.map(s => s.text).join('')).toBe('big news');
    });
    it("text on a path places capitals", () => {
        const opts = textPathOptionsFor({ allCaps: true } as any, 20, false);
        expect(opts.allCaps).toBe(true);
        const { glyphs } = layoutTextAlongPath(() => 10, 'ab', [{ x: 0, y: 0 }, { x: 500, y: 0 }], 20, opts);
        expect(glyphs.map(g => g.ch).join('')).toBe('AB');
    });
});
