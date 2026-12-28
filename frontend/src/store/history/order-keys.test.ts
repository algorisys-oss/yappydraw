import { describe, expect, it } from "bun:test";
import { keysBetween, createOrderKeys, compareByKey } from "./order-keys";

const rng = (seed: number) => () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const ascending = (keys: string[]) => keys.every((k, i) => i === 0 || keys[i - 1] < k);
const keysOf = (m: ReadonlyMap<string, string>, ids: string[]) => ids.map(id => m.get(id)!);
/** Ids whose key differs between two tables. */
const changed = (a: ReadonlyMap<string, string>, b: ReadonlyMap<string, string>) =>
    [...new Set([...a.keys(), ...b.keys()])].filter(id => a.get(id) !== b.get(id));
/** The order a client shows for a table. */
const sorted = (m: ReadonlyMap<string, string>) => [...m.keys()].sort((x, y) => compareByKey(m, x, y));

describe("keysBetween", () => {
    it("gives n ascending keys strictly inside the gap, for every kind of gap", () => {
        for (const n of [1, 2, 7, 500]) {
            const [lo, hi] = keysBetween(null, null, 2);
            for (const [a, b] of [[null, null], [lo, null], [null, lo], [lo, hi]] as const) {
                const ks = keysBetween(a, b, n);
                expect(ks.length).toBe(n);
                expect(ascending([...(a ? [a] : []), ...ks, ...(b ? [b] : [])])).toBe(true);
            }
        }
    });

    it("stays short when shapes are only ever added at the front or the back", () => {
        let back: string | null = null, front: string | null = null;
        for (let i = 0; i < 20000; i++) {
            const nb: string = keysBetween(back, null, 1)[0], nf: string = keysBetween(null, front, 1)[0];
            if (back !== null && !(back < nb)) throw new Error(`${back} !< ${nb}`);
            if (front !== null && !(nf < front)) throw new Error(`${nf} !< ${front}`);
            back = nb; front = nf;
        }
        expect(back!.length).toBeLessThanOrEqual(5);
        expect(front!.length).toBeLessThanOrEqual(5);
    });

    it("always finds room, at random and when squeezed into one spot from either side", () => {
        const r = rng(7);
        for (const pick of [(n: number) => Math.floor(r() * (n + 1)), () => 1, (n: number) => n - 1]) {
            const keys = keysBetween(null, null, 3);
            for (let i = 0; i < 1500; i++) {
                const at = pick(keys.length);
                keys.splice(at, 0, keysBetween(keys[at - 1] ?? null, keys[at] ?? null, 1)[0]);
            }
            expect(ascending(keys)).toBe(true);
        }
    });

    it("refuses a gap that is not one", () => {
        const [a, b] = keysBetween(null, null, 2);
        expect(() => keysBetween(b, a, 1)).toThrow();
        expect(() => keysBetween(a, a, 1)).toThrow();
    });
});

describe("the key table follows the list", () => {
    const start = ["a", "b", "c", "d", "e"];
    const table = (ids = start) => { const t = createOrderKeys(); return { t, first: t.update("elements", ids) }; };

    it("keeps every key while the order is unchanged, and returns the same table", () => {
        const { t, first } = table();
        expect(t.update("elements", [...start])).toBe(first);
    });

    it("changes only the shape that moved", () => {
        for (const [next, moved] of [
            [["b", "c", "d", "e", "a"], ["a"]],            // to front
            [["e", "a", "b", "c", "d"], ["e"]],            // to back
            [["a", "c", "d", "b", "e"], ["b"]],            // into the middle
            [["c", "d", "e", "a", "b"], ["a", "b"]],       // two together
        ] as const) {
            const { t, first } = table();
            const m = t.update("elements", [...next]);
            expect(changed(first, m).sort()).toEqual([...moved]);
            expect(ascending(keysOf(m, [...next]))).toBe(true);
        }
    });

    it("an insert or a delete touches no other shape", () => {
        const { t, first } = table();
        const a = t.update("elements", ["a", "b", "x", "c", "d", "e"]);
        expect(changed(first, a)).toEqual(["x"]);
        const b = t.update("elements", ["a", "x", "c", "d", "e"]);
        expect(changed(a, b)).toEqual(["b"]);
    });

    it("many inserts never re-key a smaller group that was already there", () => {
        const { t, first } = table(["a", "b"]);
        const m = t.update("elements", [...Array.from({ length: 50 }, (_, i) => `n${i}`), "a", "b"]);
        expect(m.get("a")).toBe(first.get("a"));
        expect(m.get("b")).toBe(first.get("b"));
    });

    it("collections do not share keys", () => {
        const { t } = table();
        t.update("slides", ["a"]);
        expect(t.get("elements").size).toBe(5);
        expect(t.get("slides").size).toBe(1);
    });

    it("random edits: the table always sorts to the list", () => {
        const r = rng(42);
        const { t } = table();
        const list = [...start];
        for (let i = 0; i < 600; i++) {
            const at = Math.floor(r() * list.length);
            if (r() < 0.35 || list.length < 3) list.splice(at, 0, `n${i}`);
            else if (r() < 0.3) list.splice(at, 1);
            else list.splice(Math.floor(r() * list.length), 0, ...list.splice(at, 1 + Math.floor(r() * 3)));
            expect(sorted(t.update("elements", [...list]))).toEqual(list);
        }
    });

    it("repairs two shapes that hold the same key", () => {
        const { t, first } = table();
        const tied = new Map([...first, ["c", first.get("b")!]]);
        t.set("elements", tied);
        const m = t.update("elements", start);
        expect(ascending(keysOf(m, start))).toBe(true);
        expect(changed(tied, m).length).toBe(1);
    });
});

describe("two people reorder at once (the reason for the keys)", () => {
    const ids = ["a", "b", "c", "d", "e"];
    /** Each edits a copy of one document; each one's changed keys are then applied on both sides. */
    const together = (one: string[], two: string[]) => {
        const base = createOrderKeys().update("elements", ids);
        const edit = (next: string[]) => {
            const t = createOrderKeys(); t.set("elements", base);
            const m = t.update("elements", next);
            return changed(base, m).map(id => [id, m.get(id)] as const);
        };
        const c1 = edit(one), c2 = edit(two);
        const merge = (...cs: (typeof c1)[]) => {
            const m = new Map(base);
            for (const [id, k] of cs.flat()) { if (k === undefined) m.delete(id); else m.set(id, k); }
            return sorted(m);
        };
        return { merged: merge(c1, c2), other: merge(c2, c1) };
    };

    it("both moves survive", () => {
        const { merged, other } = together(["b", "c", "d", "e", "a"], ["d", "a", "b", "c", "e"]);
        expect(merged).toEqual(["d", "b", "c", "e", "a"]);
        expect(other).toEqual(merged);
    });

    it("an insert and a delete survive a move", () => {
        const { merged } = together(["a", "b", "x", "c", "d", "e"], ["e", "a", "c", "d"]);
        expect(merged).toEqual(["e", "a", "x", "c", "d"]);
    });

    it("two shapes added at the same spot get one order on both sides", () => {
        const { merged, other } = together([...ids, "x"], [...ids, "y"]);
        expect(merged).toEqual([...ids, "x", "y"]);
        expect(other).toEqual(merged);
    });
});
