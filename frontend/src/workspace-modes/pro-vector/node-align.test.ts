import { describe, it, expect } from "bun:test";
import { alignNodes } from "./node-align";
import { elementMatrix } from "./selection-math";

const path = (id: string, x: number, y: number, anchors: any[], extra: any = {}) =>
    ({ id, type: "path", x, y, width: 100, height: 100, angle: 0, pathClosed: false, pathAnchors: anchors, ...extra }) as any;
const world = (el: any, a: any) => {
    const m = elementMatrix(el); const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
    const dx = el.x + a.x - cx, dy = el.y + a.y - cy;
    return { x: cx + m.a * dx + m.c * dy, y: cy + m.b * dx + m.d * dy };
};

describe("average / align anchors", () => {
    const p = path("p", 0, 0, [{ x: 0, y: 0, outX: 10, outY: 0 }, { x: 100, y: 40 }, { x: 50, y: 100 }]);
    const all = [0, 1, 2].map(i => ({ id: "p", sub: 0, i }));

    it("averages to one point, keeping handles relative", () => {
        const a = alignNodes([p], all, 'average').get("p")![0].anchors;
        for (const n of a) { expect(n.x).toBeCloseTo(50, 9); expect(n.y).toBeCloseTo(140 / 3, 9); }
        expect(a[0].outX).toBe(10);
    });

    it("averages across (same Y) or down (same X) only", () => {
        const y = alignNodes([p], all, 'average-y').get("p")![0].anchors;
        expect(y.map(n => n.x)).toEqual([0, 100, 50]);
        y.forEach(n => expect(n.y).toBeCloseTo(140 / 3, 9));
        const x = alignNodes([p], all, 'average-x').get("p")![0].anchors;
        expect(x.map(n => n.y)).toEqual([0, 40, 100]);
    });

    it("aligns to the extremes and the middle", () => {
        expect(alignNodes([p], all, 'left').get("p")![0].anchors.map(n => n.x)).toEqual([0, 0, 0]);
        expect(alignNodes([p], all, 'bottom').get("p")![0].anchors.map(n => n.y)).toEqual([100, 100, 100]);
        expect(alignNodes([p], all, 'center').get("p")![0].anchors.map(n => n.x)).toEqual([50, 50, 50]);
    });

    it("lines up anchors of different paths, turned ones as you see them", () => {
        const q = path("q", 200, 0, [{ x: 0, y: 0 }, { x: 100, y: 100 }], { angle: Math.PI / 4, flipX: true });
        const nodes = [{ id: "p", sub: 0, i: 1 }, { id: "q", sub: 0, i: 1 }];
        const res = alignNodes([p, q], nodes, 'top');
        // Only paths with a moved anchor come back: p's anchor may already be the topmost.
        const pa = res.get("p")?.[0].anchors ?? p.pathAnchors;
        const yP = world(p, pa[1]).y, yQ = world(q, res.get("q")![0].anchors[1]).y;
        expect(yP).toBeCloseTo(yQ, 9);
        expect(Math.min(world(p, p.pathAnchors[1]).y, world(q, q.pathAnchors[1]).y)).toBeCloseTo(yP, 9);
        // The other anchors stay where they are on screen.
        expect(world(q, res.get("q")![0].anchors[0]).x).toBeCloseTo(world(q, q.pathAnchors[0]).x, 9);
    });

    it("works across subpaths, and needs two anchors", () => {
        const s = { ...path("s", 0, 0, []), pathAnchors: undefined, pathSubpaths: [
            { closed: false, anchors: [{ x: 0, y: 0 }, { x: 10, y: 0 }] },
            { closed: false, anchors: [{ x: 0, y: 50 }, { x: 10, y: 50 }] }] };
        const r = alignNodes([s], [{ id: "s", sub: 0, i: 0 }, { id: "s", sub: 1, i: 0 }], 'average-y').get("s")!;
        expect(r[0].anchors[0].y).toBe(25);
        expect(r[1].anchors[0].y).toBe(25);
        expect(r[1].anchors[1].y).toBe(50);
        expect(alignNodes([p], [all[0]], 'average').size).toBe(0);
        expect(alignNodes([p], [{ id: "p", sub: 0, i: 9 }, all[0]], 'average').size).toBe(0);
    });
});
