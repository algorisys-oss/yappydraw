/**
 * Find & Replace — the document side. Text is searched in text objects, rich text, shape
 * labels and UML class compartments, on the current page or on every page; fonts are listed
 * and swapped across the same scope. The string work is in utils/find-replace.ts.
 *
 * Every page's elements are in `store.elements` (pages are regions of one canvas), and the
 * page an element is on is `ownerSlideIndex`, the same rule the exports use. On an infinite
 * canvas, "this page" is the whole canvas.
 */
import { batch } from 'solid-js';
import type { DrawingElement, RichTextSpan } from '../types';
import { store, setStore, pushToHistory, updateElement, bumpDirtyRevision, setActiveSlide, zoomToSelection, canvasArea } from './app-store';
import { ownerSlideIndex } from '../utils/slide-utils';
import { isPagedDocType } from '../types/slide-types';
import { findMatches, replaceInText, replaceInSpans, type FindOptions } from '../utils/find-replace';
import { countText, addStats, EMPTY_STATS, type TextStats } from '../utils/text-stats';

export type FindScope = 'page' | 'document';

/** One element's matches. `field` is where they are (a rich field counts with its plain twin). */
export interface FindHit {
    slideIndex: number;
    elementId: string;
    field: TextField;
    count: number;
    /** The text around the first match, for the results list. */
    preview: string;
    locked: boolean;
}

type TextField = 'text' | 'containerText' | 'attributesText' | 'methodsText';
const RICH_OF: Partial<Record<TextField, 'richText' | 'richContainerText'>> = { text: 'richText', containerText: 'richContainerText' };
const FIELDS: TextField[] = ['text', 'containerText', 'attributesText', 'methodsText'];

/** The elements in scope, each with the page it is on (−1: off every page, or no pages). */
function inScope(scope: FindScope): { slideIndex: number; el: DrawingElement }[] {
    const paged = isPagedDocType(store.docType) && store.slides.length > 0;
    const out: { slideIndex: number; el: DrawingElement }[] = [];
    for (const el of store.elements) {
        const slideIndex = paged ? ownerSlideIndex(el, store.slides) : -1;
        if (scope === 'page' && paged && slideIndex !== store.activeSlideIndex) continue;
        out.push({ slideIndex, el });
    }
    // Page by page, then in drawing order within a page.
    return paged ? out.sort((a, b) => (a.slideIndex < 0 ? Infinity : a.slideIndex) - (b.slideIndex < 0 ? Infinity : b.slideIndex)) : out;
}

/** The text a field shows (rich spans joined when it has them). A linked frame after the first holds no story. */
function fieldText(el: DrawingElement, f: TextField): string {
    if (f === 'text' && el.threadPrev) return '';
    const rich = RICH_OF[f] ? (el as any)[RICH_OF[f]!] as RichTextSpan[] | undefined : undefined;
    if (rich?.length) return rich.map(s => s.text).join('');
    const v = (el as any)[f];
    return typeof v === 'string' ? v : '';
}

function previewOf(text: string, start: number, end: number): string {
    const a = Math.max(0, start - 20), b = Math.min(text.length, end + 30);
    return (a > 0 ? '…' : '') + text.slice(a, b).replace(/\s+/g, ' ') + (b < text.length ? '…' : '');
}

export type CountScope = 'selection' | 'page' | 'document';

/**
 * Word and character counts over the same text Find & Replace searches (text, rich text, shape
 * labels, UML compartments; a linked text frame's story once), and how many objects hold any.
 * 'page' on a document without pages is the whole drawing.
 */
export function textStatsIn(scope: CountScope): TextStats & { objects: number } {
    let els: DrawingElement[];
    if (scope === 'selection') {
        const ids = new Set(store.selection);
        els = store.elements.filter(e => ids.has(e.id));
    } else {
        els = inScope(scope).map(x => x.el);
    }
    let total = { ...EMPTY_STATS }, objects = 0;
    for (const el of els) {
        let any = false;
        for (const f of FIELDS) {
            const text = fieldText(el, f);
            if (!text.trim()) continue;
            any = true;
            total = addStats(total, countText(text));
        }
        if (any) objects++;
    }
    return { ...total, objects };
}

/** Every element with a match, page by page in drawing order. */
export function findInDocument(query: string, opts: FindOptions = {}, scope: FindScope = 'page'): FindHit[] {
    const hits: FindHit[] = [];
    if (!query) return hits;
    for (const { slideIndex, el } of inScope(scope)) {
        for (const field of FIELDS) {
            const text = fieldText(el, field);
            const m = findMatches(text, query, opts);
            if (m.length) hits.push({ slideIndex, elementId: el.id, field, count: m.length, preview: previewOf(text, m[0].start, m[0].end), locked: !!el.locked });
        }
    }
    return hits;
}

/** The patch that replaces every match in one field of `el`, or null when there are none. */
function fieldPatch(el: DrawingElement, field: TextField, query: string, replacement: string, opts: FindOptions): { patch: Partial<DrawingElement>; count: number } | null {
    if (field === 'text' && el.threadPrev) return null;
    const richKey = RICH_OF[field];
    const rich = richKey ? (el as any)[richKey] as RichTextSpan[] | undefined : undefined;
    if (rich?.length) {
        const r = replaceInSpans(rich, query, replacement, opts);
        if (!r.count) return null;
        return { patch: { [richKey!]: r.spans, [field]: r.spans.map(s => s.text).join('') } as Partial<DrawingElement>, count: r.count };
    }
    const v = (el as any)[field];
    if (typeof v !== 'string') return null;
    const r = replaceInText(v, query, replacement, opts);
    return r.count ? { patch: { [field]: r.text } as Partial<DrawingElement>, count: r.count } : null;
}

/** Apply per-element patches as one undo step. */
function applyPatches(edits: { id: string; patch: Partial<DrawingElement> }[]): void {
    if (!edits.length) return;
    // One patch per element (an element can match in several fields).
    const merged = new Map<string, Partial<DrawingElement>>();
    for (const e of edits) merged.set(e.id, { ...(merged.get(e.id) ?? {}), ...e.patch });
    pushToHistory();
    batch(() => {
        for (const [id, patch] of merged) {
            const el = store.elements.find(x => x.id === id);
            if (!el) continue;
            // The element's own font is the refit trigger (a text box is measured from its
            // text); spread first, so a patch that changes the font wins.
            updateElement(id, (el.type === 'text' || el.type === 'richtext') ? { fontFamily: el.fontFamily, ...patch } : patch);
        }
    });
    bumpDirtyRevision();
}

/**
 * Replace every match in scope. Locked objects are left alone (and counted, so the dialog can
 * say why some matches remain). One undo step.
 */
export function replaceAllInDocument(query: string, replacement: string, opts: FindOptions = {}, scope: FindScope = 'page'): { replaced: number; elements: number; skippedLocked: number } {
    const edits: { id: string; patch: Partial<DrawingElement> }[] = [];
    let replaced = 0, skippedLocked = 0;
    const touched = new Set<string>();
    if (!query) return { replaced: 0, elements: 0, skippedLocked: 0 };
    for (const { el } of inScope(scope)) {
        for (const field of FIELDS) {
            const r = fieldPatch(el, field, query, replacement, opts);
            if (!r) continue;
            if (el.locked) { skippedLocked += r.count; continue; }
            edits.push({ id: el.id, patch: r.patch });
            replaced += r.count;
            touched.add(el.id);
        }
    }
    applyPatches(edits);
    return { replaced, elements: touched.size, skippedLocked };
}

/** Replace the matches in one hit's field (the "Replace" button). One undo step. */
export function replaceInHit(hit: FindHit, query: string, replacement: string, opts: FindOptions = {}): number {
    const el = store.elements.find(e => e.id === hit.elementId);
    if (!el || el.locked) return 0;
    const r = fieldPatch(el, hit.field, query, replacement, opts);
    if (!r) return 0;
    applyPatches([{ id: el.id, patch: r.patch }]);
    return r.count;
}

/** Show a hit: go to its page, select it and bring it into view. */
export async function revealFindHit(hit: FindHit): Promise<void> {
    if (hit.slideIndex >= 0 && hit.slideIndex !== store.activeSlideIndex && hit.slideIndex < store.slides.length) await setActiveSlide(hit.slideIndex, true);
    const el = store.elements.find(e => e.id === hit.elementId);
    if (!el) return;
    setStore('selection', [hit.elementId]);
    bringIntoView(el);
}

/**
 * Keep the zoom, as a word processor's Find does: an object already on screen leaves the view
 * alone, one off screen is centred. Only an object larger than the view zooms (out) to fit.
 * (zoomToSelection would fill the screen with a one-line text box: 300 % and more.)
 */
function bringIntoView(el: DrawingElement): void {
    const { scale, panX, panY } = store.viewState;
    const { width: W, height: H } = canvasArea();
    const x1 = Math.min(el.x, el.x + el.width), x2 = Math.max(el.x, el.x + el.width);
    const y1 = Math.min(el.y, el.y + el.height), y2 = Math.max(el.y, el.y + el.height);
    const margin = 40;
    if ((x2 - x1) * scale > W - 2 * margin || (y2 - y1) * scale > H - 2 * margin) { zoomToSelection(); return; }
    const sx1 = x1 * scale + panX, sx2 = x2 * scale + panX, sy1 = y1 * scale + panY, sy2 = y2 * scale + panY;
    if (sx1 >= margin && sx2 <= W - margin && sy1 >= margin && sy2 <= H - margin) return;
    setStore('viewState', { scale, panX: W / 2 - ((x1 + x2) / 2) * scale, panY: H / 2 - ((y1 + y2) / 2) * scale });
}

// ── Fonts ───────────────────────────────────────────────────────────────────

/** Font a text-bearing element draws in when it names none (the renderers' own defaults). */
const defaultFontOf = (el: DrawingElement) => (el.type === 'text' || el.type === 'richtext') ? 'sans-serif' : 'hand-drawn';
const showsText = (el: DrawingElement) => FIELDS.some(f => fieldText(el, f).trim().length > 0);

/** Every font in scope with how many objects use it (an object counts once per font, rich runs included). */
export function listDocumentFonts(scope: FindScope = 'document'): { font: string; count: number }[] {
    const counts = new Map<string, number>();
    for (const { el } of inScope(scope)) {
        if (!showsText(el)) continue;
        const fonts = new Set<string>([el.fontFamily || defaultFontOf(el)]);
        for (const spans of [el.richText, el.richContainerText]) for (const s of spans ?? []) if (s.fontFamily) fonts.add(s.fontFamily);
        for (const f of fonts) counts.set(f, (counts.get(f) ?? 0) + 1);
    }
    return [...counts].map(([font, count]) => ({ font, count })).sort((a, b) => b.count - a.count || a.font.localeCompare(b.font));
}

/** Swap one font for another everywhere in scope (rich runs and Touch Type letters included); locked objects are skipped. One undo step. */
export function replaceDocumentFont(from: string, to: string, scope: FindScope = 'document'): number {
    if (!from || !to || from === to) return 0;
    const edits: { id: string; patch: Partial<DrawingElement> }[] = [];
    for (const { el } of inScope(scope)) {
        if (el.locked || !showsText(el)) continue;
        const patch: Partial<DrawingElement> = {};
        if ((el.fontFamily || defaultFontOf(el)) === from) patch.fontFamily = to as any;
        for (const key of ['richText', 'richContainerText'] as const) {
            const spans = el[key];
            if (spans?.some(s => s.fontFamily === from)) (patch as any)[key] = spans.map(s => s.fontFamily === from ? { ...s, fontFamily: to } : s);
        }
        // Touch Type letters can each have their own font.
        if (el.charTransforms?.some((c: any) => c?.font === from)) patch.charTransforms = el.charTransforms.map((c: any) => c?.font === from ? { ...c, font: to } : c) as any;
        if (Object.keys(patch).length) edits.push({ id: el.id, patch });
    }
    applyPatches(edits);
    return edits.length;
}
