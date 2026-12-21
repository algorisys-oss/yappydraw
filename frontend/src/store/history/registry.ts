/**
 * THE list of undoable document collections. History (both engines) reads and writes the
 * document only through this table, so a collection is either undoable everywhere or nowhere.
 * `history.test.ts` fails if a `SlideDocument` field is in neither this table nor
 * `NOT_UNDOABLE`.
 *
 * Every collection is presented as a list of records with ids. Singletons (`gridSettings`,
 * `canvasBackgroundColor`, `docType`, `animTimeline`) are lists of at most one record with the
 * fixed id `value`; `animScenes`, a map, is a list of `{ k, tl }` records keyed by scene id.
 *
 * The order of the table is the order today's restore wrote the collections in.
 */
import {
    type Shape, REF, SHALLOW_RECORD, SLIDE, SYMBOL, GRAPHIC_STYLE, PATTERN, PROPERTY_TRACK,
    TINYFLY_CLIP, TIMELINE, obj,
} from './shapes';

export interface CollectionSpec<T = any> {
    key: string;
    /** Raw (unwrapped) records, in document order. Never mutate them. */
    read(): readonly T[];
    /** Write a whole collection back, through the same path today's restore used. */
    write(next: T[]): void;
    idOf(r: T): string;
    clone(r: T): T;
    equal(a: T, b: T): boolean;
}

/** What history needs from the store. Passed in by app-store, so this module imports nothing
 *  from it (and there is no import cycle). */
export interface StoreAccess {
    /** The raw document: `unwrap(store)`. */
    raw(): any;
    setStore: (...args: any[]) => void;
    setAnimTimeline: (tl: any) => void;
    reconcile: (v: any) => any;
}

/** Document fields history does not track, on purpose. Listed so a new field is a decision. */
export const NOT_UNDOABLE = [
    'version', 'metadata', 'globalSettings', 'guides', 'symmetry', 'gameScript',
    'gameAuthoringMode', 'sceneBehaviors', 'gameVars', 'blueprints', 'blueprint',
] as const;

const byId = (r: any) => String(r?.id);

export function buildRegistry(s: StoreAccess): CollectionSpec[] {
    const list = (key: string, shape: Shape, idOf: (r: any) => string = byId): CollectionSpec => ({
        key,
        read: () => s.raw()[key] ?? [],
        write: next => s.setStore(key, next),
        idOf,
        clone: shape.clone,
        equal: shape.equal,
    });
    /** A single value as a list of at most one record. */
    const single = (key: string, shape: Shape, write: (v: any) => void, absent: (v: any) => boolean = v => v == null): CollectionSpec => ({
        key,
        read: () => { const v = s.raw()[key]; return absent(v) ? [] : [v]; },
        write: next => write(next[0]),
        idOf: () => 'value',
        clone: shape.clone,
        equal: shape.equal,
    });
    const scene = obj({ tl: TIMELINE });

    return [
        list('elements', SHALLOW_RECORD),
        list('layers', SHALLOW_RECORD),
        list('slides', SLIDE),
        list('states', SHALLOW_RECORD),
        list('symbols', SYMBOL),
        list('artboards', SHALLOW_RECORD),
        list('graphicStyles', GRAPHIC_STYLE),
        list('patterns', PATTERN),
        list('swatches', SHALLOW_RECORD),
        // Merged, as today's restore did: grid settings keep keys an older entry lacks.
        single('gridSettings', SHALLOW_RECORD, v => s.setStore('gridSettings', v)),
        single('canvasBackgroundColor', REF, v => s.setStore('canvasBackgroundColor', v), v => v === undefined),
        single('docType', REF, v => s.setStore('docType', v), v => v === undefined),
        list('compositionTracks', PROPERTY_TRACK, (t: any) => `${t.elementId}:${t.property}`),
        list('tinyflyClips', TINYFLY_CLIP),
        list('dimensionAnnotations', SHALLOW_RECORD),
        // Through setAnimTimeline: it bumps the revision the per-frame caches key on.
        single('animTimeline', TIMELINE, v => s.setAnimTimeline(v ?? null)),
        {
            key: 'animScenes',
            read: () => Object.entries(s.raw().animScenes ?? {}).map(([k, tl]) => ({ k, tl })),
            // reconcile: a plain setStore MERGES records, so deleted scene keys would survive.
            write: next => s.setStore('animScenes', s.reconcile(Object.fromEntries(next.map((r: any) => [r.k, r.tl])))),
            idOf: (r: any) => r.k,
            clone: scene.clone,
            equal: scene.equal,
        },
    ];
}
