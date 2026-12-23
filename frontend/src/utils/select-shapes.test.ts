import { describe, it, expect, beforeEach } from "bun:test";
import {
    ellipsePolygon, startPolygonLasso, addPolygonLassoVertex, takePolygonLasso, polygonLassoActive,
    closesPolygon, undoPolygonLassoVertex, polygonLassoPreview, cancelPolygonLasso,
} from "./select-shapes";
import { isPointInPolygon } from "./geometry";

describe("ellipsePolygon", () => {
    it("fits the drag box and contains its centre, not its corners", () => {
        const p = ellipsePolygon(0, 0, 200, 100);
        const xs = p.map(q => q.x), ys = p.map(q => q.y);
        expect(Math.min(...xs)).toBeCloseTo(0, 6); expect(Math.max(...xs)).toBeCloseTo(200, 6);
        expect(Math.min(...ys)).toBeGreaterThanOrEqual(-1e-9); expect(Math.max(...ys)).toBeLessThanOrEqual(100 + 1e-9);
        expect(isPointInPolygon({ x: 100, y: 50 }, p)).toBe(true);
        expect(isPointInPolygon({ x: 10, y: 10 }, p)).toBe(false);   // the box's corner is outside
    });
    it("Shift makes a circle; Alt grows it from the press point", () => {
        const c = ellipsePolygon(0, 0, 100, 40, { circle: true });
        expect(Math.max(...c.map(q => q.y))).toBeCloseTo(100, 0);
        const a = ellipsePolygon(50, 50, 80, 60, { fromCentre: true });
        expect(Math.min(...a.map(q => q.x))).toBeCloseTo(20, 6);
        expect(Math.max(...a.map(q => q.x))).toBeCloseTo(80, 6);
    });
    it("works when dragged up and to the left", () => {
        const p = ellipsePolygon(200, 100, 0, 0);
        expect(isPointInPolygon({ x: 100, y: 50 }, p)).toBe(true);
    });
});

describe("polygon lasso state", () => {
    beforeEach(() => cancelPolygonLasso());
    it("collects one vertex per click and closes on the first point", () => {
        startPolygonLasso({ x: 0, y: 0 });
        addPolygonLassoVertex({ x: 100, y: 0 });
        expect(closesPolygon({ x: 2, y: 2 }, 5)).toBe(false);           // only 2 vertices yet
        addPolygonLassoVertex({ x: 100, y: 100 });
        expect(closesPolygon({ x: 2, y: 2 }, 5)).toBe(true);
        expect(closesPolygon({ x: 20, y: 2 }, 5)).toBe(false);
        expect(polygonLassoPreview({ x: 50, y: 50 })).toHaveLength(4);
        expect(takePolygonLasso()).toHaveLength(3);
        expect(polygonLassoActive()).toBe(false);
    });
    it("Backspace drops the last vertex, and the last one cancels", () => {
        startPolygonLasso({ x: 0, y: 0 });
        addPolygonLassoVertex({ x: 10, y: 0 });
        undoPolygonLassoVertex();
        expect(takePolygonLasso()).toEqual([{ x: 0, y: 0 }]);
        startPolygonLasso({ x: 0, y: 0 });
        undoPolygonLassoVertex();
        expect(polygonLassoActive()).toBe(false);
    });
});
