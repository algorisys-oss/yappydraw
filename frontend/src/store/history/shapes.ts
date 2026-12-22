/**
 * How deep history copies a record, and how deep it compares one: defined TOGETHER, so they
 * cannot drift apart.
 *
 * History copies records because Solid's `setStore` merges edits into the existing object in
 * place: a history entry that shared the live object would change along with it. It copies only
 * as deep as edits merge. Below that depth, values are REPLACED by every edit (a stroke's
 * `points` gets a new array), so sharing them is safe and keeps a copy cheap.
 *
 * The change-set engine compares a record against its copy to find what a step changed. The
 * comparison must follow the copy exactly: compare by reference what the copy shares, by value
 * what the copy duplicated. A shallower compare misses edits (undo silently fails); a deeper one
 * reports edits that did not happen.
 *
 * A Shape describes one level:
 *   - `REF`: shared, compared by reference.
 *   - `obj({ k: Shape })`: a plain object copied one level; listed keys go deeper, others are shared.
 *   - `arr(Shape)`: an array copied, each item by `Shape`.
 *   - `ONE_DEEPER`: every array value is copied with its object items copied one level, and every
 *     object value is copied one level. That is what slides need: their transition, size and
 *     position objects are merged in place (`cloneSlideForHistory`).
 */

export interface Shape<T = any> {
    clone(v: T): T;
    equal(a: T, b: T): boolean;
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object';

export const REF: Shape = { clone: v => v, equal: (a, b) => Object.is(a, b) };

/** Same keys, each compared with `eq(key)`. Keys whose value is undefined count as absent,
 *  which is how a spread copy and JSON both treat them. */
function sameKeys(a: Record<string, unknown>, b: Record<string, unknown>, eq: (k: string, x: unknown, y: unknown) => boolean): boolean {
    let n = 0;
    for (const k in a) {
        if (a[k] === undefined) continue;
        n++;
        if (!eq(k, a[k], b[k])) return false;
    }
    for (const k in b) if (b[k] !== undefined) n--;
    return n === 0;
}

export function obj(fields: Record<string, Shape> = {}): Shape {
    const keys = Object.keys(fields);
    return {
        clone(v) {
            if (!isObj(v)) return v;
            const out: any = { ...v };
            for (const k of keys) if (k in out && out[k] != null) out[k] = fields[k].clone(out[k]);
            return out;
        },
        equal(a, b) {
            if (a === b) return true;
            if (!isObj(a) || !isObj(b)) return false;
            return sameKeys(a, b, (k, x, y) => {
                const f = fields[k];
                if (!f || x == null || y == null) return Object.is(x, y);
                return f.equal(x, y);
            });
        },
    };
}

export function arr(item: Shape): Shape {
    return {
        clone: v => (Array.isArray(v) ? v.map(x => item.clone(x)) : v),
        equal(a, b) {
            if (a === b) return true;
            if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
            for (let i = 0; i < a.length; i++) if (!item.equal(a[i], b[i])) return false;
            return true;
        },
    };
}

const SHALLOW = obj();
/** An array item that is copied one level if it is an object, shared otherwise. */
const ITEM_ONE_LEVEL: Shape = {
    clone: x => (isObj(x) ? { ...x } : x),
    equal: (x, y) => (isObj(x) && isObj(y) && !Array.isArray(x) && !Array.isArray(y) ? SHALLOW.equal(x, y) : Object.is(x, y)),
};

export const ONE_DEEPER: Shape = {
    clone(v) {
        if (!isObj(v)) return v;
        const out: any = { ...v };
        for (const [k, x] of Object.entries(out)) {
            if (Array.isArray(x)) out[k] = x.map(i => ITEM_ONE_LEVEL.clone(i));
            else if (isObj(x)) out[k] = { ...x };
        }
        return out;
    },
    equal(a, b) {
        if (a === b) return true;
        if (!isObj(a) || !isObj(b)) return false;
        return sameKeys(a, b, (_k, x, y) => {
            if (Array.isArray(x)) {
                if (!Array.isArray(y) || x.length !== y.length) return false;
                for (let i = 0; i < x.length; i++) if (!ITEM_ONE_LEVEL.equal(x[i], y[i])) return false;
                return true;
            }
            if (isObj(x)) return isObj(y) && !Array.isArray(y) && SHALLOW.equal(x, y);
            return Object.is(x, y);
        });
    },
};

// ── The shapes of the document's records ────────────────────────────────────────────────────

/** Frame timelines hold ids only, so they are copied all the way down to each keyframe's ids. */
export const TIMELINE = obj({
    layers: arr(obj({ keyframes: arr(obj({ elementIds: arr(REF) })) })),
    audio: arr(SHALLOW),
});
export const SHALLOW_RECORD = SHALLOW;
export const SLIDE = ONE_DEEPER;
export const SYMBOL = obj({ elements: arr(SHALLOW), timeline: TIMELINE });
export const GRAPHIC_STYLE = obj({ style: SHALLOW });
export const PATTERN = obj({ fill: SHALLOW });
export const PROPERTY_TRACK = obj({ keys: arr(SHALLOW) });
/** Clip definitions are replaced wholesale, never edited in place, so sharing them is safe. */
export const TINYFLY_CLIP = obj({ bindings: SHALLOW });
