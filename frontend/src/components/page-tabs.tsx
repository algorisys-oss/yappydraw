/**
 * Page tabs: a design document's pages along the bottom of the canvas, as a spreadsheet shows its
 * sheets. Click to go to a page, double-click to rename, drag to reorder, right-click for the rest.
 * Its height is reserved in dockInsets(), so the canvas ends where the strip begins.
 */
import { For, Show, createEffect, createSignal, onCleanup, onMount, type Component } from 'solid-js';
import { Plus } from 'lucide-solid';
import {
    store, addSlide, deleteSlide, duplicateSlide, insertNewSlide, renameSlide, reorderSlides, setActiveSlide, setPageOrientation,
} from '../store/app-store';
import { pageTabsShown } from '../utils/dock-layout';
import { measureUnit } from '../utils/measure-settings';
import { formatScale, normalizeDrawingScale } from '../utils/units';
import type { Slide } from '../types/slide-types';
import { t } from '../i18n';
import './page-tabs.css';

export const PageTabs: Component = () => {
    let strip: HTMLDivElement | undefined;
    const [renaming, setRenaming] = createSignal<string | null>(null);
    const [menu, setMenu] = createSignal<{ x: number; index: number } | null>(null);
    const [dragged, setDragged] = createSignal<number | null>(null);
    const [over, setOver] = createSignal<number | null>(null);

    // Keep the current page's tab in view.
    createEffect(() => {
        const tab = strip?.children[store.activeSlideIndex];
        void store.slides.length;
        tab?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });

    const closeMenu = (e: Event) => {
        if (e instanceof KeyboardEvent ? e.key === 'Escape' : !(e.target as Element | null)?.closest?.('.page-tab-menu')) setMenu(null);
    };
    onMount(() => {
        document.addEventListener('pointerdown', closeMenu, true);
        document.addEventListener('keydown', closeMenu, true);
    });
    onCleanup(() => {
        document.removeEventListener('pointerdown', closeMenu, true);
        document.removeEventListener('keydown', closeMenu, true);
    });

    const onTabKey = (e: KeyboardEvent, index: number) => {
        const to = e.key === 'ArrowLeft' ? index - 1 : e.key === 'ArrowRight' ? index + 1
            : e.key === 'Home' ? 0 : e.key === 'End' ? store.slides.length - 1 : null;
        if (to !== null) {
            if (to >= 0 && to < store.slides.length) {
                void setActiveSlide(to);
                (strip?.children[to] as HTMLElement | undefined)?.focus();
            }
        } else if (e.key === 'F2') setRenaming(store.slides[index].id);
        else if (e.key === 'Delete') deleteSlide(index);
        else return;
        // Handled here: the canvas must not nudge or delete the selection too.
        e.preventDefault();
        e.stopPropagation();
    };

    /** `1:10` on a page with a scale of its own. */
    const ownScale = (page: Slide) => (page.drawingScale !== undefined && measureUnit() !== 'px' ? formatScale(normalizeDrawingScale(page.drawingScale)) : '');

    const items = (index: number) => {
        const { width, height } = store.slides[index]?.dimensions ?? { width: 1, height: 1 };
        const turnTo = width > height ? 'portrait' as const : 'landscape' as const;
        return [
            { label: t('pageTabs.rename'), run: () => setRenaming(store.slides[index].id) },
            { label: t('pageTabs.duplicate'), run: () => duplicateSlide(index) },
            { label: t('pageTabs.insertBefore'), run: () => insertNewSlide(index, 'before') },
            { label: t('pageTabs.insertAfter'), run: () => insertNewSlide(index, 'after') },
            ...(width === height ? [] : [{ label: t(`pageTabs.${turnTo}`), run: () => setPageOrientation(turnTo, false, index) }]),
            // Dragging a tab needs a mouse; these work with a finger.
            { label: t('pageTabs.moveLeft'), run: () => reorderSlides(index, index - 1), disabled: index === 0 },
            { label: t('pageTabs.moveRight'), run: () => reorderSlides(index, index + 1), disabled: index === store.slides.length - 1 },
            { label: t('pageTabs.delete'), run: () => deleteSlide(index), disabled: store.slides.length < 2 },
        ];
    };

    return (
        <Show when={pageTabsShown()}>
            <div class="page-tabs" style={{ '--tabs-left-min': store.showSlideNavigator ? 'calc(var(--toolbar-left, 0px) + 240px)' : '0px' }}>
                <div class="page-tabs-list" role="tablist" aria-label={t('pageTabs.region')} ref={strip}>
                    <For each={store.slides}>
                        {(page, index) => (
                            <div
                                class="page-tab"
                                classList={{
                                    active: index() === store.activeSlideIndex,
                                    'drop-before': over() === index() && dragged()! > index(),
                                    'drop-after': over() === index() && dragged()! < index(),
                                }}
                                role="tab"
                                tabIndex={index() === store.activeSlideIndex ? 0 : -1}
                                aria-selected={index() === store.activeSlideIndex}
                                title={`${page.name} · ${page.dimensions.width} × ${page.dimensions.height}${ownScale(page) ? ` · ${ownScale(page)}` : ''}`}
                                draggable={renaming() !== page.id}
                                data-internal-drag
                                onClick={() => { if (index() !== store.activeSlideIndex) void setActiveSlide(index()); }}
                                onDblClick={() => setRenaming(page.id)}
                                onKeyDown={(e) => onTabKey(e, index())}
                                onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setMenu({ x: e.clientX, index: index() }); }}
                                onDragStart={(e) => { setMenu(null); setDragged(index()); e.dataTransfer!.effectAllowed = 'move'; e.dataTransfer!.setData('text/plain', page.name); }}
                                onDragOver={(e) => { if (dragged() === null) return; e.preventDefault(); setOver(index()); }}
                                onDrop={(e) => { if (dragged() === null) return; e.preventDefault(); reorderSlides(dragged()!, index()); }}
                                onDragEnd={() => { setDragged(null); setOver(null); }}
                            >
                                <Show when={renaming() === page.id} fallback={<>
                                    <span class="page-tab-name">{page.name}</span>
                                    <Show when={ownScale(page)}><span class="page-tab-scale">{ownScale(page)}</span></Show>
                                </>}>
                                    <input
                                        class="page-tab-input"
                                        aria-label={t('pageTabs.rename')}
                                        value={page.name}
                                        ref={(el) => queueMicrotask(() => { el.focus(); el.select(); })}
                                        onKeyDown={(e) => {
                                            e.stopPropagation();
                                            if (e.key === 'Escape') { e.currentTarget.value = page.name; e.currentTarget.blur(); }
                                            if (e.key === 'Enter') e.currentTarget.blur();
                                        }}
                                        onBlur={(e) => { const name = e.currentTarget.value; setRenaming(null); renameSlide(index(), name); }}
                                    />
                                </Show>
                            </div>
                        )}
                    </For>
                </div>
                <button class="page-tab-add" onClick={() => addSlide()} title={`${t('pageTabs.add')} (Ctrl+M)`} aria-label={t('pageTabs.add')}>
                    <Plus size={14} />
                </button>
                <Show when={menu()}>
                    {(m) => (
                        <div class="page-tab-menu" role="menu" style={{ left: `min(${m().x}px, calc(100vw - 210px))` }}>
                            <For each={items(m().index)}>
                                {(item) => (
                                    <button role="menuitem" disabled={'disabled' in item && item.disabled}
                                        onClick={() => { setMenu(null); item.run(); }}>{item.label}</button>
                                )}
                            </For>
                        </div>
                    )}
                </Show>
            </div>
        </Show>
    );
};
