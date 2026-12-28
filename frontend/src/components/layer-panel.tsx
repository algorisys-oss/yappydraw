import { type Component, For, createSignal, createEffect, Show, untrack } from 'solid-js';
import { topmostSelectedLayers } from "../store/layer-order";
import { store, addLayer, setActiveLayer, updateLayer, setLayerBlendMode, deleteLayer, duplicateLayer, reorderLayers, toggleLayerGroupingMode, createLayerGroup, toggleLayerGroupExpansion } from '../store/app-store';
import { X, Eye, EyeOff, Plus, Folder, FolderOpen, ChevronRight, Layers, Crown, Lock, Unlock, Copy, Trash2, Box } from 'lucide-solid';
import ObjectTree from './object-tree';
import LayerContextMenu from './layer-context-menu';
import { properties } from '../config/properties';
import type { BlendMode } from '../types';
import { t } from '../i18n';
import './layer-panel.css';

const LayerPanel: Component = () => {
    const [editingId, setEditingId] = createSignal<string | null>(null);
    const [editingName, setEditingName] = createSignal('');
    const [draggedId, setDraggedId] = createSignal<string | null>(null);
    // Which layers have their object list open. Layer-panel state, not document
    // state: which rows you expanded isn't worth saving into the drawing.
    const [openObjects, setOpenObjects] = createSignal<Set<string>>(new Set());
    const objectsOpen = (id: string) => openObjects().has(id);
    const toggleObjects = (id: string, e: Event) => {
        e.stopPropagation();
        setOpenObjects(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };
    const layerObjectCount = (id: string) => store.elements.filter(el => el.layerId === id && !el.isClipMask).length;

    /** Where a release would land: which row, and on which side of it. `'root'` is the
     *  "Move to Top Level" zone in grouping mode. */
    type DropAt = { id: string; place: 'above' | 'below' | 'into' };
    const [dropTarget, setDropTarget] = createSignal<DropAt | null>(null);
    const [contextMenu, setContextMenu] = createSignal<{ x: number; y: number; layerId: string } | null>(null);
    let longPressTimer: number | null = null;
    let fading = false; // the opacity slider is being dragged: the whole drag is one undo step

    // ─── Procreate-style iPad swipe gestures on layer rows ──────────────
    //   swipe LEFT  → reveal an action tray (Lock / Duplicate / Delete)
    //   swipe RIGHT → toggle the row into a multi-select set (Group / Delete bar)
    // Touch/pen only — mouse keeps drag-reorder + the always-visible action
    // buttons. Mirrors happypaint/layer-panel.tsx.
    const SWIPE_THRESHOLD = 48; // px to commit a swipe
    const AXIS_SLOP = 10;       // px before locking horizontal vs vertical
    const TRAY_W = 132;         // revealed action-tray width (px)
    const [revealedId, setRevealedId] = createSignal<string | null>(null);
    const [selectedIds, setSelectedIds] = createSignal<Set<string>>(new Set());
    const [swipe, setSwipe] = createSignal<{ id: string; dx: number } | null>(null);
    let swipeStart: { id: string; x: number; y: number; axis: 'h' | 'v' | null } | null = null;
    let lastSwipeEndAt = 0; // suppress a click for a short window after a swipe

    const toggleSelected = (id: string) => setSelectedIds(prev => {
        const next = new Set<string>(prev);
        next.has(id) ? next.delete(id) : next.add(id);
        return next;
    });
    const clearSelection = () => setSelectedIds(new Set<string>());
    /** The row a Shift-click measures its range from — the last plainly-clicked row. */
    const [rangeAnchor, setRangeAnchor] = createSignal<string | null>(null);

    const onSwipeMove = (e: PointerEvent) => {
        if (!swipeStart) return;
        const dx = e.clientX - swipeStart.x;
        const dy = e.clientY - swipeStart.y;
        if (swipeStart.axis === null) {
            if (Math.abs(dx) > AXIS_SLOP && Math.abs(dx) > Math.abs(dy)) {
                swipeStart.axis = 'h';
                handlePointerUp(); // a horizontal swipe isn't a long-press rename
            } else if (Math.abs(dy) > AXIS_SLOP) {
                endSwipeTracking(); // vertical — let the list scroll
                return;
            } else return;
        }
        if (swipeStart.axis === 'h') {
            e.preventDefault();
            const clamped = Math.max(-(TRAY_W + 24), Math.min(TRAY_W + 24, dx));
            setSwipe({ id: swipeStart.id, dx: clamped });
        }
    };

    const onSwipeUp = () => {
        if (swipeStart?.axis === 'h') {
            const dx = swipe()?.dx ?? 0;
            const id = swipeStart.id;
            lastSwipeEndAt = Date.now(); // the trailing click must not re-activate the layer
            if (dx <= -SWIPE_THRESHOLD) setRevealedId(id);
            else if (dx >= SWIPE_THRESHOLD) { toggleSelected(id); setRevealedId(r => (r === id ? null : r)); }
            else if (revealedId() === id && dx > 8) setRevealedId(null);
        }
        endSwipeTracking();
    };

    const endSwipeTracking = () => {
        swipeStart = null;
        setSwipe(null);
        window.removeEventListener('pointermove', onSwipeMove);
        window.removeEventListener('pointerup', onSwipeUp);
        window.removeEventListener('pointercancel', onSwipeUp);
    };

    const startSwipe = (id: string, e: PointerEvent) => {
        // Works for mouse too. Reorder is confined to the grip handle, whose own
        // pointerdown stops propagation, so a horizontal drag on the row body reaches this
        // swipe handler and a vertical drag on the grip never becomes a swipe.
        if ((e.target as HTMLElement).closest('button, input, .drag-handle, .expander')) return;
        swipeStart = { id, x: e.clientX, y: e.clientY, axis: null };
        window.addEventListener('pointermove', onSwipeMove, { passive: false });
        window.addEventListener('pointerup', onSwipeUp);
        window.addEventListener('pointercancel', onSwipeUp);
    };

    // Live horizontal offset for a row: the in-flight swipe, else the parked
    // revealed-tray position, else 0.
    const swipeOffset = (id: string): number => {
        const s = swipe();
        if (s && s.id === id) return s.dx;
        if (revealedId() === id) return -TRAY_W;
        return 0;
    };

    const groupSelectedLayers = () => {
        const ids = [...selectedIds()];
        if (ids.length === 0) return;
        if (!store.layerGroupingModeEnabled) toggleLayerGroupingMode();
        const gid = createLayerGroup();
        ids.forEach(id => updateLayer(id, { parentId: gid }));
        clearSelection();
    };

    const deleteSelectedLayers = async () => {
        // A selected group already covers its selected children, and each delete may ask a
        // question, so ask once per top-level layer and one at a time.
        const ids = topmostSelectedLayers(store.layers, [...selectedIds()]);
        clearSelection();
        for (const id of ids) {
            if (store.layers.length <= 1) break; // always keep one layer
            await deleteLayer(id);
        }
    };


    /**
     * Click selects. Shift-click extends the selection to a RANGE, Ctrl/Cmd-click toggles one
     * row — the convention in every file list and every layers panel there is. Multi-select
     * existed here but the only way to reach it was to SWIPE a row sideways, a touch gesture on
     * a desktop panel, so "pressing shift should select multiple layer" was effectively a
     * missing feature (Anshika, Sep 2026). The anchor is the last plainly-clicked row.
     */
    const handleLayerClick = (id: string, e?: MouseEvent) => {
        const rows = displayLayers().items.map((l: any) => l.id);
        if (e?.shiftKey && rangeAnchor()) {
            const a = rows.indexOf(rangeAnchor()!), b = rows.indexOf(id);
            if (a >= 0 && b >= 0) {
                const [lo, hi] = a < b ? [a, b] : [b, a];
                setSelectedIds(new Set(rows.slice(lo, hi + 1)));
                setActiveLayer(id);
                return;
            }
        }
        if (e && (e.ctrlKey || e.metaKey)) {
            toggleSelected(id);
            setRangeAnchor(id);
            setActiveLayer(id);
            return;
        }
        clearSelection();
        setRangeAnchor(id);
        setActiveLayer(id);
    };

    const handleToggleVisibility = (id: string, e: MouseEvent) => {
        e.stopPropagation();
        const layer = store.layers.find(l => l.id === id);
        if (layer) {
            updateLayer(id, { visible: !layer.visible }, true);
        }
    };

    const handleToggleLock = (id: string, e: MouseEvent) => {
        e.stopPropagation();
        const layer = store.layers.find(l => l.id === id);
        if (layer) {
            updateLayer(id, { locked: !layer.locked }, true);
        }
    };


    const handleDeleteLayer = (id: string, e: MouseEvent) => {
        e.stopPropagation();
        if (store.layers.length > 1) {
            deleteLayer(id);
        }
    };

    const handleDuplicateLayer = (id: string, e: MouseEvent) => {
        e.stopPropagation();
        duplicateLayer(id);
    };

    const startEditing = (id: string, currentName: string, e: Event) => {
        e.stopPropagation();
        setEditingId(id);
        setEditingName(currentName);
    };

    const saveRename = (id: string) => {
        const newName = editingName().trim();
        if (newName && newName !== store.layers.find(l => l.id === id)?.name) {
            updateLayer(id, { name: newName }, true);
        }
        setEditingId(null);
        setEditingName('');
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditingName('');
    };

    const handleRenameKeyDown = (e: KeyboardEvent, id: string) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            saveRename(id);
        } else if (e.key === 'Escape') {
            e.preventDefault();
            cancelEditing();
        }
    };

    const handlePointerDown = (id: string, name: string, e: PointerEvent) => {
        longPressTimer = window.setTimeout(() => {
            startEditing(id, name, e);
        }, 500);
    };

    const handlePointerUp = () => {
        if (longPressTimer) {
            clearTimeout(longPressTimer);
            longPressTimer = null;
        }
    };

    // ─── Drag-to-reorder ────────────────────────────────────────────────
    // Pointer events, not HTML5 drag-and-drop. That is a deliberate choice and it fixed a
    // real bug (#323): with `DataTransfer`, ANY other listener on the way up can change the
    // drag out from under the panel, and app.tsx's global image-drop handler did exactly
    // that — forcing `dropEffect = 'copy'` onto a drag that had declared `effectAllowed =
    // 'move'`, an illegal pair the browser answers by refusing the drop outright, with no
    // `drop` event and a no-entry cursor. A pointer drag carries no shared state, so nothing
    // can invalidate it from a distance. (happypaint's panel has always worked this way.)
    //
    // Rows register themselves here so a drop target can be resolved from the pointer's Y,
    // which is also what lets the drag work over the panel's padding and header rather than
    // only over a row's own box.
    const rowEls = new Map<string, HTMLElement>();
    const registerRow = (id: string, el: HTMLElement | undefined) => {
        if (el) rowEls.set(id, el); else rowEls.delete(id);
    };

    /**
     * Where a release at `clientY` would put the dragged layer.
     *
     * `place` is the half of the row the pointer is in: the top half inserts ABOVE that row
     * (higher in the stack), the bottom half BELOW it. That is a more precise promise than
     * the old "drop onto a row" — on a long list, "it will land here" is the question you are
     * actually asking, and the indicator can answer it exactly.
     *
     * A group row in grouping mode keeps a third option: the outer thirds insert beside it,
     * the middle drops INTO it. Mirrors happypaint's resolveDrop.
     */
    const resolveDrop = (clientY: number, clientX?: number): { id: string; place: 'above' | 'below' | 'into' } | null => {
        // "Move to Top Level" is resolved by geometry like the rows. It used pointerenter /
        // pointerup of its own, but the drag captures the pointer on the handle, so those events
        // never reached the zone and dropping on it did nothing.
        const zone = rootZoneEl?.getBoundingClientRect();
        if (zone && zone.height > 0 && clientY >= zone.top && clientY <= zone.bottom
            && (clientX === undefined || (clientX >= zone.left && clientX <= zone.right))) {
            return { id: 'root', place: 'into' };
        }
        for (const [id, el] of rowEls) {
            const r = el.getBoundingClientRect();
            if (r.height <= 0 || clientY < r.top || clientY > r.bottom) continue;
            const frac = (clientY - r.top) / r.height;
            const layer = store.layers.find(l => l.id === id);
            if (store.layerGroupingModeEnabled && layer?.isGroup) {
                if (frac < 0.25) return { id, place: 'above' };
                if (frac > 0.75) return { id, place: 'below' };
                return { id, place: 'into' };
            }
            return { id, place: frac < 0.5 ? 'above' : 'below' };
        }
        return null;
    };

    // Where the ghost sits. HTML5 drag-and-drop rendered a drag image for free; a pointer
    // drag does not, and without one the only feedback is a dimmed row you may have already
    // scrolled away from — you lose track of what you are carrying.
    const [ghost, setGhost] = createSignal<{ x: number; y: number } | null>(null);

    let rootZoneEl: HTMLDivElement | undefined;
    let listEl: HTMLDivElement | undefined;

    // Auto-scroll while the pointer rests near the list's top or bottom edge. Driven by rAF, not
    // pointermove: a pen held still at the edge sends no moves, so a move-driven scroll stalls
    // exactly when you are waiting for the list to bring the target row into view.
    let lastDragY = 0, lastDragX = 0, scrollRaf = 0;
    const EDGE = 36;
    // The list only scrolls itself when the panel has a fixed height; docked, it grows and an
    // ancestor scrolls instead. Use whichever element actually overflows.
    const scroller = (): HTMLElement | null => {
        for (let el: HTMLElement | null = listEl ?? null; el; el = el.parentElement) {
            if (/(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1) return el;
        }
        return null;
    };
    const autoScroll = () => {
        scrollRaf = 0;
        const sc = draggedId() ? scroller() : null;
        if (!draggedId()) return;
        if (!sc) { scrollRaf = requestAnimationFrame(autoScroll); return; }
        const r = sc.getBoundingClientRect();
        const dy = lastDragY < r.top + EDGE ? -(r.top + EDGE - lastDragY)
            : lastDragY > r.bottom - EDGE ? lastDragY - (r.bottom - EDGE) : 0;
        if (dy !== 0) {
            sc.scrollTop += Math.max(-18, Math.min(18, dy / 2));
            const hit = resolveDrop(lastDragY, lastDragX);
            setDropTarget(hit && hit.id !== draggedId() ? hit : null);
        }
        scrollRaf = requestAnimationFrame(autoScroll);
    };

    const onDragMove = (e: PointerEvent) => {
        lastDragY = e.clientY; lastDragX = e.clientX;
        const hit = resolveDrop(e.clientY, e.clientX);
        setDropTarget(hit && hit.id !== draggedId() ? hit : null);
        setGhost({ x: e.clientX, y: e.clientY });
        if (!scrollRaf) scrollRaf = requestAnimationFrame(autoScroll);
    };

    const onDragUp = () => {
        const sourceId = draggedId();
        const drop = dropTarget();
        endDrag();
        if (sourceId && drop) applyDrop(sourceId, drop.id === 'root' ? null : drop.id, drop.place);
    };

    const endDrag = () => {
        const id = draggedId();
        if (id) rowEls.get(id)?.closest('.layer-row')?.setAttribute('style', '');
        setDraggedId(null);
        setDropTarget(null);
        setGhost(null);
        if (scrollRaf) { cancelAnimationFrame(scrollRaf); scrollRaf = 0; }
        window.removeEventListener('pointermove', onDragMove);
        window.removeEventListener('pointerup', onDragUp);
        window.removeEventListener('pointercancel', endDrag);
    };

    // Selecting artwork on the canvas already moves the ACTIVE layer to the one that owns it
    // (see the effect in canvas.tsx). On a long list that highlight is often scrolled out of
    // sight, which reads as "selecting an object doesn't select its layer" — so bring the row
    // to the user rather than making them hunt for it (Anshika, Sep 2026).
    createEffect(() => {
        const id = store.activeLayerId;
        // Inside a collapsed group the row isn't rendered at all, so there was nothing to scroll
        // to and no highlight. Expand its ancestors first, as Illustrator's "Locate Object" does.
        if (store.layerGroupingModeEnabled) {
            untrack(() => {
                const seen = new Set<string>();
                for (let p = store.layers.find(l => l.id === id)?.parentId; p && !seen.has(p); p = store.layers.find(l => l.id === p)?.parentId) {
                    seen.add(p);
                    if (store.layers.find(l => l.id === p)?.expanded === false) updateLayer(p, { expanded: true });
                }
            });
        }
        queueMicrotask(() => rowEls.get(id)?.scrollIntoView({ block: 'nearest' }));
    });

    const startDrag = (id: string, e: PointerEvent) => {
        e.preventDefault();
        e.stopPropagation();
        // A pen or finger dragging DOWN a scrollable list is a pan gesture as far as the browser
        // is concerned: it claims the pointer and fires `pointercancel`, which tore the reorder
        // down mid-drag. preventDefault() on pointerdown does not stop that — only `touch-action:
        // none` does (set on .drag-handle in the CSS), and capturing the pointer keeps the move
        // events coming even if the row re-renders under the stylus. This is why reordering
        // "works fine with the touchpad" but not with a pen (reported by Anshika, Sep 2026).
        try { (e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId); } catch { /* not captureable */ }
        setDraggedId(id);
        setDropTarget(null);
        const row = rowEls.get(id)?.closest('.layer-row') as HTMLElement | null;
        if (row) row.style.opacity = '0.5';
        setGhost({ x: e.clientX, y: e.clientY });
        window.addEventListener('pointermove', onDragMove);
        window.addEventListener('pointerup', onDragUp);
        window.addEventListener('pointercancel', endDrag);
    };

    /** Move `sourceId` to `targetId`'s place. Unchanged from the drag-and-drop version —
     *  only how the two ids are gathered has changed. */
    const applyDrop = (sourceId: string | null, targetId: string | null, place: 'above' | 'below' | 'into' = 'above') => {
        if (!sourceId) return;

        if (targetId === null) {
            // Drop on empty area -> Move to top level
            updateLayer(sourceId, { parentId: undefined });
            setDraggedId(null);
            setDropTarget(null);
            return;
        }

        const sourceLayer = store.layers.find(l => l.id === sourceId);
        const targetLayer = store.layers.find(l => l.id === targetId);

        if (sourceId && sourceId !== targetId && sourceLayer && targetLayer) {
            // Into a group — only when the pointer was over its middle band.
            if (place === 'into' && store.layerGroupingModeEnabled && targetLayer.isGroup) {
                updateLayer(sourceId, { parentId: targetId as string });
                setDraggedId(null);
                setDropTarget(null);
                return;
            }

            // Insert beside the target. `reorderLayers` splices out and re-inserts, so its
            // `to` is an index in the list AFTER the removal — computing it there directly
            // avoids reasoning about which way the indices shift.
            //
            // `store.layers` runs bottom-to-top while the panel lists top-first, so "above"
            // on screen is the HIGHER store index: insert after the target, not before it.
            const srcIndex = store.layers.findIndex(l => l.id === sourceId);
            const without = store.layers.filter(l => l.id !== sourceId);
            const t = without.findIndex(l => l.id === targetId);

            if (srcIndex !== -1 && t !== -1) {
                reorderLayers(srcIndex, place === 'above' ? t + 1 : t);

                // If reordering within groups, might need to inherit parent
                if (store.layerGroupingModeEnabled) {
                    updateLayer(sourceId, { parentId: targetLayer.parentId ?? undefined });
                }
            }
        }

        setDraggedId(null);
        setDropTarget(null);
    };

    const displayLayers = () => {
        if (!store.layerGroupingModeEnabled) {
            return { items: [...store.layers].reverse(), depths: new Map<string, number>() };
        }

        const items: any[] = [];
        const depths = new Map<string, number>();
        const sortedAll = [...store.layers].sort((a, b) => b.order - a.order);

        const visit = (layerId: string | undefined, depth: number) => {
            const children = sortedAll.filter(l => l.parentId === layerId);
            children.forEach(child => {
                items.push(child);
                depths.set(child.id, depth);
                if (child.isGroup && child.expanded) {
                    visit(child.id, depth + 1);
                }
            });
        };

        const topLevel = sortedAll.filter(l => !l.parentId);
        topLevel.forEach(item => {
            items.push(item);
            depths.set(item.id, 0);
            if (item.isGroup && item.expanded) {
                visit(item.id, 1);
            }
        });

        return { items, depths };
    };

    const colorTags = [
        { name: 'None', value: undefined, color: 'transparent' },
        { name: 'Red', value: '#ff4d4d', color: '#ff4d4d' },
        { name: 'Orange', value: '#ffab40', color: '#ffab40' },
        { name: 'Yellow', value: '#ffd740', color: '#ffd740' },
        { name: 'Green', value: '#69f0ae', color: '#69f0ae' },
        { name: 'Blue', value: '#40c4ff', color: '#40c4ff' },
        { name: 'Purple', value: '#e040fb', color: '#e040fb' },
    ];

    return (
        <>
                <div class="layer-toolbar">
                    <div
                        class={`group-mode-toggle ${store.layerGroupingModeEnabled ? 'active' : ''}`}
                        onClick={toggleLayerGroupingMode}
                        title="Toggle Grouping Mode"
                    >
                        <Layers size={14} />
                        <span>Groups</span>
                    </div>
                    <button class="icon-button" onClick={() => createLayerGroup()} title="New Group" disabled={store.layers.length >= store.maxLayers}>
                        <Folder size={16} />
                    </button>
                    <button class="icon-button" onClick={() => addLayer()} title="Add new layer" disabled={store.layers.length >= store.maxLayers}>
                        <Plus size={16} />
                    </button>
                </div>

                    <div class="layer-properties">
                        <div class="opacity-control">
                            <span class="label">Opacity</span>
                            <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.1"
                                value={store.layers.find(l => l.id === store.activeLayerId)?.opacity ?? 1}
                                onInput={(e) => {
                                    const val = parseFloat(e.currentTarget.value);
                                    updateLayer(store.activeLayerId, { opacity: val }, !fading);
                                    fading = true;
                                }}
                                onChange={() => { fading = false; }}
                                title={`Opacity: ${Math.round((store.layers.find(l => l.id === store.activeLayerId)?.opacity ?? 1) * 100)}%`}
                            />
                        </div>
                        {/* Blend mode for the whole layer, e.g. a paper texture set to Multiply
                            over the artwork beneath. Same list as an object's Blend Mode. */}
                        <div class="blend-control">
                            <span class="label">{t('layers.blend')}</span>
                            <select
                                value={store.layers.find(l => l.id === store.activeLayerId)?.blendMode ?? 'normal'}
                                onChange={(e) => setLayerBlendMode(store.activeLayerId, e.currentTarget.value as BlendMode)}
                                title={t('layers.blendTip')}
                            >
                                <For each={properties.find(p => p.key === 'blendMode')?.options ?? []}>
                                    {(o) => <option value={String(o.value)}>{o.label}</option>}
                                </For>
                            </select>
                        </div>
                        <div class="background-control">
                            <span class="label">Background</span>
                            <div style={{ display: 'flex', gap: '8px', 'align-items': 'center' }}>
                                <button
                                    class={`color-swatch-mini ${store.layers.find(l => l.id === store.activeLayerId)?.backgroundColor === 'transparent' ? 'transparent' : ''}`}
                                    style={{
                                        background: store.layers.find(l => l.id === store.activeLayerId)?.backgroundColor === 'transparent'
                                            ? 'white'
                                            : (store.layers.find(l => l.id === store.activeLayerId)?.backgroundColor || 'transparent')
                                    }}
                                    onClick={() => {
                                        const current = store.layers.find(l => l.id === store.activeLayerId)?.backgroundColor;
                                        if (current === 'transparent') {
                                            updateLayer(store.activeLayerId, { backgroundColor: '#ffffff' });
                                        } else {
                                            updateLayer(store.activeLayerId, { backgroundColor: 'transparent' });
                                        }
                                    }}
                                    title="Toggle transparent / color"
                                />
                                <Show when={store.layers.find(l => l.id === store.activeLayerId)?.backgroundColor !== 'transparent'}>
                                    <input
                                        type="color"
                                        style={{ width: '24px', height: '20px', padding: '0', border: 'none', cursor: 'pointer' }}
                                        value={store.layers.find(l => l.id === store.activeLayerId)?.backgroundColor || '#ffffff'}
                                        onInput={(e) => {
                                            updateLayer(store.activeLayerId, { backgroundColor: e.currentTarget.value });
                                        }}
                                    />
                                </Show>
                            </div>
                        </div>
                        <div class="color-tag-control">
                            <span class="label">Tag</span>
                            <div class="color-tag-options">
                                <For each={colorTags}>
                                    {(tag) => (
                                        <div
                                            class={`color-tag-option ${tag.value === undefined ? 'none' : ''} ${store.layers.find(l => l.id === store.activeLayerId)?.colorTag === tag.value ? 'active' : ''}`}
                                            style={{ 'background-color': tag.color }}
                                            onClick={() => updateLayer(store.activeLayerId, { colorTag: tag.value })}
                                            title={tag.name}
                                        />
                                    )}
                                </For>
                            </div>
                        </div>
                    </div>
                    <Show when={selectedIds().size > 0}>
                        <div class="layer-multiselect-bar">
                            <span class="ms-count">{selectedIds().size} selected</span>
                            <div class="ms-actions">
                                <button class="ms-btn ms-group" onClick={groupSelectedLayers} title="Group selected layers">
                                    <Folder size={14} /> Group
                                </button>
                                <button class="ms-btn ms-delete" onClick={deleteSelectedLayers} title="Delete selected layers" disabled={store.layers.length <= 1}>
                                    <Trash2 size={14} /> Delete
                                </button>
                                <button class="ms-btn ms-cancel" onClick={clearSelection} title="Clear selection">
                                    <X size={14} />
                                </button>
                            </div>
                        </div>
                    </Show>
                    {/* No `data-internal-drag` here any more: reordering is a POINTER drag,
                        which carries no DataTransfer for app.tsx's global drop handlers to
                        interfere with. The exemption was the fix for #323; this removes the
                        thing that needed exempting. `.slide-navigator` still needs its own. */}
                    <div class={`layer-list ${draggedId() ? 'is-dragging' : ''}`} ref={listEl}>
                        <For each={displayLayers().items}>
                            {(layer) => {
                                const depth = () => displayLayers().depths.get(layer.id) || 0;
                                return (
                                    <>
                                    <div class="layer-row" classList={{ selected: selectedIds().has(layer.id) }}>
                                        {/* Swipe-left action tray (revealed behind the row on touch) */}
                                        <div class="layer-swipe-tray">
                                            <button class="tray-btn tray-lock" title={layer.locked ? 'Unlock' : 'Lock'}
                                                onClick={(e) => { handleToggleLock(layer.id, e as unknown as MouseEvent); setRevealedId(null); }}>
                                                {layer.locked ? <Unlock size={20} /> : <Lock size={20} />}
                                            </button>
                                            <button class="tray-btn tray-dup" title="Duplicate"
                                                onClick={(e) => { handleDuplicateLayer(layer.id, e as unknown as MouseEvent); setRevealedId(null); }}>
                                                <Copy size={20} />
                                            </button>
                                            <button class="tray-btn tray-del" title="Delete" disabled={store.layers.length <= 1}
                                                onClick={(e) => { handleDeleteLayer(layer.id, e as unknown as MouseEvent); setRevealedId(null); }}>
                                                <Trash2 size={20} />
                                            </button>
                                        </div>
                                    <div
                                        class={`layer-item ${layer.id === store.activeLayerId ? 'active' : ''} ${dropTarget()?.id === layer.id ? `drop-${dropTarget()!.place}` : ''} ${layer.visible === false ? 'hidden' : ''} ${layer.locked ? 'locked' : ''} ${layer.isGroup ? 'group' : ''} ${depth() > 0 ? 'nested' : ''}`}
                                        classList={{ swiping: !!swipe() && swipe()!.id === layer.id }}
                                        style={{ 'padding-left': store.layerGroupingModeEnabled ? `${depth() * 24}px` : '0', transform: `translateX(${swipeOffset(layer.id)}px)` }}
                                        onPointerDown={(e) => startSwipe(layer.id, e)}
                                        onClick={(e) => { if (Date.now() - lastSwipeEndAt < 400) return; if (revealedId()) { setRevealedId(null); return; } handleLayerClick(layer.id, e as unknown as MouseEvent); }}
                                        onContextMenu={(e) => {
                                            e.preventDefault();
                                            setContextMenu({ x: e.clientX, y: e.clientY, layerId: layer.id });
                                        }}
                                        ref={(el) => registerRow(layer.id, el)}
                                    >
                                        <Show when={layer.isGroup && store.layerGroupingModeEnabled}>
                                            <div
                                                class={`expander ${layer.expanded ? 'expanded' : ''}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleLayerGroupExpansion(layer.id);
                                                }}
                                            >
                                                <ChevronRight size={14} />
                                            </div>
                                        </Show>
                                        <span
                                            class="drag-handle"
                                            title="Drag to reorder"
                                            onPointerDown={(e) => startDrag(layer.id, e)}
                                        >⋮⋮</span>
                                        <div class="layer-visibility" onClick={(e) => handleToggleVisibility(layer.id, e)}>
                                            {layer.visible !== false ? <Eye size={14} /> : <EyeOff size={14} />}
                                        </div>
                                        <div class={`layer-lock ${layer.locked ? 'is-locked' : ''}`} onClick={(e) => handleToggleLock(layer.id, e)} title={layer.locked ? 'Unlock layer' : 'Lock layer'}>
                                            {layer.locked ? <Lock size={14} /> : <Unlock size={14} />}
                                        </div>
                                        <div class="layer-name-container">
                                            <Show when={layer.isGroup && store.layerGroupingModeEnabled}>
                                                {layer.expanded ? <FolderOpen size={14} /> : <Folder size={14} />}
                                            </Show>
                                            <Show when={layer.colorTag}>
                                                <div class="layer-color-tag" style={{ 'background-color': layer.colorTag }} />
                                            </Show>
                                            <Show when={layer.isMaster}>
                                                <div class="master-badge" title="Slide Master (replays on every slide)">
                                                    <Crown size={12} color="#f59e0b" fill="#f59e0b" fill-opacity="0.2" />
                                                </div>
                                            </Show>
                                            <div
                                                class="layer-name"
                                                onDblClick={(e) => startEditing(layer.id, layer.name, e)}
                                                onPointerDown={(e) => handlePointerDown(layer.id, layer.name, e)}
                                                onPointerUp={handlePointerUp}
                                                onPointerCancel={handlePointerUp}
                                            >
                                                <Show when={editingId() === layer.id} fallback={layer.name}>
                                                    <input
                                                        type="text"
                                                        value={editingName()}
                                                        onInput={(e) => setEditingName(e.currentTarget.value)}
                                                        onKeyDown={(e) => handleRenameKeyDown(e, layer.id)}
                                                        onBlur={() => saveRename(layer.id)}
                                                        autofocus
                                                        onClick={(e) => e.stopPropagation()}
                                                    />
                                                </Show>
                                            </div>
                                        </div>
                                        <div class="layer-actions">
                                            <button
                                                class="layer-action-btn"
                                                classList={{ active: objectsOpen(layer.id) }}
                                                onClick={(e) => toggleObjects(layer.id, e)}
                                                title={objectsOpen(layer.id) ? 'Hide objects on this layer' : `Show objects on this layer (${layerObjectCount(layer.id)})`}
                                            >
                                                <Box size={13} />
                                            </button>
                                            <button class="layer-action-btn" onClick={(e) => handleDuplicateLayer(layer.id, e)} title="Duplicate">
                                                <Copy size={13} />
                                            </button>
                                            <button class="layer-action-btn layer-action-delete" onClick={(e) => handleDeleteLayer(layer.id, e)} title="Delete" disabled={store.layers.length <= 1}>
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    </div>
                                    </div>
                                    <Show when={objectsOpen(layer.id)}>
                                        <ObjectTree layerId={layer.id} />
                                    </Show>
                                    </>
                                );
                            }}
                        </For>
                        <Show when={store.layerGroupingModeEnabled && draggedId()}>
                            <div
                                ref={rootZoneEl}
                                class={`root-drop-zone ${dropTarget()?.id === 'root' ? 'drag-over' : ''}`}
                            >
                                Move to Top Level
                            </div>
                        </Show>
                    </div>

                {/* The thing you are carrying. Follows the pointer, `pointer-events: none` so
                    it never becomes its own drop target, and offset from the cursor so it does
                    not sit on top of the row you are aiming at. */}
                <Show when={ghost() && draggedId()}>
                    {(_) => {
                        const layer = () => store.layers.find(l => l.id === draggedId());
                        return (
                            <div
                                class="layer-drag-ghost"
                                style={{ left: `${ghost()!.x + 14}px`, top: `${ghost()!.y - 14}px` }}
                            >
                                <span class="layer-drag-ghost-grip">⋮⋮</span>
                                <Show when={layer()?.colorTag}>
                                    <span class="layer-drag-ghost-tag" style={{ 'background-color': layer()!.colorTag }} />
                                </Show>
                                <span class="layer-drag-ghost-name">{layer()?.name ?? ''}</span>
                            </div>
                        );
                    }}
                </Show>

                <Show when={contextMenu()}>
                    <LayerContextMenu
                        x={contextMenu()!.x}
                        y={contextMenu()!.y}
                        layerId={contextMenu()!.layerId}
                        onClose={() => setContextMenu(null)}
                        onRename={(id) => {
                            const layer = store.layers.find(l => l.id === id);
                            if (layer) startEditing(id, layer.name, new MouseEvent('click'));
                            setContextMenu(null);
                        }}
                    />
                </Show>
        </>
    );
};

export default LayerPanel;
