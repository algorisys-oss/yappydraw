/** Makes a bottom panel's height draggable, and remembers it in this browser. */
import { type Component, createSignal } from 'solid-js';
import { t } from '../i18n';
import { store } from '../store/app-store';
import { isPhoneWidth, pageTabsShown, PAGE_TABS_H, SLIDE_NAVIGATOR_W } from '../utils/dock-layout';
import './panel-resize-grip.css';

const MIN_H = 120;
const clampHeight = (h: number) => Math.round(Math.max(MIN_H, Math.min(h, window.innerHeight * 0.7)));

/** Put `style()` on the panel and render `Grip` inside it. Double-click the grip to reset. The style
 *  also keeps the panel clear of the page list (which hid its left side) and the page tabs. */
export function createPanelHeight(storageKey: string, defaultHeight: number) {
    let saved = NaN;
    try { saved = Number(localStorage.getItem(storageKey) ?? NaN); } catch { /* storage blocked */ }
    const [wanted, setWanted] = createSignal(Number.isFinite(saved) && saved > 0 ? saved : defaultHeight);
    const height = () => clampHeight(wanted());
    const save = () => { try { localStorage.setItem(storageKey, String(height())); } catch { /* storage blocked */ } };

    const onPointerDown = (e: PointerEvent) => {
        e.preventDefault();
        const startY = e.clientY, startH = height();
        const move = (ev: PointerEvent) => setWanted(clampHeight(startH + startY - ev.clientY));
        const up = () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
            window.removeEventListener('pointercancel', up);
            save();
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
    };
    const Grip: Component = () => (
        <div class="panel-resize-top" title={t('panelResize')} onPointerDown={onPointerDown}
            onDblClick={() => { setWanted(defaultHeight); save(); }} />
    );
    const style = () => ({
        height: `${height()}px`,
        'margin-left': store.showSlideNavigator && !store.zenMode && !isPhoneWidth() ? `${SLIDE_NAVIGATOR_W}px` : '0',
        'margin-bottom': pageTabsShown() ? `${PAGE_TABS_H}px` : '0',
    });
    return { style, Grip };
}
