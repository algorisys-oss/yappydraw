import { describe, it, expect } from "bun:test";
import { inkbrushWidths, inkbrushPieces } from "./inkbrush-geometry";

const line = (n: number, step = 5) => Array.from({ length: n }, (_, i) => ({ x: i * step, y: 0 }));

describe("ink brush geometry (shared by canvas and SVG export)", () => {
    it("tapers both ends", () => {
        const { widths } = inkbrushWidths(line(60), 10, 0.15, 0);
        const mid = widths[30];
        expect(widths[0]).toBeLessThan(mid * 0.5);
        expect(widths[widths.length - 1]).toBeLessThan(mid * 0.5);
    });

    it("drops samples closer than 2px but keeps the last", () => {
        const pts = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 10, y: 0 }, { x: 10.5, y: 0 }];
        expect(inkbrushWidths(pts, 4, 0, 0).pts.map(p => p.x)).toEqual([0, 10, 10.5]);
    });

    it("follows real pressure when there is some", () => {
        const pts = line(40).map((p, i) => ({ ...p, p: i < 20 ? 0.1 : 0.9 }));
        const { widths } = inkbrushWidths(pts, 10, 0, 0);
        expect(widths[30]).toBeGreaterThan(widths[10] * 1.5);
    });

    it("a flat nib along the stroke thins it", () => {
        const round = inkbrushWidths(line(40), 10, 0, 0).widths[20];
        const flat = inkbrushWidths(line(40), 10, 0, 0, { angle: 0, roundness: 20 }).widths[20];
        expect(flat).toBeCloseTo(round * 0.2, 1);
    });

    it("one quad per segment and one disc per sample", () => {
        const { pts, widths } = inkbrushWidths(line(10), 6, 0, 0);
        const { quads, discs } = inkbrushPieces(pts, widths);
        expect(quads.length).toBe(pts.length - 1);
        expect(discs.length).toBe(pts.length);
        expect(quads[0][0][1]).toBeCloseTo(widths[0] / 2, 9); // offset perpendicular to a horizontal stroke
    });
});
