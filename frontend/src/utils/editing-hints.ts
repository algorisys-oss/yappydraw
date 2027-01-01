/**
 * Words that tell the author what to do with an empty shape ("Double-click to add values"). They
 * belong to the editor, not to the artwork, so they are drawn only while the editor paints its
 * canvas. Exports, thumbnails and a running presentation leave them out without having to ask.
 */
let shown = false;

/** Run `paint` with the hints drawn, or not. */
export function withEditingHints<T>(show: boolean, paint: () => T): T {
    const before = shown;
    shown = show;
    try { return paint(); } finally { shown = before; }
}

export const editingHintsShown = (): boolean => shown;
