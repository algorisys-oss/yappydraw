import { t } from '../i18n';
import { type Component, Show, For, createSignal, createEffect, createMemo } from "solid-js";
import { Portal } from "solid-js/web";
import { X, FolderOpen, Plus, Save, Copy, Trash2, Pencil, Check, AlertTriangle, Search } from "lucide-solid";
import {
    listDrawings, switchToDrawing, keepCurrentDrawing, renameDrawing, duplicateDrawing, deleteDrawing,
    saveCurrentToGallery, activeDrawingId, setActiveDrawingId, galleryReadable, StorageUnavailableError, type DrawingMeta,
} from "../storage/drawings-store";
import { getStorageEstimate, isStoragePersisted, requestPersistentStorage } from "../storage/persistent-storage";
import { store } from "../store/app-store";
import { handleNew } from "./menu";
import { showToast } from "./toast";
import { onEscapeKey } from "../utils/use-escape";
import { showDrawingsGallery, setShowDrawingsGallery } from "./drawings-gallery-signal";
import "./drawings-gallery-dialog.css";

const timeAgo = (iso: string): string => {
    const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return `${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
    return `${Math.floor(s / 86400)} d ago`;
};

type SortBy = 'date' | 'name';
const SORT_KEY = 'yappy:gallery:sort';
const readSort = (): SortBy => { try { return localStorage.getItem(SORT_KEY) === 'name' ? 'name' : 'date'; } catch { return 'date'; } };

const DrawingsGalleryDialog: Component = () => {
    const isOpen = () => showDrawingsGallery();
    const close = () => setShowDrawingsGallery(false);
    onEscapeKey(isOpen, close);

    const [items, setItems] = createSignal<DrawingMeta[]>([]);
    const [query, setQuery] = createSignal('');
    const [sortBy, setSortBy] = createSignal<SortBy>(readSort());
    const chooseSort = (v: SortBy) => { setSortBy(v); try { localStorage.setItem(SORT_KEY, v); } catch { /* ignore */ } };
    /** The list comes newest first. */
    const shown = createMemo(() => {
        const q = query().trim().toLocaleLowerCase();
        const found = q ? items().filter(d => d.name.toLocaleLowerCase().includes(q)) : items();
        return sortBy() === 'name' ? [...found].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })) : found;
    });
    const [loading, setLoading] = createSignal(false);
    const [editId, setEditId] = createSignal<string | null>(null);
    const [editName, setEditName] = createSignal('');
    const [hint, setHint] = createSignal('');
    // "cannot read your drawings" and "you have no drawings" render identically
    // otherwise — and the first one shown as the second reads as data loss.
    const [unreadable, setUnreadable] = createSignal(false);

    const refresh = async () => {
        setLoading(true);
        try {
            setItems(await listDrawings());
            setUnreadable(!(await galleryReadable()));
        } finally { setLoading(false); }
    };

    const refreshHint = async () => {
        const [persisted, est] = await Promise.all([isStoragePersisted(), getStorageEstimate()]);
        const used = est ? ` · ${(est.usageBytes / 1024 / 1024).toFixed(1)} MB used` : '';
        setHint(persisted
            ? `Stored locally (IndexedDB), marked durable${used}. Export or use cloud for backups.`
            : `Stored locally (IndexedDB)${used}. Install the app or export your work to keep it safe.`);
    };

    createEffect(() => { if (isOpen()) { setQuery(''); refresh(); refreshHint(); } });

    const handleOpen = async (d: DrawingMeta) => {
        if (await switchToDrawing(d)) close();
    };

    const handleSaveCurrent = async () => {
        if (store.elements.length === 0) { showToast('Nothing on the canvas to save', 'info'); return; }
        await requestPersistentStorage();
        try {
            const meta = await saveCurrentToGallery();
            showToast(`Saved "${meta.name}"`, 'success');
        } catch (err) {
            // Never report a save that didn't reach disk (see StorageUnavailableError).
            showToast(err instanceof StorageUnavailableError
                ? 'Could not save — the browser blocked local storage. Close other Yappy tabs and reload, then export your work to a file.'
                : 'Could not save that drawing', 'error', 8000);
        }
        refresh(); refreshHint();
    };

    const handleNewDrawing = async () => {
        // Don't lose unsaved work — snapshot the live canvas into the gallery first.
        // A failed save must not silently discard the canvas we're replacing.
        try { await keepCurrentDrawing(); }
        catch { showToast('Could not save the current drawing — export it to a file before starting a new one', 'error', 8000); return; }
        setActiveDrawingId(null);          // next save becomes a fresh entry
        handleNew('slides');
        showToast('Started a new drawing', 'success');
        close();
    };

    const startRename = (d: DrawingMeta, e: Event) => {
        e.stopPropagation();
        setEditId(d.id); setEditName(d.name);
    };
    const commitRename = async (d: DrawingMeta) => {
        const name = editName().trim();
        if (name && name !== d.name) { await renameDrawing(d.id, name); refresh(); }
        setEditId(null);
    };

    const handleDuplicate = async (d: DrawingMeta, e: Event) => {
        e.stopPropagation();
        await duplicateDrawing(d.id);
        refresh();
    };

    const handleDelete = async (d: DrawingMeta, e: Event) => {
        e.stopPropagation();
        if (!confirm(`Delete "${d.name}"? This can't be undone.`)) return;
        await deleteDrawing(d.id);
        refresh();
    };

    return (
        <Show when={isOpen()}>
            <Portal>
                <div class="dg-overlay">
                    <div role="dialog" aria-modal="true" aria-labelledby="dg-heading" class="dg-modal">
                        <div class="dg-header">
                            <div class="dg-title"><FolderOpen size={16} /><h2 id="dg-heading">My Drawings</h2>
                                <Show when={items().length > 0}><span class="dg-count">{items().length}</span></Show>
                            </div>
                            <Show when={items().length > 0}>
                                <label class="dg-search">
                                    <Search size={15} />
                                    <input type="search" placeholder={t('drawings.search')} aria-label={t('drawings.search')}
                                        value={query()} onInput={(e) => setQuery(e.currentTarget.value)}
                                        onKeyDown={(e) => {
                                            e.stopPropagation(); // typing here is not a canvas shortcut
                                            if (e.key === 'Escape') { if (query()) setQuery(''); else close(); }
                                            const first = shown()[0];
                                            if (e.key === 'Enter' && query().trim() && first) void handleOpen(first);
                                        }} />
                                </label>
                                <select class="dg-sort" aria-label={t('drawings.sortBy')} title={t('drawings.sortBy')}
                                    value={sortBy()} onChange={(e) => chooseSort(e.currentTarget.value as SortBy)}>
                                    <option value="date">{t('drawings.byDate')}</option>
                                    <option value="name">{t('drawings.byName')}</option>
                                </select>
                            </Show>
                            <div class="dg-header-actions">
                                <button class="dg-btn" type="button" onClick={handleSaveCurrent} title="Save the current canvas into the gallery">
                                    <Save size={14} /> Save current
                                </button>
                                <button class="dg-btn dg-primary" type="button" onClick={handleNewDrawing} title="Start a new blank drawing">
                                    <Plus size={14} /> New drawing
                                </button>
                                <button aria-label={t('common.close')} class="dg-close" type="button" onClick={close}><X size={18} /></button>
                            </div>
                        </div>

                        <div class="dg-body">
                            <Show when={!loading()} fallback={<div class="dg-empty">Loading…</div>}>
                                <Show when={items().length > 0} fallback={
                                    <Show when={!unreadable()} fallback={
                                        <div class="dg-empty">
                                            <AlertTriangle size={40} style={{ opacity: '0.6', color: '#f59e0b' }} />
                                            <p><strong>Your drawings can't be read right now.</strong></p>
                                            <p class="dg-empty-sub">
                                                Nothing has been deleted — the browser wouldn't open local storage for this
                                                page. Close any other Yappy tabs and reload. If you're in a private window,
                                                saved drawings aren't available there.
                                            </p>
                                        </div>
                                    }>
                                        <div class="dg-empty">
                                            <FolderOpen size={40} style={{ opacity: '0.4' }} />
                                            <p>No saved drawings yet.</p>
                                            <p class="dg-empty-sub">{t('drawings.intro')}</p>
                                        </div>
                                    </Show>
                                }>
                                    <Show when={shown().length === 0}>
                                        <div class="dg-empty"><p>{t('drawings.noMatch', { name: query().trim() })}</p></div>
                                    </Show>
                                    <div class="dg-grid">
                                        <For each={shown()}>
                                            {(d) => (
                                                <div class="dg-card" classList={{ 'dg-active': activeDrawingId() === d.id }}
                                                    role="button" tabindex="0"
                                                    onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) void handleOpen(d); }}
                                                    onClick={() => handleOpen(d)} title={`Open "${d.name}"`}>
                                                    <div class="dg-thumb">
                                                        <Show when={d.thumb} fallback={<div class="dg-thumb-empty"><FolderOpen size={22} /></div>}>
                                                            <img src={d.thumb} alt="" loading="lazy" />
                                                        </Show>
                                                        <Show when={d.isGame}><span class="dg-tag">Game</span></Show>
                                                    </div>
                                                    <div class="dg-card-body">
                                                        <Show when={editId() === d.id} fallback={
                                                            <span class="dg-name">{d.name}</span>
                                                        }>
                                                            <input class="dg-rename" value={editName()} autofocus
                                                                onClick={(e) => e.stopPropagation()}
                                                                onInput={(e) => setEditName(e.currentTarget.value)}
                                                                onKeyDown={(e) => { if (e.key === 'Enter') commitRename(d); if (e.key === 'Escape') setEditId(null); }}
                                                                onBlur={() => commitRename(d)} />
                                                        </Show>
                                                        <span class="dg-meta">{timeAgo(d.updatedAt)} · {d.pageCount} pg · {d.elementCount} el</span>
                                                    </div>
                                                    <div class="dg-actions">
                                                        <Show when={editId() === d.id}
                                                            fallback={<button class="dg-icon" title="Rename" onClick={(e) => startRename(d, e)}><Pencil size={13} /></button>}>
                                                            <button class="dg-icon" title="Save name" onClick={(e) => { e.stopPropagation(); commitRename(d); }}><Check size={13} /></button>
                                                        </Show>
                                                        <button class="dg-icon" title="Duplicate" onClick={(e) => handleDuplicate(d, e)}><Copy size={13} /></button>
                                                        <button class="dg-icon dg-danger" title="Delete" onClick={(e) => handleDelete(d, e)}><Trash2 size={13} /></button>
                                                    </div>
                                                </div>
                                            )}
                                        </For>
                                    </div>
                                </Show>
                            </Show>
                        </div>

                        <div class="dg-footer">{hint()}</div>
                    </div>
                </div>
            </Portal>
        </Show>
    );
};

export default DrawingsGalleryDialog;
