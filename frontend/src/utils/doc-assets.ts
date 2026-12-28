/**
 * Images, audio and other embedded files, taken out of a document and put back.
 *
 * A document holds each file inline as a `data:` URL, so one photo can be megabytes, repeated in
 * every copy of the document. `detachAssets` replaces each one with `asset:<SHA-256>` and returns
 * the files separately, one per distinct content. `attachAssets` reverses it exactly.
 *
 * It looks at every string in the document, not at a list of fields: a new field that holds a
 * file is covered without anyone remembering to add it here.
 *
 * The live store, `.yappy` files and exports keep their files inline. References exist only where
 * something stores or sends both halves (version history now, live sessions later).
 */

/** Below this, a reference saves too little to be worth a lookup. */
export const MIN_ASSET_LENGTH = 2048;

const PREFIX = 'asset:';
const isAsset = (v: unknown): v is string =>
    typeof v === 'string' && v.length >= MIN_ASSET_LENGTH && v.startsWith('data:');

export interface DetachedDocument {
    /** The document as JSON, with references in place of the files. */
    json: string;
    /** Hash → the original `data:` URL. */
    assets: Map<string, string>;
}

async function sha256(text: string): Promise<string> {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}

function eachString(value: unknown, visit: (s: string) => void): void {
    if (typeof value === 'string') visit(value);
    else if (value && typeof value === 'object') for (const v of Object.values(value)) eachString(v, visit);
}

/**
 * `doc` must be plain data that nobody edits meanwhile (hashing is async). Returns null where the
 * browser has no `crypto.subtle` (a page served over plain http): keep the files inline there.
 */
export async function detachAssets(doc: unknown): Promise<DetachedDocument | null> {
    if (!globalThis.crypto?.subtle) return null;
    const found = new Set<string>();
    eachString(doc, s => { if (isAsset(s)) found.add(s); });
    const assets = new Map<string, string>(), hashOf = new Map<string, string>();
    for (const data of found) {
        const hash = await sha256(data);
        assets.set(hash, data);
        hashOf.set(data, hash);
    }
    return { json: JSON.stringify(doc, (_k, v) => (isAsset(v) ? PREFIX + hashOf.get(v) : v)), assets };
}

/**
 * Put the files back. Only hashes in `assets` are touched, so text that merely looks like a
 * reference is left alone.
 */
export function attachAssets(json: string, assets: ReadonlyMap<string, string>): any {
    return JSON.parse(json, (_k, v) =>
        (typeof v === 'string' && v.startsWith(PREFIX) ? assets.get(v.slice(PREFIX.length)) ?? v : v));
}
