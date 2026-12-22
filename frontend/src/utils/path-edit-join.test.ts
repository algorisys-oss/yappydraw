import { describe, it, expect } from "bun:test";
import { joinEndsStyled, closeSubpathStyled, joinEnds, closeSubpath } from "./path-edit";
import { filletAnchors } from "./path-corners";
import type { PathAnchor } from "../types";

const c = (x: number, y: number): PathAnchor => ({ x, y, kind: "corner" });
const xy = (a: PathAnchor[] | string) => (a as PathAnchor[]).map(p => [+p.x.toFixed(6), +p.y.toFixed(6)]);

// A horizontal run ending at (100,0) heading right, and a vertical run starting at (150,50)
// heading down from above: their lines cross at (150,0).
const h = [c(0, 0), c(100, 0)];
const v = [c(150, 50), c(150, 150)];

describe("joinEndsStyled", () => {
    it("straight is exactly joinEnds", () => {
        expect(joinEndsStyled(h, "end", v, "start", { kind: "straight" })).toEqual(joinEnds(h, "end", v, "start"));
        expect(closeSubpathStyled([c(0, 0), c(100, 0), c(100, 100)], { kind: "straight" })).toEqual(closeSubpath([c(0, 0), c(100, 0), c(100, 100)]));
    });

    it("extend carries both straight ends to where their lines cross: one corner anchor", () => {
        expect(xy(joinEndsStyled(h, "end", v, "start", { kind: "extend" }))).toEqual([[0, 0], [150, 0], [150, 150]]);
    });

    it("extend works whichever ends are picked (paths reversed as needed)", () => {
        const hr = [c(100, 0), c(0, 0)], vr = [c(150, 150), c(150, 50)];
        expect(xy(joinEndsStyled(hr, "start", vr, "end", { kind: "extend" }))).toEqual([[0, 0], [150, 0], [150, 150]]);
    });

    it("lines that already cross are trimmed back to the crossing", () => {
        // The horizontal run overshoots x = 150 by 50.
        const over = [c(0, 0), c(200, 0)];
        expect(xy(joinEndsStyled(over, "end", v, "start", { kind: "extend" }))).toEqual([[0, 0], [150, 0], [150, 150]]);
    });

    it("a curved end keeps its anchor and gets a straight piece to the corner", () => {
        // Ends at (100,0) arriving horizontally (in-handle points back along -x).
        const curved: PathAnchor[] = [{ x: 0, y: 50, outX: 40, outY: 0, kind: "smooth" }, { x: 100, y: 0, inX: -40, inY: 0, kind: "smooth" }];
        const r = joinEndsStyled(curved, "end", v, "start", { kind: "extend" }) as PathAnchor[];
        expect(xy(r)).toEqual([[0, 50], [100, 0], [150, 0], [150, 150]]);
        expect(r[1].inX).toBe(-40);            // the curve into it is untouched
        expect(r[1].outX).toBeUndefined();
    });

    it("a curved end whose lines cross behind it cannot be extended", () => {
        const curved: PathAnchor[] = [{ x: 0, y: 50, outX: 40, outY: 0, kind: "smooth" }, { x: 200, y: 0, inX: -40, inY: 0, kind: "smooth" }];
        expect(typeof joinEndsStyled(curved, "end", v, "start", { kind: "extend" })).toBe("string");
    });

    it("chamfer cuts the corner the given distance back along each side", () => {
        expect(xy(joinEndsStyled(h, "end", v, "start", { kind: "chamfer", distance: 20 }))).toEqual([[0, 0], [130, 0], [150, 20], [150, 150]]);
    });

    it("chamfer larger than a side is limited to that side", () => {
        const r = xy(joinEndsStyled([c(140, 0), c(145, 0)], "end", v, "start", { kind: "chamfer", distance: 1000 }));
        // Room on the tail side: 5 to the corner + 5 back along the segment (less a hair).
        expect(r[0]).toEqual([140, 0]);
        expect(r[1][0]).toBeCloseTo(140.005, 3);
    });

    it("fillet is the extended corner with a Live Corner radius, which rounds tangent to both sides", () => {
        const r = joinEndsStyled(h, "end", v, "start", { kind: "fillet", radius: 25 }) as PathAnchor[];
        expect(xy(r)).toEqual([[0, 0], [150, 0], [150, 150]]);
        expect(r[1].cornerRadius).toBe(25);
        const f = filletAnchors(r, false);
        // A right angle with r = 25 starts and ends 25 from the corner.
        expect(f.some(p => Math.abs(p.x - 125) < 1e-6 && Math.abs(p.y) < 1e-6)).toBe(true);
        expect(f.some(p => Math.abs(p.x - 150) < 1e-6 && Math.abs(p.y - 25) < 1e-6)).toBe(true);
    });

    it("parallel ends cannot meet in a corner", () => {
        const msg = joinEndsStyled(h, "end", [c(150, 30), c(250, 30)], "start", { kind: "extend" });
        expect(typeof msg).toBe("string");
    });

    it("ends that point away from each other are refused", () => {
        // v reversed so its head heads up and away, toward y = -∞... head at (150,150) moving +y.
        const away = [c(150, 150), c(150, 50)];
        expect(typeof joinEndsStyled([c(0, 0), c(-100, 0)], "end", away, "end", { kind: "extend" })).toBe("string");
    });
});

describe("closeSubpathStyled", () => {
    it("closes a U into a rectangle by extending its open ends", () => {
        // ┐ shape missing its left side's top: (0,100) → (100,100) → (100,0) → (20,0); the ends
        // (20,0) heading −x and (0,100) heading... the start is approached from (100,100), so it
        // heads −x too: parallel. Use an L instead, whose ends cross.
        const L = [c(0, 50), c(0, 100), c(100, 100), c(100, 0), c(50, 0)];
        // Tail (50,0) heads −x; head (0,50) heads +y backwards = −y. They cross at (0,0).
        const r = closeSubpathStyled(L, { kind: "extend" });
        expect(xy(r)).toEqual([[0, 100], [100, 100], [100, 0], [0, 0]]);
    });

    it("chamfers the closing corner", () => {
        const L = [c(0, 50), c(0, 100), c(100, 100), c(100, 0), c(50, 0)];
        expect(xy(closeSubpathStyled(L, { kind: "chamfer", distance: 10 }))).toEqual([[0, 100], [100, 100], [100, 0], [10, 0], [0, 10]]);
    });

    it("needs three anchors", () => {
        expect(typeof closeSubpathStyled([c(0, 0), c(10, 0)], { kind: "extend" })).toBe("string");
    });
});
