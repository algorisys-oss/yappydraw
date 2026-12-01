/**
 * Boxes under the renderer's whole transform — flip, shear and renderScale as well as rotation —
 * and through live effects that redraw the outline (envelope warp, Turntable). Each expected
 * box is worked by hand from what the renderer draws.
 */
import { describe, it, expect } from "bun:test";
import { elementBox, hasFreeRotation, elementMatrix } from "./selection-math";
import { applyTurntable } from "../../utils/turntable";

const close = (a: { x: number; y: number; width: number; height: number }, b: typeof a, digits = 6) => {
    for (const k of ['x', 'y', 'width', 'height'] as const) expect(a[k]).toBeCloseTo(b[k], digits);
};
const rect = (extra: any = {}) => ({ id: "r", type: "rectangle", x: 0, y: 0, width: 100, height: 50, angle: 0, ...extra });

describe("the renderer's transform", () => {
    it("is the identity for a plain element", () => {
        const m = elementMatrix(rect());
        expect([m.a, m.b, m.c, m.d].map(v => v + 0)).toEqual([1, 0, 0, 1]);
    });

    it("a flipped curve bows the other way", () => {
        const curve = {
            id: "b", type: "line", curveType: "bezier", x: 0, y: 0, width: 100, height: 0, angle: 0,
            points: [0, 0, 100, 0], controlPoints: [{ x: 0, y: 100 }, { x: 100, y: 100 }],
        };
        close(elementBox(curve), { x: 0, y: 0, width: 100, height: 75 });
        close(elementBox({ ...curve, flipY: true }), { x: 0, y: -75, width: 100, height: 75 });
    });

    it("a slanted rectangle boxes its slanted corners", () => {
        // Corners about the centre (±50, ±25); shearX 0.5 moves x by 0.5·y → ±62.5 at the far corners.
        close(elementBox(rect({ shearX: 0.5 })), { x: -12.5, y: 0, width: 125, height: 50 });
        close(elementBox(rect({ shearY: 0.2 })), { x: 0, y: -10, width: 100, height: 70 });
    });

    it("a slanted ellipse is an ellipse", () => {
        const e = { id: "e", type: "circle", x: 0, y: 0, width: 100, height: 50, angle: 0, shearX: 0.5 };
        const hw = Math.hypot(50, 0.5 * 25);
        close(elementBox(e), { x: 50 - hw, y: 0, width: 2 * hw, height: 50 });
    });

    it("renderScale grows the box about the centre, stroke included", () => {
        close(elementBox(rect({ renderScale: 2 })), { x: -50, y: -25, width: 200, height: 100 });
        const s = rect({ renderScale: 2, strokeColor: "#000", strokeWidth: 10 });
        close(elementBox(s, { stroke: true }), { x: -60, y: -35, width: 220, height: 120 });
    });

    it("a slanted shape's stroke grows by the slanted disc", () => {
        const s = rect({ shearX: 0.5, strokeColor: "#000", strokeWidth: 10 });
        // r = 5 mapped by [[1, .5],[0, 1]]: √(1 + .25)·5 across, 5 down.
        const px = 5 * Math.hypot(1, 0.5);
        close(elementBox(s, { stroke: true }), { x: -12.5 - px, y: -5, width: 125 + 2 * px, height: 60 });
    });

    it("a slanted object resizes only in proportion", () => {
        expect(hasFreeRotation([rect({ shearX: 0.3 }) as any])).toBe(true);
        expect(hasFreeRotation([rect({ flipX: true }) as any])).toBe(false);
    });
});

describe("live effects", () => {
    it("an envelope warp is boxed by the warped outline", () => {
        // 2×2 cage over the centred frame (±50, ±25), row-major TL, TR, BL, BR; TR pulled to (80, −40).
        const w = rect({ warp: { rows: 2, cols: 2, points: [{ x: -50, y: -25 }, { x: 80, y: -40 }, { x: -50, y: 25 }, { x: 50, y: 25 }] } });
        // Bilinear keeps the cage's edges straight: x −50…80, y −40…25 about the centre (50, 25).
        close(elementBox(w), { x: 0, y: -15, width: 130, height: 65 });
    });

    it("a warp that turns with its element turns with it", () => {
        const w = rect({ angle: Math.PI / 2, warp: { rows: 2, cols: 2, points: [{ x: -50, y: -25 }, { x: 80, y: -40 }, { x: -50, y: 25 }, { x: 50, y: 25 }] } });
        // A quarter turn about (50, 25): (x, y) → (−y, x). x −50…80 becomes y; y −40…25 becomes x −25…40.
        close(elementBox(w), { x: 25, y: -25, width: 65, height: 130 });
    });

    it("a warp with no usable cage falls back to the frame", () => {
        close(elementBox(rect({ warp: { corners: [] } })), { x: 0, y: 0, width: 100, height: 50 });
    });

    it("a live Turntable is boxed by the turned path, as drawn", () => {
        const el: any = {
            id: "t", type: "path", x: 0, y: 0, width: 100, height: 100, angle: 0, pathClosed: true,
            pathAnchors: [{ x: 0, y: 0, kind: 'corner' }, { x: 100, y: 0, kind: 'corner' }, { x: 100, y: 100, kind: 'corner' }, { x: 0, y: 100, kind: 'corner' }],
            turntable: { axis: 'y', yaw: 60 },
        };
        const subs = applyTurntable(el)!;
        expect(subs).not.toBeNull();
        const xs = subs.flatMap(s => s.anchors.map(a => a.x)), ys = subs.flatMap(s => s.anchors.map(a => a.y));
        const b = elementBox(el);
        expect(b.width).toBeLessThan(100);  // turned away from the viewer
        close(b, { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) });
    });
});
