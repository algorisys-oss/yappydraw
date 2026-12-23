/**
 * Alt+Q: every kind of snapping off, then back on as it was.
 */
import { describe, it, expect, mock, beforeEach } from "bun:test";

mock.module("../components/toast", () => ({ showToast: () => { } }));
mock.module("sweetalert2", () => ({
    default: { fire: async () => ({ isConfirmed: false }), close: () => { } },
}));
const stubNode = (): any => ({
    style: {}, dataset: {},
    setAttribute: () => { }, getAttribute: () => null, removeAttribute: () => { },
    appendChild: (c: any) => c, removeChild: () => { }, remove: () => { },
    addEventListener: () => { }, removeEventListener: () => { },
    classList: { add: () => { }, remove: () => { }, contains: () => false, toggle: () => { } },
    querySelector: () => null, querySelectorAll: () => [],
});
global.window = {
    innerWidth: 1024, innerHeight: 768,
    addEventListener: () => { }, removeEventListener: () => { },
    setTimeout: (globalThis as any).setTimeout, clearTimeout: (globalThis as any).clearTimeout,
} as any;
global.localStorage = { getItem: () => null, setItem: () => { } } as any;
global.crypto = { randomUUID: () => "uuid-" + Math.random() } as any;
global.document = {
    documentElement: { ...stubNode(), setAttribute: () => { } },
    head: stubNode(), body: stubNode(),
    createElement: () => stubNode(), createElementNS: () => stubNode(), createTextNode: () => stubNode(),
    getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    addEventListener: () => { }, removeEventListener: () => { },
} as any;

const { store, setStore, toggleAllSnapping, anySnappingOn } = await import("./app-store");

const set = (snapToGrid: boolean, objectSnapping: boolean) => setStore('gridSettings', { snapToGrid, objectSnapping });
const now = () => ({ snapToGrid: store.gridSettings.snapToGrid, objectSnapping: store.gridSettings.objectSnapping });

describe('toggleAllSnapping (Alt+Q)', () => {
    beforeEach(() => { set(false, true); if (!anySnappingOn()) toggleAllSnapping(); set(false, true); });

    it('turns smart snapping off, then back on', () => {
        expect(toggleAllSnapping()).toBe(false);
        expect(now()).toEqual({ snapToGrid: false, objectSnapping: false });
        expect(anySnappingOn()).toBe(false);
        expect(toggleAllSnapping()).toBe(true);
        expect(now()).toEqual({ snapToGrid: false, objectSnapping: true });
    });

    it('turns both off and restores exactly the ones that were on', () => {
        set(true, false);
        expect(toggleAllSnapping()).toBe(false);
        expect(now()).toEqual({ snapToGrid: false, objectSnapping: false });
        expect(toggleAllSnapping()).toBe(true);
        expect(now()).toEqual({ snapToGrid: true, objectSnapping: false });

        set(true, true);
        toggleAllSnapping();
        toggleAllSnapping();
        expect(now()).toEqual({ snapToGrid: true, objectSnapping: true });
    });

    it('with everything already off and nothing remembered, turns smart snapping on', () => {
        set(false, false);
        expect(toggleAllSnapping()).toBe(true);
        expect(now()).toEqual({ snapToGrid: false, objectSnapping: true });
    });

    it('a remembered state is used once: switching back on by hand starts over', () => {
        set(true, true);
        toggleAllSnapping();                 // off, remembers both
        set(false, true);                    // the user turns smart snapping on by hand
        expect(toggleAllSnapping()).toBe(false); // so Alt+Q now turns it off again
        expect(toggleAllSnapping()).toBe(true);
        expect(now()).toEqual({ snapToGrid: false, objectSnapping: true });
    });
});
