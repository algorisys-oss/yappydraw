import { describe, it, expect } from "bun:test";
import { presetPath, TEXT_PATH_PRESETS } from "./text-path-presets";
import { pathElementPolyline, layoutTextAlongPath, skewSlope } from "./text-on-path";

const polyline = (p: ReturnType<typeof presetPath>) =>
    pathElementPolyline({ id: 'p', type: 'path', x: 0, y: 0, width: p.width, height: p.height, pathAnchors: p.anchors, pathClosed: p.closed } as any)!;
const length = (pts: { x: number; y: number }[], closed: boolean) => {
    let L = 0;
    for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (closed) L += Math.hypot(pts[0].x - pts[pts.length - 1].x, pts[0].y - pts[pts.length - 1].y);
    return L;
};

describe("text-on-path presets", () => {
    it("every preset fits its text with a little room, and sits in its own box", () => {
        for (const preset of TEXT_PATH_PRESETS) {
            const p = presetPath(preset, 300, 32);
            const pl = polyline(p);
            const L = length(pl.points, pl.closed);
            expect(L).toBeGreaterThan(300);
            expect(pl.closed).toBe(preset === 'circle');
            for (const pt of pl.points) {
                expect(pt.x).toBeGreaterThanOrEqual(-0.5); expect(pt.x).toBeLessThanOrEqual(p.width + 0.5);
                expect(pt.y).toBeGreaterThanOrEqual(-0.5); expect(pt.y).toBeLessThanOrEqual(p.height + 0.5);
            }
        }
    });
    it("Arch rises to its middle; Arch down dips to it; both run left to right", () => {
        const up = polyline(presetPath('arch', 300, 32)).points, down = polyline(presetPath('archDown', 300, 32)).points;
        const mid = (pts: any[]) => pts[Math.floor(pts.length / 2)];
        expect(up[0].x).toBeLessThan(up[up.length - 1].x);
        expect(mid(up).y).toBeLessThan(up[0].y - 20);
        expect(down[0].x).toBeLessThan(down[down.length - 1].x);
        expect(mid(down).y).toBeGreaterThan(down[0].y + 20);
    });
    it("Circle is a true ring that starts at its top and runs clockwise", () => {
        const p = presetPath('circle', 300, 32);
        expect(Math.abs(p.width - p.height)).toBeLessThan(1);
        const pts = polyline(p).points, r = p.width / 2;
        for (const pt of pts) expect(Math.abs(Math.hypot(pt.x - r, pt.y - r) - r)).toBeLessThan(r * 0.01);
        expect(pts[0].y).toBeLessThan(1);                 // top
        expect(pts[3].x).toBeGreaterThan(pts[0].x);       // heading right = clockwise on screen
        expect(p.offset).toBe(0);
    });
    it("Wave crosses its middle line and goes both above and below it", () => {
        const pts = polyline(presetPath('wave', 300, 32)).points;
        const mid = pts[0].y;
        expect(pts.some(p => p.y < mid - 10)).toBe(true);
        expect(pts.some(p => p.y > mid + 10)).toBe(true);
    });
});

describe("letter orientation", () => {
    const measure = () => 10;
    const slope: { x: number; y: number }[] = [{ x: 0, y: 0 }, { x: 100, y: 100 }];     // 45° down
    it("rotate (default) leaves the letters turned with the path", () => {
        const { glyphs } = layoutTextAlongPath(measure, 'abc', slope, 20, { startOffset: 0.2 });
        expect(glyphs.every(g => !g.orient && Math.abs(g.angle - Math.PI / 4) < 1e-9)).toBe(true);
    });
    it("upright and skew keep the same spots, and only skew leans", () => {
        const base = layoutTextAlongPath(measure, 'abc', slope, 20, { startOffset: 0.2 }).glyphs;
        const up = layoutTextAlongPath(measure, 'abc', slope, 20, { startOffset: 0.2, orientation: 'upright' }).glyphs;
        const sk = layoutTextAlongPath(measure, 'abc', slope, 20, { startOffset: 0.2, orientation: 'skew' }).glyphs;
        expect(up.map(g => [g.x, g.y, g.side])).toEqual(base.map(g => [g.x, g.y, g.side]));
        expect(up.every(g => g.orient === 'upright' && !g.shear)).toBe(true);
        expect(sk.every(g => g.orient === 'skew' && Math.abs(g.shear! - 1) < 1e-9)).toBe(true);   // tan 45°
    });
    it("the lean folds back past 90° and is capped on near-vertical stretches", () => {
        expect(skewSlope(Math.PI + Math.PI / 4)).toBeCloseTo(1, 9);
        expect(skewSlope(Math.PI / 2 - 0.001)).toBeCloseTo(Math.tan(Math.PI / 3), 9);
        expect(skewSlope(0)).toBe(0);
    });
});
