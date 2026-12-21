/**
 * Cut Path at Selected Anchors, Join Anchors, Reverse Path Direction and Simplify's tolerance.
 * Pieces and joins are checked where they are DRAWN, so a transformed path cannot pass by
 * accident.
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

const { store, setStore, cutPathAtSelectedAnchors, joinSelectedAnchors, reversePathDirection, simplifyPath } = await import("./app-store");
const { getPathSubpaths } = await import("../utils/math/path-utils");
const { elementMatrix, toDrawn } = await import("../utils/element-matrix");
import type { DrawingElement, PathAnchor } from "../types";

const c = (x: number, y: number): PathAnchor => ({ x, y, kind: "corner" });
const base = (over: Partial<DrawingElement>): DrawingElement => ({
    id: "path-1", type: "path", x: 100, y: 100, width: 100, height: 100, angle: 0,
    strokeColor: "#000", backgroundColor: "transparent", fillStyle: "solid", strokeWidth: 2, strokeStyle: "solid",
    roughness: 0, opacity: 100, locked: false, seed: 1, roundness: null, link: null, layerId: store.activeLayerId,
    ...over,
} as unknown as DrawingElement);

/** Every anchor of an element, where it is drawn. */
const drawnAnchors = (el: DrawingElement) => {
    const m = elementMatrix(el as any);
    return getPathSubpaths(el).flatMap(sp => sp.anchors.map(a => toDrawn(el as any, { x: el.x + a.x, y: el.y + a.y }, m)));
};
const near = (p: { x: number; y: number }, q: { x: number; y: number }) => Math.hypot(p.x - q.x, p.y - q.y) < 1e-6;

beforeEach(() => { setStore("elements", []); setStore("selection", []); setStore("nodeSelection", []); });

describe("cutPathAtSelectedAnchors", () => {
    it("cuts a closed square at two anchors into two open paths", () => {
        setStore("elements", [base({ pathAnchors: [c(0, 0), c(100, 0), c(100, 100), c(0, 100)], pathClosed: true })]);
        const ids = cutPathAtSelectedAnchors([{ id: "path-1", sub: 0, i: 1 }, { id: "path-1", sub: 0, i: 3 }]);
        expect(ids.length).toBe(2);
        expect(store.elements.every(e => e.pathClosed === false)).toBe(true);
        expect(store.nodeSelection).toEqual([]);
    });

    it("keeps a compound path as one element", () => {
        const outer = [c(0, 0), c(100, 0), c(100, 100), c(0, 100)], hole = [c(30, 30), c(70, 30), c(70, 70), c(30, 70)];
        setStore("elements", [base({ backgroundColor: "#f00", pathSubpaths: [{ anchors: outer, closed: true }, { anchors: hole, closed: true }] })]);
        const ids = cutPathAtSelectedAnchors([{ id: "path-1", sub: 0, i: 0 }]);
        expect(ids.length).toBe(1);
        expect(getPathSubpaths(store.elements[0]).map(s => s.closed).sort()).toEqual([false, true]);
    });

    it("refuses the ends of an open path", () => {
        setStore("elements", [base({ pathAnchors: [c(0, 0), c(100, 0)], pathClosed: false })]);
        expect(cutPathAtSelectedAnchors([{ id: "path-1", sub: 0, i: 0 }])).toEqual([]);
        expect(store.elements.length).toBe(1);
    });
});

describe("joinSelectedAnchors", () => {
    it("joins two separate paths, one of them rotated, where they are drawn", () => {
        setStore("elements", [
            base({ id: "path-1", pathAnchors: [c(0, 0), c(100, 0)], pathClosed: false, height: 1 }),
            base({ id: "path-2", x: 300, y: 300, pathAnchors: [c(0, 0), c(100, 0)], pathClosed: false, height: 1, angle: 0.6 }),
        ]);
        const want = [...drawnAnchors(store.elements[0]), ...drawnAnchors(store.elements[1])];
        const ids = joinSelectedAnchors([{ id: "path-1", sub: 0, i: 1 }, { id: "path-2", sub: 0, i: 0 }]);
        expect(ids.length).toBe(1);
        expect(store.elements.length).toBe(1);
        const got = drawnAnchors(store.elements[0]);
        expect(got.length).toBe(4);
        // Order: path-1 start → path-1 end → path-2 start → path-2 end, all where they were.
        want.forEach((p, i) => expect(near(got[i], p)).toBe(true));
    });

    it("closes a path when its own two ends are joined", () => {
        setStore("elements", [base({ pathAnchors: [c(0, 0), c(100, 0), c(100, 100)], pathClosed: false })]);
        joinSelectedAnchors([{ id: "path-1", sub: 0, i: 0 }, { id: "path-1", sub: 0, i: 2 }]);
        expect(store.elements[0].pathClosed).toBe(true);
        expect(store.elements[0].pathAnchors!.length).toBe(3);
    });

    it("merges ends that already meet", () => {
        setStore("elements", [
            base({ id: "path-1", pathAnchors: [c(0, 0), c(100, 0)], pathClosed: false, height: 1 }),
            base({ id: "path-2", x: 200, y: 100, pathAnchors: [c(0, 0), c(0, 100)], pathClosed: false, width: 1 }),
        ]);
        joinSelectedAnchors([{ id: "path-1", sub: 0, i: 1 }, { id: "path-2", sub: 0, i: 0 }]);
        expect(drawnAnchors(store.elements[0]).length).toBe(3);
    });

    it("refuses an interior anchor", () => {
        setStore("elements", [base({ pathAnchors: [c(0, 0), c(50, 0), c(100, 0)], pathClosed: false })]);
        expect(joinSelectedAnchors([{ id: "path-1", sub: 0, i: 1 }, { id: "path-1", sub: 0, i: 2 }])).toEqual([]);
    });
});

describe("reversePathDirection", () => {
    it("reverses the anchors, swaps arrowheads, and keeps the selected anchors selected", () => {
        setStore("elements", [base({ pathAnchors: [c(0, 0), c(50, 0), c(100, 0)], pathClosed: false, startArrowhead: null, endArrowhead: "arrow" } as any)]);
        setStore("nodeSelection", [{ id: "path-1", sub: 0, i: 0 }]);
        const before = drawnAnchors(store.elements[0]);
        reversePathDirection(["path-1"]);
        const el = store.elements[0] as any;
        expect(el.pathAnchors.map((a: PathAnchor) => a.x)).toEqual([100, 50, 0]);
        expect(el.startArrowhead).toBe("arrow");
        expect(el.endArrowhead).toBe(null);
        expect(store.nodeSelection).toEqual([{ id: "path-1", sub: 0, i: 2 }]);
        // Same shape, same place.
        const after = drawnAnchors(store.elements[0]);
        before.forEach(p => expect(after.some(q => near(p, q))).toBe(true));
    });
});

describe("simplifyPath tolerance", () => {
    const wave = () => Array.from({ length: 101 }, (_, i) => c(i * 4, 50 + 40 * Math.sin(i / 6)));
    it("a larger tolerance leaves fewer anchors", () => {
        setStore("elements", [base({ id: "path-1", pathAnchors: wave(), pathClosed: false, width: 400 }), base({ id: "path-2", pathAnchors: wave(), pathClosed: false, width: 400 })]);
        simplifyPath(["path-1"], { tolerance: 0.2 });
        simplifyPath(["path-2"], { tolerance: 5 });
        const n1 = store.elements.find(e => e.id === "path-1")!.pathAnchors!.length;
        const n2 = store.elements.find(e => e.id === "path-2")!.pathAnchors!.length;
        expect(n1).toBeLessThan(101);
        expect(n2).toBeLessThan(n1);
    });
});
