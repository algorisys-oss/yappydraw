/**
 * Live 3D Extrude effect (Illustrator's Effect ▸ 3D ▸ Extrude & Bevel — the "3D text" look).
 *
 * Renders an extruded **back face** + shaded **side walls** BEHIND the shape at draw time, so
 * the flat shape reads as a solid with depth. Non-destructive (`el.extrude`), re-editable, and
 * bakeable (`expandExtrude`). Works for any shape/text via its world outline polygons
 * (`elementToMultiPolygon`), and composes with both render styles — the extrusion body is a
 * shaded solid drawn straight to the canvas, while the shape's own front face still renders in
 * its sketch/architectural style on top.
 */
import type { DrawingElement } from "../types";
import { elementToMultiPolygon } from "./path-boolean";
import { parseHex, rgbToHex } from "./mesh-gradient";

export function hasExtrude(el: DrawingElement): boolean {
    return !!el.extrude && (el.extrude.depth || 0) > 0;
}

/** Darken a hex colour toward black by `amt` (0..1). Non-hex input falls back to a grey. */
function darken(color: string | undefined, amt: number): string {
    if (!color || color === 'transparent' || color[0] !== '#') {
        const g = Math.round(150 * (1 - amt));
        return rgbToHex(g, g, g);
    }
    try {
        const { r, g, b } = parseHex(color);
        const f = Math.max(0, 1 - amt);
        return rgbToHex(r * f, g * f, b * f);
    } catch {
        return '#777777';
    }
}

/** The colour the extrusion body is shaded from (the shape's fill, else stroke, else grey). */
function baseColor(el: DrawingElement): string {
    if (el.backgroundColor && el.backgroundColor !== 'transparent') return el.backgroundColor;
    if (el.strokeColor && el.strokeColor !== 'transparent') return el.strokeColor;
    return '#888888';
}

/**
 * Draw the 3D body (back face + side walls) for an extruded element. Call in WORLD space
 * (the element render loop's ctx) BEFORE the element's own front face is drawn on top.
 */
export function renderExtrudeBody(ctx: CanvasRenderingContext2D, el: DrawingElement): void {
    const ex = el.extrude;
    if (!ex || !(ex.depth > 0)) return;
    const polys = elementToMultiPolygon(el);
    if (!polys.length) return;

    const rad = (ex.angle || 0) * Math.PI / 180;
    const dx = Math.cos(rad) * ex.depth, dy = Math.sin(rad) * ex.depth;
    const base = baseColor(el);
    const shade = ex.shade ?? 0.35;
    const wallCol = darken(base, shade);
    const backCol = darken(base, Math.min(0.75, shade * 1.7));

    ctx.save();
    ctx.globalAlpha *= (el.opacity ?? 100) / 100;

    // 1) Back face — the outline shifted by the depth vector (furthest from viewer).
    ctx.fillStyle = backCol;
    ctx.beginPath();
    for (const poly of polys) for (const ring of poly) {
        if (ring.length < 2) continue;
        ctx.moveTo(ring[0][0] + dx, ring[0][1] + dy);
        for (let i = 1; i < ring.length; i++) ctx.lineTo(ring[i][0] + dx, ring[i][1] + dy);
        ctx.closePath();
    }
    ctx.fill('evenodd');

    // 2) Side walls — a quad per edge from the front outline to the back outline. One path,
    //    nonzero winding, so overlapping quads on concave outlines still fill solid.
    ctx.fillStyle = wallCol;
    ctx.beginPath();
    for (const poly of polys) for (const ring of poly) {
        const n = ring.length;
        for (let i = 0; i < n; i++) {
            const a = ring[i], b = ring[(i + 1) % n];
            ctx.moveTo(a[0], a[1]);
            ctx.lineTo(b[0], b[1]);
            ctx.lineTo(b[0] + dx, b[1] + dy);
            ctx.lineTo(a[0] + dx, a[1] + dy);
            ctx.closePath();
        }
    }
    ctx.fill();
    ctx.restore();
    // The element's own front face renders on top via the normal path.
}
