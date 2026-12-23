import { describe, it, expect } from "bun:test";
import { bendSegment, bendWeight, cubicAt, BEND_T_MIN, BEND_T_MAX } from "./segment-bend";

const P0 = { x: 0, y: 0 }, P3 = { x: 200, y: 0 };

describe("bendSegment", () => {
    it("moves the grabbed point of a straight segment exactly by the drag", () => {
        for (const t of [0.1, 0.2, 1 / 3, 0.5, 0.6, 0.75, 0.9]) {
            const { p1, p2 } = bendSegment(P0, P0, P3, P3, t, 13, -40);
            const was = cubicAt(P0, P0, P3, P3, t), now = cubicAt(P0, p1, p2, P3, t);
            expect(now.x - was.x).toBeCloseTo(13, 9);
            expect(now.y - was.y).toBeCloseTo(-40, 9);
        }
    });

    it("works on a segment that is already curved", () => {
        const p1 = { x: 30, y: 50 }, p2 = { x: 170, y: -20 };
        const r = bendSegment(P0, p1, p2, P3, 0.4, -7, 22);
        const was = cubicAt(P0, p1, p2, P3, 0.4), now = cubicAt(P0, r.p1, r.p2, P3, 0.4);
        expect(now.x - was.x).toBeCloseTo(-7, 9);
        expect(now.y - was.y).toBeCloseTo(22, 9);
    });

    it("a drag from the middle pulls both handles equally; near an end, mostly that end's", () => {
        const mid = bendSegment(P0, P0, P3, P3, 0.5, 0, -30);
        expect(mid.p1.y).toBeCloseTo(mid.p2.y, 9);
        const near = bendSegment(P0, P0, P3, P3, 0.15, 0, -30);
        expect(near.p2).toEqual(P3);               // t ≤ 1/6: only the near handle moves
        expect(near.p1.y).toBeLessThan(-30);
    });

    it("the weight runs 0 → ½ → 1 without jumps", () => {
        expect(bendWeight(0)).toBe(0);
        expect(bendWeight(0.5)).toBeCloseTo(0.5, 12);
        expect(bendWeight(1)).toBe(1);
        for (const edge of [1 / 6, 0.5, 5 / 6]) expect(Math.abs(bendWeight(edge - 1e-9) - bendWeight(edge + 1e-9))).toBeLessThan(1e-6);
    });

    it("clamps a grab at the very end, and a bad t, instead of throwing handles to infinity", () => {
        for (const t of [0, 1, NaN, -3]) {
            const r = bendSegment(P0, P0, P3, P3, t, 10, 10);
            expect([r.p1.x, r.p1.y, r.p2.x, r.p2.y].every(Number.isFinite)).toBe(true);
        }
        expect(BEND_T_MIN).toBeGreaterThan(0);
        expect(BEND_T_MAX).toBeLessThan(1);
    });
});
