import { describe, it, expect } from "bun:test";
import { outlinePieces, cubicExtremes } from "./outline";
import { elementBox, selectionBounds, scalePatches } from "./selection-math";

const close = (a: { x: number; y: number; width: number; height: number }, b: typeof a) => {
    for (const k of ['x', 'y', 'width', 'height'] as const) expect(a[k]).toBeCloseTo(b[k], 6);
};
const diag = (angle = 0) => ({ id: "l", type: "line", x: 0, y: 0, width: 100, height: 100, angle, points: [0, 0, 100, 100] });

describe("drawn-outline bounds", () => {
    it("a diagonal line turned 45° is a vertical line — not its turned frame", () => {
        // Its frame would box to 141×141; the line itself has no width at all.
        close(elementBox(diag(Math.PI / 4)), { x: 50, y: 50 - 50 * Math.SQRT2, width: 0, height: 100 * Math.SQRT2 });
    });

    it("an unturned line is boxed by its points, as before", () => {
        close(elementBox(diag()), { x: 0, y: 0, width: 100, height: 100 });
    });

    it("a bezier connector is boxed by its curve, not its control points", () => {
        const el = {
            id: "b", type: "arrow", curveType: "bezier", x: 0, y: 0, width: 100, height: 0, angle: 0,
            points: [0, 0, 100, 0], controlPoints: [{ x: 0, y: 100 }, { x: 100, y: 100 }],
        };
        close(elementBox(el), { x: 0, y: 0, width: 100, height: 75 }); // the curve peaks at 3/4 of the handles
    });

    it("a one-control-point curve is a quadratic", () => {
        const el = {
            id: "q", type: "line", curveType: "bezier", x: 0, y: 0, width: 100, height: 0, angle: 0,
            points: [0, 0, 100, 0], controlPoints: [{ x: 50, y: 100 }],
        };
        close(elementBox(el), { x: 0, y: 0, width: 100, height: 50 }); // peaks half way to Q
    });

    it("a pencil stroke is boxed by its points", () => {
        const el = { id: "f", type: "fineliner", x: 10, y: 10, width: 100, height: 100, angle: 0, points: [{ x: 0, y: 50 }, { x: 50, y: 0 }, { x: 100, y: 50 }] };
        close(elementBox(el), { x: 10, y: 10, width: 100, height: 50 });
    });

    it("a path with a handle reaches past its anchors", () => {
        const el = {
            id: "p", type: "path", x: 0, y: 0, width: 100, height: 1, angle: 0, pathClosed: false,
            pathAnchors: [{ x: 0, y: 0, kind: 'smooth', outX: 0, outY: -100 }, { x: 100, y: 0, kind: 'smooth', inX: 0, inY: -100 }],
        };
        close(elementBox(el), { x: 0, y: -75, width: 100, height: 75 });
    });

    it("a warped element falls back to its frame", () => {
        expect(outlinePieces({ ...diag(), warp: { corners: [] } })).toBeNull();
        expect(outlinePieces({ id: "r", type: "rectangle", x: 0, y: 0, width: 1, height: 1 })).toBeNull();
    });

    it("cubicExtremes finds the turning point", () => {
        const ys = cubicExtremes({ x: 0, y: 0 }, { x: 0, y: 100 }, { x: 100, y: 100 }, { x: 100, y: 0 }).map(p => p.y);
        expect(Math.max(...ys)).toBeCloseTo(75, 9);
    });

    it("typing a width for a turned line meets it exactly (scaled the way setElementTransform scales points)", () => {
        const el = { id: "l", type: "line", x: 0, y: 0, width: 100, height: 40, angle: 0.4, points: [0, 0, 100, 40] };
        const b = selectionBounds([el])!;
        const [p] = scalePatches([el], b, { width: 300 });
        const fx = p.patch.width! / el.width, fy = p.patch.height! / el.height;
        const moved = { ...el, ...p.patch, points: [0, 0, 100 * fx, 40 * fy] };
        close(elementBox(moved), { x: b.x, y: b.y, width: 300, height: b.height * 300 / b.width });
    });
});
