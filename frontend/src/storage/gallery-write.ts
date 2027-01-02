/** What everything that changes My Drawings shares: one lock, and writes that say when they failed. */
import { idbSetMany } from './idb-kv';
import { createExclusive } from './exclusive';

/** The lists hold every entry, so changing one is a read-change-write that tabs must take in turn. */
export const exclusive = createExclusive('yappy:drawings');

/**
 * Thrown when a save could not be written to disk because IndexedDB was
 * unavailable. Callers MUST surface this: the alternative is telling someone
 * their work is saved when it is sitting in a map that dies with the tab.
 */
export class StorageUnavailableError extends Error {
    constructor() {
        super('Local storage is unavailable — the drawing was not saved to disk.');
        this.name = 'StorageUnavailableError';
    }
}

/** All of these reach disk, or none do and this throws. */
export async function setAll(entries: [string, unknown][]): Promise<void> {
    if (!await idbSetMany(entries)) throw new StorageUnavailableError();
}
