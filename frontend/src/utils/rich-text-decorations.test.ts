import { describe, it, expect } from "bun:test";
import { underlineGeometry, highlightBox, spansToHtml, mergeAdjacentSpans, drawRunHighlights, drawRunUnderline, layoutRichText } from "./rich-text-utils";
import type { RichTextSpan } from "../types";

const ctx: any = { font: '', measureText(t: string) { const px = Number(/(\d+(?:\.\d+)?)px/.exec(this.font)?.[1] ?? 0); return { width: t.length * px / 2 }; } };

describe("underline styles", () => {
    it("single, dotted and dashed are one line at y; dotted/dashed carry a dash", () => {
        expect(underlineGeometry(undefined, 0, 100, 50, 2)).toEqual({ d: 'M0 50H100', width: 2 });
        expect(underlineGeometry('single', 0, 100, 50, 2).dash).toBeUndefined();
        expect(underlineGeometry('dotted', 0, 100, 50, 2)).toEqual({ d: 'M0 50H100', dash: [2, 3], width: 2 });
        expect(underlineGeometry('dashed', 0, 100, 50, 2).dash).toEqual([8, 5]);
    });
    it("double is two thinner lines either side of y", () => {
        const g = underlineGeometry('double', 0, 100, 50, 2);
        const ys = [...g.d.matchAll(/M0 ([\d.]+)H100/g)].map(m => Number(m[1]));
        expect(ys.length).toBe(2);
        expect(ys[0]).toBeLessThan(50);
        expect(ys[1]).toBeGreaterThan(50);
        expect(g.width).toBeLessThan(2);
    });
    it("wavy runs the run's whole width and alternates above and below y", () => {
        const g = underlineGeometry('wavy', 10, 60, 50, 2);
        expect(g.d.startsWith('M10 50')).toBe(true);
        expect(g.d.endsWith(' 60 50')).toBe(true);
        const ctrl = [...g.d.matchAll(/Q[\d.]+ ([\d.]+)/g)].map(m => Number(m[1]));
        expect(ctrl.length).toBeGreaterThan(5);
        expect(ctrl[0]).toBeLessThan(50);
        expect(ctrl[1]).toBeGreaterThan(50);
    });
});

describe("underline style and highlight on rich runs", () => {
    it("are written to the editor HTML (CSS to show them, data-* to read them back)", () => {
        const html = spansToHtml([{ text: 'hi', underline: true, underlineStyle: 'wavy', highlight: '#fff3a3' }]);
        expect(html).toContain('data-us="wavy"');
        expect(html).toContain('data-hl="#fff3a3"');
        expect(html).toContain('text-decoration-style:wavy');
        expect(html).toContain('background-color:#fff3a3');
    });
    it("a single underline needs no data-us; an unsafe colour is not written into a style", () => {
        expect(spansToHtml([{ text: 'x', underline: true, underlineStyle: 'single' }])).not.toContain('data-us');
        expect(spansToHtml([{ text: 'x', highlight: 'red;" onmouseover="x' }])).not.toContain('onmouseover');
    });
    it("runs that differ only in underline style or highlight are not merged", () => {
        const spans: RichTextSpan[] = [{ text: 'a', underline: true }, { text: 'b', underline: true, underlineStyle: 'wavy' }, { text: 'c', highlight: '#ff0' }, { text: 'd', highlight: '#ff0' }];
        expect(mergeAdjacentSpans(spans).map(s => s.text)).toEqual(['a', 'b', 'cd']);
        // A style left over on a run with no underline doesn't keep it apart.
        expect(mergeAdjacentSpans([{ text: 'a' }, { text: 'b', underlineStyle: 'wavy' }]).length).toBe(1);
    });
});

describe("drawing", () => {
    const calls: string[] = [];
    const r: any = new Proxy({ fillStyle: '#000' }, {
        get(t, k) { if (k in t) return (t as any)[k]; return (...a: any[]) => { calls.push(`${String(k)}(${a.map(x => JSON.stringify(x)).join(',')})`); }; },
        set(t, k, v) { (t as any)[k] = v; calls.push(`${String(k)}=${JSON.stringify(v)}`); return true; },
    });
    it("a highlight is a rect behind just its run, sized from the run's own font", () => {
        calls.length = 0;
        const layout = layoutRichText(ctx, [{ text: 'ab' }, { text: 'cd', highlight: '#ff0', fontSize: 40 }], 1000, { fontSize: 20 });
        drawRunHighlights(r, layout.segments, 5, 100, { fontSize: 20 }, c => c);
        const rect = calls.filter(c => c.startsWith('fillRect'));
        expect(rect.length).toBe(1);
        const b = highlightBox(100, 40);
        expect(rect[0]).toBe(`fillRect(${5 + layout.segments[1].x},${b.y},${layout.segments[1].width},${b.h})`);
        expect(calls).toContain('fillStyle="#ff0"');
    });
    it("an underline strokes its path in the text colour, with the dash reset afterwards", () => {
        calls.length = 0;
        r.fillStyle = '#123456';
        drawRunUnderline(r, { text: 'x', underline: true, underlineStyle: 'dotted' }, 0, 50, 100, 28);
        expect(calls).toContain('strokeStyle="#123456"');
        expect(calls).toContain('setLineDash([2,3])');
        expect(calls.some(c => c.startsWith('strokePath("M0 109.8H50")'))).toBe(true);
        expect(calls[calls.length - 1]).toBe('setLineDash([])');
    });
});

describe("highlight in dark mode", () => {
    it("is mixed 35% into the dark background", async () => {
        const { darkModeHighlight } = await import("./rich-text-utils");
        expect(darkModeHighlight('#fff3a3')).toBe('rgb(109,105,77)');
        expect(darkModeHighlight('#fff')).toBe('rgb(109,109,109)');
        expect(darkModeHighlight('rgb(255, 0, 0)')).toBe('rgb(109,20,20)');
        expect(darkModeHighlight('yellow')).toBe('yellow');
    });
});
