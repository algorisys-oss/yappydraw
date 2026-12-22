/**
 * Shared setup for the history tests: browser stubs, the real store, and a document with a
 * record in every undoable collection. Not a test file itself.
 */
import { mock } from "bun:test";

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
global.localStorage = { getItem: () => null, setItem: () => { }, removeItem: () => { } } as any;
global.crypto = { randomUUID: () => "uuid-" + Math.random() } as any;
global.document = {
    documentElement: { ...stubNode(), setAttribute: () => { } },
    head: stubNode(), body: stubNode(),
    createElement: () => stubNode(), createElementNS: () => stubNode(), createTextNode: () => stubNode(),
    getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    addEventListener: () => { }, removeEventListener: () => { },
} as any;

// The history tests run with the in-place edit check on (development builds have it on too).
(globalThis as any).__YAPPY_HISTORY_CHECK__ = true;
export const { reconcile } = await import("solid-js/store");
export const S = await import("./app-store");
export const { store, setStore, setAnimTimeline, pushToHistory, undo, redo, clearHistory, withoutHistory,
    withCommandHistory, discardLastSnapshot, dropEmptyHistoryStep, getHistoryEntries, jumpToHistory } = S;

/** The undoable part of the document, deep-copied, for deep-equal comparisons. */
export const UNDOABLE = ['elements', 'layers', 'slides', 'states', 'symbols', 'artboards', 'graphicStyles',
    'swatches', 'patterns', 'compositionTracks', 'tinyflyClips', 'dimensionAnnotations', 'animScenes',
    'gridSettings', 'canvasBackgroundColor', 'docType', 'animTimeline'] as const;
export const doc = () => JSON.parse(JSON.stringify(Object.fromEntries(UNDOABLE.map(k => [k, (store as any)[k]]))));

export const el = (id: string, over: any = {}): any => ({
    id, type: 'rectangle', x: 0, y: 0, width: 10, height: 10, angle: 0,
    strokeColor: '#000', backgroundColor: 'transparent', fillStyle: 'solid', strokeWidth: 1,
    strokeStyle: 'solid', roughness: 0, opacity: 100, renderStyle: 'architectural', seed: 1,
    roundness: null, locked: false, link: null, layerId: store.activeLayerId, ...over,
});
export const timeline = (id: string): any => ({ id, fps: 12, frameCount: 4, layers: [{ id: 'tl-' + id, name: 'L', keyframes: [{ frame: 0, elementIds: ['e1'] }] }] });

/** A document with a record in every undoable collection. */
export function seed() {
    clearHistory();
    setStore('layers', [{ id: 'default-layer', name: 'Layer 1', visible: true, locked: false, opacity: 1, order: 0 } as any]);
    setStore('activeLayerId', 'default-layer');
    setStore('elements', [el('e1', { points: [[0, 0], [5, 5]] }), el('e2', { x: 20 }), el('e3', { x: 40 })]);
    setStore('slides', [{ id: 's1', name: 'One', order: 0, spatialPosition: { x: 0, y: 0 }, dimensions: { width: 100, height: 100 }, backgroundColor: '', transition: { type: 'none', duration: 0 } } as any]);
    setStore('states', [{ id: 'st1', name: 'State', overrides: {} } as any]);
    setStore('symbols', [{ id: 'sym1', name: 'Sym', elements: [el('se1')] } as any]);
    setStore('artboards', [{ id: 'ab1', name: 'A', x: 0, y: 0, width: 100, height: 100 } as any]);
    setStore('graphicStyles', [{ id: 'gs1', name: 'G', style: { strokeColor: '#f00' } } as any]);
    setStore('swatches', [{ id: 'sw1', name: 'Red', color: '#f00' } as any]);
    setStore('patterns', [{ id: 'p1', name: 'P', fill: { kind: 'dots', color: '#000' } } as any]);
    setStore('compositionTracks', [{ elementId: 'e1', property: 'x', keys: [{ t: 0, v: 0 }, { t: 1, v: 10 }] } as any]);
    setStore('tinyflyClips', [{ id: 'tf1', name: 'Clip', definition: { id: 'd', config: {}, tracks: [] }, bindings: { a: 'e1' } } as any]);
    setStore('dimensionAnnotations', [{ id: 'd1', kind: 'linear', a: { x: 0, y: 0 }, b: { x: 10, y: 0 } } as any]);
    // reconcile: a plain setStore merges, so scenes from a previous test would survive.
    setStore('animScenes', reconcile({ sc1: timeline('sc1') }) as any);
    setAnimTimeline(timeline('main'));
    setStore('gridSettings', { ...store.gridSettings, gridSize: 20 } as any);
    setStore('canvasBackgroundColor', '#ffffff');
    setStore('selection', []);
    clearHistory();
}
