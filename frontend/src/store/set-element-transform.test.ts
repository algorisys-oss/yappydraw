/**
 * setElementTransform — the numeric X/Y/W/H/angle setter behind the Properties panel's
 * Transform group and the Pro Vector selection controls bar.
 *
 * The case pinned here: a line drawn right-to-left (or bottom-to-top) has a NEGATIVE width
 * (height), with its points running in that direction. W/H fields show the magnitude, so a
 * typed size arrives positive. Scaling by `newW / el.width` then gave a negative factor and
 * mirrored the line onto the other side of its start point. A size edit must keep direction.
 */
import { describe, it, expect, mock, beforeEach } from "bun:test";

mock.module("../components/toast", () => ({ showToast: () => { } }));

global.window = {
    innerWidth: 1024, innerHeight: 768,
    addEventListener: () => { }, removeEventListener: () => { },
} as any;
global.localStorage = { getItem: () => null, setItem: () => { }, removeItem: () => { } } as any;
global.crypto = { randomUUID: () => "uuid-" + Math.random() } as any;
global.document = {
    documentElement: { setAttribute: () => { }, classList: { add: () => { }, remove: () => { } } },
} as any;

const { store, setStore, setElementTransform, moveSelectedElements } = await import("./app-store");

const el = (id: string) => store.elements.find(e => e.id === id)!;

beforeEach(() => {
    setStore("elements", [
        // Drawn from (300,100) leftwards to (200,150): width -100, height 50.
        {
            id: "rtl", type: "line", layerId: "layer-1", x: 300, y: 100, width: -100, height: 50,
            angle: 0, seed: 1, points: [0, 0, -100, 50], strokeColor: "#000", backgroundColor: "transparent",
        },
        {
            id: "box", type: "rectangle", layerId: "layer-1", x: 10, y: 10, width: 40, height: 20,
            angle: 0, seed: 2, strokeColor: "#000", backgroundColor: "transparent",
        },
    ] as any);
});

describe("setElementTransform", () => {
    it("keeps a right-to-left line pointing left when its width is set", () => {
        setElementTransform("rtl", { width: 200 });
        const l = el("rtl");
        expect(l.width).toBe(-200);
        // Still ends to the LEFT of where it starts.
        const pts = l.points as number[];
        expect(pts[2]).toBe(-200);
        expect(pts[3]).toBe(50);
        expect(l.x).toBe(300);
    });

    it("keeps direction on the height axis too", () => {
        setStore("elements", (e: any) => e.id === "rtl", { height: -50, points: [0, 0, -100, -50] } as any);
        setElementTransform("rtl", { height: 100 });
        const l = el("rtl");
        expect(l.height).toBe(-100);
        expect((l.points as number[])[3]).toBe(-100);
    });

    it("still resizes an ordinary shape", () => {
        setElementTransform("box", { width: 80, height: 10 });
        expect(el("box").width).toBe(80);
        expect(el("box").height).toBe(10);
    });

    it("clamps a size below one pixel to one", () => {
        setElementTransform("box", { width: 0 });
        expect(el("box").width).toBe(1);
        setElementTransform("rtl", { width: 0.2 });
        expect(el("rtl").width).toBe(-1);
    });
});

/**
 * #489: a curved connector's control points are ABSOLUTE (world) coordinates, unlike its
 * origin-relative `points`. Typing X/Y/W/H — Properties' Transform group, Pro Vector's bar —
 * moved and scaled the line but left its bend where it was, so the curve warped. Dragging with
 * the mouse already carried them along.
 */
describe("a curved connector's control points follow typed transforms (#489)", () => {
    const curve = () => setStore("elements", [{
        id: "c", type: "arrow", curveType: "bezier", layerId: "layer-1", x: 100, y: 100, width: 200, height: 100,
        angle: 0, seed: 3, points: [0, 0, 200, 100], controlPoints: [{ x: 150, y: 50 }, { x: 250, y: 150 }],
        strokeColor: "#000", backgroundColor: "transparent",
    }] as any);

    it("X/Y move the bend with the line", () => {
        curve();
        setElementTransform("c", { x: 130, y: 80 });
        expect(el("c").controlPoints).toEqual([{ x: 180, y: 30 }, { x: 280, y: 130 }]);
    });

    it("W/H scale the bend about the line's origin", () => {
        curve();
        setElementTransform("c", { width: 400, height: 50 });
        expect(el("c").controlPoints).toEqual([{ x: 200, y: 75 }, { x: 400, y: 125 }]);
    });

    it("moving and sizing in one patch lands the bend relative to the new origin", () => {
        curve();
        setElementTransform("c", { x: 0, y: 0, width: 100 });
        expect(el("c").controlPoints).toEqual([{ x: 25, y: -50 }, { x: 75, y: 50 }]);
    });

    it("moveSelectedElements carries the bend too", () => {
        curve();
        setStore("selection", ["c"]);
        moveSelectedElements(10, -20);
        expect(el("c").controlPoints).toEqual([{ x: 160, y: 30 }, { x: 260, y: 130 }]);
        setStore("selection", []);
    });
});
