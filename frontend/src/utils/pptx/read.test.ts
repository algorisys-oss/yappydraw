import { describe, it, expect } from "bun:test";
import { zipSync, unzipSync, strToU8, strFromU8 } from "fflate";
import { DOMParser } from "@xmldom/xmldom";
import { readPptx } from "./read";
import { buildPptx } from "./write";
import { parseSvgPath } from "./custgeom";
import type { Deck, ShapeItem, ConnectorItem, PictureItem, GroupItem } from "./deck";

// Quiet: the broken-input tests feed it malformed XML on purpose, and the reader reports that itself.
const parseXml = (s: string) => new DOMParser({ onError: () => { } } as any).parseFromString(s, 'application/xml') as unknown as Document;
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

describe("readPptx: bullets", () => {
    const body = (paras: string, lst = '') => `<p:sp><p:nvSpPr><p:cNvPr id="4" name="List"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(10, 10, 400, 300)}</p:spPr>`
        + `<p:txBody><a:bodyPr/><a:lstStyle>${lst}</a:lstStyle>${paras}</p:txBody></p:sp>`;
    const p = (pPr: string, text: string) => `<a:p>${pPr}<a:r><a:t>${text}</a:t></a:r></a:p>`;
    const lst = '<a:lvl1pPr marL="342900" indent="-342900"><a:buClr><a:srgbClr val="C00000"/></a:buClr><a:buSzPct val="80000"/><a:buFont typeface="Wingdings"/><a:buChar char="§"/></a:lvl1pPr>'
        + '<a:lvl2pPr marL="742950" indent="-285750"><a:buFont typeface="Arial"/><a:buChar char="–"/></a:lvl2pPr>';
    const { deck } = read(handBuilt(body(
        p('<a:pPr/>', 'square')
        + p('<a:pPr lvl="1"/>', 'dash')
        + p('<a:pPr><a:buFont typeface="Wingdings"/><a:buChar char="&#xF0FC;"/></a:pPr>', 'check')
        + p('<a:pPr><a:buFontTx/><a:buClrTx/><a:buSzTx/><a:buAutoNum type="alphaLcParenR" startAt="3"/></a:pPr>', 'third')
        + p('<a:pPr><a:buNone/></a:pPr>', 'plain'),
        lst)));
    const paras = (deck.slides[0].items.find(i => i.name === 'List') as ShapeItem).text!.paragraphs;

    it("maps Wingdings bullets to the glyph they show, with colour, size and hanging indent", () => {
        expect(paras[0]).toMatchObject({ bullet: 'char', bulletChar: '▪', bulletColor: { hex: '#c00000' }, bulletScale: 0.8 });
        expect(paras[0].marL).toBeCloseTo(36, 6);   // 342900 EMU
        expect(paras[0].indent).toBeCloseTo(-36, 6);
    });
    it("takes each level's own glyph and indent", () => {
        expect(paras[1]).toMatchObject({ level: 1, bulletChar: '–' });
        expect(paras[1].marL).toBeCloseTo(78, 6);
        expect(paras[1].bulletColor).toBeUndefined();
    });
    it("reads a symbol-font character written in its private-use alias", () => {
        expect(paras[2].bulletChar).toBe('✔');
    });
    it("reads the numbering scheme and start, and *Tx resets the inherited colour and size", () => {
        expect(paras[3]).toMatchObject({ bullet: 'num', numType: 'alphaLcParenR', startAt: 3 });
        expect(paras[3].bulletColor).toBeUndefined();
        expect(paras[3].bulletScale).toBeUndefined();
    });
    it("buNone turns the inherited bullet off", () => {
        expect(paras[4].bullet).toBeUndefined();
    });
    it("round-trips glyph, colour, size, numbering and indents through our writer", () => {
        const deck2: Deck = { width: 960, height: 540, title: 't', slides: [{ items: [{
            kind: 'shape', id: 2, name: 'L', x: 0, y: 0, w: 400, h: 200, geom: { kind: 'preset', prst: 'rect' }, fill: { kind: 'none' }, line: null, textBox: true,
            text: { anchor: 't', insets: { l: 0, t: 0, r: 0, b: 0 }, wrap: true, paragraphs: [
                { runs: [{ text: 'a' }], bullet: 'char', bulletChar: '✔', bulletColor: { hex: '#2f9e44' }, bulletScale: 0.75, marL: 30, indent: -24 },
                { runs: [{ text: 'b' }], bullet: 'num', numType: 'romanUcPeriod', startAt: 4, level: 1, marL: 60, indent: -20 },
            ] },
        } as ShapeItem] }] };
        const back = (read(buildPptx(deck2)).deck.slides[0].items[0] as ShapeItem).text!.paragraphs;
        expect(back[0]).toMatchObject({ bullet: 'char', bulletChar: '✔', bulletColor: { hex: '#2f9e44' }, bulletScale: 0.75 });
        expect(back[0].marL).toBeCloseTo(30, 3);
        expect(back[0].indent).toBeCloseTo(-24, 3);
        expect(back[1]).toMatchObject({ bullet: 'num', numType: 'romanUcPeriod', startAt: 4, level: 1 });
    });
});

describe("readPptx: SmartArt", () => {
    const DGM = 'http://schemas.openxmlformats.org/drawingml/2006/diagram';
    const frame = `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="12" name="Diagram 1"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr>`
        + `<p:xfrm><a:off x="${100 * 9525}" y="${50 * 9525}"/><a:ext cx="${600 * 9525}" cy="${300 * 9525}"/></p:xfrm>`
        + `<a:graphic><a:graphicData uri="${DGM}"><dgm:relIds xmlns:dgm="${DGM}" r:dm="rId5" r:lo="rId6" r:qs="rId7" r:cs="rId8"/></a:graphicData></a:graphic></p:graphicFrame>`;
    const dsp = (x: number, w: number, label: string, tx?: [number, number, number, number]) => `<dsp:sp modelId="{X}"><dsp:nvSpPr><dsp:cNvPr id="0" name=""/><dsp:cNvSpPr/></dsp:nvSpPr>`
        + `<dsp:spPr>${xfrm(x, 0, w, 100)}<a:prstGeom prst="ellipse"><a:avLst/></a:prstGeom><a:solidFill><a:schemeClr val="accent1"/></a:solidFill></dsp:spPr>`
        + `<dsp:style><a:lnRef idx="0"><a:scrgbClr r="0" g="0" b="0"/></a:lnRef><a:fillRef idx="1"><a:scrgbClr r="0" g="0" b="0"/></a:fillRef><a:effectRef idx="0"><a:scrgbClr r="0" g="0" b="0"/></a:effectRef><a:fontRef idx="minor"><a:schemeClr val="lt1"/></a:fontRef></dsp:style>`
        + `<dsp:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr sz="2000"/><a:t>${label}</a:t></a:r></a:p></dsp:txBody>`
        + (tx ? `<dsp:txXfrm><a:off x="${tx[0] * 9525}" y="${tx[1] * 9525}"/><a:ext cx="${tx[2] * 9525}" cy="${tx[3] * 9525}"/></dsp:txXfrm>` : '') + `</dsp:sp>`;
    const drawing = `<dsp:drawing xmlns:dsp="http://schemas.microsoft.com/office/drawing/2008/diagram" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><dsp:spTree>`
        + `<dsp:nvGrpSpPr><dsp:cNvPr id="0" name=""/><dsp:cNvGrpSpPr/></dsp:nvGrpSpPr><dsp:grpSpPr/>${dsp(0, 100, 'One')}${dsp(200, 100, 'Two', [180, 110, 140, 40])}</dsp:spTree></dsp:drawing>`;
    const data = `<dgm:dataModel xmlns:dgm="${DGM}" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><dgm:ptLst/><dgm:extLst><a:ext uri="http://schemas.microsoft.com/office/drawing/2008/diagram">`
        + `<dsp:dataModelExt xmlns:dsp="http://schemas.microsoft.com/office/drawing/2008/diagram" relId="rId9" minVer="http://schemas.openxmlformats.org/drawingml/2006/diagram"/></a:ext></dgm:extLst></dgm:dataModel>`;
    const slideRels = `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
        + `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>`
        + `<Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/diagramData" Target="../diagrams/data1.xml"/>`
        + `<Relationship Id="rId9" Type="http://schemas.microsoft.com/office/2007/relationships/diagramDrawing" Target="../diagrams/drawing1.xml"/></Relationships>`;
    const files = (dataXml: string) => ({ 'ppt/slides/_rels/slide1.xml.rels': slideRels, 'ppt/diagrams/data1.xml': dataXml, 'ppt/diagrams/drawing1.xml': drawing });

    it("imports the drawn shapes in the frame's coordinates, as one group, with no warning", () => {
        const { deck, warnings } = read(handBuilt(frame, files(data)));
        expect(warnings).toEqual([]);
        const g = deck.slides[0].items.find(i => i.name === 'Diagram 1') as GroupItem;
        expect(g.kind).toBe('group');
        expect(g.children.length).toBe(2);
        const [a, b] = g.children as ShapeItem[];
        expect([a.x, a.y, a.w, a.h]).toEqual([100, 50, 100, 100]);
        expect([b.x, b.y]).toEqual([300, 50]);
        expect(a.fill).toEqual({ kind: 'solid', color: { hex: '#4472c4' } });
        expect(a.text!.paragraphs[0].runs[0]).toMatchObject({ text: 'One', color: { hex: '#ffffff' } });
        expect(new Set(g.children.map(c => c.id)).size).toBe(2); // the file's ids are all 0
    });
    it("keeps a label that sits in its own text box (txXfrm)", () => {
        const b = ((read(handBuilt(frame, files(data))).deck.slides[0].items.find(i => i.name === 'Diagram 1') as GroupItem).children[1]) as ShapeItem;
        expect(b.textRect).toEqual({ l: -20, t: 110, r: 120, b: 150 });
        const a = ((read(handBuilt(frame, files(data))).deck.slides[0].items.find(i => i.name === 'Diagram 1') as GroupItem).children[0]) as ShapeItem;
        expect(a.textRect).toBeUndefined();
    });
    it("finds the drawing without dataModelExt when the slide has only one", () => {
        const g = read(handBuilt(frame, files('<dgm:dataModel xmlns:dgm="' + DGM + '"/>'))).deck.slides[0].items.find(i => i.name === 'Diagram 1') as GroupItem;
        expect(g.children.length).toBe(2);
    });
    it("falls back to a labelled frame when there is no drawing", () => {
        const { deck, warnings } = read(handBuilt(frame));
        expect(warnings.join(' ')).toMatch(/SmartArt diagram "Diagram 1" was imported as a placeholder frame/);
        expect(deck.slides[0].items.find(i => i.name === 'Diagram 1')!.kind).toBe('shape');
    });
});

describe("readPptx: paragraph spacing", () => {
    const sp = `<p:sp><p:nvSpPr><p:cNvPr id="4" name="Spaced"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(0, 0, 400, 300)}</p:spPr><p:txBody><a:bodyPr><a:normAutofit lnSpcReduction="20000"/></a:bodyPr><a:lstStyle/>`
        + `<a:p><a:pPr><a:spcBef><a:spcPts val="1200"/></a:spcBef></a:pPr><a:r><a:rPr sz="2000"/><a:t>a</a:t></a:r></a:p>`
        + `<a:p><a:pPr><a:spcBef><a:spcPct val="50000"/></a:spcBef><a:spcAft><a:spcPts val="600"/></a:spcAft></a:pPr><a:r><a:rPr sz="1500"/><a:t>b</a:t></a:r></a:p></p:txBody></p:sp>`;
    const paras = (read(handBuilt(sp)).deck.slides[0].items.find(i => i.name === "Spaced") as ShapeItem).text!.paragraphs;
    it("reads points and line percentages, shrunk by the autofit's spacing reduction", () => {
        expect(paras[0].spaceBefore).toBeCloseTo(16 * 0.8, 2);           // 12 pt = 16 px, less 20%
        expect(paras[1].spaceBefore).toBeCloseTo(0.5 * 20 * 1.2 * 0.8, 2); // half a 15 pt (20 px) line
        expect(paras[1].spaceAfter).toBeCloseTo(8 * 0.8, 2);
    });
    it("writes spacing back as points", () => {
        const deck: Deck = { width: 960, height: 540, title: 't', slides: [{ items: [{ kind: 'shape', id: 2, name: 'S', x: 0, y: 0, w: 400, h: 200, geom: { kind: 'preset', prst: 'rect' }, fill: { kind: 'none' }, line: null, textBox: true,
            text: { anchor: 't', insets: { l: 0, t: 0, r: 0, b: 0 }, wrap: true, paragraphs: [{ runs: [{ text: 'x' }], spaceBefore: 16, spaceAfter: 4 }] } } as ShapeItem] }] };
        const back = (read(buildPptx(deck)).deck.slides[0].items[0] as ShapeItem).text!.paragraphs[0];
        expect(back.spaceBefore).toBeCloseTo(16, 2);
        expect(back.spaceAfter).toBeCloseTo(4, 2);
    });
});

// ── Fidelity fixes found by importing LibreOffice's PPTX test corpus (2026-10-31) ────────────

const slideWith = (bg: string, inner: string) => `<p:sld ${NS}><p:cSld>${bg}${tree(inner)}</p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;

describe("readPptx: backgrounds", () => {
    it("fills a useBgFill shape with the slide background", () => {
        const sp = `<p:sp useBgFill="1"><p:nvSpPr><p:cNvPr id="4" name="Cutout"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(0, 0, 100, 100)}<a:prstGeom prst="ellipse"><a:avLst/></a:prstGeom></p:spPr></p:sp>`;
        const s = read(handBuilt(sp)).deck.slides[0].items.find(i => i.name === 'Cutout') as ShapeItem;
        expect(s.fill).toEqual({ kind: 'solid', color: { hex: '#e7e6e6' } }); // the master's bgRef → bg2
    });
    it("is white when no level defines one, even under an inverted colour map", () => {
        const master = `<p:sldMaster ${NS}><p:cSld>${tree('')}</p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/></p:sldMaster>`;
        const layout = `<p:sldLayout ${NS}><p:cSld>${tree('')}</p:cSld><p:clrMapOvr><a:overrideClrMapping bg1="dk1" tx1="lt1" bg2="dk2" tx2="lt2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/></p:clrMapOvr></p:sldLayout>`;
        const bg = read(handBuilt('', { 'ppt/slideMasters/slideMaster1.xml': master, 'ppt/slideLayouts/slideLayout1.xml': layout })).deck.slides[0].background;
        expect(bg).toEqual({ kind: 'solid', color: { hex: '#ffffff' } });
    });
    it("keeps a tiled picture's tile scale and opacity", () => {
        const bg = `<p:bg><p:bgPr><a:blipFill><a:blip r:embed="rId9"><a:alphaModFix amt="51000"/></a:blip><a:tile sx="50000" sy="25000"/></a:blipFill></p:bgPr></p:bg>`;
        const bytes = handBuilt('', {
            'ppt/slides/slide1.xml': slideWith(bg, ''),
            'ppt/slides/_rels/slide1.xml.rels': REL([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId9', 'image', '../media/image1.png']]),
        });
        const withPng = zipSync({ ...unzipSync(bytes), 'ppt/media/image1.png': PNG_1x1 }); // the picture the background names
        const back = read(withPng).deck.slides[0].background as any;
        expect(back.kind).toBe('image');
        expect(back.tile).toEqual({ sx: 0.5, sy: 0.25 });
        expect(back.alpha).toBeCloseTo(0.51, 5);
    });
});

describe("readPptx: pictures cropped to a shape", () => {
    it("keeps the outline when it isn't a rectangle", () => {
        const pic = (id: number, prst: string) => `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="P${prst}"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId9"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${xfrm(0, 0, 200, 100)}<a:prstGeom prst="${prst}"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
        const bytes = zipSync({ ...unzipSync(handBuilt(pic(4, 'ellipse') + pic(5, 'rect'), {
            'ppt/slides/_rels/slide1.xml.rels': REL([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId9', 'image', '../media/image1.png']]),
        })), 'ppt/media/image1.png': PNG_1x1 });
        const items = read(bytes).deck.slides[0].items as PictureItem[];
        expect(items.find(i => i.name === 'Pellipse')!.geom).toEqual({ kind: 'preset', prst: 'ellipse' });
        expect(items.find(i => i.name === 'Prect')!.geom).toBeUndefined();
    });
    it("reads grayscale pictures", () => {
        const pic = `<p:pic><p:nvPicPr><p:cNvPr id="4" name="Grey"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId9"><a:grayscl/></a:blip><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${xfrm(0, 0, 200, 100)}</p:spPr></p:pic>`;
        const bytes = zipSync({ ...unzipSync(handBuilt(pic, {
            'ppt/slides/_rels/slide1.xml.rels': REL([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId9', 'image', '../media/image1.png']]),
        })), 'ppt/media/image1.png': PNG_1x1 });
        expect((read(bytes).deck.slides[0].items.find(i => i.name === 'Grey') as PictureItem).grayscale).toBe(true);
    });
});

describe("readPptx: table styles defined in the file", () => {
    const style = `<a:tblStyleLst ${NS} def="{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}"><a:tblStyle styleId="{AAAA0000-0000-0000-0000-000000000001}" styleName="Custom">`
        + `<a:wholeTbl><a:tcTxStyle><a:schemeClr val="dk1"/></a:tcTxStyle><a:tcStyle><a:tcBdr><a:insideH><a:ln w="12700"><a:solidFill><a:srgbClr val="00FF00"/></a:solidFill></a:ln></a:insideH></a:tcBdr><a:fill><a:solidFill><a:srgbClr val="EEEEEE"/></a:solidFill></a:fill></a:tcStyle></a:wholeTbl>`
        + `<a:band1H><a:tcStyle><a:fill><a:solidFill><a:srgbClr val="CCCCCC"/></a:solidFill></a:fill></a:tcStyle></a:band1H>`
        + `<a:firstRow><a:tcTxStyle b="on"><a:srgbClr val="FFFFFF"/></a:tcTxStyle><a:tcStyle><a:fill><a:solidFill><a:srgbClr val="C00000"/></a:solidFill></a:fill></a:tcStyle></a:firstRow>`
        + `</a:tblStyle></a:tblStyleLst>`;
    const cell = (t: string) => `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>${t}</a:t></a:r></a:p></a:txBody><a:tcPr/></a:tc>`;
    const row = (a: string) => `<a:tr h="${40 * 9525}">${cell(a)}${cell(a + '2')}</a:tr>`;
    const frame = `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="4" name="T"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="0" y="0"/><a:ext cx="${200 * 9525}" cy="${120 * 9525}"/></p:xfrm>`
        + `<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1" bandRow="1"><a:tableStyleId>{AAAA0000-0000-0000-0000-000000000001}</a:tableStyleId></a:tblPr>`
        + `<a:tblGrid><a:gridCol w="${100 * 9525}"/><a:gridCol w="${100 * 9525}"/></a:tblGrid>${row('h')}${row('a')}${row('b')}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
    const bytes = handBuilt(frame, {
        'ppt/_rels/presentation.xml.rels': REL([['rId2', 'slide', 'slides/slide1.xml'], ['rId3', 'tableStyles', 'tableStyles.xml']]),
        'ppt/tableStyles.xml': style,
    });
    // A styled table arrives as a table item; its exact drawing (the cells as shapes) is its fallback.
    const asGroup = (it: any): GroupItem => (it.kind === 'table' ? it.fallback : it);
    const cells = asGroup(read(bytes).deck.slides[0].items.find(i => i.name === 'T')).children as ShapeItem[];
    const fillOfRow = (ri: number) => (cells[ri * 2].fill as any).color.hex;
    it("layers whole table, bands and header as PowerPoint does", () => {
        expect(fillOfRow(0)).toBe('#c00000');   // header
        expect(fillOfRow(1)).toBe('#cccccc');   // first band
        expect(fillOfRow(2)).toBe('#eeeeee');   // second band falls back to the whole table
    });
    it("takes text colour, bold and rules from the style", () => {
        expect(cells[0].text!.paragraphs[0].runs[0]).toMatchObject({ bold: true, color: { hex: '#ffffff' } });
        expect(cells[2].text!.paragraphs[0].runs[0].bold).toBeUndefined();
        // insideH is the line BETWEEN rows: drawn as horizontal rules, with no outline around the cells.
        expect(cells[2].line).toBeNull();
        const rules = cells.filter((c: any) => c.kind === 'connector');
        expect(rules.length).toBeGreaterThan(0);
        expect(rules.every((c: any) => c.line.color.hex === '#00ff00' && Math.round(c.h) === 0)).toBe(true);
    });
    it("draws the table background under unfilled cells, and theme-line borders", () => {
        const themed = style.replace('styleName="Custom">', 'styleName="Custom"><a:tblBg><a:fillRef idx="1"><a:schemeClr val="accent2"/></a:fillRef></a:tblBg>')
            .replace(/<a:insideH>.*?<\/a:insideH>/, '<a:insideH><a:lnRef idx="1"><a:schemeClr val="accent1"/></a:lnRef></a:insideH>');
        const g = read(handBuilt(frame, {
            'ppt/_rels/presentation.xml.rels': REL([['rId2', 'slide', 'slides/slide1.xml'], ['rId3', 'tableStyles', 'tableStyles.xml']]),
            'ppt/tableStyles.xml': themed,
        })).deck.slides[0].items.find(i => i.name === 'T') as GroupItem;
        const [bg, ...rest] = g.children as ShapeItem[];
        expect(bg.name).toBe('T background');
        expect(bg.fill).toEqual({ kind: 'solid', color: { hex: '#ed7d31' } }); // theme fill 1 in accent2
        expect([bg.w, bg.h]).toEqual([200, 120]);
        const rules = rest.filter((c: any) => c.kind === 'connector');
        expect(rules[0].line).toMatchObject({ color: { hex: '#4472c4' } });   // theme line 1 in accent1
    });
});

describe("readPptx: SmartArt without a saved drawing", () => {
    it("keeps the diagram's text as an outline", () => {
        const frame = `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="4" name="D"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="0" y="0"/><a:ext cx="${300 * 9525}" cy="${200 * 9525}"/></p:xfrm>`
            + `<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/diagram"><dgm:relIds xmlns:dgm="http://schemas.openxmlformats.org/drawingml/2006/diagram" r:dm="rId5"/></a:graphicData></a:graphic></p:graphicFrame>`;
        const pt = (id: string, text: string) => `<dgm:pt modelId="${id}"><dgm:prSet/><dgm:spPr/><dgm:t><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>${text}</a:t></a:r></a:p></dgm:t></dgm:pt>`;
        const cxn = (src: string, dest: string, ord: number) => `<dgm:cxn modelId="c${dest}" srcId="${src}" destId="${dest}" srcOrd="${ord}" destOrd="0"/>`;
        const data = `<dgm:dataModel xmlns:dgm="http://schemas.openxmlformats.org/drawingml/2006/diagram" ${NS}><dgm:ptLst><dgm:pt modelId="0" type="doc"/>${pt('1', 'Plan')}${pt('2', 'Build')}${pt('3', 'Design')}`
            + `<dgm:pt modelId="9" type="sibTrans"/></dgm:ptLst><dgm:cxnLst>${cxn('0', '2', 1)}${cxn('0', '1', 0)}${cxn('1', '3', 0)}<dgm:cxn modelId="x" type="presOf" srcId="1" destId="9"/></dgm:cxnLst></dgm:dataModel>`;
        const { deck, warnings } = read(handBuilt(frame, {
            'ppt/slides/_rels/slide1.xml.rels': REL([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId5', 'diagramData', '../diagrams/data1.xml']]),
            'ppt/diagrams/data1.xml': data,
        }));
        const box = deck.slides[0].items.find(i => i.name === 'D') as ShapeItem;
        expect(box.text!.paragraphs.map(p => [p.runs[0].text, p.level, p.bullet ?? null])).toEqual([['Plan', 0, null], ['Design', 1, 'char'], ['Build', 0, null]]);
        expect(warnings.join(' ')).toContain('its text was imported as a list');
    });
});

describe("readPptx: speaker notes", () => {
    it("round-trips notes through our own writer, blank lines and XML-special characters included", () => {
        const notes = 'Open with the story.\n\nThen: costs < 5% & "falling".';
        const deck: Deck = { width: 960, height: 540, slides: [{ items: [], notes }, { items: [] }] };
        const { deck: back, warnings } = read(buildPptx(deck));
        expect(warnings).toEqual([]);
        expect(back.slides[0].notes).toBe(notes);
        expect(back.slides[1].notes).toBeUndefined();
    });

    it("reads a PowerPoint notes slide: body placeholder only, line breaks and fields kept", () => {
        const ph = (id: number, type: string, body: string) => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${type}"/><p:cNvSpPr/><p:nvPr><p:ph type="${type}" idx="${id}"/></p:nvPr></p:nvSpPr><p:spPr/>`
            + `<p:txBody><a:bodyPr/><a:lstStyle/>${body}</p:txBody></p:sp>`;
        const notesTree = `<p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide Image"/><p:cNvSpPr/><p:nvPr><p:ph type="sldImg"/></p:nvPr></p:nvSpPr><p:spPr/></p:sp>`
            + ph(3, 'body', '<a:p><a:r><a:t>First </a:t></a:r><a:r><a:rPr b="1"/><a:t>point</a:t></a:r><a:br/><a:r><a:t>same paragraph</a:t></a:r></a:p>'
                + '<a:p><a:pPr lvl="1"/><a:r><a:t>Slide </a:t></a:r><a:fld id="{1}" type="slidenum"><a:t>1</a:t></a:fld></a:p><a:p><a:endParaRPr/></a:p>')
            + ph(4, 'sldNum', '<a:p><a:fld id="{2}" type="slidenum"><a:t>1</a:t></a:fld></a:p>');
        const bytes = handBuilt('', {
            'ppt/slides/_rels/slide1.xml.rels': REL([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'notesSlide', '../notesSlides/notesSlide1.xml']]),
            'ppt/notesSlides/notesSlide1.xml': `<p:notes ${NS}><p:cSld>${tree(notesTree)}</p:cSld></p:notes>`,
        });
        const { deck } = read(bytes);
        // The trailing empty paragraph is dropped; the slide-number placeholder is not notes.
        expect(deck.slides[0].notes).toBe('First point\nsame paragraph\nSlide 1');
    });

    it("treats a notes slide with only an empty body as no notes", () => {
        const bytes = handBuilt('', {
            'ppt/slides/_rels/slide1.xml.rels': REL([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'notesSlide', '../notesSlides/notesSlide1.xml']]),
            'ppt/notesSlides/notesSlide1.xml': `<p:notes ${NS}><p:cSld>${tree('<p:sp><p:nvSpPr><p:cNvPr id="3" name="b"/><p:cNvSpPr/><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:p><a:endParaRPr/></a:p></p:txBody></p:sp>')}</p:cSld></p:notes>`,
        });
        expect(read(bytes).deck.slides[0].notes).toBeUndefined();
    });
});

describe("readPptx: links (hlinkClick)", () => {
    const box = (id: number, link: Deck['slides'][0]['items'][0]['link']): ShapeItem => ({ kind: 'shape', id, name: `b${id}`, x: 10 * id, y: 10, w: 50, h: 50,
        geom: { kind: 'preset', prst: 'rect' }, fill: { kind: 'solid', color: { hex: '#cccccc' } }, line: null, link });

    it("round-trips web, slide and show-action links through our writer", () => {
        const deck: Deck = { width: 960, height: 540, slides: [
            { key: 'yappy-a', items: [box(2, { kind: 'url', url: 'https://example.com/?a=1&b=2' }), box(3, { kind: 'slide', key: 'yappy-c' }), box(4, { kind: 'action', action: 'end' }),
                box(5, { kind: 'slide', key: 'not-in-deck' }), box(6, { kind: 'url', url: 'https://example.com/?a=1&b=2' })] },
            { key: 'yappy-b', items: [box(2, { kind: 'action', action: 'previous' })] },
            { key: 'yappy-c', items: [] },
        ] };
        const bytes = buildPptx(deck);
        const { deck: back, warnings } = read(bytes);
        expect(warnings).toEqual([]);
        const links = back.slides.map(s => s.items.map(i => i.link));
        expect(links[0][0]).toEqual({ kind: 'url', url: 'https://example.com/?a=1&b=2' });
        // Slide keys come back as part paths; the third slide is slide3.xml.
        expect(links[0][1]).toEqual({ kind: 'slide', key: 'ppt/slides/slide3.xml' });
        expect(back.slides[2].key).toBe('ppt/slides/slide3.xml');
        expect(links[0][2]).toEqual({ kind: 'action', action: 'end' });
        expect(links[0][3]).toBeUndefined();       // a slide that isn't in the deck: no link written
        expect(links[1][0]).toEqual({ kind: 'action', action: 'previous' });
        // One relationship per distinct web address.
        const rels = strFromU8(unzipSync(bytes)['ppt/slides/_rels/slide1.xml.rels']);
        expect(rels.match(/TargetMode="External"/g)!.length).toBe(1);
        expect(rels).toContain('Target="https://example.com/?a=1&amp;b=2"');
    });

    it("drops actions Yappy can't follow and unsafe web addresses", () => {
        const sp = (id: number, hlink: string) => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="s${id}">${hlink}</p:cNvPr><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(10, 10, 50, 50)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="FF0000"/></a:solidFill></p:spPr></p:sp>`;
        const bytes = handBuilt(sp(2, '<a:hlinkClick r:id="rId7"/>') + sp(3, '<a:hlinkClick r:id="" action="ppaction://program"/>')
            + sp(4, '<a:hlinkClick r:id="rId8"/>') + sp(5, '<a:hlinkClick r:id="" action="ppaction://hlinkshowjump?jump=lastslide"/>'), {
            'ppt/slides/_rels/slide1.xml.rels': `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
                + `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>`
                + `<Relationship Id="rId7" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="javascript:alert(1)" TargetMode="External"/>`
                + `<Relationship Id="rId8" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="mailto:a@b.c" TargetMode="External"/></Relationships>`,
        });
        // The test deck's master puts a logo bar on every slide; only the four shapes are under test.
        const links = read(bytes).deck.slides[0].items.filter(i => /^s\d/.test(i.name)).map(i => i.link);
        expect(links).toEqual([undefined, undefined, { kind: 'url', url: 'mailto:a@b.c' }, { kind: 'action', action: 'last' }]);
    });
});

describe("readPptx: show settings (hidden, auto-advance, sections, loop)", () => {
    it("round-trips through our writer", () => {
        const deck: Deck = { width: 960, height: 540, loop: true, slides: [
            { items: [], advanceAfterMs: 3000 },
            { items: [], hidden: true, section: 'Middle & end', transition: { kind: 'fade', durationMs: 500 }, advanceAfterMs: 1500 },
            { items: [] },
            { items: [], section: 'Appendix' },
        ] };
        const bytes = buildPptx(deck);
        const { deck: back, warnings } = read(bytes);
        expect(warnings).toEqual([]);
        expect(back.loop).toBe(true);
        expect(back.slides.map(s => !!s.hidden)).toEqual([false, true, false, false]);
        expect(back.slides.map(s => s.advanceAfterMs ?? null)).toEqual([3000, 1500, null, null]);
        // Slides before the first named section go into PowerPoint's Default Section.
        expect(back.slides.map(s => s.section ?? null)).toEqual(['Default Section', 'Middle & end', null, 'Appendix']);
        expect(back.slides[1].transition).toEqual({ kind: 'fade', durationMs: 500 });
        const files = unzipSync(bytes);
        const pres = strFromU8(files['ppt/presentation.xml']);
        // extLst is the presentation's last child, after defaultTextStyle.
        expect(pres.indexOf('p14:sectionLst')).toBeGreaterThan(pres.indexOf('defaultTextStyle'));
        for (const name of Object.keys(files).filter(n => n.endsWith('.xml'))) parseXml(strFromU8(files[name]));
    });

    it("writes none of it for a plain deck", () => {
        const files = unzipSync(buildPptx({ width: 960, height: 540, slides: [{ items: [] }] }));
        expect(strFromU8(files['ppt/presentation.xml'])).not.toContain('sectionLst');
        expect(strFromU8(files['ppt/presProps.xml'])).not.toContain('showPr');
        expect(strFromU8(files['ppt/slides/slide1.xml'])).not.toContain('show=');
        expect(strFromU8(files['ppt/slides/slide1.xml'])).not.toContain('transition');
    });
});

describe("readPptx: Morph transition", () => {
    it("round-trips Morph through our writer, with a fade for older readers", () => {
        const deck: Deck = { width: 960, height: 540, slides: [{ items: [] }, { items: [], transition: { kind: 'morph', durationMs: 2000 }, advanceAfterMs: 4000 }] };
        const bytes = buildPptx(deck);
        const { deck: back } = read(bytes);
        expect(back.slides[1].transition).toEqual({ kind: 'morph', durationMs: 2000 });
        expect(back.slides[1].advanceAfterMs).toBe(4000);
        const xml = strFromU8(unzipSync(bytes)['ppt/slides/slide2.xml']);
        parseXml(xml);
        expect(xml).toContain('<p159:morph option="byObject"/>');
        expect(xml).toContain('<mc:Fallback><p:transition spd="slow" advTm="4000"><p:fade/>');
    });
});

describe("readPptx: build animations (p:timing)", () => {
    const box = (id: number): ShapeItem => ({ kind: 'shape', id, name: `b${id}`, x: 100 * id, y: 100, w: 80, h: 80,
        geom: { kind: 'preset', prst: 'rect' }, fill: { kind: 'solid', color: { hex: '#cccccc' } }, line: null });
    const anims: Deck['slides'][0]['anims'] = [
        { target: 2, cls: 'entr', effect: 'fade', presetId: 10, subtype: 0, start: 'with', durationMs: 500, delayMs: 0 },
        { target: 3, cls: 'entr', effect: 'fly', presetId: 2, subtype: 8, dir: 'l', start: 'click', durationMs: 700, delayMs: 200 },
        { target: 4, cls: 'emph', effect: 'spin', presetId: 8, subtype: 0, start: 'after', durationMs: 1000, delayMs: 0, degrees: 180 },
        { target: 2, cls: 'exit', effect: 'zoom', presetId: 53, subtype: 16, start: 'click', durationMs: 400, delayMs: 0, repeat: 2 },
        { target: 3, cls: 'emph', effect: 'pulse', presetId: 26, subtype: 0, start: 'with', durationMs: 300, delayMs: 0, repeat: -1 },
    ];

    it("round-trips effects, order, starts, timing, sides and spins through our writer", () => {
        const bytes = buildPptx({ width: 960, height: 540, slides: [{ items: [box(2), box(3), box(4)], anims }] });
        const { deck, warnings } = read(bytes);
        expect(warnings).toEqual([]);
        expect(deck.slides[0].anims).toEqual(anims);
        const xml = strFromU8(unzipSync(bytes)['ppt/slides/slide1.xml']);
        parseXml(xml);
        // Schema order: transition, then timing; a build entry per animated shape and effect.
        expect(xml).toContain('<p:bldP spid="2" grpId="1" animBg="1"/>');
        const ids = [...xml.matchAll(/<p:cTn id="(\d+)"/g)].map(m => Number(m[1]));
        expect(ids).toEqual(ids.map((_, i) => i + 1));          // node ids unique and in document order
    });

    it("writes nothing for a slide without animations", () => {
        const xml = strFromU8(unzipSync(buildPptx({ width: 960, height: 540, slides: [{ items: [box(2)] }] }))['ppt/slides/slide1.xml']);
        expect(xml).not.toContain('p:timing');
    });
});

describe("readPptx: data charts (c:chartSpace)", () => {
    const chartItem = (chart: any) => ({ kind: 'chart', id: 2, name: 'Chart 1', x: 100, y: 100, w: 600, h: 400, chart }) as any;
    const sample = { categories: ['Q1', 'Q2', 'Q3'], series: [{ name: 'North & co', values: [1.5, null, 3] }, { name: 'South', values: [2, 4, 1], color: '#ff0000' }],
        title: 'Sales <2026>', legend: 'right', dataLabels: true, gridlines: true, yMin: 0, yMax: 5 };

    it("round-trips every kind, with data, gaps, colours, title and options", () => {
        for (const kind of ['column', 'bar', 'line', 'area', 'pie', 'doughnut'] as const) {
            const stacked = kind === 'column' || kind === 'area';
            const spec = { ...sample, kind, ...(stacked && { stacked: true }) };
            const bytes = buildPptx({ width: 960, height: 540, slides: [{ items: [chartItem(spec)] }] });
            const { deck, warnings } = read(bytes);
            expect(warnings).toEqual([]);
            const it = deck.slides[0].items[0] as any;
            expect(it.kind).toBe('chart');
            expect([it.x, it.y, it.w, it.h]).toEqual([100, 100, 600, 400]);
            const c = it.chart;
            expect(c.kind).toBe(kind);
            expect(c.categories).toEqual(['Q1', 'Q2', 'Q3']);
            const round = kind === 'pie' || kind === 'doughnut';
            expect(c.series.map((s: any) => s.name)).toEqual(round ? ['North & co'] : ['North & co', 'South']);
            expect(c.series[0].values).toEqual([1.5, null, 3]);
            if (!round) expect(c.series[1].color).toBe('#ff0000');
            expect([c.title, c.legend, c.dataLabels, !!c.stacked]).toEqual(['Sales <2026>', 'right', true, stacked]);
            if (!round) expect([c.yMin, c.yMax, c.gridlines]).toEqual([0, 5, true]);
        }
    });

    it("writes a chart part, its workbook and the content types; every part parses", () => {
        const bytes = buildPptx({ width: 960, height: 540, slides: [{ items: [chartItem({ ...sample, kind: 'column' })] }] });
        const files = unzipSync(bytes);
        expect(Object.keys(files)).toEqual(expect.arrayContaining(['ppt/charts/chart1.xml', 'ppt/charts/_rels/chart1.xml.rels', 'ppt/embeddings/Microsoft_Excel_Worksheet1.xlsx']));
        const ct = strFromU8(files['[Content_Types].xml']);
        expect(ct).toContain('Extension="xlsx"');
        expect(ct).toContain('PartName="/ppt/charts/chart1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"');
        for (const name of Object.keys(files).filter(n => n.endsWith('.xml') || n.endsWith('.rels'))) parseXml(strFromU8(files[name]));
        // The workbook holds the same data: names across row 1, categories down column A.
        const book = unzipSync(files['ppt/embeddings/Microsoft_Excel_Worksheet1.xlsx']);
        const sheet = strFromU8(book['xl/worksheets/sheet1.xml']);
        parseXml(sheet);
        expect(sheet).toContain('<c r="B1" t="inlineStr"><is><t>North &amp; co</t></is></c>');
        expect(sheet).toContain('<c r="A4" t="inlineStr"><is><t>Q3</t></is></c>');
        expect(sheet).toContain('<c r="C3"><v>4</v></c>');
        expect(sheet).not.toContain('r="B3"');                    // the gap stays empty
    });

    it("leaves charts it can't draw (surface) as the labelled frame", () => {
        const bytes = buildPptx({ width: 960, height: 540, slides: [{ items: [chartItem({ ...sample, kind: 'column' })] }] });
        const files = unzipSync(bytes);
        files['ppt/charts/chart1.xml'] = strToU8(strFromU8(files['ppt/charts/chart1.xml']).replace(/<c:barChart>.*<\/c:barChart>/s, '<c:surfaceChart><c:wireframe val="0"/></c:surfaceChart>'));
        const { deck, warnings } = read(zipSync(files));
        expect(deck.slides[0].items[0].kind).toBe('shape');
        expect(warnings.join(' ')).toContain('placeholder');
    });

    /** Write a spec, read it back: the chart, and the warnings. */
    const roundTrip = (spec: any) => {
        const { deck, warnings } = read(buildPptx({ width: 960, height: 540, slides: [{ items: [chartItem(spec)] }] }));
        return { c: (deck.slides[0].items[0] as any).chart, warnings, kind: deck.slides[0].items[0].kind };
    };

    it("round-trips scatter (X values, lines, smooth), bubble (sizes), radar, filled radar and stock", () => {
        const sc = roundTrip({ kind: 'scatter', lines: true, smooth: true, categories: ['0.5', '2', '7.25'], series: [{ name: 'a', values: [1, null, 3], color: '#ff0000' }, { name: 'b', values: [4, 5, 6] }], legend: 'right', yMin: -2, yMax: 9, gridlines: false });
        expect(sc.warnings).toEqual([]);
        // The Y range and gridlines come from the vertical value axis, not the X axis.
        expect([sc.c.yMin, sc.c.yMax, sc.c.gridlines]).toEqual([-2, 9, false]);
        expect(sc.c).toEqual(expect.objectContaining({ kind: 'scatter', lines: true, smooth: true, categories: ['0.5', '2', '7.25'] }));
        expect(sc.c.series.map((s: any) => s.values)).toEqual([[1, null, 3], [4, 5, 6]]);
        expect(sc.c.series[0].color).toBe('#ff0000');
        expect(roundTrip({ kind: 'scatter', categories: ['1', '2'], series: [{ name: 'a', values: [1, 2] }] }).c.lines).toBeUndefined();

        const bu = roundTrip({ kind: 'bubble', categories: ['1', '2', '3'], series: [{ name: 'a', values: [1, 2, 3], sizes: [10, null, 30] }, { name: 'b', values: [3, 2, 1], sizes: [5, 5, 5] }] });
        expect(bu.warnings).toEqual([]);
        expect(bu.c.kind).toBe('bubble');
        expect(bu.c.series.map((s: any) => s.sizes)).toEqual([[10, null, 30], [5, 5, 5]]);
        expect(bu.c.series[1].values).toEqual([3, 2, 1]);

        for (const kind of ['radar', 'filledRadar'] as const) {
            const r = roundTrip({ kind, categories: ['a', 'b', 'c'], series: [{ name: 's', values: [1, 2, 3] }], gridlines: true });
            expect([r.warnings, r.c.kind, r.c.categories, r.c.series[0].values]).toEqual([[], kind, ['a', 'b', 'c'], [1, 2, 3]]);
        }

        const ohlc = [{ name: 'Open', values: [10, 14] }, { name: 'High', values: [15, 16] }, { name: 'Low', values: [8, 9] }, { name: 'Close', values: [14, 10] }];
        const st = roundTrip({ kind: 'stock', categories: ['Mon', 'Tue'], series: ohlc });
        expect([st.warnings, st.c.kind, st.c.series.map((s: any) => s.name)]).toEqual([[], 'stock', ['Open', 'High', 'Low', 'Close']]);
        expect(st.c.series[3].values).toEqual([14, 10]);
    });

    it("writes the plot each kind needs, valid for PowerPoint", () => {
        const xml = (spec: any) => strFromU8(unzipSync(buildPptx({ width: 960, height: 540, slides: [{ items: [chartItem(spec)] }] }))['ppt/charts/chart1.xml']);
        const sc = xml({ kind: 'scatter', categories: ['1', '2'], series: [{ name: 'a', values: [1, 2] }] });
        parseXml(sc);
        expect(sc).toMatch(/<c:scatterChart><c:scatterStyle val="lineMarker"\/>/);
        expect(sc).toContain('<c:xVal><c:numRef>');
        expect(sc).toContain('<c:yVal><c:numRef>');
        expect((sc.match(/<c:valAx>/g) ?? []).length).toBe(2);          // X and Y are both value axes
        expect(sc).toContain('<a:ln><a:noFill/></a:ln>');                // markers only: no line
        // Text in the X column: PowerPoint numbers the points, so it's written as text.
        expect(xml({ kind: 'scatter', categories: ['a', 'b'], series: [{ name: 's', values: [1, 2] }] })).toContain('<c:xVal><c:strRef>');
        const bu = xml({ kind: 'bubble', categories: ['1', '2'], series: [{ name: 'a', values: [1, 2], sizes: [3, 4] }] });
        parseXml(bu);
        expect(bu).toContain('<c:bubbleSize><c:numRef><c:f>Sheet1!$C$2:$C$3</c:f>');
        const ra = xml({ kind: 'filledRadar', categories: ['a', 'b', 'c'], series: [{ name: 's', values: [1, 2, 3] }] });
        parseXml(ra);
        expect(ra).toContain('<c:radarChart><c:radarStyle val="filled"/>');
        const st = xml({ kind: 'stock', categories: ['a', 'b'], series: ['O', 'H', 'L', 'C'].map(name => ({ name, values: [1, 2] })) });
        parseXml(st);
        expect(st).toContain('<c:hiLowLines>');
        expect(st).toContain('<c:upDownBars>');
        // A stock chart PowerPoint can't open (it needs 3 or 4 series) goes as a line chart.
        expect(xml({ kind: 'stock', categories: ['a'], series: [{ name: 'x', values: [1] }, { name: 'y', values: [2] }] })).toContain('<c:lineChart>');
    });

    it("bubble workbook: X down column A, then each series' Y and size", () => {
        const files = unzipSync(buildPptx({ width: 960, height: 540, slides: [{ items: [chartItem({ kind: 'bubble', categories: ['1.5', '2'], series: [{ name: 'a', values: [7, 8], sizes: [3, 4] }] })] }] }));
        const sheet = strFromU8(unzipSync(files['ppt/embeddings/Microsoft_Excel_Worksheet1.xlsx'])['xl/worksheets/sheet1.xml']);
        expect(sheet).toContain('<c r="A2"><v>1.5</v></c>');          // a number, not text
        expect(sheet).toContain('<c r="B2"><v>7</v></c>');
        expect(sheet).toContain('<c r="C3"><v>4</v></c>');
    });

    /** A chart part as PowerPoint writes it, with this plot area. */
    const authored = (plot: string) => {
        const bytes = buildPptx({ width: 960, height: 540, slides: [{ items: [chartItem({ ...sample, kind: 'column' })] }] });
        const files = unzipSync(bytes);
        files['ppt/charts/chart1.xml'] = strToU8(strFromU8(files['ppt/charts/chart1.xml']).replace(/<c:barChart>.*<\/c:barChart>/s, plot));
        const { deck, warnings } = read(zipSync(files));
        return { c: (deck.slides[0].items[0] as any).chart, warnings };
    };
    const nums = (vals: (number | string)[], fmt = 'General') => `<c:numRef><c:f>x</c:f><c:numCache><c:formatCode>${fmt}</c:formatCode><c:ptCount val="${vals.length}"/>`
        + vals.map((v, i) => `<c:pt idx="${i}"><c:v>${v}</c:v></c:pt>`).join('') + '</c:numCache></c:numRef>';
    const ser = (i: number, inner: string, extra = '') => `<c:ser><c:idx val="${i}"/><c:order val="${i}"/><c:tx><c:v>S${i}</c:v></c:tx>${extra}${inner}</c:ser>`;

    it("reads PowerPoint's own scatter: markers-only series have no line, a marker colour", () => {
        const { c, warnings } = authored('<c:scatterChart><c:scatterStyle val="lineMarker"/><c:varyColors val="0"/>'
            + ser(0, `<c:xVal>${nums([1, 2, 3])}</c:xVal><c:yVal>${nums([4, 5, 6])}</c:yVal><c:smooth val="0"/>`,
                '<c:spPr><a:ln w="19050"><a:noFill/></a:ln></c:spPr><c:marker><c:symbol val="circle"/><c:spPr><a:solidFill><a:srgbClr val="00AA00"/></a:solidFill></c:spPr></c:marker>')
            + '</c:scatterChart>');
        expect(warnings).toEqual([]);
        expect(c).toEqual(expect.objectContaining({ kind: 'scatter', categories: ['1', '2', '3'] }));
        expect(c.lines).toBeUndefined();
        expect(c.series[0].color).toBe('#00aa00');
    });

    it("stacks scatter series with their own X values into one X column, losing no point, and says so", () => {
        const { c, warnings } = authored('<c:scatterChart><c:scatterStyle val="lineMarker"/>'
            + ser(0, `<c:xVal>${nums([1, 1, 2])}</c:xVal><c:yVal>${nums([10, 15, 20])}</c:yVal>`)
            + ser(1, `<c:xVal>${nums([3, 2])}</c:xVal><c:yVal>${nums([30, 40])}</c:yVal>`) + '</c:scatterChart>');
        // Two points at x = 1 both survive; series 2 keeps its own order (3 before 2).
        expect(c.categories).toEqual(['1', '1', '2', '3', '2']);
        expect(c.series.map((s: any) => s.values)).toEqual([[10, 15, 20, null, null], [null, null, null, 30, 40]]);
        expect(warnings.join(' ')).toContain('X values');
    });

    it("dates on the category axis read as dates, not day numbers", () => {
        const { c } = authored('<c:stockChart>'
            + ['O', 'H', 'L', 'C'].map((_, i) => ser(i, `<c:cat>${nums([45658, 45659], 'm/d/yyyy')}</c:cat><c:val>${nums([1 + i, 2 + i])}</c:val>`)).join('')
            + '<c:hiLowLines/><c:upDownBars><c:gapWidth val="150"/><c:upBars/><c:downBars/></c:upDownBars></c:stockChart>');
        expect(c.kind).toBe('stock');
        expect(c.categories).toEqual(['1/1/2025', '1/2/2025']);
        const d = authored('<c:barChart><c:barDir val="col"/>' + ser(0, `<c:cat>${nums([45658], 'd-mmm-yy')}</c:cat><c:val>${nums([1])}</c:val>`) + '</c:barChart>');
        expect(d.c.categories).toEqual(['1-Jan-25']);
    });

    it("round-trips 100% stacking and combination charts (series type, secondary axis)", () => {
        const pct = roundTrip({ kind: 'column', stacked: true, percent: true, categories: ['a', 'b'], series: [{ name: 's', values: [1, 2] }, { name: 't', values: [3, 4] }] });
        expect([pct.warnings, pct.c.stacked, pct.c.percent]).toEqual([[], true, true]);
        const combo = roundTrip({ kind: 'column', stacked: true, categories: ['a', 'b'], series: [
            { name: 'units', values: [10, 20] }, { name: 'more', values: [1, 2] },
            { name: 'rate', values: [0.1, 0.2], kind: 'line', secondary: true }, { name: 'area', values: [5, 6], kind: 'area' }] });
        expect(combo.warnings).toEqual([]);
        expect(combo.c.kind).toBe('column');
        expect(combo.c.stacked).toBe(true);
        // Series come back in their order, each with its type and axis.
        expect(combo.c.series.map((s: any) => [s.name, s.kind ?? '-', !!s.secondary])).toEqual([
            ['units', '-', false], ['more', '-', false], ['rate', 'line', true], ['area', 'area', false]]);
        expect(combo.c.series[2].values).toEqual([0.1, 0.2]);
    });

    it("writes one plot group per type and axis, with a secondary axis pair", () => {
        const files = unzipSync(buildPptx({ width: 960, height: 540, slides: [{ items: [chartItem({ kind: 'column', categories: ['a'], series: [
            { name: 'u', values: [1] }, { name: 'r', values: [2], kind: 'line', secondary: true }] })] }] }));
        const xml = strFromU8(files['ppt/charts/chart1.xml']);
        parseXml(xml);
        expect(xml).toContain('<c:barChart>');
        expect(xml).toContain('<c:lineChart>');
        expect((xml.match(/<c:valAx>/g) ?? []).length).toBe(2);
        expect((xml.match(/<c:catAx>/g) ?? []).length).toBe(2);
        expect(xml).toMatch(/<c:valAx><c:axId val="500000004"\/>.*?<c:axPos val="r"\/>.*?<c:crosses val="max"\/>/s);
        // Series indices stay unique across the groups (PowerPoint repairs the file otherwise).
        expect([...xml.matchAll(/<c:idx val="(\d+)"\/><c:order/g)].map(m => m[1])).toEqual(['0', '1']);
        const pct = strFromU8(unzipSync(buildPptx({ width: 960, height: 540, slides: [{ items: [chartItem({ kind: 'bar', stacked: true, percent: true, categories: ['a'], series: [{ name: 'u', values: [1] }] })] }] }))['ppt/charts/chart1.xml']);
        expect(pct).toContain('<c:grouping val="percentStacked"/>');
        expect(pct).toContain('<c:numFmt formatCode="0%" sourceLinked="0"/>');
    });

    it("reads PowerPoint's combination chart: a line on its own axis over columns; drops a type it can't combine", () => {
        const plotArea = (groups: string) => {
            const files = unzipSync(buildPptx({ width: 960, height: 540, slides: [{ items: [chartItem({ ...sample, kind: 'column' })] }] }));
            files['ppt/charts/chart1.xml'] = strToU8(strFromU8(files['ppt/charts/chart1.xml']).replace(/<c:plotArea>.*<\/c:plotArea>/s, `<c:plotArea><c:layout/>${groups}`
                + '<c:catAx><c:axId val="1"/><c:axPos val="b"/><c:crossAx val="2"/></c:catAx><c:valAx><c:axId val="2"/><c:axPos val="l"/><c:crossAx val="1"/></c:valAx>'
                + '<c:catAx><c:axId val="3"/><c:delete val="1"/><c:axPos val="b"/><c:crossAx val="4"/></c:catAx><c:valAx><c:axId val="4"/><c:axPos val="r"/><c:crossAx val="3"/><c:crosses val="max"/></c:valAx></c:plotArea>'));
            const { deck, warnings } = read(zipSync(files));
            return { c: (deck.slides[0].items[0] as any).chart, warnings };
        };
        const cat = `<c:cat><c:strRef><c:f>x</c:f><c:strCache><c:ptCount val="2"/><c:pt idx="0"><c:v>a</c:v></c:pt><c:pt idx="1"><c:v>b</c:v></c:pt></c:strCache></c:strRef></c:cat>`;
        const { c, warnings } = plotArea(
            `<c:barChart><c:barDir val="col"/><c:grouping val="percentStacked"/>${ser(0, `${cat}<c:val>${nums([1, 2])}</c:val>`)}<c:axId val="1"/><c:axId val="2"/></c:barChart>`
            + `<c:lineChart><c:grouping val="standard"/>${ser(1, `${cat}<c:val>${nums([7, 8])}</c:val>`)}<c:axId val="3"/><c:axId val="4"/></c:lineChart>`);
        expect(warnings).toEqual([]);
        expect([c.kind, c.stacked, c.percent]).toEqual(['column', true, true]);
        expect(c.series.map((s: any) => [s.kind ?? '-', !!s.secondary, s.values])).toEqual([['-', false, [1, 2]], ['line', true, [7, 8]]]);

        const dropped = plotArea(`<c:areaChart>${ser(0, `${cat}<c:val>${nums([1, 2])}</c:val>`)}<c:axId val="1"/><c:axId val="2"/></c:areaChart>`
            + `<c:scatterChart><c:scatterStyle val="lineMarker"/>${ser(1, `<c:xVal>${nums([1, 2])}</c:xVal><c:yVal>${nums([3, 4])}</c:yVal>`)}<c:axId val="1"/><c:axId val="2"/></c:scatterChart>`);
        // The range is the primary axis's, even when the secondary axis comes first in the file.
        const files = unzipSync(buildPptx({ width: 960, height: 540, slides: [{ items: [chartItem({ ...sample, kind: 'column' })] }] }));
        files['ppt/charts/chart1.xml'] = strToU8(strFromU8(files['ppt/charts/chart1.xml']).replace(/<c:plotArea>.*<\/c:plotArea>/s, '<c:plotArea><c:layout/>'
            + `<c:barChart><c:barDir val="col"/>${ser(0, `${cat}<c:val>${nums([1, 2])}</c:val>`)}<c:axId val="1"/><c:axId val="2"/></c:barChart>`
            + `<c:lineChart>${ser(1, `${cat}<c:val>${nums([50, 90])}</c:val>`)}<c:axId val="3"/><c:axId val="4"/></c:lineChart>`
            + '<c:valAx><c:axId val="4"/><c:scaling><c:max val="99"/></c:scaling><c:axPos val="r"/><c:crossAx val="3"/></c:valAx>'
            + '<c:catAx><c:axId val="1"/><c:crossAx val="2"/></c:catAx><c:valAx><c:axId val="2"/><c:scaling><c:max val="10"/></c:scaling><c:axPos val="l"/><c:crossAx val="1"/></c:valAx>'
            + '<c:catAx><c:axId val="3"/><c:delete val="1"/><c:crossAx val="4"/></c:catAx></c:plotArea>'));
        const ordered = (read(zipSync(files)).deck.slides[0].items[0] as any).chart;
        expect([ordered.yMax, ordered.series[1].secondary]).toEqual([10, true]);

        expect(dropped.c.kind).toBe('area');
        expect(dropped.c.series.length).toBe(1);
        expect(dropped.warnings.join(' ')).toContain('scatter');
    });
});

describe("tables: written as a:tbl, read back cell for cell", () => {
    const line = { width: 1, color: { hex: '#94a3b8' } };
    const edges = { l: line, r: line, t: line, b: line };
    const txt = (text: string, bold?: boolean) => ({ paragraphs: [{ runs: [{ text }], align: 'ctr' as const }], anchor: 'ctr' as const,
        insets: { l: 6, t: 2, r: 6, b: 2 }, wrap: true, defaults: { size: 16, font: 'Inter', color: { hex: '#111111' }, bold } });
    const table = {
        kind: 'table', id: 3, name: 'Prices', x: 100, y: 80, w: 300, h: 120, cols: [100, 120, 80], firstRow: true, bandRow: true,
        rows: [
            { h: 40, cells: [{ text: txt('Plan', true), fill: { kind: 'solid', color: { hex: '#1e3a8a' } }, borders: edges, gridSpan: 2 },
                { fill: { kind: 'none' }, borders: edges, hMerge: true },
                { text: txt('Price', true), fill: { kind: 'solid', color: { hex: '#1e3a8a' } }, borders: edges }] },
            { h: 40, cells: ['a', 'b', 'c'].map(t => ({ text: txt(t), fill: { kind: 'none' }, borders: edges })) },
            { h: 40, cells: ['d', 'e', 'f'].map(t => ({ text: txt(t), fill: { kind: 'solid', color: { hex: '#eef2ff' } }, borders: edges })) },
        ],
    } as any;
    const bytes = buildPptx({ width: 960, height: 540, slides: [{ items: [table] }] });

    it("writes a graphic frame with the grid, spans, margins and lines PowerPoint expects", () => {
        const xml = strFromU8(unzipSync(bytes)['ppt/slides/slide1.xml']);
        expect(xml).toContain('<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1" bandRow="1"><a:tableStyleId>{2D5ABB26-0587-4C30-8999-92F81FD0307C}</a:tableStyleId>');
        expect(xml.match(/<a:gridCol w="(\d+)"\/>/g)!.length).toBe(3);
        expect(xml).toContain('<a:tc gridSpan="2">');
        expect(xml).toContain('<a:tc hMerge="1">');
        // tcPr children in schema order: lines L, R, T, B, then the fill.
        expect(xml).toMatch(/<a:tcPr marL="\d+" marR="\d+" marT="\d+" marB="\d+" anchor="ctr"><a:lnL [^>]*>.*?<\/a:lnL><a:lnR [^>]*>.*?<\/a:lnR><a:lnT [^>]*>.*?<\/a:lnT><a:lnB [^>]*>.*?<\/a:lnB><a:solidFill>/);
        expect(parseXml(xml).getElementsByTagName('parsererror').length).toBe(0);
    });

    it("reads back as a table with the same cells, sizes and flags", () => {
        const it = read(bytes).deck.slides[0].items[0] as any;
        expect(it.kind).toBe('table');
        expect(it).toMatchObject({ x: 100, y: 80, firstRow: true, bandRow: true });
        expect(it.cols.map((v: number) => Math.round(v))).toEqual([100, 120, 80]);
        expect(it.rows.map((r: any) => Math.round(r.h))).toEqual([40, 40, 40]);
        expect(it.rows[0].cells[0]).toMatchObject({ gridSpan: 2, fill: { kind: 'solid', color: { hex: '#1e3a8a' } } });
        expect(it.rows[0].cells[1].hMerge).toBe(true);
        expect(it.rows[0].cells[0].text.paragraphs[0].runs[0]).toMatchObject({ text: 'Plan', bold: true });
        expect(it.rows[2].cells[1].text.paragraphs[0].runs[0].text).toBe('e');
        expect(it.rows[1].cells[2].borders.r).toMatchObject({ color: { hex: '#94a3b8' } });
        expect(it.fallback.kind).toBe('group');
    });
});

describe("wipe, cover, uncover (pull) and split transitions", () => {
    const ts = [
        { kind: 'wipe', dir: 'r', durationMs: 700 },
        { kind: 'cover', dir: 'u', durationMs: 500 },
        { kind: 'pull', dir: 'd', durationMs: 800 },
        { kind: 'split', orient: 'vert', inward: true, durationMs: 600 },
        { kind: 'split', orient: 'horz', durationMs: 600 },
    ] as const;
    const bytes = buildPptx({ width: 960, height: 540, slides: ts.map(transition => ({ items: [], transition: { ...transition } })) } as Deck);
    it("writes PowerPoint's own elements", () => {
        const files = unzipSync(bytes);
        const slide = (n: number) => strFromU8(files[`ppt/slides/slide${n}.xml`]);
        expect(slide(1)).toContain('<p:wipe dir="r"/>');
        expect(slide(2)).toContain('<p:cover dir="u"/>');
        expect(slide(3)).toContain('<p:pull dir="d"/>');
        expect(slide(4)).toContain('<p:split orient="vert" dir="in"/>');
        expect(slide(5)).toContain('<p:split orient="horz" dir="out"/>');
    });
    it("reads each back as itself, not as a push", () => {
        expect(read(bytes).deck.slides.map(s => s.transition)).toEqual(ts.map(t => ({ ...t })));
    });
    it("takes a diagonal cover's horizontal part", () => {
        const files = unzipSync(bytes);
        files['ppt/slides/slide2.xml'] = strToU8(strFromU8(files['ppt/slides/slide2.xml']).replaceAll('<p:cover dir="u"/>', '<p:cover dir="rd"/>'));
        expect(read(zipSync(files)).deck.slides[1].transition).toMatchObject({ kind: 'cover', dir: 'r' });
    });
});

describe("shrink text on overflow (a:normAutofit)", () => {
    const body = (shrink?: number) => ({ paragraphs: [{ runs: [{ text: 'Lots of text', size: 40 }] }], anchor: 't' as const,
        insets: { l: 4, t: 4, r: 4, b: 4 }, wrap: true, ...(shrink !== undefined && { shrink }) });
    const deck = (shrink?: number) => ({ width: 960, height: 540, slides: [{ items: [{ kind: 'shape', id: 2, name: 'T', x: 10, y: 10, w: 300, h: 100,
        textBox: true, geom: { kind: 'preset', prst: 'rect' }, fill: { kind: 'none' }, line: null, text: body(shrink) }] }] }) as Deck;
    it("writes full sizes with the scale PowerPoint applies, and reads both back", () => {
        const bytes = buildPptx(deck(0.5));
        expect(strFromU8(unzipSync(bytes)['ppt/slides/slide1.xml'])).toContain('<a:normAutofit fontScale="50000"/>');
        const t = (read(bytes).deck.slides[0].items[0] as ShapeItem).text!;
        expect(t.shrink).toBe(1);                              // the flag; the scale is now in the size
        expect(t.paragraphs[0].runs[0].size).toBeCloseTo(20, 1);
    });
    it("writes a bare normAutofit when it fits, and noAutofit when it is off", () => {
        expect(strFromU8(unzipSync(buildPptx(deck(1)))['ppt/slides/slide1.xml'])).toContain('<a:normAutofit/>');
        const off = buildPptx(deck());
        expect(strFromU8(unzipSync(off)['ppt/slides/slide1.xml'])).toContain('<a:noAutofit/>');
        expect((read(off).deck.slides[0].items[0] as ShapeItem).text!.shrink).toBeUndefined();
    });
});

describe("alt text and decorative on every kind of object", () => {
    const shape = (o: object) => ({ kind: 'shape', id: 2, name: 'S', x: 10, y: 10, w: 100, h: 50, geom: { kind: 'preset', prst: 'rect' },
        fill: { kind: 'solid', color: { hex: '#ff0000' } }, line: null, ...o }) as any;
    const chart = { kind: 'chart', id: 3, name: 'C', x: 200, y: 10, w: 300, h: 200, descr: 'Sales doubled, Q1 to Q4',
        chart: { kind: 'column', categories: ['Q1', 'Q4'], series: [{ name: 'Sales', values: [1, 2] }] } } as any;
    const bytes = buildPptx({ width: 960, height: 540, slides: [{ items: [shape({ descr: 'A red "stop" box' }), chart, shape({ id: 4, name: 'Border', decorative: true })] }] });

    it("writes descr and PowerPoint's decorative extension on the object", () => {
        const xml = strFromU8(unzipSync(bytes)['ppt/slides/slide1.xml']);
        expect(xml).toContain('descr="A red &quot;stop&quot; box"');
        expect(xml).toContain('descr="Sales doubled, Q1 to Q4"');
        expect(xml).toMatch(/<p:cNvPr id="4" name="Border"><a:extLst><a:ext uri="\{C183D7F6-B498-43B3-948B-1728B52AA6E4\}"><adec:decorative [^>]*val="1"\/>/);
        expect(parseXml(xml).getElementsByTagName('parsererror').length).toBe(0);
    });
    it("reads them back", () => {
        const items = read(bytes).deck.slides[0].items;
        expect(items.map(i => [i.kind, i.descr, i.decorative])).toEqual([
            ['shape', 'A red "stop" box', undefined], ['chart', 'Sales doubled, Q1 to Q4', undefined], ['shape', undefined, true]]);
    });
});

describe("table layout: merges and row heights", () => {
    const tc = (t: string, attrs = '') => `<a:tc${attrs}><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr sz="1800"/><a:t>${t}</a:t></a:r></a:p></a:txBody><a:tcPr marT="0" marB="0"/></a:tc>`;
    const tbl = (rows: string, cols = [100, 100, 100]) => `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="4" name="T"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="0" y="0"/><a:ext cx="${300 * 9525}" cy="${60 * 9525}"/></p:xfrm>`
        + `<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr><a:tableStyleId>{2D5ABB26-0587-4C30-8999-92F81FD0307C}</a:tableStyleId></a:tblPr>`
        + `<a:tblGrid>${cols.map(w => `<a:gridCol w="${w * 9525}"/>`).join('')}</a:tblGrid>${rows}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
    const tr = (h: number, cells: string) => `<a:tr h="${h * 9525}">${cells}</a:tr>`;
    const cellsOf = (xml: string) => {
        const it = read(handBuilt(xml)).deck.slides[0].items.find(i => i.name === 'T') as any;
        return ((it.kind === 'table' ? it.fallback : it) as GroupItem).children as ShapeItem[];
    };
    const at = (c: ShapeItem) => [Math.round(c.x), Math.round(c.y), Math.round(c.w), Math.round(c.h), c.text!.paragraphs[0].runs[0].text];

    it("puts the cell after a merged pair in the third column, not past the table", () => {
        const cells = cellsOf(tbl(tr(30, tc('AB', ' gridSpan="2"') + tc('', ' hMerge="1"') + tc('C')) + tr(30, tc('1') + tc('2') + tc('3'))));
        expect(at(cells[0])).toEqual([0, 0, 200, 30, 'AB']);
        expect(at(cells[1])).toEqual([200, 0, 100, 30, 'C']);
    });
    it("copes with a writer that leaves the hMerge placeholders out", () => {
        const cells = cellsOf(tbl(tr(30, tc('AB', ' gridSpan="2"') + tc('C'))));
        expect(at(cells[1])).toEqual([200, 0, 100, 30, 'C']);
    });
    it("grows a row stored too short (even 0) to fit its text", () => {
        const cells = cellsOf(tbl(tr(0, tc('x') + tc('y') + tc('z')) + tr(30, tc('1') + tc('2') + tc('3'))));
        expect(cells[0].h).toBeGreaterThan(20);              // one 18pt line, no margins
        expect(cells[3].y).toBeCloseTo(cells[0].h, 5);       // the next row starts below it
    });
    it("makes a cell spanning rows as tall as the rows it covers", () => {
        const cells = cellsOf(tbl(tr(30, tc('tall', ' rowSpan="2"') + tc('b') + tc('c')) + tr(50, tc('', ' vMerge="1"') + tc('e') + tc('f'))));
        expect(Math.round(cells[0].h)).toBe(80);
    });
});

describe("built-in table styles the file doesn't define", () => {
    const tc = (t: string) => `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>${t}</a:t></a:r></a:p></a:txBody><a:tcPr/></a:tc>`;
    const table = (styleId: string, flags = 'firstRow="1" bandRow="1"') => `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="4" name="T"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="0" y="0"/><a:ext cx="${200 * 9525}" cy="${90 * 9525}"/></p:xfrm>`
        + `<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr ${flags}><a:tableStyleId>${styleId}</a:tableStyleId></a:tblPr>`
        + `<a:tblGrid><a:gridCol w="${100 * 9525}"/><a:gridCol w="${100 * 9525}"/></a:tblGrid>`
        + ['h', 'a', 'b'].map(r => `<a:tr h="${30 * 9525}">${tc(r + '1')}${tc(r + '2')}</a:tr>`).join('') + `</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
    const read1 = (styleId: string) => {
        const it = read(handBuilt(table(styleId))).deck.slides[0].items.find(i => i.name === 'T') as any;
        return ((it.kind === 'table' ? it.fallback : it) as GroupItem).children as any[];
    };
    const fillHex = (c: any) => c.fill.kind === 'solid' ? c.fill.color.hex : 'none';

    it("Medium Style 2 (no accent): a dark header and tinted, banded rows", () => {
        const cells = read1('{073A0DAA-6AF3-43AB-8588-CEC1D06C72B9}').filter(c => c.kind === 'shape');
        expect(fillHex(cells[0])).toBe('#000000');
        expect(cells[0].text.paragraphs[0].runs[0]).toMatchObject({ bold: true, color: { hex: '#ffffff' } });
        expect(fillHex(cells[2])).not.toBe(fillHex(cells[4]));   // banded
        expect(cells[2].line).toMatchObject({ color: { hex: '#ffffff' } });
    });
    it("Light Style 1 – Accent 1: rules above, under the header and below; no fill on the header", () => {
        const all = read1('{3B4B98B0-60AC-42C2-AFA5-B58CD77FA1E5}');
        const cells = all.filter(c => c.kind === 'shape'), rules = all.filter(c => c.kind === 'connector');
        expect(fillHex(cells[0])).toBe('none');
        expect(cells[0].text.paragraphs[0].runs[0].bold).toBe(true);
        expect(fillHex(cells[2])).toBe('#4472c4');                 // the band (accent 1 at 20 % alpha)
        expect(cells[2].fill.color.alpha).toBeCloseTo(0.2, 2);
        const ys = [...new Set(rules.map((r: any) => Math.round(r.y)))].sort((a, b) => a - b);
        const bottom = Math.round(cells[cells.length - 1].y + cells[cells.length - 1].h);
        expect(ys).toEqual([0, Math.round(cells[0].h), bottom]);   // top, under the header, bottom
        expect(rules.every((r: any) => Math.round(r.h) === 0 && r.line.color.hex === '#4472c4')).toBe(true);
    });
    it("No Style, Table Grid: thin lines in the text colour", () => {
        const cells = read1('{5940675A-B579-460E-94D1-54222C63F5DA}').filter(c => c.kind === 'shape');
        expect(cells[0].line).toMatchObject({ color: { hex: '#000000' } });
        expect(fillHex(cells[0])).toBe('none');
    });
    it("an unknown style id still comes in plain", () => {
        const cells = read1('{00000000-0000-0000-0000-000000000000}').filter(c => c.kind === 'shape');
        expect(fillHex(cells[0])).toBe('none');
    });
});

describe("vertical text", () => {
    const sp = (vert: string) => `<p:sp><p:nvSpPr><p:cNvPr id="5" name="V"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(10, 10, 100, 300)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="4472C4"/></a:solidFill></p:spPr>`
        + `<p:txBody><a:bodyPr vert="${vert}"/><a:lstStyle/><a:p><a:r><a:t>Turned</a:t></a:r></a:p></p:txBody></p:sp>`;
    it("reads a shape's text direction", () => {
        const v = (x: string) => (read(handBuilt(sp(x))).deck.slides[0].items.find(i => i.name === 'V') as ShapeItem).text!.vert;
        expect([v('vert'), v('vert270'), v('wordArtVert'), v('eaVert'), v('horz')]).toEqual(['vert', 'vert270', 'stacked', 'vert', undefined]);
    });
    it("reads a table cell's direction from its tcPr, and grows the row to fit stacked letters", () => {
        const cell = (vert: string, t: string) => `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr sz="1800"/><a:t>${t}</a:t></a:r></a:p></a:txBody><a:tcPr${vert ? ` vert="${vert}"` : ''}/></a:tc>`;
        const xml = `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="4" name="T"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="0" y="0"/><a:ext cx="${200 * 9525}" cy="${40 * 9525}"/></p:xfrm>`
            + `<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr/><a:tblGrid><a:gridCol w="${100 * 9525}"/><a:gridCol w="${100 * 9525}"/></a:tblGrid>`
            + `<a:tr h="${40 * 9525}">${cell('wordArtVert', 'Stacked')}${cell('', 'flat')}</a:tr></a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
        const it = read(handBuilt(xml)).deck.slides[0].items.find(i => i.name === 'T') as any;
        const cells = (it.kind === 'table' ? it.fallback : it).children as ShapeItem[];
        expect(cells[0].text!.vert).toBe('stacked');
        expect(cells[1].text!.vert).toBeUndefined();
        expect(cells[0].h).toBeGreaterThan(7 * 24);               // seven letters, one under another
    });
});

describe("embedded objects (OLE) come in as their preview picture", () => {
    const MC = 'xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"';
    const frameXml = (gdInner: string) => `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="9" name="Object 3" descr="Revenue sheet"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr>`
        + `<p:xfrm><a:off x="${100 * 9525}" y="${50 * 9525}"/><a:ext cx="${200 * 9525}" cy="${100 * 9525}"/></p:xfrm>`
        + `<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/presentationml/2006/ole">${gdInner}</a:graphicData></a:graphic></p:graphicFrame>`;
    const fallbackPic = (spPrExtra = '') => `<p:pic><p:nvPicPr><p:cNvPr id="0" name="Object 3"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rIdImg"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>`
        + `<p:spPr>${xfrm(100, 50, 200, 100)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>${spPrExtra}</p:spPr></p:pic>`;
    const modern = (spPrExtra = '') => `<mc:AlternateContent ${MC}><mc:Choice xmlns:v="urn:schemas-microsoft-com:vml" Requires="v"><p:oleObj name="Worksheet" r:id="rIdOle" progId="Excel.Sheet.12"><p:embed/></p:oleObj></mc:Choice>`
        + `<mc:Fallback><p:oleObj name="Worksheet" r:id="rIdOle" progId="Excel.Sheet.12"><p:embed/>${fallbackPic(spPrExtra)}</p:oleObj></mc:Fallback></mc:AlternateContent>`;
    const rels = REL([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rIdImg', 'image', '../media/image1.png'], ['rIdOle', 'oleObject', '../embeddings/oleObject1.bin'], ['rIdVml', 'vmlDrawing', '../drawings/vmlDrawing1.vml']]);
    const obj = (d: Deck) => d.slides[0].items.find(i => i.name === 'Object 3')!;
    const build = (tree: string, extra: Record<string, Uint8Array> = {}) => zipSync({
        ...unzipSync(handBuilt(tree, { 'ppt/slides/_rels/slide1.xml.rels': rels })),
        'ppt/media/image1.png': PNG_1x1, 'ppt/embeddings/oleObject1.bin': new Uint8Array(16), ...extra,
    });

    it("PowerPoint 2010+: the fallback p:pic, placed at the frame, with alt text and a warning", () => {
        const { deck, warnings } = read(build(frameXml(modern())));
        const p = obj(deck) as PictureItem;
        expect(p.kind).toBe('picture');
        expect([p.x, p.y, p.w, p.h]).toEqual([100, 50, 200, 100]);
        expect(p.media.ext).toBe('png');
        expect(p.descr).toBe('Revenue sheet');
        expect(warnings.some(w => w.includes('Excel.Sheet.12') && w.includes('preview picture'))).toBe(true);
        expect(warnings.some(w => w.includes('placeholder frame'))).toBe(false);
    });
    it("keeps the fallback picture's fill and outline behind and around the preview", () => {
        const { deck } = read(build(frameXml(modern('<a:solidFill><a:srgbClr val="FFFF00"/></a:solidFill><a:ln w="19050"><a:solidFill><a:srgbClr val="FF0000"/></a:solidFill></a:ln>'))));
        const g = obj(deck) as GroupItem;
        expect(g.kind).toBe('group');
        expect(g.descr).toBe('Revenue sheet');
        const [back, pic] = g.children as [ShapeItem, PictureItem];
        expect(back.fill).toEqual({ kind: 'solid', color: { hex: '#ffff00' } });
        expect(back.line).toMatchObject({ width: 2, color: { hex: '#ff0000' } });
        expect(pic.kind).toBe('picture');
        expect([pic.x, pic.y, pic.w, pic.h]).toEqual([100, 50, 200, 100]);
    });
    it("PowerPoint 2007: the v:imagedata of the VML shape named by spid", () => {
        const vml = `<xml xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"><v:shape id="_x0000_s1000"><v:imagedata o:relid="rId2"/></v:shape>`
            + `<v:shape id="_x0000_s2050"><v:imagedata o:relid="rId1"/></v:shape></xml>`;
        const vmlRels = REL([['rId1', 'image', '../media/image1.png'], ['rId2', 'image', '../media/missing.png']]);
        const tree = frameXml(`<p:oleObj spid="_x0000_s2050" name="Slide" r:id="rIdOle" progId="PowerPoint.Slide.8"><p:embed/></p:oleObj>`);
        const { deck } = read(build(tree, { 'ppt/drawings/vmlDrawing1.vml': strToU8(vml), 'ppt/drawings/_rels/vmlDrawing1.vml.rels': strToU8(vmlRels) }));
        const p = obj(deck) as PictureItem;
        expect(p.kind).toBe('picture');
        expect(p.media.ext).toBe('png');
        // The same drawing linked as Microsoft's legacyDrawing relationship.
        const legacy = zipSync({ ...unzipSync(build(tree, { 'ppt/drawings/vmlDrawing1.vml': strToU8(vml), 'ppt/drawings/_rels/vmlDrawing1.vml.rels': strToU8(vmlRels) })),
            'ppt/slides/_rels/slide1.xml.rels': strToU8(rels.replace('relationships/vmlDrawing', 'relationships/legacyDrawing')) });
        expect(obj(read(legacy).deck).kind).toBe('picture');
    });
    it("with no readable preview it stays the labelled placeholder", () => {
        const { deck, warnings } = read(build(frameXml(`<p:oleObj spid="_x0000_s9" name="X" r:id="rIdOle" progId="Visio.Drawing.15"><p:embed/></p:oleObj>`)));
        expect((obj(deck) as ShapeItem).kind).toBe('shape');
        expect(warnings.some(w => w.includes('placeholder frame'))).toBe(true);
    });
});

describe("video and audio clips", () => {
    const P14 = '<p:extLst><p:ext uri="{DAA4B4D4-6D71-4841-9C94-3DE7FCFB9230}"><p14:media xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" r:embed="rIdM"/></p:ext></p:extLst>';
    const clipPic = (id: number, name: string, nvPr: string, crop = '') => `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="${name}"><a:hlinkClick r:id="" action="ppaction://media"/></p:cNvPr><p:cNvPicPr/><p:nvPr>${nvPr}</p:nvPr></p:nvPicPr>`
        + `<p:blipFill><a:blip r:embed="rIdImg"/>${crop}<a:stretch/></p:blipFill><p:spPr>${xfrm(10, 20, 320, 180)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
    // PowerPoint's own timing for "Start: Automatically", "Loop until Stopped", mute, plus its click-to-pause sequence.
    const timing = (spid: number, tag = 'video', media = ' vol="80000" mute="1"', ctn = ' repeatCount="indefinite"', auto = true) =>
        `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>`
        + (auto ? `<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst><p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst><p:par><p:cTn id="4" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>`
            + `<p:par><p:cTn id="5" presetID="1" presetClass="mediacall" presetSubtype="0" fill="hold" nodeType="afterEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:cmd type="call" cmd="playFrom(0.0)"><p:cBhvr><p:cTn id="6" dur="4000" fill="hold"/><p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl></p:cBhvr></p:cmd></p:childTnLst></p:cTn></p:par>`
            + `</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:seq>` : '')
        + `<p:${tag}><p:cMediaNode${media}><p:cTn id="7"${ctn} fill="hold" display="0"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl></p:cMediaNode></p:${tag}>`
        + `<p:seq concurrent="1" nextAc="seek"><p:cTn id="8" restart="whenNotActive" fill="hold" evtFilter="cancelBubble" nodeType="interactiveSeq"><p:stCondLst><p:cond evt="onClick" delay="0"><p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl></p:cond></p:stCondLst><p:childTnLst><p:par><p:cTn id="9" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>`
        + `<p:par><p:cTn id="11" presetID="2" presetClass="mediacall" presetSubtype="0" fill="hold" nodeType="clickEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:cmd type="call" cmd="togglePause"><p:cBhvr><p:cTn id="12" dur="1" fill="hold"/><p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl></p:cBhvr></p:cmd></p:childTnLst></p:cTn></p:par>`
        + `</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>`;
    const CLIP = new Uint8Array([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70]); // the start of an MP4
    const deckWith = (tree: string, timingXml: string, rels: [string, string, string][], files: Record<string, Uint8Array>) => {
        const base = unzipSync(handBuilt(tree, { 'ppt/slides/_rels/slide1.xml.rels': REL([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rIdImg', 'image', '../media/image1.png'], ...rels]) }));
        const slide = strFromU8(base['ppt/slides/slide1.xml']).replace('</p:sld>', `${timingXml}</p:sld>`);
        let relsXml = strFromU8(base['ppt/slides/_rels/slide1.xml.rels']);
        // The p14 media relationship is in Microsoft's namespace, not ECMA's.
        relsXml = relsXml.replace(/Type="http:\/\/schemas\.openxmlformats\.org\/officeDocument\/2006\/relationships\/media2007"/, 'Type="http://schemas.microsoft.com/office/2007/relationships/media"');
        return zipSync({ ...base, 'ppt/slides/slide1.xml': strToU8(slide), 'ppt/slides/_rels/slide1.xml.rels': strToU8(relsXml), 'ppt/media/image1.png': PNG_1x1, ...files });
    };
    const media = (d: Deck) => d.slides[0].items.filter(i => i.kind === 'media') as any[];

    it("reads an embedded video with its poster, crop, autoplay, loop and mute, and warns about none of it", () => {
        const tree = clipPic(4, 'Clip', `<a:videoFile r:link="rIdV"/>${P14}`, '<a:srcRect l="25000" r="25000"/>');
        const bytes = deckWith(tree, timing(4), [['rIdV', 'video', '../media/media1.mp4'], ['rIdM', 'media2007', '../media/media1.mp4']], { 'ppt/media/media1.mp4': CLIP });
        const { deck, warnings } = read(bytes);
        const [m] = media(deck);
        expect(m).toMatchObject({ kind: 'media', name: 'Clip', audio: false, autoplay: true, loop: true, muted: true, x: 10, y: 20, w: 320, h: 180 });
        expect(m.file.ext).toBe('mp4');
        expect(Array.from(m.file.bytes)).toEqual(Array.from(CLIP));
        expect(m.poster.ext).toBe('png');
        expect(m.crop).toEqual({ l: 0.25, t: 0, r: 0.25, b: 0 });
        expect(warnings).toEqual([]);
    });
    it("reads audio that starts on a click (no main sequence): not autoplay, not looped", () => {
        const tree = clipPic(5, 'tada', `<a:audioFile r:link="rIdA"/>${P14}`);
        const bytes = deckWith(tree, timing(5, 'audio', ' vol="80000"', '', false), [['rIdA', 'audio', '../media/media1.wav'], ['rIdM', 'media2007', '../media/media1.wav']], { 'ppt/media/media1.wav': new Uint8Array(8) });
        const { deck, warnings } = read(bytes);
        const [m] = media(deck);
        expect(m).toMatchObject({ audio: true, file: { ext: 'wav' } });
        expect(m.autoplay).toBeUndefined();
        expect(m.loop).toBeUndefined();
        expect(warnings).toEqual([]);
    });
    it("keeps a web link, and warns about a link to someone's disk", () => {
        const web = clipPic(4, 'Web', '<a:videoFile r:link="rIdV"/>') + clipPic(6, 'Local', '<a:videoFile r:link="rIdL"/>');
        const rels = REL([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rIdImg', 'image', '../media/image1.png'], ['rIdV', 'video', 'https://example.com/a.mp4'], ['rIdL', 'video', 'file:///C:/clips/b.wmv']])
            .replace(/(Target="(https|file)[^"]*")/g, '$1 TargetMode="External"');
        const bytes = zipSync({ ...unzipSync(handBuilt(web, { 'ppt/slides/_rels/slide1.xml.rels': rels })), 'ppt/media/image1.png': PNG_1x1 });
        const { deck, warnings } = read(bytes);
        const [a, b] = media(deck);
        expect(a).toMatchObject({ name: 'Web', file: null, url: 'https://example.com/a.mp4' });
        expect(b).toMatchObject({ name: 'Local', file: null });
        expect(b.url).toBeUndefined();
        expect(warnings).toEqual(['Video "Local" is linked to a file on another computer; only its picture was imported.']);
    });
    it("round-trips through our writer: files, links, autoplay, loop, mute and audio", () => {
        const clip = (id: number, extra: object) => ({ kind: 'media', id, name: `C${id}`, x: 10 * id, y: 10, w: 160, h: 90, poster: { bytes: PNG_1x1, ext: 'png' }, file: null, audio: false, ...extra }) as any;
        const deck: Deck = { width: 960, height: 540, slides: [{ items: [
            clip(2, { file: { bytes: CLIP, ext: 'mp4' }, autoplay: true, loop: true, muted: true }),
            clip(3, { audio: true, file: { bytes: new Uint8Array([1, 2, 3]), ext: 'm4a' } }),
            clip(4, { url: 'https://example.com/v.webm' }),
            { kind: 'shape', id: 5, name: 'Box', x: 0, y: 300, w: 100, h: 50, geom: { kind: 'preset', prst: 'rect' }, fill: { kind: 'solid', color: { hex: '#ff0000' } }, line: null },
        ], anims: [{ target: 5, cls: 'entr', effect: 'fade', presetId: 10, subtype: 0, start: 'click', durationMs: 500, delayMs: 0 }] }] };
        const out = buildPptx(deck);
        const back = read(out);
        expect(back.warnings).toEqual([]);
        const [a, b, c] = media(back.deck);
        expect(a).toMatchObject({ audio: false, autoplay: true, loop: true, muted: true, file: { ext: 'mp4' } });
        expect(Array.from(a.file.bytes)).toEqual(Array.from(CLIP));
        expect(b).toMatchObject({ audio: true, file: { ext: 'm4a' } });
        expect(b.autoplay).toBeUndefined();
        expect(c).toMatchObject({ file: null, url: 'https://example.com/v.webm' });
        // The build animation still reads back after the clip's play command in the same timing tree.
        expect(back.deck.slides[0].anims?.map(x => x.target)).toEqual([5]);
        // Content types and relationships PowerPoint needs.
        const files = unzipSync(out);
        const ct = strFromU8(files['[Content_Types].xml']);
        expect(ct).toContain('Extension="mp4" ContentType="video/mp4"');
        expect(ct).toContain('Extension="m4a" ContentType="audio/mp4"');
        const rels = strFromU8(files['ppt/slides/_rels/slide1.xml.rels']);
        expect(rels).toContain('http://schemas.microsoft.com/office/2007/relationships/media');
        expect(rels).toMatch(/relationships\/video" Target="https:\/\/example\.com\/v\.webm" TargetMode="External"/);
    });
});

describe("Office 2016 charts (chartEx) are drawn from their cached data", () => {
    /** A deck whose chart is a chartEx part, inside mc:AlternateContent with a fallback shape, as PowerPoint saves it. */
    const deckWith = (chartEx: string) => {
        const files = unzipSync(buildPptx({ width: 960, height: 540, slides: [{ items: [{ kind: 'chart', id: 2, name: 'Sales', x: 100, y: 50, w: 600, h: 400,
            chart: { kind: 'column', categories: ['a'], series: [{ name: 's', values: [1] }] } } as any] }] }));
        const slide = strFromU8(files['ppt/slides/slide1.xml']).replace(/<p:graphicFrame>.*<\/p:graphicFrame>/s, frame => {
            const cx = frame.replace(/<a:graphicData uri="[^"]*">.*<\/a:graphicData>/s,
                '<a:graphicData uri="http://schemas.microsoft.com/office/drawing/2014/chartex"><cx:chart xmlns:cx="http://schemas.microsoft.com/office/drawing/2014/chartex" r:id="rId2"/></a:graphicData>');
            return '<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006">'
                + `<mc:Choice xmlns:cx1="http://schemas.microsoft.com/office/drawing/2015/9/8/chartex" Requires="cx1">${cx}</mc:Choice>`
                + '<mc:Fallback><p:sp><p:nvSpPr><p:cNvPr id="2" name="Fallback picture"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="952500" y="476250"/><a:ext cx="5715000" cy="3810000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="CCCCCC"/></a:solidFill></p:spPr></p:sp></mc:Fallback>'
                + '</mc:AlternateContent>';
        });
        files['ppt/slides/slide1.xml'] = strToU8(slide);
        const rels = strFromU8(files['ppt/slides/_rels/slide1.xml.rels']);
        const rid = /Id="(rId\d+)"[^>]*charts\/chart1\.xml/.exec(rels)?.[1] ?? /charts\/chart1\.xml"[^>]*Id="(rId\d+)"/.exec(rels)?.[1];
        files['ppt/slides/slide1.xml'] = strToU8(slide.replace('r:id="rId2"', `r:id="${rid}"`));
        files['ppt/charts/chart1.xml'] = strToU8(chartEx);
        const { deck, warnings } = read(zipSync(files));
        return { it: deck.slides[0].items[0] as any, warnings };
    };
    const cx = (layout: string, data: string, layoutPr = '') => '<?xml version="1.0" encoding="UTF-8"?><cx:chartSpace xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:cx="http://schemas.microsoft.com/office/drawing/2014/chartex">'
        + `<cx:chartData><cx:data id="0">${data}</cx:data></cx:chartData><cx:chart><cx:title><cx:tx><cx:txData><cx:v>Cash</cx:v></cx:txData></cx:tx><cx:txPr><a:p><a:r><a:t>Cash</a:t></a:r></a:p></cx:txPr></cx:title>`
        + `<cx:plotArea><cx:plotAreaRegion><cx:series layoutId="${layout}"><cx:dataLabels pos="outEnd"><cx:visibility value="1"/></cx:dataLabels><cx:dataId val="0"/><cx:layoutPr>${layoutPr}</cx:layoutPr></cx:series></cx:plotAreaRegion></cx:plotArea><cx:legend pos="t"/></cx:chart></cx:chartSpace>`;
    const cats = '<cx:strDim type="cat"><cx:f>S!A1:A3</cx:f><cx:lvl ptCount="3"><cx:pt idx="0">Start</cx:pt><cx:pt idx="1">Spend</cx:pt><cx:pt idx="2">End</cx:pt></cx:lvl></cx:strDim>';
    const vals = '<cx:numDim type="val"><cx:f>S!B1:B3</cx:f><cx:lvl ptCount="3" formatCode="General"><cx:pt idx="0">100</cx:pt><cx:pt idx="1">-30</cx:pt><cx:pt idx="2">70</cx:pt></cx:lvl></cx:numDim>';

    it("a waterfall comes in as a group of shapes where the frame was, its data in the alt text", () => {
        const { it, warnings } = deckWith(cx('waterfall', cats + vals, '<cx:subtotals><cx:idx val="0"/><cx:idx val="2"/></cx:subtotals>'));
        expect(warnings).toEqual([]);
        expect(it.kind).toBe('group');
        expect([it.x, it.y, it.w, it.h]).toEqual([100, 50, 600, 400]);
        expect(it.descr).toBe('Waterfall chart: Cash. Start 100, Spend -30, End 70');
        const texts = it.children.filter((c: any) => c.text).map((c: any) => c.text.paragraphs[0].runs[0].text);
        expect(texts).toEqual(expect.arrayContaining(['Cash', 'Start', 'Spend', 'End', 'Increase']));
        expect(texts.filter((t: string) => t === 'Cash').length).toBe(1);   // the title once
        for (const c of it.children) { expect(c.x).toBeGreaterThanOrEqual(100 - 1); expect(c.x + c.w).toBeLessThanOrEqual(700 + 1); }
    });
    it("a region map, or a chart saved without its values (Excel keeps them in the sheet), keeps PowerPoint's picture", () => {
        expect(deckWith(cx('regionMap', cats + vals)).it.name).toBe('Fallback picture');
        const noCache = '<cx:numDim type="val"><cx:f>_xlchart.v1.0</cx:f></cx:numDim>';
        expect(deckWith(cx('funnel', noCache)).it.name).toBe('Fallback picture');
    });
});

describe("readPptx: superscript and subscript", () => {
    const deck: Deck = {
        width: 1920, height: 1080,
        slides: [{ items: [
            { kind: 'shape', id: 2, name: 'Formula', x: 100, y: 100, w: 400, h: 100, geom: { kind: 'preset', prst: 'rect' }, fill: null, line: null,
              text: { paragraphs: [{ runs: [{ text: 'E=mc' }, { text: '2', script: 'super' }, { text: ' H' }, { text: '2', script: 'sub' }, { text: 'O' }] }],
                      anchor: 'ctr', insets: { l: 0, t: 0, r: 0, b: 0 }, wrap: true, defaults: { size: 24 } } },
        ] }],
    };
    const bytes = buildPptx(deck);
    it("writes PowerPoint's baseline attribute (+30% / −25%)", () => {
        const xml = strFromU8(unzipSync(bytes)['ppt/slides/slide1.xml']);
        expect(xml).toContain('baseline="30000"');
        expect(xml).toContain('baseline="-25000"');
    });
    it("reads it back as script", () => {
        const runs = (read(bytes).deck.slides[0].items[0] as ShapeItem).text!.paragraphs[0].runs;
        expect(runs.map(r => r.script ?? null)).toEqual([null, 'super', null, 'sub', null]);
    });
});

describe("readPptx: All Caps", () => {
    const deck: Deck = {
        width: 1920, height: 1080,
        slides: [{ items: [
            { kind: 'shape', id: 2, name: 'Title', x: 100, y: 100, w: 400, h: 100, geom: { kind: 'preset', prst: 'rect' }, fill: null, line: null,
              text: { paragraphs: [{ runs: [{ text: 'Quarterly results' }] }], anchor: 'ctr', insets: { l: 0, t: 0, r: 0, b: 0 }, wrap: true, defaults: { size: 24, caps: true } } },
        ] }],
    };
    const bytes = buildPptx(deck);
    it("writes cap=\"all\" with the text as typed, and reads it back", () => {
        const xml = strFromU8(unzipSync(bytes)['ppt/slides/slide1.xml']);
        expect(xml).toContain('cap="all"');
        expect(xml).toContain('>Quarterly results<');
        const run = (read(bytes).deck.slides[0].items[0] as ShapeItem).text!.paragraphs[0].runs[0];
        expect(run.caps).toBe(true);
    });
});

describe("readPptx: Small Caps", () => {
    it("writes cap=\"small\" and reads it back as small caps, not all caps", () => {
        const deck: Deck = { width: 1920, height: 1080, slides: [{ items: [
            { kind: 'shape', id: 2, name: 'Title', x: 100, y: 100, w: 400, h: 100, geom: { kind: 'preset', prst: 'rect' }, fill: null, line: null,
              text: { paragraphs: [{ runs: [{ text: 'Annual Report' }] }], anchor: 'ctr', insets: { l: 0, t: 0, r: 0, b: 0 }, wrap: true, defaults: { size: 24, smallCaps: true } } },
        ] }] };
        const bytes = buildPptx(deck);
        const xml = strFromU8(unzipSync(bytes)['ppt/slides/slide1.xml']);
        expect(xml).toContain('cap="small"');
        expect(xml).not.toContain('cap="all"');
        const run = (read(bytes).deck.slides[0].items[0] as ShapeItem).text!.paragraphs[0].runs[0];
        expect(run.smallCaps).toBe(true);
        expect(run.caps).toBeFalsy();
    });
});

describe("buildPptx: first-line indent and space after on a plain paragraph", () => {
    it("writes indent on the paragraph and spcAft", () => {
        const deck: Deck = { width: 1920, height: 1080, slides: [{ items: [
            { kind: 'shape', id: 2, name: 'Body', x: 0, y: 0, w: 400, h: 200, geom: { kind: 'preset', prst: 'rect' }, fill: null, line: null,
              text: { paragraphs: [{ runs: [{ text: 'One' }], indent: 20, spaceAfter: 12 }, { runs: [{ text: 'Two' }], indent: 20 }],
                      anchor: 't', insets: { l: 0, t: 0, r: 0, b: 0 }, wrap: true, defaults: { size: 20 } } },
        ] }] };
        const xml = strFromU8(unzipSync(buildPptx(deck))['ppt/slides/slide1.xml']);
        expect(xml).toContain(`indent="${20 * 9525}"`);
        expect(xml).toContain('<a:spcAft><a:spcPts val="900"/></a:spcAft>');   // 12px = 9pt
    });
});

describe("readPptx: underline styles and highlight", () => {
    const deck: Deck = {
        width: 1920, height: 1080,
        slides: [{ items: [
            { kind: 'shape', id: 2, name: 'Note', x: 100, y: 100, w: 400, h: 100, geom: { kind: 'preset', prst: 'rect' }, fill: null, line: null,
              text: { paragraphs: [{ runs: [
                  { text: 'a', underline: true }, { text: 'b', underline: true, underlineStyle: 'double' },
                  { text: 'c', underline: true, underlineStyle: 'wavy' }, { text: 'd', underline: true, underlineStyle: 'dotted' },
                  { text: 'e', underline: true, underlineStyle: 'dashed' }, { text: 'f', highlight: { hex: '#FFFF00' } },
              ] }], anchor: 'ctr', insets: { l: 0, t: 0, r: 0, b: 0 }, wrap: true, defaults: { size: 24 } } },
        ] }],
    };
    const bytes = buildPptx(deck);
    it("writes u= kinds and a:highlight (before the typefaces, as the schema orders them)", () => {
        const xml = strFromU8(unzipSync(bytes)['ppt/slides/slide1.xml']);
        for (const u of ['sng', 'dbl', 'wavy', 'dotted', 'dash']) expect(xml).toContain(`u="${u}"`);
        expect(xml).toMatch(/<a:highlight><a:srgbClr val="FFFF00"\/><\/a:highlight>/);
    });
    it("reads them back", () => {
        const runs = (read(bytes).deck.slides[0].items[0] as ShapeItem).text!.paragraphs[0].runs;
        expect(runs.map(r => r.underlineStyle ?? null)).toEqual([null, 'double', 'wavy', 'dotted', 'dashed', null]);
        expect(runs[5].highlight?.hex.toUpperCase()).toBe('#FFFF00');
        expect(runs[5].underline).toBeUndefined();
    });
});
