/**
 * Writes a DXF file (AutoCAD 2000, AC1015): the plain-text drawing format that CAD, laser and
 * CNC software reads. Pure: outlines and text go in, a string comes out. `dxf-export.ts` collects
 * them from the document.
 *
 * One closed outline becomes one LWPOLYLINE. Curves are fitted with arcs (the polyline's
 * "bulges") instead of splines or many short lines: every reader has arcs, a cutter runs them
 * smoothly, and a rounded corner comes back as the true arc it was drawn as.
 *
 * Input is in world px with y down; the file is in real units with y up.
 */
import { at, deriv, dist, type Pt, type Seg } from './exact-boolean/cubic';
import type { HatchFamily } from './hatch';

export type DxfUnit = 'mm' | 'cm' | 'm' | 'in' | 'ft';
/** $INSUNITS codes. */
const INSUNITS: Record<DxfUnit, number> = { in: 1, ft: 2, mm: 4, cm: 5, m: 6 };

export interface DxfContour { segs: Seg[]; closed: boolean }
export interface DxfShape { kind: 'path'; layer: string; color: string; contours: DxfContour[] }
export interface DxfText {
    kind: 'text'; layer: string; color: string; text: string;
    /** On the baseline, at the left, middle or right end. */
    at: Pt; align: 'left' | 'center' | 'right';
    /** Font size in world px, and the baseline's direction in radians (y down). */
    size: number; angle: number;
    /** Its length in world px, for programs that place every text by its left end. */
    width?: number;
}
/** An area filled with lines. */
export interface DxfHatch { kind: 'hatch'; layer: string; color: string; name: string; contours: DxfContour[]; families: HatchFamily[] }
export type DxfItem = DxfShape | DxfText | DxfHatch;

export interface DxfOptions {
    unit: DxfUnit;
    /** One world px in `unit`. */
    perPx: number;
    /** How far, in world px, an arc may stray from the curve it stands for. */
    tolerance?: number;
}

/** 0.01 mm on the page: finer than any cutter. */
const TOLERANCE = 0.04;
/** A capital letter's height as a share of the font size. DXF measures text by its capitals. */
const CAP_HEIGHT = 0.71;

// ─── Curves to arcs ─────────────────────────────────────────

/** A polyline vertex; `bulge` is tan(¼ of the angle turned) up to the next one, positive anticlockwise. */
export interface Vertex { x: number; y: number; bulge: number }

const cross = (a: Pt, b: Pt) => a.x * b.y - a.y * b.x;
const dot = (a: Pt, b: Pt) => a.x * b.x + a.y * b.y;
const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
const unitVec = (v: Pt): Pt => { const l = Math.hypot(v.x, v.y) || 1; return { x: v.x / l, y: v.y / l }; };

/** Direction of travel at `t`, also where a handle has no length. `into` looks back from `t`. */
function tangent(s: Seg, t: number, into: boolean): Pt {
    const d = deriv(s, t);
    if (Math.hypot(d.x, d.y) > 1e-9) return unitVec(d);
    const e = 1e-3;
    return unitVec(into ? sub(at(s, t), at(s, t - e)) : sub(at(s, t + e), at(s, t)));
}

/** The bulge of the arc that leaves `a` along `dir` and ends at `b`. */
const bulgeFrom = (a: Pt, dir: Pt, b: Pt): number => {
    const c = sub(b, a);
    return Math.tan(Math.atan2(cross(dir, c), dot(dir, c)) / 2);
};

export function arcOf(a: Pt, b: Pt, bulge: number): { c: Pt; r: number } {
    // r = chord · (1 + b²) / 4b, signed, so the centre falls on the correct side.
    const k = (1 - bulge * bulge) / (4 * bulge);
    const c = { x: (a.x + b.x) / 2 - (b.y - a.y) * k, y: (a.y + b.y) / 2 + (b.x - a.x) * k };
    return { c, r: dist(a, c) };
}

function offArc(p: Pt, a: Pt, b: Pt, bulge: number): number {
    if (Math.abs(bulge) < 1e-6) {
        const v = sub(b, a), l2 = dot(v, v) || 1, t = Math.max(0, Math.min(1, dot(sub(p, a), v) / l2));
        return dist(p, { x: a.x + v.x * t, y: a.y + v.y * t });
    }
    const { c, r } = arcOf(a, b, bulge);
    return Math.abs(dist(p, c) - r);
}

/** Two arcs that leave `a` along `da`, meet smoothly, and reach `b` along `db`; null if there are none. */
function biarc(a: Pt, da: Pt, b: Pt, db: Pt): { m: Pt; b1: number; b2: number } | null {
    const v = sub(b, a), t = { x: da.x + db.x, y: da.y + db.y };
    const vt = dot(v, t), k = 2 * (1 - dot(da, db)), vv = dot(v, v);
    const d = k < 1e-12 ? vv / (2 * vt) : (-vt + Math.sqrt(vt * vt + k * vv)) / k;
    if (!Number.isFinite(d) || d <= 0) return null;
    const m = { x: (a.x + b.x + d * (da.x - db.x)) / 2, y: (a.y + b.y + d * (da.y - db.y)) / 2 };
    const b1 = bulgeFrom(a, da, m);
    // The second arc read backwards: it leaves `b` against `db`.
    const b2 = -bulgeFrom(b, { x: -db.x, y: -db.y }, m);
    return Number.isFinite(b1) && Number.isFinite(b2) ? { m, b1, b2 } : null;
}

function curveToArcs(s: Seg, t0: number, t1: number, tol: number, depth: number, out: Vertex[]): void {
    const a = at(s, t0), b = at(s, t1);
    const da = tangent(s, t0, false), db = tangent(s, t1, true);
    // A piece that turns past a right angle can fool the samples below, so it is always split.
    if (dot(da, db) > -0.05) {
        const arc = biarc(a, da, b, db);
        if (arc) {
            let worst = 0;
            for (let i = 1; i < 12; i++) {
                const p = at(s, t0 + (t1 - t0) * i / 12);
                worst = Math.max(worst, Math.min(offArc(p, a, arc.m, arc.b1), offArc(p, arc.m, b, arc.b2)));
            }
            if (worst <= tol) {
                // Both halves on one circle: write it as one arc.
                const whole = bulgeFrom(a, da, b);
                if (Math.abs(whole) > 1e-6 && offArc(arc.m, a, b, whole) < tol / 10 && Math.sign(arc.b1) === Math.sign(arc.b2)) out.push({ ...a, bulge: whole });
                else out.push({ ...a, bulge: arc.b1 }, { ...arc.m, bulge: arc.b2 });
                return;
            }
        }
    }
    if (depth <= 0 || dist(a, b) < tol / 10 && depth < 8) { out.push({ ...a, bulge: 0 }); return; }
    const mid = (t0 + t1) / 2;
    curveToArcs(s, t0, mid, tol, depth - 1, out);
    curveToArcs(s, mid, t1, tol, depth - 1, out);
}

/** Handles that lie on the chord, in order: a straight line written as a curve. */
export function straight(s: Seg): boolean {
    if (s.line) return true;
    const v = sub(s.p3, s.p0), l = Math.hypot(v.x, v.y);
    if (l < 1e-9) return false;
    const u = { x: v.x / l, y: v.y / l };
    return [s.p1, s.p2].every(p => { const w = sub(p, s.p0), t = dot(w, u); return Math.abs(cross(u, w)) < 1e-6 && t > -1e-6 && t < l + 1e-6; });
}

/** A contour as polyline vertices. A closed one does not repeat its first point. */
export function contourVertices(c: DxfContour, tolerance = TOLERANCE): { vertices: Vertex[]; closed: boolean } {
    const segs = c.segs.filter(s => !(dist(s.p0, s.p3) < 1e-9 && straight({ ...s, line: true }) && s.line));
    const vertices: Vertex[] = [];
    if (!segs.length) return { vertices, closed: false };
    for (const s of segs) {
        if (straight(s)) vertices.push({ x: s.p0.x, y: s.p0.y, bulge: 0 });
        else curveToArcs(s, 0, 1, tolerance, 14, vertices);
    }
    const end = segs[segs.length - 1].p3, joined = dist(end, segs[0].p0) < 1e-6;
    if (!joined) vertices.push({ x: end.x, y: end.y, bulge: 0 });
    return { vertices, closed: joined || c.closed };
}

/** The circle that closed `vertices` go once around, or null. */
function wholeCircle(vertices: Vertex[], tol: number): { c: Pt; r: number } | null {
    if (vertices.length < 2 || vertices.some(v => Math.abs(v.bulge) < 1e-6)) return null;
    const turn = vertices.reduce((s, v) => s + 4 * Math.atan(v.bulge), 0);
    if (Math.abs(Math.abs(turn) - 2 * Math.PI) > 1e-2) return null;
    const arcs = vertices.map((v, i) => arcOf(v, vertices[(i + 1) % vertices.length], v.bulge));
    const c = { x: arcs.reduce((s, a) => s + a.c.x, 0) / arcs.length, y: arcs.reduce((s, a) => s + a.c.y, 0) / arcs.length };
    const r = arcs.reduce((s, a) => s + a.r, 0) / arcs.length;
    return arcs.every(a => dist(a.c, c) < tol && Math.abs(a.r - r) < tol) ? { c, r } : null;
}

// ─── Colours and names ──────────────────────────────────────

/** AutoCAD's 255 numbered colours, the only ones this version of the format has. */
const ACI: [number, number, number][] = (() => {
    const out: [number, number, number][] = [[0, 0, 0], [255, 0, 0], [255, 255, 0], [0, 255, 0], [0, 255, 255], [0, 0, 255], [255, 0, 255], [255, 255, 255], [128, 128, 128], [192, 192, 192]];
    const shades = [255, 165, 127, 76, 38];
    for (let i = 10; i < 250; i++) {
        const v = shades[(i % 10) >> 1], low = i % 2 ? v / 2 : 0, h = Math.floor(i / 10 - 1) / 4;
        const x = 1 - Math.abs((h % 2) - 1), up = (f: number) => Math.floor(low + (v - low) * f);
        const [r, g, b] = [[1, x, 0], [x, 1, 0], [0, 1, x], [0, x, 1], [x, 0, 1], [1, 0, x]][Math.floor(h) % 6];
        out.push([up(r), up(g), up(b)]);
    }
    for (const g of [51, 91, 132, 173, 214, 255]) out.push([g, g, g]);
    return out;
})();

/** The nearest numbered colour to `#rrggbb`. Black and white are both 7, which CAD draws against its background. */
export function nearestAci(hex: string): number {
    const m = /^#?([0-9a-f]{6})/i.exec(hex);
    if (!m) return 7;
    const n = parseInt(m[1], 16), rgb = [n >> 16, (n >> 8) & 255, n & 255];
    if (Math.max(...rgb) < 40 || Math.min(...rgb) > 240) return 7;
    let best = 7, bd = Infinity;
    for (let i = 1; i < ACI.length; i++) {
        const d = (ACI[i][0] - rgb[0]) ** 2 + (ACI[i][1] - rgb[1]) ** 2 + (ACI[i][2] - rgb[2]) ** 2;
        if (d < bd) { bd = d; best = i; }
    }
    return best;
}

/** The file is ASCII; anything else is written as \U+XXXX, which CAD programs turn back. */
const ascii = (s: string): string => Array.from(s).map(ch => {
    const c = ch.codePointAt(0)!;
    if (c < 32) return ' ';
    if (c < 127) return ch;
    return c > 0xffff ? '?' : `\\U+${c.toString(16).toUpperCase().padStart(4, '0')}`;
}).join('');

/** `%%` and `^` start control codes in DXF text. */
const textValue = (s: string): string => ascii(s.replace(/%%/g, '%%%%%%').replace(/\^/g, '^ '));

/** Characters a layer name may not hold become `_`; an empty name becomes the default layer. */
export const layerName = (s: string): string => ascii(s.replace(/[<>/\\":;?*|=`,]/g, '_').trim().slice(0, 80)) || '0';

// ─── The file ───────────────────────────────────────────────

const num = (v: number): string => { const s = v.toFixed(6).replace(/\.?0+$/, ''); return s === '-0' || s === '' ? '0' : s; };

export function writeDxf(items: readonly DxfItem[], opts: DxfOptions): string {
    const k = opts.perPx, tol = opts.tolerance ?? TOLERANCE;

    // Fit first: the size of the drawing decides where its bottom left corner, 0,0, is.
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const grow = (x: number, y: number) => { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); };
    const shapes = items.map(item => {
        if (item.kind === 'text') { grow(item.at.x, item.at.y); return null; }
        return item.contours.map(c => {
            const { vertices, closed } = contourVertices(c, tol);
            for (const s of c.segs) for (let i = 0; i <= 8; i++) { const p = at(s, i / 8); grow(p.x, p.y); }
            return { vertices, closed, circle: closed ? wholeCircle(vertices, tol) : null };
        });
    });
    if (minX === Infinity) { minX = minY = maxX = maxY = 0; }
    const X = (x: number) => num((x - minX) * k), Y = (y: number) => num((maxY - y) * k);
    const W = (maxX - minX) * k, H = (maxY - minY) * k;

    const out: string[] = [];
    const put = (...pairs: (string | number)[]) => { for (let i = 0; i < pairs.length; i += 2) out.push(String(pairs[i]), String(pairs[i + 1])); };
    let next = 0x30;
    const handle = () => (next++).toString(16).toUpperCase();
    // Fixed handles for the parts every file has.
    const MODEL = '1F', PAPER = '1B', ROOT = 'C', GROUPS = 'D';

    const layers = new Map<string, string>([['0', '0']]);
    for (const i of items) { const n = layerName(i.layer); if (!layers.has(n.toUpperCase())) layers.set(n.toUpperCase(), n); }
    const layer = (n: string) => layers.get(layerName(n).toUpperCase())!; // names ignore case

    // Entities first, into their own list, so the header can give the next free handle.
    const entity = (type: string, item: DxfItem) => put(0, type, 5, handle(), 330, MODEL, 100, 'AcDbEntity', 8, layer(item.layer), 62, nearestAci(item.color));
    items.forEach((item, i) => {
        if (item.kind === 'text') {
            const text = textValue(item.text.replace(/\u00A0/g, ' ')).trimEnd();
            if (!text.trim()) return;
            const deg = ((-item.angle * 180 / Math.PI) % 360 + 360) % 360;
            const back = item.align === 'left' ? 0 : (item.width ?? 0) * (item.align === 'center' ? 0.5 : 1);
            entity('TEXT', item);
            put(100, 'AcDbText', 10, X(item.at.x - Math.cos(item.angle) * back), 20, Y(item.at.y - Math.sin(item.angle) * back), 30, 0, 40, num(item.size * CAP_HEIGHT * k), 1, text, 50, num(deg), 7, 'Standard');
            if (item.align !== 'left') put(72, item.align === 'center' ? 1 : 2, 11, X(item.at.x), 21, Y(item.at.y), 31, 0);
            put(100, 'AcDbText');
            return;
        }
        if (item.kind === 'hatch') {
            const rings = shapes[i]!.filter(r => r.vertices.length >= 2);
            if (!rings.length || !item.families.length) return;
            entity('HATCH', item);
            // Elevation, direction, name; not solid; no link to the outline; then the edges.
            put(100, 'AcDbHatch', 10, 0, 20, 0, 30, 0, 210, 0, 220, 0, 230, 1, 2, ascii(item.name.toUpperCase()), 70, 0, 71, 0, 91, rings.length);
            for (const { vertices } of rings) {
                put(92, 3, 72, 1, 73, 1, 93, vertices.length);
                for (const v of vertices) put(10, X(v.x), 20, Y(v.y), 42, num(-v.bulge));
                put(97, 0);
            }
            // The line families hold their final size and turn, so angle and scale stay 0 and 1.
            put(75, 0, 76, 2, 52, 0, 41, 1, 77, 0, 78, item.families.length);
            for (const f of item.families) {
                put(53, num(((-Math.atan2(f.dy, f.dx) * 180 / Math.PI) % 360 + 360) % 360), 43, X(f.x), 44, Y(f.y), 45, num(f.sx * k), 46, num(-f.sy * k));
                if (f.gap) put(79, 2, 49, num(f.dash * k), 49, num(-f.gap * k)); else put(79, 0);
            }
            put(98, 0);
            return;
        }
        for (const { vertices, closed, circle } of shapes[i]!) {
            if (circle) {
                entity('CIRCLE', item);
                put(100, 'AcDbCircle', 10, X(circle.c.x), 20, Y(circle.c.y), 30, 0, 40, num(circle.r * k));
            } else if (vertices.length === 2 && !closed && !vertices[0].bulge) {
                entity('LINE', item);
                put(100, 'AcDbLine', 10, X(vertices[0].x), 20, Y(vertices[0].y), 30, 0, 11, X(vertices[1].x), 21, Y(vertices[1].y), 31, 0);
            } else if (vertices.length >= 2) {
                entity('LWPOLYLINE', item);
                put(100, 'AcDbPolyline', 90, vertices.length, 70, closed ? 1 : 0, 43, 0);
                for (const v of vertices) {
                    put(10, X(v.x), 20, Y(v.y));
                    if (Math.abs(v.bulge) > 1e-9) put(42, num(-v.bulge)); // y up turns anticlockwise around
                }
            }
        }
    });
    const entities = out.splice(0);

    const table = (name: string, h: string, records: (() => void)[]) => {
        put(0, 'TABLE', 2, name, 5, h, 330, 0, 100, 'AcDbSymbolTable', 70, records.length);
        records.forEach(r => r());
        put(0, 'ENDTAB');
    };
    const record = (type: string, h: string, owner: string, sub: string, name: string, flags = 0) => {
        put(0, type, type === 'DIMSTYLE' ? 105 : 5, h, 330, owner, 100, 'AcDbSymbolTableRecord', 100, sub, 2, name);
        if (type !== 'BLOCK_RECORD') put(70, flags);
    };

    put(0, 'SECTION', 2, 'TABLES');
    table('VPORT', '8', [() => {
        record('VPORT', '29', '8', 'AcDbViewportTableRecord', '*Active');
        put(10, 0, 20, 0, 11, 1, 21, 1, 12, num(W / 2), 22, num(H / 2), 13, 0, 23, 0, 14, 1, 24, 1, 15, 1, 25, 1,
            16, 0, 26, 0, 36, 1, 17, 0, 27, 0, 37, 0, 40, num(Math.max(H, W / 1.6, 1e-3) * 1.1), 41, 1.6, 42, 50,
            43, 0, 44, 0, 50, 0, 51, 0, 71, 0, 72, 100, 73, 1, 74, 3, 75, 0, 76, 0, 77, 0, 78, 0);
    }]);
    table('LTYPE', '5', (['ByBlock', 'ByLayer', 'Continuous'] as const).map((n, i) => () => {
        record('LTYPE', ['14', '15', '16'][i], '5', 'AcDbLinetypeTableRecord', n);
        put(3, n === 'Continuous' ? 'Solid line' : '', 72, 65, 73, 0, 40, 0);
    }));
    table('LAYER', '2', [...layers.values()].map((n, i) => () => {
        record('LAYER', i ? handle() : '10', '2', 'AcDbLayerTableRecord', n);
        put(62, 7, 6, 'Continuous', 390, 'F');
    }));
    table('STYLE', '3', [() => {
        record('STYLE', '11', '3', 'AcDbTextStyleTableRecord', 'Standard');
        put(40, 0, 41, 1, 50, 0, 71, 0, 42, 2.5, 3, 'arial.ttf', 4, '');
    }]);
    table('VIEW', '6', []);
    table('UCS', '7', []);
    table('APPID', '9', [() => record('APPID', '12', '9', 'AcDbRegAppTableRecord', 'ACAD')]);
    put(0, 'TABLE', 2, 'DIMSTYLE', 5, 'A', 330, 0, 100, 'AcDbSymbolTable', 70, 1, 100, 'AcDbDimStyleTable');
    record('DIMSTYLE', '27', 'A', 'AcDbDimStyleTableRecord', 'Standard');
    put(0, 'ENDTAB');
    table('BLOCK_RECORD', '1', [
        () => { record('BLOCK_RECORD', MODEL, '1', 'AcDbBlockTableRecord', '*Model_Space'); put(340, '22'); },
        () => { record('BLOCK_RECORD', PAPER, '1', 'AcDbBlockTableRecord', '*Paper_Space'); put(340, '1E'); },
    ]);
    put(0, 'ENDSEC');

    put(0, 'SECTION', 2, 'BLOCKS');
    for (const [owner, name, begin, end, paper] of [[MODEL, '*Model_Space', '20', '21', 0], [PAPER, '*Paper_Space', '1C', '1D', 1]] as const) {
        const space = paper ? [67, 1] : [];
        put(0, 'BLOCK', 5, begin, 330, owner, 100, 'AcDbEntity', ...space, 8, 0, 100, 'AcDbBlockBegin', 2, name, 70, 0, 10, 0, 20, 0, 30, 0, 3, name, 1, '');
        put(0, 'ENDBLK', 5, end, 330, owner, 100, 'AcDbEntity', ...space, 8, 0, 100, 'AcDbBlockEnd');
    }
    put(0, 'ENDSEC');
    put(0, 'SECTION', 2, 'ENTITIES');
    for (const e of entities) out.push(e); // not spread: a big drawing would overflow the call
    put(0, 'ENDSEC');

    put(0, 'SECTION', 2, 'OBJECTS');
    const dict = (h: string, owner: string, entries: [string, string][]) =>
        put(0, 'DICTIONARY', 5, h, 330, owner, 100, 'AcDbDictionary', 281, 1, ...entries.flatMap(([n, t]) => [3, n, 350, t]));
    dict(ROOT, '0', [['ACAD_GROUP', GROUPS], ['ACAD_LAYOUT', '1A'], ['ACAD_PLOTSTYLENAME', 'E']]);
    dict(GROUPS, ROOT, []);
    dict('1A', ROOT, [['Layout1', '1E'], ['Model', '22']]);
    put(0, 'ACDBDICTIONARYWDFLT', 5, 'E', 330, ROOT, 100, 'AcDbDictionary', 281, 1, 3, 'Normal', 350, 'F', 100, 'AcDbDictionaryWithDefault', 340, 'F');
    put(0, 'ACDBPLACEHOLDER', 5, 'F', 330, 'E');
    for (const [h, name, order, block, flags] of [['1E', 'Layout1', 1, PAPER, 688], ['22', 'Model', 0, MODEL, 1712]] as const) {
        put(0, 'LAYOUT', 5, h, 330, '1A', 100, 'AcDbPlotSettings', 1, '', 2, 'none_device', 4, '', 6, '',
            40, 0, 41, 0, 42, 0, 43, 0, 44, 0, 45, 0, 46, 0, 47, 0, 48, 0, 49, 0, 140, 0, 141, 0, 142, 1, 143, 1,
            70, flags, 72, 0, 73, 0, 74, 5, 7, '', 75, 16, 147, 1, 148, 0, 149, 0,
            100, 'AcDbLayout', 1, name, 70, 1, 71, order, 10, 0, 20, 0, 11, 12, 21, 9, 12, 0, 22, 0, 32, 0,
            14, 0, 24, 0, 34, 0, 15, num(W), 25, num(H), 35, 0, 146, 0, 13, 0, 23, 0, 33, 0,
            16, 1, 26, 0, 36, 0, 17, 0, 27, 1, 37, 0, 76, 0, 330, block);
    }
    put(0, 'ENDSEC', 0, 'EOF');
    const body = out.splice(0);

    put(0, 'SECTION', 2, 'HEADER',
        9, '$ACADVER', 1, 'AC1015', 9, '$DWGCODEPAGE', 3, 'ANSI_1252',
        9, '$INSUNITS', 70, INSUNITS[opts.unit], 9, '$MEASUREMENT', 70, opts.unit === 'in' || opts.unit === 'ft' ? 0 : 1,
        9, '$EXTMIN', 10, 0, 20, 0, 30, 0, 9, '$EXTMAX', 10, num(W), 20, num(H), 30, 0,
        9, '$HANDSEED', 5, handle(), 0, 'ENDSEC', 0, 'SECTION', 2, 'CLASSES', 0, 'ENDSEC');
    return out.concat(body).join('\r\n') + '\r\n';
}
