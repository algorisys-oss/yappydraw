/**
 * Smart duplicate (Ctrl+D): duplicate, move the copy, and the next Ctrl+D repeats that offset.
 */
import { describe, it, expect, mock, beforeEach } from "bun:test";

mock.module("../components/toast", () => ({ showToast: () => { } }));
mock.module("sweetalert2", () => ({
    default: { fire: async () => ({ isConfirmed: false }), close: () => { } },
}));
const stubNode = (): any => ({
    style: {}, dataset: {},
    setAttribute: () => { }, getAttribute: () => null, removeAttribute: () => { },
    appendChild: (c: any) => c, removeChild: () => { }, remove: () => { },
    addEventListener: () => { }, removeEventListener: () => { },
    classList: { add: () => { }, remove: () => { }, contains: () => false, toggle: () => { } },
    querySelector: () => null, querySelectorAll: () => [],
});
global.window = {
    innerWidth: 1024, innerHeight: 768,
    addEventListener: () => { }, removeEventListener: () => { },
    setTimeout: (globalThis as any).setTimeout, clearTimeout: (globalThis as any).clearTimeout,
} as any;
global.localStorage = { getItem: () => null, setItem: () => { } } as any;
global.crypto = { randomUUID: () => "uuid-" + Math.random() } as any;
global.document = {
    documentElement: { ...stubNode(), setAttribute: () => { } },
    head: stubNode(), body: stubNode(),
    createElement: () => stubNode(), createElementNS: () => stubNode(), createTextNode: () => stubNode(),
    getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    addEventListener: () => { }, removeEventListener: () => { },
} as any;

const { store, setStore, smartDuplicate, moveSelectedElements, clearHistory, undo, deleteElements } = await import("./app-store");

const base = (id: string, over: any = {}): any => ({
    id, type: 'rectangle', x: 0, y: 0, width: 10, height: 10, angle: 0,
    strokeColor: '#000000', backgroundColor: 'transparent', fillStyle: 'solid', strokeWidth: 1,
    strokeStyle: 'solid', roughness: 0, opacity: 100, renderStyle: 'architectural', seed: 1,
    roundness: null, locked: false, link: null, layerId: store.activeLayerId, ...over,
});
const pos = (id: string) => { const e = store.elements.find(e => e.id === id)!; return [e.x, e.y]; };

beforeEach(() => {
    setStore('viewState', { scale: 1, panX: 0, panY: 0 } as any);
    setStore('elements', [base('a'), base('b', { x: 100 })]);
    setStore('selection', ['a']);
    clearHistory();
});

describe('smartDuplicate', () => {
    it('the first copy goes 20 screen px down and right', () => {
        const [c] = smartDuplicate();
        expect(pos(c)).toEqual([20, 20]);
        expect(store.selection).toEqual([c]);
    });

    it('the copy follows a zoom: 20 screen px at 200% is 10 world units', () => {
        setStore('viewState', 'scale', 2);
        const [c] = smartDuplicate();
        expect(pos(c)).toEqual([10, 10]);
    });

    it('after the copy is moved, the next Ctrl+D repeats that offset', () => {
        const [c1] = smartDuplicate();
        moveSelectedElements(30, -20, true);          // copy now at 50, 0: 50 right of the original
        expect(pos(c1)).toEqual([50, 0]);
        const [c2] = smartDuplicate();
        expect(pos(c2)).toEqual([100, 0]);
        const [c3] = smartDuplicate();                // and on along the same line
        expect(pos(c3)).toEqual([150, 0]);
    });

    it('a copy of something else uses the default again', () => {
        const [c1] = smartDuplicate();
        moveSelectedElements(30, -20, true);
        setStore('selection', ['b']);
        const [c2] = smartDuplicate();
        expect(pos(c2)).toEqual([120, 20]);
        expect(c1).not.toBe(c2);
    });

    it('if the original was deleted, it falls back to the default', () => {
        const [c1] = smartDuplicate();
        moveSelectedElements(30, 0, true);
        deleteElements(['a']);
        setStore('selection', [c1]);
        const [c2] = smartDuplicate();
        expect(pos(c2)).toEqual([70, 40]);
    });

    it('several objects moved together keep repeating as one', () => {
        setStore('selection', ['a', 'b']);
        const copies = smartDuplicate();
        moveSelectedElements(0, 40, true);           // copies at (20,60) and (120,60): 20, 60 from the originals
        const next = smartDuplicate();
        expect(next.map(pos)).toEqual([[40, 120], [140, 120]]);
        expect(copies.length).toBe(2);
    });

    it('each Ctrl+D is one undo step', () => {
        const n0 = store.elements.length;
        smartDuplicate();
        undo();
        expect(store.elements.length).toBe(n0);
    });
});
