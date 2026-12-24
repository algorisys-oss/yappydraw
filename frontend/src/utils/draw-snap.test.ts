import { describe, it, expect } from "bun:test";
import type { DrawingElement } from "../types";
import { buildDrawSnapScene, findDrawSnap } from "./draw-snap";
import { elementContours } from "./exact-boolean/source";
import { at, nearestT } from "./exact-boolean/cubic";

/** Distance from p to the element's outline as built (circles are four cubics). */
function offOutline(el: DrawingElement, p: { x: number; y: number }): number {
    let best = Infinity;
    for (const c of elementContours(el)) for (const s of c) for (let k = 0; k <= 8; k++) {
        const q = at(s, nearestT(s, p, k / 8));
        best = Math.min(best, Math.hypot(q.x - p.x, q.y - p.y));
    }
    return best;
}
/** A cubic circle is off a true circle by up to 0.027% of its radius: 0.0135 px at r = 50. */
const CUBIC_CIRCLE = 0.02;

const rect = (x: number, y: number, w: number, h: number, extra: Partial<DrawingElement> = {}) =>
    ({ id: `r${x}_${y}`, type: 'rectangle', x, y, width: w, height: h, ...extra } as DrawingElement);
const circle = (cx: number, cy: number, r: number, extra: Partial<DrawingElement> = {}) =>
    ({ id: `c${cx}_${cy}`, type: 'circle', x: cx - r, y: cy - r, width: 2 * r, height: 2 * r, ...extra } as DrawingElement);
const line = (x0: number, y0: number, x1: number, y1: number) =>
    ({ id: `l${x0}_${y0}`, type: 'line', x: x0, y: y0, width: x1 - x0, height: y1 - y0, points: [{ x: 0, y: 0 }, { x: x1 - x0, y: y1 - y0 }] } as unknown as DrawingElement);

const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;

describe("draw snapping: points on exact outlines", () => {
    it("snaps to a rectangle's corner as a node", () => {
        const scene = buildDrawSnapScene([rect(100, 100, 200, 100)]);
        const s = findDrawSnap(scene, { x: 303, y: 96 }, 8)!;
        expect(s.kind).toBe('node');
        expect(s.x).toBe(300); expect(s.y).toBe(100);
    });

    it("snaps to a rotated rectangle's true corner, not its unrotated box", () => {
        const scene = buildDrawSnapScene([rect(0, 0, 100, 100, { angle: Math.PI / 4 })]);
        // Rotated 45° about (50, 50): the top-left corner lands straight above the centre.
        const top = { x: 50, y: 50 - 50 * Math.SQRT2 };
        const s = findDrawSnap(scene, { x: top.x + 3, y: top.y + 2 }, 8)!;
        expect(s.kind).toBe('node');
        expect(near(s.x, top.x, 1e-6) && near(s.y, top.y, 1e-6)).toBe(true);
        expect(findDrawSnap(scene, { x: 1, y: 1 }, 8)?.kind ?? null).not.toBe('node');
    });

    it("a circle's quadrant points and its centre are snap points", () => {
        const scene = buildDrawSnapScene([circle(200, 200, 50)]);
        const q = findDrawSnap(scene, { x: 252, y: 197 }, 8)!;
        expect(q.kind).toBe('node');
        expect(near(q.x, 250) && near(q.y, 200)).toBe(true);
        const c = findDrawSnap(scene, { x: 203, y: 204 }, 8)!;
        expect(c.kind).toBe('centre');
        expect(near(c.x, 200) && near(c.y, 200)).toBe(true);
    });

    it("snaps to the midpoint of a rectangle's edge", () => {
        const scene = buildDrawSnapScene([rect(100, 100, 200, 100)]);
        const s = findDrawSnap(scene, { x: 196, y: 103 }, 8)!;
        expect(s.kind).toBe('midpoint');
        expect(s.x).toBe(200); expect(s.y).toBe(100);
    });

    it("a rectangle crossing a circle: the intersection lies exactly on the circle", () => {
        const C = circle(200, 200, 50);
        const scene = buildDrawSnapScene([C, rect(220, 100, 200, 200)]);
        // The rectangle's left edge x = 220 crosses the circle at y = 200 ± sqrt(50² − 20²).
        const y = 200 - Math.sqrt(50 * 50 - 20 * 20);
        const s = findDrawSnap(scene, { x: 223, y: y + 3 }, 8)!;
        expect(s.kind).toBe('intersection');
        expect(near(s.x, 220, 1e-6)).toBe(true);
        expect(offOutline(C, s)).toBeLessThan(1e-6);
        expect(Math.abs(Math.hypot(s.x - 200, s.y - 200) - 50)).toBeLessThan(CUBIC_CIRCLE);
    });

    it("two curves crossing: the intersection is exact, not a crossing of straight chords", () => {
        const A = circle(200, 200, 50), B = circle(260, 200, 50);
        const scene = buildDrawSnapScene([A, B]);
        // Equal circles 60 apart cross at x = 230, y = 200 ± 40.
        const s = findDrawSnap(scene, { x: 232, y: 162 }, 8)!;
        expect(s.kind).toBe('intersection');
        expect(offOutline(A, s)).toBeLessThan(1e-6);
        expect(offOutline(B, s)).toBeLessThan(1e-6);
        // A crossing of the 24-sided polygons the selection drag uses would be ~0.4 px off.
        expect(Math.hypot(s.x - 230, s.y - 160)).toBeLessThan(CUBIC_CIRCLE);
    });

    it("the nearest snap point wins, and nothing past the threshold", () => {
        const scene = buildDrawSnapScene([rect(100, 100, 200, 100)]);
        expect(findDrawSnap(scene, { x: 120, y: 150 }, 8)).toBeNull();
        expect(findDrawSnap(scene, { x: 307, y: 100 }, 8)?.kind).toBe('node');
        expect(findDrawSnap(scene, { x: 307, y: 100 }, 8)!.x).toBe(300);
        expect(findDrawSnap(scene, { x: 309, y: 100 }, 8)).toBeNull();
    });

    it("skips hidden elements and the excluded ids", () => {
        const scene = buildDrawSnapScene([rect(100, 100, 200, 100, { visible: false }), rect(400, 100, 50, 50, { id: 'me' })], { exclude: ['me'] });
        expect(findDrawSnap(scene, { x: 101, y: 101 }, 8)).toBeNull();
        expect(findDrawSnap(scene, { x: 401, y: 101 }, 8)).toBeNull();
    });
});

describe("draw snapping: relative to the previous point", () => {
    it("perpendicular: the foot of the perpendicular from the previous anchor to a line", () => {
        const scene = buildDrawSnapScene([line(0, 100, 400, 100)]);
        const s = findDrawSnap(scene, { x: 152, y: 103 }, 8, { x: 150, y: 20 })!;
        expect(s.kind).toBe('perpendicular');
        expect(near(s.x, 150) && near(s.y, 100)).toBe(true);
    });

    it("tangent: the point where a line from the previous anchor touches a circle", () => {
        const C = circle(200, 200, 50);
        const scene = buildDrawSnapScene([C]);
        const P = { x: 200, y: 50 };
        // Tangent points from P: (T − C)·(T − P) = 0 with |T − C| = 50.
        // Distance PC = 150; the tangent point sits at angle acos(50/150) from CP.
        const a = Math.acos(50 / 150);
        const T = { x: 200 + 50 * Math.sin(a), y: 200 - 50 * Math.cos(a) };
        const s = findDrawSnap(scene, { x: T.x + 2, y: T.y - 2 }, 8, P)!;
        expect(s.kind).toBe('tangent');
        expect(offOutline(C, s)).toBeLessThan(1e-6);
        expect(Math.hypot(s.x - T.x, s.y - T.y)).toBeLessThan(0.1);   // the cubic's tangent point, near the true one
    });

    it("without a previous point there is no perpendicular or tangent", () => {
        const scene = buildDrawSnapScene([line(0, 100, 400, 100)]);
        expect(findDrawSnap(scene, { x: 152, y: 103 }, 8)?.kind).toBe('path');
    });
});

describe("draw snapping: onto the outline itself", () => {
    it("lands exactly on a curve when no point is in reach", () => {
        const scene = buildDrawSnapScene([circle(200, 200, 50)]);
        const p = { x: 200 + 52 * Math.cos(1), y: 200 + 52 * Math.sin(1) };
        const s = findDrawSnap(scene, p, 8)!;
        expect(s.kind).toBe('path');
        expect(Math.abs(Math.hypot(s.x - 200, s.y - 200) - 50)).toBeLessThan(1e-2);
    });

    it("a point snap beats the outline even when the outline is closer", () => {
        const scene = buildDrawSnapScene([rect(100, 100, 200, 100)]);
        const s = findDrawSnap(scene, { x: 306, y: 101 }, 8)!;   // 1 px from the edge, 6 px from the corner
        expect(s.kind).toBe('node');
    });
});

describe("draw snapping: dense documents", () => {
    it("finds a crossing among 5,000 overlapping shapes: nothing is cut off by a work budget", () => {
        const many = Array.from({ length: 5000 }, (_, i) => rect((i % 100) * 20, Math.floor(i / 100) * 20, 25, 25, { id: 'm' + i }));
        // A diagonal across the grid, y = 1 + x/2. In the grid alone every crossing is also some
        // rectangle's corner; the diagonal's are not. It crosses the left edge x = 1000 of the
        // rectangle at (1000, 480) at y = 501, 1 px from the corner (1000, 500) of the one below.
        many.push({ id: 'diag', type: 'line', x: 0, y: 1, width: 2000, height: 1000, angle: 0 } as unknown as DrawingElement);
        const scene = buildDrawSnapScene(many);
        const s = findDrawSnap(scene, { x: 1000.2, y: 501.1 }, 0.6)!;
        expect(s.kind).toBe('intersection');
        expect(near(s.x, 1000) && near(s.y, 501)).toBe(true);
    });
});

describe("draw snapping: open strokes stay open", () => {
    const openPath = (closed: boolean) => ({ id: closed ? 'pc' : 'po', type: 'path', x: 100, y: 100, width: 200, height: 100, angle: 0, pathClosed: closed,
        pathAnchors: [{ x: 0, y: 0, kind: 'corner' }, { x: 100, y: 100, kind: 'corner' }, { x: 200, y: 0, kind: 'corner' }] } as unknown as DrawingElement);

    it("a line as the app creates it (no points) is a snap target", () => {
        const app = { id: 'l', type: 'line', x: 100, y: 600, width: 700, height: 0, angle: 0 } as unknown as DrawingElement;
        const scene = buildDrawSnapScene([app]);
        const s = findDrawSnap(scene, { x: 303, y: 604 }, 8, { x: 300, y: 450 })!;
        expect(s.kind).toBe('perpendicular');
        expect(near(s.x, 300) && near(s.y, 600)).toBe(true);
        expect(findDrawSnap(scene, { x: 797, y: 603 }, 8)?.kind).toBe('node');
    });

    it("an arrow as the app creates it snaps at both ends", () => {
        const scene = buildDrawSnapScene([{ id: 'a', type: 'arrow', x: 100, y: 100, width: 300, height: 200, angle: 0 } as unknown as DrawingElement]);
        expect(findDrawSnap(scene, { x: 398, y: 302 }, 8)).toMatchObject({ kind: 'node', x: 400, y: 300 });
        expect(findDrawSnap(scene, { x: 102, y: 98 }, 8)).toMatchObject({ kind: 'node', x: 100, y: 100 });
    });

    it("an open path has no closing edge to snap to; a closed one does", () => {
        // The closing edge would run from (300, 100) back to (100, 100); its midpoint is (200, 100).
        expect(findDrawSnap(buildDrawSnapScene([openPath(false)]), { x: 200, y: 103 }, 8)).toBeNull();
        expect(findDrawSnap(buildDrawSnapScene([openPath(true)]), { x: 200, y: 103 }, 8)?.kind).toBe('midpoint');
    });

    it("a fineliner stroke is open too", () => {
        const f = { id: 'f', type: 'fineliner', x: 100, y: 100, width: 200, height: 100, angle: 0, points: [{ x: 0, y: 0 }, { x: 100, y: 100 }, { x: 200, y: 0 }] } as unknown as DrawingElement;
        expect(findDrawSnap(buildDrawSnapScene([f]), { x: 200, y: 103 }, 8)).toBeNull();
    });
});

describe("draw snapping: ruler guides", () => {
    const vg = (pos: number) => ({ axis: 'v' as const, pos });
    const hg = (pos: number) => ({ axis: 'h' as const, pos });
    const empty = buildDrawSnapScene([]);

    it("moves a point straight onto a vertical guide, keeping its y", () => {
        const s = findDrawSnap(empty, { x: 205, y: 77 }, 8, null, [vg(200)])!;
        expect(s).toEqual({ x: 200, y: 77, kind: 'guide', guideX: 200 });
    });

    it("lands on the crossing of two guides", () => {
        const s = findDrawSnap(empty, { x: 196, y: 54 }, 8, null, [vg(200), hg(50), hg(80)])!;
        expect(s).toEqual({ x: 200, y: 50, kind: 'guide', guideX: 200, guideY: 50 });
    });

    it("ignores guides out of reach, and the nearest of two in reach wins", () => {
        expect(findDrawSnap(empty, { x: 220, y: 0 }, 8, null, [vg(200)])).toBeNull();
        expect(findDrawSnap(empty, { x: 205, y: 0 }, 8, null, [vg(200), vg(207)])!.x).toBe(207);
    });

    it("takes where the guide crosses an outline near the pointer", () => {
        // A circle round (0, 0), r = 100; the guide at x = 60 crosses it at y = ±80.
        const scene = buildDrawSnapScene([circle(0, 0, 100)]);
        const s = findDrawSnap(scene, { x: 64, y: -85 }, 8, null, [vg(60)])!;
        expect(s.kind).toBe('intersection');
        expect(s.guideX).toBe(60);
        expect(near(s.x, 60, 1e-6)).toBe(true);
        expect(near(s.y, -80, 0.05)).toBe(true);
    });

    it("an object's own point beats a guide; a guide beats the bare outline", () => {
        const scene = buildDrawSnapScene([rect(100, 100, 200, 100)]);
        // Corner (300, 100) and a guide at x = 297 both in reach: the corner.
        expect(findDrawSnap(scene, { x: 299, y: 103 }, 8, null, [vg(297)])!.kind).toBe('node');
        // On the top edge, between corner and midpoint, with a guide in reach: the guide's
        // crossing with the edge, not the nearest point on the edge.
        const s = findDrawSnap(scene, { x: 152, y: 102 }, 8, null, [vg(150)])!;
        expect(s).toMatchObject({ kind: 'intersection', guideX: 150 });
        expect(near(s.x, 150)).toBe(true); expect(near(s.y, 100)).toBe(true);
        // Inside the box near the edge, a guide but no crossing in reach: the guide.
        const g = findDrawSnap(scene, { x: 152, y: 120 }, 8, null, [hg(125)])!;
        expect(g).toEqual({ x: 152, y: 125, kind: 'guide', guideY: 125 });
    });

    it("no guides passed: unchanged", () => {
        expect(findDrawSnap(empty, { x: 205, y: 77 }, 8)).toBeNull();
    });
});
