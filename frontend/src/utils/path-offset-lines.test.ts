/**
 * #491 — Outline Stroke / Offset Path on lines, open strokes and turned shapes.
 *  - A line stored without `points` (every API-made line, curves, elbows) sampled to nothing,
 *    so both commands silently did nothing on it.
 *  - Open strokes were sampled as closed: a bent line's outline grew a phantom chord.
 *  - The element's rotation was ignored: a turned shape's offset came out upright.
 */
import { describe, it, expect } from "bun:test";
import { computeOutlineStroke, computeOffsetPath, samplePathPolyline } from "./path-offset";

type Ring = [number, number][];
const inside = (ring: Ring, x: number, y: number) => {
    let c = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i], [xj, yj] = ring[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
};
const bbox = (polys: Ring[][]) => {
    const pts = polys.flatMap(p => p[0]);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
};

describe("#491 outline stroke and offset path on lines and turned shapes", () => {
    it("a line with no stored points still outlines", () => {
        const el: any = { id: "l", type: "line", x: 100, y: 100, width: 200, height: 0, strokeWidth: 10 };
        const out = computeOutlineStroke(el);
        expect(out.length).toBe(1);
        const b = bbox(out as any);
        expect(b.x0).toBeCloseTo(95, 1); expect(b.x1).toBeCloseTo(305, 1);
        expect(b.y0).toBeCloseTo(95, 1); expect(b.y1).toBeCloseTo(105, 1);
    });

    it("a curve without points is sampled along the curve", () => {
        const el: any = { id: "b", type: "line", curveType: "bezier", x: 0, y: 0, width: 100, height: 0, controlPoints: [{ x: 50, y: 100 }] };
        const s = samplePathPolyline(el)!;
        expect(s.closed).toBe(false);
        expect(Math.max(...s.pts.map(p => p.y))).toBeCloseTo(50, 1); // a quadratic peaks half way to Q
    });

    it("a bent open line gets no phantom closing chord", () => {
        const el: any = { id: "e", type: "line", curveType: "elbow", x: 0, y: 0, width: 100, height: 50, strokeWidth: 10 };
        const out = computeOutlineStroke(el) as Ring[][];
        // (25, 12.5) lies on the chord from the last point back to the first, 12.5 from the line.
        expect(out.some(p => inside(p[0], 25, 12.5))).toBe(false);
        expect(out.some(p => inside(p[0], 25, 2))).toBe(true);   // on the stroke itself
        const fine: any = { id: "f", type: "fineliner", x: 0, y: 0, width: 100, height: 100, points: [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }] };
        expect(samplePathPolyline(fine)!.closed).toBe(false);
    });

    it("a turned shape's offset is turned", () => {
        const sq: any = { id: "s", type: "rectangle", x: 0, y: 0, width: 100, height: 100, angle: Math.PI / 4 };
        const b = bbox(computeOffsetPath(sq, 10) as any);
        // A 120×120 square turned 45° about (50, 50).
        expect(b.x1 - b.x0).toBeCloseTo(120 * Math.SQRT2, 3);
        expect((b.x0 + b.x1) / 2).toBeCloseTo(50, 3);
    });

    it("offsetting an open path outlines it at that distance; inward gives nothing", () => {
        const el: any = { id: "l", type: "line", x: 0, y: 0, width: 100, height: 0 };
        const b = bbox(computeOffsetPath(el, 8) as any);
        expect(b.y0).toBeCloseTo(-8, 1); expect(b.y1).toBeCloseTo(8, 1);
        expect(computeOffsetPath(el, -8)).toEqual([]);
    });
});
