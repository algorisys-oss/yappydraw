/**
 * Text-on-path presets: the path a text is set on when you pick Arch, Arch down, Wave or Circle.
 * Each is sized from the text's own width so the text fits with a little room, and returned as
 * Pen-path anchors (cubic handles) in the element's frame: x/y from the box's top-left.
 */
import type { DrawingElement, PathAnchor } from '../types';

export type TextPathPreset = 'arch' | 'archDown' | 'wave' | 'circle';
export const TEXT_PATH_PRESETS: TextPathPreset[] = ['arch', 'archDown', 'wave', 'circle'];
export const isTextPathPreset = (v: unknown): v is TextPathPreset => typeof v === 'string' && (TEXT_PATH_PRESETS as string[]).includes(v);

/** A plain text a preset can bend: one run of characters, nothing it would lose. */
export const isPresetableText = (e: DrawingElement) =>
    e.type === 'text' && !e.locked && !e.curvedText && !e.verticalText && !e.threadPrev && !e.threadNext
    && !(e.richText && e.richText.length) && !(e.charTransforms && e.charTransforms.length) && !!(e.text || '').trim();
/** A Type-on-Path object a preset made (and so can redraw or straighten). */
export const isPresetCarrier = (e: DrawingElement) => e.type === 'path' && !!e.typeOnPath && !e.locked && isTextPathPreset(e.textPathPreset);
/** Can a text-on-path preset do anything with this element? */
export const canTakeTextPathPreset = (e: DrawingElement | undefined): boolean => !!e && (isPresetableText(e) || isPresetCarrier(e));

export interface PresetPath {
    anchors: PathAnchor[];
    closed: boolean;
    width: number;
    height: number;
    /** Where the text goes: 0..1 along the path, its middle there (align 'center'). */
    offset: number;
}

/** The arcs span 140°: enough curve to read as an arch, flat enough that the end letters don't lie down. */
const ARC_SPAN = (140 * Math.PI) / 180;
/** Path length per px of text: a little room at each end. */
const ROOM = 1.15;

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * A circular arc from angle a0 to a1 (radians, screen coords: y down, so increasing angle runs
 * clockwise) as cubic segments of at most 90°, each with the standard 4/3·tan(φ/4) handles.
 */
function arcAnchors(cx: number, cy: number, r: number, a0: number, a1: number): PathAnchor[] {
    const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / (Math.PI / 2)));
    const step = (a1 - a0) / n;
    const k = (4 / 3) * Math.tan(step / 4) * r;
    const out: PathAnchor[] = [];
    for (let i = 0; i <= n; i++) {
        const a = a0 + step * i;
        const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
        // Tangent along increasing angle: (−sin, cos).
        const tx = -Math.sin(a), ty = Math.cos(a);
        const anchor: PathAnchor = { x, y, kind: 'smooth' };
        if (i > 0) { anchor.inX = -tx * k; anchor.inY = -ty * k; }
        if (i < n) { anchor.outX = tx * k; anchor.outY = ty * k; }
        out.push(anchor);
    }
    return out;
}

/** A smooth curve through `pts` (Catmull-Rom turned into cubic handles). */
function smoothThrough(pts: { x: number; y: number }[]): PathAnchor[] {
    return pts.map((p, i) => {
        const prev = pts[Math.max(0, i - 1)], next = pts[Math.min(pts.length - 1, i + 1)];
        const tx = (next.x - prev.x) / 6, ty = (next.y - prev.y) / 6;
        const a: PathAnchor = { x: p.x, y: p.y, kind: 'smooth' };
        if (i > 0) { a.inX = -tx; a.inY = -ty; }
        if (i < pts.length - 1) { a.outX = tx; a.outY = ty; }
        return a;
    });
}

/** Sample a cubic path finely enough for a bounding box. */
function bounds(anchors: PathAnchor[], closed: boolean): { minX: number; minY: number; maxX: number; maxY: number } {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const add = (x: number, y: number) => { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); };
    const seg = (a: PathAnchor, b: PathAnchor) => {
        const p1x = a.x + (a.outX ?? 0), p1y = a.y + (a.outY ?? 0), p2x = b.x + (b.inX ?? 0), p2y = b.y + (b.inY ?? 0);
        for (let i = 0; i <= 16; i++) {
            const t = i / 16, k = 1 - t;
            add(k * k * k * a.x + 3 * k * k * t * p1x + 3 * k * t * t * p2x + t * t * t * b.x,
                k * k * k * a.y + 3 * k * k * t * p1y + 3 * k * t * t * p2y + t * t * t * b.y);
        }
    };
    for (let i = 1; i < anchors.length; i++) seg(anchors[i - 1], anchors[i]);
    if (closed && anchors.length > 2) seg(anchors[anchors.length - 1], anchors[0]);
    return { minX, minY, maxX, maxY };
}

/**
 * The path for `preset`, for a text `textWidth` px wide at `fontSize`. Arch and Arch down are
 * circular arcs whose length is the text plus a little room; Wave is a gentle sine (one period per
 * ~9 font sizes) a little longer than the text; Circle is a ring with the text round its top third.
 */
export function presetPath(preset: TextPathPreset, textWidth: number, fontSize: number): PresetPath {
    const T = Math.max(fontSize * 2, textWidth) * ROOM;
    let anchors: PathAnchor[];
    let closed = false;
    switch (preset) {
        case 'arch': {
            // Over the top: from the left (180°+20°) clockwise through the top (270°).
            const r = T / ARC_SPAN, mid = -Math.PI / 2;
            anchors = arcAnchors(0, 0, r, mid - ARC_SPAN / 2, mid + ARC_SPAN / 2);
            break;
        }
        case 'archDown': {
            // A smile: from the left (160°) anticlockwise through the bottom (90°), still read left to right.
            const r = T / ARC_SPAN, mid = Math.PI / 2;
            anchors = arcAnchors(0, 0, r, mid + ARC_SPAN / 2, mid - ARC_SPAN / 2);
            break;
        }
        case 'wave': {
            // Gentle: one period per ~9 font sizes of text, a crest under half a letter high.
            // Tighter waves pile the letters up in the troughs (each sits on the inside of the bend).
            const amp = fontSize * 0.45, periods = Math.max(1, Math.round(T / (fontSize * 9))), n = 16 * periods;
            // The sine's length is more than its width; shrink the width so the text still fits.
            const w = T / (1 + (Math.PI * amp * periods / T) ** 2 * 0.9);
            const pts = Array.from({ length: n + 1 }, (_, i) => ({ x: (w * i) / n, y: -amp * Math.sin((2 * Math.PI * periods * i) / n) }));
            anchors = smoothThrough(pts);
            break;
        }
        case 'circle': {
            // The text covers about two thirds of the ring, centred at the top.
            const r = Math.max(fontSize, (T / 0.66) / (2 * Math.PI));
            const ring = arcAnchors(0, 0, r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI);
            // The last anchor repeats the first: drop it, and give the first its incoming handle
            // (the closing segment runs from the last anchor into it).
            anchors = ring.slice(0, -1);
            anchors[0] = { ...anchors[0], inX: ring[ring.length - 1].inX, inY: ring[ring.length - 1].inY };
            closed = true;
            break;
        }
    }
    const b = bounds(anchors, closed);
    const shifted = anchors.map(a => ({ ...a, x: round(a.x - b.minX), y: round(a.y - b.minY),
        ...(a.inX !== undefined ? { inX: round(a.inX), inY: round(a.inY!) } : {}),
        ...(a.outX !== undefined ? { outX: round(a.outX), outY: round(a.outY!) } : {}) }));
    return { anchors: shifted, closed, width: Math.max(1, b.maxX - b.minX), height: Math.max(1, b.maxY - b.minY), offset: closed ? 0 : 0.5 };
}
