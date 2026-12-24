import { describe, test, expect } from "bun:test";
import { crossingsOf, stretches, stretchAt, removeStretches, flatten, polylineTouchesRect, locate } from "./segment-delete";
import type { CutSubpath } from "./path-cut";

const line = (x0: number, y0: number, x1: number, y1: number): CutSubpath =>
    ({ closed: false, anchors: [{ x: x0, y: y0, kind: 'corner' }, { x: x1, y: y1, kind: 'corner' }] });
const square = (x: number, y: number, s: number): CutSubpath => ({ closed: true, anchors: [
    { x, y, kind: 'corner' }, { x: x + s, y, kind: 'corner' }, { x: x + s, y: y + s, kind: 'corner' }, { x, y: y + s, kind: 'corner' }] });
const pts = (sp: CutSubpath) => sp.anchors.map(a => [Math.round(a.x * 100) / 100, Math.round(a.y * 100) / 100]);

describe('segment delete', () => {
    test('a line crossed twice has three stretches; removing the middle leaves two pieces', () => {
        const sp = line(0, 0, 100, 0);
        const cutters = [[{ x: 30, y: -10 }, { x: 30, y: 10 }], [{ x: 70, y: -10 }, { x: 70, y: 10 }]];
        const c = crossingsOf([sp], 0, cutters);
        expect(c.map(v => Math.round(v * 1000) / 1000)).toEqual([0.3, 0.7]);
        expect(stretches(sp, c).length).toBe(3);
        expect(stretchAt(sp, c, 0.5)).toBe(1);
        const left = removeStretches(sp, c, new Set([1]));
        expect(left.map(pts)).toEqual([[[0, 0], [30, 0]], [[70, 0], [100, 0]]]);
        // The end stretch: the line is cut back to the crossing.
        expect(removeStretches(sp, c, new Set([0])).map(pts)).toEqual([[[30, 0], [70, 0], [100, 0]]]);
        // Everything: nothing left.
        expect(removeStretches(sp, c, new Set([0, 1, 2]))).toEqual([]);
    });

    test('a closed square crossed by a line loses one side between the crossings and opens', () => {
        const sp = square(0, 0, 100);
        const c = crossingsOf([sp], 0, [[{ x: 50, y: -20 }, { x: 50, y: 120 }]]);
        expect(c.length).toBe(2);
        const st = stretches(sp, c);
        expect(st.length).toBe(2);
        // The left half (through (0,50)) goes: the right half stays as one open piece.
        const i = stretchAt(sp, c, locate([sp], { x: 0, y: 50 })!.s);
        const [kept, ...rest] = removeStretches(sp, c, new Set([i]));
        expect(rest).toEqual([]);
        expect(kept.closed).toBe(false);
        expect(pts(kept)).toEqual([[50, 0], [100, 0], [100, 100], [50, 100]]);
    });

    test('a closed ring nothing crosses goes whole; one that is crossed keeps the rest', () => {
        const sp = square(0, 0, 10);
        expect(crossingsOf([sp], 0, [])).toEqual([]);
        expect(removeStretches(sp, [], new Set([0]))).toEqual([]);
        expect(removeStretches(sp, [], new Set())).toEqual([sp]);
    });

    test('a line crossing itself loses only the stretch clicked', () => {
        // A figure-eight-ish open polyline: (0,0)→(100,100)→(100,0)→(0,100) crosses itself at (50,50)... and the
        // first and last chords cross at (50,50).
        const sp: CutSubpath = { closed: false, anchors: [
            { x: 0, y: 0, kind: 'corner' }, { x: 100, y: 100, kind: 'corner' }, { x: 100, y: 0, kind: 'corner' }, { x: 0, y: 100, kind: 'corner' }] };
        const c = crossingsOf([sp], 0, []);
        expect(c.map(v => Math.round(v * 1000) / 1000)).toEqual([0.5, 2.5]);
        // Remove the loop in the middle (from the crossing, round through (100,100) and (100,0), back).
        const loop = stretchAt(sp, c, 1.5);
        expect(loop).toBe(1);
        expect(removeStretches(sp, c, new Set([loop])).map(pts)).toEqual([[[0, 0], [50, 50]], [[50, 50], [0, 100]]]);
    });

    test('curves: the cut lands on the curve and the halves keep their shape', () => {
        // A quarter-circle-like cubic from (0,0) to (100,100), crossed by the line x = 50.
        const sp: CutSubpath = { closed: false, anchors: [
            { x: 0, y: 0, outX: 55, outY: 0, kind: 'smooth' }, { x: 100, y: 100, inX: 0, inY: -55, kind: 'smooth' }] };
        const c = crossingsOf([sp], 0, [[{ x: 50, y: -50 }, { x: 50, y: 150 }]]);
        expect(c.length).toBe(1);
        const [left] = removeStretches(sp, c, new Set([1]));
        const end = left.anchors[left.anchors.length - 1];
        expect(end.x).toBeCloseTo(50, 1);
        expect(end.outX).toBeUndefined();               // the cut end loses its handle on the removed side
        // The remaining curve follows the original: its midpoint flattens onto the original curve.
        const f = flatten(left);
        const orig = flatten(sp, 400);                  // dense, so the distance measures the curve, not the sampling
        const near = f.every(p => orig.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 0.5));
        expect(near).toBe(true);
    });

    test('another subpath of the same object cuts too; a box touches a stretch', () => {
        const a = line(0, 50, 100, 50), b = line(50, 0, 50, 100);
        expect(crossingsOf([a, b], 0, []).length).toBe(1);
        expect(polylineTouchesRect([{ x: 0, y: 0 }, { x: 100, y: 0 }], { x0: 40, y0: -5, x1: 60, y1: 5 })).toBe(true);
        expect(polylineTouchesRect([{ x: 0, y: 0 }, { x: 100, y: 0 }], { x0: 40, y0: 5, x1: 60, y1: 15 })).toBe(false);
        expect(polylineTouchesRect([{ x: 0, y: 0 }, { x: 100, y: 0 }], { x0: 50, y0: -5, x1: 50, y1: 5 })).toBe(true);   // a flat box
    });
});
