/**
 * Differential test: the change-set engine must behave EXACTLY like the snapshot engine.
 *
 * A seeded random script of store operations runs once per engine, from the same document. After
 * every operation, everything a user or caller can observe is recorded: the undoable document, the
 * selection, both stack lengths, both labels and the History panel's rows. The two recordings
 * must be identical.
 *
 * The script includes what is easy to get wrong: drags (several edits in one step), edits made
 * with no step open (code adjusting the document after an undo), `withoutHistory` bulk edits,
 * commands that throw, empty steps, duplicate ids, deep-collection edits, and random
 * undo/redo/jump/discard. On failure the seed and the first differing operation are printed.
 */
import { describe, it, expect } from "bun:test";
import {
    S, reconcile, store, setStore, setAnimTimeline, pushToHistory, undo, redo, clearHistory, withoutHistory,
    withCommandHistory, discardLastSnapshot, dropEmptyHistoryStep, getHistoryEntries, jumpToHistory, doc, el, seed,
} from "./history-test-env";

/** mulberry32: small, seedable, good enough to pick operations. */
function rng(seedN: number) {
    let a = seedN >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

type Op = [name: string, run: (r: () => number) => void];

const pick = <T,>(r: () => number, xs: readonly T[]): T | undefined => (xs.length ? xs[Math.floor(r() * xs.length)] : undefined);
const anEl = (r: () => number) => pick(r, store.elements.map(e => e.id));
let nextId = 0;

const OPS: Op[] = [
    ['add', r => { pushToHistory(); setStore('elements', els => [...els, el('n' + nextId++, { x: Math.round(r() * 100) })]); }],
    ['delete', r => { const id = anEl(r); if (!id) return; pushToHistory(); setStore('elements', els => els.filter(e => e.id !== id)); }],
    ['move', r => { const id = anEl(r); if (!id) return; pushToHistory(); setStore('elements', e => e.id === id, { x: Math.round(r() * 100), y: Math.round(r() * 100) } as any); }],
    ['drag', r => {
        const id = anEl(r); if (!id) return;
        pushToHistory();
        for (let i = 0; i < 4; i++) setStore('elements', e => e.id === id, { x: Math.round(r() * 100) } as any);
    }],
    ['recolour', r => { const id = anEl(r); if (!id) return; pushToHistory(); setStore('elements', e => e.id === id, { strokeColor: pick(r, ['#f00', '#0f0', '#00f'])! } as any); }],
    ['points', r => { const id = anEl(r); if (!id) return; pushToHistory(); setStore('elements', e => e.id === id, { points: [[0, 0], [Math.round(r() * 9), 1]] } as any); }],
    ['to front', r => { const id = anEl(r); if (!id) return; pushToHistory(); setStore('elements', els => [...els.filter(e => e.id !== id), els.find(e => e.id === id)!]); }],
    ['group', r => {
        const a = anEl(r), b = anEl(r); if (!a || !b) return;
        pushToHistory();
        const g = 'g' + nextId++;
        setStore('elements', e => e.id === a || e.id === b, { groupIds: [g] } as any);
    }],
    ['drift: edit with no push', r => { const id = anEl(r); if (id) setStore('elements', e => e.id === id, { y: Math.round(r() * 50) } as any); }],
    ['drift: add with no push', () => setStore('elements', els => [...els, el('d' + nextId++)])],
    ['drift: background with no push', r => setStore('canvasBackgroundColor', pick(r, ['#fff', '#eee', '#ddd'])!)],
    ['bulk withoutHistory', () => {
        pushToHistory();
        withoutHistory(() => { for (let i = 0; i < 3; i++) { pushToHistory(); setStore('elements', els => [...els, el('b' + nextId++)]); } });
    }],
    ['command ok', r => {
        withCommandHistory('Cmd', () => {
            pushToHistory(); setStore('canvasBackgroundColor', '#abcabc');
            const id = anEl(r);
            pushToHistory(); if (id) setStore('elements', e => e.id === id, { opacity: 50 } as any);
        });
    }],
    ['command throws', () => {
        try {
            withCommandHistory('Bad', () => { pushToHistory(); setStore('elements', []); throw new Error('x'); });
        } catch { /* expected */ }
    }],
    ['empty push', () => pushToHistory()],
    ['layer', r => {
        pushToHistory();
        if (r() < 0.5) setStore('layers', ls => [...ls, { id: 'L' + nextId++, name: 'L', visible: true, locked: false, opacity: 1, order: ls.length } as any]);
        else setStore('layers', 0, 'name' as any, 'n' + nextId++ as any);
    }],
    ['slide', r => {
        pushToHistory();
        const k = r();
        if (k < 0.33) setStore('slides', ss => [...ss, { ...ss[0], id: 'sl' + nextId++, transition: { ...ss[0].transition }, dimensions: { ...ss[0].dimensions }, spatialPosition: { ...ss[0].spatialPosition } } as any]);
        else if (k < 0.66) setStore('slides', ss => [...ss].reverse());
        else setStore('slides', 0, 'transition' as any, { duration: Math.round(r() * 900) } as any);
    }],
    ['symbol member', r => { pushToHistory(); setStore('symbols', 0, 'elements' as any, 0 as any, 'x' as any, Math.round(r() * 99) as any); }],
    ['keyframes', r => {
        pushToHistory();
        setAnimTimeline(tl => tl && ({ ...tl, layers: tl.layers.map(l => ({ ...l, keyframes: l.keyframes.map(k => ({ ...k, elementIds: [pick(r, ['e1', 'e2', 'e3'])!] })) })) }));
    }],
    ['scenes', r => {
        pushToHistory();
        if (r() < 0.5) setStore('animScenes', reconcile({ ...(store.animScenes as any), ['x' + nextId++]: { id: 'x', fps: 12, frameCount: 2, layers: [] } }) as any);
        else setStore('animScenes', reconcile({}) as any);
    }],
    ['grid', r => { pushToHistory(); setStore('gridSettings', { gridSize: pick(r, [10, 20, 40])! } as any); }],
    ['background', r => { pushToHistory(); setStore('canvasBackgroundColor', pick(r, ['#111', '#222', '#333'])!); }],
    ['duplicate id', r => { const id = anEl(r); if (!id) return; pushToHistory(); setStore('elements', els => [...els, el(id, { x: 999 })]); }],
    ['select', r => setStore('selection', store.elements.filter(() => r() < 0.3).map(e => e.id))],
    ['undo', () => undo()],
    ['undo', () => undo()],
    ['redo', () => redo()],
    ['jump', r => jumpToHistory(Math.floor(r() * (getHistoryEntries().length + 1)))],
    ['discard', () => discardLastSnapshot()],
    // A click on a shape: a push, perhaps an edit, then the empty step (if it is one) is dropped.
    ['click', r => { pushToHistory(); if (r() < 0.3) { const id = anEl(r); if (id) setStore('elements', e => e.id === id, { x: Math.floor(r() * 50) } as any); } dropEmptyHistoryStep(); }],
    ['drop empty', () => dropEmptyHistoryStep()],
    ['clear', r => { if (r() < 0.2) clearHistory(); }],
];

function observe() {
    return {
        doc: doc(),
        selection: [...store.selection],
        undo: store.undoStackLength,
        redo: store.redoStackLength,
        undoLabel: S.undoLabel(),
        redoLabel: S.redoLabel(),
        rows: getHistoryEntries(),
    };
}

function run(engine: 'snapshot' | 'diff', seedN: number, steps: number) {
    S.setHistoryEngine(engine, false);
    nextId = 0;
    seed();
    const r = rng(seedN);
    const log: { op: string; state: ReturnType<typeof observe> }[] = [];
    for (let i = 0; i < steps; i++) {
        const [name, op] = OPS[Math.floor(r() * OPS.length)];
        op(r);
        log.push({ op: name, state: observe() });
    }
    return log;
}

// HISTORY_SEEDS / HISTORY_STEPS widen the run for a deeper check (e.g. 3000 / 100).
const SEEDS = Array.from({ length: Number(process.env.HISTORY_SEEDS) || 200 }, (_, i) => i + 1);
const STEPS = Number(process.env.HISTORY_STEPS) || 60;
const extra = Math.floor(Math.random() * 1e9);

describe("change-set engine == snapshot engine", () => {
    for (const s of [...SEEDS, extra]) {
        it(`seed ${s}`, () => {
            const a = run('snapshot', s, STEPS);
            const b = run('diff', s, STEPS);
            for (let i = 0; i < a.length; i++) {
                if (a[i].op !== b[i].op || !Bun.deepEquals(a[i].state, b[i].state)) {
                    const ops = a.slice(0, i + 1).map(x => x.op).join(' → ');
                    const sa: any = a[i].state, sb: any = b[i].state;
                    const fields = Object.keys(sa).filter(k => !Bun.deepEquals(sa[k], sb[k]))
                        .map(k => k === 'doc' ? 'doc.' + [...new Set([...Object.keys(sa.doc), ...Object.keys(sb.doc)])].filter(c => !Bun.deepEquals(sa.doc[c], sb.doc[c])).map(c => c + (c in sa.doc ? '' : '(only diff)') + (c in sb.doc ? '' : '(only snapshot)')).join('|') : k);
                    const keys = [...new Set([...Object.keys(sa.doc), ...Object.keys(sb.doc)])].filter(c => !Bun.deepEquals(sa.doc[c], sb.doc[c]));
                    const detail = keys.map(c => `${c}\n  snapshot: ${JSON.stringify(sa.doc[c]).slice(0, 700)}\n  diff:     ${JSON.stringify(sb.doc[c]).slice(0, 700)}`).join('\n')
                        + (Bun.deepEquals(sa.rows, sb.rows) ? '' : `\nrows\n  snapshot: ${JSON.stringify(sa.rows)}\n  diff:     ${JSON.stringify(sb.rows)}`);
                    throw new Error(`seed ${s}: first difference after op ${i} (${a[i].op}) in ${fields.join(', ')}.\nOps: ${ops}\n${detail}`);
                }
            }
            expect(b.length).toBe(a.length);
        });
    }
});
