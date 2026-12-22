/**
 * Selection groups: save the current selection under a number (1–9) and get it back with one
 * key. Ctrl+Shift+N saves, Shift+N recalls (CorelDRAW and TraceDraw use Ctrl+N / N, which Yappy
 * already gives to zoom and the tools).
 *
 * Kept for the session, in memory: not saved in the drawing and not part of undo. A group holds
 * ids, so recalling it skips objects that have since been deleted, and objects that are locked
 * or on a hidden layer, as any selection would.
 */
import { store, setStore } from "./app-store";
import { showToast } from "../components/toast";

const groups = new Map<number, string[]>();

const valid = (n: number) => Number.isInteger(n) && n >= 1 && n <= 9;

/** The ids of group `n` that can be selected right now. */
function usable(n: number): string[] {
    const ids = groups.get(n) ?? [];
    const hidden = new Set(store.layers.filter(l => !l.visible).map(l => l.id));
    const have = new Map(store.elements.map(e => [e.id, e]));
    return ids.filter(id => { const e = have.get(id); return !!e && !e.locked && !hidden.has(e.layerId!); });
}

/** Save the selection as group `n` (replacing it). An empty selection clears the group. */
export function storeSelectionGroup(n: number, ids: string[] = [...store.selection]): number {
    if (!valid(n)) return 0;
    if (!ids.length) { groups.delete(n); showToast(`Selection group ${n} cleared`, 'info'); return 0; }
    groups.set(n, [...new Set(ids)]);
    showToast(`Selection group ${n}: ${ids.length} object${ids.length === 1 ? '' : 's'}`, 'success');
    return ids.length;
}

/** Add the selection to group `n` (creating it if needed). Returns the group's size. */
export function addToSelectionGroup(n: number, ids: string[] = [...store.selection]): number {
    if (!valid(n)) return 0;
    const next = [...new Set([...(groups.get(n) ?? []), ...ids])];
    if (next.length) groups.set(n, next);
    return next.length;
}

/** Select group `n`. Returns the ids selected (`[]`, with a message, if there are none). */
export function recallSelectionGroup(n: number): string[] {
    if (!valid(n)) return [];
    const ids = usable(n);
    if (!ids.length) {
        showToast(groups.has(n) ? `Selection group ${n}: nothing left to select` : `Selection group ${n} is empty (Ctrl+Shift+${n} saves the selection)`, 'info');
        return [];
    }
    setStore('selection', ids);
    return ids;
}

/** Every group that has members, as stored (ids may no longer exist). */
export function listSelectionGroups(): Record<number, string[]> {
    return Object.fromEntries([...groups.entries()].sort((a, b) => a[0] - b[0]).map(([k, v]) => [k, [...v]]));
}

/** Forget group `n`, or all groups. */
export function clearSelectionGroups(n?: number): void {
    if (n === undefined) groups.clear(); else groups.delete(n);
}
