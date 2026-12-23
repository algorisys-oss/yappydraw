import { describe, test, expect } from "bun:test";
import { selectedSegments, segmentsToLine, segmentsToCurve, addNodesToSegments, deleteSegments, type Sub } from "./segment-ops";
import type { PathAnchor } from "../types";

const A = (x: number, y: number, extra: Partial<PathAnchor> = {}): PathAnchor => ({ x, y, kind: 'corner', ...extra });
const square = (): Sub => ({ closed: true, anchors: [A(0, 0), A(100, 0), A(100, 100), A(0, 100)] });
const xy = (sp: Sub) => sp.anchors.map(a => [a.x, a.y]);

describe('segment operations', () => {
    test('a segment is selected when both its ends are; the closing segment counts on a closed path', () => {
        expect(selectedSegments(square(), new Set([0, 1]))).toEqual([0]);
        expect(selectedSegments(square(), new Set([3, 0]))).toEqual([3]);
        expect(selectedSegments(square(), new Set([0, 2]))).toEqual([]);
        expect(selectedSegments({ ...square(), closed: false }, new Set([3, 0]))).toEqual([]);
        expect(selectedSegments(square(), new Set([0, 1, 2, 3]))).toEqual([0, 1, 2, 3]);
    });

    test('to curve puts handles at thirds (same look); to line removes them and makes corners', () => {
        const sp = square();
        expect(segmentsToCurve(sp, [0])).toBe(true);
        expect(sp.anchors[0]).toMatchObject({ outX: 100 / 3, outY: 0 });
        expect(sp.anchors[1]).toMatchObject({ inX: -100 / 3, inY: -0 });
        expect(segmentsToCurve(sp, [0])).toBe(false);              // already a curve
        sp.anchors[0].kind = 'smooth'; sp.anchors[0].inX = -10; sp.anchors[0].inY = 0;
        expect(segmentsToLine(sp, [0])).toBe(true);
        expect(sp.anchors[0].outX).toBeUndefined();
        expect(sp.anchors[1].inX).toBeUndefined();
        expect(sp.anchors[0].inX).toBe(-10);                        // the other segment keeps its handle
        expect(sp.anchors[0].kind).toBe('corner');
        expect(segmentsToLine(sp, [0])).toBe(false);
    });

    test('add nodes: a midpoint per segment, the new nodes selected too; again halves again', () => {
        const r = addNodesToSegments(square(), [0, 3], new Set([3, 0, 1]));
        expect(r.anchors.map(a => [a.x, a.y])).toEqual([[0, 0], [50, 0], [100, 0], [100, 100], [0, 100], [0, 50]]);
        expect(r.selected).toEqual([0, 1, 2, 4, 5]);
        // A curve is split exactly: the halves' handles are half as long.
        const c: Sub = { closed: false, anchors: [A(0, 0, { outX: 0, outY: -60 }), A(100, 0, { inX: 0, inY: -60 })] };
        const r2 = addNodesToSegments(c, [0], new Set([0, 1]));
        expect(r2.anchors[1]).toMatchObject({ x: 50, y: -45, kind: 'smooth' });
        expect(r2.anchors[0].outY).toBe(-30);
        expect(c.anchors[0].outY).toBe(-60);                          // input untouched
    });

    test('delete a segment: a closed path opens there, an open one splits; lone nodes drop', () => {
        // Square without its top edge (0→1): an open path 1,2,3,0.
        expect(deleteSegments(square(), [0]).map(xy)).toEqual([[[100, 0], [100, 100], [0, 100], [0, 0]]]);
        const open: Sub = { closed: false, anchors: [A(0, 0), A(1, 0), A(2, 0), A(3, 0)] };
        expect(deleteSegments(open, [1]).map(xy)).toEqual([[[0, 0], [1, 0]], [[2, 0], [3, 0]]]);
        // The first segment of an open path: its first node is left alone and dropped.
        expect(deleteSegments(open, [0]).map(xy)).toEqual([[[1, 0], [2, 0], [3, 0]]]);
        expect(deleteSegments(square(), [0, 2]).map(xy)).toEqual([[[100, 0], [100, 100]], [[0, 100], [0, 0]]]);
        expect(deleteSegments(square(), [0, 1, 2, 3])).toEqual([]);
        expect(deleteSegments(square(), [0])[0].closed).toBe(false);
    });

    test('delete strips the handles that pointed into the deleted segment', () => {
        const sp: Sub = { closed: false, anchors: [A(0, 0, { outX: 5, outY: 5 }), A(10, 0, { inX: -5, inY: 5, outX: 5, outY: 0 }), A(20, 0, { inX: -5, inY: 0 })] };
        const [a, b] = deleteSegments(sp, [1]);
        expect(a.anchors[1].outX).toBeUndefined();
        expect(a.anchors[1].inX).toBe(-5);
        expect(b).toBeUndefined();                                    // [20,0] alone: dropped
    });
});
