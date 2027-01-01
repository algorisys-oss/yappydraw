import { describe, expect, it } from 'bun:test';
import { inkBox, surroundings, growToInk } from './ink-bounds';

const picture = (w: number, h: number, dots: [number, number, number][]) => {
    const d = new Uint8ClampedArray(w * h * 4);
    for (const [x, y, a] of dots) d[(y * w + x) * 4 + 3] = a;
    return d;
};

describe('ink bounds', () => {
    it('finds the box of the paint, and ignores the faint tail of a blur', () => {
        expect(inkBox(picture(10, 8, [[2, 3, 255], [6, 5, 40], [9, 7, 5]]), 10, 8)).toEqual({ minX: 2, minY: 3, maxX: 7, maxY: 6 });
        expect(inkBox(picture(4, 4, [[0, 0, 255], [3, 3, 255]]), 4, 4)).toEqual({ minX: 0, minY: 0, maxX: 4, maxY: 4 });
        expect(inkBox(picture(4, 4, [[1, 1, 5]]), 4, 4)).toBeNull();
    });

    it('looks at a small drawing in one piece, and round a large one without its middle', () => {
        expect(surroundings({ minX: 0, minY: 0, maxX: 200, maxY: 100 }, 256)).toEqual([{ x: -256, y: -256, w: 712, h: 612 }]);
        const strips = surroundings({ minX: 0, minY: 0, maxX: 5000, maxY: 4000 }, 256);
        expect(strips.length).toBe(4);
        const area = strips.reduce((n, r) => n + r.w * r.h, 0);
        expect(area).toBe(5512 * 4512 - 5000 * 4000);   // all of the margin, once, and none of the inside
    });

    it('leaves the box alone where nothing can be painted', () => {
        const b = { minX: 0, minY: 0, maxX: 10, maxY: 10 };
        expect(growToInk(b, [], () => { throw new Error('not called'); })).toBe(b);
    });
});
