/**
 * .pptx bytes → the neutral Deck model (see deck.ts). Pure apart from the XML parser, which is
 * injected (the browser's DOMParser by default; tests pass @xmldom/xmldom), so this unit-tests
 * under bun.
 *
 * What it resolves, so the Deck is self-contained and needs no PowerPoint semantics downstream:
 * - the package chain: presentation → slide → layout → master → theme (relationships, not paths);
 * - theme colours through the colour map, with every DrawingML colour modifier;
 * - placeholder inheritance: position, geometry, fill/line and text styles from the layout and
 *   master placeholder the slide's placeholder matches, then the master's title/body/other styles;
 * - `p:style` references into the theme's fill/line/font matrices;
 * - group transforms (child space → slide space);
 * - custom geometry, evaluated to paths at the shape's size;
 * - the master's and layout's own artwork (logos, bars), drawn under the slide's.
 *
 * The algorithms follow DeckCraft's reader (crates/pptx/src/read.rs, read/*.rs, model/src/resolve.rs
 * and color/src/lib.rs; MIT/Apache): placeholder matching, the level-style chain and the colour
 * modifier formulas. Limits follow it too (zip entries and sizes, group depth, shapes per slide):
 * a hostile or broken file yields what could be read plus warnings, never an exception past
 * `readPptx`'s own "not a presentation" error.
 */
import { unzipSync, strFromU8 } from 'fflate';
import type { Deck, Slide, Item, MediaItem, Paint, Color, Line, TextBody, Paragraph, TextRun, Geometry, Media, Transition, ArrowEnd, ShapeItem, GroupItem, DeckLink, DeckAnim, TableItem, TableCell } from './deck';
import { effectOf, sideOf } from './anim-map';
import { builtinTableStyleXml } from './builtin-table-styles';
import type { ChartSpec, ChartSeries, ChartKind } from '../chart/chart-layout';
import { canCombine } from '../chart/chart-layout';
import { layoutChartex, chartexSummary, type ChartexSpec, type ChartexKind } from '../chart/chartex-layout';
import { chartOpsGroup } from './chartex-items';
import { EMU_PER_PX, EMU_PER_PT } from './ooxml';
import { geometryPathsPx, textRectPx, type GeomDef } from './guides';

// ── Limits ──────────────────────────────────────────────────────────────────────────────────
const MAX_ENTRIES = 50_000;
const MAX_PART_BYTES = 256 * 1024 * 1024;
const MAX_TOTAL_BYTES = 1024 * 1024 * 1024;
const MAX_SLIDES = 10_000;
const MAX_GROUP_DEPTH = 32;
const MAX_SHAPES_PER_SLIDE = 20_000;

export interface ReadOptions {
    parseXml?: (xml: string) => Document;
}
export interface ReadResult { deck: Deck; warnings: string[] }

// ── XML helpers (namespace-agnostic: everything is matched on localName) ───────────────────
type El = Element;
const kids = (el: El | null | undefined, name?: string): El[] => {
    if (!el) return [];
    const out: El[] = [];
    for (let n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 1 && (!name || (n as El).localName === name)) out.push(n as El);
    }
    return out;
};
const kid = (el: El | null | undefined, name: string): El | null => {
    if (!el) return null;
    for (let n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 1 && (n as El).localName === name) return n as El;
    return null;
};
const path = (el: El | null | undefined, ...names: string[]): El | null => {
    let cur: El | null | undefined = el;
    for (const n of names) cur = kid(cur, n);
    return cur ?? null;
};
const attr = (el: El | null | undefined, name: string): string | null => {
    if (!el) return null;
    const v = el.getAttribute(name);
    if (v !== null && v !== '') return v;
    // Prefixed attributes (r:embed, p14:dur) under whatever prefix the file used.
    const local = name.includes(':') ? name.split(':')[1] : name;
    for (let i = 0; i < (el.attributes?.length ?? 0); i++) {
        const a = el.attributes[i];
        if (a.localName === local && (name.includes(':') || !a.name.includes(':'))) return a.value;
    }
    return null;
};
const num = (el: El | null | undefined, name: string, dflt = 0): number => {
    const v = attr(el, name);
    const n = v === null ? NaN : Number(v);
    return Number.isFinite(n) ? n : dflt;
};
const bool = (el: El | null | undefined, name: string): boolean | undefined => {
    const v = attr(el, name);
    return v === null ? undefined : v === '1' || v === 'true' || v === 'on';
};
const px = (emu: number) => emu / EMU_PER_PX;

/** Namespaces whose markup inside an `mc:Choice` this reader handles (p14 transition durations, a14/a16 extras). */
const UNDERSTOOD = new Set(['p14', 'a14', 'a16']);

/**
 * `mc:AlternateContent` → the branch we understand: the Choice when every namespace it requires is
 * one we read (that is where PowerPoint puts a transition's exact `p14:dur`), else the Fallback,
 * which exists for exactly such readers.
 */
function resolveMc(el: El): El[] {
    if (el.localName !== 'AlternateContent') return [el];
    const fb = kid(el, 'Fallback');
    for (const ch of kids(el, 'Choice')) {
        const req = (attr(ch, 'Requires') || '').split(/\s+/).filter(Boolean);
        if (req.every(r => UNDERSTOOD.has(r))) return kids(ch);
        // An Office 2016 chart (cx1, cx2…): try drawing it from its data, keeping the Fallback's
        // picture for when that can't be done (a region map, a part that doesn't parse).
        if (req.length && req.every(r => UNDERSTOOD.has(r) || /^cx\d*$/.test(r))) {
            const out = kids(ch);
            for (const k of out) MC_FALLBACK.set(k, kids(fb));
            return out;
        }
    }
    return kids(fb);
}
/** A Choice's elements → its Fallback's (see resolveMc). */
const MC_FALLBACK = new WeakMap<El, El[]>();
const elementKids = (el: El | null | undefined): El[] => kids(el).flatMap(resolveMc);

// ── Package ─────────────────────────────────────────────────────────────────────────────────

class Pkg {
    private files: Record<string, Uint8Array>;
    private text = new Map<string, Document | null>();
    private relCache = new Map<string, Map<string, { type: string; target: string; external: boolean }>>();
    private parseXml: (s: string) => Document;
    private warn: (s: string) => void;
    constructor(files: Record<string, Uint8Array>, parseXml: (s: string) => Document, warn: (s: string) => void) {
        this.parseXml = parseXml;
        this.warn = warn;
        this.files = {};
        for (const [k, v] of Object.entries(files)) this.files[norm(k)] = v;
    }
    bytes(name: string): Uint8Array | undefined { return this.files[norm(name)]; }
    /** Parse markup the importer itself supplies (built-in definitions), cached by text. */
    parse(xml: string): El | null {
        const key = `#inline:${xml}`;
        if (!this.text.has(key)) {
            let doc: Document | null = null;
            try { doc = this.parseXml(xml); if (doc.getElementsByTagName('parsererror').length) doc = null; } catch { doc = null; }
            this.text.set(key, doc);
        }
        return this.text.get(key)?.documentElement ?? null;
    }
    xml(name: string): El | null {
        const key = norm(name);
        if (!this.text.has(key)) {
            const b = this.files[key];
            let doc: Document | null = null;
            if (b) {
                try {
                    const s = strFromU8(b).replace(/^﻿/, '');
                    // No DTDs: an entity-expansion bomb has nothing to expand.
                    doc = /<!DOCTYPE/i.test(s.slice(0, 2048)) ? null : this.parseXml(s);
                    if (doc && doc.getElementsByTagName('parsererror').length) doc = null;
                } catch { doc = null; }
                if (!doc) this.warn(`Couldn't read ${key}`);
            }
            this.text.set(key, doc);
        }
        return this.text.get(key)?.documentElement ?? null;
    }
    rels(part: string) {
        const key = norm(part);
        let m = this.relCache.get(key);
        if (m) return m;
        m = new Map();
        const dir = key.includes('/') ? key.slice(0, key.lastIndexOf('/')) : '';
        const file = key.slice(key.lastIndexOf('/') + 1);
        const root = this.xml(`${dir ? dir + '/' : ''}_rels/${file}.rels`);
        for (const r of kids(root, 'Relationship')) {
            const id = attr(r, 'Id'), type = attr(r, 'Type') || '', target = attr(r, 'Target') || '';
            if (!id) continue;
            const external = attr(r, 'TargetMode') === 'External';
            m.set(id, { type: type.slice(type.lastIndexOf('/') + 1), target: external ? target : resolveTarget(dir, target), external });
        }
        this.relCache.set(key, m);
        return m;
    }
    relOfType(part: string, type: string): string | null {
        for (const r of this.rels(part).values()) if (r.type === type && !r.external) return r.target;
        return null;
    }
}

const norm = (p: string) => p.replace(/\\/g, '/').replace(/^\/+/, '');
function resolveTarget(dir: string, target: string): string {
    let t = target.split('#')[0];
    try { t = decodeURIComponent(t); } catch { /* keep raw */ }
    if (t.startsWith('/')) return norm(t);
    const parts = (dir ? dir.split('/') : []).concat(t.split('/'));
    const out: string[] = [];
    for (const p of parts) { if (p === '..') out.pop(); else if (p && p !== '.') out.push(p); }
    return out.join('/');
}

// ── Theme and colour ────────────────────────────────────────────────────────────────────────

interface Theme {
    colors: Record<string, string>;      // dk1, lt1, accent1… → hex
    major: string; minor: string;        // latin typefaces
    fills: El[]; lines: El[]; bgFills: El[];
}
interface Ctx {
    theme: Theme;
    clrMap: Record<string, string>;      // bg1 → lt1 …
    phClr?: Color;
}

const DEFAULT_CLRMAP: Record<string, string> = { bg1: 'lt1', tx1: 'dk1', bg2: 'lt2', tx2: 'dk2' };

/** A colour scheme (`a:clrScheme`): dk1, lt1, accent1 … → hex. */
function schemeColors(scheme: El | null): Record<string, string> {
    const out: Record<string, string> = {};
    for (const c of kids(scheme)) {
        const v = kids(c)[0];
        if (!v) continue;
        const hex = v.localName === 'sysClr' ? attr(v, 'lastClr') : attr(v, 'val');
        if (hex && /^[0-9a-f]{6}$/i.test(hex)) out[c.localName] = '#' + hex.toLowerCase();
    }
    return out;
}

function readTheme(root: El | null): Theme {
    const t: Theme = { colors: {}, major: 'Calibri Light', minor: 'Calibri', fills: [], lines: [], bgFills: [] };
    const te = kid(root, 'themeElements');
    t.colors = schemeColors(kid(te, 'clrScheme'));
    const fs = kid(te, 'fontScheme');
    t.major = attr(path(fs, 'majorFont', 'latin'), 'typeface') || t.major;
    t.minor = attr(path(fs, 'minorFont', 'latin'), 'typeface') || t.minor;
    const fm = kid(te, 'fmtScheme');
    t.fills = kids(kid(fm, 'fillStyleLst'));
    t.lines = kids(kid(fm, 'lnStyleLst'));
    t.bgFills = kids(kid(fm, 'bgFillStyleLst'));
    return t;
}

const PRESET_COLORS: Record<string, string> = {
    black: '#000000', white: '#ffffff', red: '#ff0000', green: '#008000', blue: '#0000ff', yellow: '#ffff00',
    gray: '#808080', grey: '#808080', silver: '#c0c0c0', orange: '#ffa500', purple: '#800080', navy: '#000080',
    teal: '#008080', maroon: '#800000', lime: '#00ff00', aqua: '#00ffff', cyan: '#00ffff', fuchsia: '#ff00ff',
    magenta: '#ff00ff', olive: '#808000', darkGray: '#a9a9a9', lightGray: '#d3d3d3', dkGray: '#a9a9a9', ltGray: '#d3d3d3',
};

const hexToRgb = (h: string): [number, number, number] => {
    const x = h.replace('#', '');
    return [parseInt(x.slice(0, 2), 16) || 0, parseInt(x.slice(2, 4), 16) || 0, parseInt(x.slice(4, 6), 16) || 0];
};
const rgbToHex = (r: number, g: number, b: number) =>
    '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const toLin = (c: number) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const fromLin = (c: number) => 255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s, l];
}
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
    h = ((h % 360) + 360) % 360 / 360;
    if (s === 0) return [l * 255, l * 255, l * 255];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = (t: number) => { t = (t % 1 + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}

/** The colour element inside `holder` (solidFill, gs, fgClr…), resolved with its modifiers. */
function colorIn(holder: El | null | undefined, ctx: Ctx): Color | null {
    const c = kids(holder).find(e => /Clr$/.test(e.localName));
    return c ? colorOf(c, ctx) : null;
}

function colorOf(c: El, ctx: Ctx): Color | null {
    let hex: string | null = null;
    let alpha = 1;
    switch (c.localName) {
        case 'srgbClr': { const v = attr(c, 'val'); hex = v && /^[0-9a-f]{6}$/i.test(v) ? '#' + v.toLowerCase() : null; break; }
        case 'sysClr': { const v = attr(c, 'lastClr'); hex = v ? '#' + v.toLowerCase() : attr(c, 'val') === 'window' ? '#ffffff' : '#000000'; break; }
        case 'prstClr': hex = PRESET_COLORS[attr(c, 'val') || ''] ?? '#000000'; break;
        case 'scrgbClr': hex = rgbToHex(fromLin(num(c, 'r') / 100000), fromLin(num(c, 'g') / 100000), fromLin(num(c, 'b') / 100000)); break;
        case 'hslClr': { const [r, g, b] = hslToRgb(num(c, 'hue') / 60000, num(c, 'sat') / 100000, num(c, 'lum') / 100000); hex = rgbToHex(r, g, b); break; }
        case 'schemeClr': {
            const v = attr(c, 'val') || '';
            if (v === 'phClr') { if (ctx.phClr) { hex = ctx.phClr.hex; alpha = ctx.phClr.alpha ?? 1; } else hex = ctx.theme.colors.accent1 ?? '#4472c4'; break; }
            const mapped = ctx.clrMap[v] ?? DEFAULT_CLRMAP[v] ?? v;
            hex = ctx.theme.colors[mapped] ?? null;
            break;
        }
    }
    if (!hex) return null;
    let [r, g, b] = hexToRgb(hex);
    for (const m of kids(c)) {
        const v = num(m, 'val') / 100000;
        switch (m.localName) {
            case 'alpha': alpha = v; break;
            case 'alphaMod': alpha *= v; break;
            case 'alphaOff': alpha += v; break;
            case 'lumMod': case 'lumOff': case 'satMod': case 'satOff': case 'hueMod': case 'hueOff': {
                let [h, s, l] = rgbToHsl(r, g, b);
                if (m.localName === 'lumMod') l *= v;
                else if (m.localName === 'lumOff') l += v;
                else if (m.localName === 'satMod') s *= v;
                else if (m.localName === 'satOff') s += v;
                else if (m.localName === 'hueMod') h *= v;
                else h += num(m, 'val') / 60000;
                [r, g, b] = hslToRgb(h, Math.max(0, Math.min(1, s)), Math.max(0, Math.min(1, l)));
                break;
            }
            case 'tint': [r, g, b] = [r, g, b].map(x => fromLin(toLin(x) * v + (1 - v))) as [number, number, number]; break;
            case 'shade': [r, g, b] = [r, g, b].map(x => fromLin(toLin(x) * v)) as [number, number, number]; break;
            case 'comp': { const [h, s, l] = rgbToHsl(r, g, b); [r, g, b] = hslToRgb(h + 180, s, l); break; }
            case 'inv': [r, g, b] = [255 - r, 255 - g, 255 - b]; break;
            case 'gray': { const y = 0.299 * r + 0.587 * g + 0.114 * b; r = g = b = y; break; }
        }
    }
    alpha = Math.max(0, Math.min(1, alpha));
    const out: Color = { hex: rgbToHex(r, g, b) };
    if (alpha < 0.999) out.alpha = alpha;
    return out;
}

// ── Fill, line ──────────────────────────────────────────────────────────────────────────────

interface Res { pkg: Pkg; part: string; ctx: Ctx }

/** The fill named in `spPr`, or undefined when it names none (so inheritance can supply one). */
function fillOf(spPr: El | null | undefined, r: Res): Paint | undefined {
    for (const f of kids(spPr)) {
        const p = paintOf(f, r);
        if (p) return p;
    }
    return undefined;
}

function paintOf(f: El, r: Res): Paint | undefined {
    switch (f.localName) {
        case 'noFill': return { kind: 'none' };
        case 'solidFill': { const c = colorIn(f, r.ctx); return c ? { kind: 'solid', color: c } : { kind: 'none' }; }
        case 'gradFill': {
            const stops = kids(kid(f, 'gsLst'), 'gs').slice(0, 256).map(g => ({ pos: num(g, 'pos') / 100000, color: colorIn(g, r.ctx) ?? { hex: '#000000' } }));
            if (!stops.length) return { kind: 'none' };
            const lin = kid(f, 'lin');
            if (kid(f, 'path')) return { kind: 'radial', stops };
            return { kind: 'linear', stops, angle: lin ? num(lin, 'ang') / 60000 : 90, scaled: bool(lin, 'scaled') ?? false };
        }
        case 'blipFill': {
            const m = blipMedia(f, r);
            if (!m) return undefined;
            const p: Extract<Paint, { kind: 'image' }> = { kind: 'image', media: m };
            const tile = kid(f, 'tile');
            if (tile) p.tile = { sx: Math.max(0.01, num(tile, 'sx', 100000) / 100000), sy: Math.max(0.01, num(tile, 'sy', 100000) / 100000) };
            const amt = kid(kid(f, 'blip'), 'alphaModFix');
            if (amt) p.alpha = Math.max(0, Math.min(1, num(amt, 'amt', 100000) / 100000));
            if (kid(kid(f, 'blip'), 'grayscl')) p.grayscale = true;
            return p;
        }
        case 'pattFill': {
            const fg = colorIn(kid(f, 'fgClr'), r.ctx);
            const bg = colorIn(kid(f, 'bgClr'), r.ctx);
            return fg ? { kind: 'pattern', preset: attr(f, 'prst') || 'pct50', color: fg, ...(bg ? { bg } : {}) } : undefined;
        }
        case 'grpFill': return undefined;
    }
    return undefined;
}

const MEDIA_EXT: Record<string, Media['ext']> = {
    png: 'png', jpg: 'jpeg', jpeg: 'jpeg', jpe: 'jpeg', gif: 'gif', svg: 'svg', bmp: 'bmp', tif: 'tiff', tiff: 'tiff', webp: 'webp', emf: 'emf', wmf: 'wmf',
};
function blipMedia(blipFill: El, r: Res): Media | null {
    const blip = kid(blipFill, 'blip');
    // An SVG picture carries a PNG in r:embed and the SVG in an extension; the PNG is what renders everywhere.
    const rid = attr(blip, 'r:embed');
    if (!rid) return null;
    const rel = r.pkg.rels(r.part).get(rid);
    if (!rel || rel.external) return null;
    return mediaAt(r.pkg, rel.target);
}
/**
 * The clip a picture plays: `p14:media r:embed` (PowerPoint 2010+, always embedded) first, then
 * `a:videoFile` / `a:audioFile` / `a:quickTimeFile` `r:link` (embedded or linked), then
 * `a:wavAudioFile r:embed`. null for a plain picture. Follows DeckCraft `read/shapes.rs` `pic`.
 */
function clipOf(nvPr: El | null, r: Res): Pick<MediaItem, 'audio' | 'file' | 'url'> | null {
    const vf = kid(nvPr, 'videoFile') ?? kid(nvPr, 'quickTimeFile');
    const af = kid(nvPr, 'audioFile') ?? kid(nvPr, 'wavAudioFile');
    const p14 = findDeep(kid(nvPr, 'extLst'), 'media', 2);
    if (!vf && !af && !p14) return null;
    const audio = !vf && !!af;
    let url: string | undefined;
    for (const ref of [attr(p14, 'r:embed'), attr(vf ?? af, 'r:link'), attr(vf ?? af, 'r:embed')]) {
        const rel = ref ? r.pkg.rels(r.part).get(ref) : undefined;
        if (!rel) continue;
        if (rel.external) { if (!url && /^https?:\/\//i.test(rel.target)) url = rel.target; continue; }
        const bytes = r.pkg.bytes(rel.target);
        if (bytes) return { audio, file: { bytes, ext: (rel.target.split('.').pop() || '').toLowerCase() } };
    }
    return { audio, file: null, ...(url ? { url } : {}) };
}

function mediaAt(pkg: Pkg, target: string): Media | null {
    const bytes = pkg.bytes(target);
    const ext = MEDIA_EXT[(target.split('.').pop() || '').toLowerCase()];
    return bytes && ext ? { bytes, ext } : null;
}

const DASH: Record<string, string> = { solid: '', dot: 'sysDot', sysDot: 'sysDot', sysDash: 'dash', dash: 'dash', lgDash: 'dash', dashDot: 'dash', lgDashDot: 'dash', lgDashDotDot: 'dash', sysDashDot: 'dash', sysDashDotDot: 'dash' };

/** The line in `ln`, null when it is explicitly none, undefined when unspecified. */
function lineOf(ln: El | null | undefined, r: Res): Line | null | undefined {
    if (!ln) return undefined;
    let color: Color | null | undefined;
    for (const f of kids(ln)) {
        if (f.localName === 'noFill') return null;
        if (f.localName === 'solidFill') color = colorIn(f, r.ctx);
        if (f.localName === 'gradFill') color = colorIn(kid(kid(f, 'gsLst'), 'gs'), r.ctx);
    }
    const w = attr(ln, 'w');
    if (color === undefined && w === null && !kid(ln, 'prstDash') && !kid(ln, 'headEnd') && !kid(ln, 'tailEnd')) return undefined;
    const end = (e: El | null): ArrowEnd | undefined => {
        const t = attr(e, 'type');
        if (!t || t === 'none') return undefined;
        const type = (t === 'triangle' || t === 'stealth' || t === 'arrow' || t === 'oval' || t === 'diamond') ? t : 'triangle';
        const sz = attr(e, 'len') || attr(e, 'w');
        return { type, size: sz === 'sm' || sz === 'lg' ? sz : 'med' };
    };
    const dash = DASH[attr(kid(ln, 'prstDash'), 'val') || 'solid'];
    const cap = attr(ln, 'cap');
    return {
        // ECMA's default is 9525 EMU — 0.75 pt, one px.
        width: w !== null ? Math.max(0, px(Number(w) || 0)) : 1,
        color: color ?? { hex: '#000000' },
        dash: dash || undefined,
        cap: cap === 'rnd' ? 'rnd' : cap === 'sq' ? 'sq' : cap === 'flat' ? 'flat' : undefined,
        join: kid(ln, 'round') ? 'round' : kid(ln, 'bevel') ? 'bevel' : kid(ln, 'miter') ? 'miter' : undefined,
        head: end(kid(ln, 'headEnd')),
        tail: end(kid(ln, 'tailEnd')),
    };
}

/** `p:style` refs → theme fill / line, with the ref's colour as phClr. */
function styleFill(style: El | null, r: Res): Paint | undefined {
    const ref = kid(style, 'fillRef');
    if (!ref) return undefined;
    const idx = num(ref, 'idx');
    if (idx === 0) return { kind: 'none' };
    const list = idx >= 1001 ? r.ctx.theme.bgFills : r.ctx.theme.fills;
    const f = list[(idx >= 1001 ? idx - 1001 : idx - 1)];
    if (!f) return undefined;
    const ph = colorIn(ref, r.ctx) ?? undefined;
    return paintOf(f, { ...r, ctx: { ...r.ctx, phClr: ph } });
}
function styleLine(style: El | null, r: Res): Line | null | undefined {
    const ref = kid(style, 'lnRef');
    if (!ref) return undefined;
    const idx = num(ref, 'idx');
    if (idx === 0) return null;
    const ln = r.ctx.theme.lines[idx - 1];
    if (!ln) return undefined;
    const ph = colorIn(ref, r.ctx) ?? undefined;
    return lineOf(ln, { ...r, ctx: { ...r.ctx, phClr: ph } }) ?? undefined;
}

// ── Placement ───────────────────────────────────────────────────────────────────────────────

interface Box { x: number; y: number; w: number; h: number; rot: number; flipH: boolean; flipV: boolean }

function boxOf(xfrm: El | null): Box | null {
    if (!xfrm) return null;
    const off = kid(xfrm, 'off'), ext = kid(xfrm, 'ext');
    if (!off || !ext) return null;
    return {
        x: px(num(off, 'x')), y: px(num(off, 'y')), w: Math.max(0, px(num(ext, 'cx'))), h: Math.max(0, px(num(ext, 'cy'))),
        rot: num(xfrm, 'rot') / 60000, flipH: !!bool(xfrm, 'flipH'), flipV: !!bool(xfrm, 'flipV'),
    };
}

/** Maps a box in a group's child space to the parent's space. Identity at the slide level. */
type Frame = (b: Box) => Box;
const IDENTITY: Frame = b => b;

function groupFrame(xfrm: El | null, parent: Frame): Frame {
    const g = boxOf(xfrm);
    if (!g) return parent;
    const chOff = kid(xfrm, 'chOff'), chExt = kid(xfrm, 'chExt');
    const cx0 = chOff ? px(num(chOff, 'x')) : g.x, cy0 = chOff ? px(num(chOff, 'y')) : g.y;
    const cw = chExt ? px(num(chExt, 'cx')) : g.w, ch = chExt ? px(num(chExt, 'cy')) : g.h;
    const sx = cw > 0 ? g.w / cw : 1, sy = ch > 0 ? g.h / ch : 1;
    const gcx = g.x + g.w / 2, gcy = g.y + g.h / 2;
    const rad = (g.rot * Math.PI) / 180;
    return (b: Box) => {
        // Child centre into the (unrotated) group box, scaled.
        let cx = g.x + (b.x + b.w / 2 - cx0) * sx, cy = g.y + (b.y + b.h / 2 - cy0) * sy;
        let rot = b.rot, flipH = b.flipH, flipV = b.flipV;
        if (g.flipH) { cx = 2 * gcx - cx; flipH = !flipH; rot = -rot; }
        if (g.flipV) { cy = 2 * gcy - cy; flipV = !flipV; rot = -rot; }
        if (rad) {
            const dx = cx - gcx, dy = cy - gcy;
            cx = gcx + dx * Math.cos(rad) - dy * Math.sin(rad);
            cy = gcy + dx * Math.sin(rad) + dy * Math.cos(rad);
            rot += g.rot;
        }
        const w = b.w * sx, h = b.h * sy;
        return parent({ x: cx - w / 2, y: cy - h / 2, w, h, rot: ((rot % 360) + 360) % 360, flipH, flipV });
    };
}

// ── Text ────────────────────────────────────────────────────────────────────────────────────

/** Paragraph spacing: absolute (px) or a fraction of the line (`spcPct`). */
type Spacing = { px: number } | { lines: number };
function spacingOf(el: El | null): Spacing | undefined {
    const pts = kid(el, 'spcPts'), pc = kid(el, 'spcPct');
    if (pts) return { px: Math.max(0, Math.min(1584, num(pts, 'val') / 100)) * (EMU_PER_PT / EMU_PER_PX) };
    if (pc) return { lines: Math.max(0, Math.min(13.2, num(pc, 'val') / 100000)) };
    return undefined;
}

/** Paragraph-level properties merged down the style chain; `lvl` 0-based. */
interface LevelProps {
    algn?: string; marL?: number; indent?: number;
    bullet?: 'none' | 'char' | 'num';
    buChar?: string; buFont?: string | null; buClr?: Color | null; buSz?: number | null;
    numType?: string; startAt?: number;
    lnSpcPct?: number;
    spcBef?: Spacing; spcAft?: Spacing;
    sz?: number; b?: boolean; i?: boolean; u?: boolean; strike?: boolean; color?: Color | null; font?: string;
    uStyle?: 'double' | 'dotted' | 'dashed' | 'wavy';   // from u="dbl|dotted|dash…|wavy…"
    highlight?: Color | null;
    baseline?: number;   // ST_Percentage: + raises (superscript), − lowers (subscript)
    caps?: boolean;      // cap="all"
    smallCaps?: boolean; // cap="small"
}

function levelFrom(lst: El | null | undefined, lvl: number, r: Res): LevelProps {
    const p = kid(lst, `lvl${lvl + 1}pPr`) ?? (lst && lst.localName.endsWith('pPr') ? lst : null);
    if (!p) return {};
    return pPrProps(p, r);
}

function pPrProps(p: El, r: Res): LevelProps {
    const out: LevelProps = {};
    if (attr(p, 'algn')) out.algn = attr(p, 'algn')!;
    if (attr(p, 'marL') !== null) out.marL = px(num(p, 'marL'));
    if (attr(p, 'indent') !== null) out.indent = px(num(p, 'indent'));
    if (kid(p, 'buNone')) out.bullet = 'none';
    else if (kid(p, 'buAutoNum')) {
        const an = kid(p, 'buAutoNum')!;
        out.bullet = 'num';
        out.numType = attr(an, 'type') || 'arabicPeriod';
        out.startAt = attr(an, 'startAt') !== null ? Math.max(1, Math.min(32767, Math.round(num(an, 'startAt', 1)))) : undefined;
    } else if (kid(p, 'buChar')) { out.bullet = 'char'; out.buChar = attr(kid(p, 'buChar'), 'char') || undefined; }
    else if (kid(p, 'buBlip')) { out.bullet = 'char'; out.buChar = '\u2022'; }
    // Bullet font/colour/size: an explicit value, or *Tx = "follow the text" (null resets an inherited one).
    if (kid(p, 'buFont')) out.buFont = attr(kid(p, 'buFont'), 'typeface') || null;
    else if (kid(p, 'buFontTx')) out.buFont = null;
    if (kid(p, 'buClr')) out.buClr = colorIn(kid(p, 'buClr'), r.ctx);
    else if (kid(p, 'buClrTx')) out.buClr = null;
    if (kid(p, 'buSzPct')) {
        const v = attr(kid(p, 'buSzPct'), 'val') || '';
        const n = v.endsWith('%') ? parseFloat(v) / 100 : Number(v) / 100000;
        out.buSz = Number.isFinite(n) && n > 0 ? Math.max(0.25, Math.min(4, n)) : null;
    } else if (kid(p, 'buSzTx') || kid(p, 'buSzPts')) out.buSz = null;
    const ls = path(p, 'lnSpc', 'spcPct');
    if (ls) out.lnSpcPct = num(ls, 'val') / 100000;
    const sb = spacingOf(kid(p, 'spcBef')), sa = spacingOf(kid(p, 'spcAft'));
    if (sb) out.spcBef = sb;
    if (sa) out.spcAft = sa;
    Object.assign(out, rPrProps(kid(p, 'defRPr'), r));
    return out;
}

/** OOXML's 17 underline kinds, folded onto the five Yappy draws (heavy/thick ones keep their pattern). */
function underlineStyleOf(u: string): LevelProps['uStyle'] {
    if (/^wavy/.test(u)) return 'wavy';
    if (u === 'dbl') return 'double';
    if (/^dotted/.test(u)) return 'dotted';
    if (/^(dash|dotDash|dotDotDash)/.test(u)) return 'dashed';
    return undefined;
}

function rPrProps(rp: El | null, r: Res): LevelProps {
    if (!rp) return {};
    const out: LevelProps = {};
    if (attr(rp, 'sz') !== null) out.sz = (num(rp, 'sz') / 100) * (EMU_PER_PT / EMU_PER_PX); // pt → px
    if (bool(rp, 'b') !== undefined) out.b = bool(rp, 'b');
    if (bool(rp, 'i') !== undefined) out.i = bool(rp, 'i');
    if (attr(rp, 'u')) { out.u = attr(rp, 'u') !== 'none'; out.uStyle = underlineStyleOf(attr(rp, 'u')!); }
    if (kid(rp, 'highlight')) out.highlight = colorIn(kid(rp, 'highlight'), r.ctx);
    if (attr(rp, 'strike')) out.strike = attr(rp, 'strike') !== 'noStrike';
    if (attr(rp, 'baseline') !== null) out.baseline = num(rp, 'baseline');
    if (attr(rp, 'cap') !== null) { out.caps = attr(rp, 'cap') === 'all'; out.smallCaps = attr(rp, 'cap') === 'small'; }
    const sf = kid(rp, 'solidFill');
    if (sf) out.color = colorIn(sf, r.ctx);
    else if (kid(rp, 'noFill')) out.color = null;
    const latin = attr(kid(rp, 'latin'), 'typeface');
    if (latin) out.font = latin;
    return out;
}

/**
 * A bullet character as Unicode. Most templates draw bullets from symbol fonts — Wingdings
 * "§" is a small square, Symbol "·" a dot — whose code points mean something else in any
 * other font, so they are mapped to the glyph they show. An unknown symbol-font character
 * falls back to "•" rather than rendering as a stray letter.
 */
const WINGDINGS: Record<number, string> = {
    0x6C: '\u25CF', 0x6E: '\u25A0', 0x6F: '\u25A1', 0x71: '\u2751', 0x75: '\u25C6', 0x76: '\u2756',
    0x9F: '\u2022', 0xA7: '\u25AA', 0xA8: '\u25FB', 0xD8: '\u27A2', 0xFC: '\u2714', 0xFB: '\u2717', 0xFE: '\u2611',
};
const SYMBOL: Record<number, string> = { 0xB7: '\u2022', 0xA8: '\u2666', 0xAE: '\u2192', 0xDE: '\u21D2', 0x2D: '\u2212', 0x2A: '\u2217' };
function bulletGlyph(ch: string | undefined, font: string | undefined): string {
    if (!ch) return '\u2022';
    let code = ch.codePointAt(0)!;
    if (code >= 0xF000 && code <= 0xF0FF) code -= 0xF000; // symbol fonts' private-use alias
    const f = (font || '').toLowerCase();
    if (f.startsWith('wingdings')) return (f === 'wingdings' && WINGDINGS[code]) || '\u2022';
    if (f === 'symbol') return SYMBOL[code] ?? (code < 0x80 && code > 0x20 ? String.fromCharCode(code) : '\u2022');
    if (f.startsWith('webdings') || f.startsWith('marlett')) return '\u2022';
    if (f === 'courier new' && ch === 'o') return '\u25E6';
    if (/\s/.test(ch) || code < 0x20) return '\u2022';
    return [...ch][0];
}

const merge = (...ls: LevelProps[]): LevelProps => {
    const out: LevelProps = {};
    for (const l of ls) for (const [k, v] of Object.entries(l)) if (v !== undefined) (out as any)[k] = v;
    return out;
};

function themeFont(f: string | undefined, theme: Theme): string | undefined {
    if (!f) return undefined;
    if (f.startsWith('+mj')) return theme.major;
    if (f.startsWith('+mn')) return theme.minor;
    return f;
}

interface TextChain {
    /** lstStyle-like sources, lowest priority first. */
    levels: (El | null | undefined)[];
    bodyPr: (El | null | undefined)[];  // lowest priority first
    fontRef?: { font?: string; color?: Color | null };
}

function textBodyOf(txBody: El | null, chain: TextChain, r: Res): TextBody | undefined {
    if (!txBody) return undefined;
    const paras = kids(txBody, 'p');
    const hasText = paras.some(p => kids(p).some(k => (k.localName === 'r' || k.localName === 'fld') && (path(k, 't')?.textContent ?? '') !== ''));
    if (!hasText) return undefined;
    // bodyPr: merge attributes down the chain (layout/master placeholder → own).
    const bp: Record<string, string> = {};
    let fontScale = 1;
    let spacingScale = 1; // normAutofit's lnSpcReduction shrinks paragraph spacing too
    let autofitNone = false;
    for (const b of [...chain.bodyPr, kid(txBody, 'bodyPr')]) {
        if (!b) continue;
        for (let i = 0; i < b.attributes.length; i++) bp[b.attributes[i].localName ?? b.attributes[i].name] = b.attributes[i].value;
        const na = kid(b, 'normAutofit');
        if (na) { fontScale = attr(na, 'fontScale') !== null ? num(na, 'fontScale') / 100000 : 1; autofitNone = false; }
        if (na) spacingScale = 1 - Math.max(0, Math.min(0.9, num(na, 'lnSpcReduction') / 100000));
        if (kid(b, 'noAutofit') || kid(b, 'spAutoFit')) { fontScale = 1; spacingScale = 1; autofitNone = true; }
    }
    // Shrink on overflow is on when the last word in the chain is normAutofit.
    const shrinkOn = !autofitNone && [...chain.bodyPr, kid(txBody, 'bodyPr')].some(b => b && kid(b, 'normAutofit'));
    const ins = (k: string, d: number) => bp[k] !== undefined ? px(Number(bp[k]) || 0) : px(d);
    const anchor = bp.anchor === 'ctr' ? 'ctr' : bp.anchor === 'b' ? 'b' : 't';
    const lstOwn = kid(txBody, 'lstStyle');
    const paragraphs: Paragraph[] = [];
    let spacing: number | undefined;
    for (const p of paras) {
        const pPr = kid(p, 'pPr');
        const lvl = Math.max(0, Math.min(8, num(pPr, 'lvl')));
        // The shape style's font (fontRef) sits above the inherited list styles and below the
        // shape's own: a theme-styled shape's label is white because of it, whatever the
        // presentation's default text colour says.
        const ref: LevelProps = chain.fontRef ? { color: chain.fontRef.color ?? undefined, font: chain.fontRef.font } : {};
        const lp = merge(...chain.levels.map(l => levelFrom(l, lvl, r)), ref, levelFrom(lstOwn, lvl, r), pPr ? pPrProps(pPr, r) : {});
        if (lp.lnSpcPct !== undefined && spacing === undefined) spacing = lp.lnSpcPct;
        const para: Paragraph = { runs: [], align: lp.algn === 'ctr' ? 'ctr' : lp.algn === 'r' ? 'r' : lp.algn === 'just' ? 'l' : 'l', level: lvl };
        if (lp.bullet === 'char' || lp.bullet === 'num') {
            para.bullet = lp.bullet;
            para.marL = lp.marL ?? 0;
            para.indent = lp.indent ?? 0;
            if (lp.bullet === 'char') {
                const glyph = bulletGlyph(lp.buChar, lp.buFont ?? undefined);
                if (glyph !== '\u2022') para.bulletChar = glyph;
            } else {
                if (lp.numType && lp.numType !== 'arabicPeriod') para.numType = lp.numType;
                if (lp.startAt && lp.startAt !== 1) para.startAt = lp.startAt;
            }
            if (lp.buClr) para.bulletColor = lp.buClr;
            if (lp.buSz && Math.abs(lp.buSz - 1) > 1e-3) para.bulletScale = lp.buSz;
        }
        const runBase = (rp: El | null): TextRun => {
            const rr = merge(lp, rPrProps(rp, r));
            const size = (rr.sz ?? (18 * EMU_PER_PT) / EMU_PER_PX) * fontScale;
            const color = rr.color === null ? undefined : rr.color ?? colorOfScheme('tx1', r);
            return {
                text: '', size,
                bold: rr.b || undefined, italic: rr.i || undefined, underline: rr.u || undefined, strike: rr.strike || undefined,
                underlineStyle: rr.u ? rr.uStyle : undefined, highlight: rr.highlight ?? undefined,
                caps: rr.caps || undefined, smallCaps: rr.smallCaps || undefined,
                script: rr.baseline && rr.baseline > 0 ? 'super' as const : rr.baseline && rr.baseline < 0 ? 'sub' as const : undefined,
                color: color ?? undefined,
                font: themeFont(rr.font ?? '+mn-lt', r.ctx.theme),
            };
        };
        for (const k of kids(p)) {
            if (k.localName === 'r' || k.localName === 'fld') {
                const t = path(k, 't')?.textContent ?? '';
                if (!t) continue;
                // A vertical tab inside a run is a soft line break.
                t.split(/[\v\n]/).forEach((piece, i) => {
                    if (i > 0) para.runs.push({ ...runBase(kid(k, 'rPr')), br: true });
                    if (piece) para.runs.push({ ...runBase(kid(k, 'rPr')), text: piece });
                });
            } else if (k.localName === 'br') {
                para.runs.push({ ...runBase(kid(k, 'rPr')), br: true });
            }
        }
        para.endSize = runBase(kid(p, 'endParaRPr')).size;
        // A percentage is of the paragraph's line: its largest run (or, if empty, its end mark) at 1.2 em.
        const linePx = (para.runs.length ? Math.max(...para.runs.map(x => x.size ?? 0)) : para.endSize ?? 0) * 1.2 * (lp.lnSpcPct ?? 1);
        const space = (sp: Spacing | undefined) => sp ? ('px' in sp ? sp.px : sp.lines * linePx) * spacingScale : 0;
        const before = space(lp.spcBef), after = space(lp.spcAft);
        if (before > 0.05) para.spaceBefore = Math.round(before * 100) / 100;
        if (after > 0.05) para.spaceAfter = Math.round(after * 100) / 100;
        paragraphs.push(para);
    }
    return {
        paragraphs,
        anchor,
        insets: { l: ins('lIns', 91440), t: ins('tIns', 45720), r: ins('rIns', 91440), b: ins('bIns', 45720) },
        wrap: bp.wrap !== 'none',
        lineSpacing: spacing,
        ...(shrinkOn && { shrink: 1 }),
        ...(vertOf(bp.vert) && { vert: vertOf(bp.vert) }),
    };
}

/** DrawingML text direction → ours. East Asian and Mongolian vertical turn Latin text a quarter clockwise. */
function vertOf(v: string | null | undefined): TextBody['vert'] {
    if (v === 'vert' || v === 'eaVert' || v === 'mongolianVert') return 'vert';
    if (v === 'vert270') return 'vert270';
    if (v === 'wordArtVert' || v === 'wordArtVertRtl') return 'stacked';
    return undefined;
}

const colorOfScheme = (name: string, r: Res): Color | null => {
    const mapped = r.ctx.clrMap[name] ?? DEFAULT_CLRMAP[name] ?? name;
    const hex = r.ctx.theme.colors[mapped];
    return hex ? { hex } : null;
};

// ── Placeholders ────────────────────────────────────────────────────────────────────────────

interface PhInfo { type: string; idx: number }
const phOf = (nvPr: El | null): PhInfo | null => {
    const ph = kid(nvPr, 'ph');
    if (!ph) return null;
    return { type: attr(ph, 'type') || 'obj', idx: num(ph, 'idx') };
};
const nvPrOf = (sp: El) => kid(kids(sp).find(k => k.localName.startsWith('nv')) ?? null, 'nvPr');

const TITLES = new Set(['title', 'ctrTitle']);
const NON_BODY = new Set(['title', 'ctrTitle', 'dt', 'ftr', 'sldNum', 'hdr']);
const compatible = (a: string, b: string) =>
    a === b || (TITLES.has(a) && TITLES.has(b)) || (!NON_BODY.has(a) && !NON_BODY.has(b));

/** The placeholder shape on a layout/master that a slide placeholder inherits from (DeckCraft resolve.rs find_ph). */
function findPh(tree: El | null, ph: PhInfo): El | null {
    const cands = shapesWithPh(tree);
    if (ph.idx) {
        const m = cands.find(c => c.ph.idx === ph.idx && compatible(c.ph.type, ph.type));
        if (m) return m.el;
    }
    return (cands.find(c => c.ph.type === ph.type && (c.ph.idx === ph.idx || !ph.idx || TITLES.has(ph.type)))
        ?? cands.find(c => c.ph.type === ph.type)
        ?? cands.find(c => compatible(c.ph.type, ph.type)))?.el ?? null;
}
function shapesWithPh(tree: El | null): { el: El; ph: PhInfo }[] {
    const out: { el: El; ph: PhInfo }[] = [];
    for (const k of elementKids(tree)) {
        const ph = phOf(nvPrOf(k));
        if (ph) out.push({ el: k, ph });
    }
    return out;
}
const masterPhType = (t: string) => TITLES.has(t) ? 'title' : ['dt', 'ftr', 'sldNum', 'hdr'].includes(t) ? t : 'body';

// ── Shapes ──────────────────────────────────────────────────────────────────────────────────

interface Level {
    part: string;            // the part the shape lives in (for relationships)
    tree: El | null;         // its spTree
}
interface SlideCtx {
    pkg: Pkg;
    ctx: Ctx;
    slide: Level; layout: Level | null; master: Level | null;
    masterTx: { title: El | null; body: El | null; other: El | null };
    defaultText: El | null;
    warnings: string[];
    count: number;
    /** The slide's background, for shapes marked `useBgFill` ("fill with the slide background"). */
    background?: Paint;
    /** `ppt/tableStyles.xml`'s root: the definitions of the table styles the deck uses. */
    tableStyles: El | null;
}

const avOf = (geomEl: El | null): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const g of kids(kid(geomEl, 'avLst'), 'gd')) { const n = attr(g, 'name'), f = attr(g, 'fmla'); if (n && f) out[n] = f; }
    return out;
};

/** custGeom XML → the GeomDef shape guides.ts evaluates. */
function custDef(cg: El): GeomDef {
    const gds = (el: El | null) => kids(el, 'gd').slice(0, 10000).map(g => [attr(g, 'name') || '', attr(g, 'fmla') || 'val 0'] as [string, string]);
    const cx = kids(kid(cg, 'cxnLst'), 'cxn').map(c => [attr(c, 'ang') || '0', attr(kid(c, 'pos'), 'x') || '0', attr(kid(c, 'pos'), 'y') || '0'] as [string, string, string]);
    const rect = kid(cg, 'rect');
    const paths = kids(kid(cg, 'pathLst'), 'path').slice(0, 1000).map(p => {
        const d: (string | number)[][] = [];
        for (const c of kids(p)) {
            const pts = kids(c, 'pt').map(pt => [attr(pt, 'x') || '0', attr(pt, 'y') || '0']).flat();
            switch (c.localName) {
                case 'moveTo': d.push(['M', ...pts]); break;
                case 'lnTo': d.push(['L', ...pts]); break;
                case 'quadBezTo': d.push(['Q', ...pts]); break;
                case 'cubicBezTo': d.push(['C', ...pts]); break;
                case 'arcTo': d.push(['A', attr(c, 'wR') || '0', attr(c, 'hR') || '0', attr(c, 'stAng') || '0', attr(c, 'swAng') || '0']); break;
                case 'close': d.push(['Z']); break;
            }
        }
        const fill = attr(p, 'fill');
        return { w: num(p, 'w') || undefined, h: num(p, 'h') || undefined, fill: fill && fill !== 'norm' ? fill : undefined, stroke: bool(p, 'stroke') === false ? false : undefined, d };
    });
    return {
        av: kids(kid(cg, 'avLst'), 'gd').map(g => [attr(g, 'name') || '', attr(g, 'fmla') || 'val 0'] as [string, string]),
        gd: gds(kid(cg, 'gdLst')),
        cxn: cx,
        rect: rect ? [attr(rect, 'l') || 'l', attr(rect, 't') || 't', attr(rect, 'r') || 'r', attr(rect, 'b') || 'b'] : null,
        paths,
    };
}

function geometryOf(spPr: El | null, box: Box): { geom: Geometry; textRect?: ShapeItem['textRect'] } | undefined {
    const prst = kid(spPr, 'prstGeom');
    if (prst) {
        const adj: Record<string, number> = {};
        for (const [k, f] of Object.entries(avOf(prst))) { const m = /^val\s+(-?\d+(\.\d+)?)/.exec(f); if (m) adj[k] = Number(m[1]); }
        return { geom: { kind: 'preset', prst: attr(prst, 'prst') || 'rect', adj: Object.keys(adj).length ? adj : undefined } };
    }
    const cg = kid(spPr, 'custGeom');
    if (cg) {
        const def = custDef(cg);
        return { geom: { kind: 'custom', paths: geometryPathsPx(def, box.w, box.h) }, textRect: def.rect ? textRectPx(def, box.w, box.h) : undefined };
    }
    return undefined;
}

function readShapes(tree: El | null, level: Level, sc: SlideCtx, frame: Frame, depth: number, includePlaceholders: boolean): Item[] {
    const out: Item[] = [];
    if (depth > MAX_GROUP_DEPTH) { sc.warnings.push('Groups nested too deeply; the innermost were skipped.'); return out; }
    for (const el of elementKids(tree)) {
        if (++sc.count > MAX_SHAPES_PER_SLIDE) { sc.warnings.push('Too many shapes on one slide; the rest were skipped.'); break; }
        try {
            const item = readOne(el, level, sc, frame, depth, includePlaceholders);
            if (item) out.push(...(Array.isArray(item) ? item : [item]));
        } catch {
            sc.warnings.push(`A ${el.localName} couldn't be read and was skipped.`);
        }
    }
    return out;
}

const JUMPS: Record<string, 'next' | 'previous' | 'first' | 'last' | 'end'> = {
    nextslide: 'next', previousslide: 'previous', firstslide: 'first', lastslide: 'last', endshow: 'end',
};

/**
 * An object's click action (`a:hlinkClick` on its cNvPr): a web address, a jump to a slide (named
 * by its part path, the slide's key), or next/previous/first/last/end. Other actions (run a
 * program, play a sound, a custom show, a macro) are not links Yappy can follow and are dropped.
 */
function linkOf(cNvPr: El | null, part: string, pkg: Pkg): DeckLink | undefined {
    const h = kid(cNvPr, 'hlinkClick');
    if (!h) return undefined;
    const action = attr(h, 'action') || '';
    const rel = pkg.rels(part).get(attr(h, 'r:id') || '');
    if (action.startsWith('ppaction://hlinkshowjump')) {
        const jump = JUMPS[(/jump=([a-z]+)/i.exec(action)?.[1] ?? '').toLowerCase()];
        return jump ? { kind: 'action', action: jump } : undefined;
    }
    if (action.startsWith('ppaction://hlinksldjump')) return rel && !rel.external ? { kind: 'slide', key: rel.target } : undefined;
    if (action) return undefined;
    return rel?.external && /^(https?:|mailto:|tel:)/i.test(rel.target) ? { kind: 'url', url: rel.target } : undefined;
}

function readOne(el: El, level: Level, sc: SlideCtx, frame: Frame, depth: number, includePh: boolean): Item | Item[] | null {
    const nv = kids(el).find(k => k.localName.startsWith('nv'));
    const out = readOneInner(el, level, sc, frame, depth, includePh);
    const cNvPr = kid(nv ?? null, 'cNvPr');
    const link = out ? linkOf(cNvPr, level.part, sc.pkg) : undefined;
    if (link) for (const it of Array.isArray(out) ? out : [out!]) it.link = link;
    // Alt text and "decorative" belong to the object; an object read as several items has neither.
    if (out && !Array.isArray(out)) {
        const descr = attr(cNvPr, 'descr')?.trim();
        if (descr) out.descr = descr;
        if (attr(findDeep(cNvPr, 'decorative', 3), 'val') === '1') out.decorative = true;
    }
    return out;
}

function readOneInner(el: El, level: Level, sc: SlideCtx, frame: Frame, depth: number, includePh: boolean): Item | Item[] | null {
    const r: Res = { pkg: sc.pkg, part: level.part, ctx: sc.ctx };
    const nv = kids(el).find(k => k.localName.startsWith('nv'));
    const cNvPr = kid(nv ?? null, 'cNvPr');
    const id = num(cNvPr, 'id');
    const name = attr(cNvPr, 'name') || el.localName;
    if (attr(cNvPr, 'hidden') === '1') return null;
    switch (el.localName) {
        case 'sp': return readSp(el, level, sc, frame, id, name, includePh);
        case 'cxnSp': {
            const spPr = kid(el, 'spPr');
            const box = boxOf(kid(spPr, 'xfrm'));
            if (!box) return null;
            const b = frame(box);
            const style = kid(el, 'style');
            const line = lineOf(kid(spPr, 'ln'), r) ?? styleLine(style, r) ?? { width: 1, color: { hex: '#000000' } };
            if (!line) return null;
            const g = geometryOf(spPr, b) ?? { geom: { kind: 'preset', prst: 'line' } as Geometry };
            const glue = (e: El | null) => e ? { id: num(e, 'id'), idx: num(e, 'idx') } : undefined;
            const cn = kid(nv ?? null, 'cNvCxnSpPr');
            return { kind: 'connector', id, name, ...b, geom: g.geom, line, start: glue(kid(cn, 'stCxn')), end: glue(kid(cn, 'endCxn')) };
        }
        case 'pic': {
            const spPr = kid(el, 'spPr');
            let box = boxOf(kid(spPr, 'xfrm'));
            const ph = phOf(kid(nv ?? null, 'nvPr'));
            if (!box && ph) box = inheritedBox(ph, sc);
            if (!box) return null;
            const bf = kid(el, 'blipFill');
            const media = bf ? blipMedia(bf, r) : null;
            const src = kid(bf, 'srcRect');
            const crop = src ? { l: num(src, 'l') / 100000, t: num(src, 't') / 100000, r: num(src, 'r') / 100000, b: num(src, 'b') / 100000 } : undefined;
            const clip = clipOf(kid(nv ?? null, 'nvPr'), r);
            if (clip) {
                if (!clip.file && !clip.url) sc.warnings.push(`${clip.audio ? 'Audio' : 'Video'} "${name}" is linked to a file on another computer; only its picture was imported.`);
                if (!clip.file && !clip.url && !media) return null;
                return { kind: 'media', id, name, ...frame(box), ...clip, ...(media ? { poster: media } : {}), crop };
            }
            if (!media) { sc.warnings.push(`Picture "${name}" has no image the importer can read.`); return null; }
            const amt = attr(path(bf, 'blip', 'alphaModFix'), 'amt');
            const b = frame(box);
            const g = geometryOf(spPr, b)?.geom;
            const outline = g && !(g.kind === 'preset' && g.prst === 'rect') ? g : undefined;
            return { kind: 'picture', id, name, ...b, media, crop, alpha: amt !== null ? Number(amt) / 100000 : undefined, geom: outline, ...(path(bf, 'blip', 'grayscl') ? { grayscale: true } : {}) };
        }
        case 'grpSp': {
            const gpr = kid(el, 'grpSpPr');
            const xfrm = kid(gpr, 'xfrm');
            const inner = groupFrame(xfrm, frame);
            const children = readShapes(el, level, sc, inner, depth + 1, includePh);
            if (!children.length) return null;
            const b = bounds(children);
            const grp: GroupItem = { kind: 'group', id, name, ...b, children };
            return grp;
        }
        case 'graphicFrame': return readGraphicFrame(el, level, sc, frame, id, name, depth);
        default: return null; // contentPart (ink), etc.
    }
}

function bounds(items: Item[]) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const it of items) { minX = Math.min(minX, it.x); minY = Math.min(minY, it.y); maxX = Math.max(maxX, it.x + it.w); maxY = Math.max(maxY, it.y + it.h); }
    return { x: minX, y: minY, w: Math.max(0, maxX - minX), h: Math.max(0, maxY - minY) };
}

function inheritedBox(ph: PhInfo, sc: SlideCtx): Box | null {
    const lph = findPh(sc.layout?.tree ?? null, ph);
    const lb = boxOf(path(lph, 'spPr', 'xfrm'));
    if (lb) return lb;
    const mph = findPh(sc.master?.tree ?? null, { type: masterPhType(ph.type), idx: 0 });
    return boxOf(path(mph, 'spPr', 'xfrm'));
}

/** The first source that is not undefined; null ("explicitly none") counts as an answer. */
function firstSaid<T>(...sources: (() => T | undefined)[]): T | undefined {
    for (const f of sources) { const v = f(); if (v !== undefined) return v; }
    return undefined;
}

function readSp(el: El, level: Level, sc: SlideCtx, frame: Frame, id: number, name: string, includePh: boolean): Item | null {
    const r: Res = { pkg: sc.pkg, part: level.part, ctx: sc.ctx };
    const nvPr = nvPrOf(el);
    const ph = phOf(nvPr);
    // A layout's or master's placeholders are templates for slides, not artwork.
    if (ph && !includePh) return null;
    const spPr = kid(el, 'spPr');
    const style = kid(el, 'style');
    const isText = attr(path(el, 'nvSpPr', 'cNvSpPr'), 'txBox') === '1';

    // Inheritance sources: the layout placeholder, then the master's.
    const lph = ph && sc.layout ? findPh(sc.layout.tree, ph) : null;
    const mph = ph && sc.master ? findPh(sc.master.tree, { type: masterPhType(lph ? (phOf(nvPrOf(lph))?.type ?? ph.type) : ph.type), idx: 0 }) : null;
    const lr: Res | null = lph && sc.layout ? { pkg: sc.pkg, part: sc.layout.part, ctx: sc.ctx } : null;
    const mr: Res | null = mph && sc.master ? { pkg: sc.pkg, part: sc.master.part, ctx: sc.ctx } : null;

    let box = boxOf(kid(spPr, 'xfrm')) ?? boxOf(path(lph, 'spPr', 'xfrm')) ?? boxOf(path(mph, 'spPr', 'xfrm'));
    if (!box) return null;
    box = frame(box);

    const g = geometryOf(spPr, box) ?? (lph ? geometryOf(kid(lph, 'spPr'), box) : undefined) ?? (mph ? geometryOf(kid(mph, 'spPr'), box) : undefined)
        ?? { geom: { kind: 'preset', prst: 'rect' } as Geometry };
    // useBgFill: "fill with the slide background". A colour or gradient can be copied; a picture
    // can't (it would have to line up with the slide's), so the shape lets the background show.
    const bgFill: Paint | undefined = !bool(el, 'useBgFill') ? undefined
        : sc.background?.kind === 'image' ? { kind: 'none' } : sc.background ?? { kind: 'solid', color: { hex: '#ffffff' } };
    // The shape's own formatting, then its own style refs (p:style), then what its placeholder
    // inherits. A slide placeholder's p:style outranks the layout's "no fill": with the style
    // checked last, a theme-filled placeholder came in empty (white text on white).
    const fill = bgFill
        ?? fillOf(spPr, r) ?? styleFill(style, r)
        ?? (lr ? fillOf(kid(lph, 'spPr'), lr) : undefined) ?? (mr ? fillOf(kid(mph, 'spPr'), mr) : undefined)
        ?? (lr ? styleFill(kid(lph, 'style'), lr) : undefined)
        ?? { kind: 'none' };
    // First level that says anything wins — including "no line" (null), which `??` would skip.
    const line = firstSaid<Line | null>(
        () => lineOf(kid(spPr, 'ln'), r), () => styleLine(style, r),
        () => lr ? lineOf(path(lph, 'spPr', 'ln'), lr) : undefined, () => mr ? lineOf(path(mph, 'spPr', 'ln'), mr) : undefined,
    ) ?? null;

    // Text style chain: master text styles (placeholders only) → master ph → layout ph → own.
    const levels: (El | null)[] = [];
    if (ph) {
        const t = lph ? (phOf(nvPrOf(lph))?.type ?? ph.type) : ph.type;
        levels.push(TITLES.has(t) ? sc.masterTx.title : ['body', 'obj', 'subTitle', 'tbl', 'chart', 'dgm', 'media', 'pic', 'clipArt'].includes(t) ? sc.masterTx.body : sc.masterTx.other);
        levels.push(path(mph, 'txBody', 'lstStyle'), path(lph, 'txBody', 'lstStyle'));
    } else {
        levels.push(sc.defaultText);
    }
    const fontRef = kid(style, 'fontRef');
    const chain: TextChain = {
        levels,
        bodyPr: [path(mph, 'txBody', 'bodyPr'), path(lph, 'txBody', 'bodyPr')],
        fontRef: fontRef ? { font: attr(fontRef, 'idx') === 'major' ? '+mj-lt' : '+mn-lt', color: colorIn(fontRef, r.ctx) } : undefined,
    };
    const text = textBodyOf(kid(el, 'txBody'), chain, r);

    const visible = fill.kind !== 'none' || !!line || !!text;
    if (!visible) return null; // an empty placeholder, or an invisible shape
    // A SmartArt shape keeps its text in its own box (`dsp:txXfrm`) — beside a circle, below an icon.
    let textRect = g.textRect;
    const raw = boxOf(kid(spPr, 'xfrm'));
    const tx = text ? boxOf(kid(el, 'txXfrm')) : null;
    if (tx && raw && raw.w > 0 && raw.h > 0) {
        const sx = box.w / raw.w, sy = box.h / raw.h;
        const r0 = { l: (tx.x - raw.x) * sx, t: (tx.y - raw.y) * sy, r: (tx.x + tx.w - raw.x) * sx, b: (tx.y + tx.h - raw.y) * sy };
        if (Math.abs(r0.l) > 0.5 || Math.abs(r0.t) > 0.5 || Math.abs(r0.r - box.w) > 0.5 || Math.abs(r0.b - box.h) > 0.5) textRect = r0;
    }
    return { kind: 'shape', id, name, ...box, geom: g.geom, fill, line, text, textBox: isText || undefined, textRect };
}

/** A cell's lines, one per edge: a Line, null for "no line", absent for "not said here". */
type Edges = { t?: Line | null; b?: Line | null; l?: Line | null; r?: Line | null };
interface CellLook { fill?: Paint; text?: Color; bold?: boolean; edges: Edges }
type CellLookFor = ((ri: number, ci: number, rows: number, cols: number) => CellLook) & { background?: Paint };
const DEFAULT_TABLE_STYLE = '{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}';

/** A style part's borders as written: the region's outer edges and the lines between its cells. */
type PartBorders = Partial<Record<'left' | 'right' | 'top' | 'bottom' | 'insideH' | 'insideV', Line | null>>;
interface PartLook { fill?: Paint; text?: Color; bold?: boolean; bdr: PartBorders }

function tablePartLook(part: El | null, r: Res): PartLook {
    const out: PartLook = { bdr: {} };
    if (!part) return out;
    const tc = kid(part, 'tcStyle'), tx = kid(part, 'tcTxStyle');
    const fillEl = kid(tc, 'fill');
    const fill = fillEl ? fillOf(fillEl, r) : styleFill(tc, r);
    if (fill) out.fill = fill;
    const text = colorIn(tx, r.ctx) ?? colorIn(kid(tx, 'fontRef'), r.ctx);
    if (text) out.text = text;
    if (attr(tx, 'b') === 'on') out.bold = true;
    const bdr = kid(tc, 'tcBdr');
    for (const side of ['left', 'right', 'top', 'bottom', 'insideH', 'insideV'] as const) {
        const b = kid(bdr, side);
        if (!b) continue;
        const ln = lineOf(kid(b, 'ln'), r) ?? styleLine(b, r); // an explicit line, or a theme line (lnRef)
        if (ln !== undefined) out.bdr[side] = ln;
    }
    return out;
}

/**
 * How a table cell looks before its own `tcPr`. A table names its style by GUID; PowerPoint writes
 * the definition of every style a deck uses into `ppt/tableStyles.xml`, so the parts there
 * (whole table, bands, first/last row and column) are read generically. A style the file doesn't
 * define comes from PowerPoint's built-in definitions where we have them
 * (builtin-table-styles.ts); any other gives plain cells.
 *
 * Borders are per edge. A part covers a region — the whole table, one row (header, total, a
 * band), or one column — and its `top/bottom/left/right` lines apply on that region's outer edges,
 * `insideH/insideV` between its cells. Parts layer as PowerPoint layers them; a later part's line
 * (or its "no line") replaces an earlier one, and a part that says nothing about an edge leaves it.
 */
function tableLook(tblPr: El | null, r: Res, styles: El | null): CellLookFor | null {
    const id = ((kid(tblPr, 'tableStyleId')?.textContent || '').trim() || attr(styles, 'def') || DEFAULT_TABLE_STYLE).toUpperCase();
    const flag = (n: string) => bool(tblPr, n) ?? false;
    const f = { firstRow: flag('firstRow'), lastRow: flag('lastRow'), firstCol: flag('firstCol'), lastCol: flag('lastCol'), bandRow: flag('bandRow'), bandCol: flag('bandCol') };
    let def = kids(styles, 'tblStyle').find(st => (attr(st, 'styleId') || '').toUpperCase() === id);
    if (!def) {
        const builtin = builtinTableStyleXml(id);
        def = builtin ? kid(r.pkg.parse(builtin), 'tblStyle') ?? undefined : undefined;
    }
    if (!def) return null;
    const part = (n: string) => tablePartLook(kid(def!, n), r);
    const tblBg = kid(def, 'tblBg');
    const background = tblBg ? (kid(tblBg, 'fill') ? fillOf(kid(tblBg, 'fill'), r) : styleFill(tblBg, r)) : undefined;
    const P = { whole: part('wholeTbl'), b1H: part('band1H'), b2H: part('band2H'), b1V: part('band1V'), b2V: part('band2V'),
        firstRow: part('firstRow'), lastRow: part('lastRow'), firstCol: part('firstCol'), lastCol: part('lastCol') };
    const lookFor: CellLookFor = (ri, ci, rows, cols) => {
        // Each layer with the region it covers: [top row, bottom row, left col, right col].
        const all: [number, number, number, number] = [0, rows - 1, 0, cols - 1];
        const row: [number, number, number, number] = [ri, ri, 0, cols - 1];
        const col: [number, number, number, number] = [0, rows - 1, ci, ci];
        const layers: [PartLook, [number, number, number, number]][] = [[P.whole, all]];
        const br = ri - (f.firstRow ? 1 : 0), bc = ci - (f.firstCol ? 1 : 0);
        const inBody = (!f.firstRow || ri > 0) && (!f.lastRow || ri < rows - 1);
        const inBodyCol = (!f.firstCol || ci > 0) && (!f.lastCol || ci < cols - 1);
        if (f.bandCol && bc >= 0 && inBodyCol) layers.push([bc % 2 === 0 ? P.b1V : P.b2V, col]);
        if (f.bandRow && br >= 0 && inBody) layers.push([br % 2 === 0 ? P.b1H : P.b2H, row]);
        if (f.firstCol && ci === 0) layers.push([P.firstCol, col]);
        if (f.lastCol && ci === cols - 1) layers.push([P.lastCol, col]);
        if (f.firstRow && ri === 0) layers.push([P.firstRow, row]);
        if (f.lastRow && ri === rows - 1) layers.push([P.lastRow, row]);
        const out: CellLook = { edges: {} };
        for (const [l, [r0, r1, c0, c1]] of layers) {
            if (l.fill) out.fill = l.fill;
            if (l.text) out.text = l.text;
            if (l.bold) out.bold = true;
            const pick = (outer: keyof PartBorders, inner: keyof PartBorders, onEdge: boolean) => (onEdge ? l.bdr[outer] : l.bdr[inner]);
            const edge = { t: pick('top', 'insideH', ri === r0), b: pick('bottom', 'insideH', ri === r1),
                l: pick('left', 'insideV', ci === c0), r: pick('right', 'insideV', ci === c1) };
            for (const k of ['t', 'b', 'l', 'r'] as const) if (edge[k] !== undefined) out.edges[k] = edge[k];
        }
        return out;
    };
    // The table's own background (tblBg) shows through cells that have no fill.
    if (background && background.kind !== 'none') lookFor.background = background;
    return lookFor;
}

/**
 * About how tall a table cell's text is, for growing rows to fit: each paragraph's lines at half
 * an em a character, at its own size and line spacing, plus the cell's margins. An estimate (the
 * importer has no fonts to measure with), but it keeps a row stored as 0 tall from collapsing.
 */
function cellTextHeight(t: TextBody | undefined, width: number): number {
    if (!t) return 0;
    const avail = Math.max(8, width - t.insets.l - t.insets.r);
    if (t.vert) {
        // Turned or stacked text runs DOWN the row: the row holds the text's length, spread over
        // as many lines as fit across the column (stacked: a line per character).
        const sizeOf = (p: Paragraph) => Math.max(0, ...p.runs.filter(r => !r.br && r.text).map(r => r.size ?? t.defaults?.size ?? 0)) || 18;
        const lineH = (p: Paragraph) => sizeOf(p) * 1.2 * (t.lineSpacing ?? 1);
        let length = 0;
        if (t.vert === 'stacked') {
            for (const p of t.paragraphs) length = Math.max(length, p.runs.reduce((a, r) => a + r.text.length, 0) * lineH(p));
        } else {
            const across = Math.max(1, Math.floor(avail / Math.max(...t.paragraphs.map(lineH), 1)));
            const total = t.paragraphs.reduce((a, p) => a + p.runs.reduce((b, r) => b + r.text.length, 0) * sizeOf(p) * 0.5, 0);
            length = (total / Math.max(1, across - t.paragraphs.length + 1)) * 1.15;   // a little slack for word breaks
        }
        return length + t.insets.t + t.insets.b;
    }
    let h = 0;
    for (const p of t.paragraphs) {
        const runs = p.runs.filter(r => !r.br);
        // The paragraph-end size only sets the height of an empty paragraph (a 32pt end mark after
        // 8pt text doesn't make the line 32pt: n90223 in LibreOffice's corpus).
        const textSize = Math.max(0, ...runs.filter(r => r.text).map(r => r.size ?? t.defaults?.size ?? 0));
        const size = (textSize || (p.endSize ?? 0)) || 18;
        const chars = runs.reduce((a, r) => a + r.text.length, 0);
        const lines = Math.max(1, Math.ceil((chars * size * 0.5) / avail)) + p.runs.filter(r => r.br).length;
        h += lines * size * 1.2 * (t.lineSpacing ?? 1) + (p.spaceBefore ?? 0) + (p.spaceAfter ?? 0);
    }
    return h + t.insets.t + t.insets.b;
}

/** Tables become a group of cell rectangles with text; charts/diagrams/objects a labelled frame. */
function readGraphicFrame(el: El, level: Level, sc: SlideCtx, frame: Frame, id: number, name: string, depth = 0): Item | null {
    const r: Res = { pkg: sc.pkg, part: level.part, ctx: sc.ctx };
    const box0 = boxOf(kid(el, 'xfrm'));
    if (!box0) return null;
    const gd = path(el, 'graphic', 'graphicData');
    const tbl = kid(gd, 'tbl');
    if (tbl) {
        const cols = kids(kid(tbl, 'tblGrid'), 'gridCol').map(c => px(num(c, 'w')));
        const look = tableLook(kid(tbl, 'tblPr'), r, sc.tableStyles);
        const cells: Item[] = [];
        // The same table cell by cell, for a native Yappy table when its look fits one.
        const grid: TableItem['rows'] = [];
        let cid = 1_000_000 + id * 1000;
        const rowsEl = kids(tbl, 'tr');
        // Pass 1: every cell's text, fill and lines, and so each row's real height — a stored
        // row height is a minimum (PowerPoint grows a row to fit its text, and some files store 0).
        type Cell = { covered?: { h?: boolean; v?: boolean }; span: number; rowSpan: number; col: number; w: number;
            text?: TextBody; fill: Paint; border: Line | null; sides: TableCell['borders']; split?: boolean };
        const parsed: Cell[][] = rowsEl.map((tr, ri) => {
            const out: Cell[] = [];
            // One a:tc per grid column: a cell spanning columns is followed by hMerge placeholders
            // for the ones it covers. (Counting the span AND the placeholders put every later cell
            // a column too far right.) A writer that leaves the placeholders out is caught by
            // `spanEnd`: the next real cell starts after the span.
            let ci = 0, spanEnd = 0;
            for (const tc of kids(tr, 'tc')) {
                const span = Math.max(1, num(tc, 'gridSpan', 1));
                if (!bool(tc, 'hMerge') && ci < spanEnd) ci = spanEnd;
                const col = ci;
                const w = cols.slice(col, col + span).reduce((a, b) => a + b, 0);
                ci += 1;
                if (!bool(tc, 'hMerge')) spanEnd = col + span;
                if (bool(tc, 'hMerge') || bool(tc, 'vMerge')) {
                    out.push({ covered: { h: bool(tc, 'hMerge') || undefined, v: bool(tc, 'vMerge') || undefined }, span, rowSpan: 1, col, w,
                        fill: { kind: 'none' }, border: null, sides: { l: null, r: null, t: null, b: null } });
                    continue;
                }
                const tcPr = kid(tc, 'tcPr');
                const cl = look ? look(ri, col, rowsEl.length, cols.length) : null;
                const styleFont: TextChain['fontRef'] = cl?.text ? { color: cl.text } : undefined;
                const text = textBodyOf(kid(tc, 'txBody'), { levels: [sc.defaultText], bodyPr: [], fontRef: styleFont }, r);
                if (text && cl?.bold) text.paragraphs.forEach(p => p.runs.forEach(run => { if (run.bold === undefined) run.bold = true; }));
                if (text) {
                    text.insets = { l: px(num(tcPr, 'marL', 91440)), r: px(num(tcPr, 'marR', 91440)), t: px(num(tcPr, 'marT', 45720)), b: px(num(tcPr, 'marB', 45720)) };
                    text.anchor = attr(tcPr, 'anchor') === 'ctr' ? 'ctr' : attr(tcPr, 'anchor') === 'b' ? 'b' : 't';
                    // A cell's text direction is on its tcPr, not its bodyPr.
                    const vert = vertOf(attr(tcPr, 'vert'));
                    if (vert) text.vert = vert; else delete text.vert;
                }
                const fill = fillOf(tcPr, r) ?? cl?.fill ?? { kind: 'none' };
                // Each edge: the cell's own line, else the style's, else (no style at all) a light grey.
                const side = (n: string, k: keyof Edges): Line | null => {
                    const own = lineOf(kid(tcPr, n), r);
                    if (own !== undefined) return own;
                    return cl ? cl.edges[k] ?? null : { width: 1, color: { hex: '#bfbfbf' } };
                };
                const sides = { l: side('lnL', 'l'), r: side('lnR', 'r'), t: side('lnT', 't'), b: side('lnB', 'b') };
                // One outline when all four edges agree; otherwise the edges are drawn one by one.
                const same = (a: Line | null, b: Line | null) => (!a && !b) || (!!a && !!b && a.width === b.width && a.color.hex === b.color.hex && (a.color.alpha ?? 1) === (b.color.alpha ?? 1) && a.dash === b.dash);
                const border = [sides.r, sides.t, sides.b].every(x => same(x, sides.l)) ? sides.l : null;
                out.push({ span, rowSpan: Math.max(1, num(tc, 'rowSpan', 1)), col, w, text, fill, border, sides,
                    ...(border === null && Object.values(sides).some(Boolean) && { split: true }) });
            }
            return out;
        });
        // The estimate is rough (no fonts to measure with), so it only overrules a stored height
        // that is clearly too short — 0, or under 70 % of it — and otherwise the file's height stands.
        const fit = (stored: number, need: number) => (stored < need * 0.7 ? need : stored);
        const heights = rowsEl.map((tr, ri) => fit(px(num(tr, 'h')),
            Math.max(0, ...parsed[ri].filter(c => !c.covered && c.rowSpan === 1).map(c => cellTextHeight(c.text, c.w)))));
        // A cell spanning rows that needs more room than they give grows the last of them.
        parsed.forEach((row, ri) => row.forEach(c => {
            if (c.covered || c.rowSpan < 2) return;
            const last = Math.min(rowsEl.length, ri + c.rowSpan) - 1;
            const have = heights.slice(ri, last + 1).reduce((a, b) => a + b, 0);
            const need = cellTextHeight(c.text, c.w);
            if (fit(have, need) > have) heights[last] += need - have;
        }));
        // Pass 2: place them. Edge lines go on top of every cell fill, as PowerPoint draws them.
        let y = box0.y;
        const edgeLines: Item[] = [];
        const drawnEdges = new Set<string>();
        parsed.forEach((row, ri) => {
            const cellsOut: TableCell[] = [];
            grid.push({ h: heights[ri], cells: cellsOut });
            for (const c of row) {
                if (c.covered) { cellsOut.push({ fill: c.fill, borders: c.sides, hMerge: c.covered.h, vMerge: c.covered.v }); continue; }
                const x = box0.x + cols.slice(0, c.col).reduce((a, b) => a + b, 0);
                const cellH = heights.slice(ri, ri + c.rowSpan).reduce((a, b) => a + b, 0);
                cells.push({ kind: 'shape', id: cid++, name: `${name} cell`, ...frame({ x, y, w: c.w, h: cellH, rot: 0, flipH: false, flipV: false }),
                    geom: { kind: 'preset', prst: 'rect' }, fill: c.fill, line: c.border, text: c.text });
                if (c.split) {
                    const seg = (x0: number, y0: number, x1: number, y1: number, line: Line | null) => {
                        if (!line) return;
                        const key = [x0, y0, x1, y1].map(v => Math.round(v * 10)).join(',');
                        if (drawnEdges.has(key)) return;   // an edge two cells share is drawn once
                        drawnEdges.add(key);
                        edgeLines.push({ kind: 'connector', id: cid++, name: `${name} rule`,
                            ...frame({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, rot: 0, flipH: false, flipV: false }),
                            geom: { kind: 'preset', prst: 'line' }, line });
                    };
                    seg(x, y, x + c.w, y, c.sides.t); seg(x, y + cellH, x + c.w, y + cellH, c.sides.b);
                    seg(x, y, x, y + cellH, c.sides.l); seg(x + c.w, y, x + c.w, y + cellH, c.sides.r);
                }
                cellsOut.push({ text: c.text ?? undefined, fill: c.fill, borders: c.sides,
                    gridSpan: c.span > 1 ? c.span : undefined, rowSpan: c.rowSpan > 1 ? c.rowSpan : undefined });
            }
            y += heights[ri];
        });
        if (!cells.length) return null;
        cells.push(...edgeLines);
        if (look?.background) {
            const b = bounds(cells);
            cells.unshift({ kind: 'shape', id: cid++, name: `${name} background`, x: b.x, y: b.y, w: b.w, h: b.h, rot: 0, flipH: false, flipV: false,
                geom: { kind: 'preset', prst: 'rect' }, fill: look.background, line: null } as Item);
        }
        const group: GroupItem = { kind: 'group', id, name, ...bounds(cells), children: cells };
        // A table under a background, with a row that doesn't fill the grid, or turned by its
        // group, only fits as its drawing.
        const fr = frame({ ...box0, w: cols.reduce((a, b) => a + b, 0), h: grid.reduce((a, rw) => a + rw.h, 0) });
        if (look?.background || fr.rot || fr.flipH || fr.flipV || grid.some(rw => rw.cells.length !== cols.length)) return group;
        const sx = fr.w / Math.max(1e-6, cols.reduce((a, b) => a + b, 0)), sy = fr.h / Math.max(1e-6, grid.reduce((a, rw) => a + rw.h, 0));
        const f = (n: string) => bool(kid(tbl, 'tblPr'), n) ?? false;
        return { kind: 'table', id, name, x: fr.x, y: fr.y, w: fr.w, h: fr.h,
            cols: cols.map(cw => cw * sx), rows: grid.map(rw => ({ ...rw, h: rw.h * sy })),
            firstRow: f('firstRow') || undefined, bandRow: f('bandRow') || undefined, fallback: group };
    }
    const uri = attr(gd, 'uri') || '';
    if (/diagram/.test(uri)) {
        const drawn = smartArtDrawing(gd, level, sc, frame, box0, id, name, depth);
        if (drawn) return drawn;
        const listed = smartArtText(gd, level, sc, frame, box0, id, name, r);
        if (listed) return listed;
    }
    if (/drawingml\/2006\/chart$/.test(uri)) {
        const chart = chartOf(gd, level, sc);
        if (chart) return { kind: 'chart', id, name, ...frame(box0), chart };
    }
    if (/chartex$/i.test(uri)) {
        // An Office 2016 chart: drawn from its data as a group of shapes, the data in its alt text;
        // else the picture PowerPoint saved in the Fallback.
        const spec = chartexOf(gd, level, sc);
        const b = frame(box0);
        let next = 3_000_000 + id * 2000;
        const drawn = spec ? chartOpsGroup(layoutChartex(spec, b.x, b.y, b.w, b.h), id, name, { x: b.x, y: b.y, w: b.w, h: b.h }, () => next++) : null;
        if (drawn && spec) {
            drawn.descr = chartexSummary(spec);
            return drawn;
        }
        for (const fb of MC_FALLBACK.get(el) ?? []) {
            const got = readOne(fb, level, sc, frame, depth, false);
            const one = Array.isArray(got) ? got[0] : got;
            if (one) return one;
        }
    }
    const preview = previewOf(gd, r, sc);
    if (preview) return preview(id, name, frame(box0));
    const what = /chart/.test(uri) ? 'Chart' : /diagram/.test(uri) ? 'SmartArt diagram' : 'Embedded object';
    sc.warnings.push(`${what} "${name}" was imported as a placeholder frame.`);
    return { kind: 'shape', id, name, ...frame(box0), geom: { kind: 'preset', prst: 'rect' },
        fill: { kind: 'solid', color: { hex: '#f1f3f5' } }, line: { width: 1, color: { hex: '#adb5bd' }, dash: 'dash' },
        text: { paragraphs: [{ runs: [{ text: `${what}: ${name}`, size: 16, color: { hex: '#495057' } }], align: 'ctr' }], anchor: 'ctr', insets: { l: 8, t: 8, r: 8, b: 8 }, wrap: true } };
}


/**
 * The picture an object we can't model shows instead of itself: an embedded or linked OLE object's
 * fallback `p:pic` (PowerPoint 2010+, inside `mc:Fallback`), or, for PowerPoint 2007 files, the
 * `v:imagedata` of the legacy VML shape whose id is the object's `spid`. Other graphic frames get
 * the first picture they carry. Returns a builder for the item, or null with no readable picture.
 * Follows DeckCraft `crates/pptx/src/read/shapes.rs` (`frame`, `vml_preview`; MIT/Apache).
 */
function previewOf(gd: El | null, r: Res, sc: SlideCtx): ((id: number, name: string, b: Box) => Item) | null {
    const ole = findDeep(gd, 'oleObj', 3);
    const uri = attr(gd, 'uri') || '';
    if (!ole && /chart|diagram/.test(uri)) return null; // those have their own placeholder wording
    const pic = ole ? kid(ole, 'pic') : null;
    const bf = pic ? kid(pic, 'blipFill') : (findDeep(gd, 'blip', 8)?.parentElement ?? null);
    let media = bf ? blipMedia(bf, r) : null;
    if (!media && ole) media = vmlPreview(r, attr(ole, 'spid'));
    if (!media) return null;
    const label = ole ? (attr(ole, 'progId') || attr(ole, 'name') || 'Object') : (uri.split('/').pop() || 'Object');
    sc.warnings.push(`Embedded object "${label}" was imported as its preview picture; the object itself can't be edited in Yappy.`);
    // The fallback picture's own fill and outline: PowerPoint draws them behind and around the
    // preview (old equation objects on coloured boxes).
    const spPr = pic ? kid(pic, 'spPr') : null;
    const fill = spPr ? fillOf(spPr, r) : undefined;
    const line = spPr ? lineOf(kid(spPr, 'ln'), r) : undefined;
    const src = bf ? kid(bf, 'srcRect') : null;
    const crop = src ? { l: num(src, 'l') / 100000, t: num(src, 't') / 100000, r: num(src, 'r') / 100000, b: num(src, 'b') / 100000 } : undefined;
    return (id, name, b) => {
        const picture: Item = { kind: 'picture', id, name, ...b, media: media!, crop };
        if ((!fill || fill.kind === 'none') && !line) return picture;
        const box = { x: b.x, y: b.y, w: b.w, h: b.h };
        const back: Item = { kind: 'shape', id: 2_000_000 + id, name: `${name} frame`, ...box, geom: { kind: 'preset', prst: 'rect' },
            fill: fill ?? { kind: 'none' }, line: line ?? null };
        const g: GroupItem = { kind: 'group', id, name, ...b, children: [back, { ...picture, id: 2_100_000 + id, ...box }] };
        return g;
    };
}

/** An old-style OLE object's preview: the `v:imagedata` picture of the VML shape with id `spid`. */
function vmlPreview(r: Res, spid: string | null): Media | null {
    if (!spid) return null;
    for (const rel of r.pkg.rels(r.part).values()) {
        // ECMA names it vmlDrawing; some writers use Microsoft's legacyDrawing relationship.
        if ((rel.type !== 'vmlDrawing' && rel.type !== 'legacyDrawing') || rel.external) continue;
        const root = r.pkg.xml(rel.target);
        if (!root) continue;
        for (const s of Array.from(root.getElementsByTagName('*'))) {
            if (s.localName !== 'shape' || attr(s, 'id') !== spid) continue;
            const img = Array.from(s.getElementsByTagName('*')).find(e => e.localName === 'imagedata');
            const rid = attr(img, 'o:relid') || attr(img, 'r:id');
            const target = rid ? r.pkg.rels(rel.target).get(rid) : undefined;
            if (!target || target.external) return null;
            return mediaAt(r.pkg, target.target);
        }
    }
    return null;
}

/** Plot elements we can draw, with what they become; 3-D charts come in flat. */
const PLOTS: Record<string, ChartKind> = {
    barChart: 'column', bar3DChart: 'column', lineChart: 'line', line3DChart: 'line',
    areaChart: 'area', area3DChart: 'area', pieChart: 'pie', pie3DChart: 'pie', ofPieChart: 'pie', doughnutChart: 'doughnut',
    scatterChart: 'scatter', bubbleChart: 'bubble', radarChart: 'radar', stockChart: 'stock',
};

/** A number format that shows a date (`m/d/yyyy`, `d-mmm-yy`, `[$-409]mmmm yyyy`…): d, m or y outside quotes and brackets. */
export function isDateFormat(code: string): boolean {
    const bare = code.replace(/"[^"]*"/g, '').replace(/\[[^\]]*\]/g, '').replace(/\\./g, '');
    return !/^general$/i.test(bare.trim()) && /[dmy]/i.test(bare) && !/[#0?]/.test(bare);
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/**
 * A spreadsheet date serial as `code` shows it: days since 30 Dec 1899 (1 Jan 1904 in a 1904
 * workbook), formatted with the code's day, month and year parts (time parts are left out).
 */
export function formatExcelDate(serial: number, code: string, date1904 = false): string {
    const ms = Date.UTC(1899, 11, 30) + (Math.floor(serial) + (date1904 ? 1462 : 0)) * 86400000;
    const d = new Date(ms);
    if (!Number.isFinite(d.getTime())) return String(serial);
    const y = d.getUTCFullYear(), m = d.getUTCMonth(), day = d.getUTCDate();
    const bare = code.replace(/\[[^\]]*\]/g, '').replace(/;.*$/, '');
    return bare.replace(/"([^"]*)"|\\(.)|yyyy|yy|mmmm|mmm|mm|m|dddd|ddd|dd|d|[hs]+|AM\/PM|[:.]?[hs]/gi, (tok, quoted, escaped) => {
        if (quoted !== undefined) return quoted;
        if (escaped !== undefined) return escaped;
        switch (tok.toLowerCase()) {
            case 'yyyy': return String(y);
            case 'yy': return String(y % 100).padStart(2, '0');
            case 'mmmm': return MONTHS[m];
            case 'mmm': return MONTHS[m].slice(0, 3);
            case 'mm': return String(m + 1).padStart(2, '0');
            case 'm': return String(m + 1);
            case 'dddd': return d.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
            case 'ddd': return d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
            case 'dd': return String(day).padStart(2, '0');
            case 'd': return String(day);
            default: return '';   // hours, minutes, seconds, AM/PM: dates only
        }
    }).replace(/\s+$/, '').replace(/[:.\s]+$/, '');
}

/**
 * A PowerPoint chart (`c:chartSpace`) as a data chart: its first plot we can draw (column/bar,
 * line, area, pie, doughnut), the series with their names, values and colours, the categories,
 * title, legend, data labels, gridlines and value-axis range — read from the values PowerPoint
 * cached in the chart part, so the embedded workbook isn't needed. null for scatter, radar,
 * stock, bubble and the 2016 chart types (`cx:`): those keep the labelled placeholder.
 */
function chartOf(gd: El | null, level: Level, sc: SlideCtx): ChartSpec | null {
    const ref = findDeep(gd, 'chart', 2);
    const rel = ref ? sc.pkg.rels(level.part).get(attr(ref, 'r:id') || '') : undefined;
    const root = rel && !rel.external ? sc.pkg.xml(rel.target) : null;
    const chart = kid(root, 'chart');
    const plotArea = kid(chart, 'plotArea');
    if (!plotArea) return null;
    const plot = elementKids(plotArea).find(k => PLOTS[k.localName]);
    if (!plot) return null;
    const plots = elementKids(plotArea).filter(k => /Chart$/.test(k.localName));
    const kindOfGroup = (g: El): ChartKind | undefined => {
        let k = PLOTS[g.localName];
        if (k === 'column' && attr(kid(g, 'barDir'), 'val') === 'bar') k = 'bar';
        if (k === 'radar' && attr(kid(g, 'radarStyle'), 'val') === 'filled') k = 'filledRadar';
        return k;
    };
    const kind = kindOfGroup(plot)!;
    // A column, line or area chart combines with groups of those types, each series keeping its
    // type and value axis (a group on another value axis than the first is on the secondary one).
    // Any other chart takes groups of its own type (two scatter groups on their own axes are one
    // chart). Groups that don't fit are left out, and said so.
    const combo = canCombine(kind);
    const groups = plots.filter(g => (combo ? canCombine(kindOfGroup(g)) : g.localName === plot.localName));
    const left = plots.filter(g => !groups.includes(g)).map(g => g.localName.replace(/(3D)?Chart$/, ''));
    if (left.length) sc.warnings.push(`A combination chart came in without its ${[...new Set(left)].join(' and ')} part.`);
    const valIds = new Set(kids(plotArea, 'valAx').map(a => attr(kid(a, 'axId'), 'val')));
    const valAxisOf = (g: El) => kids(g, 'axId').map(a => attr(a, 'val')).find(id => valIds.has(id)) ?? null;
    const primaryAxis = valAxisOf(groups[0]);
    const xy = kind === 'scatter' || kind === 'bubble';
    const date1904 = attr(kid(root, 'date1904'), 'val') === '1';
    const grouping = attr(kid(plot, 'grouping'), 'val') || '';
    // A chart resolves scheme colours against its own theme override (a colour scheme copied in
    // from the workbook it was made in), when it has one, and its own colour-map override.
    let ctx = sc.ctx;
    const overridePart = sc.pkg.relOfType(rel!.target, 'themeOverride');
    const scheme = overridePart ? kid(sc.pkg.xml(overridePart), 'clrScheme') : null;
    if (scheme) {
        const colors = { ...ctx.theme.colors, ...schemeColors(scheme) };
        ctx = { ...ctx, theme: { ...ctx.theme, colors } };
    }
    const clrOvr = kid(root, 'clrMapOvr');
    if (clrOvr && clrOvr.attributes.length) {
        const m: Record<string, string> = { ...ctx.clrMap };
        for (let i = 0; i < clrOvr.attributes.length; i++) m[clrOvr.attributes[i].localName ?? clrOvr.attributes[i].name] = clrOvr.attributes[i].value;
        ctx = { ...ctx, clrMap: m };
    }
    // Cached points: `c:pt idx` with `c:v`, in a str/num cache, a literal, or a multi-level cache's
    // first level. `labels`: category labels, where a number cache in a date format holds day
    // numbers to show as dates (a stock chart's trading days).
    const points = (holder: El | null, labels = false): string[] => {
        const cache = findDeep(holder, 'strCache', 3) ?? findDeep(holder, 'numCache', 3) ?? findDeep(holder, 'strLit', 2) ?? findDeep(holder, 'numLit', 2)
            ?? kid(findDeep(holder, 'multiLvlStrCache', 3), 'lvl');
        if (!cache) return [];
        const count = Math.min(10000, num(kid(cache, 'ptCount'), 'val'));
        const out: string[] = new Array(Math.max(0, count)).fill('');
        const code = /num/.test(cache.localName) ? kid(cache, 'formatCode')?.textContent ?? '' : '';
        const dates = labels && !!code && isDateFormat(code);
        for (const pt of kids(cache, 'pt')) {
            const i = num(pt, 'idx');
            if (!(i >= 0 && i < 10000)) continue;
            const v = kid(pt, 'v')?.textContent ?? '';
            out[i] = dates && v.trim() && Number.isFinite(Number(v)) ? formatExcelDate(Number(v), attr(pt, 'formatCode') || code, date1904) : v;
        }
        return out;
    };
    const entries = groups.flatMap(g => kids(g, 'ser').map(el => ({ el, kind: kindOfGroup(g), secondary: combo && valAxisOf(g) !== primaryAxis })))
        .slice(0, 64);
    const sers = entries.map(e => e.el);
    if (!sers.length) return null;
    const numbers = (holder: El | null) => points(holder).map(v => (v === '' ? null : Number.isFinite(Number(v)) ? Number(v) : null));
    // Scatter and bubble series name their X values (`c:xVal`) and Y values (`c:yVal`); a series
    // without X values is numbered 1, 2, 3…
    const xsOf = (s: El) => points(kid(s, xy ? 'xVal' : 'cat') ?? kid(s, 'cat'), true);
    let categories = xsOf(sers[0]);
    let series: ChartSeries[] = sers.map((s, i) => {
        const values = numbers(kid(s, xy ? 'yVal' : 'val') ?? kid(s, 'val'));
        const sizes = kind === 'bubble' ? numbers(kid(s, 'bubbleSize')) : null;
        const name = points(kid(s, 'tx'))[0] || kid(s, 'tx')?.textContent?.trim() || `Series ${i + 1}`;
        const spPr = kid(s, 'spPr');
        // A markers-only series (scatter) has no line: its colour is its marker's.
        const color = colorIn(kid(spPr, 'solidFill'), ctx) ?? colorIn(kid(kid(spPr, 'ln'), 'solidFill'), ctx)
            ?? colorIn(kid(path(s, 'marker', 'spPr'), 'solidFill'), ctx);
        const own = entries[i].kind;
        return { name, values, ...(sizes && { sizes }), ...(color && { color: color.hex }),
            ...(combo && canCombine(own) && own !== kind && { kind: own }), ...(entries[i].secondary && { secondary: true }) };
    });
    if (xy && sers.length > 1) {
        // One X column holds every series' points. Series that share their X values (the usual
        // case) keep it as it is. Series with their own are stacked into one column, each series'
        // rows one block after another and the series empty outside its block: no point is lost
        // (a series can have several points at one X) and each line keeps its own order.
        const own = sers.map(xsOf);
        const shared = own.every(xs => !xs.length || (xs.length === categories.length && xs.every((x, k) => x === categories[k])));
        if (!shared) {
            const blocks = series.map((s, j) => {
                const xs = own[j].length ? own[j] : categories;
                return Math.max(xs.length, s.values.length);
            });
            const total = blocks.reduce((a, b) => a + b, 0);
            const merged: string[] = [];
            series = series.map((s, j) => {
                const xs = own[j].length ? own[j] : categories;
                const start = merged.length;
                for (let k = 0; k < blocks[j]; k++) merged.push(xs[k] ?? '');
                const values: (number | null)[] = new Array(total).fill(null);
                const sizes = s.sizes ? new Array<number | null>(total).fill(null) : undefined;
                for (let k = 0; k < blocks[j]; k++) { values[start + k] = s.values[k] ?? null; if (sizes) sizes[start + k] = s.sizes?.[k] ?? null; }
                return { ...s, values, ...(sizes && { sizes }) };
            });
            categories = merged;
            sc.warnings.push('A scatter chart\'s series had their own X values; they were merged into one X column.');
        }
    }
    // X values as numbers read ("0.70000000000000007" is 0.7).
    // (Excel shows 15 significant digits.)
    if (xy) categories = categories.map(c => (c.trim() && Number.isFinite(Number(c)) ? String(Number(Number(c).toPrecision(15))) : c));
    const n = Math.max(categories.length, ...series.map(s => Math.max(s.values.length, s.sizes?.length ?? 0)));
    while (categories.length < n) categories.push(String(categories.length + 1));
    // Scatter lines: a style that draws them, on a series that has a line.
    const style = attr(kid(plot, 'scatterStyle'), 'val') || 'marker';
    const lines = kind === 'scatter' && /line|smooth/i.test(style)
        && sers.some(s => !kid(kid(kid(s, 'spPr'), 'ln'), 'noFill'));
    const smooth = lines && (/smooth/i.test(style) || sers.some(s => ['1', 'true'].includes(attr(kid(s, 'smooth'), 'val') || '')));
    const titleEl = kid(chart, 'title');
    const title = titleEl
        ? (findAll(titleEl, 't', 8).map(t => t.textContent ?? '').join('').trim() || (series.length === 1 ? series[0].name : ''))
        : '';
    const legendPos = attr(path(chart, 'legend', 'legendPos'), 'val');
    // The range and gridlines are the primary value axis's: the one the chart's first group is
    // measured on (a combination chart's other axis can come first in the file). Scatter and
    // bubble charts have two value axes; theirs is the vertical one (Y).
    const valAx = (xy && kids(plotArea, 'valAx').find(a => /^[lr]$/.test(attr(kid(a, 'axPos'), 'val') || '')))
        || (primaryAxis !== null && kids(plotArea, 'valAx').find(a => attr(kid(a, 'axId'), 'val') === primaryAxis)) || kid(plotArea, 'valAx');
    const scaling = kid(valAx, 'scaling');
    const lbl = (holder: El | null) => { const d = kid(holder, 'dLbls'); return !!d && (attr(kid(d, 'showVal'), 'val') === '1' || attr(kid(d, 'showPercent'), 'val') === '1'); };
    const max = attr(kid(scaling, 'max'), 'val'), min = attr(kid(scaling, 'min'), 'val');
    return {
        kind, categories, series,
        ...(title && { title }),
        ...((grouping === 'stacked' || grouping === 'percentStacked') && { stacked: true }),
        ...(grouping === 'percentStacked' && { percent: true }),
        legend: !kid(chart, 'legend') ? 'none' : legendPos === 'b' ? 'bottom' : legendPos === 't' ? 'top' : 'right',
        ...((lbl(plot) || sers.some(lbl)) && { dataLabels: true }),
        gridlines: !!kid(valAx, 'majorGridlines'),
        ...(max !== null && Number.isFinite(Number(max)) && { yMax: Number(max) }),
        ...(min !== null && Number.isFinite(Number(min)) && { yMin: Number(min) }),
        ...(lines && { lines: true }),
        ...(smooth && { smooth: true }),
    };
}

/** Office 2016 chart layouts we draw (`cx:series layoutId`); `regionMap` keeps PowerPoint's picture. */
const CHARTEX_KINDS: Record<string, ChartexKind> = {
    waterfall: 'waterfall', funnel: 'funnel', clusteredColumn: 'histogram', boxWhisker: 'boxWhisker', treemap: 'treemap', sunburst: 'sunburst',
};

/**
 * An Office 2016 chart (`cx:chartSpace` in a `chartEx` part): its layout, the cached data each
 * series names (`cx:chartData` levels of points: categories, outer category levels, values) and
 * the layout's options (waterfall totals, histogram binning, quartile method). A histogram with a
 * `paretoLine` series is a Pareto chart. null for layouts we don't draw and unreadable parts.
 * Follows DeckCraft `crates/pptx/src/read/chartex.rs` (MIT/Apache).
 */
function chartexOf(gd: El | null, level: Level, sc: SlideCtx): ChartexSpec | null {
    const ref = findDeep(gd, 'chart', 2);
    const rel = ref ? sc.pkg.rels(level.part).get(attr(ref, 'r:id') || '') : undefined;
    const root = rel && !rel.external ? sc.pkg.xml(rel.target) : null;
    if (!root || root.localName !== 'chartSpace') return null;
    const MAX = 100_000;
    const lvlPoints = (lvl: El | null): string[] => {
        if (!lvl) return [];
        const pts = kids(lvl, 'pt').slice(0, MAX);
        const n = Math.min(MAX, Math.max(num(lvl, 'ptCount'), ...pts.map(p => num(p, 'idx') + 1), 0));
        const out = new Array<string>(n).fill('');
        for (const p of pts) { const i = num(p, 'idx'); if (i >= 0 && i < n) out[i] = p.textContent ?? ''; }
        return out;
    };
    type Data = { categories: string[]; levels: string[][]; values: (number | null)[] };
    const datas = new Map<string, Data>();
    for (const d of kids(kid(root, 'chartData'), 'data').slice(0, 64)) {
        const out: Data = { categories: [], levels: [], values: [] };
        for (const dim of kids(d)) {
            const lvls = kids(dim, 'lvl');
            const type = attr(dim, 'type') || '';
            if (dim.localName === 'strDim' || (dim.localName === 'numDim' && type === 'cat')) {
                out.categories = lvlPoints(lvls[0] ?? null);
                out.levels = lvls.slice(1, 8).map(lvlPoints);
            } else if (dim.localName === 'numDim' && (type === 'val' || type === 'size' || !out.values.length)) {
                out.values = lvlPoints(lvls[0] ?? null).map(v => (v.trim() && Number.isFinite(Number(v)) ? Number(v) : null));
            }
        }
        datas.set(attr(d, 'id') || '0', out);
    }
    const chart = kid(root, 'chart');
    const region = path(chart, 'plotArea', 'plotAreaRegion');
    if (!region) return null;
    let kind: ChartexKind | null = null;
    let pareto = false;
    const spec: ChartexSpec = { kind: 'funnel', categories: [], series: [] };
    for (const s of kids(region, 'series').slice(0, 256)) {
        const layout = attr(s, 'layoutId') || '';
        if (layout === 'paretoLine') { pareto = true; continue; }
        const k = CHARTEX_KINDS[layout];
        if (!k) return null;
        if (bool(s, 'hidden')) continue;
        kind ??= k;
        const d = datas.get(attr(kid(s, 'dataId'), 'val') || '0');
        if (!d) continue;
        const name = findDeep(kid(s, 'tx'), 'v', 3)?.textContent ?? '';
        if (!spec.categories.length && (d.categories.length || d.levels.length)) {
            spec.categories = d.categories;
            spec.levels = d.levels;
        }
        spec.series.push({ name, values: d.values, ...(k === 'boxWhisker' && { categories: d.categories }) });
        const lp = kid(s, 'layoutPr');
        const subtotals = kids(kid(lp, 'subtotals'), 'idx').map(i => num(i, 'val')).filter(i => i >= 0);
        if (subtotals.length) spec.subtotals = subtotals;
        const bin = kid(lp, 'binning');
        if (bin) {
            const count = num(kid(bin, 'binCount'), 'val'), size = Number(attr(kid(bin, 'binSize'), 'val'));
            spec.binning = { ...(count > 0 && { count }), ...(size > 0 && Number.isFinite(size) && { size }) };
        }
        if (attr(kid(lp, 'statistics'), 'quartileMethod') === 'inclusive') spec.inclusive = true;
        const labels = kid(s, 'dataLabels');
        if (labels && !bool(labels, 'hidden') && attr(kid(labels, 'visibility'), 'value') !== '0') spec.dataLabels = true;
    }
    // No cached values (Excel keeps a chart's data in the sheet): nothing to draw from.
    if (!kind || !spec.series.some(x => x.values.some(v => v !== null))) return null;
    spec.kind = kind === 'histogram' && pareto ? 'pareto' : kind;
    // A title element without text is PowerPoint's automatic "Chart Title".
    const title = kid(chart, 'title');
    // Its text is cached once (`cx:txData/cx:v`) and again as rich text (`a:t`): take one of them.
    if (title) {
        const cached = findAll(title, 'v', 8).map(t => t.textContent ?? '').join('').trim();
        spec.title = cached || findAll(title, 't', 8).map(t => t.textContent ?? '').join('').trim() || 'Chart Title';
    }
    const legend = kid(chart, 'legend');
    spec.legend = !legend ? 'none' : attr(legend, 'pos') === 'b' ? 'bottom' : 'top';
    const accents = ['accent1', 'accent2', 'accent3', 'accent4', 'accent5', 'accent6'].map(a => sc.ctx.theme.colors[a]).filter((c): c is string => !!c);
    if (accents.length === 6) spec.colors = accents;
    return spec;
}

/**
 * SmartArt as the shapes PowerPoint last drew for it. Besides the diagram's data and layout
 * (which only PowerPoint's layout engine can turn into geometry), every SmartArt saved since
 * Office 2010 carries a `diagramDrawing` part: plain DrawingML shapes in the frame's own
 * coordinates. The data part names it (`dsp:dataModelExt relId`, a relationship of the slide);
 * failing that, a slide with a single drawing part has only one candidate.
 */
function smartArtDrawing(gd: El | null, level: Level, sc: SlideCtx, frame: Frame, box0: Box, id: number, name: string, depth: number): Item | null {
    const rels = sc.pkg.rels(level.part);
    const dm = attr(kid(gd, 'relIds'), 'r:dm');
    const dataPart = dm ? rels.get(dm) : undefined;
    let drawingPart: string | undefined;
    if (dataPart && !dataPart.external) {
        const ext = findDeep(sc.pkg.xml(dataPart.target), 'dataModelExt', 6);
        const rel = ext ? rels.get(attr(ext, 'relId') || '') : undefined;
        if (rel && !rel.external) drawingPart = rel.target;
    }
    if (!drawingPart) {
        const all = [...rels.values()].filter(r => r.type === 'diagramDrawing' && !r.external);
        if (all.length === 1) drawingPart = all[0].target;
    }
    if (!drawingPart) return null;
    const tree = kid(sc.pkg.xml(drawingPart), 'spTree');
    if (!tree) return null;
    const inner: Frame = b => frame({ ...b, x: b.x + box0.x, y: b.y + box0.y });
    const children = readShapes(tree, { part: drawingPart, tree }, sc, inner, depth + 1, true);
    if (!children.length) return null;
    // Diagram shapes all carry id 0; give them ids of their own so nothing can glue to the wrong one.
    let next = 2_000_000 + id * 1000;
    const renumber = (items: Item[]) => items.forEach(it => { it.id = next++; if (it.kind === 'group') renumber(it.children); });
    renumber(children);
    return { kind: 'group', id, name, ...bounds(children), children };
}

/**
 * SmartArt saved without a drawing (older files, other apps): only PowerPoint's layout engine
 * could place its shapes, but the data part still holds every item and its nesting, so the text
 * comes in as an outline — top-level items as paragraphs, their children as bullets — instead
 * of being lost behind an empty frame.
 */
function smartArtText(gd: El | null, level: Level, sc: SlideCtx, frame: Frame, box0: Box, id: number, name: string, r: Res): Item | null {
    const dm = attr(kid(gd, 'relIds'), 'r:dm');
    const rel = dm ? sc.pkg.rels(level.part).get(dm) : undefined;
    if (!rel || rel.external) return null;
    const model = sc.pkg.xml(rel.target);
    const pts = new Map<string, El>();
    for (const pt of kids(kid(model, 'ptLst'), 'pt')) pts.set(attr(pt, 'modelId') || '', pt);
    const childrenOf = new Map<string, { id: string; ord: number }[]>();
    for (const c of kids(kid(model, 'cxnLst'), 'cxn')) {
        if ((attr(c, 'type') || 'parOf') !== 'parOf') continue;
        const src = attr(c, 'srcId') || '', dest = attr(c, 'destId') || '';
        if (!childrenOf.has(src)) childrenOf.set(src, []);
        childrenOf.get(src)!.push({ id: dest, ord: num(c, 'srcOrd') });
    }
    const root = [...pts.values()].find(pt => attr(pt, 'type') === 'doc');
    if (!root) return null;
    const paragraphs: Paragraph[] = [];
    const seen = new Set<string>();
    const walk = (ptId: string, depth: number) => {
        if (seen.has(ptId) || depth > 16 || paragraphs.length > 500) return; // cycles, hostile nesting
        seen.add(ptId);
        for (const ch of (childrenOf.get(ptId) ?? []).sort((a, b) => a.ord - b.ord)) {
            const pt = pts.get(ch.id);
            const type = attr(pt, 'type') || 'node';
            if (!pt || (type !== 'node' && type !== 'asst')) continue;
            const body = textBodyOf(kid(pt, 't'), { levels: [sc.defaultText], bodyPr: [] }, r);
            for (const para of body?.paragraphs ?? []) {
                if (!para.runs.some(run => !run.br && run.text.trim())) continue;
                paragraphs.push({ ...para, align: 'l', level: depth, ...(depth > 0 ? { bullet: 'char' as const } : {}),
                    runs: para.runs.map(run => ({ ...run, size: run.size ?? (depth > 0 ? 16 : 18), bold: run.bold ?? (depth === 0 ? true : undefined) })) });
            }
            walk(ch.id, depth + 1);
        }
    };
    walk(attr(root, 'modelId') || '', 0);
    if (!paragraphs.length) return null;
    sc.warnings.push(`SmartArt diagram "${name}" had no saved drawing; its text was imported as a list.`);
    return { kind: 'shape', id, name, ...frame(box0), geom: { kind: 'preset', prst: 'rect' }, fill: { kind: 'none' }, line: null, textBox: true,
        text: { paragraphs, anchor: 'ctr', insets: { l: 8, t: 8, r: 8, b: 8 }, wrap: true } };
}

/** The first descendant with this local name, searching at most `depth` levels down. */
function findDeep(el: El | null, local: string, depth: number): El | null {
    if (!el || depth < 0) return null;
    for (const k of elementKids(el)) {
        if (k.localName === local) return k;
        const f = findDeep(k, local, depth - 1);
        if (f) return f;
    }
    return null;
}

// ── Background, transition ──────────────────────────────────────────────────────────────────

function backgroundOf(cSld: El | null, r: Res): Slide['background'] | undefined {
    const bg = kid(cSld, 'bg');
    if (!bg) return undefined;
    const bgPr = kid(bg, 'bgPr');
    if (bgPr) {
        const p = fillOf(bgPr, r);
        return p;
    }
    const ref = kid(bg, 'bgRef');
    if (ref) {
        const idx = num(ref, 'idx');
        const list = idx >= 1001 ? r.ctx.theme.bgFills : r.ctx.theme.fills;
        const f = list[idx >= 1001 ? idx - 1001 : idx - 1];
        const p = f ? paintOf(f, { ...r, ctx: { ...r.ctx, phClr: colorIn(ref, r.ctx) ?? undefined } }) : undefined;
        return p ?? (colorIn(ref, r.ctx) ? { kind: 'solid', color: colorIn(ref, r.ctx)! } : undefined);
    }
    return undefined;
}

/**
 * A slide's speaker notes as plain text: the body placeholder of its notes slide, one line per
 * paragraph, `a:br` as a line break. Fields (`a:fld`, e.g. a slide number typed into the notes)
 * keep the text PowerPoint last rendered for them. Formatting and list levels are not kept.
 */
function notesOf(pkg: Pkg, slidePart: string): string | undefined {
    const notesPart = pkg.relOfType(slidePart, 'notesSlide');
    const tree = notesPart ? path(pkg.xml(notesPart), 'cSld', 'spTree') : null;
    if (!tree) return undefined;
    const lines: string[] = [];
    const visit = (parent: El) => {
        for (const el of elementKids(parent)) {
            if (el.localName === 'grpSp') { visit(el); continue; }
            if (el.localName !== 'sp') continue;
            const ph = phOf(nvPrOf(el));
            // The notes body is the `body` placeholder (or an untyped one, which defaults to obj);
            // the slide image, header, date, footer and number placeholders are not notes.
            if (!ph || (ph.type !== 'body' && ph.type !== 'obj')) continue;
            for (const p of kids(kid(el, 'txBody'), 'p')) {
                let line = '';
                for (const r of kids(p)) {
                    if (r.localName === 'r' || r.localName === 'fld') line += kid(r, 't')?.textContent ?? '';
                    else if (r.localName === 'br') line += '\n';
                }
                lines.push(line);
            }
        }
    };
    visit(tree);
    const text = lines.join('\n').replace(/\s+$/, '');
    return text.trim() ? text : undefined;
}

function transitionOf(root: El): Transition | undefined {
    // Morph lives in a p159 Choice whose Fallback is a fade. The general AlternateContent rule
    // (UNDERSTOOD) takes that Fallback, and must keep doing so for other p159 content, so the
    // Choice is looked at here, for this one element.
    for (const ac of kids(root, 'AlternateContent')) {
        for (const ch of kids(ac, 'Choice')) {
            const tr = kid(ch, 'transition');
            if (tr && kid(tr, 'morph')) {
                const spd = attr(tr, 'spd');
                const durationMs = attr(tr, 'p14:dur') !== null ? num(tr, 'p14:dur') : spd === 'fast' ? 500 : spd === 'slow' ? 1000 : 750;
                return { kind: 'morph', durationMs };
            }
        }
    }
    const t = elementKids(root).find(k => k.localName === 'transition');
    if (!t) return undefined;
    const fx = kids(t).find(k => k.localName !== 'sndAc' && k.localName !== 'extLst');
    if (!fx) return undefined;
    const spd = attr(t, 'spd');
    const durationMs = attr(t, 'p14:dur') !== null ? num(t, 'p14:dur') : spd === 'fast' ? 500 : spd === 'slow' ? 1000 : 750;
    const dir = attr(fx, 'dir');
    // Cover and pull also take diagonals ("lu", "rd"…): the horizontal part is the nearest we draw.
    const side = (d: string | null): 'l' | 'r' | 'u' | 'd' => (d?.[0] === 'r' || d?.[0] === 'u' || d?.[0] === 'd' ? d[0] : 'l') as 'l' | 'r' | 'u' | 'd';
    switch (fx.localName) {
        case 'push': case 'cover': case 'pull': case 'wipe':
            return { kind: fx.localName, dir: side(dir), durationMs };
        case 'split':
            return { kind: 'split', orient: attr(fx, 'orient') === 'vert' ? 'vert' : 'horz', inward: dir === 'in' || undefined, durationMs };
        case 'zoom': return { kind: 'zoom', zoomIn: dir !== 'out', durationMs };
        case 'morph': return { kind: 'morph', durationMs };
        case 'cut': return undefined;
        default: return { kind: 'fade', durationMs };
    }
}

/**
 * The slide's build animations (`p:timing`): the main sequence's effects in playing order. Each
 * effect node (`p:cTn` with a presetClass) gives the class, preset, subtype and start; its
 * behaviours give the target shape, the duration and, for a spin, the angle. Motion paths,
 * media and triggered (interactive) sequences are not read; they are counted in `skipped`.
 */
function animsOf(root: El, warn: (s: string) => void): DeckAnim[] {
    const tnLst = path(root, 'timing', 'tnLst');
    if (!tnLst) return [];
    const out: DeckAnim[] = [];
    let skipped = 0;
    const effects: El[] = [];
    const visit = (el: El, depth: number) => {
        if (depth > 40) return;
        for (const k of elementKids(el)) {
            if (k.localName === 'seq') {
                const tn = kid(k, 'cTn');
                const type = attr(tn, 'nodeType');
                if (type && type !== 'mainSeq') {
                    // Interactive (triggered) sequence. One that only plays/pauses a clip is
                    // PowerPoint's click-the-video control, which a clip in Yappy does anyway.
                    if (!onlyMediaCalls(tn)) skipped++;
                    continue;
                }
            }
            if (k.localName === 'cTn' && attr(k, 'presetClass') === 'mediacall') continue; // see applyMediaTiming
            if (k.localName === 'cTn' && attr(k, 'presetClass')) { effects.push(k); continue; }
            visit(k, depth + 1);
        }
    };
    visit(tnLst, 0);
    for (const tn of effects) {
        const cls = attr(tn, 'presetClass');
        if (cls !== 'entr' && cls !== 'exit' && cls !== 'emph') { skipped++; continue; }
        const presetId = num(tn, 'presetID');
        const subtype = num(tn, 'presetSubtype');
        const nodeType = attr(tn, 'nodeType');
        const start = nodeType === 'clickEffect' ? 'click' : nodeType === 'afterEffect' ? 'after' : 'with';
        const delay = Number(attr(path(tn, 'stCondLst', 'cond'), 'delay'));
        // Behaviours: every cBhvr's cTn; the target is the first shape any of them names.
        const bhvrs = findAll(kid(tn, 'childTnLst'), 'cBhvr', 4);
        const spTgt = bhvrs.map(b => findDeep(b, 'spTgt', 2)).find(Boolean);
        const target = spTgt ? num(spTgt, 'spid') : NaN;
        if (!Number.isFinite(target) || findDeep(spTgt!, 'txEl', 1)) { skipped++; continue; } // paragraph builds: not modelled
        const durs = bhvrs.map(b => Number(attr(kid(b, 'cTn'), 'dur'))).filter(d => Number.isFinite(d) && d > 1);
        const durationMs = durs.length ? Math.max(...durs) : 500;
        const { effect, known } = effectOf(cls, presetId);
        if (!known) warn(`An animation PowerPoint calls preset ${presetId} (${cls}) came in as a plain ${effect}.`);
        const rotBy = findAll(kid(tn, 'childTnLst'), 'animRot', 2)[0];
        const repeatCount = attr(tn, 'repeatCount');
        out.push({
            target, cls, effect, presetId, subtype, start,
            durationMs, delayMs: Number.isFinite(delay) ? Math.max(0, delay) : 0,
            ...(sideOf(subtype) && (effect === 'fly' || effect === 'wipe') && { dir: sideOf(subtype) }),
            ...(effect === 'spin' && rotBy && { degrees: num(rotBy, 'by') / 60000 }),
            ...(repeatCount === 'indefinite' ? { repeat: -1 } : repeatCount && Number(repeatCount) > 1000 ? { repeat: Math.round(Number(repeatCount) / 1000) } : {}),
        });
    }
    if (skipped) warn(`${skipped} animation(s) couldn't be imported (motion paths, triggered or by-paragraph effects).`);
    return out;
}

/** True when every effect under `tn` is a media call (play, pause, stop a clip). */
function onlyMediaCalls(tn: El | null): boolean {
    const effects = descendants(tn, 'cTn', 12).filter(c => attr(c, 'presetClass'));
    return effects.length > 0 && effects.every(c => attr(c, 'presetClass') === 'mediacall');
}

/**
 * A clip's playback options live in the slide's timing tree: `p:video` / `p:audio` >
 * `p:cMediaNode` holds mute, volume and Loop until Stopped (`repeatCount="indefinite"`), and a
 * `playFrom` media call in the main sequence that no click comes before is Start ▸ Automatically.
 * Copied onto the slide's media items (DeckCraft `read/timing.rs` `media_settings`).
 */
function applyMediaTiming(root: El, items: Item[]): void {
    const tnLst = path(root, 'timing', 'tnLst');
    if (!tnLst) return;
    const clips = new Map<number, MediaItem>();
    const walk = (list: Item[]) => list.forEach(it => { if (it.kind === 'media') clips.set(it.id, it); else if (it.kind === 'group') walk(it.children); });
    walk(items);
    if (!clips.size) return;
    const spidOf = (el: El | null) => { const t = findDeep(el, 'spTgt', 6); return t ? num(t, 'spid', NaN) : NaN; };
    for (const node of [...descendants(tnLst, 'video', 12), ...descendants(tnLst, 'audio', 12)]) {
        const cm = kid(node, 'cMediaNode');
        const clip = clips.get(spidOf(kid(cm, 'tgtEl')));
        if (!cm || !clip) continue;
        const vol = attr(cm, 'vol');
        if (bool(cm, 'mute') || (vol !== null && Number(vol) === 0)) clip.muted = true;
        if (attr(kid(cm, 'cTn'), 'repeatCount') === 'indefinite') clip.loop = true;
    }
    // The main sequence in document order: a playFrom before any click effect starts on its own.
    const main = descendants(tnLst, 'cTn', 8).find(c => attr(c, 'nodeType') === 'mainSeq');
    if (!main) return;
    for (const c of descendants(main, 'cTn', 40).filter(c => attr(c, 'presetClass'))) {
        if (attr(c, 'nodeType') === 'clickEffect') break;
        if (attr(c, 'presetClass') !== 'mediacall') continue;
        const cmd = descendants(c, 'cmd', 3)[0];
        if (!/^playFrom/.test(attr(cmd, 'cmd') || '')) continue;
        const clip = clips.get(spidOf(cmd));
        if (clip) clip.autoplay = true;
    }
}

/** Every descendant with this local name, nested ones included, in document order. */
function descendants(el: El | null, local: string, depth: number): El[] {
    if (!el || depth < 0) return [];
    const out: El[] = [];
    for (const k of elementKids(el)) {
        if (k.localName === local) out.push(k);
        out.push(...descendants(k, local, depth - 1));
    }
    return out;
}

function findAll(el: El | null, local: string, depth: number): El[] {
    if (!el || depth < 0) return [];
    const out: El[] = [];
    for (const k of elementKids(el)) {
        if (k.localName === local) out.push(k);
        else out.push(...findAll(k, local, depth - 1));
    }
    return out;
}

/** `advTm` on the slide's transition: advance by itself after this many ms. */
function advanceAfterOf(root: El): number | undefined {
    const t = elementKids(root).find(k => k.localName === 'transition');
    const v = t ? attr(t, 'advTm') : null;
    const ms = v !== null ? Number(v) : NaN;
    return Number.isFinite(ms) && ms > 0 ? ms : undefined;
}

/**
 * Sections (`p14:sectionLst` in the presentation's extLst): slide part → the name of the section
 * that STARTS at that slide. Empty sections, and slides PowerPoint puts in an unnamed default
 * section, start nothing.
 */
function sectionsOf(pres: El, presRels: Map<string, { target: string }>): Map<string, string> {
    const out = new Map<string, string>();
    const partOfSldId = new Map<string, string>();
    for (const s of kids(kid(pres, 'sldIdLst'), 'sldId')) {
        const rel = presRels.get(attr(s, 'r:id') || '');
        const id = attr(s, 'id');
        if (rel && id) partOfSldId.set(id, rel.target);
    }
    const lst = findDeep(kid(pres, 'extLst'), 'sectionLst', 4);
    for (const sec of kids(lst, 'section')) {
        const name = (attr(sec, 'name') || '').trim();
        const first = kids(kid(sec, 'sldIdLst'), 'sldId')[0];
        const part = first ? partOfSldId.get(attr(first, 'id') || '') : undefined;
        if (name && part && !out.has(part)) out.set(part, name);
    }
    return out;
}

// ── Entry ───────────────────────────────────────────────────────────────────────────────────

export function readPptx(bytes: Uint8Array, opts: ReadOptions = {}): ReadResult {
    const warnings: string[] = [];
    const warn = (s: string) => { if (warnings.length < 200 && !warnings.includes(s)) warnings.push(s); };
    const parseXml = opts.parseXml ?? ((s: string) => new DOMParser().parseFromString(s, 'application/xml'));

    let files: Record<string, Uint8Array>;
    let entries = 0, total = 0;
    try {
        files = unzipSync(bytes, {
            filter: (f) => {
                entries++;
                total += f.originalSize;
                return entries <= MAX_ENTRIES && f.originalSize <= MAX_PART_BYTES && total <= MAX_TOTAL_BYTES;
            },
        });
    } catch {
        throw new Error('This file is not a PowerPoint presentation (it is not a valid .pptx package).');
    }
    if (entries > MAX_ENTRIES || total > MAX_TOTAL_BYTES) warn('The file is very large; some parts were skipped.');
    const pkg = new Pkg(files, parseXml, warn);

    const presPart = pkg.relOfType('', 'officeDocument') ?? 'ppt/presentation.xml';
    const pres = pkg.xml(presPart);
    if (!pres || pres.localName !== 'presentation') throw new Error('This file is not a PowerPoint presentation (no presentation part).');
    const sz = kid(pres, 'sldSz');
    const width = sz ? Math.max(1, px(num(sz, 'cx', 9144000))) : 960;
    const height = sz ? Math.max(1, px(num(sz, 'cy', 5143500))) : 540;
    const defaultText = kid(pres, 'defaultTextStyle');
    const presRels = pkg.rels(presPart);
    const tableStylesPart = pkg.relOfType(presPart, 'tableStyles');
    const tableStyles = tableStylesPart ? pkg.xml(tableStylesPart) : null;

    const slideParts: string[] = [];
    const seen = new Set<string>();
    for (const s of kids(kid(pres, 'sldIdLst'), 'sldId')) {
        const rel = presRels.get(attr(s, 'r:id') || '');
        if (rel && !seen.has(rel.target) && slideParts.length < MAX_SLIDES) { seen.add(rel.target); slideParts.push(rel.target); }
    }

    const themeCache = new Map<string, Theme>();
    const themeFor = (masterPart: string) => {
        const tp = pkg.relOfType(masterPart, 'theme');
        if (!tp) return readTheme(null);
        if (!themeCache.has(tp)) themeCache.set(tp, readTheme(pkg.xml(tp)));
        return themeCache.get(tp)!;
    };
    const clrMapOf = (el: El | null): Record<string, string> | null => {
        if (!el) return null;
        const m: Record<string, string> = {};
        for (let i = 0; i < el.attributes.length; i++) m[el.attributes[i].localName ?? el.attributes[i].name] = el.attributes[i].value;
        return m;
    };

    const sections = sectionsOf(pres, presRels);
    const slides: Slide[] = [];
    slideParts.forEach((part, si) => {
        const root = pkg.xml(part);
        if (!root) { warn(`Slide ${si + 1} couldn't be read and was skipped.`); return; }
        const layoutPart = pkg.relOfType(part, 'slideLayout');
        const layoutRoot = layoutPart ? pkg.xml(layoutPart) : null;
        const masterPart = layoutPart ? pkg.relOfType(layoutPart, 'slideMaster') : null;
        const masterRoot = masterPart ? pkg.xml(masterPart) : null;
        const theme = masterPart ? themeFor(masterPart) : readTheme(null);
        const clrMap = clrMapOf(path(root, 'clrMapOvr', 'overrideClrMapping'))
            ?? clrMapOf(path(layoutRoot, 'clrMapOvr', 'overrideClrMapping'))
            ?? clrMapOf(kid(masterRoot, 'clrMap')) ?? DEFAULT_CLRMAP;
        const ctx: Ctx = { theme, clrMap };
        const txStyles = kid(masterRoot, 'txStyles');
        const sc: SlideCtx = {
            pkg, ctx,
            slide: { part, tree: path(root, 'cSld', 'spTree') },
            layout: layoutPart ? { part: layoutPart, tree: path(layoutRoot, 'cSld', 'spTree') } : null,
            master: masterPart ? { part: masterPart, tree: path(masterRoot, 'cSld', 'spTree') } : null,
            masterTx: { title: kid(txStyles, 'titleStyle'), body: kid(txStyles, 'bodyStyle'), other: kid(txStyles, 'otherStyle') },
            defaultText, warnings, count: 0, tableStyles,
        };
        const res = (lv: Level | null): Res => ({ pkg, part: lv?.part ?? part, ctx });
        const background = backgroundOf(kid(root, 'cSld'), res(sc.slide))
            ?? backgroundOf(kid(layoutRoot, 'cSld'), res(sc.layout))
            ?? backgroundOf(kid(masterRoot, 'cSld'), res(sc.master))
            // No <p:bg> anywhere: the slide is plain white, as PowerPoint and LibreOffice draw it.
            // Not bg1 — under a layout's inverted colour map (bg1 → dk1) that turned it black.
            ?? { kind: 'solid', color: { hex: '#ffffff' } };
        sc.background = background;
        // Master artwork under layout artwork under the slide's own — unless a level turns it off.
        const items: Item[] = [];
        const showMaster = bool(root, 'showMasterSp') !== false && bool(layoutRoot, 'showMasterSp') !== false;
        if (sc.master && showMaster) items.push(...readShapes(sc.master.tree, sc.master, sc, IDENTITY, 0, false));
        if (sc.layout && bool(root, 'showMasterSp') !== false) items.push(...readShapes(sc.layout.tree, sc.layout, sc, IDENTITY, 0, false));
        const own = readShapes(sc.slide.tree, sc.slide, sc, IDENTITY, 0, true);
        applyMediaTiming(root, own);
        items.push(...own);
        slides.push({ items, background, transition: transitionOf(root), name: attr(kid(root, 'cSld'), 'name') || undefined, notes: notesOf(pkg, part), key: part,
            ...(attr(root, 'show') === '0' && { hidden: true }),
            ...(advanceAfterOf(root) && { advanceAfterMs: advanceAfterOf(root) }),
            ...(sections.has(part) && { section: sections.get(part) }) });
        const anims = animsOf(root, warn);
        if (anims.length) slides[slides.length - 1].anims = anims;
    });
    if (!slides.length) warn('The presentation has no slides.');
    const title = path(pkg.xml('docProps/core.xml'), 'title')?.textContent || undefined;
    const presPropsPart = pkg.relOfType(presPart, 'presProps');
    const loop = attr(kid(presPropsPart ? pkg.xml(presPropsPart) : null, 'showPr'), 'loop');
    return { deck: { width, height, slides, title, ...((loop === '1' || loop === 'true') && { loop: true }) }, warnings };
}
