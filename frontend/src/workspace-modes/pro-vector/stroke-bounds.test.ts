/**
 * Preview bounds — the box with the stroke counted, caps and corners as drawn.
 *
 * Exact answers worked by hand. The rule behind them: the stroke's edge is the centreline moved
 * out by r = half the width, so its extremes are the centreline's extremes ± r; corners add a
 * disc (round), their edge points (bevel) or a tip (miter); ends add a disc (round cap), their
 * edge points (butt) or those pushed out by r (square cap).
 */
import { describe, it, expect } from "bun:test";
import { elementBox, selectionBounds, strokeReach, scalePatches } from "./selection-math";

const close = (a: { x: number; y: number; width: number; height: number }, b: typeof a) => {
    for (const k of ['x', 'y', 'width', 'height'] as const) expect(a[k]).toBeCloseTo(b[k], 6);
};
const S = { stroke: true };
const rect = (extra: any = {}) => ({ id: "r", type: "rectangle", x: 0, y: 0, width: 100, height: 50, angle: 0, strokeColor: "#000", strokeWidth: 10, renderStyle: "architectural", ...extra });
const hline = (cap?: string) => ({ id: "l", type: "line", x: 0, y: 0, width: 100, height: 0, angle: 0, points: [0, 0, 100, 0], strokeColor: "#000", strokeWidth: 10, renderStyle: "architectural", strokeLineCap: cap });
const R2 = Math.SQRT2;

describe("how far a stroke reaches", () => {
    it("is half the width when centred, all of it outside, none inside", () => {
        expect(strokeReach(rect())).toBe(5);
        expect(strokeReach(rect({ strokeAlign: "outside" }))).toBe(10);
        expect(strokeReach(rect({ strokeAlign: "inside" }))).toBe(0);
    });
    it("is nothing for an invisible stroke or text colour", () => {
        expect(strokeReach(rect({ strokeColor: "transparent" }))).toBe(0);
        expect(strokeReach(rect({ strokeColor: "none" }))).toBe(0);
        expect(strokeReach(rect({ strokeWidth: 0 }))).toBe(0);
        expect(strokeReach(rect({ type: "text" }))).toBe(0);
    });
    it("an open shape always strokes centred", () => {
        expect(strokeReach({ ...hline(), strokeAlign: "outside" } as any)).toBe(5);
    });
});

describe("preview bounds", () => {
    it("grow an upright rectangle by half the stroke on every side", () => {
        close(elementBox(rect(), S), { x: -5, y: -5, width: 110, height: 60 });
        close(elementBox(rect({ strokeAlign: "outside" }), S), { x: -10, y: -10, width: 120, height: 70 });
        close(elementBox(rect({ strokeAlign: "inside" }), S), { x: 0, y: 0, width: 100, height: 50 });
    });

    it("follow the corner style of a turned rectangle", () => {
        const geo = 150 / R2; // a 100×50 frame turned 45° boxes to (100+50)/√2 each way
        // Round corners: the geometric box grown by r.
        close(elementBox(rect({ angle: Math.PI / 4 }), S), { x: 50 - geo / 2 - 5, y: 25 - geo / 2 - 5, width: geo + 10, height: geo + 10 });
        // Miter: a 110×60 rectangle turned.
        const m = 170 / R2;
        close(elementBox(rect({ angle: Math.PI / 4, strokeLineJoin: "miter" }), S), { x: 50 - m / 2, y: 25 - m / 2, width: m, height: m });
        // Bevel: each corner reaches r·cos45° past the geometric corner.
        const b = geo + 2 * 5 / R2;
        close(elementBox(rect({ angle: Math.PI / 4, strokeLineJoin: "bevel" }), S), { x: 50 - b / 2, y: 25 - b / 2, width: b, height: b });
    });

    it("sketch style always strokes round", () => {
        const geo = 150 / R2;
        const el = rect({ angle: Math.PI / 4, strokeLineJoin: "miter", renderStyle: "sketch" });
        expect(elementBox(el, S).width).toBeCloseTo(geo + 10, 6);
    });

    it("follow a line's caps", () => {
        close(elementBox(hline("butt"), S), { x: 0, y: -5, width: 100, height: 10 });
        close(elementBox(hline("round"), S), { x: -5, y: -5, width: 110, height: 10 });
        close(elementBox(hline(), S), { x: -5, y: -5, width: 110, height: 10 }); // round by default
        close(elementBox(hline("square"), S), { x: -5, y: -5, width: 110, height: 10 });
    });

    it("a turned butt-capped line reaches out by its edge points only", () => {
        // A 100px line turned 45°: its ends are 70.71 apart on each axis; butt corners add r·cos45° each side.
        const e = elementBox({ ...hline("butt"), angle: Math.PI / 4 } as any, S);
        expect(e.width).toBeCloseTo(100 / R2 + 2 * 5 / R2, 6);
        expect(e.height).toBeCloseTo(100 / R2 + 2 * 5 / R2, 6);
    });

    it("a curve's peak grows by r; its butt ends do not", () => {
        const el = {
            id: "b", type: "line", curveType: "bezier", x: 0, y: 0, width: 100, height: 0, angle: 0,
            points: [0, 0, 100, 0], controlPoints: [{ x: 0, y: 100 }, { x: 100, y: 100 }],
            strokeColor: "#000", strokeWidth: 10, renderStyle: "architectural", strokeLineCap: "butt",
        };
        // Geometric 0..100 × 0..75. The ends leave straight down, so butt corners sit at x ± 5, y = 0.
        close(elementBox(el, S), { x: -5, y: 0, width: 110, height: 80 });
    });

    it("a mitred corner on a path reaches its tip, a sharp one is bevelled", () => {
        const L = {
            id: "p", type: "path", x: 0, y: 0, width: 100, height: 100, angle: 0, pathClosed: false,
            pathAnchors: [{ x: 0, y: 0, kind: 'corner' }, { x: 100, y: 0, kind: 'corner' }, { x: 100, y: 100, kind: 'corner' }],
            strokeColor: "#000", strokeWidth: 10, renderStyle: "architectural", strokeLineCap: "butt", strokeLineJoin: "miter",
        };
        close(elementBox(L as any, S), { x: 0, y: -5, width: 105, height: 105 });
        // A 2° spike: the miter would be ~57× the width, past the limit of 10 — drawn bevelled.
        const tip = { x: 100, y: 100 * Math.tan(Math.PI / 180) };
        const spike = { ...L, pathAnchors: [{ x: 0, y: 0, kind: 'corner' }, { ...tip, kind: 'corner' }, { x: 0, y: 2 * tip.y, kind: 'corner' }] };
        expect(elementBox(spike as any, S).x + elementBox(spike as any, S).width).toBeLessThan(106);
    });

    it("an ellipse grows by r exactly; a warped shape falls back to its box grown by r", () => {
        const c = { id: "c", type: "circle", x: 0, y: 0, width: 100, height: 60, angle: Math.PI / 6, strokeColor: "#000", strokeWidth: 8 };
        const g = elementBox(c);
        close(elementBox(c, S), { x: g.x - 4, y: g.y - 4, width: g.width + 8, height: g.height + 8 });
        const w = rect({ warp: { corners: [] } });
        close(elementBox(w, S), { x: -5, y: -5, width: 110, height: 60 });
    });

    it("leave the geometric box alone when not asked", () => {
        close(elementBox(rect()), { x: 0, y: 0, width: 100, height: 50 });
        close(selectionBounds([rect()])!, { x: 0, y: 0, width: 100, height: 50 });
        close(selectionBounds([rect()], S)!, { x: -5, y: -5, width: 110, height: 60 });
    });

    it("typing a preview width = geometric width + stroke, about the reference point", () => {
        // The bar's rule: geometric target = typed − (preview − geometric). Check it round-trips.
        const el = rect();
        const G = selectionBounds([el])!, P = selectionBounds([el], S)!;
        const typed = 210;
        const patches = scalePatches([el], G, { width: typed - (P.width - G.width) }, false, { fx: 0.5, fy: 0.5 });
        const next = { ...el, ...patches[0].patch };
        const P2 = selectionBounds([next], S)!;
        expect(P2.width).toBeCloseTo(typed, 6);
        expect(P2.x + P2.width / 2).toBeCloseTo(P.x + P.width / 2, 6); // centre stayed
    });
});
