/**
 * Pages: a page operation must carry that page's artwork with it and touch no other page's, and
 * any plain drawing can gain pages (Add Pages) and lose them again (Remove Pages).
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

const S = await import("./app-store");
const { store, setStore, setPageSize, deleteSlide, duplicateSlide, addSlide, undo, clearHistory } = S;
const { ownerSlideIndex } = await import("../utils/slide-utils");
const { addPages, removePages, changeDocType } = await import("./pages");

const el = (id: string, x: number, y: number, over: any = {}): any => ({
    id, type: 'rectangle', x, y, width: 20, height: 20, angle: 0,
    strokeColor: '#000', backgroundColor: 'transparent', fillStyle: 'solid', strokeWidth: 1,
    strokeStyle: 'solid', roughness: 0, opacity: 100, renderStyle: 'architectural', seed: 1,
    roundness: null, locked: false, link: null, layerId: 'L', ...over,
});
const page = (id: string, x: number, y = 0, w = 100, h = 100): any =>
    ({ id, name: id, order: 0, spatialPosition: { x, y }, dimensions: { width: w, height: h }, backgroundColor: '#ffffff' });
const layer = (id: string, over: any = {}): any => ({ id, name: id, visible: true, locked: false, opacity: 1, order: 0, ...over });
const at = (id: string) => store.elements.find(e => e.id === id)!;
const pageOf = (id: string) => ownerSlideIndex(at(id), store.slides);

const setup = (docType: any, slides: any[], elements: any[], active = 0) => {
    setStore('layers', [layer('L'), layer('M', { isMaster: true, order: 1 })]);
    setStore('activeLayerId', 'L');
    setStore('docType', docType);
    setStore('slides', slides);
    setStore('elements', elements);
    setStore('artboards', []);
    setStore('selection', []);
    setStore('canvasBackgroundColor', '#ffffff');
    S.enterSlide(active);
    clearHistory();
};

beforeEach(() => setup('design', [page('p1', 0), page('p2', 180)], []));

describe('resizing pages', () => {
    it("moves each page's artwork with its page", () => {
        setup('design', [page('p1', 0), page('p2', 180)], [el('a', 10, 10), el('b', 200, 30)]);
        setPageSize(300, 100);
        expect(store.slides[1].spatialPosition.x).toBe(380);
        expect(pageOf('a')).toBe(0);
        expect(pageOf('b')).toBe(1);
        expect(at('b').x).toBe(400);      // still 20 in from its page's left edge
        undo();
        expect(at('b').x).toBe(200);
    });
    it('moves absolute control points too', () => {
        setup('design', [page('p1', 0), page('p2', 180)], [el('c', 200, 30, { controlPoints: [{ x: 210, y: 5 }] })]);
        setPageSize(300, 100);
        expect(at('c').controlPoints).toEqual([{ x: 410, y: 5 }]);
    });
    it('keeps artwork parked beside the last page off the page as it grows', () => {
        setup('design', [page('p1', 0)], [el('parked', 150, 10)]);
        setPageSize(300, 100);
        expect(pageOf('parked')).toBe(-1);
    });
    it('resizes one page, active or not, and leaves the others alone', () => {
        setup('design', [page('p1', 0), page('p2', 180), page('p3', 360)], [el('c', 370, 10)], 2);
        S.setPageSize(300, 50, false, 0);
        expect(store.slides.map(s => s.dimensions.width)).toEqual([300, 100, 100]);
        expect(store.slides.map(s => s.spatialPosition.x)).toEqual([0, 380, 560]);
        expect(store.dimensions).toEqual({ width: 100, height: 100 });   // still the active page's
        expect(pageOf('c')).toBe(2);
    });
    it('artwork a smaller page leaves behind never lands on another page', () => {
        setup('design', [page('p1', 0, 0, 1000, 400), page('p2', 1080, 0, 1000, 400)], [el('far', 950, 100), el('b', 1090, 10)]);
        setPageSize(400, 400);
        expect(pageOf('far')).toBe(-1);
        expect(pageOf('b')).toBe(1);
    });
    it('a wide object below the pages does not push them apart', () => {
        setup('design', [page('p1', 0), page('p2', 180)], [el('wide', 0, 500, { width: 5000 })]);
        setPageSize(120, 100);
        expect(store.slides[1].spatialPosition.x).toBe(200);
    });
    it('changing nothing is not an undo step', () => {
        setPageSize(100, 100);
        expect(store.undoStackLength).toBe(0);
    });
    it('master artwork moves to a page it still fits on', () => {
        setup('design', [page('p1', 0, 0, 1000, 400), page('p2', 1080, 0, 1000, 400)], [el('logo', 2000, 10, { layerId: 'M' })]);
        S.setPageSize(400, 400, false, 1);
        expect(pageOf('logo')).toBe(0);
        expect(at('logo').x).toBe(920);
    });
});

describe('page orientation', () => {
    const wide = () => setup('design', [page('p1', 0, 0, 1000, 400), page('p2', 1080, 0, 1000, 400), page('sq', 2160, 0, 500, 500)],
        [el('far', 950, 100), el('b', 1090, 10)]);
    const sizes = () => store.slides.map(s => [s.dimensions.width, s.dimensions.height]);
    it('turns one page', () => {
        wide();
        S.setPageOrientation('portrait', false);
        expect(sizes()).toEqual([[400, 1000], [1000, 400], [500, 500]]);
        expect(pageOf('b')).toBe(1);
        undo();
        expect(sizes()[0]).toEqual([1000, 400]);
    });
    it('turns every page that is not already that way', () => {
        wide();
        S.setPageOrientation('portrait');
        expect(sizes()).toEqual([[400, 1000], [400, 1000], [500, 500]]);
        clearHistory();
        S.setPageOrientation('portrait');
        expect(store.undoStackLength).toBe(0);
    });
    it('there and back puts every object back on its page', () => {
        wide();
        S.setPageOrientation('portrait');
        expect(pageOf('far')).toBe(-1);
        S.setPageOrientation('landscape');
        expect(pageOf('far')).toBe(0);
        expect(at('far').x - store.slides[0].spatialPosition.x).toBe(950);
        expect(at('b').x - store.slides[1].spatialPosition.x).toBe(10);
    });
    it('does not take in spare artwork that was never on the page', () => {
        setup('design', [page('p1', 0, 0, 400, 1000)], [el('spare', 500, 10)]);
        S.setPageOrientation('landscape');
        expect(pageOf('spare')).toBe(-1);
    });
});

describe('renaming a page', () => {
    it('is one undo step, and a blank or same name changes nothing', () => {
        S.renameSlide(0, '  Cover ');
        expect(store.slides[0].name).toBe('Cover');
        S.renameSlide(0, 'Cover'); S.renameSlide(0, '   ');
        undo();
        expect(store.slides[0].name).toBe('p1');
        expect(store.undoStackLength).toBe(0);
    });
});

describe('deleting a page', () => {
    it('keeps master artwork, moved to the same place on a page that stays', () => {
        setup('design', [page('p1', 0), page('p2', 180)], [el('logo', 10, 15, { layerId: 'M' }), el('a', 40, 40)]);
        deleteSlide(0);
        expect(store.elements.map(e => e.id)).toEqual(['logo']);
        expect(at('logo').x).toBe(190);
        expect(at('logo').y).toBe(15);
    });
    it('deletes an object hanging mostly over that page, not one owned by another', () => {
        // centre in the gutter, overlapping only p2
        setup('design', [page('p1', 0), page('p2', 180)], [el('hang', 100, 10, { width: 100 }), el('a', 10, 10)]);
        expect(pageOf('hang')).toBe(1);
        deleteSlide(1);
        expect(store.elements.map(e => e.id)).toEqual(['a']);
    });
});

describe('duplicating a page', () => {
    it('copies its artwork but not master artwork', () => {
        setup('design', [page('p1', 0)], [el('logo', 10, 10, { layerId: 'M' }), el('a', 40, 40)]);
        duplicateSlide(0);
        expect(store.elements.filter(e => e.layerId === 'M')).toHaveLength(1);
        expect(store.elements).toHaveLength(3);
    });
    it('gives the copy its own groups and moves control points', () => {
        setup('design', [page('p1', 0)], [el('a', 10, 10, { groupIds: ['g1'], controlPoints: [{ x: 5, y: 5 }] })]);
        duplicateSlide(0);
        const copy = store.elements[1];
        expect(copy.groupIds![0]).not.toBe('g1');
        expect(copy.controlPoints).toEqual([{ x: 185, y: 5 }]);
    });
    it('puts the copy of a page that is not on the top row on its own page', () => {
        setup('design', [page('p1', 0), page('p2', 0, 200)], [el('a', 10, 210)], 1);
        duplicateSlide(1);
        expect(pageOf(store.elements[1].id)).toBe(2);
    });
});

describe('adding a page', () => {
    it('never lands on another page, whatever order the pages are in', () => {
        setup('design', [page('wide', 180, 0, 400), page('p1', 0)], []);
        addSlide();
        expect(store.slides[2].spatialPosition.x).toBeGreaterThanOrEqual(580);
    });
    it('starts empty: it does not land on artwork parked beside the pages', () => {
        setup('design', [page('p1', 0)], [el('parked', 200, 10)]);
        addSlide();
        expect(pageOf('parked')).toBe(-1);
    });
});

describe('undo and the active page', () => {
    it('undoing a page resize does not bring the size back on the next save', () => {
        setup('design', [page('p1', 0)], []);
        setPageSize(300, 100);
        undo();
        S.saveActiveSlide();          // what every autosave does
        expect(store.slides[0].dimensions).toEqual({ width: 100, height: 100 });
    });
    it('undoing the page you are on leaves a real page active', () => {
        setup('design', [page('p1', 0), page('p2', 180)], [], 1);
        duplicateSlide(1);
        setStore('activeSlideIndex', 2);
        undo();
        expect(store.slides).toHaveLength(2);
        expect(store.activeSlideIndex).toBe(1);
    });
});

describe('Add Pages', () => {
    const board = (id: string, x: number, y: number, over: any = {}): any => ({ id, name: id, x, y, width: 100, height: 80, background: '#ffffff', ...over });

    it('turns each artboard into a page in place, without moving artwork, and undoes in one step', () => {
        setup('infinite', [page('p0', 0, 0, 1920, 1080)], [el('a', 10, 10), el('b', 10, 210), el('off', 900, 900)]);
        setStore('artboards', [board('Front', 0, 0), board('Back', 0, 200, { background: '#ffcc00' })]);
        expect(addPages()).toBe(true);
        expect(store.docType).toBe('design');
        expect(store.slides.map(s => [s.name, s.spatialPosition.x, s.spatialPosition.y, s.dimensions.width, s.dimensions.height]))
            .toEqual([['Front', 0, 0, 100, 80], ['Back', 0, 200, 100, 80]]);
        expect(store.slides[1].backgroundColor).toBe('#ffcc00');
        expect(new Set(store.slides.map(s => s.id)).size).toBe(2);
        expect(store.artboards).toHaveLength(0);
        expect([pageOf('a'), pageOf('b'), pageOf('off')]).toEqual([0, 1, -1]);
        expect(at('off').x).toBe(900);
        undo();
        expect(store.docType).toBe('infinite');
        expect(store.artboards.map(a => a.id)).toEqual(['Front', 'Back']);
        expect(store.slides).toHaveLength(1);
        expect(store.undoStackLength).toBe(0);
    });
    it('centres a page of the chosen size on the artwork', () => {
        setup('infinite', [page('p0', 0)], [el('a', 1000, 500)]);
        addPages({ width: 400, height: 200 });
        expect(store.slides).toHaveLength(1);
        expect(store.slides[0].spatialPosition).toEqual({ x: 810, y: 410 });
        expect(pageOf('a')).toBe(0);
    });
    it('fits the page to the artwork when no size is given', () => {
        setup('infinite', [page('p0', 0)], [el('a', 1000, 500), el('b', 1100, 700)]);
        addPages();
        const s = store.slides[0];
        expect(s.spatialPosition.x).toBeLessThanOrEqual(1000);
        expect(s.spatialPosition.x + s.dimensions.width).toBeGreaterThanOrEqual(1120);
        expect(s.dimensions.width).toBeLessThan(200);
    });
    it('keeps the canvas colour as the page colour', () => {
        setup('infinite', [page('p0', 0)], [el('a', 0, 0)]);
        setStore('canvasBackgroundColor', '#fff3bf');
        addPages();
        expect(store.slides[0].backgroundColor).toBe('#fff3bf');
    });
    it('does nothing to a document that has pages already, or a game', () => {
        for (const t of ['design', 'slides', 'game', 'animation']) {
            setup(t, [page('p1', 0)], []);
            expect(addPages()).toBe(false);
            expect(store.undoStackLength).toBe(0);
        }
    });
});

describe('Remove Pages', () => {
    it('turns pages back into artboards in place, in one undo step', () => {
        setup('design', [page('p1', 0), page('p2', 180)], [el('a', 10, 10), el('b', 200, 10)], 1);
        expect(removePages()).toBe(true);
        expect(store.docType).toBe('infinite');
        expect(store.artboards.map(a => [a.name, a.x, a.width])).toEqual([['p1', 0, 100], ['p2', 180, 100]]);
        expect(new Set(store.artboards.map(a => a.id)).size).toBe(2);
        expect(store.slides).toHaveLength(1);
        expect(store.activeSlideIndex).toBe(0);
        expect(at('b').x).toBe(200);
        undo();
        expect(store.docType).toBe('design');
        expect(store.slides).toHaveLength(2);
    });
    it('puts master artwork on every artboard, with the page number it showed', () => {
        setup('design', [page('p1', 0), page('p2', 180)], [el('no', 10, 10, { type: 'text', text: '=${slideNumber}/${totalSlides}', layerId: 'M' })]);
        removePages();
        expect(store.elements.map(e => [e.x, e.text])).toEqual([[10, '1/2'], [190, '2/2']]);
        expect(store.layers.some(l => l.isMaster)).toBe(false);
    });
    it('keeps a gradient page background as an object behind the artwork', () => {
        const p = { ...page('p1', 0), fillStyle: 'linear', gradientStops: [{ offset: 0, color: '#f00' }, { offset: 1, color: '#00f' }], gradientDirection: 90 };
        setup('design', [p], [el('a', 10, 10)]);
        removePages();
        expect(store.elements.map(e => e.fillStyle)).toEqual(['linear', 'solid']);
        expect(store.elements[0].width).toBe(100);
    });
    it('is only for design documents: a slide deck has notes and transitions to lose', () => {
        setup('slides', [page('p1', 0)], []);
        expect(removePages()).toBe(false);
        expect(store.docType).toBe('slides');
    });
    it('Add Pages then Remove Pages gives the same artboards and artwork', () => {
        setup('infinite', [page('p0', 0)], [el('a', 10, 10)]);
        setStore('artboards', [{ id: 'x', name: 'X', x: 5, y: 5, width: 90, height: 90, background: '#ffffff' }]);
        addPages(); removePages();
        expect(store.artboards.map(({ id, ...a }) => a)).toEqual([{ name: 'X', x: 5, y: 5, width: 90, height: 90, background: '#ffffff' }]);
        expect(store.elements).toHaveLength(1);
    });
});

it('changing the document type is undoable', () => {
    setup('infinite', [page('p0', 0)], []);
    S.setDocType('design');
    undo();
    expect(store.docType).toBe('infinite');
});

describe('Magic Resize', () => {
    const { magicResize } = require('../utils/magic-resize');
    it('scales a curve\'s control points about its page, not the canvas origin', () => {
        setup('design', [page('p1', 0), page('p2', 180)], [el('c', 220, 40, { controlPoints: [{ x: 230, y: 30 }] })]);
        magicResize(200, 200);
        const c = at('c');
        expect(c.width).toBe(40);
        expect(c.controlPoints).toEqual([{ x: c.x + 20, y: c.y - 20 }]);   // was 10 right, 10 up, at half size
    });
    it('scales pen paths, compound paths and eraser marks with their box', () => {
        setup('design', [page('p1', 0)], [el('p', 40, 40, {
            type: 'path', pathAnchors: [{ x: 0, y: 0, outX: 5, outY: 0 }, { x: 20, y: 20 }],
            pathSubpaths: [{ closed: true, anchors: [{ x: 20, y: 0 }] }], eraseStrokes: [{ points: [10, 10], radius: 2 }],
        })]);
        magicResize(200, 200);
        const p = at('p') as any;
        expect(p.pathAnchors[1]).toMatchObject({ x: 40, y: 40 });
        expect(p.pathAnchors[0].outX).toBe(10);
        expect(p.pathSubpaths[0].anchors[0].x).toBe(40);
        expect(p.eraseStrokes[0]).toEqual({ points: [20, 20], radius: 4 });
    });
    it('stretches the points of a page-filling path with its box', () => {
        setup('design', [page('p1', 0)], [el('bg', 0, 0, { type: 'path', width: 100, height: 100, pathAnchors: [{ x: 100, y: 100 }] })]);
        magicResize(300, 200);
        expect((at('bg') as any).pathAnchors[0]).toMatchObject({ x: 300, y: 200 });
    });
});

describe('Document Type in the canvas properties', () => {
    it('drawing → design and → slides turn artboards into pages', () => {
        for (const type of ['design', 'slides'] as const) {
            setup('infinite', [page('p0', 0)], [el('a', 10, 10)]);
            setStore('artboards', [{ id: 'x', name: 'X', x: 0, y: 0, width: 100, height: 100 }]);
            changeDocType(type);
            expect(store.docType).toBe(type);
            expect(store.slides.map(s => s.name)).toEqual(['X']);
            undo();
            expect(store.docType).toBe('infinite');
            expect(store.artboards).toHaveLength(1);
        }
    });
    it('drawing → slides with no artboards gives a 16:9 slide around the artwork', () => {
        setup('infinite', [page('p0', 0)], [el('a', 5000, 5000)]);
        changeDocType('slides');
        expect(store.slides[0].dimensions).toEqual({ width: 1920, height: 1080 });
        expect(store.slides[0].name).toBe('Slide 1');
        expect(pageOf('a')).toBe(0);
    });
    it('design → drawing gives artboards; slides ↔ design keeps the pages', () => {
        setup('design', [page('p1', 0), page('p2', 180)], []);
        changeDocType('slides');
        expect(store.slides).toHaveLength(2);
        changeDocType('design');
        changeDocType('infinite');
        expect(store.artboards).toHaveLength(2);
    });
    it('slides → drawing → slides keeps the speaker notes', () => {
        setup('slides', [{ ...page('p1', 0), notes: 'hi' }, page('p2', 180)], []);
        changeDocType('infinite');
        changeDocType('slides');
        expect(store.slides.map(s => s.notes)).toEqual(['hi', undefined]);
    });
});

it('ids made in one step are unique and continue the document\'s numbering', () => {
    setup('design', [page('p1', 0)], [el('rect-41.abc', 10, 10, { groupIds: ['grup-7.abc'] }), el('rect-9', 40, 10, { groupIds: ['grup-7.abc'] })]);
    duplicateSlide(0);
    const ids = store.elements.map(e => e.id);
    expect(new Set(ids).size).toBe(4);
    expect(ids[2]).toMatch(/^rect-42\./);
    expect(ids[3]).toMatch(/^rect-43\./);
    expect(store.elements[2].groupIds).toEqual(store.elements[3].groupIds);
    expect(store.elements[2].groupIds![0]).toMatch(/^grup-8\./);
});
