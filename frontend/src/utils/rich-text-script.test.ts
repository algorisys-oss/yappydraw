import { describe, it, expect } from "bun:test";
import { layoutRichText, spansToHtml, mergeAdjacentSpans, buildSpanFontString, listMarkerStyle, spanDrawSize, spanBaselineOffset, SCRIPT_SCALE } from "./rich-text-utils";
import type { RichTextSpan } from "../types";

// Width = characters × the font's px size / 2, so a smaller run measures narrower.
const ctx: any = { font: '', measureText(t: string) { const px = Number(/(\d+(?:\.\d+)?)px/.exec(this.font)?.[1] ?? 0); return { width: t.length * px / 2 }; } };
const D = { fontSize: 30 };

describe("superscript / subscript / baseline shift in rich text", () => {
    it("draws super- and subscript at 60% size, raised by a third / lowered by a fifth", () => {
        expect(SCRIPT_SCALE).toBe(0.6);
        expect(spanDrawSize({ text: 'x', script: 'super' }, D)).toBe(18);
        expect(spanDrawSize({ text: 'x', script: 'sub', fontSize: 50 }, D)).toBe(30);
        expect(spanDrawSize({ text: 'x' }, D)).toBe(30);
        expect(buildSpanFontString({ text: 'x', script: 'super' }, D)).toContain('18px');
        expect(spanBaselineOffset({ text: 'x', script: 'super' }, D)).toBe(-10);
        expect(spanBaselineOffset({ text: 'x', script: 'sub' }, D)).toBe(6);
    });

    it("a baseline shift raises (+) or lowers (−) by its px, on top of a script", () => {
        expect(spanBaselineOffset({ text: 'x', baselineShift: 5 }, D)).toBe(-5);
        expect(spanBaselineOffset({ text: 'x', baselineShift: -4 }, D)).toBe(4);
        expect(spanBaselineOffset({ text: 'x', script: 'super', baselineShift: 2 }, D)).toBe(-12);
        expect(spanBaselineOffset({ text: 'x', baselineShift: 'junk' as any }, D)).toBe(0);
    });

    it("layout: the run is narrower, carries its offset, and doesn't grow the line", () => {
        const plain = layoutRichText(ctx, [{ text: 'E=mc2' }], 1000, D);
        const spans: RichTextSpan[] = [{ text: 'E=mc' }, { text: '2', script: 'super' }];
        const l = layoutRichText(ctx, spans, 1000, D);
        const two = l.segments.find(s => s.text === '2')!;
        expect(two.width).toBe(9);                       // 1 char × 18px / 2
        expect(two.dy).toBe(-10);
        expect(l.segments.find(s => s.text === 'E=mc')!.dy).toBeUndefined();
        expect(l.lineHeights).toEqual(plain.lineHeights);
    });

    it("keeps a script run separate from its neighbours", () => {
        const merged = mergeAdjacentSpans([{ text: 'H' }, { text: '2', script: 'sub' }, { text: 'O' }]);
        expect(merged.map(s => s.text)).toEqual(['H', '2', 'O']);
        expect(mergeAdjacentSpans([{ text: 'a', baselineShift: 3 }, { text: 'b', baselineShift: 3 }]).length).toBe(1);
        expect(mergeAdjacentSpans([{ text: 'a', baselineShift: 3 }, { text: 'b' }]).length).toBe(2);
    });

    it("writes <sup>/<sub> and the shift for the editor", () => {
        expect(spansToHtml([{ text: '2', script: 'super' }])).toBe('<sup>2</sup>');
        expect(spansToHtml([{ text: '2', script: 'sub', bold: true }])).toBe('<span style="font-weight:bold"><sub>2</sub></span>');
        const html = spansToHtml([{ text: 'up', baselineShift: 4 }]);
        expect(html).toContain('data-bs="4"');
        expect(html).toContain('vertical-align:4px');
    });

    it("a list marker beside a raised first word stays full size", () => {
        expect(listMarkerStyle({ text: 'x', script: 'super', listType: 'bullet' }, D, '#000').font).toContain('30px');
    });
});
