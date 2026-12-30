import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";

let asked: any;
mock.module("../components/toast", () => ({ showToast: () => { } }));
mock.module("sweetalert2", () => ({
    default: { fire: async (o: any) => { asked = o; return { isConfirmed: false }; } },
}));

global.window = { innerWidth: 1024, innerHeight: 768, addEventListener: () => { }, removeEventListener: () => { } } as any;
global.localStorage = { getItem: () => null, setItem: () => { }, removeItem: () => { } } as any;
global.document = { documentElement: { setAttribute: () => { }, classList: { add: () => { }, remove: () => { } } } } as any;

const { confirmAndReparent } = await import("./reparent");
const { store, setStore } = await import("../store/app-store");

describe("confirmAndReparent", () => {
    let before: any;
    beforeAll(() => { before = store.elements; });
    afterAll(() => setStore("elements", before));

    test("a node's text is shown as text, never run as HTML", async () => {
        const node = (id: string, text: string) => ({ id, type: "rectangle", x: 0, y: 0, width: 10, height: 10, containerText: text });
        setStore("elements", [node("child", "<img src=x onerror=alert(1)>"), node("parent", "A & B")] as any);
        await confirmAndReparent("child", "parent");
        expect(asked.html).toBe("Move <b>&lt;img src=x onerror=alert(1)&gt;</b> under <b>A &amp; B</b>?");
    });
});
