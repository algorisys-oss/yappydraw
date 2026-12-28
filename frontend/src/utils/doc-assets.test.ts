import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { createHash } from "node:crypto";
import { attachAssets, detachAssets, MIN_ASSET_LENGTH } from "./doc-assets";

const file = (c: string, type = 'image/png') => `data:${type};base64,` + c.repeat(5000);

// Other test files leave a stub without `subtle` as the global crypto, and Bun's `webcrypto` is
// that same global. The browser's own hashing is covered by tests/version-history-assets.spec.ts.
const realHash = { subtle: { digest: async (_: string, data: Uint8Array) => new Uint8Array(createHash('sha256').update(data).digest()).buffer } };
const setCrypto = (value: unknown) => Object.defineProperty(globalThis, 'crypto', { value, configurable: true, writable: true });
let before: unknown;
beforeEach(() => { before = globalThis.crypto; setCrypto(realHash); });
afterEach(() => setCrypto(before));

describe("detachAssets / attachAssets", () => {
    const photo = file('A'), song = file('B', 'audio/mp3');
    const doc = {
        version: 4,
        elements: [
            { id: 'image-1', dataURL: photo }, { id: 'image-2', dataURL: photo },
            { id: 'rect-1', backgroundImage: file('C'), text: 'data: not a file, just words' },
            { id: 'qr-1', qrLogo: 'https://example.com/logo.png' },
        ],
        symbols: [{ id: 's', elements: [{ id: 'm', dataURL: photo }] }],
        animTimeline: { audio: [{ id: 'a', dataURL: song }] },
    };

    it("round-trips a document exactly, whatever field holds the file", async () => {
        const d = (await detachAssets(doc))!;
        expect(attachAssets(d.json, d.assets)).toEqual(doc);
    });

    it("keeps one copy of a file used three times", async () => {
        const d = (await detachAssets(doc))!;
        expect(d.assets.size).toBe(3);
        expect(d.json.length).toBeLessThan(1500);
        expect(d.json).not.toContain('AAAA');
    });

    it("names a file by its content, so two documents agree", async () => {
        const a = (await detachAssets({ x: photo }))!, b = (await detachAssets({ y: [photo] }))!;
        expect([...a.assets.keys()]).toEqual([...b.assets.keys()]);
        expect([...a.assets.keys()][0]).toMatch(/^[0-9a-f]{64}$/);
    });

    it("leaves small data URLs inline", async () => {
        const small = 'data:image/png;base64,' + 'A'.repeat(MIN_ASSET_LENGTH - 100);
        const d = (await detachAssets({ small }))!;
        expect(d.assets.size).toBe(0);
        expect(JSON.parse(d.json)).toEqual({ small });
    });

    it("returns null where the browser cannot hash, so the caller keeps files inline", async () => {
        setCrypto({ randomUUID: () => 'x' });
        expect(await detachAssets(doc)).toBeNull();
    });

    it("does not touch text that only looks like a reference", async () => {
        const text = { text: 'asset:' + 'a'.repeat(64), other: 'asset:list' };
        const d = (await detachAssets(text))!;
        expect(attachAssets(d.json, d.assets)).toEqual(text);
    });
});
