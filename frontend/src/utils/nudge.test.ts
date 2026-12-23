import { describe, it, expect } from "bun:test";
import { clampNudge, nudgeStep, NUDGE_DEFAULTS, NUDGE_MAX, NUDGE_MIN } from "./nudge";
import { pxToUnit, unitToPx } from "./units";

describe("nudge distances", () => {
    it("default to 1, 10 and 0.1 px", () => {
        expect(nudgeStep(undefined, 'normal')).toBe(1);
        expect(nudgeStep({}, 'large')).toBe(10);
        expect(nudgeStep({}, 'fine')).toBe(0.1);
    });
    it("read each step from its own setting", () => {
        const s = { nudgeStep: 5, nudgeStepLarge: 50, nudgeStepFine: 0.5 };
        expect([nudgeStep(s, 'normal'), nudgeStep(s, 'large'), nudgeStep(s, 'fine')]).toEqual([5, 50, 0.5]);
    });
    it("reject zero, negatives, NaN and junk, falling back to the default", () => {
        for (const v of [0, -3, NaN, Infinity, 'abc', '', null, undefined]) expect(clampNudge(v, 'normal')).toBe(NUDGE_DEFAULTS.normal);
    });
    it("clamp to the allowed range, and accept strings from storage", () => {
        expect(clampNudge(1e9, 'large')).toBe(NUDGE_MAX);
        expect(clampNudge(1e-9, 'fine')).toBe(NUDGE_MIN);
        expect(clampNudge('2.5', 'normal')).toBe(2.5);
    });
});

describe("unitToPx", () => {
    it("inverts pxToUnit for every unit", () => {
        for (const u of ['px', 'mm', 'in'] as const) for (const px of [0.1, 1, 10, 96, 123.4]) {
            expect(unitToPx(pxToUnit(px, u), u)).toBeCloseTo(px, 9);
        }
    });
    it("1 mm is 96 / 25.4 px and 1 in is 96 px", () => {
        expect(unitToPx(1, 'mm')).toBeCloseTo(96 / 25.4, 12);
        expect(unitToPx(1, 'in')).toBe(96);
    });
});
