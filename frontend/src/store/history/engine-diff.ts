/**
 * The change-set engine: a history entry holds only the records its step changed, before and
 * after, instead of a copy of the whole document.
 *
 * - A **baseline** copy of the document is kept, as it was when the open step began. Closing the
 *   step diffs the document against it (`equal` at the depth `clone` copies, see shapes.ts), keeps
 *   the records that differ, and refreshes only those in the baseline. Cost per step: comparisons
 *   over the document, copies of what changed.
 * - `pushToHistory()` closes the open step and opens a new one. The open step already counts as an
 *   entry (`undoLength`), because callers read a rising `undoStackLength` as "an edit happened"
 *   the moment they push: autosave, the doodle dialog's Cancel. A step that changed nothing is
 *   still an entry, as it always was.
 * - **Drift**: edits made while no step is open (code that adjusts the document after an undo,
 *   without pushing). The snapshot engine reverted them on the next undo or redo, because it
 *   restored whole documents; this engine folds them into the entry being undone or redone, so the
 *   result is the same.
 * - A collection with duplicate ids (old documents can have them) is stored whole for that step,
 *   as the snapshot engine stores everything. Correct, just not smaller.
 * - Undo writes changed records as NEW objects and leaves the rest untouched, so identity-keyed
 *   caches (shape geometry, rough.js) invalidate exactly the records that changed. Every object
 *   written to the store is a fresh copy: an entry's own copies never become live records, so a
 *   later in-place merge cannot edit history.
 */
import type { Engine, EngineDeps, HistoryRow } from './engine';
import type { CollectionSpec } from './registry';

const ABSENT: unique symbol = Symbol('absent');
type Val = unknown;

interface RecChange { key: string; id: string; before: Val; after: Val }
interface OrderChange { key: string; before: string[]; after: string[] }
interface WholeChange { key: string; before: unknown[]; after: unknown[] }
interface Delta { recs: RecChange[]; orders: OrderChange[]; wholes: WholeChange[] }
interface Entry {
    label: string | null;
    selBefore: string[];
    selAfter: string[];
    /** Applied in order to go before → after, reversed in reverse order to go back. Normally
     *  one; drift adds another. */
    parts: Delta[];
    countBefore: number;
    countAfter: number;
}
type Side = 'before' | 'after';

/** The baseline's copy of one collection. `byId` is null while it has duplicate ids. */
interface Base { ids: string[]; byId: Map<string, Val> | null; list: Val[] | null }

const hasDup = (ids: string[]) => new Set(ids).size !== ids.length;
const sameIds = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);
const isEmpty = (d: Delta) => !d.recs.length && !d.orders.length && !d.wholes.length;
const reverse = (d: Delta): Delta => ({
    recs: d.recs.map(r => ({ ...r, before: r.after, after: r.before })),
    orders: d.orders.map(o => ({ ...o, before: o.after, after: o.before })),
    wholes: d.wholes.map(w => ({ ...w, before: w.after, after: w.before })),
});

export function createDiffEngine(dep: EngineDeps): Engine {
    const specs = new Map(dep.registry.map(c => [c.key, c]));
    let undoStack: Entry[] = [];
    let redoStack: Entry[] = [];
    let open: { label: string | null; sel: string[]; count: number } | null = null;
    /** The redo entries the open step's push cleared (given back if the step turns out empty). */
    let clearedRedo: Entry[] | null = null;
    const baseline = new Map<string, Base>();

    const fromList = (c: CollectionSpec, list: Val[]): Base => {
        const ids = list.map(r => c.idOf(r));
        return hasDup(ids) ? { ids, byId: null, list } : { ids, byId: new Map(ids.map((id, i) => [id, list[i]])), list: null };
    };
    const baseList = (b: Base): Val[] => b.list ?? b.ids.map(id => b.byId!.get(id));
    const rebaseline = () => {
        baseline.clear();
        for (const c of dep.registry) { baseline.set(c.key, fromList(c, c.read().map(r => c.clone(r)))); reprint(c); }
    };
    const count = () => dep.raw().elements?.length ?? 0;

    // ── Development check: nested values edited in place ──────────────────────────────────────
    // Records are copied, and compared, only as deep as edits merge (shapes.ts). Below that depth
    // they must be REPLACED by every edit; an edit that mutates a nested value in place changes
    // the live record and the history copy together, so the step looks empty and undo silently
    // misses it. That breaks both engines. Here, with the check on, each record's full JSON is
    // remembered, and a record that compares equal but whose JSON changed is reported.
    let prints: Map<string, Map<string, string>> | null = null;
    const fp = (v: unknown) => { try { return JSON.stringify(v) ?? ''; } catch { return ''; } };
    const checking = () => !!dep.checkInPlace?.();
    function reprint(c: CollectionSpec) {
        if (!checking()) { prints = null; return; }
        prints ??= new Map();
        const m = new Map<string, string>();
        for (const r of c.read()) m.set(c.idOf(r), fp(r));
        prints.set(c.key, m);
    }

    /** What changed since the baseline; moves the baseline up to the document. */
    function takeDelta(): Delta {
        const d: Delta = { recs: [], orders: [], wholes: [] };
        for (const c of dep.registry) {
            const base = baseline.get(c.key)!;
            const cur = c.read();
            const curIds = cur.map(r => c.idOf(r));
            if (!base.byId || hasDup(curIds)) {
                const before = baseList(base);
                if (before.length === cur.length && cur.every((r, i) => c.equal(before[i], r))) {
                    if (checking()) reprint(c);   // ids are not unique here: no per-record check
                    continue;
                }
                const after = cur.map(r => c.clone(r));
                d.wholes.push({ key: c.key, before, after });
                baseline.set(c.key, fromList(c, after.map(r => c.clone(r))));
                if (checking()) reprint(c);
                continue;
            }
            const byId = base.byId;
            const seen = new Set<string>();
            for (let i = 0; i < cur.length; i++) {
                const id = curIds[i], r = cur[i];
                seen.add(id);
                if (!byId.has(id)) {
                    const a = c.clone(r);
                    d.recs.push({ key: c.key, id, before: ABSENT, after: a });
                    byId.set(id, c.clone(r));
                } else {
                    const b = byId.get(id);
                    if (c.equal(b, r)) {
                        const was = prints?.get(c.key)?.get(id);
                        if (was !== undefined && was !== fp(r)) {
                            (dep.reportInPlace ?? console.error)(`[history] ${c.key} "${id}" changed in place below the depth history copies: a nested value was mutated instead of replaced, so undo will not restore it.`);
                        }
                        continue;
                    }
                    d.recs.push({ key: c.key, id, before: b, after: c.clone(r) });
                    byId.set(id, c.clone(r));
                }
            }
            for (const id of base.ids) {
                if (seen.has(id)) continue;
                d.recs.push({ key: c.key, id, before: byId.get(id), after: ABSENT });
                byId.delete(id);
            }
            if (!sameIds(base.ids, curIds)) d.orders.push({ key: c.key, before: base.ids, after: curIds });
            base.ids = curIds;
            if (checking()) reprint(c);
        }
        return d;
    }

    /** Write one side of a delta into the document, and move the baseline with it. */
    function applyDelta(d: Delta, side: Side) {
        const keys = new Set([...d.recs.map(r => r.key), ...d.orders.map(o => o.key), ...d.wholes.map(w => w.key)]);
        for (const key of keys) {
            const c = specs.get(key)!;
            const whole = d.wholes.find(w => w.key === key);
            if (whole) {
                const list = whole[side];
                c.write(list.map(r => c.clone(r)));
                baseline.set(key, fromList(c, list.map(r => c.clone(r))));
                if (checking()) reprint(c);
                continue;
            }
            const cur = c.read();
            const curMap = new Map(cur.map(r => [c.idOf(r), r]));
            const vals = new Map<string, Val>();
            for (const r of d.recs) if (r.key === key) vals.set(r.id, r[side]);
            const order = d.orders.find(o => o.key === key);
            const ids = order ? order[side] : cur.map(r => c.idOf(r));
            const target: Val[] = [];
            const targetIds: string[] = [];
            for (const id of ids) {
                const v = vals.has(id) ? vals.get(id) : curMap.get(id);
                if (v === ABSENT || v === undefined) continue;
                target.push(vals.has(id) ? c.clone(v) : v);
                targetIds.push(id);
            }
            c.write(target as any[]);
            // The baseline follows: changed records get their own copy, the rest are untouched.
            const base = baseline.get(key)!;
            if (!base.byId) { baseline.set(key, fromList(c, c.read().map(r => c.clone(r)))); continue; }
            for (const [id, v] of vals) {
                if (v === ABSENT) base.byId.delete(id);
                else base.byId.set(id, c.clone(v));
            }
            base.ids = targetIds;
            if (checking()) reprint(c);
        }
    }

    function applyEntry(e: Entry, side: Side) {
        dep.batch(() => {
            if (side === 'after') for (const p of e.parts) applyDelta(p, 'after');
            else for (let i = e.parts.length - 1; i >= 0; i--) applyDelta(e.parts[i], 'before');
        });
    }

    function close() {
        if (!open) return;
        undoStack.push({
            label: open.label, selBefore: open.sel, selAfter: [...dep.selection()],
            parts: [takeDelta()], countBefore: open.count, countAfter: count(),
        });
        open = null;
    }

    /**
     * Edits made while no step is open ("drift"). The snapshot engine holds a chain of whole
     * states (undo states, the current document, redo states) and captures the current document
     * at every operation, so drift simply becomes part of it. Here the two links that touch the
     * current document absorb it: the top undo entry now ends at the drifted document, and the
     * top redo entry starts from it. With neither, it only moves the baseline.
     */
    function absorbDrift() {
        const drift = takeDelta();
        if (isEmpty(drift)) return;
        if (undoStack.length) {
            const top = undoStack[undoStack.length - 1];
            top.parts.push(drift);
            top.countAfter = count();
        }
        if (redoStack.length) {
            const next = redoStack[redoStack.length - 1];
            next.parts.unshift(reverse(drift));
            next.countBefore = count();
        }
    }

    /** Close the open step, or fold drift into the top entry; then pop it. */
    function popForUndo(): Entry | null {
        if (open) close();
        else {
            if (!undoStack.length) return null;
            absorbDrift();
        }
        return undoStack.pop() ?? null;
    }

    rebaseline();

    return {
        push(label) {
            if (open) close();
            else absorbDrift();
            clearedRedo = redoStack;
            redoStack = [];
            open = { label, sel: [...dep.selection()], count: count() };
            const max = dep.maxDepth();
            while (undoStack.length + 1 > max && undoStack.length) undoStack.shift();
        },
        dropTopIfEmpty() {
            // Only the open step: a closed entry is known to hold changes or to have been
            // kept on purpose by a later push.
            // ...and only while nothing (an undo, a redo, even one with nothing to redo) has
            // happened since its push, as in the snapshot engine.
            if (!open || !clearedRedo) return false;
            const d = takeDelta();
            if (isEmpty(d)) {
                open = null;
                if (clearedRedo && !redoStack.length) redoStack = clearedRedo;
                clearedRedo = null;
                return true;
            }
            // Not empty: close it now with what was taken (the baseline has moved on).
            undoStack.push({ label: open.label, selBefore: open.sel, selAfter: [...dep.selection()], parts: [d], countBefore: open.count, countAfter: count() });
            open = null;
            clearedRedo = null;
            return false;
        },
        undo() {
            clearedRedo = null;
            const e = popForUndo();
            if (!e) return;
            e.selAfter = [...dep.selection()];
            applyEntry(e, 'before');
            dep.restoreSelection(e.selBefore);
            redoStack.push(e);
        },
        redo() {
            clearedRedo = null;
            if (!redoStack.length) return;
            absorbDrift();
            const e = redoStack.pop()!;
            e.selBefore = [...dep.selection()];
            applyEntry(e, 'after');
            dep.restoreSelection(e.selAfter);
            undoStack.push(e);
        },
        rollbackTop() {
            clearedRedo = null;
            const e = popForUndo();
            if (!e) return;
            applyEntry(e, 'before');
            dep.restoreSelection(e.selBefore);
        },
        dropRedoTop() {
            clearedRedo = null;
            // The next redo entry started where the dropped one ended; it now starts here.
            const e = redoStack.pop();
            if (!e || !redoStack.length) return;
            const next = redoStack[redoStack.length - 1];
            next.parts.unshift(...e.parts);
            next.countBefore = e.countBefore;
        },
        clear() {
            undoStack = []; redoStack = []; open = null; clearedRedo = null;
            rebaseline();
        },
        undoLength: () => undoStack.length + (open ? 1 : 0),
        redoLength: () => redoStack.length,
        undoLabel: () => (open ? open.label : undoStack.length ? undoStack[undoStack.length - 1].label : null),
        redoLabel: () => (redoStack.length ? redoStack[redoStack.length - 1].label : null),
        stats() {
            const inDelta = (d: Delta) => d.recs.reduce((t, r) => t + (r.before === ABSENT ? 0 : 1) + (r.after === ABSENT ? 0 : 1), 0)
                + d.wholes.reduce((t, w) => t + w.before.length + w.after.length, 0);
            const entries = [...undoStack, ...redoStack];
            const inBaseline = [...baseline.values()].reduce((t, b) => t + b.ids.length, 0);
            return { entries: entries.length, records: inBaseline + entries.reduce((t, e) => t + e.parts.reduce((u, p) => u + inDelta(p), 0), 0) };
        },
        rows(): HistoryRow[] {
            const past = undoStack.map(e => ({ count: e.countBefore, label: e.label }));
            if (open) past.push({ count: open.count, label: open.label });
            const rows: HistoryRow[] = past.map((p, i) => ({ index: i, count: p.count, isCurrent: false, label: i === 0 ? null : past[i - 1].label }));
            rows.push({ index: past.length, count: count(), isCurrent: true, label: past.length ? past[past.length - 1].label : null });
            redoStack.slice().reverse().forEach((e, j) => rows.push({ index: past.length + 1 + j, count: e.countAfter, isCurrent: false, label: e.label }));
            return rows;
        },
    };
}
