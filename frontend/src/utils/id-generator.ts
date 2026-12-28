import { unwrap } from 'solid-js/store';
import { store } from "../store/app-store";

const TYPE_ABBREVIATIONS: Record<string, string> = {
    'rectangle': 'rect',
    'circle': 'circ',
    'triangle': 'tria',
    'diamond': 'diam',
    'hexagon': 'hexa',
    'octagon': 'octa',
    'parallelogram': 'para',
    'arrow': 'arrw',
    'line': 'line',
    'text': 'text',
    'image': 'imag',
    'ink': 'ink_',
    'laser': 'lasr',
    'group': 'grup',
    'slide': 'slid',
    'layer': 'layr',
    'star': 'star',
    'cloud': 'clou',
    'heart': 'hear',
    'cross': 'cros',
    'checkmark': 'chck',
    'capsule': 'caps',
    'stickyNote': 'note',
    'callout': 'call',
    'burst': 'brst',
    'speechBubble': 'bubl',
    'ribbon': 'ribb',
    'database': 'data',
    'document': 'docu',
    'server': 'serv',
    'user': 'user',
    'firewall': 'fire',
    'browser': 'brow',
    'state': 'stat',
    // Fallbacks will take first 4 chars
};

/** A generated id's suffix: `7` (older documents) or `7.k3f` (number + client tag). */
const SUFFIX = /^([1-9]\d*)(?:\.[a-z][a-z0-9]{2})?$/;
const TAG = /^[a-z][a-z0-9]{2}$/;

/** A random client tag: three characters, the first a letter so it never reads as a decimal. */
export const newClientTag = (): string => {
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    const any = letters + '0123456789';
    const pick = (from: string) => from[Math.floor(Math.random() * from.length)];
    return pick(letters) + pick(any) + pick(any);
};

// One per page load, never stored: a duplicated tab copies sessionStorage, and would then
// share the tag with the tab it came from.
let tag = newClientTag();

/** The tag this client puts on every id it makes. */
export const clientTag = (): string => tag;

/** Replace the tag. For a live session whose host finds two people with the same one, and for tests. */
export const setClientTag = (next: string): void => {
    if (!TAG.test(next)) throw new Error(`Invalid client tag: ${next}`);
    tag = next;
};

/** The distinguishing end of an id, for a label: `rect-12.k3f` → `12.k3f`. */
export const shortIdLabel = (id: string): string => {
    const end = id.substring(id.lastIndexOf('-') + 1);
    return SUFFIX.test(end) && end.length <= 10 ? end : id.slice(-4);
};

/** `rectangle` → `rect-`: the 4-character abbreviation ids of this type start with. */
const prefixOf = (type: string): string =>
    `${(TYPE_ABBREVIATIONS[type] || type.substring(0, 4).toLowerCase()).padEnd(4, '_')}-`;

/** The number in an id with this prefix, or 0. */
const numberIn = (id: string | undefined, prefix: string): number =>
    id?.startsWith(prefix) ? Number(SUFFIX.exec(id.substring(prefix.length))?.[1] ?? 0) : 0;

/**
 * The highest number any id with this prefix has in the document. One pass over the raw store:
 * reading every element through Solid's proxies made this most of the cost of a duplicate.
 */
const highestInDocument = (prefix: string): number => {
    const doc = unwrap(store) as any;
    let max = 0;
    const see = (id: string | undefined) => { const n = numberIn(id, prefix); if (n > max) max = n; };
    // Guides live in their own collection, not in `elements`. Without them every guide got
    // `guid-1`, so `updateGuide`/`removeGuide` — which match by id — moved or deleted EVERY
    // guide at once, and a guide selection could never address one line.
    for (const key of ['layers', 'slides', 'states', 'artboards', 'symbols', 'swatches', 'graphicStyles', 'patterns', 'dimensionAnnotations', 'guides']) {
        for (const r of doc[key] ?? []) see(r.id);
    }
    // Live Paint groups, equations (`Yappy.tex`) and groups / clips / traces have no record of
    // their own: their ids are tags on elements. Unseen, a new group re-used an old one's id and
    // the two were cross-wired (two flares selecting together, two equations merging).
    for (const e of doc.elements) {
        see(e.id);
        if (e.livePaintGroupId) see(e.livePaintGroupId);
        if (e.texGroupId) see(e.texGroupId);
        if (e.groupIds) for (const g of e.groupIds) see(g);
    }
    return max;
};

/**
 * Generates a human-readable ID for a given element type, unique across clients.
 * e.g., 'rectangle' -> 'rect-1.k3f'
 *
 * The number is "max + 1" over every id with the same `{abbr}-` prefix, whoever made it, so
 * numbers stay distinct inside a document. The tag (`k3f`) belongs to this page load, so two
 * people or two tabs that both reach 7 at the same moment still get different ids.
 *
 * @param batchIds - Optional set to track IDs generated in the same batch
 *   (e.g. pasting/duplicating multiple elements before they're added to the store).
 *   The set is mutated: the new ID is added to it automatically.
 */
export const generateId = (type: string, batchIds?: Set<string>): string => {
    const prefix = prefixOf(type);
    let max = highestInDocument(prefix);
    if (batchIds) for (const id of batchIds) max = Math.max(max, numberIn(id, prefix));
    const newId = `${prefix}${max + 1}.${tag}`;
    if (batchIds) batchIds.add(newId);
    return newId;
};

/**
 * An id maker for one step that creates many records. It scans the document once per type and
 * then counts, where `generateId` scans it for every id. Use one for the whole step, and do not
 * keep it: it does not see ids made elsewhere after its first of a type.
 */
export const idBatch = (): ((type: string) => string) => {
    const last = new Map<string, number>();
    return type => {
        const prefix = prefixOf(type);
        const n = (last.get(prefix) ?? highestInDocument(prefix)) + 1;
        last.set(prefix, n);
        return `${prefix}${n}.${tag}`;
    };
};
