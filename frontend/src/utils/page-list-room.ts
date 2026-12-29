/**
 * The page list lies over the canvas's left 240px. In a narrow window with a panel docked, or a
 * split view, that leaves no artwork to see, so it steps aside and returns when there is room.
 * Showing it by hand in a narrow window is respected.
 */
import { createEffect, createMemo, on } from 'solid-js';
import { setStore, store } from '../store/app-store';
import { dockInsets, isPagedDocNarrow } from './dock-layout';

export function installPageListRoom(): void {
    const tight = createMemo(() => isPagedDocNarrow(dockInsets()));
    let steppedAside = false;
    createEffect(on([tight, () => store.docType], ([narrow]) => {
        // After the document load that set docType has finished showing the list.
        queueMicrotask(() => {
            if (narrow && store.showSlideNavigator) { steppedAside = true; setStore('showSlideNavigator', false); }
            else if (!narrow && steppedAside) { steppedAside = false; setStore('showSlideNavigator', true); }
        });
    }));
}
