/**
 * Run one read-change-write of a stored list at a time, across tabs too: two tabs that each read
 * the list, add an entry and write it back would otherwise lose one of the entries.
 */
export function createExclusive(lock: string): <T>(fn: () => Promise<T>) => Promise<T> {
    let queue: Promise<unknown> = Promise.resolve();
    return <T,>(fn: () => Promise<T>): Promise<T> => {
        const locks = globalThis.navigator?.locks;
        const run = () => (locks ? locks.request(lock, fn) as Promise<T> : fn());
        const result = queue.then(run, run);
        queue = result.catch(() => { });
        return result;
    };
}
