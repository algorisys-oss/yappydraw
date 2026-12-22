import { describe, it, expect } from "bun:test";
import { layoutRichText, paragraphFormatOf } from "./rich-text-utils";

// 10px per character.
const ctx: any = { font: '', measureText: (t: string) => ({ width: t.length * 10 }) };
const D = { fontSize: 20, lineHeight: 1.2 };

describe("rich text: first-line indent and space after paragraphs", () => {
    it("indents only the first line of each paragraph, not its wrapped lines", () => {
        const l = layoutRichText(ctx, [{ text: 'aaa bbb ccc\nddd' }], 80, { ...D, firstLineIndent: 30 });
        const first = (i: number) => l.segments.find(s => s.lineIndex === i && s.text.trim())!;
        expect(first(0).x).toBe(30);        // "aaa" indented
        expect(first(1).x).toBe(0);         // wrapped line of the same paragraph
        expect(first(l.lineCount - 1).x).toBe(30);   // "ddd" starts a new paragraph
    });
    it("a list item keeps its own indent", () => {
        const l = layoutRichText(ctx, [{ text: 'item', listType: 'bullet' as const, listLevel: 0 }], 500, { ...D, firstLineIndent: 30 });
        const plain = layoutRichText(ctx, [{ text: 'item', listType: 'bullet' as const, listLevel: 0 }], 500, D);
        expect(l.segments[0].x).toBe(plain.segments[0].x);
    });
    it("a long first word still starts on the indented line", () => {
        const l = layoutRichText(ctx, [{ text: 'abcdefghij' }], 80, { ...D, firstLineIndent: 30 });
        expect(l.segments[0].lineIndex).toBe(0);
    });
    it("space after goes between paragraphs, not after the last, and adds to space before", () => {
        const l = layoutRichText(ctx, [{ text: 'one\ntwo\n' }, { text: 'three', paragraphSpaceBefore: 5 }], 500, { ...D, spaceAfter: 12 });
        expect(l.lineGaps).toEqual([0, 12, 17]);
        const none = layoutRichText(ctx, [{ text: 'one\ntwo\nthree' }], 500, D);
        expect(l.totalHeight - none.totalHeight).toBe(12 + 17 - 0);
    });
    it("only rich text carries the settings, and junk is ignored", () => {
        expect(paragraphFormatOf({ type: 'richtext', paragraphIndent: 20, paragraphSpaceAfter: 8 })).toEqual({ firstLineIndent: 20, spaceAfter: 8 });
        expect(paragraphFormatOf({ type: 'text', paragraphIndent: 20 })).toEqual({});
        expect(paragraphFormatOf({ type: 'richtext', paragraphIndent: -5, paragraphSpaceAfter: NaN })).toEqual({});
    });
});
