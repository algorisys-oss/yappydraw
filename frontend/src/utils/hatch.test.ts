import { describe, expect, test } from 'bun:test';
import { HATCH_TYPES, hatchFamilies, hatchTile } from './hatch';
import type { PatternFill, PatternType } from '../types';

const fill = (type: PatternType, more: Partial<PatternFill> = {}): PatternFill => ({ type, color: '#000', spacing: 10, strokeWidth: 1, ...more });

/** Is (x, y) on one of the family's dashes? Asked of the tile's own lines, in both directions. */
function onFamily(f: ReturnType<typeof hatchFamilies>[number], x: number, y: number): boolean {
    const l = Math.hypot(f.dx, f.dy), ux = f.dx / l, uy = f.dy / l;
    const across = (px: number, py: number) => px * -uy + py * ux, along = (px: number, py: number) => px * ux + py * uy;
    const row = across(x - f.x, y - f.y) / across(f.sx, f.sy), n = Math.round(row);
    if (Math.abs(row - n) > 1e-6) return false;
    if (!f.gap) return true;
    const period = f.dash + f.gap, t = along(x - f.x - n * f.sx, y - f.y - n * f.sy), r = ((t % period) + period) % period;
    return r < f.dash + 1e-6 || r > period - 1e-6;
}

describe('hatches', () => {
    test('every line of a tile, and of the tiles around it, is on a CAD line family', () => {
        let checked = 0;
        for (const type of HATCH_TYPES) {
            const t = hatchTile(fill(type))!, families = hatchFamilies(fill(type));
            const points = [...t.lines.map(([a, b, c, d]) => [(a + c) / 2, (b + d) / 2]), ...t.dots];
            for (const [x, y] of points) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [-3, 2]]) {
                expect([type, families.some(f => onFamily(f, x + i * t.w, y + j * t.h))]).toEqual([type, true]);
                checked++;
            }
        }
        expect(checked).toBeGreaterThan(500);
    });

    test('and the families draw no more ink than the tile holds', () => {
        for (const type of HATCH_TYPES) {
            const t = hatchTile(fill(type, { strokeWidth: 0.1 }))!;
            // Length of line per unit of area, from the families; the same from the tile, clipped to it.
            const cad = hatchFamilies(fill(type)).reduce((s, f) => {
                const l = Math.hypot(f.dx, f.dy), rows = Math.abs((f.sx * -f.dy + f.sy * f.dx) / l);
                return s + (f.gap ? f.dash / (f.dash + f.gap) : f.dash ? 1 : 0) / rows;
            }, 0);
            let inside = 0;
            for (const [a, b, c, d] of t.lines) for (let i = 0; i < 2000; i++) {
                const k = (i + 0.5) / 2000, x = a + (c - a) * k, y = b + (d - b) * k;
                if (x >= -1e-9 && x < t.w - 1e-9 && y >= -1e-9 && y < t.h - 1e-9) inside += Math.hypot(c - a, d - b) / 2000;
            }
            expect(Math.abs(cad - inside / (t.w * t.h)) / Math.max(cad, 1e-9)).toBeLessThan(0.01);
        }
    });

    test('angle and scale turn and enlarge the families', () => {
        const [f] = hatchFamilies(fill('section', { angle: 45, scale: 2 }));
        expect(Math.abs(f.dy)).toBeLessThan(1e-9);                  // 45° lines, turned level
        expect(Math.abs(f.sy)).toBeCloseTo(20, 6);
        expect(f.gap).toBe(0);
        expect(hatchFamilies(fill('noise'))).toEqual([]);
    });
});
