import { describe, test, expect } from "bun:test";
import { threePointRect, threePointEllipse, circleAround, constrainBase, boxCorners } from "./three-point";

const near = (a: { x: number; y: number }, b: { x: number; y: number }) => { expect(a.x).toBeCloseTo(b.x, 6); expect(a.y).toBeCloseTo(b.y, 6); };
const hasCorner = (cs: { x: number; y: number }[], p: { x: number; y: number }) =>
    expect(cs.some(c => Math.abs(c.x - p.x) < 1e-6 && Math.abs(c.y - p.y) < 1e-6)).toBe(true);

describe('3-point shapes', () => {
    test('rectangle: the base is a side, the third point sets the height on either side', () => {
        const r = threePointRect({ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 30, y: 40 });
        expect(r).toEqual({ x: 0, y: 0, width: 100, height: 40, angle: 0 });
        const up = threePointRect({ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 30, y: -40 });
        expect(up).toEqual({ x: 0, y: -40, width: 100, height: 40, angle: 0 });
        // A tilted base: the corners are the base ends and the base shifted by the height.
        const a = { x: 10, y: 10 }, b = { x: 70, y: 90 };          // length 100
        const t = threePointRect(a, b, { x: -70, y: 70 });         // 100 off the base, on its left
        expect(t.width).toBeCloseTo(100); expect(t.height).toBeCloseTo(100);
        const cs = boxCorners(t);
        hasCorner(cs, a); hasCorner(cs, b);
        hasCorner(cs, { x: -70, y: 70 }); hasCorner(cs, { x: -10, y: 150 });
    });

    test('ellipse: the base is an axis through the centre; the third point sets half the other', () => {
        const e = threePointEllipse({ x: 0, y: 0 }, { x: 200, y: 0 }, { x: 50, y: 30 });
        expect(e).toEqual({ x: 0, y: -30, width: 200, height: 60, angle: 0 });
        const v = threePointEllipse({ x: 0, y: 0 }, { x: 0, y: 100 }, { x: 20, y: 10 });
        expect(v.width).toBeCloseTo(100); expect(v.height).toBeCloseTo(40);
        expect(v.angle).toBeCloseTo(Math.PI / 2);
        near({ x: v.x + v.width / 2, y: v.y + v.height / 2 }, { x: 0, y: 50 });
    });

    test('Ctrl: the base in 15° steps; a circle round the press point', () => {
        near(constrainBase({ x: 0, y: 0 }, { x: 100, y: 7 }), { x: Math.hypot(100, 7), y: 0 });
        const p = constrainBase({ x: 0, y: 0 }, { x: 50, y: 52 });
        expect(Math.atan2(p.y, p.x) * 180 / Math.PI).toBeCloseTo(45);
        const c = circleAround({ x: 10, y: 10 }, { x: 40, y: 50 });
        expect(c.width).toBeCloseTo(100); expect(c.height).toBeCloseTo(100);
        near({ x: c.x + 50, y: c.y + 50 }, { x: 10, y: 10 });
    });

    test('a zero-length base still gives a finite box', () => {
        const r = threePointRect({ x: 5, y: 5 }, { x: 5, y: 5 }, { x: 5, y: 20 });
        expect(Number.isFinite(r.x) && Number.isFinite(r.angle)).toBe(true);
    });
});
