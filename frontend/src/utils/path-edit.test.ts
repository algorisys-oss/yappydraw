import { describe, it, expect } from "bun:test";
import { reverseSubpath, reversedIndex, cutSubpathAtAnchors, joinEnds, closeSubpath, flipAnchor } from "./path-edit";
import { cubicAt } from "./path-cut";
import type { PathAnchor } from "../types";

const c = (x: number, y: number): PathAnchor => ({ x, y, kind: "corner" });
const curve = (): PathAnchor[] => [
    { x: 0, y: 0, outX: 30, outY: -40, kind: "smooth" },
    { x: 100, y: 0, inX: -30, inY: -40, outX: 30, outY: 40, kind: "smooth" },
    { x: 200, y: 0, inX: -20, inY: 10, kind: "smooth" },
];

/** Points along every segment, in order. */
const trace = (a: PathAnchor[], closed: boolean) => {
    const out: { x: number; y: number }[] = [];
    const segs = closed ? a.length : a.length - 1;
    for (let g = 0; g < segs; g++) for (let k = 0; k <= 4; k++) out.push(cubicAt(a[g], a[(g + 1) % a.length], k / 4));
    return out;
};

describe("reverseSubpath", () => {
    it("traces the same curve backwards (open)", () => {
        const fwd = trace(curve(), false), back = trace(reverseSubpath(curve(), false), false).reverse();
        fwd.forEach((p, i) => { expect(back[i].x).toBeCloseTo(p.x, 9); expect(back[i].y).toBeCloseTo(p.y, 9); });
    });

    it("keeps a closed ring's first anchor and its shape", () => {
        const ring = [...curve(), { x: 100, y: 100, kind: "corner" } as PathAnchor];
        const r = reverseSubpath(ring, true);
        expect(r[0]).toMatchObject({ x: 0, y: 0 });
        expect(r.map(a => a.x)).toEqual([0, 100, 200, 100]);
        expect(r.map(a => a.y)).toEqual([0, 100, 0, 0]);
        const fwd = trace(ring, true), back = trace(r, true);
        for (const p of fwd) expect(Math.min(...back.map(q => Math.hypot(p.x - q.x, p.y - q.y)))).toBeLessThan(1e-9);
    });

    it("maps indices the same way it moves anchors", () => {
        const ring = [c(0, 0), c(1, 0), c(1, 1), c(0, 1)];
        const r = reverseSubpath(ring, true);
        ring.forEach((a, i) => expect(r[reversedIndex(i, 4, true)]).toMatchObject({ x: a.x, y: a.y }));
        const open = [c(0, 0), c(1, 0), c(2, 0)];
        const ro = reverseSubpath(open, false);
        open.forEach((a, i) => expect(ro[reversedIndex(i, 3, false)]).toMatchObject({ x: a.x }));
    });

    it("flipAnchor does not invent handles", () => {
        expect(flipAnchor(c(1, 2))).toEqual(c(1, 2));
    });
});

describe("cutSubpathAtAnchors", () => {
    const square = () => [c(0, 0), c(10, 0), c(10, 10), c(0, 10)];

    it("opens a closed ring at one anchor", () => {
        const p = cutSubpathAtAnchors(square(), true, [2])!;
        expect(p.length).toBe(1);
        expect(p[0].map(a => [a.x, a.y])).toEqual([[10, 10], [0, 10], [0, 0], [10, 0], [10, 10]]);
    });

    it("cuts a closed ring into k pieces at k anchors", () => {
        const p = cutSubpathAtAnchors(square(), true, [3, 1])!;
        expect(p.map(s => s.map(a => [a.x, a.y]))).toEqual([
            [[10, 0], [10, 10], [0, 10]],
            [[0, 10], [0, 0], [10, 0]],
        ]);
    });

    it("cuts an open path at interior anchors and ignores its ends", () => {
        const p = cutSubpathAtAnchors([c(0, 0), c(1, 0), c(2, 0), c(3, 0)], false, [0, 1, 2, 3])!;
        expect(p.map(s => s.map(a => a.x))).toEqual([[0, 1], [1, 2], [2, 3]]);
        expect(cutSubpathAtAnchors([c(0, 0), c(1, 0)], false, [0, 1])).toBeNull();
    });
});

describe("joinEnds", () => {
    it("joins end to start with a straight segment", () => {
        const j = joinEnds([c(0, 0), c(1, 0)], "end", [c(5, 0), c(6, 0)], "start");
        expect(j.map(a => a.x)).toEqual([0, 1, 5, 6]);
    });

    it("turns either path so the chosen ends meet", () => {
        const j = joinEnds([c(0, 0), c(1, 0)], "start", [c(5, 0), c(6, 0)], "end");
        expect(j.map(a => a.x)).toEqual([1, 0, 6, 5]);
    });

    it("merges ends that already meet, keeping both handles", () => {
        const a: PathAnchor[] = [c(0, 0), { x: 10, y: 0, inX: -3, inY: 2, kind: "smooth" }];
        const b: PathAnchor[] = [{ x: 10, y: 0.2, outX: 4, outY: 1, kind: "smooth" }, c(20, 0)];
        const j = joinEnds(a, "end", b, "start");
        expect(j.length).toBe(3);
        expect(j[1]).toMatchObject({ x: 10, y: 0, inX: -3, inY: 2, outX: 4, outY: 1, kind: "corner" });
    });
});

describe("closeSubpath", () => {
    it("merges coincident ends into one anchor", () => {
        const out = closeSubpath([c(0, 0), c(10, 0), c(10, 10), { x: 0, y: 0.1, inX: 1, inY: 1, kind: "smooth" }]);
        expect(out.length).toBe(3);
        expect(out[0]).toMatchObject({ x: 0, y: 0, inX: 1, inY: 1 });
    });

    it("leaves distant ends to a straight closing segment", () => {
        const out = closeSubpath([{ x: 0, y: 0, inX: 5, inY: 5, kind: "smooth" }, c(10, 0), { x: 10, y: 10, outX: 3, outY: 3, kind: "smooth" }]);
        expect(out.length).toBe(3);
        expect(out[0].inX).toBeUndefined();
        expect(out[2].outX).toBeUndefined();
    });
});
