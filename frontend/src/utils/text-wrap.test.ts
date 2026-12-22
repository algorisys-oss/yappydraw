import { describe, expect, test } from 'bun:test';
import { textWrapFlow, flowPlainLines, lineBoxPlacer, receivesTextWrap, alignedTextTop } from './text-wrap';

const box = (o: any) => ({ id: o.id ?? Math.random().toString(36), type: 'rectangle', x: 0, y: 0, width: 100, height: 100, ...o });
// A text box at (0,0) 400×400; the area starts at its top-left corner.
const text = box({ id: 't', type: 'text', width: 400, height: 400, text: '' });
const area = { left: 0, top: 0, width: 400 };
// 10 px per character, so line widths are easy to read.
const measure = (s: string) => s.length * 10;

describe('textWrapFlow', () => {
    test('no obstacle: null, so callers keep their usual layout', () => {
        expect(textWrapFlow(text as any, [text as any, box({}) as any], area, 30)).toBeNull();
    });

    test('a box in the middle leaves a span on each side (gap included)', () => {
        const ob = box({ x: 150, y: 50, width: 100, height: 100, textWrap: 'box', textWrapGap: 10 });
        const f = textWrapFlow(text as any, [text as any, ob as any], area, 30)!;
        expect(f.slots(0, 20)).toEqual([[0, 400]]);              // above the gap
        expect(f.slots(60, 20)).toEqual([[0, 140], [260, 400]]); // beside it
        expect(f.slots(170, 20)).toEqual([[0, 400]]);            // below the gap
    });

    test('jump: nothing beside it, and next() is just below it', () => {
        const ob = box({ x: 0, y: 50, width: 50, height: 100, textWrap: 'jump', textWrapGap: 10 });
        const f = textWrapFlow(text as any, [ob as any], area, 30)!;
        expect(f.slots(60, 20)).toEqual([]);
        expect(f.next(60, 20)).toBe(160);
    });

    test('spans narrower than the minimum stay empty', () => {
        const ob = box({ x: 20, y: 0, width: 360, height: 100, textWrap: 'box', textWrapGap: 0 });
        const f = textWrapFlow(text as any, [ob as any], area, 30)!;
        expect(f.slots(10, 20)).toEqual([]);
    });

    test('an obstacle that misses the text box is ignored; ignoreTextWrap opts out', () => {
        const far = box({ x: 1000, y: 0, textWrap: 'box' });
        expect(textWrapFlow(text as any, [far as any], area, 30)).toBeNull();
        const near = box({ x: 150, y: 50, textWrap: 'box' });
        expect(textWrapFlow({ ...text, ignoreTextWrap: true } as any, [near as any], area, 30)).toBeNull();
    });

    test('a turned text box sees the obstacle in its own frame', () => {
        // Box obstacle at the text's left; turn the text 180°: it now sits at the text's right.
        const ob = box({ x: 0, y: 150, width: 100, height: 100, textWrap: 'box', textWrapGap: 0 });
        const f = textWrapFlow({ ...text, angle: Math.PI } as any, [ob as any], area, 30)!;
        const s = f.slots(190, 10);
        expect(s.length).toBe(1);
        expect(s[0][0]).toBeCloseTo(0, 6);
        expect(s[0][1]).toBeCloseTo(300, 6);
    });

    test('who receives wrap', () => {
        expect(receivesTextWrap({ type: 'richtext' } as any)).toBe(true);
        expect(receivesTextWrap({ type: 'text', autoResize: false } as any)).toBe(true);
        expect(receivesTextWrap({ type: 'text', autoResize: true } as any)).toBe(false);
        expect(receivesTextWrap({ type: 'text', verticalText: true } as any)).toBe(false);
        expect(receivesTextWrap({ type: 'rectangle' } as any)).toBe(false);
    });
});

describe('flowPlainLines', () => {
    test('fills the left span, then the right one, then full rows below', () => {
        const ob = box({ x: 100, y: 0, width: 100, height: 30, textWrap: 'box', textWrapGap: 0 });
        const f = textWrapFlow({ ...text, width: 300 } as any, [ob as any], { left: 0, top: 0, width: 300 }, 30)!;
        // Spans on row 1: [0,100] and [200,300]: 10 characters each.
        const lines = flowPlainLines(measure, ['aaaa bbbb cccc dddd eeee'], 20, 300, f);
        expect(lines.map(l => [l.text, l.top, l.left])).toEqual([
            ['aaaa bbbb', 0, 0], ['cccc dddd', 0, 200], ['eeee', 20, 0],
        ]);
    });

    test('a word wider than a span moves to the next span', () => {
        const ob = box({ x: 50, y: 0, width: 50, height: 10, textWrap: 'box', textWrapGap: 0 });
        const f = textWrapFlow({ ...text, width: 300 } as any, [ob as any], { left: 0, top: 0, width: 300 }, 30)!;
        // Row 1 spans: [0,50] and [100,300]; "abcdefgh" (80 px) only fits the second.
        const lines = flowPlainLines(measure, ['abcdefgh'], 20, 300, f);
        expect(lines).toEqual([{ text: 'abcdefgh', top: 0, left: 100, width: 200 }]);
    });
});

describe('lineBoxPlacer', () => {
    test('a gap only moves a new row down', () => {
        const flow = { slots: () => [[0, 100]] as [number, number][], next: (t: number) => t + 10 };
        const p = lineBoxPlacer(flow, 100);
        expect(p.place(20, 0).top).toBe(0);
        p.finish(20);
        p.gap(15);
        expect(p.place(20, 0).top).toBe(35);
    });
});

test('alignedTextTop matches the renderer', () => {
    expect(alignedTextTop('top', 200, 50, 4)).toBe(4);
    expect(alignedTextTop('middle', 200, 50, 4)).toBe(75);
    expect(alignedTextTop(undefined, 200, 50, 4)).toBe(75);
    expect(alignedTextTop('bottom', 200, 50, 4)).toBe(146);
});
