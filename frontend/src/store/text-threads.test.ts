import { describe, it, expect, mock } from "bun:test";

mock.module("../components/toast", () => ({ showToast: () => { } }));
const mem: Record<string, string> = {};
(globalThis as any).window ??= { innerWidth: 1280, innerHeight: 800, addEventListener: () => { }, removeEventListener: () => { } };
(globalThis as any).localStorage ??= { getItem: (k: string) => mem[k] ?? null, setItem: (k: string, v: string) => { mem[k] = v; }, removeItem: (k: string) => { delete mem[k]; } };

(globalThis as any).crypto ??= { randomUUID: () => "uuid-" + Math.random() };
(globalThis as any).document ??= {
    documentElement: { setAttribute: () => { }, classList: { add: () => { }, remove: () => { } }, dataset: {} },
};

const { threadChains, canThread } = await import("./text-threads");

const t = (id: string, extra: any = {}) => ({ id, type: 'text', x: 0, y: 0, width: 100, height: 50, text: '', ...extra }) as any;

describe("threaded text chains", () => {
    it("walks next links from the first frame", () => {
        const els = [t('c', { threadPrev: 'b' }), t('a', { threadNext: 'b' }), t('b', { threadPrev: 'a', threadNext: 'c' })];
        expect(threadChains(els).map(c => c.map(e => e.id))).toEqual([['a', 'b', 'c']]);
    });

    it("closes over a deleted frame", () => {
        const els = [t('a', { threadNext: 'b' }), t('c', { threadPrev: 'b' })];
        expect(threadChains(els).map(c => c.map(e => e.id))).toEqual([['a', 'c']]);
    });

    it("drops a chain whose only link is gone, and cuts cycles", () => {
        expect(threadChains([t('a', { threadNext: 'zzz' })])).toEqual([]);
        const loop = [t('a', { threadNext: 'b', threadPrev: 'b' }), t('b', { threadNext: 'a', threadPrev: 'a' })];
        expect(threadChains(loop).every(c => new Set(c.map(e => e.id)).size === c.length)).toBe(true);
    });

    it("only plain text frames thread", () => {
        expect(canThread(t('a'))).toBe(true);
        expect(canThread(t('a', { richText: [{ text: 'x' }] }))).toBe(false);
        expect(canThread(t('a', { verticalText: true }))).toBe(false);
        expect(canThread({ ...t('a'), type: 'rectangle' })).toBe(false);
    });
});
