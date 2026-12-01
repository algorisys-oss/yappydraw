/**
 * Transform Each — every object about its own reference point. The strongest check is the last
 * one: for a sheared, turned, flipped object, a corner of its frame must land exactly where the
 * combined map sends it, which pins the angle/flip bookkeeping for reflections.
 */
import { describe, it, expect } from "bun:test";
import { transformEachPatches, elementMatrix, elementBox, type EachSpec } from "./selection-math";

const NONE: EachSpec = { scaleX: 100, scaleY: 100, moveX: 0, moveY: 0, angle: 0, reflectX: false, reflectY: false };
const sq = (id: string, x: number, y: number, extra: any = {}) => ({ id, type: "rectangle", x, y, width: 40, height: 20, angle: 0, ...extra });
const applied = (el: any, p: any) => ({ ...el, ...p.patch, ...(p.flipX !== undefined ? { flipX: p.flipX } : {}), ...(p.flipY !== undefined ? { flipY: p.flipY } : {}) });

describe("Transform Each", () => {
    it("scales each object about its own centre, not the selection's", () => {
        const els = [sq("a", 0, 0), sq("b", 200, 100)];
        const ps = transformEachPatches(els, { ...NONE, scaleX: 50, scaleY: 50 });
        const a = applied(els[0], ps[0]), b = applied(els[1], ps[1]);
        expect([a.x, a.y, a.width, a.height]).toEqual([10, 5, 20, 10]);
        expect([b.x, b.y, b.width, b.height]).toEqual([210, 105, 20, 10]);
    });

    it("scales along a turned object's own sides, and about its own top-left", () => {
        const t = sq("t", 0, 0, { angle: Math.PI / 6 });
        const [p] = transformEachPatches([t], { ...NONE, scaleX: 200 });
        const n = applied(t, p);
        expect(n.width).toBeCloseTo(80, 9);
        expect(n.height).toBeCloseTo(20, 9);
        expect(n.angle).toBeCloseTo(Math.PI / 6, 12);
        expect(n.x + n.width / 2).toBeCloseTo(20, 9); // centre kept
        const u = sq("u", 10, 10);
        const [q] = transformEachPatches([u], { ...NONE, scaleX: 200, scaleY: 300 }, { fx: 0, fy: 0 });
        expect([q.patch.x, q.patch.y, q.patch.width, q.patch.height]).toEqual([10, 10, 80, 60]);
    });

    it("turns each object about its centre (counter-clockwise degrees)", () => {
        const [p] = transformEachPatches([sq("a", 0, 0)], { ...NONE, angle: 90 });
        expect(p.patch.angle).toBeCloseTo(3 * Math.PI / 2, 12);
        expect(p.patch.x).toBeCloseTo(0, 9);
        expect(p.patch.y).toBeCloseTo(0, 9);
    });

    it("reflects: a flip, and a turned object's angle mirrors", () => {
        const [p] = transformEachPatches([sq("a", 0, 0)], { ...NONE, reflectX: true });
        expect(p.flipX).toBe(true);
        expect(p.patch.angle).toBe(0);
        const t = sq("t", 0, 0, { angle: Math.PI / 6 });
        const [q] = transformEachPatches([t], { ...NONE, reflectX: true });
        expect(q.patch.angle).toBeCloseTo(2 * Math.PI - Math.PI / 6, 12);
        const before = elementBox(t), after = elementBox(applied(t, q));
        expect(after.width).toBeCloseTo(before.width, 9); // a mirror image boxes the same size
        expect(after.x).toBeCloseTo(before.x, 9);
    });

    it("moves each object", () => {
        const [p] = transformEachPatches([sq("a", 0, 0)], { ...NONE, moveX: 15, moveY: -5 });
        expect([p.patch.x, p.patch.y]).toEqual([15, -5]);
    });

    it("Random goes from no change (0) to the full value (1)", () => {
        const spec = { ...NONE, scaleX: 200, moveX: 30, angle: 90 };
        const [z] = transformEachPatches([sq("a", 0, 0)], spec, undefined, { rand: () => 0 });
        expect([z.patch.x, z.patch.width]).toEqual([0, 40]);
        expect(z.patch.angle).toBeCloseTo(0, 12);
        const [h] = transformEachPatches([sq("a", 0, 0)], spec, undefined, { rand: () => 0.5 });
        expect(h.patch.width).toBeCloseTo(60, 9);   // 150%
        expect(h.patch.angle).toBeCloseTo(2 * Math.PI - Math.PI / 4, 12); // 45°
    });

    it("refuses a non-positive scale", () => {
        expect(transformEachPatches([sq("a", 0, 0)], { ...NONE, scaleX: 0 })).toEqual([]);
    });

    it("sends every frame point where the combined map says, even sheared, turned and flipped", () => {
        const el: any = sq("s", 30, 40, { angle: 0.7, shearX: 0.3, flipY: true });
        const spec: EachSpec = { scaleX: 150, scaleY: 80, moveX: 7, moveY: -3, angle: 25, reflectX: false, reflectY: true };
        const ref = { fx: 1 as const, fy: 0 as const };
        const [p] = transformEachPatches([el], spec, ref);
        const next = applied(el, p);

        const M = elementMatrix(el), M2 = elementMatrix(next);
        const C = { x: el.x + el.width / 2, y: el.y + el.height / 2 };
        const C2 = { x: next.x + next.width / 2, y: next.y + next.height / 2 };
        const box = elementBox(el), P = { x: box.x + box.width, y: box.y };
        const d = -25 * Math.PI / 180, cos = Math.cos(d), sin = Math.sin(d);
        for (const [lx, ly] of [[-20, -10], [20, -10], [20, 10], [-20, 10], [5, 3]]) {
            const W = { x: C.x + M.a * lx + M.c * ly, y: C.y + M.b * lx + M.d * ly };
            // The same material point in the new frame (local coords scale with the frame).
            const sx = lx * 1.5, sy = ly * 0.8;
            const W2 = { x: C2.x + M2.a * sx + M2.c * sy, y: C2.y + M2.b * sx + M2.d * sy };
            // Expected: scale along own axes, reflect top↔bottom, turn, about P; then move.
            const Minv = (() => { const det = M.a * M.d - M.b * M.c; return { a: M.d / det, b: -M.b / det, c: -M.c / det, d: M.a / det }; })();
            const rel = { x: W.x - P.x, y: W.y - P.y };
            const loc = { x: Minv.a * rel.x + Minv.c * rel.y, y: Minv.b * rel.x + Minv.d * rel.y };
            const sc = { x: M.a * loc.x * 1.5 + M.c * loc.y * 0.8, y: M.b * loc.x * 1.5 + M.d * loc.y * 0.8 };
            const rf = { x: sc.x, y: -sc.y };
            const rt = { x: cos * rf.x - sin * rf.y, y: sin * rf.x + cos * rf.y };
            expect(W2.x).toBeCloseTo(P.x + rt.x + 7, 6);
            expect(W2.y).toBeCloseTo(P.y + rt.y - 3, 6);
        }
    });
});
