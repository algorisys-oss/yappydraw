/**
 * Offset Path / Outline Stroke from exact source segments, with the element's own joins and
 * caps, fitted back to smooth curves (corners kept).
 */
import { describe, it, expect } from "bun:test";
import { computeOffsetPath, computeOutlineStroke, polyToFittedSubpaths } from "./path-offset";
import type { DrawingElement, PathSubpath } from "../types";

type Ring = [number, number][];
const circle = (extra: Partial<DrawingElement> = {}) => ({ id: 'c', type: 'circle', x: 0, y: 0, width: 200, height: 200, strokeWidth: 10, ...extra } as DrawingElement);

/** Points along fitted subpaths, in world coordinates. */
function samples(polys: Ring[][], tol = 0.25) {
    const out: { x: number; y: number }[][] = [];
    for (const poly of polys) {
        const f = polyToFittedSubpaths(poly as any, tol)!;
        for (const sp of f.subpaths as PathSubpath[]) {
            const pts: { x: number; y: number }[] = [];
            const A = sp.anchors;
            A.forEach((a, i) => {
                const b = A[(i + 1) % A.length];
                const q = [[a.x, a.y], [a.x + (a.outX ?? 0), a.y + (a.outY ?? 0)], [b.x + (b.inX ?? 0), b.y + (b.inY ?? 0)], [b.x, b.y]];
                for (let k = 0; k < 16; k++) {
                    const t = k / 16, u = 1 - t;
                    const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
                    pts.push({ x: f.minX + w.reduce((s, c, j) => s + c * q[j][0], 0), y: f.minY + w.reduce((s, c, j) => s + c * q[j][1], 0) });
                }
            });
            out.push(pts);
        }
    }
    return out;
}
const anchorsOf = (polys: Ring[][], tol = 0.25) => polys.flatMap(p => polyToFittedSubpaths(p as any, tol)!.subpaths.map(s => s.anchors));

describe("Offset Path", () => {
    it("a circle grows into a smooth circle of the offset radius", () => {
        const polys = computeOffsetPath(circle(), 20) as Ring[][];
        expect(polys.length).toBe(1);
        for (const ring of samples(polys)) for (const p of ring) expect(Math.abs(Math.hypot(p.x - 100, p.y - 100) - 120)).toBeLessThan(0.4);
        const A = anchorsOf(polys)[0];
        expect(A.length).toBeLessThan(30);
        expect(A.every(a => a.kind === 'smooth')).toBe(true);
    });

    it("inward too", () => {
        const polys = computeOffsetPath(circle(), -20) as Ring[][];
        for (const ring of samples(polys)) for (const p of ring) expect(Math.abs(Math.hypot(p.x - 100, p.y - 100) - 80)).toBeLessThan(0.4);
    });

    it("rectangles keep mitred corners", () => {
        const polys = computeOffsetPath({ id: 'r', type: 'rectangle', x: 0, y: 0, width: 200, height: 100 } as DrawingElement, 10) as Ring[][];
        const A = anchorsOf(polys)[0];
        expect(A.length).toBe(4);
        const xs = A.map(a => a.x), ys = A.map(a => a.y);
        expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(220, 6);
        expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(120, 6);
    });

    it("an inset that pinches a shape in two gives two pieces", () => {
        // A dumbbell: two squares joined by a thin bar. Insetting past half the bar splits it.
        const el = { id: 'd', type: 'path', x: 0, y: 0, width: 300, height: 100, pathClosed: true, pathAnchors: [
            [0, 0], [100, 0], [100, 45], [200, 45], [200, 0], [300, 0], [300, 100], [200, 100], [200, 55], [100, 55], [100, 100], [0, 100],
        ].map(([x, y]) => ({ x, y, kind: 'corner' })) } as unknown as DrawingElement;
        expect(computeOffsetPath(el, -10).length).toBe(2);
    });

    it("a shape with a hole offsets both edges", () => {
        const sq = (x: number, y: number, s: number) => [[x, y], [x + s, y], [x + s, y + s], [x, y + s]].map(([a, b]) => ({ x: a, y: b, kind: 'corner' }));
        const el = { id: 'h', type: 'path', x: 0, y: 0, width: 200, height: 200, pathSubpaths: [{ anchors: sq(0, 0, 200), closed: true }, { anchors: sq(50, 50, 100), closed: true }] } as unknown as DrawingElement;
        const polys = computeOffsetPath(el, 10) as Ring[][];
        expect(polys.length).toBe(1);
        expect(polys[0].length).toBe(2);   // outer grown, hole shrunk — still a hole
    });
});

describe("Outline Stroke", () => {
    it("a circle's stroke is two smooth rings at r ± w/2", () => {
        const polys = computeOutlineStroke(circle()) as Ring[][];
        expect(polys.length).toBe(1);
        expect(polys[0].length).toBe(2);
        const rings = samples(polys);
        const radii = rings.map(r => r.reduce((s, p) => s + Math.hypot(p.x - 100, p.y - 100), 0) / r.length).sort((a, b) => a - b);
        expect(radii[0]).toBeCloseTo(95, 0); expect(radii[1]).toBeCloseTo(105, 0);
    });

    const pen = (extra: Partial<DrawingElement>) => ({
        id: 'p', type: 'path', x: 0, y: 0, width: 200, height: 0, strokeWidth: 20, pathClosed: false,
        pathAnchors: [{ x: 0, y: 0, kind: 'corner' }, { x: 100, y: 0, kind: 'corner' }, { x: 100, y: 100, kind: 'corner' }],
        ...extra,
    } as unknown as DrawingElement);
    const bbox = (polys: Ring[][]) => {
        const pts = polys.flatMap(p => p[0]);
        return { x0: Math.min(...pts.map(p => p[0])), x1: Math.max(...pts.map(p => p[0])), y0: Math.min(...pts.map(p => p[1])), y1: Math.max(...pts.map(p => p[1])) };
    };

    it("honours the stroke's caps: butt ends flush, square and round extend", () => {
        expect(bbox(computeOutlineStroke(pen({ strokeLineCap: 'butt' })) as Ring[][]).x0).toBeCloseTo(0, 6);
        expect(bbox(computeOutlineStroke(pen({ strokeLineCap: 'square' })) as Ring[][]).x0).toBeCloseTo(-10, 6);
        expect(bbox(computeOutlineStroke(pen({ strokeLineCap: 'round' })) as Ring[][]).x0).toBeCloseTo(-10, 1);
    });

    it("honours the stroke's join: a miter reaches the corner's point, a bevel and round do not", () => {
        const hasPoint = (polys: Ring[][], x: number, y: number) => polys.some(p => p[0].some(q => Math.hypot(q[0] - x, q[1] - y) < 1e-6));
        expect(hasPoint(computeOutlineStroke(pen({ strokeLineJoin: 'miter', strokeLineCap: 'butt' })) as Ring[][], 110, -10)).toBe(true);
        expect(hasPoint(computeOutlineStroke(pen({ strokeLineJoin: 'bevel', strokeLineCap: 'butt' })) as Ring[][], 110, -10)).toBe(false);
        expect(bbox(computeOutlineStroke(pen({ strokeLineJoin: 'round', strokeLineCap: 'butt' })) as Ring[][]).x1).toBeCloseTo(110, 1);
    });

    it("a flipped open path is outlined where it is drawn", () => {
        const b = bbox(computeOutlineStroke(pen({ flipX: true, strokeLineCap: 'butt', width: 100, height: 100 } as any)) as Ring[][]);
        // Flipped about the frame centre x = 50: the corner at x = 100 is drawn at x = 0.
        expect(b.x0).toBeCloseTo(-10, 1);
        expect(b.x1).toBeCloseTo(100, 1);
    });
});
