import { describe, it, expect } from "bun:test";
import type { DrawingElement, PathSubpath } from "../../types";
import { clipMultiPolys, computeShapeFaces, diskRing, elementToMultiPolygon, polylineStrip, runBooleanOpDetailed, splitElementByLine, subtractFromElement, unionFaces, unionPolys, type BooleanOp } from "../path-boolean";
import { elementContours, rebuildPoly, traceOperands, type RebuildStats } from "./index";
import { at, nearestT, type Pt, type Seg } from "./cubic";
import { intersectSegs } from "./intersect";
import { toDrawn } from "../element-matrix";

const ellipse = (x: number, y: number, w: number, h: number, extra: Partial<DrawingElement> = {}) =>
    ({ id: `e${x}_${y}`, type: 'ellipse', x, y, width: w, height: h, ...extra } as DrawingElement);
const rect = (x: number, y: number, w: number, h: number, extra: Partial<DrawingElement> = {}) =>
    ({ id: `r${x}_${y}`, type: 'rectangle', x, y, width: w, height: h, ...extra } as DrawingElement);

/** Run a boolean and rebuild every result polygon exactly, in world coordinates. */
function exact(els: DrawingElement[], op: BooleanOp, stats: RebuildStats = { edges: 0, exact: 0, fitted: 0 }) {
    const { polys, failed, trace } = runBooleanOpDetailed(els, op);
    expect(failed).toBe(false);
    return polys.map(p => {
        const r = rebuildPoly(p, trace!, stats)!;
        return r.subpaths.map(sp => ({ ...sp, anchors: sp.anchors.map(a => ({ ...a, x: a.x + r.minX, y: a.y + r.minY })) }));
    });
}

/** The cubics of a closed subpath. */
function cubicsOf(sp: PathSubpath): [Pt, Pt, Pt, Pt][] {
    const A = sp.anchors, n = A.length;
    return A.map((a, i) => {
        const b = A[(i + 1) % n];
        return [{ x: a.x, y: a.y }, { x: a.x + (a.outX ?? 0), y: a.y + (a.outY ?? 0) },
            { x: b.x + (b.inX ?? 0), y: b.y + (b.inY ?? 0) }, { x: b.x, y: b.y }];
    });
}
const seg = (q: [Pt, Pt, Pt, Pt]): Seg => ({ p0: q[0], p1: q[1], p2: q[2], p3: q[3], line: false, op: 0, contour: 0 });

/** Worst distance from the result boundary to the inputs' true outlines. */
function worstDeviation(result: PathSubpath[][], inputs: DrawingElement[]): number {
    const src = inputs.flatMap(el => elementContours(el).flat());
    let worst = 0;
    for (const poly of result) for (const sp of poly) for (const q of cubicsOf(sp)) for (let k = 0; k <= 16; k++) {
        const p = at(seg(q), k / 16);
        let best = Infinity;
        for (const s of src) for (const t0 of [0, 0.25, 0.5, 0.75, 1]) {
            const t = nearestT(s, p, t0), c = at(s, t);
            best = Math.min(best, Math.hypot(c.x - p.x, c.y - p.y));
        }
        worst = Math.max(worst, best);
    }
    return worst;
}

/** Signed-area magnitude of rebuilt subpaths (even-odd: holes subtract via orientation sign). */
function area(result: PathSubpath[][]): number {
    let total = 0;
    for (const poly of result) {
        const parts = poly.map(sp => {
            let a = 0;
            const pts: Pt[] = [];
            for (const q of cubicsOf(sp)) for (let k = 0; k < 32; k++) pts.push(at(seg(q), k / 32));
            for (let i = 0; i < pts.length; i++) { const p = pts[i], r = pts[(i + 1) % pts.length]; a += p.x * r.y - r.x * p.y; }
            return Math.abs(a / 2);
        });
        total += parts[0] - parts.slice(1).reduce((x, y) => x + y, 0);
    }
    return total;
}

const polyArea = (mp: [number, number][][][]) => mp.reduce((tot, poly) => tot + poly.reduce((acc, ring, i) => {
    let a = 0; for (let k = 0; k + 1 < ring.length; k++) a += ring[k][0] * ring[k + 1][1] - ring[k + 1][0] * ring[k][1];
    return acc + (i === 0 ? 1 : -1) * Math.abs(a / 2);
}, 0), 0);

describe("exact boolean — intersections", () => {
    it("finds both crossings of two circles to machine precision", () => {
        const a = elementContours(ellipse(0, 0, 200, 200))[0], b = elementContours(ellipse(100, 0, 200, 200))[0];
        const hits = a.flatMap(s => b.flatMap(t => intersectSegs(s, t)));
        expect(hits.length).toBe(2);
        for (const h of hits) expect(Math.abs(h.p.x - 150)).toBeLessThan(0.05);   // kappa circles: x = 150 ± 0.03%·r
    });

    it("a line crossing a cubic", () => {
        const c = elementContours(ellipse(0, 0, 200, 200))[0];
        const L = elementContours(rect(95, -50, 10, 300))[0];
        const hits = c.flatMap(s => L.flatMap(t => intersectSegs(s, t)));
        expect(hits.length).toBe(4);
    });
});

describe("exact boolean — results follow the input curves", () => {
    it("Unite two circles: a few smooth anchors on the original arcs, two corners", () => {
        const els = [ellipse(0, 0, 200, 200), ellipse(100, 0, 200, 200)];
        const stats = { edges: 0, exact: 0, fitted: 0 };
        const r = exact(els, 'union', stats);
        expect(r.length).toBe(1);
        const anchors = r[0][0].anchors;
        expect(anchors.length).toBeLessThanOrEqual(12);
        expect(anchors.filter(a => a.kind === 'corner').length).toBe(2);
        expect(worstDeviation(r, els)).toBeLessThan(1e-6);
        expect(stats.fitted).toBe(0);
    });

    it("Subtract a circle from a rectangle corner", () => {
        const els = [rect(0, 0, 200, 150), ellipse(150, 100, 100, 100)];
        const r = exact(els, 'subtract');
        expect(r.length).toBe(1);
        expect(r[0][0].anchors.length).toBeLessThanOrEqual(8);
        expect(worstDeviation(r, els)).toBeLessThan(1e-6);
    });

    it("Intersect and Exclude stay on the curves", () => {
        const els = [ellipse(0, 0, 200, 200), ellipse(100, 50, 200, 120)];
        for (const op of ['intersect', 'exclude'] as const) expect(worstDeviation(exact(els, op), els)).toBeLessThan(1e-6);
    });

    it("keeps holes: a circle subtracted from the middle of a rectangle", () => {
        const els = [rect(0, 0, 300, 300), ellipse(100, 100, 100, 100)];
        const r = exact(els, 'subtract');
        expect(r.length).toBe(1);
        expect(r[0].length).toBe(2);
        expect(r[0][1].anchors.length).toBe(4);    // the hole is the original four arcs
        expect(worstDeviation(r, els)).toBeLessThan(1e-6);
    });

    it("rounded rectangles and rotated shapes", () => {
        const els = [rect(0, 0, 200, 120, { roundness: { type: 3, value: 30 } } as any), ellipse(120, 40, 150, 150, { angle: 0.4 })];
        for (const op of ['union', 'subtract'] as const) expect(worstDeviation(exact(els, op), els)).toBeLessThan(1e-6);
    });

    it("identical circles unite to the circle", () => {
        const els = [ellipse(0, 0, 200, 200), ellipse(0, 0, 200, 200)];
        const r = exact(els, 'union');
        expect(r.length).toBe(1);
        expect(r[0][0].anchors.length).toBeLessThanOrEqual(5);
        expect(worstDeviation(r, els)).toBeLessThan(1e-6);
    });

    it("tangent circles", () => {
        const els = [ellipse(0, 0, 200, 200), ellipse(200, 0, 200, 200)];
        const r = exact(els, 'union');
        expect(worstDeviation(r, els)).toBeLessThan(1e-3);
    });

    it("area matches the polygon result over random shapes", () => {
        let seed = 7;
        const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        const ops: BooleanOp[] = ['union', 'subtract', 'intersect', 'exclude'];
        for (let k = 0; k < 40; k++) {
            const mk = () => rnd() < 0.5
                ? ellipse(rnd() * 200, rnd() * 200, 40 + rnd() * 200, 40 + rnd() * 200, { angle: rnd() * 3 })
                : rect(rnd() * 200, rnd() * 200, 40 + rnd() * 200, 40 + rnd() * 200, { angle: rnd() * 3 });
            const els = [mk(), mk(), ...(rnd() < 0.3 ? [mk()] : [])];
            const op = ops[k % 4];
            const { result } = clipMultiPolys(op, els.map(elementToMultiPolygon));
            const want = polyArea(result as any);
            if (want < 50) continue;
            const got = area(exact(els, op));
            expect(Math.abs(got - want) / want).toBeLessThan(0.01);
        }
    });
});

describe("transforms: shapes are traced as drawn", () => {
    const tri = (extra: Partial<DrawingElement>) => ({
        id: 't', type: 'path', x: 0, y: 0, width: 100, height: 100, pathClosed: true,
        pathAnchors: [{ x: 0, y: 0, kind: 'corner' }, { x: 100, y: 0, kind: 'corner' }, { x: 0, y: 100, kind: 'corner' }],
        ...extra,
    } as unknown as DrawingElement);

    for (const [name, extra] of [['flipped', { flipX: true }], ['slanted', { shearX: 0.5 }], ['flipped + rotated', { flipY: true, angle: 0.7 }]] as const) {
        it(`${name}: every ring vertex is where the renderer draws the corner`, () => {
            const el = tri(extra as any);
            const ring = elementToMultiPolygon(el)[0][0];
            const want = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 0, y: 100 }].map(p => toDrawn(el as any, p));
            for (const w of want) expect(ring.some(([x, y]) => Math.hypot(x - w.x, y - w.y) < 1e-9)).toBe(true);
        });
    }

    it("a traced operand reports pre-cut vertices on both shapes", () => {
        const t = traceOperands([elementContours(ellipse(0, 0, 200, 200)), elementContours(ellipse(100, 0, 200, 200))]);
        const crossings = t.multiPolys[0][0][0].filter(([x, y]) => t.multiPolys[1][0][0].some(([u, v]) => u === x && v === y));
        expect(crossings.length).toBe(2);
    });
});

describe("exact faces — Divide, Shape Builder, Live Paint", () => {
    const world = (r: NonNullable<ReturnType<typeof rebuildPoly>>) =>
        r.subpaths.map(sp => ({ ...sp, anchors: sp.anchors.map(a => ({ ...a, x: a.x + r.minX, y: a.y + r.minY })) }));

    it("three circles divide into seven faces, every one on the original arcs", () => {
        const els = [ellipse(0, 0, 200, 200), ellipse(120, 0, 200, 200), ellipse(60, 100, 200, 200)];
        const faces = computeShapeFaces(els);
        expect(faces.length).toBe(7);
        const stats = { edges: 0, exact: 0, fitted: 0 };
        const rebuilt = faces.flatMap(f => f.region.map(p => world(rebuildPoly(p, f.trace!, stats)!)));
        expect(worstDeviation(rebuilt, els)).toBeLessThan(1e-6);
        expect(stats.fitted).toBe(0);
        // The middle face (all three) is bounded by three arcs: three corners.
        const mid = faces.find(f => f.subset.length === 3)!;
        expect(rebuilt[faces.indexOf(mid)][0].anchors.filter(a => a.kind === 'corner').length).toBe(3);
    });

    it("a merged region (union of faces) is exact too", () => {
        const els = [ellipse(0, 0, 200, 200), rect(100, 50, 200, 100)];
        const faces = computeShapeFaces(els);
        const merged = unionFaces(faces.filter(f => f.subset.includes(1)));
        const r = merged.map(p => world(rebuildPoly(p, faces[0].trace!)!));
        expect(worstDeviation(r, els)).toBeLessThan(1e-6);
    });
});

describe("exact cuts — Knife and Eraser", () => {
    const world = (r: NonNullable<ReturnType<typeof rebuildPoly>>) =>
        r.subpaths.map(sp => ({ ...sp, anchors: sp.anchors.map(a => ({ ...a, x: a.x + r.minX, y: a.y + r.minY })) }));

    it("a straight cut through a circle: two halves, each two arcs and a straight edge", () => {
        const el = ellipse(0, 0, 200, 200);
        const { pos, neg, trace } = splitElementByLine(el, [100, -50], [100, 250]);
        expect(pos.length).toBe(1); expect(neg.length).toBe(1);
        for (const poly of [...pos, ...neg]) {
            const stats = { edges: 0, exact: 0, fitted: 0 };
            const r = world(rebuildPoly(poly, trace, stats)!);
            expect(stats.fitted).toBe(0);
            expect(r[0].anchors.length).toBe(3);
            expect(r[0].anchors.filter(a => a.kind === 'corner').length).toBe(2);
            // Every point is on the circle or on the cut line x = 100.
            const src = elementContours(el).flat();
            for (const q of cubicsOf(r[0])) for (let k = 0; k <= 8; k++) {
                const p = at(seg(q), k / 8);
                const onCircle = Math.min(...src.map(s => [0, 0.5, 1].map(t0 => { const c = at(s, nearestT(s, p, t0)); return Math.hypot(c.x - p.x, c.y - p.y); })).flat());
                expect(Math.min(onCircle, Math.abs(p.x - 100))).toBeLessThan(1e-6);
            }
        }
    });

    it("a freehand cut keeps the shape's curves exact", () => {
        const el = ellipse(0, 0, 200, 200);
        const stroke = [{ x: -20, y: 60 }, { x: 80, y: 120 }, { x: 220, y: 90 }];
        const { mp, result, trace } = subtractFromElement(el, polylineStrip(stroke, 0.01));
        expect(result.length).toBeGreaterThan(mp.length);
        const stats = { edges: 0, exact: 0, fitted: 0 };
        for (const poly of result) rebuildPoly(poly, trace, stats);
        expect(stats.fitted).toBe(0);
    });

    it("the Eraser fits its swath edge, and keeps the rest exact", () => {
        const el = rect(0, 0, 200, 200);
        const swath = unionPolys([[diskRing(200, 100, 40, 14)], [diskRing(180, 100, 40, 14)]]);
        const { result, trace } = subtractFromElement(el, swath, true);
        expect(result.length).toBe(1);
        const stats = { edges: 0, exact: 0, fitted: 0 };
        const r = world(rebuildPoly(result[0], trace, stats)!);
        expect(stats.fitted).toBeGreaterThan(0);
        // The rectangle's own sides are still exact straight edges with no handles.
        const straight = r[0].anchors.filter(a => a.outX === undefined && a.y === 0 || a.x === 0);
        expect(straight.length).toBeGreaterThanOrEqual(2);
        expect(r[0].anchors.length).toBeLessThan(14);   // fitted, not the disk polygon's facets
    });
});
