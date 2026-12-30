import { store } from '../store/app-store';
import { doodleKeyOf } from '../api';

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
