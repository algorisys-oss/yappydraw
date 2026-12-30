/**
 * A short list the app keeps in memory and in IndexedDB: saved templates, brand kits.
 *
 * Reads are synchronous. A change shows at once, and is then made to the list as it is STORED,
 * never written over it from memory: this tab may not have loaded the list yet, and another tab
 * may have added to it since.
 */
import { idbGet, idbMigrateFromLocalStorage, idbSet } from './idb-kv';
import { createExclusive } from './exclusive';

type Change<T> = (list: T[]) => T[];

export interface SavedList<T> {
    /** Settles once the stored list is in memory. */
    ready: Promise<void>;
    all(): T[];
    /** Add an item, or replace the one with the same id. */
    put(item: T): void;
    /** False if there is no such item. */
    remove(id: string): boolean;
}

export function createSavedList<T>(key: string, idOf: (item: T) => string): SavedList<T> {
    const exclusive = createExclusive(key);
    let cache: T[] = [];
    /** Changes made before the list was loaded. Null once it is. */
    let early: Change<T>[] | null = [];

    // The queue starts with the load, so no change is written before it.
    const ready = exclusive(async () => {
        try {
            const stored = await idbMigrateFromLocalStorage<T[]>(key, key);
            if (Array.isArray(stored)) cache = early!.reduce((list, change) => change(list), stored);
        } catch (e) {
            console.error(`[saved-list] could not load ${key}:`, e);
        }
        early = null;
    });

    const change = (fn: Change<T>) => {
        cache = fn(cache);
        early?.push(fn);
        void exclusive(async () => {
            const stored = await idbGet<T[]>(key);
            await idbSet(key, Array.isArray(stored) ? fn(stored) : JSON.parse(JSON.stringify(cache)));
        }).catch(e => console.error(`[saved-list] could not save ${key}:`, e));
    };

    return {
        ready,
        all: () => cache,
        put(item) {
            // A plain copy: IndexedDB cannot store the store's proxies, and later edits must not leak in.
            const copy: T = JSON.parse(JSON.stringify(item)), id = idOf(item);
            change(list => list.some(x => idOf(x) === id) ? list.map(x => (idOf(x) === id ? copy : x)) : [...list, copy]);
        },
        remove(id) {
            if (!cache.some(x => idOf(x) === id)) return false;
            change(list => list.filter(x => idOf(x) !== id));
            return true;
        },
    };
}
