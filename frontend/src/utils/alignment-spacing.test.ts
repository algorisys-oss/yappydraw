/**
 * Distribute spacing with a set gap, the key object, and a pluggable measure.
 *
 * What matters:
 *   1. A set gap packs outward from the KEY object, which never moves; the order along the
 *      axis never changes. With no key the first object anchors (the old behaviour).
 *   2. A key inside a fully selected group anchors the whole group.
 *   3. A workspace mode can change how objects are measured (Pro Vector: the on-screen box),
 *      and a broken measure falls back to the frame instead of scattering objects.
 */
import { describe, it, expect, afterEach } from "bun:test";
import {
    calculateSpacingDistribution, calculateAlignment, calculateDistribution, setAlignBoxProvider, alignBoxOf,
} from "./alignment";
import { elementBox } from "../workspace-modes/pro-vector/selection-math";

const rect = (id: string, x: number, y: number, w: number, h: number, extra: any = {}) =>
    ({ id, type: 'rectangle', x, y, width: w, height: h, angle: 0, ...extra }) as any;

/** Apply updates and return id → element. */
const apply = (els: any[], ups: { id: string; updates: any }[]) => {
    const out = new Map(els.map(e => [e.id, { ...e }]));
    for (const u of ups) Object.assign(out.get(u.id)!, u.updates);
    return out;
};

afterEach(() => setAlignBoxProvider(null));

describe("distribute spacing with a set gap", () => {
    const els = [rect('a', 0, 0, 30, 30), rect('b', 100, 0, 50, 30), rect('c', 300, 0, 20, 30), rect('d', 500, 0, 40, 30)];
    const ids = els.map(e => e.id);

    it("packs from the first object when there is no key", () => {
        const m = apply(els, calculateSpacingDistribution(ids, els, 'horizontal', 10));
        expect([m.get('a')!.x, m.get('b')!.x, m.get('c')!.x, m.get('d')!.x]).toEqual([0, 40, 100, 130]);
    });

    it("keeps the key object still and packs both ways from it", () => {
        const m = apply(els, calculateSpacingDistribution(ids, els, 'horizontal', 10, [], 'c'));
        expect(m.get('c')!.x).toBe(300);
        expect(m.get('d')!.x).toBe(330);            // 300 + 20 + 10
        expect(m.get('b')!.x).toBe(240);            // 300 − 10 − 50
        expect(m.get('a')!.x).toBe(200);            // 240 − 10 − 30
        // Order along the axis is unchanged.
        const xs = ['a', 'b', 'c', 'd'].map(k => m.get(k)!.x);
        expect([...xs].sort((p, q) => p - q)).toEqual(xs);
    });

    it("works vertically, with a zero gap, and with the last object as key", () => {
        const col = [rect('p', 0, 0, 10, 20), rect('q', 0, 50, 10, 30), rect('r', 0, 200, 10, 40)];
        const m = apply(col, calculateSpacingDistribution(['p', 'q', 'r'], col, 'vertical', 0, [], 'r'));
        expect(m.get('r')!.y).toBe(200);
        expect(m.get('q')!.y).toBe(170);
        expect(m.get('p')!.y).toBe(150);
    });

    it("needs only two objects with a gap", () => {
        const two = [rect('a', 0, 0, 30, 30), rect('b', 100, 0, 30, 30)];
        const m = apply(two, calculateSpacingDistribution(['a', 'b'], two, 'horizontal', 5, [], 'b'));
        expect(m.get('b')!.x).toBe(100);
        expect(m.get('a')!.x).toBe(65);
    });

    it("ignores an unknown key and refuses a non-finite gap", () => {
        const m = apply(els, calculateSpacingDistribution(ids, els, 'horizontal', 10, [], 'nope'));
        expect(m.get('a')!.x).toBe(0);
        expect(m.get('b')!.x).toBe(40);
        expect(calculateSpacingDistribution(ids, els, 'horizontal', NaN)).toEqual([]);
    });

    it("anchors a whole group when the key is one of its members", () => {
        const g = ['g1'];
        const grouped = [
            rect('a', 0, 0, 30, 30),
            rect('m1', 200, 0, 20, 30, { groupIds: g }), rect('m2', 230, 0, 20, 30, { groupIds: g }),
            rect('z', 600, 0, 30, 30),
        ];
        const m = apply(grouped, calculateSpacingDistribution(grouped.map(e => e.id), grouped, 'horizontal', 10, [], 'm2'));
        expect(m.get('m1')!.x).toBe(200);
        expect(m.get('m2')!.x).toBe(230);
        expect(m.get('z')!.x).toBe(260);            // group box ends at 250
        expect(m.get('a')!.x).toBe(160);            // 200 − 10 − 30
    });

    it("keeps equal spacing (no gap) anchored on both ends even with a key", () => {
        const m = apply(els, calculateSpacingDistribution(ids, els, 'horizontal', undefined, [], 'b'));
        expect(m.get('a')!.x).toBe(0);
        expect(m.get('d')!.x).toBe(500);
    });
});

describe("pluggable measure", () => {
    // A 100×100 square turned 45° about its centre (150,50): on screen it reaches x = 150 − 70.71.
    const turned = rect('t', 100, 0, 100, 100, { angle: Math.PI / 4 });
    const plain = rect('p', 0, 200, 40, 40);

    it("aligns by the stored frame by default", () => {
        const m = apply([turned, plain], calculateAlignment(['t', 'p'], [turned, plain], 'left'));
        expect(m.get('p')!.x).toBe(0);
        expect(m.get('t')!.x).toBe(0);              // frame left moved to 0
    });

    it("aligns by the on-screen box with the Pro Vector measure", () => {
        setAlignBoxProvider(el => elementBox(el as any));
        const m = apply([turned, plain], calculateAlignment(['t', 'p'], [turned, plain], 'left'));
        // The visible left corner lands on 0: frame x = 0 + (70.71 − 50).
        expect(m.get('t')!.x).toBeCloseTo(50 * Math.SQRT2 - 50, 6);
        expect(elementBox(m.get('t')!).x).toBeCloseTo(0, 6);
        expect(m.get('p')!.x).toBe(0);
    });

    it("spaces by the on-screen box with the Pro Vector measure", () => {
        setAlignBoxProvider(el => elementBox(el as any));
        const a = rect('a', 0, 0, 40, 40);
        const t = rect('t', 300, 0, 100, 100, { angle: Math.PI / 4 });
        const m = apply([a, t], calculateSpacingDistribution(['a', 't'], [a, t], 'horizontal', 10, [], 'a'));
        expect(elementBox(m.get('t')!).x).toBeCloseTo(50, 6);
    });

    it("falls back to the frame when the measure throws or returns junk", () => {
        setAlignBoxProvider(() => { throw new Error('boom'); });
        expect(alignBoxOf(plain)).toEqual({ x: 0, y: 200, width: 40, height: 40 });
        setAlignBoxProvider(() => ({ x: NaN, y: 0, width: 1, height: 1 }));
        expect(alignBoxOf(plain)).toEqual({ x: 0, y: 200, width: 40, height: 40 });
    });
});

describe("distribute by edges, and inside a frame", () => {
    // Widths 20, 60, 40 — so edge and centre distributions differ.
    const els = [rect('a', 0, 0, 20, 10), rect('b', 70, 0, 60, 10), rect('c', 300, 0, 40, 10)];
    const ids = ['a', 'b', 'c'];

    it("evens out left edges, right edges or centres, ends fixed", () => {
        let m = apply(els, calculateDistribution(ids, els, 'horizontal', [], { edge: 'start' }));
        expect(m.get('b')!.x).toBe(150);                 // lefts 0 · 150 · 300
        m = apply(els, calculateDistribution(ids, els, 'horizontal', [], { edge: 'end' }));
        expect(m.get('b')!.x + 60).toBe(180);            // rights 20 · 180 · 340
        m = apply(els, calculateDistribution(ids, els, 'horizontal', []));
        expect(m.get('b')!.x + 30).toBe(165);            // centres 10 · 165 · 320 (unchanged default)
        expect(m.get('a')!.x).toBe(0);
        expect(m.get('c')!.x).toBe(300);
    });

    it("inside a frame the outer objects go flush to its edges", () => {
        const frame = { x: 1000, y: 0, width: 500, height: 100 };
        const m = apply(els, calculateDistribution(ids, els, 'horizontal', [], { edge: 'start', frame }));
        expect(m.get('a')!.x).toBe(1000);
        expect(m.get('c')!.x).toBe(1460);                // 1500 − 40
        expect(m.get('b')!.x).toBe(1230);                // halfway between left edges
        // Two objects are enough inside a frame.
        const two = apply(els.slice(0, 2), calculateDistribution(['a', 'b'], els.slice(0, 2), 'horizontal', [], { frame }));
        expect(two.get('a')!.x).toBe(1000);
        expect(two.get('b')!.x + 60).toBe(1500);
    });

    it("aligns even a single object to a frame, and moves the key too", () => {
        const frame = { x: 0, y: 0, width: 400, height: 300 };
        const one = [rect('s', 50, 60, 100, 40)];
        const m = apply(one, calculateAlignment(['s'], one, 'right', undefined, [], frame));
        expect(m.get('s')!.x).toBe(300);
        const m2 = apply(one, calculateAlignment(['s'], one, 'middle', undefined, [], frame));
        expect(m2.get('s')!.y).toBe(130);
        const pair = [rect('k', 50, 0, 10, 10), rect('o', 200, 0, 10, 10)];
        const m3 = apply(pair, calculateAlignment(['k', 'o'], pair, 'left', 'k', [], frame));
        expect(m3.get('k')!.x).toBe(0);                  // a frame overrides the key
        expect(m3.get('o')!.x).toBe(0);
    });

    it("equal spacing inside a frame spans it edge to edge", () => {
        const frame = { x: 0, y: 0, width: 220, height: 100 };
        const m = apply(els, calculateSpacingDistribution(ids, els, 'horizontal', undefined, [], undefined, frame));
        // (220 − 120) / 2 = 50 gap.
        expect([m.get('a')!.x, m.get('b')!.x, m.get('c')!.x]).toEqual([0, 70, 180]);
    });
});
