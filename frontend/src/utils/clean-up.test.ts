import { describe, it, expect } from "bun:test";
import { isCleanUpTarget, vertexCount } from "./clean-up";

const base = { id: 'a', x: 0, y: 0, width: 100, height: 80, strokeColor: '#000', strokeWidth: 2, backgroundColor: 'transparent' } as any;
const el = (o: any) => ({ ...base, ...o });

describe("Clean Up: what counts as stray", () => {
    it("keeps a Pen path, which stores anchors and no points (#533)", () => {
        const p = el({ type: 'path', pathAnchors: [{ x: 0, y: 0, kind: 'corner' }, { x: 100, y: 0, kind: 'corner' }, { x: 100, y: 80, kind: 'corner' }] });
        expect(vertexCount(p)).toBe(3);
        expect(isCleanUpTarget(p)).toBe(false);
    });
    it("keeps a compound path, counting the anchors of every subpath", () => {
        const p = el({ type: 'path', pathSubpaths: [{ closed: true, anchors: [{ x: 0, y: 0 }] }, { closed: true, anchors: [{ x: 5, y: 5 }] }] });
        expect(vertexCount(p)).toBe(2);
        expect(isCleanUpTarget(p)).toBe(false);
    });
    it("keeps a 3-point polyline in either points encoding", () => {
        expect(isCleanUpTarget(el({ type: 'polyline', points: [{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 50, y: 50 }] }))).toBe(false);
        expect(isCleanUpTarget(el({ type: 'polyline', points: [0, 0, 50, 0, 50, 50], pointsEncoding: 'flat' }))).toBe(false);
    });
    it("removes a path with a single anchor, and an element with no extent", () => {
        expect(isCleanUpTarget(el({ type: 'path', pathAnchors: [{ x: 0, y: 0, kind: 'corner' }] }))).toBe(true);
        expect(isCleanUpTarget(el({ type: 'rectangle', width: 0, height: 0 }))).toBe(true);
    });
    it("removes empty text, keeps text with words", () => {
        expect(isCleanUpTarget(el({ type: 'text', text: '  ' }))).toBe(true);
        expect(isCleanUpTarget(el({ type: 'text', text: 'Hi' }))).toBe(false);
    });
    it("removes a plain shape with no fill and no stroke", () => {
        expect(isCleanUpTarget(el({ type: 'rectangle', strokeWidth: 0 }))).toBe(true);
        expect(isCleanUpTarget(el({ type: 'rectangle', strokeColor: 'transparent' }))).toBe(true);
    });
    it("keeps an image, chart or symbol instance with no fill and no stroke: they draw their own content", () => {
        for (const type of ['image', 'chart', 'symbolInstance', 'table', 'video']) {
            expect(isCleanUpTarget(el({ type, strokeWidth: 0 }))).toBe(false);
        }
    });
    it("never removes a locked element", () => {
        expect(isCleanUpTarget(el({ type: 'text', text: '', locked: true }))).toBe(false);
    });
});
