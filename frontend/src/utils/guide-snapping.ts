/**
 * guide-snapping — pull a moving bounding box onto ruler guides.
 *
 * Kept apart from utils/object-snapping.ts on purpose: that module has a WASM twin that must
 * produce identical results, and guides are not elements (no layer, no id in the element list).
 * The selection handler runs this after object snapping, on each axis object snapping left
 * alone, so an element edge still wins over a guide when both are in reach.
 */
import type { Guide } from '../types';

export interface GuideSnapResult {
    dx: number;
    dy: number;
    /** The guide positions snapped to, for drawing the feedback line. */
    x: number | null;
    y: number | null;
}

/**
 * `box` is the selection's bounds BEFORE the move; dx/dy the proposed move. Each axis tests the
 * box's near edge, centre and far edge against every guide on that axis and takes the closest
 * within `threshold` (world units).
 */
export function snapBoxToGuides(
    box: { minX: number; minY: number; maxX: number; maxY: number },
    dx: number,
    dy: number,
    guides: readonly Guide[],
    threshold: number,
    axes: { x: boolean; y: boolean } = { x: true, y: true },
): GuideSnapResult {
    const res: GuideSnapResult = { dx, dy, x: null, y: null };
    if (!guides.length || !(threshold > 0)) return res;
    const best = (lines: number[], axis: 'h' | 'v'): { d: number; at: number } | null => {
        let out: { d: number; at: number } | null = null;
        for (const g of guides) {
            if (g.axis !== axis || !Number.isFinite(g.pos)) continue;
            for (const l of lines) {
                const d = g.pos - l;
                if (Math.abs(d) <= threshold && (!out || Math.abs(d) < Math.abs(out.d))) out = { d, at: g.pos };
            }
        }
        return out;
    };
    if (axes.x) {
        const x0 = box.minX + dx, x1 = box.maxX + dx;
        const b = best([x0, (x0 + x1) / 2, x1], 'v');
        if (b) { res.dx = dx + b.d; res.x = b.at; }
    }
    if (axes.y) {
        const y0 = box.minY + dy, y1 = box.maxY + dy;
        const b = best([y0, (y0 + y1) / 2, y1], 'h');
        if (b) { res.dy = dy + b.d; res.y = b.at; }
    }
    return res;
}

/**
 * The guide on `axis` nearest to `value` within `threshold`, or null. `axis: 'v'` guides sit at an
 * x, `'h'` guides at a y. Used for single points (a drawing tool's point, a resize handle's edge).
 */
export function nearestGuide(
    value: number,
    axis: 'h' | 'v',
    guides: readonly Pick<Guide, 'axis' | 'pos'>[],
    threshold: number,
): number | null {
    if (!(threshold > 0) || !Number.isFinite(value)) return null;
    let at: number | null = null, bd = Infinity;
    for (const g of guides) {
        if (g.axis !== axis || !Number.isFinite(g.pos)) continue;
        const d = Math.abs(g.pos - value);
        if (d <= threshold && d < bd) { bd = d; at = g.pos; }
    }
    return at;
}

const LEFT = new Set(['tl', 'bl', 'lm']), RIGHT = new Set(['tr', 'br', 'rm']);
const TOP = new Set(['tl', 'tr', 'tm']), BOTTOM = new Set(['bl', 'br', 'bm']);

/**
 * A resize handle's drag, with the edge(s) it moves pulled onto ruler guides. `initial` is the box
 * before the drag, `dx`/`dy` the handle's movement; the dragged edge sits at its start plus that,
 * also when scaling from the centre (`computeResizeBox`). Each axis snaps on its own, so a corner
 * can land on two guides. `corners: false` leaves corner handles alone: a proportional corner
 * derives one axis from the other, and pulling both would bend the ratio.
 */
export function snapResizeToGuides(
    handle: string,
    initial: { x: number; y: number; width: number; height: number },
    dx: number,
    dy: number,
    guides: readonly Pick<Guide, 'axis' | 'pos'>[],
    threshold: number,
    corners = true,
): GuideSnapResult {
    const res: GuideSnapResult = { dx, dy, x: null, y: null };
    if (!guides.length) return res;
    const corner = handle.length === 2 && handle[1] !== 'm';
    if (corner && !corners) return res;
    const ex = LEFT.has(handle) ? initial.x : RIGHT.has(handle) ? initial.x + initial.width : null;
    const ey = TOP.has(handle) ? initial.y : BOTTOM.has(handle) ? initial.y + initial.height : null;
    if (ex !== null) {
        const at = nearestGuide(ex + dx, 'v', guides, threshold);
        if (at !== null) { res.dx = at - ex; res.x = at; }
    }
    if (ey !== null) {
        const at = nearestGuide(ey + dy, 'h', guides, threshold);
        if (at !== null) { res.dy = at - ey; res.y = at; }
    }
    return res;
}
