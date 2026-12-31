/**
 * Material hatches: brick, concrete, insulation and the other patterns drawings use to say what
 * an area is made of. Each one is a small list of lines on a repeating tile, and everything is
 * made from that list: the canvas tile, the SVG `<pattern>` and the DXF hatch.
 */
import type { HatchType, PatternFill, PatternType } from '../types';

type Line = readonly [x1: number, y1: number, x2: number, y2: number];
interface Motif {
    /** The tile, in whole steps. Whole numbers let `hatchFamilies` find exactly where a line repeats. */
    w: number; h: number;
    /** One step across and down, as a share of the pattern's spacing. */
    ux: number; uy: number;
    /** In steps. A line may run past the tile: it comes back in on the other side. */
    lines: readonly Line[];
    dots?: readonly (readonly [number, number])[];
}

/** Straight lines through a list of points. */
const chain = (...p: [number, number][]): Line[] => p.slice(1).map((b, i) => [p[i][0], p[i][1], b[0], b[1]]);
const ring = (...p: [number, number][]): Line[] => chain(...p, p[0]);

/** Bricks of 3 × 1, each row one step on from the last: every brick gives its top and left edge. */
const herringbone: Line[] = Array.from({ length: 6 }, (_, i): Line[] => [
    [i, i, i + 3, i], [i, i, i, i + 1],
    [i + 5, i, i + 6, i], [i + 5, i, i + 5, i + 3],
]).flat();

const HATCHES: Record<HatchType, Motif> = {
    section: { w: 1, h: 1, ux: Math.SQRT2, uy: Math.SQRT2, lines: [[0, 1, 1, 0]] },
    steel: { w: 4, h: 4, ux: Math.SQRT1_2, uy: Math.SQRT1_2, lines: [[0, 4, 4, 0], [1, 4, 5, 0]] },
    brick: { w: 6, h: 4, ux: 0.5, uy: 0.5, lines: [[0, 0, 6, 0], [0, 2, 6, 2], [0, 0, 0, 2], [3, 2, 3, 4]] },
    herringbone: { w: 6, h: 6, ux: 1, uy: 1, lines: herringbone },
    stone: {
        w: 16, h: 12, ux: 0.375, uy: 0.375,
        lines: [[0, 0, 16, 0], [0, 5, 10, 5], [10, 3, 16, 3], [0, 9, 16, 9], [4, 0, 4, 5], [10, 0, 10, 9], [13, 3, 13, 9], [7, 5, 7, 9], [2, 9, 2, 12], [8, 9, 8, 12], [14, 9, 14, 12]],
    },
    concrete: {
        w: 24, h: 24, ux: 0.25, uy: 0.25,
        lines: [...ring([3, 3], [7, 4], [4, 7]), ...ring([15, 6], [18, 3], [19, 7]), ...ring([9, 13], [13, 14], [10, 17]), ...ring([19, 16], [22, 18], [18, 20])],
        dots: [[11, 2], [22, 2], [10, 8], [1, 10], [15, 10], [21, 11], [5, 12], [17, 13], [2, 16], [6, 19], [14, 19], [10, 21], [2, 22], [22, 22], [16, 23]],
    },
    gravel: {
        w: 20, h: 20, ux: 0.25, uy: 0.25,
        lines: [
            ...ring([2, 1], [6, 1], [8, 4], [5, 7], [1, 5]), ...ring([11, 2], [15, 1], [18, 4], [16, 7], [12, 6]),
            ...ring([6, 9], [10, 8], [13, 11], [10, 14], [6, 13]), ...ring([15, 10], [19, 9], [21, 12], [18, 15], [15, 13]),
            ...ring([1, 15], [5, 15], [6, 18], [3, 19]), ...ring([10, 16], [14, 16], [15, 19], [11, 19]),
        ],
    },
    sand: {
        w: 12, h: 12, ux: 0.4, uy: 0.4, lines: [],
        dots: [[1, 1], [5, 0], [9, 2], [3, 3], [7, 4], [11, 5], [1, 6], [5, 7], [9, 8], [3, 9], [7, 10], [11, 10], [0, 11]],
    },
    earth: {
        w: 8, h: 8, ux: 0.5, uy: 0.5,
        lines: [1, 2, 3].flatMap((i): Line[] => [[0, i, 4, i], [4 + i, 0, 4 + i, 4], [i, 4, i, 8], [4, 4 + i, 8, 4 + i]]),
    },
    insulation: { w: 8, h: 12, ux: 0.25, uy: 0.25, lines: chain([0, 3], [0, 9], [1, 11], [3, 11], [4, 9], [4, 3], [5, 1], [7, 1], [8, 3]) },
    foam: { w: 2, h: 6, ux: Math.sqrt(3) / 2, uy: 0.5, lines: [[0, 1, 1, 0], [1, 0, 2, 1], [0, 1, 0, 3], [1, 4, 1, 6], [0, 3, 1, 4], [1, 4, 2, 3]] },
    wood: {
        w: 24, h: 6, ux: 0.5, uy: 0.5,
        lines: [[0, 0, 17, 0], [19, 0, 22, 0], [5, 1, 25, 1], [2, 2, 12, 2], [14, 2, 23, 2], [9, 3, 30, 3], [1, 4, 6, 4], [8, 4, 21, 4], [3, 5, 24, 5]],
    },
};

/** The plain motifs that are lines too, for the DXF. */
const PLAIN: Partial<Record<PatternType, Motif>> = {
    stripes: { w: 1, h: 1, ux: 1, uy: 1, lines: [[0, 0, 1, 0]] },
    grid: { w: 1, h: 1, ux: 1, uy: 1, lines: [[0, 0, 1, 0], [0, 0, 0, 1]] },
    crosshatch: { w: 1, h: 1, ux: 1, uy: 1, lines: [[0, 0, 1, 1], [0, 1, 1, 0]] },
    dots: { w: 2, h: 2, ux: 0.5, uy: 0.5, lines: [], dots: [[1, 1]] },
};

export const HATCH_TYPES = Object.keys(HATCHES) as HatchType[];
export const isHatch = (t: string): t is HatchType => Object.hasOwn(HATCHES, t);

const spacingOf = (p: PatternFill) => Math.max(2, (p.spacing ?? 12) * Math.max(0.1, Math.min(8, p.scale ?? 1)));

export interface HatchTile { w: number; h: number; lineWidth: number; dotWidth: number; lines: Line[]; dots: [number, number][] }

/** One tile in px, with every line that shows in it, also those that come in from its neighbours. */
export function hatchTile(p: PatternFill): HatchTile | null {
    const m = isHatch(p.type) ? HATCHES[p.type] : null;
    if (!m) return null;
    const s = spacingOf(p), sx = m.ux * s, sy = m.uy * s, w = m.w * sx, h = m.h * sy;
    const lineWidth = Math.max(0.1, (p.strokeWidth ?? 1) * Math.max(0.1, Math.min(8, p.scale ?? 1))), dotWidth = lineWidth * 1.6;
    const lines: Line[] = [], dots: [number, number][] = [];
    const place = ([x1, y1, x2, y2]: Line, pad: number, add: (dx: number, dy: number) => void) => {
        const over = (lo: number, hi: number, size: number) => {
            const out: number[] = [];
            for (let i = Math.ceil((-pad - hi) / size); lo + i * size <= size + pad; i++) out.push(i * size);
            return out;
        };
        const ys = over(Math.min(y1, y2), Math.max(y1, y2), h);
        for (const dx of over(Math.min(x1, x2), Math.max(x1, x2), w)) for (const dy of ys) add(dx, dy);
    };
    for (const l of m.lines) {
        const [x1, y1, x2, y2] = [l[0] * sx, l[1] * sy, l[2] * sx, l[3] * sy];
        place([x1, y1, x2, y2], lineWidth, (dx, dy) => lines.push([x1 + dx, y1 + dy, x2 + dx, y2 + dy]));
    }
    for (const d of m.dots ?? []) {
        const x = d[0] * sx, y = d[1] * sy;
        place([x, y, x, y], dotWidth, (dx, dy) => dots.push([x + dx, y + dy]));
    }
    return { w, h, lineWidth, dotWidth, lines, dots };
}

// ─── Canvas ─────────────────────────────────────────────────

/** Tiles drawn for one zoom, newest last. The zoom changes all the time, so old ones are let go. */
const tiles = new Map<string, { pattern: CanvasPattern; pixels: number }>();
const MAX_SIDE = 2048, MAX_PIXELS = 8e6;
let kept = 0;

/**
 * The hatch as a canvas fill, sharp at `scale` device px per px. One small tile, whatever the size
 * of the area it fills, and it is kept: drawing the same hatch again costs one fill.
 */
export function hatchPaint(p: PatternFill, scale: number): CanvasPattern | null {
    const key = `${p.type}|${p.color}|${p.background}|${p.scale}|${p.spacing}|${p.strokeWidth}|${p.angle}|${scale.toFixed(4)}`;
    const old = tiles.get(key);
    if (old) { tiles.delete(key); tiles.set(key, old); return old.pattern; }
    const t = hatchTile(p);
    if (!t) return null;
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.min(MAX_SIDE, Math.ceil(t.w * scale)));
    cv.height = Math.max(1, Math.min(MAX_SIDE, Math.ceil(t.h * scale)));
    const ctx = cv.getContext('2d');
    if (!ctx) return null;
    if (p.background && p.background !== 'transparent') { ctx.fillStyle = p.background; ctx.fillRect(0, 0, cv.width, cv.height); }
    ctx.scale(cv.width / t.w, cv.height / t.h);
    ctx.strokeStyle = p.color || '#000000';
    ctx.lineCap = 'round';
    ctx.lineWidth = t.lineWidth;
    ctx.beginPath();
    for (const [x1, y1, x2, y2] of t.lines) { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }
    ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle;
    ctx.beginPath();
    for (const [x, y] of t.dots) { ctx.moveTo(x + t.dotWidth / 2, y); ctx.arc(x, y, t.dotWidth / 2, 0, Math.PI * 2); }
    ctx.fill();
    const pattern = ctx.createPattern(cv, 'repeat');
    if (!pattern) return null;
    pattern.setTransform(new DOMMatrix().rotate(p.angle ?? 0).scale(t.w / cv.width, t.h / cv.height));
    const pixels = cv.width * cv.height;
    tiles.set(key, { pattern, pixels });
    kept += pixels;
    for (const [k, v] of tiles) {
        if (kept <= MAX_PIXELS || k === key) break;
        tiles.delete(k);
        kept -= v.pixels;
    }
    return pattern;
}

// ─── SVG ────────────────────────────────────────────────────

const f = (n: number) => String(Math.round(n * 1000) / 1000);

/** Fills an SVG `<pattern>` with the hatch as real lines. Its background is `layHatchGrounds`'. */
export function hatchSvg(p: PatternFill, pat: Element): boolean {
    const t = hatchTile(p);
    if (!t) return false;
    pat.setAttribute('width', f(t.w));
    pat.setAttribute('height', f(t.h));
    const add = (tag: string, attrs: Record<string, string>) => {
        const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
        for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
        pat.appendChild(n);
    };
    const color = p.color || '#000000';
    if (t.lines.length) add('path', { d: t.lines.map(([a, b, c, d]) => `M${f(a)} ${f(b)}L${f(c)} ${f(d)}`).join(''), fill: 'none', stroke: color, 'stroke-width': f(t.lineWidth), 'stroke-linecap': 'round' });
    for (const [x, y] of t.dots) add('circle', { cx: f(x), cy: f(y), r: f(t.dotWidth / 2), fill: color });
    return true;
}

// ─── DXF ────────────────────────────────────────────────────

/** A set of equal, parallel, evenly spaced dashed lines, which is what a CAD hatch is made of. In px. */
export interface HatchFamily {
    /** Where one dash starts. */
    x: number; y: number;
    /** The dash itself, as a vector (or the line's direction, for a dot) and its length. */
    dx: number; dy: number; dash: number;
    /** From the end of a dash to the next on the same line. 0: the line has no gaps. */
    gap: number;
    /** From one line to the next one: where its dash starts, seen from this one's. */
    sx: number; sy: number;
}

const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : Math.abs(a);
/** s, t with m·t − n·s = 1, for m and n that share no factor. */
function neighbour(m: number, n: number): [number, number] {
    for (let s = 0; s <= Math.abs(m) + 1; s++) for (const v of [s, -s]) {
        if (m === 0) return [-n, 0];
        if ((1 + n * v) % m === 0) return [v, (1 + n * v) / m];
    }
    return [0, 0];
}

/** The pattern as CAD line families, about the pattern's own origin; empty for one that isn't made of lines. */
export function hatchFamilies(p: PatternFill): HatchFamily[] {
    const m = isHatch(p.type) ? HATCHES[p.type] : PLAIN[p.type];
    if (!m) return [];
    const s = spacingOf(p), a = (p.angle ?? 0) * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
    const turn = (x: number, y: number): [number, number] => { x *= m.ux * s; y *= m.uy * s; return [x * cos - y * sin, x * sin + y * cos]; };
    const family = ([x1, y1, x2, y2]: Line, dot: boolean): HatchFamily => {
        // The line meets itself again after m tiles across and n down, and its nearest neighbour is
        // the tile (s, t) with m·t − n·s = 1: no tile lies between the two.
        const p0 = (x2 - x1) * m.h, q0 = (y2 - y1) * m.w, g = gcd(p0, q0), i = p0 / g, j = q0 / g;
        const [u, v] = neighbour(i, j);
        const [x, y] = turn(x1, y1), [dx, dy] = turn(x2 - x1, y2 - y1), [sx, sy] = turn(u * m.w, v * m.h), [rx, ry] = turn(i * m.w, j * m.h);
        const dash = dot ? 0 : Math.hypot(dx, dy), gap = Math.hypot(rx, ry) - dash;
        return { x, y, dx, dy, dash, gap: gap < 1e-6 * s ? 0 : gap, sx, sy };
    };
    return [...m.lines.map(l => family(l, false)), ...(m.dots ?? []).map(([x, y]) => family([x, y, x + 1, y], true))];
}
