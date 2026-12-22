/**
 * Missing fonts: font keys a document uses that this browser cannot draw. They render in the
 * hand-drawn fallback without a word (resolveFontFamily), so the user has to be told.
 *
 * Two ways a key goes missing, both from opening a document made somewhere else:
 *  - `custom-N`: a font file the author added; it lives in their browser's storage only.
 *  - `google-<Family>`: a Google font the author added; this browser can fetch it.
 * Built-in keys never go missing. A custom font of THIS browser counts as available even while
 * it is still activating (fonts activate asynchronously at boot, after the autosave loads).
 */
import type { DrawingElement } from '../types';
import { isRegisteredFontKey } from './text-utils';
import { customFonts } from './custom-fonts';

export interface MissingFont {
    key: string;
    /** How the key can be recovered: fetched from Google Fonts, or the font file added again. */
    kind: 'google' | 'file' | 'unknown';
    /** A readable name: the Google family, or the key itself. */
    name: string;
    /** Objects using it (rich runs and Touch Type letters included; each object counts once). */
    count: number;
}

const GOOGLE = /^google-(.+)$/;

/** Is this key drawable here (or about to be)? */
export function isFontAvailable(key: string): boolean {
    return isRegisteredFontKey(key) || customFonts().some(f => f.key === key);
}

/** Every font key the element's text uses. */
export function fontKeysOf(el: DrawingElement): Set<string> {
    const keys = new Set<string>();
    if (el.fontFamily) keys.add(el.fontFamily);
    for (const spans of [el.richText, el.richContainerText]) for (const s of spans ?? []) if (s.fontFamily) keys.add(s.fontFamily);
    for (const c of el.charTransforms ?? []) if ((c as any)?.font) keys.add((c as any).font);
    return keys;
}

/** The fonts these elements use that this browser cannot draw, most used first. */
export function findMissingFonts(elements: readonly DrawingElement[]): MissingFont[] {
    const counts = new Map<string, number>();
    for (const el of elements) for (const k of fontKeysOf(el)) if (!isFontAvailable(k)) counts.set(k, (counts.get(k) ?? 0) + 1);
    return [...counts].map(([key, count]) => {
        const g = GOOGLE.exec(key);
        return g
            ? { key, kind: 'google' as const, name: g[1], count }
            : { key, kind: /^custom-\d+$/.test(key) ? 'file' as const : 'unknown' as const, name: key, count };
    }).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
}
