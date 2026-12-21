import { describe, it, expect } from "bun:test";
import { simplifyPolyline, polylineStrip, subtractPolys, type Poly } from "./path-boolean";

const square: Poly = [[[0, 0], [100, 0], [100, 100], [0, 100], [0, 0]]];

describe("simplifyPolyline", () => {
    it("drops collinear points and keeps the bends", () => {
        const pts = [{ x: 0, y: 0 }, { x: 5, y: 0.1 }, { x: 10, y: 0 }, { x: 10, y: 10 }];
        expect(simplifyPolyline(pts, 0.5)).toEqual([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }]);
    });
});

describe("a freehand knife strip", () => {
    it("divides a square it crosses along a bent path", () => {
        const strip = polylineStrip([{ x: 50, y: -10 }, { x: 30, y: 50 }, { x: 60, y: 110 }], 0.01);
        expect(subtractPolys([square], strip).length).toBe(2);
    });

    it("does not divide a square it only enters", () => {
        const strip = polylineStrip([{ x: 50, y: -10 }, { x: 50, y: 60 }], 0.01);
        expect(subtractPolys([square], strip).length).toBe(1);
    });

    it("cuts a piece out with a closed loop drawn inside", () => {
        const loop = [{ x: 30, y: 30 }, { x: 70, y: 30 }, { x: 70, y: 70 }, { x: 30, y: 70 }, { x: 30, y: 30 }];
        expect(subtractPolys([square], polylineStrip(loop, 0.01)).length).toBe(2);
    });
});
