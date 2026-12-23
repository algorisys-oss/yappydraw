import { describe, test, expect } from "bun:test";
import { selectionUnits, invertUnits, cycleUnits, digPick, sameMatches } from "./selection-commands";
import type { DrawingElement } from "../types";

const el = (id: string, extra: Partial<DrawingElement> = {}): DrawingElement =>
    ({ id, type: 'rectangle', x: 0, y: 0, width: 10, height: 10, strokeColor: '#000', backgroundColor: 'transparent', ...extra } as DrawingElement);
const any = () => true;

describe('selection commands', () => {
    // Bottom → top: a, then the group g (b, c), then d (locked).
    const stack = [el('a'), el('b', { groupIds: ['g'] }), el('c', { groupIds: ['g'] }), el('d', { locked: true })];
    const pick = (e: DrawingElement) => !e.locked;

    test('units: a group is one unit; locked ones stay out; isolation picks members only', () => {
        expect(selectionUnits(stack, pick)).toEqual([{ key: 'a', ids: ['a'] }, { key: 'g', ids: ['b', 'c'] }]);
        expect(selectionUnits(stack, pick, ['g'])).toEqual([{ key: 'b', ids: ['b'] }, { key: 'c', ids: ['c'] }]);
    });

    test('invert: the units not selected; nothing selected → all', () => {
        const u = selectionUnits(stack, pick);
        expect(invertUnits(u, ['a'])).toEqual(['b', 'c']);
        expect(invertUnits(u, ['b'])).toEqual(['a']);              // part of a group = the group
        expect(invertUnits(u, [])).toEqual(['a', 'b', 'c']);
        expect(invertUnits(u, ['a', 'b', 'c'])).toEqual([]);
    });

    test('cycle: up and down the stack, wrapping; from nothing, the bottom (up) or top (down)', () => {
        const u = selectionUnits([el('a'), el('b'), el('c')], any);
        expect(cycleUnits(u, ['a'], 1)).toEqual(['b']);
        expect(cycleUnits(u, ['c'], 1)).toEqual(['a']);
        expect(cycleUnits(u, ['a'], -1)).toEqual(['c']);
        expect(cycleUnits(u, [], 1)).toEqual(['a']);
        expect(cycleUnits(u, [], -1)).toEqual(['c']);
        expect(cycleUnits(u, ['a', 'b'], 1)).toEqual(['c']);
        expect(cycleUnits([], ['a'], 1)).toEqual([]);
    });

    test('dig: beneath the selected, round to the top; none selected → beneath the top one', () => {
        const unit = (id: string) => (id === 'b' || id === 'c' ? 'g' : id);
        expect(digPick(['top', 'mid', 'low'], [], unit)).toBe('mid');
        expect(digPick(['top', 'mid', 'low'], ['mid'], unit)).toBe('low');
        expect(digPick(['top', 'mid', 'low'], ['low'], unit)).toBe('top');
        expect(digPick(['only'], [], unit)).toBe('only');
        expect(digPick([], [], unit)).toBeNull();
        // Two members of one group under the pointer are one step, not two.
        expect(digPick(['b', 'c', 'low'], ['b'], unit)).toBe('low');
    });

    test('select same: all checked properties against any one reference', () => {
        const red = el('r1', { backgroundColor: '#FF0000', strokeWidth: 2 });
        const cands = [red, el('r2', { backgroundColor: '#ff0000', strokeWidth: 4 }), el('r3', { backgroundColor: '#ff0000', strokeWidth: 2, type: 'ellipse' }),
            el('b1', { backgroundColor: '#0000ff', strokeWidth: 2 }), el('n1', { backgroundColor: 'none' })];
        expect(sameMatches(cands, [red], ['fill'])).toEqual(['r1', 'r2', 'r3']);
        expect(sameMatches(cands, [red], ['fill', 'strokeWidth'])).toEqual(['r1', 'r3']);
        expect(sameMatches(cands, [red], ['fill', 'strokeWidth', 'type'])).toEqual(['r1']);
        // Two references: matching either is enough; "transparent" and "none" are both no fill.
        expect(sameMatches(cands, [red, el('x', { backgroundColor: 'transparent' })], ['fill'])).toEqual(['r1', 'r2', 'r3', 'n1']);
        expect(sameMatches(cands, [red], [])).toEqual([]);
        expect(sameMatches([el('s', { width: 10.4 }), el('t', { width: 11 })], [el('ref')], ['size'])).toEqual(['s']);
    });
});
