/**
 * Long-press opens what a right-click opens. Safari on iPad sends no `contextmenu` for a held
 * finger, so one is sent here. The canvas and the frame grid have detectors of their own.
 */
const HOLD_MS = 500, SLOP = 10; // as on the canvas
/** Places where a hold means something else: typing, layer rename and reorder, a slow button press. */
const SKIP = 'canvas, input, textarea, select, button, [contenteditable="true"], .touch-bar, .toolbar-container, '
    + '.layer-name, .drag-handle, .layer-visibility, .layer-lock';

export function installLongPress(): () => void {
    let timer = 0, x = 0, y = 0, id = -1;
    /** Until when the lift's own mouse events are dropped: they would close the menu just opened. */
    let muteUntil = 0, opened = false;

    const cancel = () => { clearTimeout(timer); timer = 0; };
    const onDown = (e: PointerEvent) => {
        cancel();
        opened = false;
        muteUntil = 0;
        const target = e.target as Element | null;
        if (e.pointerType === 'mouse' || !e.isPrimary || !target?.closest || target.closest(SKIP)) return;
        x = e.clientX; y = e.clientY; id = e.pointerId;
        timer = window.setTimeout(() => {
            timer = 0;
            const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: x, clientY: y, view: window });
            opened = !target.dispatchEvent(ev);
        }, HOLD_MS);
    };
    const onMove = (e: PointerEvent) => { if (timer && e.pointerId === id && Math.hypot(e.clientX - x, e.clientY - y) > SLOP) cancel(); };
    const onUp = (e: PointerEvent) => {
        if (e.pointerId !== id) return;
        cancel();
        if (opened) { opened = false; muteUntil = e.timeStamp + 400; }
    };
    const mute = (e: Event) => { if (opened || e.timeStamp < muteUntil) { e.preventDefault(); e.stopImmediatePropagation(); } };

    const on: [string, (e: any) => void, boolean][] = [
        ['pointerdown', onDown, true], ['pointermove', onMove, true], ['pointerup', onUp, true], ['pointercancel', onUp, true],
        ['mousedown', mute, false], ['mouseup', mute, false], ['click', mute, false],
    ];
    for (const [n, f, passive] of on) window.addEventListener(n, f, { capture: true, passive });
    return () => { cancel(); for (const [n, f] of on) window.removeEventListener(n, f, true); };
}
