/**
 * Invert Selection, Tab cycling, Alt+click digging and Select Same, on the live store.
 * The decisions are in `utils/selection-commands.ts` (pure); this file supplies the stack,
 * what can be picked, and writes the selection.
 */
import { store, setStore, setSelectedTool, isLayerVisible, isLayerLocked } from './app-store';
import { evaluateTimelineAt } from '../utils/animation/frame-timeline-evaluator';
import { unitGroupId } from '../utils/group-utils';
import { selectionUnits, invertUnits, cycleUnits, sameMatches, type SameKey, type Unit } from '../utils/selection-commands';
import type { DrawingElement } from '../types';

/** Can one click select it: unlocked, on a visible unlocked layer, and on the current frame. */
export function canPick(el: DrawingElement, frameVisible?: Set<string> | null): boolean {
    if (el.locked) return false;
    if (!isLayerVisible(el.layerId!) || isLayerLocked(el.layerId!)) return false;
    return !frameVisible || frameVisible.has(el.id);
}

const frameVisible = (): Set<string> | null =>
    store.docType === 'animation' && store.animTimeline
        ? evaluateTimelineAt(store.animCurrentFrame, store.animTimeline, []).visible
        : null;

/** Every element bottom → top: layer order, then document order (what the canvas draws). */
export function stackBottomUp(): DrawingElement[] {
    const order = new Map(store.layers.map(l => [l.id, l.order ?? 0]));
    return store.elements
        .map((el, i) => ({ el, i, o: order.get(el.layerId!) ?? 999 }))
        .sort((a, b) => (a.o - b.o) || (a.i - b.i))
        .map(x => x.el);
}

export function currentUnits(): Unit[] {
    const vis = frameVisible();
    return selectionUnits(stackBottomUp(), el => canPick(el, vis), store.isolatedGroupIds);
}

/** The unit key an element belongs to (its group, or itself). */
export const unitKeyOf = (id: string): string => {
    const el = store.elements.find(e => e.id === id);
    return (el && unitGroupId(el, store.isolatedGroupIds)) ?? id;
};

/** Act-on-objects commands leave the user able to act: the Select tool, as Select All does. */
const armSelect = () => {
    if (store.selectedTool !== 'selection' && store.selectedTool !== 'lasso') setSelectedTool('selection');
};

/** Select what is not selected and deselect what is (nothing selected: everything). */
export function invertSelection(): string[] {
    const ids = invertUnits(currentUnits(), store.selection);
    armSelect();
    setStore('selection', ids);
    return ids;
}

/** Select the next object up the stack (1) or down it (−1), a group as one; wraps round. */
export function cycleSelection(dir: 1 | -1 = 1): string[] {
    const ids = cycleUnits(currentUnits(), store.selection, dir);
    if (ids.length === 0) return [];
    armSelect();
    setStore('selection', ids);
    return ids;
}

/**
 * Select everything that matches the selected objects on ALL of `keys` (each match against
 * one of them is enough). `scope: 'layer'` keeps to the layer of the first selected object.
 * Nothing selected or nothing ticked: the selection stays and [] is returned.
 */
export function selectSame(keys: SameKey[], opts: { scope?: 'all' | 'layer'; tolerance?: number } = {}): string[] {
    const refs = store.selection.map(id => store.elements.find(e => e.id === id)).filter((e): e is DrawingElement => !!e);
    if (refs.length === 0 || keys.length === 0) return [];
    const vis = frameVisible();
    const layer = refs[0].layerId;
    const cands = store.elements.filter(el => canPick(el, vis) && (opts.scope !== 'layer' || el.layerId === layer));
    const ids = sameMatches(cands, refs, keys, opts.tolerance ?? 0.5);
    armSelect();
    setStore('selection', ids);
    return ids;
}
