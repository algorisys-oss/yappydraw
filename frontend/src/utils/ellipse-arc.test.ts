import { describe, test, expect } from "bun:test";
import { arcParams, ellipseArcPath, sweepOf, hitEllipseArc, angleOfPoint, inSweep, pointAt } from "./ellipse-arc";

const P = (kind: any, start = 0, end = 270, inner = 50) => ({ kind, start, end, inner });

describe('ellipse arc', () => {
    test('params: defaults, unknown kinds, clamped ring', () => {
        expect(arcParams({})).toEqual({ kind: 'ellipse', start: 0, end: 270, inner: 50 });
        expect(arcParams({ ellipseKind: 'bogus' as any }).kind).toBe('ellipse');
        expect(arcParams({ ellipseKind: 'ring', ringInner: 200 }).inner).toBe(95);
        expect(arcParams({ ellipseKind: 'pie', arcStart: NaN }).start).toBe(0);
    });

    test('sweep goes counter-clockwise; equal angles are a whole turn', () => {
        expect(sweepOf(0, 270)).toBe(270);
        expect(sweepOf(270, 0)).toBe(90);
        expect(sweepOf(-30, 30)).toBe(60);
        expect(sweepOf(90, 90)).toBe(360);
        expect(sweepOf(0, 720)).toBe(360);
    });

    test('points: 90° is the top (y down on screen)', () => {
        const p = pointAt(10, 5, 90);
        expect(p.x).toBeCloseTo(0); expect(p.y).toBeCloseTo(-5);
        expect(angleOfPoint(10, 5, 0, -5)).toBeCloseTo(90);
        expect(angleOfPoint(10, 5, 0, 5)).toBeCloseTo(270);
    });

    test('paths: pie closes through the centre, arc stays open, ring has two arcs', () => {
        const pie = ellipseArcPath(10, 10, P('pie'));
        expect(pie.d).toBe('M 0 0 L 10 0 A 10 10 0 1 0 0 10 Z');
        expect(pie.closed).toBe(true);
        const arc = ellipseArcPath(10, 10, P('arc', 0, 90), 100, 50);
        expect(arc.d).toBe('M 110 50 A 10 10 0 0 0 100 40');
        expect(arc.closed).toBe(false);
        const ring = ellipseArcPath(10, 10, P('ring', 0, 90));
        expect(ring.d).toBe('M 10 0 A 10 10 0 0 0 0 -10 L 0 -5 A 5 5 0 0 1 5 0 Z');
        // Whole turns: a pie is the ellipse; a ring is two ellipses cut even-odd.
        expect(ellipseArcPath(10, 10, P('pie', 30, 30)).d).toBe(ellipseArcPath(10, 10, P('ellipse')).d);
        const full = ellipseArcPath(10, 10, P('ring', 0, 360));
        expect(full.evenOdd).toBe(true);
        expect((full.d.match(/M /g) || []).length).toBe(2);
    });

    test('hits: the pie wedge, the line of an arc, the band of a ring', () => {
        const pie = P('pie');                         // 0..270: the missing quarter is bottom-right
        expect(hitEllipseArc(10, 10, pie, -5, 0, 0)).toBe(true);
        expect(hitEllipseArc(10, 10, pie, 5, 5, 0)).toBe(false);     // in the gap
        expect(hitEllipseArc(10, 10, pie, 0, 0, 0)).toBe(true);      // apex
        expect(hitEllipseArc(10, 10, pie, 11, 0, 2)).toBe(true);     // just outside the edge
        const arc = P('arc');
        expect(hitEllipseArc(10, 10, arc, -10, 0, 1)).toBe(true);
        expect(hitEllipseArc(10, 10, arc, -5, 0, 1)).toBe(false);    // inside: an arc has no area
        expect(hitEllipseArc(10, 10, arc, 7, 7, 1)).toBe(false);     // on the circle, in the gap
        const ring = P('ring', 0, 360, 50);
        expect(hitEllipseArc(10, 10, ring, 7, 0, 0)).toBe(true);
        expect(hitEllipseArc(10, 10, ring, 2, 0, 0)).toBe(false);    // the hole
        expect(inSweep(350, 300, 30)).toBe(true);
        expect(inSweep(100, 300, 30)).toBe(false);
    });
});
