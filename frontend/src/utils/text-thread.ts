/**
 * Threaded text — one story flowing through a chain of text frames (Illustrator's threaded
 * area type, Inkscape's flowed text). The story is the FIRST frame's `text`; frames are linked
 * by `threadNext` / `threadPrev`. `flowThread` decides which lines each frame shows, and the
 * store writes that into each frame's derived `threadText`, which every renderer and exporter
 * draws instead of `text` (`displayText`). So nothing that draws text needs to know about
 * other elements.
 *
 * The layout matches the text renderer: lines wrap at the frame width less 4px padding on each
 * side (`wrapText`), the first line starts 4px from the top, and a frame holds as many lines as
 * fit above its bottom padding.
 */

import { caseText } from './text-case';

export const THREAD_PADDING = 4;

export interface ThreadFrame { width: number; height: number }

/** Lines a frame of `height` holds at this size (renderer: top pad + (n−1)·lineHeight + fontSize ≤ height − pad). */
export function frameCapacity(height: number, fontSize: number, lineHeight: number): number {
    if (!(lineHeight > 0) || !(fontSize > 0)) return 0;
    const room = height - THREAD_PADDING * 2 - fontSize;
    return room < 0 ? 0 : Math.floor(room / lineHeight + 1e-9) + 1;
}

/**
 * Split `story` across `frames`. `wrap(text, maxWidth)` breaks one paragraph into lines (the
 * renderer's wrapText with the story's font). Returns each frame's lines and whether text is
 * left over after the last frame (overset). A paragraph cut at a frame's end continues in the
 * next frame, re-wrapped at that frame's width.
 */
export function flowThread(
    story: string, frames: ThreadFrame[], fontSize: number, lineHeight: number,
    wrap: (text: string, maxWidth: number) => string[],
): { lines: string[][]; overset: boolean } {
    const queue = (story ?? '').split('\n');
    const out: string[][] = [];
    for (const f of frames) {
        const cap = frameCapacity(f.height, fontSize, lineHeight);
        const width = Math.max(f.width - THREAD_PADDING * 2, 20);
        const lines: string[] = [];
        while (lines.length < cap && queue.length) {
            const para = queue[0];
            if (para === '') { lines.push(''); queue.shift(); continue; }
            const wrapped = wrap(para, width);
            if (!wrapped.length) { queue.shift(); continue; }
            const take = Math.min(cap - lines.length, wrapped.length);
            lines.push(...wrapped.slice(0, take));
            if (take < wrapped.length) queue[0] = wrapped.slice(take).join(' ');
            else queue.shift();
        }
        out.push(lines);
    }
    // A trailing empty paragraph (the story ends with a newline) isn't overset text.
    const overset = queue.some(p => p.trim() !== '');
    return { lines: out, overset };
}

/** What a text element draws: its thread share when threaded, else its own text. */
/** The frame's share of the story as typed: `displayText` without All Caps (for editors and export formats that keep the setting). */
export const storyText = (el: { text?: string; threadText?: string }): string =>
    typeof el.threadText === 'string' ? el.threadText : (el.text ?? '');

export const displayText = (el: { text?: string; threadText?: string; allCaps?: boolean }): string =>
    caseText(el, typeof el.threadText === 'string' ? el.threadText : (el.text ?? ''));
