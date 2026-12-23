import { describe, test, expect } from "bun:test";
import { apply, scaleDrag, rotateDrag, flipFrame, frameOf, transformAnchor, handlePoint, type Frame } from "./node-transform";

const f: Frame = { x0: 100, y0: 100, x1: 300, y1: 200 };   // 200 × 100, middle (200, 150)
const r = (p: { x: number; y: number }) => ({ x: Math.round(p.x * 1000) / 1000, y: Math.round(p.y * 1000) / 1000 });

describe('node transform frame', () => {
    test('frameOf and the handle points', () => {
        expect(frameOf([{ x: 300, y: 100 }, { x: 100, y: 200 }, { x: 150, y: 150 }])).toEqual(f);
        expect(frameOf([])).toBeNull();
        expect(handlePoint(f, 'ne')).toEqual({ x: 300, y: 100 });
        expect(handlePoint(f, 's')).toEqual({ x: 200, y: 200 });
        expect(handlePoint(f, 'w')).toEqual({ x: 100, y: 150 });
    });

    test('a corner scales in proportion about the opposite corner; free scales each axis', () => {
        // Drag the se corner (300,200) to (500,300): along the diagonal → ×2 about (100,100).
        const m = scaleDrag(f, 'se', { x: 300, y: 200 }, { x: 500, y: 300 });
        expect(r(apply(m, 300, 200))).toEqual({ x: 500, y: 300 });
        expect(r(apply(m, 100, 100))).toEqual({ x: 100, y: 100 });
        // Off the diagonal: still in proportion (projected), so the frame keeps its shape.
        const p = scaleDrag(f, 'se', { x: 300, y: 200 }, { x: 500, y: 200 });
        const q = apply(p, 300, 200);
        expect(Math.round(((q.x - 100) / (q.y - 100)) * 1000) / 1000).toBe(2);
        const free = scaleDrag(f, 'se', { x: 300, y: 200 }, { x: 500, y: 200 }, { free: true });
        expect(r(apply(free, 300, 200))).toEqual({ x: 500, y: 200 });
    });

    test('a side stretches one axis; fromCentre works about the middle', () => {
        const m = scaleDrag(f, 'e', { x: 300, y: 150 }, { x: 400, y: 170 });   // the y travel is ignored
        expect(r(apply(m, 300, 100))).toEqual({ x: 400, y: 100 });
        expect(r(apply(m, 100, 200))).toEqual({ x: 100, y: 200 });
        const c = scaleDrag(f, 'e', { x: 300, y: 150 }, { x: 400, y: 150 }, { fromCentre: true });
        expect(r(apply(c, 300, 150))).toEqual({ x: 400, y: 150 });
        expect(r(apply(c, 100, 150))).toEqual({ x: 0, y: 150 });
    });

    test('a flat frame does not scale across (no divide by zero)', () => {
        const flat: Frame = { x0: 100, y0: 100, x1: 300, y1: 100 };
        const m = scaleDrag(flat, 'se', { x: 300, y: 100 }, { x: 500, y: 180 });
        const p = apply(m, 300, 100);
        expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
        expect(r(p)).toEqual({ x: 500, y: 100 });
    });

    test('a corner in rotate mode turns about the middle; snap to 15°', () => {
        // From straight right of the middle to straight below it: +90° (clockwise on screen).
        const m = rotateDrag(f, 'ne', { x: 300, y: 150 }, { x: 200, y: 250 });
        expect(r(apply(m, 300, 150))).toEqual({ x: 200, y: 250 });
        expect(r(apply(m, 200, 150))).toEqual({ x: 200, y: 150 });
        const s = rotateDrag(f, 'ne', { x: 300, y: 150 }, { x: 300, y: 160 }, { snapDeg: 15 });   // ~5.7° → 0
        expect(r(apply(s, 300, 150))).toEqual({ x: 300, y: 150 });
    });

    test('a side in rotate mode skews along itself', () => {
        // Drag the top side 50 right: the top edge moves 50 right, the bottom 50 left, the middle stays.
        const m = rotateDrag(f, 'n', { x: 200, y: 100 }, { x: 250, y: 100 });
        expect(r(apply(m, 100, 100))).toEqual({ x: 150, y: 100 });
        expect(r(apply(m, 100, 200))).toEqual({ x: 50, y: 200 });
        expect(r(apply(m, 200, 150))).toEqual({ x: 200, y: 150 });
        const e = rotateDrag(f, 'e', { x: 300, y: 150 }, { x: 300, y: 170 });
        expect(r(apply(e, 300, 150))).toEqual({ x: 300, y: 170 });
        expect(r(apply(e, 100, 150))).toEqual({ x: 100, y: 130 });
    });

    test('flip mirrors about the middle; handles take only the linear part', () => {
        const a = { x: 50, y: 0, outX: 20, outY: 10 };    // origin (100,100): world (150,100)
        transformAnchor(a, 100, 100, flipFrame(f, 'h'));
        expect(a).toEqual({ x: 150, y: 0, outX: -20, outY: 10 });   // world (250,100)
        const b = { x: 0, y: 0, inX: 5, inY: 5 };
        transformAnchor(b, 100, 100, flipFrame(f, 'v'));
        expect(b).toEqual({ x: 0, y: 100, inX: 5, inY: -5 });
        const c = { x: 1, y: 2 };
        transformAnchor(c, 0, 0, flipFrame(f, 'h'));
        expect(c).toEqual({ x: 399, y: 2 });                      // no handles added
    });
});
