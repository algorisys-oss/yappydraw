/** Units, drawing scale, dimension ends, real outlines and quick commands. */
import { describe, expect, it } from 'bun:test';
import {
    formatArea, formatFeetInches, formatLength, formatScale, normalizeDrawingScale, parseScale, pxToUnit, unitToPx, MEASUREMENT_UNITS,
} from './units';
import { evaluateNumericExpression } from './eval-expr';
import { attachEnd, dimensionPlace, dimensionScale, dimensionsBounds, endPoint, resolveDimension, withoutShapes } from './dimension-ends';
import { autoDirection, dimensionLabel, offsetThrough, pointsGeometry } from './dimension-geometry';
import { measureElement, outlineMetrics } from './outline-metrics';
import { parseQuickCommand, quickColor } from './quick-command';

const shape = (o: any) => ({ id: 'r', type: 'rectangle', x: 100, y: 100, width: 200, height: 100, angle: 0, layerId: 'l', strokeWidth: 2, ...o }) as any;
const near = (a: { x: number; y: number }, x: number, y: number) => { expect(a.x).toBeCloseTo(x, 4); expect(a.y).toBeCloseTo(y, 4); };

describe('units and scale', () => {
    it('converts there and back in every unit and scale', () => {
        for (const u of MEASUREMENT_UNITS) for (const s of [0.5, 1, 48, 50]) expect(unitToPx(pxToUnit(123, u, s), u, s)).toBeCloseTo(123, 8);
    });
    it('multiplies lengths by the scale, and areas by its square', () => {
        expect(formatLength(96, 'cm', 50)).toBe('127.00 cm');
        expect(formatLength(96, 'mm', 50)).toBe('1270 mm');
        expect(formatLength(96, 'mm')).toBe('25.4 mm');
        expect(formatArea(96 * 96, 'in', 12)).toBe('144.00 in²');
    });
    it('ignores a scale in pixels', () => { expect(formatLength(120, 'px', 50)).toBe('120 px'); });
    it('writes feet and inches, and carries a rounded 12 inches', () => {
        expect(formatFeetInches(12.5)).toBe('12′ 6″');
        expect(formatFeetInches(3 + 0.5 / 12)).toBe('3′ 0 1/2″');
        expect(formatFeetInches(5.9999)).toBe('6′ 0″');
        expect(formatFeetInches(-0.0001)).toBe('0′ 0″');
    });
    it('reads and writes scales', () => {
        expect(parseScale('1:50')).toBe(50);
        expect(parseScale('2:1')).toBe(0.5);
        expect(parseScale('75')).toBe(75);
        for (const bad of ['', '1:', '0:5', '1:0', 'abc', '1:9999999']) expect(parseScale(bad)).toBeNull();
        expect(formatScale(0.5)).toBe('2:1');
        expect(formatScale(50)).toBe('1:50');
        for (const bad of [undefined, null, 0, -5, NaN, Infinity, '50']) expect(normalizeDrawingScale(bad)).toBe(1);
    });
    it('takes feet, inches and metres in number fields', () => {
        expect(evaluateNumericExpression(`12'6"`, 0, { unit: 'ft' })).toBeCloseTo(12.5, 8);
        expect(evaluateNumericExpression('12′ 6″', 0, { unit: 'ft' })).toBeCloseTo(12.5, 8);
        expect(evaluateNumericExpression('1.5m', 0, { unit: 'mm' })).toBeCloseTo(1500, 6);
        expect(evaluateNumericExpression('1ft + 1in', 0, { unit: 'in' })).toBeCloseTo(13, 8);
    });
});

describe('ends that stay on a shape', () => {
    it('attaches on a corner, edge or centre, and is free elsewhere', () => {
        const r = shape({});
        expect(attachEnd({ x: 300, y: 200 }, [r])).toMatchObject({ el: 'r', u: 0.5, v: 0.5 });
        expect(attachEnd({ x: 150, y: 100 }, [r]).el).toBe('r');
        expect(attachEnd({ x: 200, y: 150 }, [r]).el).toBe('r');
        expect(attachEnd({ x: 120, y: 130 }, [r]).el).toBeUndefined();
        expect(attachEnd({ x: 300, y: 200 }, [r, shape({ id: 'top' })]).el).toBe('top');
        expect(attachEnd({ x: 300, y: 200 }, [shape({ visible: false })]).el).toBeUndefined();
    });
    it('follows a move, a resize, a turn and a flip', () => {
        const e = attachEnd({ x: 300, y: 200 }, [shape({})]);
        near(endPoint(e, shape({ x: 0, y: 0 })), 200, 100);
        near(endPoint(e, shape({ width: 400 })), 500, 200);
        near(endPoint(e, shape({ angle: Math.PI / 2 })), 150, 250);
        near(endPoint(e, shape({ flipX: true })), 100, 200);
    });
    it('attaches to a shape that is already turned', () => {
        const turned = shape({ angle: Math.PI / 2 });
        const e = attachEnd({ x: 150, y: 250 }, [turned]);
        expect(e.el).toBe('r');
        near(endPoint(e, shape({})), 300, 200);
    });
    it('frees an end when its shape goes, and removes the dimension with both', () => {
        const a = attachEnd({ x: 100, y: 100 }, [shape({})]), b = { x: 0, y: 0 };
        const d = { id: 'd', targetId: '', measure: 'points' as const, offset: 24, a, b };
        const moved = shape({ x: 500 });
        const left = withoutShapes([d], new Set(['r']), () => moved);
        expect(left).toHaveLength(1);
        expect(left[0].a).toEqual({ x: 500, y: 100 });
        expect(withoutShapes([{ ...d, b: { ...a, u: 0.5 } }], new Set(['r']), () => moved)).toHaveLength(0);
        expect(withoutShapes([{ id: 'w', targetId: 'r', measure: 'width', offset: 24 }], new Set(['r']), () => moved)).toHaveLength(0);
        expect(d.a.el).toBe('r'); // the original is not edited: undo needs it
    });
    it('is not drawn when a shape it needs is not there', () => {
        const d = { id: 'd', targetId: '', measure: 'points' as const, offset: 24, a: attachEnd({ x: 100, y: 100 }, [shape({})]), b: { x: 0, y: 0 } };
        expect(resolveDimension(d, () => undefined)).toBeNull();
        expect(dimensionsBounds([d], [], 'px', 1)).toBeNull();
    });
});

describe('two-point dimensions', () => {
    const a = { x: 0, y: 0 }, b = { x: 300, y: 400 };
    it('measures straight, across or down', () => {
        expect(pointsGeometry(a, b, 'aligned', 20).value).toBeCloseTo(500, 8);
        expect(pointsGeometry(a, b, 'horizontal', 20).value).toBeCloseTo(300, 8);
        expect(pointsGeometry(a, b, 'vertical', 20).value).toBeCloseTo(400, 8);
    });
    it('puts the line through the point given', () => {
        for (const dir of ['aligned', 'horizontal', 'vertical'] as const) {
            const p = { x: 40, y: 520 }, g = pointsGeometry(a, b, dir, offsetThrough(a, b, dir, p));
            const len = Math.hypot(g.d2!.x - g.d1!.x, g.d2!.y - g.d1!.y);
            expect(Math.abs((g.d2!.x - g.d1!.x) * (p.y - g.d1!.y) - (g.d2!.y - g.d1!.y) * (p.x - g.d1!.x)) / len).toBeCloseTo(0, 6);
        }
    });
    it('chooses the direction from where the pointer goes', () => {
        expect(autoDirection(a, b, { x: 150, y: 600 })).toBe('horizontal');
        expect(autoDirection(a, b, { x: 600, y: 200 })).toBe('vertical');
        expect(autoDirection(a, b, { x: 170, y: 190 })).toBe('aligned');
    });
    it('labels with the unit and scale', () => {
        const g = pointsGeometry(a, { x: 96, y: 0 }, 'aligned', 20);
        expect(dimensionLabel({ id: '', targetId: '', measure: 'points', offset: 0 }, g, 'ft', 48)).toBe('4′ 0″');
    });
});

describe('real outlines', () => {
    it('measures plain shapes exactly', () => {
        expect(outlineMetrics(shape({ id: 'a' })).area).toBeCloseTo(20000, 3);
        const c = measureElement(shape({ id: 'b', type: 'circle', width: 100, height: 100 }));
        expect(c.area).toBeCloseTo(Math.PI * 2500, 3);
        expect(c.perimeter).toBeCloseTo(Math.PI * 100, 3);
    });
    it('measures a triangle as a triangle, not its box', () => {
        expect(outlineMetrics(shape({ id: 't', type: 'triangle' })).area).toBeCloseTo(10000, 0);
    });
    it('gives a line a length and no area', () => {
        const m = measureElement(shape({ id: 'l', type: 'line', width: 30, height: 40, points: [0, 0, 30, 40], pointsEncoding: 'flat' }));
        expect(m.area).toBe(0);
        expect(m.perimeter).toBeCloseTo(50, 3);
    });
    it('measures again after a resize', () => {
        outlineMetrics(shape({ id: 's' }));
        expect(outlineMetrics(shape({ id: 's', width: 400 })).area).toBeCloseTo(40000, 3);
    });
});

describe('quick commands', () => {
    const p = (s: string) => parseQuickCommand(s, 'mm');
    it('reads each command', () => {
        expect(p('w 280')).toEqual({ kind: 'width', expr: '280' });
        expect(p('Height 2in + 4')).toEqual({ kind: 'height', expr: '2in + 4' });
        expect(p('size 200 x 100')).toEqual({ kind: 'size', expr: '200', expr2: '100' });
        expect(p('size 200x100')).toEqual({ kind: 'size', expr: '200', expr2: '100' });
        expect(p('rotate -15')).toEqual({ kind: 'rotate', expr: '-15' });
        expect(p('opacity 50%')).toEqual({ kind: 'opacity', expr: '50' });
        expect(p('zoom 200')).toEqual({ kind: 'zoom', expr: '200' });
        expect(p('fill FF6A00')).toEqual({ kind: 'fill', color: '#FF6A00' });
        expect(p('fill none')).toEqual({ kind: 'fill', color: 'transparent' });
        expect(p('stroke #333')).toEqual({ kind: 'stroke', color: '#333' });
        expect(p('stroke 3')).toEqual({ kind: 'strokeWidth', expr: '3' });
        expect(p('stroke 333')).toEqual({ kind: 'strokeWidth', expr: '333' });
        expect(p('rename Cover page')).toEqual({ kind: 'rename', name: 'Cover page' });
    });
    it('leaves ordinary searches alone', () => {
        for (const s of ['', 'w', 'width', 'rotate', 'rotate left', 'zoom in', 'zoom to fit', 'fill gradient', 'stroke panel', 'size', 'align left', 'x', 'rename'])
            expect(p(s)).toBeNull();
    });
    it('knows a colour from other text', () => {
        expect(quickColor('oklch(0.7 0.1 200)')).toBe('oklch(0.7 0.1 200)');
        expect(quickColor('#12')).toBeNull();
    });
});

describe('a scale at a place', () => {
    const pages = (at: { x: number }) => (at.x < 1000 ? 50 : 10);
    it('is taken where the measured thing is, not where the line was put', () => {
        const dim = { id: 'd', targetId: '', measure: 'points' as const, a: { x: 900, y: 0 }, b: { x: 900, y: 100 }, direction: 'vertical' as const, offset: 400 };
        const g = resolveDimension(dim, () => undefined)!;
        expect(g.mid.x).toBeGreaterThan(1000);
        expect(dimensionPlace(dim, g, () => undefined)).toEqual({ x: 900, y: 0, width: 0, height: 100 });
        expect(dimensionScale(dim, g, () => undefined, pages)).toBe(50);
        expect(dimensionScale(dim, g, () => undefined, 7)).toBe(7);
    });
    it('follows the shape a dimension belongs to', () => {
        const el = shape({ x: 1200 }), dim = { id: 'd', targetId: 'r', measure: 'width' as const };
        expect(dimensionScale(dim, resolveDimension(dim, () => el)!, () => el, pages)).toBe(10);
    });
});
