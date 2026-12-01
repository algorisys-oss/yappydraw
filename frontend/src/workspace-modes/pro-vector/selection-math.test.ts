import { describe, it, expect } from "bun:test";
import {
    elementBox, selectionBounds, scalePatches, rotate90Patches, rotatePatches, scaleAboutCentrePatches, stepScaleFactor,
    commonNumber, formatWidth,
} from "./selection-math";
import { hslToHex, stripSwatches } from "./swatches";

const rect = (id: string, x: number, y: number, width: number, height: number, angle = 0) =>
    ({ id, x, y, width, height, angle });

describe("selectionBounds", () => {
    it("is null for nothing selected", () => {
        expect(selectionBounds([])).toBeNull();
    });

    it("normalises a right-to-left line", () => {
        expect(elementBox(rect("l", 300, 100, -100, 50))).toEqual({ x: 200, y: 100, width: 100, height: 50 });
    });

    it("unions several elements", () => {
        expect(selectionBounds([rect("a", 10, 10, 20, 20), rect("b", 50, 5, 10, 40)]))
            .toEqual({ x: 10, y: 5, width: 50, height: 40 });
    });

    it("skips an element with non-finite geometry", () => {
        expect(selectionBounds([rect("a", 0, 0, 10, 10), rect("bad", NaN, 0, 5, 5)]))
            .toEqual({ x: 0, y: 0, width: 10, height: 10 });
    });
});

describe("scalePatches", () => {
    const a = rect("a", 0, 0, 10, 10), b = rect("b", 20, 0, 10, 10);
    const bounds = selectionBounds([a, b])!; // 0,0 30×10

    it("scales positions and sizes about the top-left", () => {
        const p = scalePatches([a, b], bounds, { width: 60 });
        expect(p.find(x => x.id === "b")!.patch).toEqual({ x: 40, y: 0, width: 20, height: 10 });
    });

    it("lock ratio carries the factor to the other axis", () => {
        const p = scalePatches([a, b], bounds, { width: 60 }, true);
        expect(p.find(x => x.id === "a")!.patch).toEqual({ x: 0, y: 0, width: 20, height: 20 });
    });

    it("anchors a negative-width element at its right edge", () => {
        const line = rect("l", 30, 0, -30, 10); // spans 0..30
        const p = scalePatches([line], selectionBounds([line])!, { width: 60 });
        expect(p[0].patch).toEqual({ x: 60, y: 0, width: 60, height: 10 });
    });

    it("ignores zero, negative and non-numeric sizes", () => {
        expect(scalePatches([a], bounds, { width: 0 })).toEqual([]);
        expect(scalePatches([a], bounds, { width: -5 })).toEqual([]);
        expect(scalePatches([a], bounds, { width: NaN })).toEqual([]);
    });
});

describe("rotate90Patches", () => {
    it("turns a single element in place", () => {
        const r = rect("r", 10, 20, 40, 20);
        const [p] = rotate90Patches([r], selectionBounds([r])!, 1);
        expect(p.patch.x).toBeCloseTo(10);
        expect(p.patch.y).toBeCloseTo(20);
        expect(p.patch.angle).toBeCloseTo(Math.PI / 2);
    });

    it("orbits elements about the selection centre, clockwise on screen", () => {
        // Two 10×10 squares left and right of centre (25,5).
        const l = rect("l", 0, 0, 10, 10), r = rect("r", 40, 0, 10, 10);
        const p = rotate90Patches([l, r], selectionBounds([l, r])!, 1);
        // Clockwise with y down: the left one goes to the top, the right one to the bottom.
        const L = p.find(x => x.id === "l")!.patch, R = p.find(x => x.id === "r")!.patch;
        expect(L.x! + 5).toBeCloseTo(25); expect(L.y! + 5).toBeCloseTo(-15);
        expect(R.x! + 5).toBeCloseTo(25); expect(R.y! + 5).toBeCloseTo(25);
    });

    it("counter-clockwise undoes clockwise, and the angle stays in [0, 2π)", () => {
        const r = rect("r", 0, 0, 10, 10, 0);
        const [p] = rotate90Patches([r], selectionBounds([r])!, -1);
        expect(p.patch.angle).toBeCloseTo(3 * Math.PI / 2);
    });
});


describe("palette strip swatches", () => {
    it("converts HSL the way CSS does", () => {
        expect(hslToHex(0, 1, 0.5)).toBe("#ff0000");
        expect(hslToHex(120, 1, 0.5)).toBe("#00ff00");
        expect(hslToHex(240, 1, 0.25)).toBe("#000080");
        expect(hslToHex(0, 0, 1)).toBe("#ffffff");
    });

    it("is a grey ramp from black to white, then 12 hues × 4 shades, all distinct", () => {
        const s = stripSwatches();
        expect(s[0].value).toBe("#000000");
        expect(s[8].value).toBe("#ffffff");
        expect(s.length).toBe(9 + 48);
        expect(new Set(s.map(x => x.value)).size).toBe(s.length);
        expect(s.every(x => /^#[0-9a-f]{6}$/.test(x.value))).toBe(true);
    });
});

describe("zero-thickness elements (a horizontal or vertical line)", () => {
    // setElementTransform clamps a size to ≥ 1, so sending height 0 would make a flat line 1px tall.
    const flat = rect("h", 0, 50, 100, 0);

    it("scalePatches leaves a zero height out of the patch", () => {
        const p = scalePatches([flat], selectionBounds([flat])!, { width: 200 }, true);
        expect(p[0].patch).toEqual({ x: 0, y: 50, width: 200 });
    });

    it("scaleAboutCentrePatches leaves a zero height out too", () => {
        const p = scaleAboutCentrePatches([flat], selectionBounds([flat])!, 2);
        expect(p[0].patch).toEqual({ x: -50, y: 50, width: 200 });
    });
});

describe("scaleAboutCentrePatches", () => {
    const a = rect("a", 0, 0, 10, 10), b = rect("b", 20, 0, 10, 10);
    const bounds = selectionBounds([a, b])!; // 0,0 30×10, centre 15,5

    it("grows the selection about its centre", () => {
        const p = scaleAboutCentrePatches([a, b], bounds, 2);
        expect(p.find(x => x.id === "a")!.patch).toEqual({ x: -15, y: -5, width: 20, height: 20 });
        expect(p.find(x => x.id === "b")!.patch).toEqual({ x: 25, y: -5, width: 20, height: 20 });
    });

    it("keeps a right-to-left line anchored at its right edge", () => {
        const l = rect("l", 30, 0, -30, 10);
        const p = scaleAboutCentrePatches([l], selectionBounds([l])!, 0.5);
        expect(p[0].patch).toEqual({ x: 22.5, y: 2.5, width: 15, height: 5 });
    });

    it("refuses a factor that is not a positive number", () => {
        for (const f of [0, -1, NaN, Infinity]) expect(scaleAboutCentrePatches([a], bounds, f)).toEqual([]);
    });
});

describe("stepScaleFactor", () => {
    it("adds the step to the larger side", () => {
        expect(stepScaleFactor({ x: 0, y: 0, width: 100, height: 40 }, 2)).toBeCloseTo(1.02);
        expect(stepScaleFactor({ x: 0, y: 0, width: 100, height: 40 }, -2)).toBeCloseTo(0.98);
    });

    it("will not shrink the selection to nothing", () => {
        expect(stepScaleFactor({ x: 0, y: 0, width: 2, height: 1 }, -2)).toBeNull();
        expect(stepScaleFactor({ x: 0, y: 0, width: 0, height: 0 }, 2)).toBeNull();
    });
});

describe("rotatePatches", () => {
    it("turns a single element in place", () => {
        const p = rotatePatches([rect("a", 0, 0, 10, 10)], { x: 0, y: 0, width: 10, height: 10 }, Math.PI / 12);
        expect(p[0].patch.x).toBeCloseTo(0);
        expect(p[0].patch.y).toBeCloseTo(0);
        expect(p[0].patch.angle).toBeCloseTo(Math.PI / 12);
    });

    it("orbits each element about the selection centre and agrees with a quarter turn", () => {
        const a = rect("a", 0, 0, 10, 10), b = rect("b", 20, 0, 10, 10);
        const bounds = selectionBounds([a, b])!;
        const general = rotatePatches([a, b], bounds, Math.PI / 2);
        const quarter = rotate90Patches([a, b], bounds, 1);
        general.forEach((g, i) => {
            expect(g.patch.x).toBeCloseTo(quarter[i].patch.x!);
            expect(g.patch.y).toBeCloseTo(quarter[i].patch.y!);
            expect(g.patch.angle).toBeCloseTo(quarter[i].patch.angle!);
        });
    });

    it("wraps a negative angle into [0, 2π)", () => {
        const p = rotatePatches([rect("a", 0, 0, 10, 10)], { x: 0, y: 0, width: 10, height: 10 }, -Math.PI / 12);
        expect(p[0].patch.angle).toBeCloseTo(2 * Math.PI - Math.PI / 12);
    });
});

describe("status readout helpers", () => {
    it("commonNumber: shared, mixed, empty, and missing as the fallback", () => {
        expect(commonNumber([2, 2], 1)).toBe(2);
        expect(commonNumber([2, 3], 1)).toBe("mixed");
        expect(commonNumber([], 1)).toBeNull();
        expect(commonNumber([undefined, 100], 100)).toBe(100);
    });

    it("formatWidth trims to two decimals", () => {
        expect(formatWidth(2)).toBe("2");
        expect(formatWidth(0.7559055)).toBe("0.76");
    });
});
