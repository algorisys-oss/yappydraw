import { describe, it, expect } from "bun:test";
import { zipSync, strToU8 } from "fflate";
import { DOMParser } from "@xmldom/xmldom";
import { readPptx } from "./read";
import { buildPptx } from "./write";
import { parseSvgPath } from "./custgeom";
import type { Deck, ShapeItem, ConnectorItem, PictureItem, GroupItem } from "./deck";

const parseXml = (s: string) => new DOMParser().parseFromString(s, 'application/xml') as unknown as Document;
const read = (bytes: Uint8Array) => readPptx(bytes, { parseXml });

const PNG_1x1 = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='), c => c.charCodeAt(0));

describe("readPptx: round trip through our own writer", () => {
    const deck: Deck = {
        width: 1920, height: 1080,
        slides: [{
            background: { kind: 'solid', color: { hex: '#eeeeee' } },
            transition: { kind: 'push', dir: 'u', durationMs: 450 },
            items: [
                { kind: 'shape', id: 2, name: 'Box', x: 100, y: 120, w: 300, h: 150, rot: 30, flipH: true,
                  geom: { kind: 'preset', prst: 'roundRect', adj: { adj: 25000 } }, fill: { kind: 'solid', color: { hex: '#ffcc00', alpha: 0.5 } },
                  line: { width: 3, color: { hex: '#000000' }, dash: 'dash' },
                  text: { paragraphs: [{ runs: [{ text: 'Hello ', bold: true }, { text: 'world', italic: true, color: { hex: '#c00000' } }], align: 'ctr' }],
                          anchor: 'ctr', insets: { l: 10, t: 4, r: 10, b: 4 }, wrap: true, defaults: { size: 24, font: 'Inter' } } },
                { kind: 'shape', id: 3, name: 'Tri', x: 600, y: 100, w: 200, h: 200,
                  geom: { kind: 'custom', paths: [{ cmds: parseSvgPath('M 100 0 L 200 200 L 0 200 Z') }] },
                  fill: { kind: 'linear', angle: 45, scaled: true, stops: [{ pos: 0, color: { hex: '#ff0000' } }, { pos: 1, color: { hex: '#0000ff' } }] }, line: null },
                { kind: 'connector', id: 4, name: 'Arrow', x: 400, y: 195, w: 200, h: 0,
                  geom: { kind: 'preset', prst: 'straightConnector1' }, line: { width: 2, color: { hex: '#333333' }, tail: { type: 'triangle' } },
                  start: { id: 2, idx: 3 }, end: { id: 3, idx: 1 } },
                { kind: 'group', id: 5, name: 'G', x: 0, y: 400, w: 300, h: 200, children: [
                    { kind: 'picture', id: 6, name: 'Pic', x: 0, y: 400, w: 300, h: 200, media: { bytes: PNG_1x1, ext: 'png' }, crop: { l: 0.1, t: 0.2, r: 0, b: 0 }, alpha: 0.5 },
                ] },
            ],
        }],
    };
    const { deck: back, warnings } = read(buildPptx(deck));
    const items = back.slides[0].items;

    it("reads without warnings and keeps the slide size", () => {
        expect(warnings).toEqual([]);
        expect(back.width).toBe(1920);
        expect(back.height).toBe(1080);
    });
    it("keeps shape placement, preset and adjust values, fill alpha and dash", () => {
        const s = items[0] as ShapeItem;
        expect(s.kind).toBe('shape');
        expect([s.x, s.y, s.w, s.h]).toEqual([100, 120, 300, 150]);
        expect(s.rot).toBeCloseTo(30, 6);
        expect(s.flipH).toBe(true);
        expect(s.geom).toEqual({ kind: 'preset', prst: 'roundRect', adj: { adj: 25000 } });
        expect(s.fill).toEqual({ kind: 'solid', color: { hex: '#ffcc00', alpha: 0.5 } });
        expect(s.line).toMatchObject({ width: 3, dash: 'dash' });
    });
    it("keeps runs: text, bold, italic, colour, size and font", () => {
        const runs = (items[0] as ShapeItem).text!.paragraphs[0].runs;
        expect(runs.map(r => r.text)).toEqual(['Hello ', 'world']);
        expect(runs[0]).toMatchObject({ bold: true, size: 24, font: 'Inter' });
        expect(runs[1]).toMatchObject({ italic: true, color: { hex: '#c00000' } });
        expect((items[0] as ShapeItem).text!.anchor).toBe('ctr');
    });
    it("evaluates custom geometry back to the same outline", () => {
        const s = items[1] as ShapeItem;
        expect(s.geom.kind).toBe('custom');
        const cmds = (s.geom as any).paths[0].cmds;
        expect(cmds[0]).toEqual({ op: 'M', x: 100, y: 0 });
        expect(cmds[1].x).toBeCloseTo(200, 6); expect(cmds[1].y).toBeCloseTo(200, 6);
        expect(s.fill).toMatchObject({ kind: 'linear', angle: 45, scaled: true });
    });
    it("keeps connector glue and arrowheads", () => {
        const c = items[2] as ConnectorItem;
        expect(c.kind).toBe('connector');
        expect(c.start).toEqual({ id: 2, idx: 3 });
        expect(c.end).toEqual({ id: 3, idx: 1 });
        expect(c.line.tail?.type).toBe('triangle');
    });
    it("keeps groups, pictures, crop and transparency", () => {
        const g = items[3] as GroupItem;
        expect(g.kind).toBe('group');
        const p = g.children[0] as PictureItem;
        expect([p.x, p.y, p.w, p.h]).toEqual([0, 400, 300, 200]);
        expect(p.crop).toEqual({ l: 0.1, t: 0.2, r: 0, b: 0 });
        expect(p.alpha).toBe(0.5);
        expect(p.media.ext).toBe('png');
    });
    it("keeps the background and the exact transition duration", () => {
        expect(back.slides[0].background).toEqual({ kind: 'solid', color: { hex: '#eeeeee' } });
        expect(back.slides[0].transition).toEqual({ kind: 'push', dir: 'u', durationMs: 450 });
    });
});

// ── A hand-built package exercising PowerPoint's inheritance ─────────────────────────────────
const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const REL = (rels: [string, string, string][]) => `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.map(([id, t, tg]) => `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${t}" Target="${tg}"/>`).join('')}</Relationships>`;
const tree = (inner: string) => `<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${inner}</p:spTree>`;
const xfrm = (x: number, y: number, w: number, h: number) => `<a:xfrm><a:off x="${x * 9525}" y="${y * 9525}"/><a:ext cx="${w * 9525}" cy="${h * 9525}"/></a:xfrm>`;

function handBuilt(slideTree: string, extra: Record<string, string> = {}): Uint8Array {
    const files: Record<string, string> = {
        '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>',
        '_rels/.rels': REL([['rId1', 'officeDocument', 'ppt/presentation.xml']]),
        'ppt/presentation.xml': `<p:presentation ${NS}><p:sldIdLst><p:sldId id="256" r:id="rId2"/></p:sldIdLst><p:sldSz cx="9144000" cy="5143500"/>`
            + `<p:defaultTextStyle><a:lvl1pPr><a:defRPr sz="1800"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill></a:defRPr></a:lvl1pPr></p:defaultTextStyle></p:presentation>`,
        'ppt/_rels/presentation.xml.rels': REL([['rId2', 'slide', 'slides/slide1.xml']]),
        'ppt/slides/slide1.xml': `<p:sld ${NS}><p:cSld>${tree(slideTree)}</p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`,
        'ppt/slides/_rels/slide1.xml.rels': REL([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml']]),
        'ppt/slideLayouts/slideLayout1.xml': `<p:sldLayout ${NS}><p:cSld>${tree(
            `<p:sp><p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr/><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:spPr>${xfrm(50, 20, 860, 80)}</p:spPr></p:sp>`
        )}</p:cSld></p:sldLayout>`,
        'ppt/slideLayouts/_rels/slideLayout1.xml.rels': REL([['rId1', 'slideMaster', '../slideMasters/slideMaster1.xml']]),
        'ppt/slideMasters/slideMaster1.xml': `<p:sldMaster ${NS}><p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg2"/></p:bgRef></p:bg>${tree(
            `<p:sp><p:nvSpPr><p:cNvPr id="9" name="Logo bar"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(0, 500, 960, 40)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:schemeClr val="accent1"><a:lumMod val="50000"/></a:schemeClr></a:solidFill></p:spPr></p:sp>`
            + `<p:sp><p:nvSpPr><p:cNvPr id="3" name="Title PH"/><p:cNvSpPr/><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:spPr>${xfrm(10, 10, 100, 100)}</p:spPr></p:sp>`
        )}</p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>`
            + `<p:txStyles><p:titleStyle><a:lvl1pPr algn="ctr"><a:defRPr sz="4400" b="1"><a:solidFill><a:schemeClr val="tx2"/></a:solidFill><a:latin typeface="+mj-lt"/></a:defRPr></a:lvl1pPr></p:titleStyle><p:bodyStyle/><p:otherStyle/></p:txStyles></p:sldMaster>`,
        'ppt/slideMasters/_rels/slideMaster1.xml.rels': REL([['rId1', 'theme', '../theme/theme1.xml']]),
        'ppt/theme/theme1.xml': `<a:theme ${NS} name="T"><a:themeElements><a:clrScheme name="c">`
            + '<a:dk1><a:srgbClr val="000000"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="1F3864"/></a:dk2><a:lt2><a:srgbClr val="E7E6E6"/></a:lt2>'
            + '<a:accent1><a:srgbClr val="4472C4"/></a:accent1><a:accent2><a:srgbClr val="ED7D31"/></a:accent2><a:accent3><a:srgbClr val="A5A5A5"/></a:accent3><a:accent4><a:srgbClr val="FFC000"/></a:accent4><a:accent5><a:srgbClr val="5B9BD5"/></a:accent5><a:accent6><a:srgbClr val="70AD47"/></a:accent6><a:hlink><a:srgbClr val="0563C1"/></a:hlink><a:folHlink><a:srgbClr val="954F72"/></a:folHlink></a:clrScheme>'
            + '<a:fontScheme name="f"><a:majorFont><a:latin typeface="Georgia"/></a:majorFont><a:minorFont><a:latin typeface="Verdana"/></a:minorFont></a:fontScheme>'
            + '<a:fmtScheme name="m"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="12700"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst/>'
            + '<a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>',
        ...extra,
    };
    return zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(v)])));
}

describe("readPptx: PowerPoint inheritance", () => {
    const titleSp = `<p:sp><p:nvSpPr><p:cNvPr id="5" name="Title 1"/><p:cNvSpPr/><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:spPr/>`
        + `<p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US"/><a:t>Inherited title</a:t></a:r></a:p></p:txBody></p:sp>`;
    const styled = `<p:sp><p:nvSpPr><p:cNvPr id="6" name="Styled"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(100, 200, 200, 100)}<a:prstGeom prst="ellipse"><a:avLst/></a:prstGeom></p:spPr>`
        + `<p:style><a:lnRef idx="1"><a:schemeClr val="accent2"/></a:lnRef><a:fillRef idx="1"><a:schemeClr val="accent6"/></a:fillRef><a:effectRef idx="0"><a:schemeClr val="accent1"/></a:effectRef><a:fontRef idx="minor"><a:schemeClr val="lt1"/></a:fontRef></p:style>`
        + `<p:txBody><a:bodyPr anchor="ctr"/><a:lstStyle/><a:p><a:r><a:t>Label</a:t></a:r></a:p></p:txBody></p:sp>`;
    const group = `<p:grpSp><p:nvGrpSpPr><p:cNvPr id="7" name="Group"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="${400 * 9525}" y="${100 * 9525}"/><a:ext cx="${200 * 9525}" cy="${100 * 9525}"/><a:chOff x="0" y="0"/><a:chExt cx="${100 * 9525}" cy="${50 * 9525}"/></a:xfrm></p:grpSpPr>`
        + `<p:sp><p:nvSpPr><p:cNvPr id="8" name="Child"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(50, 0, 50, 50)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="FF0000"/></a:solidFill></p:spPr></p:sp></p:grpSp>`;
    const { deck, warnings } = read(handBuilt(titleSp + styled + group));
    const items = deck.slides[0].items;

    it("draws the master's own artwork under the slide, with lumMod applied to the theme colour", () => {
        expect(warnings).toEqual([]);
        const bar = items[0] as ShapeItem;
        expect(bar.name).toBe('Logo bar');
        expect(bar.fill.kind).toBe('solid');
        // accent1 #4472C4 at 50% luminance
        expect((bar.fill as any).color.hex).toBe('#203864');
    });
    it("places a placeholder with no xfrm where its layout placeholder is, styled by the master's titleStyle", () => {
        const t = items.find(i => i.name === 'Title 1') as ShapeItem;
        expect([t.x, t.y, t.w, t.h]).toEqual([50, 20, 860, 80]);
        const run = t.text!.paragraphs[0].runs[0];
        expect(run.text).toBe('Inherited title');
        expect(run.size).toBeCloseTo(44 * 12700 / 9525, 6); // 44 pt in px
        expect(run.bold).toBe(true);
        expect(run.font).toBe('Georgia');                    // +mj-lt → theme major
        expect(run.color).toEqual({ hex: '#1f3864' });       // tx2 → dk2 through the colour map
        expect(t.text!.paragraphs[0].align).toBe('ctr');
    });
    it("resolves p:style refs: theme fill/line with the ref colour, label colour from fontRef", () => {
        const s = items.find(i => i.name === 'Styled') as ShapeItem;
        expect(s.fill).toEqual({ kind: 'solid', color: { hex: '#70ad47' } });
        expect(s.line).toMatchObject({ width: 12700 / 9525, color: { hex: '#ed7d31' } });
        expect(s.text!.paragraphs[0].runs[0].color).toEqual({ hex: '#ffffff' });
        expect(s.text!.paragraphs[0].runs[0].font).toBe('Verdana');
    });
    it("maps group children from child space to slide space", () => {
        const g = items.find(i => i.name === 'Group') as GroupItem;
        const c = g.children[0];
        // chExt 100×50 → ext 200×100 doubles everything; child at (50,0) lands at 400 + 100.
        expect([c.x, c.y, c.w, c.h]).toEqual([500, 100, 100, 100]);
    });
    it("takes the master background through bgRef and the colour map", () => {
        expect(deck.slides[0].background).toEqual({ kind: 'solid', color: { hex: '#e7e6e6' } });
    });
    it("reads the slide size", () => {
        expect(deck.width).toBe(960);
        expect(deck.height).toBe(540);
    });
});

describe("readPptx: hostile and broken input", () => {
    it("refuses something that isn't a zip", () => {
        expect(() => read(new Uint8Array([1, 2, 3, 4]))).toThrow(/not a PowerPoint presentation/);
    });
    it("refuses a zip without a presentation", () => {
        expect(() => read(zipSync({ 'a.txt': strToU8('hi') }))).toThrow(/not a PowerPoint presentation/);
    });
    it("skips a slide whose XML is broken, with a warning, and reads the rest", () => {
        const bytes = handBuilt('', { 'ppt/slides/slide1.xml': '<p:sld><unclosed' });
        const { deck, warnings } = read(bytes);
        expect(deck.slides.length).toBe(0);
        expect(warnings.join(' ')).toMatch(/slide1|Slide 1/);
    });
    it("never expands a DTD", () => {
        const bomb = `<?xml version="1.0"?><!DOCTYPE lolz [<!ENTITY lol "lol"><!ENTITY lol2 "&lol;&lol;&lol;&lol;">]><p:sld ${NS}><p:cSld>${tree('')}</p:cSld></p:sld>`;
        const { deck, warnings } = read(handBuilt('', { 'ppt/slides/slide1.xml': bomb }));
        expect(deck.slides.length).toBe(0);
        expect(warnings.length).toBeGreaterThan(0);
    });
    it("survives groups nested past the limit", () => {
        let inner = `<p:sp><p:nvSpPr><p:cNvPr id="99" name="deep"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(0, 0, 10, 10)}<a:solidFill><a:srgbClr val="000000"/></a:solidFill></p:spPr></p:sp>`;
        for (let i = 0; i < 40; i++) inner = `<p:grpSp><p:nvGrpSpPr><p:cNvPr id="${100 + i}" name="g"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${inner}</p:grpSp>`;
        const { warnings } = read(handBuilt(inner));
        expect(warnings.join(' ')).toMatch(/nested too deeply/);
    });
});
