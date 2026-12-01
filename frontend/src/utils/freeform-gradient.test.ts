import { describe, it, expect } from "bun:test";
import { freeformColorAt, isValidFreeform, defaultFreeform, cleanPoint } from "./freeform-gradient";

const g = { points: [{ x: 0, y: 0.5, color: '#ff0000' }, { x: 1, y: 0.5, color: '#0000ff' }] };

describe("freeform gradient", () => {
    it("passes exactly through each point's colour", () => {
        expect(freeformColorAt(g, 0, 0.5)).toEqual({ r: 255, g: 0, b: 0 });
        expect(freeformColorAt(g, 1, 0.5)).toEqual({ r: 0, g: 0, b: 255 });
    });

    it("blends evenly half way between two points", () => {
        const c = freeformColorAt(g, 0.5, 0.5);
        expect(c.r).toBeCloseTo(127.5, 6);
        expect(c.b).toBeCloseTo(127.5, 6);
    });

    it("leans towards the nearer point", () => {
        expect(freeformColorAt(g, 0.25, 0.5).r).toBeGreaterThan(200);
    });

    it("a larger spread reaches further", () => {
        const wide = { points: [{ ...g.points[0], spread: 3 }, g.points[1]] };
        expect(freeformColorAt(wide, 0.5, 0.5).r).toBeGreaterThan(freeformColorAt(g, 0.5, 0.5).r + 50);
    });

    it("measures in the box's real proportions", () => {
        // A point at the top-left and one at the bottom-left of a very wide box: half way down,
        // the colour is an even blend regardless of aspect; a sample to the right stays even too.
        const v = { points: [{ x: 0, y: 0, color: '#ff0000' }, { x: 0, y: 1, color: '#0000ff' }] };
        const c = freeformColorAt(v, 0.9, 0.5, 8);
        expect(c.r).toBeCloseTo(c.b, 6);
        // In a 4:1 box, a sample 0.25 across sits as far (in real units) as 1.0 down.
        const h = { points: [{ x: 0, y: 0, color: '#ff0000' }, { x: 0.25, y: 1, color: '#0000ff' }] };
        const d = freeformColorAt(h, 0.25, 0, 4); // in real units: 1 from red, 1 from blue
        expect(d.r).toBeCloseTo(d.b, 6);
        const sq = freeformColorAt(h, 0.25, 0, 1); // a square box: 0.25 from red, 1 from blue
        expect(sq.r).toBeGreaterThan(sq.b);
    });

    it("validates and cleans", () => {
        expect(isValidFreeform(defaultFreeform('#336699'))).toBe(true);
        expect(isValidFreeform({ points: [] })).toBe(false);
        expect(isValidFreeform({ points: [{ x: NaN, y: 0, color: '#fff' }] })).toBe(false);
        expect(cleanPoint({ x: 2, y: -1, color: '#fff', spread: 99 })).toEqual({ x: 1, y: 0, color: '#fff', spread: 4 });
        expect(cleanPoint({ x: 0.5, y: 0.5, color: '#fff', spread: 1 })).toEqual({ x: 0.5, y: 0.5, color: '#fff' });
    });
});
