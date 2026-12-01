/**
 * Freeform gradient — Illustrator's Freeform Gradient ("points" mode): colour points placed
 * anywhere on a shape, blended smoothly across it.
 *
 * Points live in the element's box, normalised 0..1. The blend is Shepard's inverse-distance
 * weighting (power 2), measured in the box's real proportions so a wide shape does not blend
 * sideways faster than down. It passes exactly through every point's colour; a point's
 * `spread` (default 1) scales its reach — larger spreads further.
 *
 * Rendering follows the mesh gradient: rasterised to a small offscreen canvas and drawn
 * clipped to the shape, so both render styles, PNG, SVG (as a pattern image) and the player
 * share one path.
 */
import type { FreeformGradient } from "../types";
import { parseHex, rgbToHex, type RGB } from "./mesh-gradient";

export const MAX_FREEFORM_POINTS = 32;

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const validPoint = (p: any) => p && Number.isFinite(p.x) && Number.isFinite(p.y) && typeof p.color === 'string';

export function isValidFreeform(g: unknown): g is FreeformGradient {
    const pts = (g as any)?.points;
    return Array.isArray(pts) && pts.length >= 1 && pts.length <= MAX_FREEFORM_POINTS && pts.every(validPoint);
}

/** A starting gradient: four points around the base colour, lighter top-left to darker bottom-right. */
export function defaultFreeform(base = '#3b82f6'): FreeformGradient {
    const c = parseHex(base);
    const mix = (t: number, to: number) => rgbToHex(c.r + (to - c.r) * t, c.g + (to - c.g) * t, c.b + (to - c.b) * t);
    return {
        points: [
            { x: 0.2, y: 0.2, color: mix(0.6, 255) },
            { x: 0.8, y: 0.25, color: rgbToHex(c.r, c.g, c.b) },
            { x: 0.25, y: 0.8, color: mix(0.3, 255) },
            { x: 0.8, y: 0.8, color: mix(0.45, 0) },
        ],
    };
}

/**
 * The blended colour at (u, v) in the box (0..1). `aspect` = width / height, so distances are
 * measured in the shape's real proportions.
 */
export function freeformColorAt(g: FreeformGradient, u: number, v: number, aspect = 1): RGB {
    const pts = g.points;
    const ax = aspect >= 1 ? 1 : aspect, ay = aspect >= 1 ? 1 / aspect : 1;
    let r = 0, gg = 0, b = 0, wsum = 0;
    for (const p of pts) {
        const spread = Number.isFinite(p.spread) && (p.spread as number) > 0 ? (p.spread as number) : 1;
        const dx = (u - p.x) * ax, dy = (v - p.y) * ay;
        const d2 = (dx * dx + dy * dy) / (spread * spread);
        const c = parseHex(p.color);
        if (d2 < 1e-12) return c;            // exactly on a point: its own colour
        const w = 1 / d2;                     // Shepard, power 2
        r += c.r * w; gg += c.g * w; b += c.b * w; wsum += w;
    }
    if (!(wsum > 0)) return { r: 128, g: 128, b: 128 };
    return { r: r / wsum, g: gg / wsum, b: b / wsum };
}

const _cache = new Map<string, HTMLCanvasElement>();
const CACHE_MAX = 40;

/** Rasterise into a `w × h` offscreen canvas (opaque RGB), or null when it cannot. */
export function rasterizeFreeform(g: FreeformGradient, w: number, h: number): HTMLCanvasElement | null {
    if (!isValidFreeform(g) || typeof document === 'undefined') return null;
    const W = Math.max(1, Math.min(512, Math.round(w)));
    const H = Math.max(1, Math.min(512, Math.round(h)));
    const key = `${W}x${H}|${g.points.map(p => `${p.x.toFixed(4)},${p.y.toFixed(4)},${p.color},${p.spread ?? 1}`).join(';')}`;
    const hit = _cache.get(key);
    if (hit) { _cache.delete(key); _cache.set(key, hit); return hit; }

    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const img = ctx.createImageData(W, H);
    const aspect = W / H;
    for (let y = 0; y < H; y++) {
        const v = H > 1 ? y / (H - 1) : 0.5;
        for (let x = 0; x < W; x++) {
            const u = W > 1 ? x / (W - 1) : 0.5;
            const c = freeformColorAt(g, u, v, aspect);
            const i = (y * W + x) * 4;
            img.data[i] = c.r; img.data[i + 1] = c.g; img.data[i + 2] = c.b; img.data[i + 3] = 255;
        }
    }
    ctx.putImageData(img, 0, 0);
    _cache.set(key, canvas);
    if (_cache.size > CACHE_MAX) _cache.delete(_cache.keys().next().value as string);
    return canvas;
}

/** Normalise a point for storage: position clamped into the box, spread kept sane. */
export function cleanPoint(p: { x: number; y: number; color: string; spread?: number }) {
    const out: { x: number; y: number; color: string; spread?: number } = { x: clamp01(p.x), y: clamp01(p.y), color: p.color };
    if (Number.isFinite(p.spread) && p.spread !== 1) out.spread = Math.max(0.1, Math.min(4, p.spread as number));
    return out;
}
