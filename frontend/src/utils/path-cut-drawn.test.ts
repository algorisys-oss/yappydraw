import { describe, it, expect } from "bun:test";
import {
    mapSubpaths, pickCutLocation, lineCrossingsOnSubpaths, splitOpenSubpathAt, eraseFromOpenSubpath,
    cubicAt, type CutSubpath,
} from "./path-cut";
import type { PathAnchor } from "../types";

const c = (x: number, y: number): PathAnchor => ({ x, y, kind: "corner" });

// A single cubic arch from (0,0) to (100,0) that bulges up to y = -75 in the middle.
const arch = (): PathAnchor[] => [
    { x: 0, y: 0, outX: 0, outY: -100, kind: "smooth" },
    { x: 100, y: 0, inX: 0, inY: -100, kind: "smooth" },
];

describe("mapSubpaths", () => {
    it("maps handles so the mapped curve is the image of the original at the same t", () => {
        const f = (p: { x: number; y: number }) => ({ x: 2 * p.x + 0.5 * p.y + 10, y: -p.y + 3 });
        const [m] = mapSubpaths([{ anchors: arch(), closed: false }], f);
        for (const t of [0.1, 0.37, 0.5, 0.9]) {
            const p = cubicAt(arch()[0], arch()[1], t), q = cubicAt(m.anchors[0], m.anchors[1], t);
            const fp = f(p);
            expect(q.x).toBeCloseTo(fp.x, 9);
            expect(q.y).toBeCloseTo(fp.y, 9);
        }
    });

    it("leaves a straight segment without handles", () => {
        const [m] = mapSubpaths([{ anchors: [c(0, 0), c(10, 0)], closed: false }], p => ({ x: p.y, y: p.x }));
        expect(m.anchors[0].outX).toBeUndefined();
        expect(m.anchors[1]).toMatchObject({ x: 0, y: 10 });
    });
});

describe("pickCutLocation", () => {
    const zig: CutSubpath = { anchors: [c(0, 0), c(50, 0), c(100, 0)], closed: false };

    it("snaps to an interior anchor within the radius, even past a nearer segment point", () => {
        const loc = pickCutLocation([zig], 46, 3, 6)!;
        expect(loc.snapped).toBe(true);
        expect(loc).toMatchObject({ seg: 1, t: 0, x: 50, y: 0 });
    });

    it("projects onto the segment outside the radius", () => {
        const loc = pickCutLocation([zig], 40, 3, 6)!;
        expect(loc.snapped).toBe(false);
        expect(loc.x).toBeCloseTo(40, 4);
    });

    it("never snaps to an open end, where a cut divides nothing", () => {
        const loc = pickCutLocation([zig], 2, 1, 6)!;
        expect(loc.snapped).toBe(false);
        expect(loc.x).toBeCloseTo(2, 4);
    });

    it("snaps to any anchor of a closed ring", () => {
        const sq: CutSubpath = { anchors: [c(0, 0), c(10, 0), c(10, 10), c(0, 10)], closed: true };
        expect(pickCutLocation([sq], 1, 1.5, 3)).toMatchObject({ seg: 0, t: 0, snapped: true });
    });

    it("with no radius behaves as the plain projection", () => {
        expect(pickCutLocation([zig], 49, 2)!.snapped).toBe(false);
    });
});

describe("lineCrossingsOnSubpaths", () => {
    it("finds where a curve crosses, not where its chord would", () => {
        // The chord of the arch lies on y = 0; a horizontal knife at y = -50 misses the chord
        // entirely but crosses the curve twice.
        const hits = lineCrossingsOnSubpaths([{ anchors: arch(), closed: false }], { x: -10, y: -50 }, { x: 110, y: -50 });
        expect(hits.length).toBe(2);
        for (const h of hits) expect(h.y).toBeCloseTo(-50, 6);
    });

    it("ignores crossings beyond the ends of the knife stroke", () => {
        const hits = lineCrossingsOnSubpaths([{ anchors: arch(), closed: false }], { x: -10, y: -50 }, { x: 50, y: -50 });
        expect(hits.length).toBe(1);
        expect(hits[0].x).toBeLessThan(50);
    });

    it("counts a crossing that lands exactly on an anchor once", () => {
        const hits = lineCrossingsOnSubpaths([{ anchors: [c(0, -10), c(0, 0), c(0, 10)], closed: false }], { x: -5, y: 0 }, { x: 5, y: 0 });
        expect(hits.length).toBe(1);
    });
});

describe("splitOpenSubpathAt", () => {
    it("cuts at several places on one segment", () => {
        const pieces = splitOpenSubpathAt([c(0, 0), c(100, 0)], [{ seg: 0, t: 0.25 }, { seg: 0, t: 0.75 }]);
        expect(pieces.length).toBe(3);
        expect(pieces[0].map(a => a.x)).toEqual([0, 25]);
        expect(pieces[1].map(a => a.x)).toEqual([25, 75]);
        expect(pieces[2].map(a => a.x)).toEqual([75, 100]);
    });

    it("cuts on several segments, in any order given", () => {
        const pieces = splitOpenSubpathAt([c(0, 0), c(10, 0), c(20, 0)], [{ seg: 1, t: 0.5 }, { seg: 0, t: 0.5 }]);
        expect(pieces.map(p => p.map(a => a.x))).toEqual([[0, 5], [5, 10, 15], [15, 20]]);
    });
});

describe("eraseFromOpenSubpath", () => {
    const line = [c(0, 0), c(100, 0)];
    const disk = (cx: number, r: number) => (p: { x: number; y: number }) => Math.hypot(p.x - cx, p.y) <= r;

    it("removes the middle and keeps both ends, stopping at the region's edge", () => {
        const kept = eraseFromOpenSubpath(line, line, disk(50, 10));
        expect(kept.length).toBe(2);
        expect(kept[0][kept[0].length - 1].x).toBeCloseTo(40, 6);
        expect(kept[1][0].x).toBeCloseTo(60, 6);
    });

    it("keeps the whole path when the region misses it", () => {
        expect(eraseFromOpenSubpath(line, line, disk(500, 10))).toEqual([line]);
    });

    it("removes everything when the region covers it", () => {
        expect(eraseFromOpenSubpath(line, line, disk(50, 80))).toEqual([]);
    });

    it("tests the drawn copy but cuts the stored anchors", () => {
        // Drawn = stored shifted by +100 in x; the region is around drawn x = 150.
        const drawn = line.map(a => ({ ...a, x: a.x + 100 }));
        const kept = eraseFromOpenSubpath(line, drawn, disk(150, 10));
        expect(kept[0][kept[0].length - 1].x).toBeCloseTo(40, 6);
    });
});

describe("a straight segment is cut where it was clicked", () => {
    it("the located t and the split agree", async () => {
        const { closestPointOnSubpaths, cutSubpathAt } = await import("./path-cut");
        const sub = { anchors: [c(0, 0), c(100, 0)], closed: false };
        const hit = closestPointOnSubpaths([sub], 35, 4)!;
        const pieces = cutSubpathAt(sub.anchors, false, hit.seg, hit.t)!;
        // Used to come out at x = 40.6: t was found on the line as a degenerate cubic and then
        // applied to the line as a straight lerp.
        expect(pieces[0][1].x).toBeCloseTo(35, 4);
    });
});
