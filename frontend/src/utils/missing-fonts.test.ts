import { describe, expect, test } from 'bun:test';
import { findMissingFonts, fontKeysOf } from './missing-fonts';

const el = (o: any) => ({ id: Math.random().toString(36), type: 'text', x: 0, y: 0, width: 10, height: 10, ...o });

describe('findMissingFonts', () => {
    test('built-in fonts are never missing; unknown keys are, counted per object', () => {
        const m = findMissingFonts([
            el({ fontFamily: 'sans-serif' }), el({ fontFamily: 'hand-drawn' }),
            el({ fontFamily: 'google-Roboto Slab' }), el({ fontFamily: 'google-Roboto Slab' }),
            el({ fontFamily: 'custom-7' }),
            el({ fontFamily: 'Comic Neue' }),
        ] as any);
        expect(m).toEqual([
            { key: 'google-Roboto Slab', kind: 'google', name: 'Roboto Slab', count: 2 },
            { key: 'Comic Neue', kind: 'unknown', name: 'Comic Neue', count: 1 },
            { key: 'custom-7', kind: 'file', name: 'custom-7', count: 1 },
        ]);
    });

    test('rich runs and Touch Type letters count; one object counts once per font', () => {
        const r = el({ type: 'richtext', fontFamily: 'sans-serif', richText: [{ text: 'a', fontFamily: 'custom-2' }, { text: 'b', fontFamily: 'custom-2' }],
            charTransforms: [{ font: 'google-Lobster' }] });
        expect([...fontKeysOf(r as any)].sort()).toEqual(['custom-2', 'google-Lobster', 'sans-serif']);
        expect(findMissingFonts([r] as any).map(f => [f.key, f.count])).toEqual([['custom-2', 1], ['google-Lobster', 1]]);
    });

    test('nothing missing: empty list', () => {
        expect(findMissingFonts([el({ fontFamily: 'serif' }), el({})] as any)).toEqual([]);
    });
});
