/**
 * Undo/redo contract tests. They pin down what the History engine does TODAY, so that the
 * change-set engine (docs/design-debt.md items 1-3) can be held to exactly the same behaviour.
 *
 * - Round trip per collection: every undoable collection and singleton, edited in place (as
 *   `setStore` merges do), created and deleted, undoes to a deep-equal document and redoes back.
 * - Stack lengths: callers read `undoStackLength` as "an edit happened" (autosave, the doodle
 *   dialog's Cancel), so a push raises it at once, before any edit.
 * - Selection: undo restores the selection from before the edit; redo the one from before undo.
 */
import { describe, it, expect, beforeEach } from "bun:test";
import {
    S, reconcile, store, setStore, setAnimTimeline, pushToHistory, undo, redo, clearHistory, withoutHistory,
    withCommandHistory, discardLastSnapshot, dropEmptyHistoryStep, getHistoryEntries, jumpToHistory, doc, el, seed,
} from "./history-test-env";
import { unwrap } from "solid-js/store";
import { mock } from "bun:test";
mock.module("../components/menu", () => ({ drawingId: () => null, setDrawingId: () => { } }));
const { documentEditSignature } = await import("../storage/auto-save");

for (const engineKind of ['snapshot', 'diff'] as const) describe(`engine: ${engineKind}`, () => {
beforeEach(() => { S.setHistoryEngine(engineKind, false); seed(); });

/** Each case edits the document the way real code does; the harness pushes first. */
const edits: [string, () => void][] = [
    ['element: merge a top-level prop', () => setStore('elements', e => e.id === 'e2', { x: 99, strokeColor: '#0f0' } as any)],
    ['element: replace a nested array', () => setStore('elements', e => e.id === 'e1', { points: [[1, 1], [9, 9]] } as any)],
    ['element: create', () => setStore('elements', els => [...els, el('e4', { x: 60 })])],
    ['element: delete', () => setStore('elements', els => els.filter(e => e.id !== 'e2'))],
    ['element: reorder (z-order)', () => setStore('elements', els => [els[2], els[0], els[1]])],
    ['element: create + edit + reorder in one step', () => {
        setStore('elements', els => [el('e5'), ...els]);
        setStore('elements', e => e.id === 'e3', { y: 7 } as any);
    }],
    ['layer: create and rename', () => {
        setStore('layers', ls => [...ls, { id: 'L2', name: 'Two', visible: true, locked: false, opacity: 1, order: 1 } as any]);
        setStore('layers', 0, 'name' as any, 'Renamed' as any);
    }],
    ['slide: nested transition merge', () => setStore('slides', 0, 'transition' as any, { type: 'fade', duration: 300 } as any)],
    ['slide: create', () => setStore('slides', ss => [...ss, { ...ss[0], id: 's2', name: 'Two', order: 1 }])],
    ['state: edit', () => setStore('states', 0, 'name' as any, 'Edited' as any)],
    ['symbol: edit a member', () => setStore('symbols', 0, 'elements' as any, 0 as any, 'x' as any, 33 as any)],
    ['artboard: move', () => setStore('artboards', 0, 'x' as any, 50 as any)],
    ['graphic style: nested style merge', () => setStore('graphicStyles', 0, 'style' as any, { strokeColor: '#00f' } as any)],
    ['swatch: recolour', () => setStore('swatches', 0, 'color' as any, '#0f0' as any)],
    ['pattern: nested fill merge', () => setStore('patterns', 0, 'fill' as any, { color: '#f0f' } as any)],
    ['composition track: key edit', () => setStore('compositionTracks', 0, 'keys' as any, 1 as any, 'v' as any, 20 as any)],
    ['tinyfly clip: binding merge', () => setStore('tinyflyClips', 0, 'bindings' as any, { b: 'e2' } as any)],
    ['dimension: delete', () => setStore('dimensionAnnotations', [])],
    ['anim scene: keyframe edit', () => setStore('animScenes', 'sc1' as any, 'layers' as any, 0 as any, 'keyframes' as any, 0 as any, 'frame' as any, 2 as any)],
    ['anim scene: delete a scene', () => setStore('animScenes', reconcile({}) as any)],
    ['anim timeline: keyframe ids', () => setAnimTimeline(tl => ({ ...tl!, layers: tl!.layers.map(l => ({ ...l, keyframes: l.keyframes.map(k => ({ ...k, elementIds: ['e2', 'e3'] })) })) }))],
    ['grid settings: merge', () => setStore('gridSettings', { gridSize: 40 } as any)],
    ['canvas background', () => setStore('canvasBackgroundColor', '#000000')],
];

describe("round trip: undo restores, redo re-applies", () => {
    for (const [name, edit] of edits) {
        it(name, () => {
            const before = doc();
            pushToHistory();
            edit();
            const after = doc();
            expect(after).not.toEqual(before);           // the edit did something
            undo();
            expect(doc()).toEqual(before);
            redo();
            expect(doc()).toEqual(after);
            undo();
            expect(doc()).toEqual(before);
        });
    }

    it("several steps undo one at a time, in order", () => {
        const states = [doc()];
        for (const [, edit] of edits.slice(0, 6)) { pushToHistory(); edit(); states.push(doc()); }
        for (let i = states.length - 2; i >= 0; i--) { undo(); expect(doc()).toEqual(states[i]); }
        for (let i = 1; i < states.length; i++) { redo(); expect(doc()).toEqual(states[i]); }
    });

    it("edits after a push with no push of their own belong to that step (drag moves)", () => {
        const before = doc();
        pushToHistory();
        for (let x = 1; x <= 5; x++) setStore('elements', e => e.id === 'e1', { x } as any);
        undo();
        expect(doc()).toEqual(before);
    });

    it("a new push clears redo", () => {
        pushToHistory(); setStore('canvasBackgroundColor', '#111111');
        undo();
        expect(store.redoStackLength).toBe(1);
        pushToHistory(); setStore('canvasBackgroundColor', '#222222');
        expect(store.redoStackLength).toBe(0);
        redo();
        expect(store.canvasBackgroundColor).toBe('#222222');
    });
});

describe("stack lengths: what autosave and the doodle dialog rely on", () => {
    it("a push raises undoStackLength immediately, before any edit", () => {
        expect(store.undoStackLength).toBe(0);
        pushToHistory();
        expect(store.undoStackLength).toBe(1);
    });

    it("an empty step is still a step: undo restores the same document", () => {
        const before = doc();
        pushToHistory();
        expect(store.undoStackLength).toBe(1);
        undo();
        expect(doc()).toEqual(before);
        expect(store.undoStackLength).toBe(0);
        expect(store.redoStackLength).toBe(1);
    });

    it("withoutHistory pushes nothing, and its edits join the open step", () => {
        const before = doc();
        pushToHistory();
        withoutHistory(() => { pushToHistory(); setStore('canvasBackgroundColor', '#333333'); pushToHistory(); });
        expect(store.undoStackLength).toBe(1);
        undo();
        expect(doc()).toEqual(before);
    });

    it("a command's pushes collapse into one named step", () => {
        const before = doc();
        withCommandHistory('Two edits', () => {
            pushToHistory(); setStore('canvasBackgroundColor', '#444444');
            pushToHistory(); setStore('elements', e => e.id === 'e1', { x: 5 } as any);
        });
        expect(store.undoStackLength).toBe(1);
        expect(S.undoLabel()).toBe('Two edits');
        undo();
        expect(doc()).toEqual(before);
        expect(S.redoLabel()).toBe('Two edits');
    });

    it("a command that throws leaves the document and the stack as they were", () => {
        pushToHistory(); setStore('canvasBackgroundColor', '#555555');
        const before = doc();
        expect(() => withCommandHistory('Broken', () => {
            pushToHistory(); setStore('elements', []);
            throw new Error('boom');
        })).toThrow('boom');
        expect(doc()).toEqual(before);
        expect(store.undoStackLength).toBe(1);
    });

    it("markHistory takes back every step opened since, and gives Redo back", () => {
        pushToHistory(); setStore('canvasBackgroundColor', '#121212');
        pushToHistory(); setStore('canvasBackgroundColor', '#343434');
        const after = doc();
        undo();
        const before = doc();
        const rollBack = S.markHistory();
        expect(rollBack()).toBe(false);
        pushToHistory(); setStore('elements', []);
        pushToHistory(); setStore('canvasBackgroundColor', '#565656');
        expect(store.redoStackLength).toBe(0);
        expect(rollBack()).toBe(true);
        expect(doc()).toEqual(before);
        expect([store.undoStackLength, store.redoStackLength]).toEqual([1, 1]);
        expect(rollBack()).toBe(false);
        redo();
        expect(doc()).toEqual(after);
    });

    it("doodle Cancel contract: discardLastSnapshot undoes the top step and leaves no redo", () => {
        const before = doc();
        pushToHistory();
        const baseline = store.undoStackLength;
        setStore('elements', els => [...els, el('doodle')]);
        expect(store.undoStackLength).toBe(baseline);   // the dialog's "still mine" check
        discardLastSnapshot();
        expect(doc()).toEqual(before);
        expect(store.redoStackLength).toBe(0);
    });

    it("doodle Cancel contract: another push in between is detected", () => {
        pushToHistory();
        const baseline = store.undoStackLength;
        pushToHistory();
        expect(store.undoStackLength).not.toBe(baseline);
    });

    it("dropEmptyHistoryStep: a step that changed nothing goes, and the Redo its push cleared comes back", () => {
        pushToHistory(); setStore('elements', e => e.id === 'e1', { x: 41 } as any); undo();
        const before = doc();
        const lens = [store.undoStackLength, store.redoStackLength];
        setStore('selection', ['e2']);
        pushToHistory();                                   // a click opens a step...
        expect(store.redoStackLength).toBe(0);             // ...which clears Redo
        setStore('selection', ['e3']);                     // and changes only the selection
        expect(dropEmptyHistoryStep()).toBe(true);
        expect([store.undoStackLength, store.redoStackLength]).toEqual(lens);
        expect(doc()).toEqual(before);
        expect([...store.selection]).toEqual(['e3']);       // the selection is left alone
        redo();
        expect(store.elements.find(e => e.id === 'e1')!.x).toBe(41);
    });

    it("dropEmptyHistoryStep keeps a step that edited, and anything after an undo or redo", () => {
        pushToHistory(); setStore('elements', e => e.id === 'e1', { x: 42 } as any);
        const len = store.undoStackLength;
        expect(dropEmptyHistoryStep()).toBe(false);
        expect(store.undoStackLength).toBe(len);
        undo(); redo();
        expect(dropEmptyHistoryStep()).toBe(false);
        expect(store.elements.find(e => e.id === 'e1')!.x).toBe(42);
        pushToHistory(); undo();                            // an empty step, but undone
        expect(dropEmptyHistoryStep()).toBe(false);
    });

    it("dropEmptyHistoryStep does nothing inside a command", () => {
        withCommandHistory('cmd', () => { pushToHistory(); expect(dropEmptyHistoryStep()).toBe(false); });
    });

    it("clearHistory empties both stacks", () => {
        pushToHistory(); setStore('canvasBackgroundColor', '#666666'); undo(); pushToHistory();
        clearHistory();
        expect(store.undoStackLength).toBe(0);
        expect(store.redoStackLength).toBe(0);
    });
});

describe("selection", () => {
    it("undo restores the selection from before the edit; redo the one from before undo", () => {
        setStore('selection', ['e1']);
        pushToHistory();
        setStore('elements', e => e.id === 'e1', { x: 5 } as any);
        setStore('selection', ['e2']);
        undo();
        expect([...store.selection]).toEqual(['e1']);
        setStore('selection', ['e3']);
        redo();
        expect([...store.selection]).toEqual(['e2']);
        undo();
        expect([...store.selection]).toEqual(['e3']);  // the selection redo found
    });

    it("a restored selection drops ids that no longer exist", () => {
        setStore('selection', ['e2']);
        pushToHistory();
        setStore('elements', els => [...els, el('e9')]);
        setStore('selection', ['e9']);
        undo();
        redo();
        expect([...store.selection]).toEqual(['e9']);
        undo();
        expect([...store.selection]).toEqual(['e2']);
    });
});

describe("History panel", () => {
    it("rows, counts, labels and jumps", () => {
        pushToHistory(); setStore('elements', els => [...els, el('h1')]);
        withCommandHistory('Add two', () => { pushToHistory(); setStore('elements', els => [...els, el('h2'), el('h3')]); });
        const rows = getHistoryEntries();
        expect(rows.map(r => r.count)).toEqual([3, 4, 6]);
        expect(rows.map(r => r.label)).toEqual([null, null, 'Add two']);
        expect(rows.map(r => r.isCurrent)).toEqual([false, false, true]);
        jumpToHistory(0);
        expect(store.elements.length).toBe(3);
        const after = getHistoryEntries();
        expect(after.map(r => r.count)).toEqual([3, 4, 6]);
        expect(after.map(r => r.isCurrent)).toEqual([true, false, false]);
        jumpToHistory(2);
        expect(store.elements.length).toBe(6);
    });
});
});

describe("change-set engine: what it changes", () => {
    beforeEach(() => { S.setHistoryEngine('diff', false); seed(); });
    const rawEl = (id: string) => unwrap(store).elements.find((e: any) => e.id === id);

    it("undo rewrites only the records the step changed, as new objects", () => {
        const e1 = rawEl('e1'), e2 = rawEl('e2'), e3 = rawEl('e3');
        pushToHistory();
        setStore('elements', e => e.id === 'e2', { x: 77 } as any);
        undo();
        // Identity-keyed caches (shape geometry, rough.js) must see e2 as new, and nothing else.
        expect(rawEl('e2')).not.toBe(e2);
        expect(rawEl('e2').x).toBe(20);
        expect(rawEl('e1')).toBe(e1);
        expect(rawEl('e3')).toBe(e3);
        redo();
        expect(rawEl('e2').x).toBe(77);
        expect(rawEl('e1')).toBe(e1);
    });

    it("a record restored by undo is not shared with history: a later in-place edit cannot change redo", () => {
        pushToHistory();
        setStore('elements', e => e.id === 'e2', { x: 77 } as any);
        undo();
        setStore('elements', e => e.id === 'e2', { y: 5 } as any);   // drift on the restored record
        redo();
        expect(rawEl('e2').x).toBe(77);
        undo();
        expect(rawEl('e2').x).toBe(20);
        expect(rawEl('e2').y).toBe(5);                                 // the drifted value, as the snapshot engine gives
    });

    it("a step holds only what it changed: two copies of one record, not the document", () => {
        setStore('elements', els => [...els, ...Array.from({ length: 500 }, (_, i) => el('bulk' + i))]);
        clearHistory();
        const base = S.historyStats().records;         // the baseline: one copy of the document
        pushToHistory();
        setStore('elements', e => e.id === 'bulk7', { x: 1 } as any);
        pushToHistory();
        expect(S.historyStats().records - base).toBe(2);   // bulk7 before and after
        undo(); undo();
        expect(store.elements.find(e => e.id === 'bulk7')!.x).toBe(0);
    });

    it("undoing a reorder rewrites no shape: order is a key beside the record", () => {
        const before = ['e1', 'e2', 'e3'].map(rawEl);
        pushToHistory();
        setStore('elements', els => [els[1], els[2], els[0]]);
        undo();
        expect(store.elements.map(e => e.id)).toEqual(['e1', 'e2', 'e3']);
        expect(['e1', 'e2', 'e3'].map(rawEl)).toEqual(before);
        ['e1', 'e2', 'e3'].forEach((id, i) => expect(rawEl(id)).toBe(before[i]));
        redo();
        expect(store.elements.map(e => e.id)).toEqual(['e2', 'e3', 'e1']);
    });

    it("order keys stay out of the document", () => {
        pushToHistory();
        setStore('elements', els => [els[2], els[0], els[1]]);
        undo(); redo();
        expect(JSON.stringify(unwrap(store).elements)).not.toContain('orderKey');
    });

    it("the snapshot engine, for comparison, copies the whole document per step", () => {
        S.setHistoryEngine('snapshot', false);
        setStore('elements', els => [...els, ...Array.from({ length: 500 }, (_, i) => el('bulk' + i))]);
        clearHistory();
        pushToHistory();
        setStore('elements', e => e.id === 'bulk7', { x: 1 } as any);
        pushToHistory();
        expect(S.historyStats().records).toBeGreaterThan(1000);
    });
});

describe("autosave notices undo and redo", () => {
    for (const kind of ['snapshot', 'diff'] as const) {
        it(`${kind}: undoing and redoing an in-place recolour changes the edit signature`, () => {
            S.setHistoryEngine(kind, false); seed();
            pushToHistory();
            setStore('elements', e => e.id === 'e1', { strokeColor: '#123456' } as any);
            const edited = JSON.stringify(documentEditSignature());
            undo();
            const undone = JSON.stringify(documentEditSignature());
            expect(undone).not.toBe(edited);
            redo();
            expect(JSON.stringify(documentEditSignature())).not.toBe(undone);
        });
    }
});

describe("the registry covers the document", () => {
    it("every SlideDocument field is undoable or explicitly not", async () => {
        const { readFileSync } = await import("node:fs");
        const { NOT_UNDOABLE, buildRegistry } = await import("./history/registry");
        const src = readFileSync(new URL("../types/slide-types.ts", import.meta.url), "utf8");
        const body = src.slice(src.indexOf("export interface SlideDocument {"));
        const block = body.slice(0, body.indexOf("\n}\n"));
        // Top-level fields only: four-space indent, `name:` or `name?:`.
        const fields = [...block.matchAll(/^ {4}([a-zA-Z_]+)\??:/gm)].map(m => m[1]);
        expect(fields.length).toBeGreaterThan(15);
        const registered = new Set(buildRegistry({ raw: () => ({}), setStore: () => { }, setAnimTimeline: () => { }, reconcile: (v: any) => v }).map(c => c.key));
        const missing = fields.filter(f => !registered.has(f) && !(NOT_UNDOABLE as readonly string[]).includes(f));
        expect(missing).toEqual([]);
    });
});

describe("development check: nested values edited in place", () => {
    beforeEach(() => { S.setHistoryEngine('diff', false); seed(); });

    it("reports a nested array mutated in place, which undo could not restore", () => {
        const { spyOn } = require("bun:test");
        const spy = spyOn(console, "error").mockImplementation(() => { });
        try {
            pushToHistory();
            const raw = unwrap(store).elements.find((e: any) => e.id === 'e1');
            raw.points[1][0] = 42;                       // the bug: an in-place edit below the copy depth
            pushToHistory();
            expect(spy.mock.calls.some((c: any[]) => String(c[0]).includes('elements "e1" changed in place'))).toBe(true);
        } finally { spy.mockRestore(); }
    });

    it("stays quiet when nested values are replaced, as they should be", () => {
        const { spyOn } = require("bun:test");
        const spy = spyOn(console, "error").mockImplementation(() => { });
        try {
            pushToHistory();
            setStore('elements', e => e.id === 'e1', { points: [[0, 0], [42, 5]] } as any);
            pushToHistory();
            undo(); redo();
            expect(spy.mock.calls.filter((c: any[]) => String(c[0]).startsWith('[history]'))).toEqual([]);
        } finally { spy.mockRestore(); }
    });
});
