/**
 * Which selected objects a stroke property applies to, and the value they share — the Stroke
 * tab's bookkeeping, kept pure so it is tested without a DOM.
 *
 * Applicability comes from the same `properties` config the Properties panel reads, so the two
 * never disagree: an element supports a key when one of the key's definitions lists its type
 * (or `'all'`) and that definition's `visibleWhen`, if any, holds for it. A key can be declared
 * more than once (different labels per shape); every definition counts.
 */
import { properties } from "../../config/properties";
import type { DrawingElement } from "../../types";

export function supportsKey(el: DrawingElement, key: string): boolean {
    return properties.some(p => p.key === key
        && (p.applicableTo === 'all' || (Array.isArray(p.applicableTo) && p.applicableTo.includes(el.type as any)))
        && (!p.visibleWhen || p.visibleWhen(el)));
}

/** The elements among `els` that `key` applies to. */
export function supporting(els: DrawingElement[], key: string): DrawingElement[] {
    return els.filter(el => supportsKey(el, key));
}

/**
 * The value every supporting element shares (missing = `fallback`), `'mixed'` when they differ,
 * or `undefined` when none supports the key. Arrays compare by content. `supportKey` decides
 * support when the value has no config of its own (a dash pattern follows `strokeStyle`).
 */
export function sharedValue<T>(els: DrawingElement[], key: string, fallback: T, supportKey = key): T | 'mixed' | undefined {
    const sup = supporting(els, supportKey);
    if (!sup.length) return undefined;
    const val = (el: DrawingElement) => ((el as any)[key] ?? fallback) as T;
    const enc = (v: unknown) => JSON.stringify(v ?? null);
    const first = enc(val(sup[0]));
    return sup.every(el => enc(val(el)) === first) ? val(sup[0]) : 'mixed';
}
