import { describe, it, expect } from "bun:test";
import {
    elementBox, selectionBounds, scalePatches, rotate90Patches, rotatePatches, scaleAboutCentrePatches, stepScaleFactor,
    commonNumber, formatWidth, quarterTurns, hasFreeRotation, refPointOf, refPointAt, displayAngle, angleDelta,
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

describe("turned elements — bounds are what the screen shows", () => {
    const apply = (el: ReturnType<typeof rect>, p: { x?: number; y?: number; width?: number; height?: number; angle?: number }) =>
        ({ ...el, ...p, width: p.width !== undefined ? Math.sign(el.width || 1) * p.width : el.width, height: p.height !== undefined ? Math.sign(el.height || 1) * p.height : el.height });
    const close = (a: { x: number; y: number; width: number; height: number }, b: typeof a) => {
        for (const k of ['x', 'y', 'width', 'height'] as const) expect(a[k]).toBeCloseTo(b[k], 6);
    };

    it("quarterTurns recognises whole quarter turns only", () => {
        expect(quarterTurns(0)).toBe(0);
        expect(quarterTurns(Math.PI / 2)).toBe(1);
        expect(quarterTurns(-Math.PI / 2)).toBe(3);
        expect(quarterTurns(Math.PI * 4)).toBe(0);
        expect(quarterTurns(Math.PI / 4)).toBeNull();
    });

    it("a quarter-turned rectangle swaps its width and height about its centre", () => {
        // 100×40 at (0,0): centre (50,20). Turned 90° it spans 40 wide, 100 tall.
        expect(elementBox(rect("r", 0, 0, 100, 40, Math.PI / 2))).toEqual({ x: 30, y: -30, width: 40, height: 100 });
    });

    it("a 45° square grows to its diagonal", () => {
        const b = elementBox(rect("r", 0, 0, 100, 100, Math.PI / 4));
        close(b, { x: 50 - 50 * Math.SQRT2, y: 50 - 50 * Math.SQRT2, width: 100 * Math.SQRT2, height: 100 * Math.SQRT2 });
    });

    it("a turned ellipse is boxed exactly, not by its frame", () => {
        const b = elementBox({ id: "e", type: "circle", x: 0, y: 0, width: 200, height: 100, angle: Math.PI / 2 });
        close(b, { x: 50, y: -50, width: 100, height: 200 });
        const d = elementBox({ id: "e", type: "circle", x: 0, y: 0, width: 100, height: 100, angle: 0.7 });
        close(d, { x: 0, y: 0, width: 100, height: 100 }); // a circle turns into itself
    });

    it("a flat line turned 30° has a height", () => {
        const b = elementBox(rect("l", 0, 0, 100, 0, Math.PI / 6));
        expect(b.height).toBeCloseTo(50, 6);
        expect(b.width).toBeCloseTo(100 * Math.cos(Math.PI / 6), 6);
    });

    it("typing W for a freely turned element scales it in proportion and meets the width exactly", () => {
        const el = rect("r", 0, 0, 100, 50, Math.PI / 6);
        const b = selectionBounds([el])!;
        const [p] = scalePatches([el], b, { width: b.width * 2 });
        expect(p.patch.width).toBeCloseTo(200, 6);
        expect(p.patch.height).toBeCloseTo(100, 6);
        const nb = elementBox(apply(el, p.patch));
        close(nb, { x: b.x, y: b.y, width: b.width * 2, height: b.height * 2 });
    });

    it("a quarter-turned element stretches along the page axis, with its sides swapped", () => {
        const el = rect("r", 0, 0, 100, 40, Math.PI / 2); // on screen 40 wide × 100 tall
        const b = selectionBounds([el])!;
        const [p] = scalePatches([el], b, { width: 80 });
        expect(p.patch.height).toBeCloseTo(80, 6); // its own height runs across the page
        expect(p.patch.width).toBeCloseTo(100, 6);
        close(elementBox(apply(el, p.patch)), { x: b.x, y: b.y, width: 80, height: 100 });
    });

    it("grow/shrink keeps a turned element's angle and the selection's centre", () => {
        const els = [rect("a", 0, 0, 100, 50, 0.5), rect("b", 200, 100, 60, 60, 1.1)];
        const b = selectionBounds(els)!;
        const ps = scaleAboutCentrePatches(els, b, 1.5);
        const moved = els.map((el, i) => apply(el, ps[i].patch));
        const nb = selectionBounds(moved)!;
        expect(nb.x + nb.width / 2).toBeCloseTo(b.x + b.width / 2, 6);
        expect(nb.y + nb.height / 2).toBeCloseTo(b.y + b.height / 2, 6);
        expect(nb.width).toBeCloseTo(b.width * 1.5, 6);
        expect(ps.every(p => p.patch.angle === undefined)).toBe(true);
    });

    it("hasFreeRotation ignores quarter turns", () => {
        expect(hasFreeRotation([rect("a", 0, 0, 1, 1, Math.PI)])).toBe(false);
        expect(hasFreeRotation([rect("a", 0, 0, 1, 1, 0.2)])).toBe(true);
    });
});

describe("reference point", () => {
    it("maps the nine ids to fractions, and anything else to top-left", () => {
        expect(refPointOf("tl")).toEqual({ fx: 0, fy: 0 });
        expect(refPointOf("mm")).toEqual({ fx: 0.5, fy: 0.5 });
        expect(refPointOf("br")).toEqual({ fx: 1, fy: 1 });
        expect(refPointOf("tr")).toEqual({ fx: 1, fy: 0 });
        expect(refPointOf("bl")).toEqual({ fx: 0, fy: 1 });
        expect(refPointOf("nonsense")).toEqual({ fx: 0, fy: 0 });
        expect(refPointOf(null)).toEqual({ fx: 0, fy: 0 });
    });

    it("reads the point on the box", () => {
        const b = { x: 10, y: 20, width: 100, height: 50 };
        expect(refPointAt(b, refPointOf("mm"))).toEqual({ x: 60, y: 45 });
        expect(refPointAt(b, refPointOf("br"))).toEqual({ x: 110, y: 70 });
    });

    it("a resize keeps the reference point fixed — centre, and bottom-right", () => {
        const els = [rect("a", 0, 0, 100, 50), rect("b", 150, 50, 50, 50)];
        const b = selectionBounds(els)!; // 0,0 200×100
        for (const id of ["mm", "br", "tm"] as const) {
            const ref = refPointOf(id);
            const ps = scalePatches(els, b, { width: 400 }, true, ref);
            const moved = els.map((el, i) => ({ ...el, ...ps[i].patch }));
            const nb = selectionBounds(moved)!;
            expect(nb.width).toBeCloseTo(400, 9);
            expect(nb.height).toBeCloseTo(200, 9);
            const before = refPointAt(b, ref), after = refPointAt(nb, ref);
            expect(after.x).toBeCloseTo(before.x, 9);
            expect(after.y).toBeCloseTo(before.y, 9);
        }
    });
});

describe("the angle field", () => {
    const at = (deg: number) => ({ id: "a", x: 0, y: 0, width: 100, height: 50, angle: deg * Math.PI / 180 });

    it("shows counter-clockwise degrees in (−180, 180]", () => {
        expect(displayAngle([at(0)])).toBe(0);
        expect(displayAngle([at(30)])).toBe(-30);      // stored clockwise
        expect(displayAngle([at(-45)])).toBe(45);
        expect(displayAngle([at(180)])).toBe(180);
        expect(displayAngle([at(270)])).toBe(90);
        expect(displayAngle([at(90), at(90)])).toBe(-90);
        expect(displayAngle([at(10), at(20)])).toBeNull(); // mixed
        expect(displayAngle([])).toBeNull();
    });

    it("turns from the shown angle to the typed one; mixed is relative", () => {
        expect(angleDelta(0, 30)).toBeCloseTo(-Math.PI / 6, 12);  // 30° ccw = −30° stored
        expect(angleDelta(45, 45)).toBe(-0);
        expect(angleDelta(null, 15)).toBeCloseTo(-Math.PI / 12, 12);
        expect(angleDelta(0, NaN)).toBeNull();
    });

    it("turns about a given pivot", () => {
        const el = { id: "p", x: 100, y: 0, width: 20, height: 20, angle: 0 };
        const [p] = rotatePatches([el], { x: 100, y: 0, width: 20, height: 20 }, Math.PI / 2, { x: 100, y: 0 });
        // Centre (110,10) about (100,0) by 90° clockwise → (90,10); frame x = 80.
        expect(p.patch.x).toBeCloseTo(80, 9);
        expect(p.patch.y).toBeCloseTo(0, 9);
        expect(p.patch.angle).toBeCloseTo(Math.PI / 2, 12);
    });
});
