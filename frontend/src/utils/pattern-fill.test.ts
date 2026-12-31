import { expect, test } from 'bun:test';
import { grungeField } from './pattern-fill';

test('a grunge texture is always the same for its seed, so saved drawings keep their look', () => {
    const f = grungeField(60, 20, 7);
    expect([f[0], f[61], f[1830], f[3599]].map(v => +v.toFixed(6))).toEqual([0.659324,0.574795,0.37666,0.550543]);
    expect(grungeField(60, 20, 8)[61]).not.toBe(f[61]);
    expect(Math.min(...f)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...f)).toBeLessThanOrEqual(1);
});
