/**
 * Stacking order as one value per record, so that two people can reorder at once.
 *
 * A record's **order key** is a string; the records sorted by key are the list. Moving a shape
 * changes that shape's key and nobody else's, where a list position changes for every record it
 * passes. Undo uses the keys now; live sessions will send them beside each changed record
 * (docs/collaboration-technical-plan.md §3.3).
 *
 * **The list stays the truth on this side.** About 200 places write `store.elements`, and none of
 * them knows about keys. `update()` compares the ids with the last known keys and gives new keys
 * to the fewest records that explain the new order. Keys live here and not on the elements, so
 * copying, pasting or rebuilding an element can never carry a wrong one, and no file changes.
 *
 * Two clients can pick the same key for the same spot. `compareByKey` then orders by id, which is
 * the same answer on every client, and the next `update()` gives one of the two a new key.
 */

// ── Keys ────────────────────────────────────────────────────────────────────────────────────
// A key is an integer part and an optional fraction, compared as plain ASCII text (never
// localeCompare). The integer's first letter gives its length: 'a' one digit, 'b' two, and so on
// upwards; 'Z' one digit, 'Y' two, and so on downwards. Adding at either end counts the integer,
// so keys stay short; only inserting between two neighbours grows a fraction. The fraction never
// ends in '0', which leaves room before every key. (The scheme described by David Greenspan in
// "Implementing Fractional Indexing".)

const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const LAST = DIGITS[DIGITS.length - 1];
const code = (c: string) => c.charCodeAt(0);

const intDigits = (head: string) => (head >= 'a' ? code(head) - code('a') + 1 : code('Z') - code(head) + 1);
const intPart = (key: string) => key.slice(0, 1 + intDigits(key[0]));

/** The next integer up or down. There are 62^26 each way, so the ends are out of reach. */
function step(int: string, by: 1 | -1): string {
    const digits = int.slice(1).split('');
    const wrapsAt = by > 0 ? LAST : '0', wrapsTo = by > 0 ? '0' : LAST;
    for (let i = digits.length - 1; i >= 0; i--) {
        if (digits[i] !== wrapsAt) {
            digits[i] = DIGITS[DIGITS.indexOf(digits[i]) + by];
            return int[0] + digits.join('');
        }
        digits[i] = wrapsTo;
    }
    // Every digit wrapped: move to the neighbouring length.
    const head = by > 0
        ? (int[0] === 'Z' ? 'a' : String.fromCharCode(code(int[0]) + 1))
        : (int[0] === 'a' ? 'Z' : String.fromCharCode(code(int[0]) - 1));
    return head + wrapsTo.repeat(intDigits(head));
}

/** A fraction strictly between `a` and `b` (`null` = no upper limit). Neither ends in '0'. */
function midpoint(a: string, b: string | null): string {
    if (b !== null) {
        let n = 0;
        while ((a[n] ?? '0') === b[n]) n++;
        if (n) return b.slice(0, n) + midpoint(a.slice(n), b.slice(n));
    }
    const lo = a ? DIGITS.indexOf(a[0]) : 0;
    const hi = b !== null ? DIGITS.indexOf(b[0]) : DIGITS.length;
    if (hi - lo > 1) return DIGITS[Math.round((lo + hi) / 2)];
    // Neighbouring digits: `b` cut to its first digit fits if `b` is longer; else go one deeper.
    if (b !== null && b.length > 1) return b[0];
    return DIGITS[lo] + midpoint(a.slice(1), null);
}

function keyBetween(a: string | null, b: string | null): string {
    if (a !== null && b !== null && a >= b) throw new Error(`No order key fits between "${a}" and "${b}"`);
    if (a === null && b === null) return 'a0';
    if (a === null) {
        const int = intPart(b!);
        return int < b! ? int : step(int, -1);
    }
    const ia = intPart(a);
    if (b === null) return step(ia, 1);
    const ib = intPart(b);
    if (ia === ib) return ia + midpoint(a.slice(ia.length), b.slice(ib.length));
    const next = step(ia, 1);
    return next < b ? next : ia + midpoint(a.slice(ia.length), null);
}

/** `n` ascending keys strictly between `a` and `b`; `null` is an open end. */
export function keysBetween(a: string | null, b: string | null, n: number): string[] {
    const out: string[] = [];
    if (b === null) { for (let k = a; out.length < n;) out.push(k = keyBetween(k, null)); return out; }
    if (a === null) { for (let k = b; out.length < n;) out.push(k = keyBetween(null, k)); return out.reverse(); }
    if (n === 0) return out;
    // Halve the gap rather than fill it from one side, so the keys stay short.
    const mid = keyBetween(a, b), left = (n - 1) >> 1;
    return [...keysBetween(a, mid, left), mid, ...keysBetween(mid, b, n - 1 - left)];
}

// ── The table ───────────────────────────────────────────────────────────────────────────────

export type KeyMap = ReadonlyMap<string, string>;

/** Order two ids by key; equal keys go by id, so every client agrees. */
export function compareByKey(keys: KeyMap, a: string, b: string): number {
    const ka = keys.get(a) ?? '', kb = keys.get(b) ?? '';
    if (ka !== kb) return ka < kb ? -1 : 1;
    return a < b ? -1 : a > b ? 1 : 0;
}

/** Positions of the longest strictly rising run of keys: the records that did not move. */
function unmoved(keys: (string | undefined)[]): Set<number> {
    const tails: number[] = [];                       // tails[n] = where the best run of n+1 ends
    const prev = new Array<number>(keys.length).fill(-1);
    keys.forEach((k, i) => {
        if (k === undefined) return;
        let lo = 0, hi = tails.length;
        while (lo < hi) { const m = (lo + hi) >> 1; if (keys[tails[m]]! < k) lo = m + 1; else hi = m; }
        if (lo) prev[i] = tails[lo - 1];
        tails[lo] = i;
    });
    const keep = new Set<number>();
    for (let i = tails.length ? tails[tails.length - 1] : -1; i >= 0; i = prev[i]) keep.add(i);
    return keep;
}

export interface OrderKeys {
    get(collection: string): KeyMap;
    /** Replace a collection's keys (undo, or a change from someone else). */
    set(collection: string, keys: KeyMap): void;
    /**
     * Bring the keys up to a list of **unique** ids and return them. Returns the same map while
     * nothing was added, removed or moved, so callers can compare by identity.
     */
    update(collection: string, ids: readonly string[]): KeyMap;
}

export function createOrderKeys(): OrderKeys {
    const tables = new Map<string, KeyMap>();
    const get = (c: string): KeyMap => tables.get(c) ?? new Map();
    return {
        get,
        set: (c, keys) => { tables.set(c, keys); },
        update(c, ids) {
            const old = get(c);
            const keys = ids.map(id => old.get(id));
            if (old.size === ids.length && tables.has(c)
                && keys.every((k, i) => k !== undefined && (i === 0 || keys[i - 1]! < k))) return old;
            const keep = unmoved(keys);
            const next = new Map<string, string>();
            let last: string | null = null;
            for (let i = 0; i < ids.length;) {
                if (keep.has(i)) { last = keys[i]!; next.set(ids[i], last); i++; continue; }
                let end = i;
                while (end < ids.length && !keep.has(end)) end++;
                for (const k of keysBetween(last, end < ids.length ? keys[end]! : null, end - i)) next.set(ids[i++], k);
            }
            tables.set(c, next);
            return next;
        },
    };
}
