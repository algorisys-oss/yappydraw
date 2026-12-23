/**
 * Selection commands that work on whole objects: Invert Selection, cycling with Tab, digging
 * to the object beneath with Alt+click, and Select Same on several properties at once.
 * Pure: the caller passes the elements in their stacking order and says which can be picked.
 *
 * A **unit** is what one click selects: an element, or the whole group it belongs to (inside
 * an isolated group, one level deeper; see `unitGroupId`).
 */
import type { DrawingElement } from '../types';
import { unitGroupId } from './group-utils';

export interface Unit { key: string; ids: string[] }

/**
 * The selectable units, bottom of the stack first. `stack` is every element bottom → top
 * (layer order, then document order); `canPick` leaves out locked and hidden ones.
 */
export function selectionUnits(stack: DrawingElement[], canPick: (el: DrawingElement) => boolean, isolated: string[] = []): Unit[] {
    const iso = isolated[isolated.length - 1];
    const units: Unit[] = [];
    const byKey = new Map<string, Unit>();
    for (const el of stack) {
        if (!canPick(el)) continue;
        if (iso && !el.groupIds?.includes(iso)) continue;      // inside a group: only its members
        const key = unitGroupId(el, isolated) ?? el.id;
        let u = byKey.get(key);
        if (!u) { u = { key, ids: [] }; byKey.set(key, u); units.push(u); }
        u.ids.push(el.id);
    }
    return units;
}

/** Every unit not selected now; nothing selected selects them all. */
export function invertUnits(units: Unit[], selection: string[]): string[] {
    const sel = new Set(selection);
    return units.filter(u => !u.ids.some(id => sel.has(id))).flatMap(u => u.ids);
}

/**
 * The next unit up the stack (`dir` 1) or down it (−1) from the selection, wrapping round.
 * From several selected units it steps on from the highest (going up) or the lowest (going
 * down). Nothing selected: the bottom unit going up, the top one going down.
 */
export function cycleUnits(units: Unit[], selection: string[], dir: 1 | -1): string[] {
    if (units.length === 0) return [];
    const sel = new Set(selection);
    const idx = units.map((u, i) => (u.ids.some(id => sel.has(id)) ? i : -1)).filter(i => i >= 0);
    const n = units.length;
    let next: number;
    if (idx.length === 0) next = dir === 1 ? 0 : n - 1;
    else next = dir === 1 ? (Math.max(...idx) + 1) % n : (Math.min(...idx) - 1 + n) % n;
    return units[next].ids;
}

/**
 * Alt+click: of the objects under the pointer (`hits`, TOP first), the one beneath the
 * selected one, round to the top after the bottom. With none of them selected, the one
 * beneath the topmost, so one Alt+click reaches the object hidden behind the front one.
 * `unitOf` maps an element to its unit key, so a group's own members count as one.
 */
export function digPick(hits: string[], selection: string[], unitOf: (id: string) => string): string | null {
    if (hits.length === 0) return null;
    // One entry per unit, top first.
    const seen = new Set<string>();
    const units: { key: string; id: string }[] = [];
    for (const id of hits) { const k = unitOf(id); if (!seen.has(k)) { seen.add(k); units.push({ key: k, id }); } }
    if (units.length === 1) return units[0].id;
    const selUnits = new Set(selection.map(unitOf));
    let last = -1;
    units.forEach((u, i) => { if (selUnits.has(u.key)) last = i; });
    if (last < 0) return units[1].id;
    return units[(last + 1) % units.length].id;
}

/** The properties Select Same can compare. */
export type SameKey = 'fill' | 'strokeColor' | 'strokeWidth' | 'type' | 'fontFamily' | 'fontSize' | 'opacity' | 'size';
export const SAME_KEYS: SameKey[] = ['fill', 'strokeColor', 'strokeWidth', 'type', 'fontFamily', 'fontSize', 'opacity', 'size'];

const norm = (c: unknown) => {
    const s = typeof c === 'string' ? c.trim().toLowerCase() : '';
    return s === '' || s === 'transparent' || s === 'none' ? 'none' : s;
};

/** Whether `el` matches `ref` on one property. Sizes match within `tol` (world px). */
export function sameOn(key: SameKey, el: DrawingElement, ref: DrawingElement, tol = 0.5): boolean {
    switch (key) {
        case 'fill': return norm(el.backgroundColor) === norm(ref.backgroundColor);
        case 'strokeColor': return norm(el.strokeColor) === norm(ref.strokeColor);
        case 'strokeWidth': return (el.strokeWidth ?? 0) === (ref.strokeWidth ?? 0);
        case 'type': return el.type === ref.type;
        case 'fontFamily': return (el.fontFamily ?? '').toLowerCase() === (ref.fontFamily ?? '').toLowerCase();
        case 'fontSize': return Math.abs((el.fontSize ?? -1) - (ref.fontSize ?? -1)) < 0.01;
        case 'opacity': return (el.opacity ?? 100) === (ref.opacity ?? 100);
        case 'size': return Math.abs(Math.abs(el.width) - Math.abs(ref.width)) <= tol && Math.abs(Math.abs(el.height) - Math.abs(ref.height)) <= tol;
    }
}

/**
 * The candidates that match ALL `keys` against at least ONE reference (TraceDraw's Select
 * Same). No keys or no references: nothing.
 */
export function sameMatches(candidates: DrawingElement[], refs: DrawingElement[], keys: SameKey[], tol = 0.5): string[] {
    if (keys.length === 0 || refs.length === 0) return [];
    return candidates.filter(el => refs.some(ref => keys.every(k => sameOn(k, el, ref, tol)))).map(el => el.id);
}
