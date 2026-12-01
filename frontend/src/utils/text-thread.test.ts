import { describe, it, expect } from "bun:test";
import { flowThread, frameCapacity, displayText } from "./text-thread";

// A fixed-width "font": every character is 10px wide, words wrap on spaces.
const wrap = (text: string, max: number) => {
    const words = text.split(' ');
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
        const t = cur ? cur + ' ' + w : w;
        if (t.length * 10 > max && cur) { lines.push(cur); cur = w; } else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
};

describe("threaded text layout", () => {
    it("a frame holds the lines that fit above its bottom padding", () => {
        // 4 + (n−1)·20 + 16 ≤ 100 − 4 → n = 4.
        expect(frameCapacity(100, 16, 20)).toBe(4);
        expect(frameCapacity(23, 16, 20)).toBe(0);
        expect(frameCapacity(24, 16, 20)).toBe(1);
    });

    it("flows a long paragraph from one frame into the next, re-wrapped at its width", () => {
        // Frame 1: 2 lines of up to 5 chars (58 − 8 = 50px); frame 2 is wider (10 chars).
        const story = "aaa bbb ccc ddd eee fff ggg";
        const r = flowThread(story, [{ width: 58, height: 48 }, { width: 108, height: 200 }], 16, 20, wrap);
        expect(r.lines[0]).toEqual(["aaa", "bbb"]);
        expect(r.lines[1]).toEqual(["ccc ddd", "eee fff", "ggg"]);
        expect(r.overset).toBe(false);
    });

    it("keeps paragraph breaks and empty lines, and reports overset text", () => {
        const r = flowThread("one\n\ntwo\nthree four five six", [{ width: 108, height: 68 }], 16, 20, wrap);
        expect(r.lines[0]).toEqual(["one", "", "two"]);
        expect(r.overset).toBe(true);
        expect(flowThread("one\n", [{ width: 108, height: 68 }], 16, 20, wrap).overset).toBe(false);
    });

    it("a frame too small for a line takes none and passes everything on", () => {
        const r = flowThread("hello world", [{ width: 108, height: 10 }, { width: 108, height: 100 }], 16, 20, wrap);
        expect(r.lines[0]).toEqual([]);
        expect(r.lines[1]).toEqual(["hello", "world"]); // 110px of text in 100px of room
    });

    it("draws the thread share when there is one", () => {
        expect(displayText({ text: "story", threadText: "part" })).toBe("part");
        expect(displayText({ text: "story", threadText: "" })).toBe("");
        expect(displayText({ text: "story" })).toBe("story");
    });
});
