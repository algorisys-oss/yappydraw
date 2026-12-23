import { describe, it, expect } from "bun:test";
import { evaluateNumericExpression as ev } from "./eval-expr";

describe("evaluateNumericExpression: arithmetic (unchanged)", () => {
    it("sums, products, brackets, percent of the value, leading operator", () => {
        expect(ev("10+5")).toBe(15);
        expect(ev("(4+1)*8")).toBe(40);
        expect(ev("200-50%", 200)).toBe(100);
        expect(ev("*2", 30)).toBe(60);
        expect(ev("2+")).toBeNull();
        expect(ev("abc")).toBeNull();
    });
});

describe("evaluateNumericExpression: units (TraceDraw's 24mm + 1in)", () => {
    it("adds numbers in different units, in the field's unit", () => {
        expect(ev("24mm + 1in", 0, { unit: "mm" })).toBeCloseTo(49.4, 9);
        expect(ev("24 mm + 1 in", 0, { unit: "mm" })).toBeCloseTo(49.4, 9);
        expect(ev("24mm+20pt", 0, { unit: "mm" })).toBeCloseTo(24 + 20 * 25.4 / 72, 9);
        expect(ev("(16mm*2)+4in+2pt", 0, { unit: "mm" })).toBeCloseTo(32 + 101.6 + 2 * 25.4 / 72, 9);
    });
    it("converts into a px field", () => {
        expect(ev("1in", 0, { unit: "px" })).toBeCloseTo(96, 9);
        expect(ev('1"', 0, { unit: "px" })).toBeCloseTo(96, 9);
        expect(ev("2.54cm", 0, { unit: "px" })).toBeCloseTo(96, 9);
        expect(ev("72pt", 0, { unit: "px" })).toBeCloseTo(96, 9);
        expect(ev("1pc", 0, { unit: "px" })).toBeCloseTo(16, 9);
        expect(ev("10px + 1in", 0, { unit: "px" })).toBeCloseTo(106, 9);
    });
    it("a number with no unit is in the field's unit", () => {
        expect(ev("10 + 1in", 0, { unit: "mm" })).toBeCloseTo(35.4, 9);
        expect(ev("/ 2", 60.352, { unit: "mm" })).toBeCloseTo(30.176, 9);
    });
    it("is case-insensitive", () => {
        expect(ev("1IN", 0, { unit: "px" })).toBeCloseTo(96, 9);
    });
    it("refuses a unit in a field that has none (an angle, a count)", () => {
        expect(ev("1in")).toBeNull();
        expect(ev("5mm + 2")).toBeNull();
    });
    it("refuses an unknown unit", () => {
        expect(ev("5km", 0, { unit: "px" })).toBeNull();
        expect(ev("5 inch", 0, { unit: "px" })).toBeNull();
    });
});

describe("evaluateNumericExpression: decimal comma and degree mark", () => {
    it("reads a decimal comma like a point", () => {
        expect(ev("2*3,5")).toBe(7);
        expect(ev("0,5mm", 0, { unit: "mm" })).toBeCloseTo(0.5, 9);
    });
    it("refuses a comma that is not between digits, or two decimal marks", () => {
        expect(ev("3,")).toBeNull();
        expect(ev("1,2,3")).toBeNull();
        expect(ev("1.2,3")).toBeNull();
    });
    it("reads past a degree mark", () => {
        expect(ev("45°")).toBe(45);
        expect(ev("30° + 15deg")).toBe(45);
    });
});
