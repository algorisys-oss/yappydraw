/** What an undo engine implements. `history/index.ts` owns everything the two share:
 *  `withoutHistory` suspension, `withCommandHistory` transactions, and the store's lengths. */
import type { CollectionSpec } from './registry';
import type { OrderKeys } from './order-keys';

export interface HistoryRow { index: number; count: number; isCurrent: boolean; label: string | null }

export interface Engine {
    /** Start a new step (today: "remember the state before this edit"). */
    push(label: string | null): void;
    undo(): void;
    redo(): void;
    /** A command threw: undo the top step and forget it, leaving no redo entry. */
    rollbackTop(): void;
    /** Forget the top redo entry (live-edit Cancel). */
    dropRedoTop(): void;
    /**
     * If the newest step changed nothing in the document, forget it, and give back the redo
     * entries its push cleared. The document and the selection are left alone. For a gesture
     * that pushes before it knows whether it will edit (a click on a shape). Returns whether a
     * step was dropped.
     */
    dropTopIfEmpty(): boolean;
    /** The redo entries as they are now, and putting them back (a cancelled touch, index.ts). */
    redoEntries(): unknown[];
    restoreRedo(entries: unknown[]): void;
    clear(): void;
    undoLength(): number;
    redoLength(): number;
    undoLabel(): string | null;
    redoLabel(): string | null;
    rows(): HistoryRow[];
    /** How many record copies history holds (entries plus any baseline). For tests and the memory check. */
    stats(): { entries: number; records: number };
}

export interface EngineDeps {
    registry: CollectionSpec[];
    /** Every record's place in its list (order-keys.ts). Outlives an engine. */
    orderKeys: OrderKeys;
    /** The raw document (for element counts). */
    raw(): any;
    selection(): string[];
    /** Restore a selection, filtered to what is still selectable. */
    restoreSelection(ids: string[]): void;
    maxDepth(): number;
    /** Run writes as one reactive update. */
    batch(fn: () => void): void;
    /**
     * Development check: report records whose nested values were edited in place (see
     * engine-diff.ts). Costs a JSON fingerprint of the document per step, so off in production.
     */
    checkInPlace?(): boolean;
    /** Where that check reports. */
    reportInPlace?(message: string): void;
}
