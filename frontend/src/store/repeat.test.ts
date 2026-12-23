/**
 * Repeat (Ctrl+R): the last move, turn, resize or style change, replayed on the current
 * selection. Plus the step counter that Repeat on Similar now keys its "same edit" test on.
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

const { store, setStore, updateElement, moveSelectedElements, pushToHistory, clearHistory, undo, repeatOnSimilarPlan } = await import("./app-store");
const { repeatLastAction, classifyGesture } = await import("./repeat");
const { recordRepeat, clearRepeat, lastRepeat } = await import("./repeat-record");

const base = (id: string, over: any = {}): any => ({
    id, type: 'rectangle', x: 0, y: 0, width: 10, height: 10, angle: 0,
    strokeColor: '#000000', backgroundColor: 'transparent', fillStyle: 'solid', strokeWidth: 1,
    strokeStyle: 'solid', roughness: 0, opacity: 100, renderStyle: 'architectural', seed: 1,
    roundness: null, locked: false, link: null, layerId: store.activeLayerId, ...over,
});
const el = (id: string) => store.elements.find(e => e.id === id)!;
const f = (id: string, x: number, y: number, width: number, height: number, angle = 0) => ({ id, x, y, width, height, angle });

beforeEach(() => {
    setStore('elements', [base('a'), base('b', { x: 100, y: 100 }), base('c', { x: 200, y: 0, width: 20, height: 40 })]);
    setStore('selection', []);
    clearHistory();
    clearRepeat();
});

describe('classifyGesture', () => {
    it('a body drag is a move', () => {
        expect(classifyGesture([f('a', 0, 0, 10, 10), f('b', 50, 0, 10, 10)], [f('a', 5, -3, 10, 10), f('b', 55, -3, 10, 10)]))
            .toEqual({ kind: 'move', dx: 5, dy: -3 });
    });
    it('frames that moved by different amounts are not a move', () => {
        expect(classifyGesture([f('a', 0, 0, 10, 10), f('b', 50, 0, 10, 10)], [f('a', 5, 0, 10, 10), f('b', 60, 0, 10, 10)])).toBeNull();
    });
    it('a turn keeps sizes and changes every angle by the same amount', () => {
        expect(classifyGesture([f('a', 0, 0, 10, 10, 0.1)], [f('a', 0, 0, 10, 10, 0.6)])).toEqual({ kind: 'rotate', angle: 0.5 });
    });
    it('a resize from the right handle keeps the left edge as its reference', () => {
        expect(classifyGesture([f('a', 0, 0, 10, 10)], [f('a', 0, 0, 20, 10)])).toEqual({ kind: 'scale', sx: 2, sy: 1, fx: 0, fy: 0 });
    });
    it('a resize from the top-left handle keeps the bottom-right corner', () => {
        expect(classifyGesture([f('a', 0, 0, 10, 10)], [f('a', -10, -5, 20, 15)])).toEqual({ kind: 'scale', sx: 2, sy: 1.5, fx: 1, fy: 1 });
    });
    it('nothing changed, or a different set of objects, is not a gesture', () => {
        expect(classifyGesture([f('a', 0, 0, 10, 10)], [f('a', 0, 0, 10, 10)])).toBeNull();
        expect(classifyGesture([f('a', 0, 0, 10, 10)], [f('b', 5, 0, 10, 10)])).toBeNull();
    });
});

describe('repeatLastAction', () => {
    it('with nothing recorded does nothing', () => {
        setStore('selection', ['a']);
        expect(repeatLastAction()).toBe('nothing-recorded');
        expect(store.undoStackLength).toBe(0);
    });

    it('repeats a nudge on another object, as one undo step', () => {
        setStore('selection', ['a']);
        moveSelectedElements(10, 5, true);
        setStore('selection', ['b']);
        const before = store.undoStackLength;
        expect(repeatLastAction()).toBe('done');
        expect([el('b').x, el('b').y]).toEqual([110, 105]);
        expect([el('a').x, el('a').y]).toEqual([10, 5]);
        expect(store.undoStackLength).toBe(before + 1);
        undo();
        expect([el('b').x, el('b').y]).toEqual([100, 100]);
    });

    it('needs a selection', () => {
        recordRepeat({ kind: 'move', dx: 1, dy: 1 });
        expect(repeatLastAction()).toBe('no-selection');
    });

    it('repeats a style change on the selection, and pressing again keeps repeating it', () => {
        setStore('selection', ['a']);
        updateElement('a', { strokeColor: '#ff0000' }, true);
        expect(lastRepeat()).toEqual({ kind: 'style' });
        setStore('selection', ['b']);
        expect(repeatLastAction()).toBe('done');
        expect(el('b').strokeColor).toBe('#ff0000');
        // The repeat did not become the "last edit": it still repeats the red stroke.
        setStore('selection', ['c']);
        expect(repeatLastAction()).toBe('done');
        expect(el('c').strokeColor).toBe('#ff0000');
        // Already red: nothing to do, and no empty undo step.
        const n = store.undoStackLength;
        expect(repeatLastAction()).toBe('no-change');
        expect(store.undoStackLength).toBe(n);
    });

    it('repeats whichever came last: a style change after a move repeats the style', () => {
        setStore('selection', ['a']);
        moveSelectedElements(10, 0, true);
        updateElement('a', { backgroundColor: '#00ff00' }, true);
        setStore('selection', ['b']);
        repeatLastAction();
        expect(el('b').backgroundColor).toBe('#00ff00');
        expect(el('b').x).toBe(100);
    });

    it('a move after a style change repeats the move', () => {
        setStore('selection', ['a']);
        updateElement('a', { backgroundColor: '#00ff00' }, true);
        moveSelectedElements(0, 7, true);
        setStore('selection', ['b']);
        repeatLastAction();
        expect(el('b').backgroundColor).toBe('transparent');
        expect(el('b').y).toBe(107);
    });

    it('repeats a turn about the selection centre', () => {
        recordRepeat({ kind: 'rotate', angle: Math.PI / 6 });
        setStore('selection', ['c']);
        expect(repeatLastAction()).toBe('done');
        expect(el('c').angle).toBeCloseTo(Math.PI / 6, 9);
        expect([el('c').x, el('c').y, el('c').width, el('c').height]).toEqual([200, 0, 20, 40]);
    });

    it('repeats a resize about the same reference point', () => {
        recordRepeat({ kind: 'scale', sx: 2, sy: 0.5, fx: 0, fy: 0 });
        setStore('selection', ['c']);
        expect(repeatLastAction()).toBe('done');
        expect([el('c').x, el('c').y, el('c').width, el('c').height]).toEqual([200, 0, 40, 20]);
    });
});

describe('style edits past the undo depth cap', () => {
    it('a new edit is still told apart from the last one once the stack is full', () => {
        for (let i = 0; i < 60; i++) { pushToHistory(); setStore('elements', (e) => e.id === 'c', 'x', 200 + i + 1); }
        expect(store.undoStackLength).toBe(50);
        updateElement('a', { strokeColor: '#ff0000' }, true);
        updateElement('a', { backgroundColor: '#0000ff' }, true);
        // The second edit is its own step: it changed the fill only.
        expect(repeatOnSimilarPlan()?.changes).toEqual({ backgroundColor: '#0000ff' });
    });
});
