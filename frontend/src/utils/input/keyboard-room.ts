/**
 * Room for the on-screen keyboard. It covers the bottom of the window without resizing it, so
 * docked panels end above it (`--keyboard-h`) and the field being typed in is brought back into
 * view. Works from `visualViewport`; does nothing where no keyboard covers the page.
 */
const MIN_KEYBOARD = 120; // less is a browser bar sliding in or out

export function installKeyboardRoom(): () => void {
    const vv = window.visualViewport;
    if (!vv) return () => {};
    let shown = 0, timer = 0;

    const typingIn = (): HTMLElement | null => {
        const el = document.activeElement as HTMLElement | null;
        return el && (el.isContentEditable || /^(INPUT|TEXTAREA)$/.test(el.tagName)) ? el : null;
    };
    const reveal = () => {
        const el = typingIn();
        if (!el || !shown) return;
        const r = el.getBoundingClientRect();
        if (r.top < vv.offsetTop || r.bottom > vv.offsetTop + vv.height) el.scrollIntoView({ block: 'center' });
    };
    const update = () => {
        // Pinch-zooming the page shrinks the visual viewport too; that is not a keyboard.
        const hidden = vv.scale > 1.01 || !typingIn() ? 0 : Math.round(window.innerHeight - vv.height - vv.offsetTop);
        const next = hidden >= MIN_KEYBOARD ? hidden : 0;
        if (next === shown) return;
        shown = next;
        document.documentElement.style.setProperty('--keyboard-h', `${shown}px`);
        clearTimeout(timer);
        timer = window.setTimeout(reveal, 60);
        // Safari can leave the whole page scrolled up after the keyboard goes. The app never scrolls.
        if (!shown && (window.scrollY || window.scrollX)) window.scrollTo(0, 0);
    };
    const onFocus = () => { if (shown) { clearTimeout(timer); timer = window.setTimeout(reveal, 60); } };
    const onBlur = () => window.setTimeout(update, 100);

    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    document.addEventListener('focusin', onFocus);
    document.addEventListener('focusout', onBlur);
    return () => {
        clearTimeout(timer);
        vv.removeEventListener('resize', update);
        vv.removeEventListener('scroll', update);
        document.removeEventListener('focusin', onFocus);
        document.removeEventListener('focusout', onBlur);
        document.documentElement.style.removeProperty('--keyboard-h');
    };
}
