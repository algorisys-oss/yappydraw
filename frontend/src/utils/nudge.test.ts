import { describe, it, test, expect } from "bun:test";
import { arrowNudge, clampNudge, nudgeStep, NUDGE_DEFAULTS, NUDGE_MAX, NUDGE_MIN } from "./nudge";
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

describe('arrowNudge: which step an arrow key moves', () => {
    const k = (key: string, m: Partial<{ shiftKey: boolean; ctrlKey: boolean; metaKey: boolean; altKey: boolean }> = {}) =>
        ({ key, shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, ...m });
    const s = { nudgeStep: 2, nudgeStepLarge: 20, nudgeStepFine: 0.5 };
    test('arrow alone moves the normal step, in its direction', () => {
        expect(arrowNudge(k('ArrowLeft'), s)).toEqual({ dx: -2, dy: 0 });
        expect(arrowNudge(k('ArrowRight'), s)).toEqual({ dx: 2, dy: 0 });
        expect(arrowNudge(k('ArrowUp'), s)).toEqual({ dx: 0, dy: -2 });
        expect(arrowNudge(k('ArrowDown'), s)).toEqual({ dx: 0, dy: 2 });
    });
    test('Shift is the large step, Ctrl or Cmd the fine one; defaults with no settings', () => {
        expect(arrowNudge(k('ArrowRight', { shiftKey: true }), s)).toEqual({ dx: 20, dy: 0 });
        expect(arrowNudge(k('ArrowRight', { ctrlKey: true }), s)).toEqual({ dx: 0.5, dy: 0 });
        expect(arrowNudge(k('ArrowDown', { metaKey: true }), undefined)).toEqual({ dx: 0, dy: 0.1 });
        expect(arrowNudge(k('ArrowDown'), undefined)).toEqual({ dx: 0, dy: 1 });
    });
    test('not an arrow, or Alt held: no nudge', () => {
        expect(arrowNudge(k('a'), s)).toBeNull();
        expect(arrowNudge(k('ArrowLeft', { altKey: true }), s)).toBeNull();
    });
});
