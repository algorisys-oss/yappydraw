import { describe, it, expect } from "bun:test";
import { supportsKey, supporting, sharedValue } from "./stroke-props";

const el = (type: string, extra: any = {}) => ({ id: type + Math.random(), type, x: 0, y: 0, width: 10, height: 10, ...extra }) as any;

describe("Stroke tab bookkeeping", () => {
    it("follows the Properties panel's rules, visibleWhen included", () => {
        expect(supportsKey(el("rectangle"), "strokeAlign")).toBe(true);
        expect(supportsKey(el("line"), "strokeAlign")).toBe(false);         // open: no inside
        expect(supportsKey(el("path", { pathClosed: false }), "strokeAlign")).toBe(false);
        expect(supportsKey(el("path", { pathClosed: true }), "strokeAlign")).toBe(true);
        expect(supportsKey(el("line"), "strokeLineCap")).toBe(true);
        expect(supportsKey(el("rectangle"), "strokeLineCap")).toBe(false);  // closed: no ends
        expect(supportsKey(el("line"), "startArrowhead")).toBe(true);
        expect(supportsKey(el("rectangle"), "startArrowhead")).toBe(false);
    });

    it("narrows a mixed selection to the objects a key applies to", () => {
        const sel = [el("rectangle"), el("line"), el("circle")];
        expect(supporting(sel, "strokeLineCap").map(e => e.type)).toEqual(["line"]);
    });

    it("reports the shared value, 'mixed', or undefined when nothing supports it", () => {
        const a = el("rectangle", { strokeWidth: 2 }), b = el("rectangle", { strokeWidth: 2 }), c = el("rectangle", { strokeWidth: 4 });
        expect(sharedValue([a, b], "strokeWidth", 1)).toBe(2);
        expect(sharedValue([a, c], "strokeWidth", 1)).toBe("mixed");
        expect(sharedValue([el("rectangle")], "strokeLineJoin", "round")).toBe("round"); // missing = default
        expect(sharedValue([el("rectangle")], "strokeLineCap", "round")).toBeUndefined();
        // Only supporting objects are compared: the rectangle's missing cap does not make it mixed.
        expect(sharedValue([el("rectangle"), el("line", { strokeLineCap: "butt" })], "strokeLineCap", "round")).toBe("butt");
        // Arrays compare by content.
        expect(sharedValue([el("rectangle", { strokeDashArray: [4, 2] }), el("rectangle", { strokeDashArray: [4, 2] })], "strokeDashArray", null, "strokeStyle")).toEqual([4, 2]);
        expect(sharedValue([el("rectangle", { strokeDashArray: [4, 2] })], "strokeDashArray", null)).toBeUndefined(); // no config of its own
    });
});
