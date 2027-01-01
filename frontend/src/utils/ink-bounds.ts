/**
 * Grows an export's crop box to what is really painted around it.
 *
 * `elementsBounds` works from each element's width and height, and much of what a shape draws can
 * lie outside those: a puzzle piece's tabs, a 3D block's depth, labels, text wider than its box. How
 * far differs by shape, size and render style, so no formula covers them all and exports cut them
 * off. This paints the surroundings of the box and looks.
 *
 * Only the surroundings are painted, only with elements near enough to reach them, and on a canvas
 * of a limited size, so a large drawing costs about the same as a small one.
 */
import type { DrawingElement } from '../types';
import { elementsBounds, type Bounds } from './element-bounds';

/** How far out to look, in world px. The next one is used when paint reaches the end of the last. */
const MARGINS = [256, 1024, 4096];
/** The most pixels in one look. A longer strip is painted smaller. */
const MAX_PIXELS = 4_000_000;
const MAX_EDGE = 8192;
/** Paint fainter than this is the tail of a blur, or the edge of an antialiased line. */
const MIN_ALPHA = 8;
/** Exports leave this much round the box, so less than this is not cut off. */
const SLACK = 2;

interface Region { x: number; y: number; w: number; h: number }

/** The surroundings of `b`: in one piece (the box included) when small, else as four strips. */
export function surroundings(b: Bounds, margin: number): Region[] {
    const w = b.maxX - b.minX, h = b.maxY - b.minY, W = w + margin * 2, H = h + margin * 2;
    const x = b.minX - margin, y = b.minY - margin;
    if (W * H <= MAX_PIXELS) return [{ x, y, w: W, h: H }];
    return [
        { x, y, w: W, h: margin }, { x, y: b.maxY, w: W, h: margin },
        { x, y: b.minY, w: margin, h }, { x: b.maxX, y: b.minY, w: margin, h },
    ];
}

/** The box of everything painted in `data`, in pixels, or null when it is empty. */
export function inkBox(data: Uint8ClampedArray, w: number, h: number): Bounds | null {
    const painted = (x: number, y: number) => data[(y * w + x) * 4 + 3] > MIN_ALPHA;
    const row = (y: number) => { for (let x = 0; x < w; x++) if (painted(x, y)) return true; return false; };
    let minY = 0, maxY = h - 1;
    while (minY < h && !row(minY)) minY++;
    if (minY === h) return null;
    while (!row(maxY)) maxY--;
    const column = (x: number) => { for (let y = minY; y <= maxY; y++) if (painted(x, y)) return true; return false; };
    let minX = 0, maxX = w - 1;
    while (!column(minX)) minX++;
    while (!column(maxX)) maxX--;
    return { minX, minY, maxX: maxX + 1, maxY: maxY + 1 };
}

type Paint = (ctx: CanvasRenderingContext2D, elements: DrawingElement[]) => void;

/** The world box of what `elements` paint in `r`, or null. */
function inkIn(r: Region, elements: DrawingElement[], paint: Paint): Bounds | null {
    const k = Math.min(1, Math.sqrt(MAX_PIXELS / (r.w * r.h)), MAX_EDGE / Math.max(r.w, r.h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil(r.w * k));
    canvas.height = Math.max(1, Math.ceil(r.h * k));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.scale(k, k);
    ctx.translate(-r.x, -r.y);
    paint(ctx, elements);
    const box = inkBox(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
    return box && { minX: r.x + box.minX / k, minY: r.y + box.minY / k, maxX: r.x + box.maxX / k, maxY: r.y + box.maxY / k };
}

/** `b`, grown on each side where `elements` paint past it. Never smaller than `b`. */
export function growToInk(b: Bounds, elements: DrawingElement[], paint: Paint): Bounds {
    if (typeof document === 'undefined' || !elements.length || !(b.maxX > b.minX || b.maxY > b.minY)) return b;
    const boxes = elements.map(el => elementsBounds([el]));
    let out = b;
    try {
        for (const margin of MARGINS) {
            out = { ...b };
            for (const r of surroundings(b, margin)) {
                const near = elements.filter((_, i) => {
                    const e = boxes[i], reach = Math.max(margin, e.maxX - e.minX, e.maxY - e.minY);
                    return e.maxX + reach > r.x && e.minX - reach < r.x + r.w && e.maxY + reach > r.y && e.minY - reach < r.y + r.h;
                });
                const ink = near.length ? inkIn(r, near, paint) : null;
                if (!ink) continue;
                if (b.minX - ink.minX > SLACK) out.minX = Math.min(out.minX, ink.minX);
                if (b.minY - ink.minY > SLACK) out.minY = Math.min(out.minY, ink.minY);
                if (ink.maxX - b.maxX > SLACK) out.maxX = Math.max(out.maxX, ink.maxX);
                if (ink.maxY - b.maxY > SLACK) out.maxY = Math.max(out.maxY, ink.maxY);
            }
            const far = Math.max(b.minX - out.minX, b.minY - out.minY, out.maxX - b.maxX, out.maxY - b.maxY);
            if (far < margin - SLACK) break;
        }
    } catch { return b; }   // a canvas that cannot be read back (an image from another site)
    return out;
}
