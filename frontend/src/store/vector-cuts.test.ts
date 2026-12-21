/**
 * Scissors, Knife and Path Eraser on what the user SEES.
 *
 * Every cut tool works on the drawn outline (rotation, flip, slant, scale applied), and the
 * pieces it leaves must be drawn exactly where the parts of the original were. A compound
 * path cut with the Scissors must keep its holes. See bug-fixes.md (#508–#512).
 */
import { describe, it, expect, mock, beforeEach } from "bun:test";

mock.module("../components/toast", () => ({ showToast: () => { } }));
const memStore: Record<string, string> = {};
global.window = { innerWidth: 1024, innerHeight: 768, addEventListener: () => { }, removeEventListener: () => { } } as any;
global.localStorage = {
    getItem: (k: string) => (k in memStore ? memStore[k] : null),
    setItem: (k: string, v: string) => { memStore[k] = v; },
    removeItem: (k: string) => { delete memStore[k]; },
} as any;
global.crypto = { randomUUID: () => "uuid-" + Math.random() } as any;
global.document = { documentElement: { setAttribute: () => { }, classList: { add: () => { }, remove: () => { } } } } as any;

const { store, setStore, splitPathAt, knifeCut, knifeCutPath, commitPathErase, locateScissorsCut } = await import("./app-store");
const { getPathSubpaths } = await import("../utils/math/path-utils");
const { elementMatrix, toDrawn } = await import("../utils/element-matrix");
const { cubicAt, closestPointOnSubpaths, mapSubpaths } = await import("../utils/path-cut");
import type { DrawingElement, PathAnchor } from "../types";

const c = (x: number, y: number): PathAnchor => ({ x, y, kind: "corner" });

const base = (over: Partial<DrawingElement>): DrawingElement => ({
    id: "path-1", type: "path", x: 100, y: 100, width: 100, height: 100, angle: 0,
    strokeColor: "#000", backgroundColor: "#f00", fillStyle: "solid", strokeWidth: 2, strokeStyle: "solid",
    roughness: 0, opacity: 100, locked: false, seed: 1, roundness: null, link: null, layerId: store.activeLayerId,
    ...over,
} as unknown as DrawingElement);

/** Sample every subpath of an element where it is drawn. */
const drawnSamples = (el: DrawingElement): { x: number; y: number }[] => {
    const m = elementMatrix(el as any), out: { x: number; y: number }[] = [];
    for (const sp of getPathSubpaths(el)) {
        const n = sp.anchors.length, segs = sp.closed ? n : n - 1;
        for (let g = 0; g < segs; g++) for (let k = 0; k <= 8; k++) {
            const p = cubicAt(sp.anchors[g], sp.anchors[(g + 1) % n], k / 8);
            out.push(toDrawn(el as any, { x: el.x + p.x, y: el.y + p.y }, m));
        }
    }
    return out;
};
/** An element's outline as drawn, for exact distance checks. */
const drawnOutline = (el: DrawingElement) => {
    const m = elementMatrix(el as any);
    return mapSubpaths(getPathSubpaths(el), p => toDrawn(el as any, { x: el.x + p.x, y: el.y + p.y }, m));
};
const distToOutline = (p: { x: number; y: number }, outline: ReturnType<typeof drawnOutline>) =>
    closestPointOnSubpaths(outline, p.x, p.y)!.distance;

beforeEach(() => { setStore("elements", []); setStore("selection", []); });

describe("Scissors on a compound path", () => {
    it("keeps one compound element, holes and all", () => {
        const outer = [c(0, 0), c(100, 0), c(100, 100), c(0, 100)];
        const hole = [c(30, 30), c(70, 30), c(70, 70), c(30, 70)];
        setStore("elements", [base({ pathSubpaths: [{ anchors: outer, closed: true }, { anchors: hole, closed: true }] })]);
        const ids = splitPathAt("path-1", { x: 150, y: 100 }); // on the outer ring's top edge
        expect(ids.length).toBe(1);
        const el = store.elements[0];
        const subs = getPathSubpaths(el);
        expect(subs.length).toBe(2);
        expect(subs.map(s => s.closed).sort()).toEqual([false, true]); // outer opened, hole intact
        expect(el.backgroundColor).toBe("#f00");
    });
});

describe("pieces stay where they were drawn", () => {
    const transforms: [string, Partial<DrawingElement>][] = [
        ["rotated", { angle: 0.7 }],
        ["flipped", { flipX: true, angle: 0.3 } as any],
        ["slanted", { shearX: 0.4, shearY: -0.2 } as any],
    ];
    for (const [name, tr] of transforms) {
        it(`Scissors on a ${name} open path`, () => {
            const anchors = [c(0, 0), { x: 50, y: 100, inX: -20, inY: 0, outX: 20, outY: 0, kind: "smooth" } as PathAnchor, c(100, 0)];
            setStore("elements", [base({ pathAnchors: anchors, pathClosed: false, backgroundColor: "transparent", ...tr })]);
            const before = drawnOutline(store.elements[0]);
            // Click exactly on the drawn curve, a quarter of the way along segment 0.
            const m = elementMatrix(store.elements[0] as any);
            const p = cubicAt(anchors[0], anchors[1], 0.4);
            const click = toDrawn(store.elements[0] as any, { x: 100 + p.x, y: 100 + p.y }, m);
            const ids = splitPathAt("path-1", click);
            expect(ids.length).toBe(2);
            for (const el of store.elements) for (const q of drawnSamples(el)) expect(distToOutline(q, before)).toBeLessThan(1e-3);
            // …and the cut is where the click was: both pieces end there.
            for (const el of store.elements) expect(distToOutline(click, drawnOutline(el))).toBeLessThan(1e-3);
        });
    }
});

describe("Scissors snapping", () => {
    it("pulls a near click onto an interior anchor; hover and click agree", () => {
        setStore("elements", [base({ pathAnchors: [c(0, 0), c(50, 0), c(100, 0)], pathClosed: false, height: 1 })]);
        const loc = locateScissorsCut("path-1", { x: 145, y: 103 }, 8)!;
        expect(loc.snapped).toBe(true);
        expect(loc.cuttable).toBe(true);
        expect(loc).toMatchObject({ x: 150, y: 100 });
        const ids = splitPathAt("path-1", { x: 145, y: 103 }, { snapRadius: 8 });
        const lens = ids.map(id => getPathSubpaths(store.elements.find(e => e.id === id)!)[0].anchors.length);
        expect(lens).toEqual([2, 2]); // cut AT the anchor, no extra anchor beside it
    });

    it("reports an open end as not cuttable", () => {
        setStore("elements", [base({ pathAnchors: [c(0, 0), c(100, 0)], pathClosed: false, height: 1 })]);
        expect(locateScissorsCut("path-1", { x: 100, y: 100 }, 8)!.cuttable).toBe(false);
    });
});

describe("Knife on open strokes", () => {
    it("cuts a curve that bulges across the stroke, where it crosses", () => {
        // An arch from (100,200) to (200,200) peaking at y = 125; its chord is y = 200.
        const arch = [{ x: 0, y: 100, outX: 0, outY: -100, kind: "smooth" }, { x: 100, y: 100, inX: 0, inY: -100, kind: "smooth" }] as PathAnchor[];
        setStore("elements", [base({ pathAnchors: arch, pathClosed: false, backgroundColor: "transparent" })]);
        const ids = knifeCut({ x: 80, y: 150 }, { x: 220, y: 150 });
        expect(ids.length).toBe(3); // two crossings; the chord test found none
        for (const el of store.elements) expect(el.pathClosed).toBe(false);
    });

    it("cuts a rotated line where the knife crosses it as drawn", () => {
        // Horizontal line 100..200 at y=100, rotated 90° about its centre (150,100): drawn vertical.
        setStore("elements", [base({ type: "path", pathAnchors: [c(0, 0), c(100, 0)], pathClosed: false, height: 1, width: 100, angle: Math.PI / 2 })]);
        const before = drawnOutline(store.elements[0]);
        const ids = knifeCut({ x: 120, y: 80 }, { x: 180, y: 80 });
        expect(ids.length).toBe(2);
        for (const el of store.elements) for (const q of drawnSamples(el)) expect(distToOutline(q, before)).toBeLessThan(1e-3);
        // Both pieces meet on the knife line, y = 80.
        for (const el of store.elements) {
            const ys = drawnSamples(el).map(p => p.y);
            expect(Math.min(Math.abs(Math.min(...ys) - 80), Math.abs(Math.max(...ys) - 80))).toBeLessThan(1e-3);
        }
    });
});

describe("Path Eraser on open strokes", () => {
    it("removes the stretch under the swath and keeps open strokes, not filled shapes", () => {
        setStore("elements", [base({ pathAnchors: [c(0, 0), c(200, 0)], pathClosed: false, width: 200, height: 1, backgroundColor: "transparent" })]);
        const ids = commitPathErase([{ x: 200, y: 60 }, { x: 200, y: 140 }], 10);
        expect(ids.length).toBe(2);
        for (const el of store.elements) {
            expect(el.pathClosed).toBe(false);
            expect(el.backgroundColor).toBe("transparent");
        }
        const xs = store.elements.flatMap(el => drawnSamples(el).map(p => p.x)).sort((a, b) => a - b);
        expect(xs.some(x => x > 191 && x < 209)).toBe(false);
        expect(xs[0]).toBeCloseTo(100, 6);
        expect(xs[xs.length - 1]).toBeCloseTo(300, 6);
    });
});

describe("freehand Knife (knifeCutPath)", () => {
    const rect = (id: string, x: number, y: number) => base({ id, x, y, pathAnchors: [c(0, 0), c(100, 0), c(100, 100), c(0, 100)], pathClosed: true });

    it("cuts a filled shape along a bent stroke into closed pieces", () => {
        setStore("elements", [rect("path-1", 100, 100)]);
        const ids = knifeCutPath([{ x: 150, y: 80 }, { x: 120, y: 150 }, { x: 170, y: 220 }]);
        expect(ids.length).toBe(2);
        for (const el of store.elements) { expect(el.pathClosed).toBe(true); expect(el.backgroundColor).toBe("#f00"); }
    });

    it("leaves a shape alone when the stroke only goes into it", () => {
        setStore("elements", [rect("path-1", 100, 100)]);
        expect(knifeCutPath([{ x: 150, y: 80 }, { x: 150, y: 160 }])).toEqual([]);
        expect(store.elements.length).toBe(1);
        expect(store.elements[0].id).toBe("path-1");
    });

    it("cuts only where it was drawn, not along an extended line", () => {
        // Two squares side by side; the stroke crosses only the left one.
        setStore("elements", [rect("path-1", 100, 100), rect("path-2", 300, 100)]);
        knifeCutPath([{ x: 150, y: 80 }, { x: 150, y: 220 }]);
        expect(store.elements.filter(e => e.id === "path-2").length).toBe(1);
        expect(store.elements.length).toBe(3);
    });

    it("cuts an open stroke at every crossing of a V-shaped knife", () => {
        setStore("elements", [base({ pathAnchors: [c(0, 0), c(300, 0)], pathClosed: false, width: 300, height: 1, backgroundColor: "transparent" })]);
        const ids = knifeCutPath([{ x: 150, y: 50 }, { x: 250, y: 150 }, { x: 350, y: 50 }]);
        expect(ids.length).toBe(3);
        for (const el of store.elements) expect(el.pathClosed).toBe(false);
    });
});
