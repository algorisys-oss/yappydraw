import { store } from '../store/app-store';
import type { DrawingElement } from '../types';

/**
 * Which doodle an element belongs to. The stamp id alone is not enough: duplicate, paste
 * and every other copy path clone the stamp verbatim, so a copy would share its source's
 * id and editing one would rebuild both as one. Those paths all remap `groupIds`, though,
 * so stamp id + group chain separates a copy from its source with no copy path having
 * to know doodles exist. An ungrouped doodle (one role) is just its element.
 */
export function doodleKeyOf(el: DrawingElement): string | null {
    if (!el.doodle) return null;
    return `${el.doodle.id}|${el.groupIds?.length ? el.groupIds.join('/') : el.id}`;
}

/** A member id of the doodle the whole selection belongs to, or null if it is anything else. */
export function selectedDoodleId(): string | null {
    const sel = store.selection;
    if (!sel.length) return null;
    let key: string | null = null;
    for (const sid of sel) {
        const el = store.elements.find(e => e.id === sid);
        const k = el ? doodleKeyOf(el) : null;
        if (!k || (key && k !== key)) return null;
        key = k;
    }
    return sel[0];
}
