/**
 * The original engine: every step stores a copy of every record in the document, and undo/redo
 * replace every collection wholesale. Kept as the fallback (`Yappy.setHistoryEngine('snapshot')`)
 * for one release after the change-set engine became the default, and as the reference the
 * differential test holds the change-set engine to.
 */
import type { Engine, EngineDeps, HistoryRow } from './engine';

type Snapshot = Record<string, any[]>;
interface Entry { snap: Snapshot; label: string | null; selection: string[] }

export function createSnapshotEngine(d: EngineDeps): Engine {
    let undoStack: Entry[] = [];
    let redoStack: Entry[] = [];
    /** The redo entries the last push cleared, while that push is still the top step and nothing
     *  else has happened since (null otherwise). Only that step may be dropped as empty, which is
     *  what the change-set engine's "open step" is. */
    let clearedRedo: Entry[] | null = null;

    const capture = (): Snapshot => {
        const out: Snapshot = {};
        for (const c of d.registry) out[c.key] = c.read().map(r => c.clone(r));
        return out;
    };
    // The snapshot's own copies become the live records: the entry is discarded after a restore
    // (undo and redo capture a fresh snapshot for the other stack), so nothing else holds them.
    const restore = (e: Entry) => {
        for (const c of d.registry) c.write(e.snap[c.key]);
        d.restoreSelection(e.selection);
    };

    return {
        push(label) {
            undoStack.push({ snap: capture(), label, selection: [...d.selection()] });
            const max = d.maxDepth();
            while (undoStack.length > max) undoStack.shift();
            clearedRedo = redoStack;
            redoStack = [];
        },
        dropTopIfEmpty() {
            const top = undoStack[undoStack.length - 1];
            if (!top || !clearedRedo) return false;
            for (const c of d.registry) {
                const was = top.snap[c.key], now = c.read();
                if (was.length !== now.length || !now.every((r, i) => c.idOf(r) === c.idOf(was[i]) && c.equal(was[i], r))) { clearedRedo = null; return false; }
            }
            undoStack.pop();
            if (clearedRedo && !redoStack.length) redoStack = clearedRedo;
            clearedRedo = null;
            return true;
        },
        undo() {
            clearedRedo = null;
            if (!undoStack.length) return;
            const prev = undoStack.pop()!;
            // The redo entry carries the SAME label — redoing "Group" is still the Group step — and
            // the selection that is current now, so redo puts you back where undo found you.
            redoStack.push({ snap: capture(), label: prev.label, selection: [...d.selection()] });
            restore(prev);
        },
        redo() {
            clearedRedo = null;
            if (!redoStack.length) return;
            const next = redoStack.pop()!;
            undoStack.push({ snap: capture(), label: next.label, selection: [...d.selection()] });
            restore(next);
        },
        rollbackTop() {
            clearedRedo = null;
            const e = undoStack.pop();
            if (e) restore(e);
        },
        dropRedoTop() { clearedRedo = null; redoStack.pop(); },
        clear() { undoStack = []; redoStack = []; clearedRedo = null; },
        redoEntries: () => redoStack.slice(),
        restoreRedo(entries) { redoStack = entries.slice() as Entry[]; },
        undoLength: () => undoStack.length,
        redoLength: () => redoStack.length,
        undoLabel: () => (undoStack.length ? undoStack[undoStack.length - 1].label : null),
        redoLabel: () => (redoStack.length ? redoStack[redoStack.length - 1].label : null),
        stats() {
            const n = (e: Entry) => Object.values(e.snap).reduce((t, l) => t + l.length, 0);
            return { entries: undoStack.length + redoStack.length, records: [...undoStack, ...redoStack].reduce((t, e) => t + n(e), 0) };
        },
        rows(): HistoryRow[] {
            // Each row is a STATE; its label names the edit that produced it. An entry holds the
            // state BEFORE its edit and is labelled with that edit, so state i was produced by
            // entry i-1, and the first row had no edit before it.
            const past = undoStack.map((e, i) => ({
                index: i, count: e.snap.elements.length, isCurrent: false,
                label: i === 0 ? null : undoStack[i - 1].label,
            }));
            const current = { index: undoStack.length, count: d.raw().elements.length, isCurrent: true, label: this.undoLabel() };
            // A redo entry holds the state AFTER its edit, labelled with that edit.
            const future = redoStack.slice().reverse().map((e, j) => ({ index: undoStack.length + 1 + j, count: e.snap.elements.length, isCurrent: false, label: e.label }));
            return [...past, current, ...future];
        },
    };
}
