/**
 * Which pages to export. A user writes page numbers, "1-3, 5"; code passes page indexes, [0, 2].
 */
export type PageSelection = string | number[];

/**
 * "1-3, 5" as sorted page indexes without repeats, or null if it isn't a list of pages the
 * document has. "3-" means to the last page and "-3" from the first; "5-3" reads as "3-5".
 */
export const parsePageRange = (text: string, total: number): number[] | null => {
    const out = new Set<number>();
    const parts = text.split(/[,;、，]/).map(p => p.trim()).filter(Boolean);
    for (const part of parts) {
        const m = /^(\d+)?\s*(?:([-–—])\s*(\d+)?)?$/.exec(part);
        if (!m || (!m[1] && !m[3])) return null;
        const a = m[1] ? Number(m[1]) : 1;
        const b = m[3] ? Number(m[3]) : m[2] ? total : a;
        const from = Math.min(a, b), to = Math.max(a, b);
        if (from < 1 || to > total) return null;
        for (let n = from; n <= to; n++) out.add(n - 1);
    }
    return out.size ? [...out].sort((x, y) => x - y) : null;
};

/** The selection as page indexes; undefined means every page. Throws if it names no page or a missing one. */
export const resolvePages = (pages: PageSelection | undefined, total: number): number[] | undefined => {
    if (pages === undefined) return undefined;
    const list = typeof pages === 'string' ? parsePageRange(pages, total) : [...new Set(pages)].sort((a, b) => a - b);
    if (!list?.length || list.some(i => !Number.isInteger(i) || i < 0 || i >= total)) {
        throw new Error(`Not pages of this document: ${typeof pages === 'string' ? pages : JSON.stringify(pages)}`);
    }
    return list;
};
