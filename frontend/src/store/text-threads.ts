/**
 * Threaded text in the store: linking frames, unlinking them, and keeping every frame's derived
 * `threadText` in step with the story (see utils/text-thread.ts for the layout).
 *
 * The story is the first frame's `text`. Typography is the story's too: follow-on frames take
 * the first frame's font, size, weight, line height, spacing, colour and alignment, the way one
 * story in Illustrator flows through frames in one set of styles. Threaded frames are fixed
 * boxes (no auto-size, no shrink-to-fit) laid out from the top.
 *
 * `initTextThreadSync()` watches the threaded frames and reflows after any change: typing,
 * resizing, restyling, deleting a frame (the chain closes over the gap), undo. It writes only
 * derived fields, so it never needs history of its own.
 */
import { caseText } from '../utils/text-case';
import { batch, createEffect, createRoot, untrack } from "solid-js";
import { store, setStore, pushToHistory, bumpDirtyRevision } from "./app-store";
import { showToast } from "../components/toast";
import type { DrawingElement } from "../types";
import { flowThread } from "../utils/text-thread";
import { wrapText, resolveFontFamily, getMeasurementRenderer, kerningOf } from "../utils/text-utils";
import { fontShorthand } from "../utils/font-variants";
import { lineHeightPx } from "../utils/text-line-height";

/** Typography a follow-on frame takes from the first frame. */
const STORY_STYLE = ['fontSize', 'fontFamily', 'fontWeight', 'fontStyle', 'fontStretch', 'lineHeight',
    'letterSpacing', 'textColor', 'strokeColor', 'textAlign', 'allCaps', 'smallCaps', 'fontKerning'] as const;

const isText = (el: DrawingElement | undefined): el is DrawingElement => !!el && el.type === 'text';

/** Threadable: a plain text frame (rich text and vertical type keep their own layout engines). */
export const canThread = (el: DrawingElement | undefined): boolean =>
    isText(el) && !(el.richText && el.richText.length) && !el.verticalText;

/**
 * Every chain, first frame first. A link to a deleted frame is closed over: the frame that
 * continued from it continues from its predecessor instead. Cycles are cut.
 */
export function threadChains(elements: DrawingElement[] = store.elements): DrawingElement[][] {
    const byId = new Map(elements.map(e => [e.id, e]));
    const prevOf = new Map<string, string>(); // threadPrev id → element continuing from it
    for (const e of elements) if (isText(e) && e.threadPrev) prevOf.set(e.threadPrev, e.id);
    const nextOf = (e: DrawingElement): DrawingElement | undefined => {
        let id = e.threadNext;
        const seen = new Set<string>();
        while (id && !seen.has(id)) {
            seen.add(id);
            const n = byId.get(id);
            if (n) return isText(n) ? n : undefined;
            id = prevOf.get(id) ? byId.get(prevOf.get(id)!)?.id : undefined; // skip the gap
        }
        return undefined;
    };
    const continues = new Set<string>();
    for (const e of elements) if (isText(e) && e.threadNext) { const n = nextOf(e); if (n) continues.add(n.id); }
    const chains: DrawingElement[][] = [];
    for (const e of elements) {
        if (!isText(e) || !e.threadNext || continues.has(e.id)) continue;
        const chain = [e];
        const seen = new Set([e.id]);
        let n = nextOf(e);
        while (n && !seen.has(n.id)) { chain.push(n); seen.add(n.id); n = n.threadNext ? nextOf(n) : undefined; }
        if (chain.length > 1) chains.push(chain);
    }
    return chains;
}

/** The first frame of the chain `id` belongs to (itself when not threaded). */
export function threadHeadOf(id: string): DrawingElement | undefined {
    for (const c of threadChains()) if (c.some(e => e.id === id)) return c[0];
    return store.elements.find(e => e.id === id);
}

/** Lay every chain out again and write the derived fields that changed. Needs a DOM to measure. */
export function reflowThreads() {
    if (typeof document === 'undefined') return;
    const chains = threadChains();
    const inChain = new Set(chains.flat().map(e => e.id));
    const writes: { id: string; patch: Record<string, unknown> }[] = [];

    for (const chain of chains) {
        const head = chain[0];
        const fontSize = head.fontSize || 20;
        const r = getMeasurementRenderer();
        r.font = fontShorthand(head.fontWeight, head.fontStyle, fontSize, resolveFontFamily(head.fontFamily), head.fontStretch, !!head.smallCaps);
        r.letterSpacing = head.letterSpacing ? `${head.letterSpacing}px` : '0px';
        r.fontKerning = kerningOf(head);
        // All Caps: the frames split the story as it is shown (capitals are wider).
        const flow = flowThread(caseText(head, head.text || ''), chain.map(f => ({ width: f.width, height: f.height })), fontSize,
            lineHeightPx(fontSize, head), (t, w) => wrapText(r, t, w));
        chain.forEach((f, i) => {
            const patch: Record<string, unknown> = {};
            const text = flow.lines[i].join('\n');
            if (f.threadText !== text) patch.threadText = text;
            const overset = i === chain.length - 1 && flow.overset;
            if (!!f.threadOverset !== overset) patch.threadOverset = overset || undefined;
            // Keep the links consistent after a gap was closed over.
            const next = chain[i + 1]?.id, prev = chain[i - 1]?.id;
            if (f.threadNext !== next) patch.threadNext = next;
            if (f.threadPrev !== prev) patch.threadPrev = prev;
            if (f.autoResize) patch.autoResize = false;
            if (f.textFit && f.textFit !== 'none') patch.textFit = 'none';
            if (f.verticalAlign !== 'top') patch.verticalAlign = 'top';
            if (i > 0) for (const k of STORY_STYLE) if ((f as any)[k] !== (head as any)[k]) patch[k] = (head as any)[k];
            if (Object.keys(patch).length) writes.push({ id: f.id, patch });
        });
    }
    // Frames that left every chain: back to drawing their own text.
    for (const e of store.elements) {
        if (inChain.has(e.id)) continue;
        if (e.threadText !== undefined || e.threadOverset || e.threadNext || e.threadPrev) {
            writes.push({ id: e.id, patch: { threadText: undefined, threadOverset: undefined, threadNext: undefined, threadPrev: undefined } });
        }
    }
    if (!writes.length) return;
    batch(() => {
        for (const w of writes) setStore('elements', (e: DrawingElement) => e.id === w.id, w.patch as any);
    });
}

/**
 * Thread `fromId` into `toId`: the story continues in `toId`. When `fromId` already flows
 * somewhere, `toId` goes in between. Any text `toId` had joins the end of the story (as in
 * Illustrator). Returns a reason it couldn't, or true.
 */
export function linkTextThread(fromId: string, toId: string): true | string {
    const from = store.elements.find(e => e.id === fromId), to = store.elements.find(e => e.id === toId);
    if (!canThread(from) || !canThread(to)) return 'Thread text: pick two plain text frames';
    if (fromId === toId) return 'Thread text: pick two different frames';
    const chains = threadChains();
    const chainOf = (id: string) => chains.find(c => c.some(e => e.id === id));
    if (chainOf(toId) && chainOf(toId)![0].id !== toId) return 'Thread text: that frame already continues another story';
    if (chainOf(fromId) && chainOf(fromId) === chainOf(toId)) return 'Thread text: those frames are already threaded';
    const head = chainOf(fromId)?.[0] ?? from!;
    const toChain = chainOf(toId) ?? [to!];
    const tail = toChain[toChain.length - 1];
    const afterFrom = from!.threadNext;

    pushToHistory();
    batch(() => {
        // The other story (toId's, maybe a chain) joins the end of this one.
        const extra = toChain[0].text?.trim() ? toChain[0].text! : '';
        if (extra) setStore('elements', (e: DrawingElement) => e.id === head.id, { text: (head.text || '') + (head.text ? '\n' : '') + extra } as any);
        for (const f of toChain) setStore('elements', (e: DrawingElement) => e.id === f.id, { text: f.id === head.id ? undefined : '' } as any);
        setStore('elements', (e: DrawingElement) => e.id === fromId, { threadNext: toId } as any);
        setStore('elements', (e: DrawingElement) => e.id === toId, { threadPrev: fromId } as any);
        if (afterFrom) {
            setStore('elements', (e: DrawingElement) => e.id === tail.id, { threadNext: afterFrom } as any);
            setStore('elements', (e: DrawingElement) => e.id === afterFrom, { threadPrev: tail.id } as any);
        }
    });
    reflowThreads();
    bumpDirtyRevision();
    return true;
}

/**
 * Break the thread after `id` (Illustrator's Remove Threading at that point). Text stays where
 * it is: `id`'s chain keeps what it shows up to `id`, and the frames after it become a story of
 * their own holding the text they showed. True when there was a link to break.
 */
export function unlinkTextThread(id: string): boolean {
    const chain = threadChains().find(c => c.some(e => e.id === id));
    if (!chain) return false;
    const at = chain.findIndex(e => e.id === id);
    if (at === chain.length - 1) return false;
    const before = chain.slice(0, at + 1), after = chain.slice(at + 1);
    const joined = (fs: DrawingElement[]) => fs.map(f => f.threadText ?? '').filter(Boolean).join('\n');
    pushToHistory();
    batch(() => {
        setStore('elements', (e: DrawingElement) => e.id === chain[0].id, { text: joined(before) } as any);
        setStore('elements', (e: DrawingElement) => e.id === id, { threadNext: undefined } as any);
        setStore('elements', (e: DrawingElement) => e.id === after[0].id, { threadPrev: undefined, text: joined(after) } as any);
    });
    reflowThreads();
    bumpDirtyRevision();
    return true;
}

/** Thread the selection in order: two or more plain text frames, first to last. */
export function threadSelectedText(): boolean {
    const els = store.selection.map(id => store.elements.find(e => e.id === id)).filter(canThread) as DrawingElement[];
    if (els.length < 2) { showToast('Thread text: select two or more text frames', 'info'); return false; }
    for (let i = 0; i + 1 < els.length; i++) {
        const r = linkTextThread(els[i].id, els[i + 1].id);
        if (r !== true) { showToast(r, 'info'); return i > 0; }
    }
    return true;
}

let started = false;
/** Start keeping threads laid out. Called once at startup. */
export function initTextThreadSync() {
    if (started) return;
    started = true;
    createRoot(() => {
        let queued = false;
        createEffect(() => {
            // Track what changes a thread's layout: links, the story, frame sizes, the story's style.
            for (const e of store.elements) {
                if (!e.threadNext && !e.threadPrev && e.threadText === undefined) continue;
                void e.text; void e.width; void e.height; void e.type; void e.richText;
                for (const k of STORY_STYLE) void (e as any)[k];
            }
            void store.elements.length;
            if (queued) return;
            queued = true;
            queueMicrotask(() => { queued = false; untrack(reflowThreads); });
        });
    });
}
