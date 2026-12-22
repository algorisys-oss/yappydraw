import { describe, it, expect } from "bun:test";
import { fontShorthand } from "./font-variants";
import { buildSpanFontString, layoutRichText } from "./rich-text-utils";

describe("Small Caps rides in the font shorthand", () => {
    it("goes in the font-variant slot (after the style, before the weight), only when on", () => {
        expect(fontShorthand(700, 'italic', 20, 'serif', 'condensed', true)).toBe('italic small-caps 700 condensed 20px serif');
        expect(fontShorthand(400, undefined, 20, 'serif', undefined, true)).toBe('small-caps 20px serif');
        expect(fontShorthand(400, undefined, 20, 'serif')).toBe('20px serif');
        expect(fontShorthand(400, undefined, 20, 'serif', undefined, false)).toBe('20px serif');
    });
    it("rich runs take it from the element", () => {
        expect(buildSpanFontString({ text: 'a', bold: true, italic: true }, { fontSize: 20, fontFamily: 'serif', smallCaps: true })).toMatch(/^italic small-caps bold 20px /);
        expect(buildSpanFontString({ text: 'a' }, { fontSize: 20, fontFamily: 'serif' })).not.toContain('small-caps');
    });
});

describe("Kerning off in a rich layout", () => {
    // A context whose widths depend on kerning, as a real one's do: 10 px a letter kerned, 12 without.
    const makeCtx = () => {
        const ctx: any = { font: '', fontKerning: 'auto', letterSpacing: '0px', seen: new Set<string>(),
            measureText(t: string) { ctx.seen.add(ctx.fontKerning); return { width: t.length * (ctx.fontKerning === 'none' ? 12 : 10) }; } };
        return ctx;
    };
    it("measures the runs without kerning, then leaves the context as it was", () => {
        const ctx = makeCtx();
        const l = layoutRichText(ctx, [{ text: 'AVATAR' }], 1000, { fontSize: 20, fontKerning: 'none' });
        expect(l.segments[0].width).toBe(72);
        expect(ctx.seen.has('none')).toBe(true);
        expect(ctx.seen.has('auto')).toBe(false);
        expect(ctx.fontKerning).toBe('auto');
    });
    it("leaves kerning alone when the element keeps it", () => {
        const ctx = makeCtx();
        const l = layoutRichText(ctx, [{ text: 'AVATAR' }], 1000, { fontSize: 20 });
        expect(l.segments[0].width).toBe(60);
        expect(ctx.seen.has('none')).toBe(false);
    });
});

describe("Create Outlines makes small capitals as the canvas does", () => {
    it("lower-case runs become capitals at 70%; capitals, digits and spaces stay full size", async () => {
        const { smallCapsRuns } = await import("./text-to-outlines");
        expect(smallCapsRuns('Small Caps 42')).toEqual([
            { text: 'S', scale: 1 }, { text: 'MALL', scale: 0.7 }, { text: ' C', scale: 1 }, { text: 'APS', scale: 0.7 }, { text: ' 42', scale: 1 },
        ]);
        // ß has no one-letter capital: kept as typed, full size (as All Caps keeps it).
        expect(smallCapsRuns('ßa')).toEqual([{ text: 'ß', scale: 1 }, { text: 'A', scale: 0.7 }]);
    });
});
