import { describe, expect, test } from 'bun:test';
import { arcOf, contourVertices, layerName, nearestAci, writeDxf, type DxfContour, type DxfItem } from './dxf';
import { at, lineSeg, type Pt, type Seg } from './exact-boolean/cubic';

const K = 0.5522847498307936;
const curve = (p0: Pt, p1: Pt, p2: Pt, p3: Pt): Seg => ({ p0, p1, p2, p3, line: false, op: 0, contour: 0 });
/** A circle or ellipse as four cubics, the way shapes arrive. */
const ellipse = (rx: number, ry = rx): DxfContour => ({
    closed: true, segs: [
        curve({ x: rx, y: 0 }, { x: rx, y: ry * K }, { x: rx * K, y: ry }, { x: 0, y: ry }),
        curve({ x: 0, y: ry }, { x: -rx * K, y: ry }, { x: -rx, y: ry * K }, { x: -rx, y: 0 }),
        curve({ x: -rx, y: 0 }, { x: -rx, y: -ry * K }, { x: -rx * K, y: -ry }, { x: 0, y: -ry }),
        curve({ x: 0, y: -ry }, { x: rx * K, y: -ry }, { x: rx, y: -ry * K }, { x: rx, y: 0 }),
    ],
});
const square = (s: number): DxfContour => {
    const p = [{ x: 0, y: 0 }, { x: s, y: 0 }, { x: s, y: s }, { x: 0, y: s }];
    return { closed: true, segs: p.map((a, i) => lineSeg(a, p[(i + 1) % 4], 0, 0)) };
};
const path = (...contours: DxfContour[]): DxfItem => ({ kind: 'path', layer: 'Walls', color: '#000000', contours });
const write = (items: DxfItem[], perPx = 1) => writeDxf(items, { unit: 'mm', perPx });
/** The file as [code, value] pairs. */
const pairs = (dxf: string) => { const l = dxf.trimEnd().split('\r\n'); return Array.from({ length: l.length / 2 }, (_, i) => [+l[i * 2], l[i * 2 + 1]] as [number, string]); };
/** The entities: type and pairs of each. */
const entities = (dxf: string) => {
    const p = pairs(dxf), out: { type: string; v: [number, string][] }[] = [];
    for (const [c, v] of p.slice(p.findIndex(([, v]) => v === 'ENTITIES') + 1)) {
        if (c === 0 && v === 'ENDSEC') break;
        if (c === 0) out.push({ type: v, v: [] }); else out[out.length - 1].v.push([c, v]);
    }
    return out;
};
const get = (e: { v: [number, string][] }, code: number) => e.v.filter(([c]) => c === code).map(([, v]) => v);

/** The farthest any point of the source curve is from the fitted arcs. */
function worstGap(c: DxfContour): number {
    const { vertices, closed } = contourVertices(c);
    const pts: Pt[] = [];
    vertices.forEach((v, i) => {
        const w = vertices[i + 1] ?? (closed ? vertices[0] : null);
        if (!w) return;
        if (Math.abs(v.bulge) < 1e-9) { for (let k = 0; k <= 200; k++) pts.push({ x: v.x + (w.x - v.x) * k / 200, y: v.y + (w.y - v.y) * k / 200 }); return; }
        const { c: o, r } = arcOf(v, w, v.bulge), a0 = Math.atan2(v.y - o.y, v.x - o.x), turn = 4 * Math.atan(v.bulge);
        for (let k = 0; k <= 200; k++) pts.push({ x: o.x + r * Math.cos(a0 + turn * k / 200), y: o.y + r * Math.sin(a0 + turn * k / 200) });
    });
    let worst = 0;
    for (const s of c.segs) for (let k = 0; k <= 60; k++) { const p = at(s, k / 60); worst = Math.max(worst, Math.min(...pts.map(q => Math.hypot(p.x - q.x, p.y - q.y)))); }
    return worst;
}

describe('curves become arcs', () => {
    test('they stay within tolerance of the curve, on the correct side of it', () => {
        const curves: DxfContour[] = [
            ellipse(300, 80), ellipse(5, 200),
            { closed: false, segs: [curve({ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 0, y: 100 }, { x: 100, y: 100 })] },    // S
            { closed: false, segs: [curve({ x: 0, y: 0 }, { x: 200, y: 150 }, { x: -100, y: 150 }, { x: 100, y: 0 })] }, // loop
            { closed: false, segs: [curve({ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 90, y: 10 }, { x: 100, y: 100 })] },      // no first handle
            { closed: false, segs: [curve({ x: 0, y: 0 }, { x: 0, y: 133 }, { x: 100, y: 133 }, { x: 100, y: 0 })] },    // U
        ];
        for (const c of curves) expect(worstGap(c)).toBeLessThan(0.5);
        expect(contourVertices(ellipse(300, 80)).vertices.length).toBeLessThan(80);
    });

    test('a circle is a CIRCLE, a half circle is one arc', () => {
        const [e] = entities(write([path(ellipse(50))], 0.5));
        expect(e.type).toBe('CIRCLE');
        expect(+get(e, 40)[0]).toBeCloseTo(25, 2);
        const half = contourVertices({ closed: false, segs: ellipse(50).segs.slice(0, 2) });
        expect(half.closed).toBe(false);
        for (const v of half.vertices.slice(0, -1)) expect(v.bulge).toBeCloseTo(Math.tan(Math.PI / 8), 3);
    });

    test('a straight line written as a curve is a LINE', () => {
        const [e] = entities(write([path({ closed: false, segs: [curve({ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 20, y: 0 }, { x: 30, y: 0 })] })]));
        expect(e.type).toBe('LINE');
    });
});

describe('the file', () => {
    test('a square is one closed polyline, y up, with its bottom left corner at 0,0', () => {
        const [e, ...rest] = entities(write([path(square(100))], 2));
        expect(rest).toEqual([]);
        expect(e.type).toBe('LWPOLYLINE');
        expect(get(e, 70)).toEqual(['1']);
        expect(get(e, 90)).toEqual(['4']);
        expect(get(e, 10).map(Number)).toEqual([0, 200, 200, 0]);
        expect(get(e, 20).map(Number)).toEqual([200, 200, 0, 0]);
        expect(get(e, 8)).toEqual(['Walls']);
    });

    test('every handle is used once and is below the next free one', () => {
        const dxf = write([path(square(10), ellipse(5)), { kind: 'text', layer: 'Notes', color: '#ff0000', text: 'a', at: { x: 0, y: 0 }, align: 'left', size: 10, angle: 0 }]);
        const p = pairs(dxf), seed = parseInt(p[p.findIndex(([, v]) => v === '$HANDSEED') + 1][1], 16);
        const handles = p.filter(([c, v], i) => (c === 5 && p[i - 1][1] !== '$HANDSEED' || c === 105) && /^[0-9A-F]+$/.test(v)).map(([, v]) => v);
        expect(new Set(handles).size).toBe(handles.length);
        expect(Math.max(...handles.map(h => parseInt(h, 16)))).toBeLessThan(seed);
        expect(p.at(-1)).toEqual([0, 'EOF']);
    });

    test('the unit is in the header', () => {
        const unit = (u: 'mm' | 'cm' | 'm' | 'in' | 'ft') => { const p = pairs(writeDxf([path(square(1))], { unit: u, perPx: 1 })); return p[p.findIndex(([, v]) => v === '$INSUNITS') + 1][1]; };
        expect((['in', 'ft', 'mm', 'cm', 'm'] as const).map(unit)).toEqual(['1', '2', '4', '5', '6']);
    });

    test('text keeps its place and turn, and is plain ASCII', () => {
        const dxf = write([path(square(100)), { kind: 'text', layer: 'T', color: '#000', text: 'Wände 50%%^\nx', at: { x: 50, y: 100 }, align: 'center', size: 20, angle: Math.PI / 6 }]);
        const t = entities(dxf).find(e => e.type === 'TEXT')!;
        expect(get(t, 1)).toEqual(['W\\U+00E4nde 50%%%%%%^  x']);
        expect(get(t, 50)).toEqual(['330']);
        expect([get(t, 72), get(t, 11), get(t, 21)]).toEqual([['1'], ['50'], ['0']]);
        // Programs that only know left-aligned text get the left end.
        const right = entities(write([path(square(100)), { kind: 'text', layer: 'T', color: '#000', text: 'x', at: { x: 50, y: 40 }, align: 'right', size: 20, angle: Math.PI / 2, width: 30 }])).find(e => e.type === 'TEXT')!;
        expect([get(right, 72)[0], +get(right, 10)[0], +get(right, 20)[0]]).toEqual(['2', 50, 90]);
        // eslint-disable-next-line no-control-regex
        expect(/^[\x00-\x7f]*$/.test(dxf)).toBe(true);
    });

    test('an empty drawing is still a file', () => { expect(entities(write([]))).toEqual([]); });
});

test('colours go to the nearest numbered one; black and white are 7', () => {
    expect(['#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff'].map(nearestAci)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(['#000000', '#1e1e1e', '#ffffff', 'nonsense'].map(nearestAci)).toEqual([7, 7, 7, 7]);
    expect(nearestAci('#808080')).toBe(8);
});

test('layer names lose what the format forbids', () => {
    expect(layerName('Floor 1/2: walls')).toBe('Floor 1_2_ walls');
    expect(layerName('  ')).toBe('0');
});
