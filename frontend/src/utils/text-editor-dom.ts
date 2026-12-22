/**
 * The text editor that is open on the canvas, found in the DOM: the rich-text editor
 * (contenteditable .rt-editor), or the textarea for plain text and shape labels. Editing state
 * lives inside the canvas component, so panels that work with the edit (Glyphs, Word count)
 * look for the editor itself.
 */
export const openTextEditor = (): HTMLElement | null =>
    (document.querySelector('.rt-editor') as HTMLElement | null) ?? (document.querySelector('textarea[data-text-editor]') as HTMLElement | null);

/** The open editor's current text (what you've typed so far, before it is committed). */
export const openEditorText = (): string | null => {
    const ed = openTextEditor();
    if (!ed) return null;
    return ed instanceof HTMLTextAreaElement ? ed.value : ed.innerText;
};
