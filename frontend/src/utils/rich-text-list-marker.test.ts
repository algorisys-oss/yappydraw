import { describe, it, expect } from "bun:test";
import { listMarkerText, listMarkerX, markerPropsOf, spansToHtml } from "./rich-text-utils";

describe("list markers", () => {
    it("draws Yappy's defaults when a span carries no overrides", () => {
        expect(listMarkerText({ text: 'a', listType: 'bullet' })).toBe('•');
        expect(listMarkerText({ text: 'a', listType: 'ordered', listIndex: 3 })).toBe('3.');
        expect(listMarkerX({ text: 'a', listType: 'bullet', listLevel: 2 })).toBe(40);
    });
    it("formats numbering styles and suffixes", () => {
        const n = (listIndex: number, listNumberStyle: any, listNumberSuffix?: any) => listMarkerText({ text: '', listType: 'ordered', listIndex, listNumberStyle, listNumberSuffix });
        expect(n(1, 'lower-alpha', 'paren')).toBe('a)');
        expect(n(28, 'upper-alpha')).toBe('AB.');
        expect(n(4, 'lower-roman', 'parens')).toBe('(iv)');
        expect(n(1994, 'upper-roman', 'none')).toBe('MCMXCIV');
    });
    it("uses a custom glyph and explicit marker position", () => {
        expect(listMarkerText({ text: '', listType: 'bullet', listMarker: '▪' })).toBe('▪');
        expect(listMarkerX({ text: '', listType: 'bullet', listLevel: 3, listMarkerIndent: 12 })).toBe(12);
    });
    it("validates overrides, dropping malformed values", () => {
        expect(markerPropsOf({ listMarker: 'xxxxxx', listNumberStyle: 'bogus', listMarkerScale: 99, listIndent: -5, listMarkerIndent: 'a' }))
            .toEqual({ listMarker: 'xxxx', listMarkerScale: 4, listIndent: 0 });
    });
    it("keeps overrides on the <li> so editing preserves them, escaped", () => {
        const html = spansToHtml([{ text: 'item', listType: 'bullet', listLevel: 0, listMarker: '"<', listIndent: 30 }]);
        expect(html).toContain('data-list="{&quot;listMarker&quot;:&quot;\\&quot;&lt;&quot;,&quot;listIndent&quot;:30}"');
        expect(spansToHtml([{ text: 'item', listType: 'bullet' }])).toBe('<ul><li>item</li></ul>');
    });
});
