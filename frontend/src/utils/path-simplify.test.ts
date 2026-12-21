import { describe, it, expect } from "bun:test";
import { simplifySubpath, fitCubics } from "./path-simplify";
import { cubicAt, closestPointOnSubpaths } from "./path-cut";
import type { PathAnchor } from "../types";

const c = (x: number, y: number): PathAnchor => ({ x, y, kind: "corner" });

/** Largest distance from any point of `a` to the outline `b` (one direction of Hausdorff). */
const deviation = (a: PathAnchor[], b: PathAnchor[], closed: boolean) => {
    let worst = 0;
    const segs = closed ? a.length : a.length - 1;
    for (let g = 0; g < segs; g++) for (let k = 0; k <= 20; k++) {
        const p = cubicAt(a[g], a[(g + 1) % a.length], k / 20);
        worst = Math.max(worst, closestPointOnSubpaths([{ anchors: b, closed }], p.x, p.y)!.distance);
    }
    return worst;
};
const both = (a: PathAnchor[], b: PathAnchor[], closed: boolean) => Math.max(deviation(a, b, closed), deviation(b, a, closed));

describe("simplifySubpath", () => {
    it("turns a dense polyline of a circle into a few smooth anchors, within the tolerance", () => {
        const ring = Array.from({ length: 72 }, (_, i) => c(100 * Math.cos((i / 72) * 2 * Math.PI), 100 * Math.sin((i / 72) * 2 * Math.PI)));
        const out = simplifySubpath(ring, true, 1);
        expect(out.length).toBeLessThanOrEqual(12);
        expect(both(out, ring, true)).toBeLessThan(1.5);
        expect(out.filter(a => a.kind === "smooth").length).toBe(out.length);
    });

    it("keeps real corners sharp and edges straight", () => {
        // A square traced with many collinear points per side.
        const sq: PathAnchor[] = [];
        for (const [x0, y0, x1, y1] of [[0, 0, 100, 0], [100, 0, 100, 100], [100, 100, 0, 100], [0, 100, 0, 0]]) {
            for (let k = 0; k < 10; k++) sq.push(c(x0 + ((x1 - x0) * k) / 10, y0 + ((y1 - y0) * k) / 10));
        }
        const out = simplifySubpath(sq, true, 0.5);
        expect(out.map(a => [Math.round(a.x), Math.round(a.y)])).toEqual([[0, 0], [100, 0], [100, 100], [0, 100]]);
        for (const a of out) { expect(a.outX).toBeUndefined(); expect(a.inX).toBeUndefined(); }
    });

    it("a larger tolerance never gives more anchors, and stays within it", () => {
        const wave = Array.from({ length: 120 }, (_, i) => c(i * 3, 40 * Math.sin(i / 8)));
        let prev = Infinity;
        for (const tol of [0.25, 1, 4]) {
            const out = simplifySubpath(wave, false, tol);
            expect(out.length).toBeLessThanOrEqual(prev);
            expect(deviation(wave, out, false)).toBeLessThan(tol * 1.5 + 0.05);
            // Ends are kept exactly.
            expect(out[0]).toMatchObject({ x: 0, y: 0 });
            expect(out[out.length - 1].x).toBeCloseTo(357, 9);
            prev = out.length;
        }
    });

    it("hands back the path unchanged when it cannot be reduced", () => {
        const tri = [c(0, 0), c(50, 80), c(100, 0)];
        expect(simplifySubpath(tri, false, 1)).toEqual(tri);
    });
});

describe("fitCubics", () => {
    it("fits a straight run with one cubic", () => {
        expect(fitCubics(Array.from({ length: 20 }, (_, i) => ({ x: i, y: 2 * i })), 0.1).length).toBe(1);
    });
});
