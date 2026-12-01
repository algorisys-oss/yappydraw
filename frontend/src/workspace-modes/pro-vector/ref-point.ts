/**
 * The selection bar's reference point — which point of the selection X/Y read and set, and
 * which stays fixed when W/H are typed. A preference, not part of the drawing: kept in
 * localStorage, never in the .yappy file. Default top-left (the bar's behaviour before the
 * picker existed).
 */
import { createSignal } from "solid-js";
import { REF_POINTS, refPointOf, type RefPointId } from "./selection-math";

const KEY = 'yappy.pv.refPoint';

const read = (): RefPointId => {
    try {
        const v = localStorage.getItem(KEY);
        return (REF_POINTS as readonly string[]).includes(v ?? '') ? v as RefPointId : 'tl';
    } catch { return 'tl'; }
};

const [refPointId, setRefSignal] = createSignal<RefPointId>(read());

export { refPointId };
export const currentRefPoint = () => refPointOf(refPointId());

/** Set the reference point. False for an unknown id (nothing changes). */
export function setRefPointId(id: string): boolean {
    if (!(REF_POINTS as readonly string[]).includes(id)) return false;
    setRefSignal(id as RefPointId);
    try { localStorage.setItem(KEY, id); } catch { /* ignore */ }
    return true;
}
