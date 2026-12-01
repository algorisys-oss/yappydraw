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

const { store, setStore, setElementTransform } = await import("./app-store");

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
