import { describe, it, expect } from "bun:test";
import { nibFactor, hasNib } from "./calligraphy";

describe("calligraphic nib", () => {
    it("is off by default and at 100% roundness", () => {
        expect(nibFactor(1, 0, 45, undefined)).toBe(1);
        expect(nibFactor(1, 0, 45, 100)).toBe(1);
        expect(hasNib({})).toBe(false);
        expect(hasNib({ nibRoundness: 100 })).toBe(false);
        expect(hasNib({ nibRoundness: 20 })).toBe(true);
    });

    it("a flat nib at 0° is thin moving sideways and full moving up or down", () => {
        expect(nibFactor(1, 0, 0, 0)).toBeCloseTo(0, 12);   // along the nib edge
        expect(nibFactor(0, 1, 0, 0)).toBeCloseTo(1, 12);   // across it
        expect(nibFactor(-1, 0, 0, 20)).toBeCloseTo(0.2, 12);
    });

    it("a 45° nib (up-right) is thinnest on the up-right diagonal, fullest on the other", () => {
        expect(nibFactor(1, -1, 45, 10)).toBeCloseTo(0.1, 12);  // up-right on screen
        expect(nibFactor(1, 1, 45, 10)).toBeCloseTo(1, 12);     // down-right
    });

    it("clamps silly values and ignores a zero-length step", () => {
        expect(nibFactor(0, 0, 30, 0)).toBe(1);
        expect(nibFactor(0, 1, 0, -50)).toBeCloseTo(1, 12);
        expect(nibFactor(1, 0, 0, 500)).toBe(1);
    });
});
