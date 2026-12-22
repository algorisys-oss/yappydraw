import { describe, it, expect } from 'bun:test';
import { ROUNDABLE_POLYGON_TYPES, polygonCornerPx, roundedPolygonPath } from './polygon-corners';
import { getShapeGeometry } from './shape-geometry';
import { shapeToPath } from './shape-to-path';
import { properties } from '../config/properties';

const star = (extra: any = {}) => ({ id: 's', type: 'star', x: 0, y: 0, width: 200, height: 200, starPoints: 5, ...extra }) as any;

describe('polygon corner rounding', () => {
    it('is off unless cornerRoundness is set, whatever borderRadius says', () => {
        // Every element carries borderRadius 9 from the default styles: it must not round a star.
        expect(polygonCornerPx(star({ borderRadius: 9 }))).toBe(0);
        expect(getShapeGeometry(star({ borderRadius: 9 }))!.type).toBe('points');
    });

    it('sizes corners as a percent of the shorter side, capped at 50%', () => {
        expect(polygonCornerPx(star({ cornerRoundness: 10, width: 300, height: 200 }))).toBe(20);
        expect(polygonCornerPx(star({ cornerRoundness: 80 }))).toBe(100);
        expect(polygonCornerPx({ type: 'rectangle', width: 100, height: 100, cornerRoundness: 10 } as any)).toBe(0);
    });

    it('turns the point outline into a rounded path, and Convert to Path keeps it live', () => {
        const el = star({ cornerRoundness: 5, cornerStyle: 'chamfer' });
        const geo = getShapeGeometry(el)! as any;
        expect(geo.type).toBe('path');
        expect(geo.path).toContain('L');
        const conv = shapeToPath(el)!;
        expect(conv.anchors.length).toBe(10);
        expect(conv.anchors.every(a => a.cornerRadius === 10 && a.cornerStyle === 'chamfer')).toBe(true);
    });

    it('rounds round corners with curves', () => {
        expect(roundedPolygonPath(star({ cornerRoundness: 5 }), [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 50, y: 80 }])).toContain('C');
    });

    it('the Properties slider covers exactly the roundable shapes', () => {
        const def = (properties as any[]).find(p => p.key === 'cornerRoundness');
        expect(new Set(def.applicableTo)).toEqual(new Set(ROUNDABLE_POLYGON_TYPES));
    });
});
