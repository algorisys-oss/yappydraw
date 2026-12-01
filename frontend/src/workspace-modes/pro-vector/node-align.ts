/**
 * Average and align ANCHOR POINTS (Node tool) — Illustrator's Object ▸ Path ▸ Average and
 * Inkscape's node align buttons. Pure: takes the elements and the picked anchors, returns each
 * touched element's new subpaths. Works in on-screen coordinates, so anchors of a rotated,
 * flipped or sheared path line up as you see them; each anchor's handles move with it.
 */
import { getPathSubpaths } from "../../utils/math/path-utils";
import type { DrawingElement, PathSubpath } from "../../types";
import { elementMatrix } from "./selection-math";

export type NodeAlignMode =
    | 'average-x'   // same X (line up down a vertical)
    | 'average-y'   // same Y (line up across a horizontal)
    | 'average'     // all to one point
    | 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom';

export interface NodeRef { id: string; sub: number; i: number }

type Pt = { x: number; y: number };

/** World point of an origin-relative point of `el`, through its render transform. */
function toWorld(el: DrawingElement, p: Pt): Pt {
    const m = elementMatrix(el as any);
    const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
    const dx = el.x + p.x - cx, dy = el.y + p.y - cy;
    return { x: cx + m.a * dx + m.c * dy, y: cy + m.b * dx + m.d * dy };
}

/** Origin-relative point of `el` for a world point (inverse of toWorld), or null if degenerate. */
function fromWorld(el: DrawingElement, w: Pt): Pt | null {
    const m = elementMatrix(el as any);
    const det = m.a * m.d - m.b * m.c;
    if (Math.abs(det) < 1e-12) return null;
    const cx = el.x + el.width / 2, cy = el.y + el.height / 2;
    const dx = w.x - cx, dy = w.y - cy;
    const lx = (m.d * dx - m.c * dy) / det, ly = (-m.b * dx + m.a * dy) / det;
    return { x: cx + lx - el.x, y: cy + ly - el.y };
}

/**
 * New subpaths for every element with a picked anchor, after lining the picked anchors up by
 * `mode`. Needs two or more anchors; anything that is not a path, or an index that does not
 * exist, is ignored. Returns an empty map when there is nothing to do.
 */
export function alignNodes(elements: DrawingElement[], nodes: NodeRef[], mode: NodeAlignMode): Map<string, PathSubpath[]> {
    const byId = new Map(elements.map(e => [e.id, e]));
    const picked: { node: NodeRef; el: DrawingElement; w: Pt }[] = [];
    const subsOf = new Map<string, PathSubpath[]>();
    const seen = new Set<string>();
    for (const n of nodes) {
        const k = `${n.id}:${n.sub}:${n.i}`;
        if (seen.has(k)) continue;
        seen.add(k);
        const el = byId.get(n.id);
        if (!el || el.type !== 'path') continue;
        if (!subsOf.has(el.id)) subsOf.set(el.id, getPathSubpaths(el).map(sp => ({ closed: sp.closed, anchors: sp.anchors.map(a => ({ ...a })) })));
        const a = subsOf.get(el.id)![n.sub]?.anchors[n.i];
        if (!a) continue;
        picked.push({ node: n, el, w: toWorld(el, a) });
    }
    if (picked.length < 2) return new Map();

    const xs = picked.map(p => p.w.x), ys = picked.map(p => p.w.y);
    const avg = (v: number[]) => v.reduce((s, n) => s + n, 0) / v.length;
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const target = (w: Pt): Pt => {
        switch (mode) {
            case 'average-x': return { x: avg(xs), y: w.y };
            case 'average-y': return { x: w.x, y: avg(ys) };
            case 'average': return { x: avg(xs), y: avg(ys) };
            case 'left': return { x: x0, y: w.y };
            case 'right': return { x: x1, y: w.y };
            case 'center': return { x: (x0 + x1) / 2, y: w.y };
            case 'top': return { x: w.x, y: y0 };
            case 'bottom': return { x: w.x, y: y1 };
            case 'middle': return { x: w.x, y: (y0 + y1) / 2 };
        }
    };

    const touched = new Set<string>();
    for (const p of picked) {
        const local = fromWorld(p.el, target(p.w));
        if (!local) continue;
        const a = subsOf.get(p.el.id)![p.node.sub].anchors[p.node.i];
        if (Math.abs(a.x - local.x) < 1e-9 && Math.abs(a.y - local.y) < 1e-9) continue;
        // Handles are stored relative to their anchor, so they move with it.
        a.x = local.x; a.y = local.y;
        touched.add(p.el.id);
    }
    const out = new Map<string, PathSubpath[]>();
    for (const id of touched) out.set(id, subsOf.get(id)!);
    return out;
}
