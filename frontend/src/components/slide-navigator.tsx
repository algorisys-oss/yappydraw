import { For, Show, createSignal, createEffect, onMount, onCleanup } from "solid-js";
import { store, setActiveSlide, addSlide, deleteSlide, duplicateSlide, reorderSlides, insertNewSlide, pageNoun, insertSlideWithLayout, setSlideHidden, setSlideSection } from "../store/app-store";
import { isPagedDocType } from "../types/slide-types";
import { X, Zap, Copy, LayoutTemplate, EyeOff } from "lucide-solid";
import { SLIDE_LAYOUTS } from "../utils/slide-layouts";
import { t } from "../i18n";
import { SlideTransitionPicker } from "./slide-transition-picker";
import "./slide-navigator.css";

export const SlideNavigator = () => {
    let listContainerRef: HTMLDivElement | undefined;
    const [activePickerIndex, setActivePickerIndex] = createSignal<number | null>(null);
    const [pickerPosition, setPickerPosition] = createSignal({ top: 0, left: 0 });
    const [dragOverIndex, setDragOverIndex] = createSignal<number | null>(null);
    const [draggedIndex, setDraggedIndex] = createSignal<number | null>(null);
    const [contextMenu, setContextMenu] = createSignal<{ visible: boolean; x: number; y: number; index: number } | null>(null);
    const [layoutsOpen, setLayoutsOpen] = createSignal(false);

    // Auto-scroll to active slide in the navigator
    createEffect(() => {
        const idx = store.activeSlideIndex;
        if (!listContainerRef) return;
        const child = listContainerRef.children[idx] as HTMLElement | undefined;
        child?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });

    const handleDragStart = (e: DragEvent, index: number) => {
        e.dataTransfer!.effectAllowed = "move";
        e.dataTransfer!.setData("text/plain", index.toString());
        setDraggedIndex(index);
    };

    const handleDragOver = (e: DragEvent, index: number) => {
        e.preventDefault();
        e.dataTransfer!.dropEffect = "move";
        // Prevent highlighting the dragged item itself
        if (draggedIndex() === index) return;
        setDragOverIndex(index);
    };

    const handleDrop = (e: DragEvent, toIndex: number) => {
        e.preventDefault();
        const fromIndex = parseInt(e.dataTransfer!.getData("text/plain"));
        setDragOverIndex(null);

        if (!isNaN(fromIndex) && fromIndex !== toIndex) {
            reorderSlides(fromIndex, toIndex);
        }
    };

    const handleDragEnd = () => {
        setDragOverIndex(null);
        setDraggedIndex(null);
    };

    const getDragClass = (index: number) => {
        if (dragOverIndex() !== index) return '';
        const from = draggedIndex();
        if (from === null) return '';
        return from < index ? 'drag-over-bottom' : 'drag-over-top';
    };

    const togglePicker = (e: MouseEvent, index: number) => {
        e.stopPropagation();
        if (activePickerIndex() === index) {
            setActivePickerIndex(null);
        } else {
            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
            setPickerPosition({
                top: rect.top,
                left: rect.right + 10
            });
            setActivePickerIndex(index);
        }
    };

    const handleContextMenu = (e: MouseEvent, index: number) => {
        e.preventDefault();
        e.stopPropagation();
        setContextMenu({
            visible: true,
            x: e.clientX,
            y: e.clientY,
            index: index
        });
    };

    const closeContextMenu = (e?: Event) => {
        setContextMenu(null);
        // Solid delegates onClick to the document too, so stopPropagation can't keep this
        // listener from seeing the click that opened the layouts menu; look at where it landed.
        if (!(e?.target instanceof Element && e.target.closest('.add-slide-container'))) setLayoutsOpen(false);
    };

    // Close context menu on global click
    onMount(() => {
        document.addEventListener('click', closeContextMenu);
    });

    onCleanup(() => {
        document.removeEventListener('click', closeContextMenu);
    });

    return (
        <Show when={isPagedDocType(store.docType)}>
            <div class="slide-navigator" id="slide-navigator" onClick={() => setActivePickerIndex(null)}>
                <div class="slide-navigator-header">{pageNoun()}s</div>
                <div class="slide-list-container" ref={listContainerRef}>
                    <For each={store.slides}>
                        {(slide, index) => (<>
                            {/* A section starts here: its name heads the slides it covers. */}
                            <Show when={store.docType === 'slides' && slide.section}>
                                <div class="slide-section-header" title={t('sections.headerTitle')}
                                    onDblClick={() => { const n = window.prompt(t('sections.renamePrompt'), slide.section); if (n !== null) setSlideSection(index(), n); }}>
                                    {slide.section}
                                </div>
                            </Show>
                            <div
                                class={`slide-thumbnail-wrapper ${getDragClass(index())} ${slide.hidden ? 'is-hidden' : ''}`}
                                draggable={true}
                                onDragStart={(e) => handleDragStart(e, index())}
                                onDragOver={(e) => handleDragOver(e, index())}
                                onDrop={(e) => handleDrop(e, index())}
                                onDragEnd={handleDragEnd}
                                onContextMenu={(e) => handleContextMenu(e, index())}
                            >
                                <div class="slide-index">{index() + 1}</div>
                                <div
                                    class={`slide-thumbnail ${store.activeSlideIndex === index() ? 'active' : ''}`}
                                    onClick={() => setActiveSlide(index())}
                                >
                                    <button
                                        class="slide-delete-btn"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (confirm(`Delete ${pageNoun()} ${index() + 1}?`)) {
                                                deleteSlide(index());
                                            }
                                        }}
                                        title={`Delete ${pageNoun()}`}
                                    >
                                        <X size={14} />
                                    </button>

                                    <button
                                        class={`transition-toggle-btn ${activePickerIndex() === index() ? 'active' : ''}`}
                                        onClick={(e) => togglePicker(e, index())}
                                        title="Slide Transition"
                                    >
                                        <Zap size={14} />
                                    </button>

                                    <button
                                        class="slide-duplicate-btn"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            duplicateSlide(index());
                                        }}
                                        title={`Duplicate ${pageNoun()}`}
                                    >
                                        <Copy size={14} />
                                    </button>

                                    <Show when={slide.hidden}>
                                        <span class="slide-hidden-badge" title={t('sections.hiddenBadge')} aria-label={t('sections.hiddenBadge')}>
                                            <EyeOff size={14} />
                                        </span>
                                    </Show>

                                    <div class="slide-preview">
                                        <Show when={slide.thumbnail} fallback={
                                            <div class="slide-name-tag">{slide.name || `${pageNoun()} ${index() + 1}`}</div>
                                        }>
                                            <img src={slide.thumbnail} class="slide-thumbnail-img" />
                                        </Show>
                                    </div>
                                </div>

                                <Show when={activePickerIndex() === index()}>
                                    <SlideTransitionPicker
                                        index={index()}
                                        onClose={() => setActivePickerIndex(null)}
                                        position={pickerPosition()}
                                    />
                                </Show>
                            </div>
                        </>)}
                    </For>
                </div>
                <div class="add-slide-container">
                    <button
                        class="add-slide-btn"
                        onClick={() => addSlide()}
                        title={`Add ${pageNoun()} (Ctrl+M)`}
                    >
                        <span class="icon">+ Add {pageNoun()}</span>
                    </button>
                    {/* New slide from a layout, after the current one. Slides only: a design
                        document's pages are free-form. */}
                    <Show when={store.docType === 'slides'}>
                        <button
                            class={`add-slide-layout-btn ${layoutsOpen() ? 'active' : ''}`}
                            onClick={(e) => { e.stopPropagation(); setLayoutsOpen(v => !v); }}
                            title={t('layouts.open')}
                            aria-label={t('layouts.open')}
                            aria-expanded={layoutsOpen()}
                        >
                            <LayoutTemplate size={18} />
                        </button>
                        <Show when={layoutsOpen()}>
                            <div class="slide-layout-menu" role="menu" aria-label={t('layouts.open')} onClick={(e) => e.stopPropagation()}>
                                <div class="slide-layout-menu-title">{t('layouts.heading')}</div>
                                <div class="slide-layout-grid">
                                    <For each={SLIDE_LAYOUTS}>
                                        {(id) => (
                                            <button class="slide-layout-item" role="menuitem" data-layout={id}
                                                onClick={() => { setLayoutsOpen(false); insertSlideWithLayout(id); }}>
                                                {t(`layouts.name.${id}` as any)}
                                            </button>
                                        )}
                                    </For>
                                </div>
                            </div>
                        </Show>
                    </Show>
                </div>

                <Show when={contextMenu() && contextMenu()!.visible}>
                    <div
                        class="slide-context-menu"
                        style={{
                            top: `min(${contextMenu()!.y}px, calc(100vh - 340px))`,
                            left: `${contextMenu()!.x}px`
                        }}
                    >
                        <div class="menu-item" onClick={(e) => {
                            e.stopPropagation();
                            insertNewSlide(contextMenu()!.index, 'before');
                            closeContextMenu();
                        }}>
                            Insert {pageNoun()} Above
                        </div>
                        <div class="menu-item" onClick={(e) => {
                            e.stopPropagation();
                            insertNewSlide(contextMenu()!.index, 'after');
                            closeContextMenu();
                        }}>
                            Insert {pageNoun()} Below
                        </div>
                        <For each={[{ by: -1, label: t('pageTabs.moveUp') }, { by: 1, label: t('pageTabs.moveDown') }]}>
                            {(m) => (
                                <Show when={store.slides[contextMenu()!.index + m.by]}>
                                    <div class="menu-item" onClick={(e) => {
                                        e.stopPropagation();
                                        reorderSlides(contextMenu()!.index, contextMenu()!.index + m.by);
                                        closeContextMenu();
                                    }}>{m.label}</div>
                                </Show>
                            )}
                        </For>
                        {/* Show settings: slides only — a design document isn't presented. */}
                        <Show when={store.docType === 'slides'}>
                            {(() => {
                                const i = contextMenu()!.index;
                                const s = store.slides[i];
                                return (<>
                                    <div class="menu-separator" />
                                    <div class="menu-item" onClick={(e) => { e.stopPropagation(); setSlideHidden(i, !s?.hidden); closeContextMenu(); }}>
                                        {s?.hidden ? t('sections.show') : t('sections.hide')}
                                    </div>
                                    <div class="menu-item" onClick={(e) => {
                                        e.stopPropagation();
                                        closeContextMenu();
                                        const n = window.prompt(s?.section ? t('sections.renamePrompt') : t('sections.addPrompt'), s?.section || '');
                                        if (n !== null) setSlideSection(i, n);
                                    }}>
                                        {s?.section ? t('sections.rename') : t('sections.add')}
                                    </div>
                                    <Show when={s?.section}>
                                        <div class="menu-item" onClick={(e) => { e.stopPropagation(); setSlideSection(i, null); closeContextMenu(); }}>
                                            {t('sections.remove')}
                                        </div>
                                    </Show>
                                </>);
                            })()}
                        </Show>
                    </div>
                </Show>
            </div >
        </Show >
    );
};
