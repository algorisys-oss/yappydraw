import { describe, it, expect } from 'bun:test';
import { parsePageRange, resolvePages } from './page-range';

describe('parsePageRange', () => {
    const cases: [string, number[] | null][] = [
        ['1-3, 5', [0, 1, 2, 4]], ['2', [1]], [' 3 , 1 ', [0, 2]], ['4-', [3, 4]], ['-2', [0, 1]],
        ['3-1', [0, 1, 2]], ['1–2', [0, 1]], ['2,2,1-2', [0, 1]], ['1, ', [0]],
        ['', null], [',', null], ['0', null], ['6', null], ['1-9', null], ['7-', null], ['a', null], ['1-2-3', null], ['-', null], ['1.5', null],
    ];
    for (const [text, want] of cases) it(`"${text}" of 5 pages`, () => expect(parsePageRange(text, 5)).toEqual(want));
    it('does not loop over a huge number', () => expect(parsePageRange('1-999999999999', 5)).toBeNull());
});

describe('resolvePages', () => {
    it('takes numbers as text or indexes as a list', () => {
        expect(resolvePages(undefined, 3)).toBeUndefined();
        expect(resolvePages('2-3', 3)).toEqual([1, 2]);
        expect(resolvePages([2, 0, 2], 3)).toEqual([0, 2]);
    });
    it('refuses pages the document does not have', () => {
        for (const bad of ['4', [], [3], [-1], [0.5]] as any[]) expect(() => resolvePages(bad, 3)).toThrow();
    });
});
