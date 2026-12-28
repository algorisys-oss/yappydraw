/**
 * Undo/redo. app-store re-exports everything here, so the ~420 `pushToHistory()` call sites
 * import it from the store as they always did.
 *
 * Two engines implement the stacks (see engine-snapshot.ts and engine-diff.ts); this module owns
 * what they share: `withoutHistory` suspension, `withCommandHistory` transactions and the
 * `undoStackLength` / `redoStackLength` the UI reads.
 */
import type { Engine, EngineDeps, HistoryRow } from './engine';
import { createSnapshotEngine } from './engine-snapshot';
import { createDiffEngine } from './engine-diff';
import { createOrderKeys } from './order-keys';

export type HistoryEngineKind = 'snapshot' | 'diff';
export const DEFAULT_HISTORY_ENGINE: HistoryEngineKind = 'diff';
const ENGINE_KEY = 'yappy:historyEngine';

export interface HistoryInit extends Omit<EngineDeps, 'orderKeys'> {
    /** Publish the stack lengths to the store. */
    setLengths(undo: number, redo: number): void;
}

let deps: (HistoryInit & EngineDeps) | null = null;
let engine: Engine | null = null;
let kind: HistoryEngineKind = DEFAULT_HISTORY_ENGINE;

const make = (k: HistoryEngineKind): Engine => (k === 'snapshot' ? createSnapshotEngine(deps!) : createDiffEngine(deps!));
const sync = () => deps!.setLengths(engine!.undoLength(), engine!.redoLength());

/** Called once by app-store, after the store exists. */
export function initHistory(d: HistoryInit) {
    deps = { ...d, orderKeys: createOrderKeys() };
    let saved: string | null = null;
    try { saved = globalThis.localStorage?.getItem(ENGINE_KEY) ?? null; } catch { /* private mode */ }
    kind = saved === 'snapshot' || saved === 'diff' ? saved : DEFAULT_HISTORY_ENGINE;
    engine = make(kind);
}

export const historyEngine = (): HistoryEngineKind => kind;

/**
 * Switch undo engines. Not in the UI: a fallback for one release, in case the change-set engine
 * misbehaves for someone (`Yappy.setHistoryEngine('snapshot')`). Clears history, since the two
 * engines' entries are not interchangeable. `persist` remembers the choice across reloads.
 */
export function setHistoryEngine(k: HistoryEngineKind, persist = true) {
    if (k !== 'snapshot' && k !== 'diff') return;
    kind = k;
    engine = make(k);
    if (persist) { try { globalThis.localStorage?.setItem(ENGINE_KEY, k); } catch { /* private mode */ } }
    sync();
}

/**
 * Depth of `withoutHistory` nesting. While non-zero, `pushToHistory` is a no-op.
 *
 * A counter rather than a boolean so nested calls can't have the inner one switch history
 * back on for the rest of the outer one.
 */
let historySuspended = 0;

/**
 * Run `fn` with undo snapshots suppressed, for a bulk edit that must undo as ONE step.
 *
 * `addElement` snapshots before every single element, which is right for one drawn shape
 * and catastrophic for a generator: a 122-path mandala pushed 122 entries, so undoing it
 * needed 123 presses AND overflowed the 50-deep stack — meaning the mandala could not be
 * undone at all and every earlier state was gone. Callers push one snapshot themselves and
 * wrap the rest.
 *
 * try/finally is not optional: an exception mid-bulk would otherwise leave history
 * suppressed for the rest of the session.
 */
export const withoutHistory = <T>(fn: () => T): T => {
    historySuspended++;
    try { return fn(); } finally { historySuspended--; }
};

/**
 * The command transaction currently open, if any. See `withCommandHistory`.
 *
 * Module-level rather than threaded through, because the whole point is that the existing
 * `pushToHistory()` call sites do not change: they keep calling the same function, and it
 * behaves differently depending on whether a command is running.
 */
let txn: { label: string; pushed: boolean } | null = null;

export const pushToHistory = () => {
    if (historySuspended > 0) return;
    // Inside a command, only the FIRST push records an entry — the rest are the same logical
    // step. That is what turns "a command that happens to call four store functions" into one
    // undo, without editing any of those functions. Lazily, too: a command that returns early
    // without editing never calls pushToHistory at all, so it leaves no entry.
    if (txn) {
        if (txn.pushed) return;
        txn.pushed = true;
    }
    engine!.push(txn?.label ?? null);
    stepSerial++;
    netSteps++;
    sync();
};

/**
 * How many steps have been opened this session. Unlike `undoStackLength` it never stops
 * growing, so it tells two steps apart even once the stack is full at its depth cap (where the
 * length stays at 50 and a "same length = same step" test sees every new step as the old one).
 */
let stepSerial = 0;
export const historyStep = (): number => stepSerial;

/**
 * Run `fn` as one named, atomic history step.
 *
 * Three things fall out of it: the step gets a name in the History panel, several internal
 * pushes collapse into one undo, and a throw leaves the document exactly as it was instead of
 * half-edited.
 *
 * `label` is an i18n key (or plain text) — whatever the History panel should show.
 *
 * Nesting joins the outer transaction rather than opening a second one, so a command built out
 * of other commands is still one undo step.
 *
 * **Async caveat:** the transaction is a single module-level slot, so two overlapping async
 * commands would share it. That is acceptable in a single-user editor driven by one pointer and
 * one keyboard, and the alternative (async context tracking) buys nothing here — but it is why
 * this must not be used to wrap long-running background work.
 */
export function withCommandHistory<T>(label: string, fn: () => T): T {
    if (txn) return fn();                      // nested — the outer transaction owns the entry

    const opened = { label, pushed: false };
    txn = opened;

    // Undo whatever the command managed to do before it threw, and take its entry back off the
    // stack, so a failed command is indistinguishable from one that never ran.
    const rollback = () => {
        if (!opened.pushed) return;
        engine!.rollbackTop();
        netSteps--;
        sync();
    };

    let result: T;
    try {
        result = fn();
    } catch (err) {
        txn = null;
        rollback();
        throw err;
    }

    if (result && typeof (result as any).then === 'function') {
        return (result as any).then(
            (value: unknown) => { txn = null; return value; },
            (err: unknown) => { txn = null; rollback(); throw err; },
        ) as T;
    }

    txn = null;
    return result;
}

/** The label of the step the next undo would reverse, or null. For a menu item or a tooltip. */
export const undoLabel = (): string | null => engine!.undoLabel();

/** The label of the step the next redo would re-apply, or null. */
export const redoLabel = (): string | null => engine!.redoLabel();

export const undo = () => { if (engine!.undoLength()) netSteps--; engine!.undo(); sync(); };
export const redo = () => { if (engine!.redoLength()) netSteps++; engine!.redo(); sync(); };

/**
 * Undo the most recent step and forget it — no redo entry left behind. For a live-edit
 * dialog's Cancel, which must leave history as it found it: a plain `undo()` would park the
 * cancelled edit on the redo stack, where Ctrl+Y brings back what the user just rejected.
 * Callers must check that the top step is theirs (compare `undoStackLength`).
 */
export const discardLastSnapshot = () => {
    if (engine!.undoLength() === 0) return;
    engine!.undo();
    netSteps--;
    engine!.dropRedoTop();
    sync();
};

/**
 * Forget the newest step if it changed nothing (no document edit), giving back the redo entries
 * its push cleared. Document and selection are untouched. For gestures that push before they
 * know whether they will edit: a click on a shape opens a move step, and a click that moves
 * nothing used to leave an empty step behind (Ctrl+Z then seemed to do nothing) and to wipe
 * Redo. Not inside a command transaction, which owns its own step. Returns whether one went.
 */
export const dropEmptyHistoryStep = (): boolean => {
    if (txn || historySuspended > 0) return false;
    const dropped = engine!.dropTopIfEmpty();
    if (dropped) netSteps--;
    sync();
    return dropped;
};

/** Steps opened minus steps taken back, for counting what was opened since a mark. */
let netSteps = 0;

/**
 * Remember the undo history, and return a function that takes back every step opened since: the
 * document, the selection and Redo are as they were, as if the edit had never started. For a
 * touch that began an edit and then turned out to be a pinch or a two-finger tap. Returns
 * whether there was anything to take back.
 */
export const markHistory = (): (() => boolean) => {
    const from = netSteps, redoEntries = engine!.redoEntries();
    return () => {
        if (txn || netSteps <= from) return false;
        while (netSteps > from) { engine!.rollbackTop(); netSteps--; }
        engine!.restoreRedo(redoEntries);
        sync();
        return true;
    };
};

/** History timeline for the panel: past states (oldest→newest), the current
 *  state, then redoable future states. Each entry carries its element count. */
export const getHistoryEntries = (): HistoryRow[] => engine!.rows();

/** Jump to a timeline index (see getHistoryEntries) by undo/redo-ing the delta. */
export const jumpToHistory = (targetIndex: number) => {
    const cur = engine!.undoLength();
    if (targetIndex < cur) { for (let k = 0; k < cur - targetIndex; k++) engine!.undo(); }
    else if (targetIndex > cur) { for (let k = 0; k < targetIndex - cur; k++) engine!.redo(); }
    sync();
};

/** How many record copies history holds. For tests and the memory check. */
export const historyStats = () => engine!.stats();

/** Forget all history (a new or loaded document). */
export const clearHistory = () => {
    engine!.clear();
    sync();
};
