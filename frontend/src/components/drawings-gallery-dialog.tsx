import { t } from '../i18n';
import { type Component, Show, For, createSignal, createEffect, createMemo, on, onCleanup, untrack } from "solid-js";
import { Portal } from "solid-js/web";
import { X, FolderOpen, Plus, Save, Copy, Trash2, Pencil, Check, AlertTriangle, Search, ArrowLeft, RotateCcw, Download, Upload } from "lucide-solid";
import {
    listDrawings, switchToDrawing, keepCurrentDrawing, renameDrawing, duplicateDrawing, deleteDrawing,
    saveCurrentToGallery, activeDrawingId, setActiveDrawingId, galleryReadable, StorageUnavailableError, type DrawingMeta,
    drawingThumbs, listDeletedDrawings, restoreDrawing, deleteForever, BIN_DAYS, type DeletedDrawing,
} from "../storage/drawings-store";
import { getStorageEstimate, isStoragePersisted, requestPersistentStorage } from "../storage/persistent-storage";
import { store } from "../store/app-store";
import { handleNew } from "./menu";
import { showToast } from "./toast";
import { saveBlob } from "../utils/save-file";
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

/** Cards are built this many at a time, as you scroll to them. */
const BATCH = 60;

type SortBy = 'date' | 'name';
const daysLeft = (d: DeletedDrawing) => Math.max(0, Math.ceil((Date.parse(d.deletedAt) + BIN_DAYS * 86_400_000 - Date.now()) / 86_400_000));
const SORT_KEY = 'yappy:gallery:sort';
const readSort = (): SortBy => { try { return localStorage.getItem(SORT_KEY) === 'name' ? 'name' : 'date'; } catch { return 'date'; } };

const DrawingsGalleryDialog: Component = () => {
    const isOpen = () => showDrawingsGallery();
    const close = () => setShowDrawingsGallery(false);
    onEscapeKey(isOpen, close);

    const [items, setItems] = createSignal<DrawingMeta[]>([]);
    const [bin, setBin] = createSignal<DeletedDrawing[]>([]);
    const [inBin, setInBin] = createSignal(false);
    const [query, setQuery] = createSignal('');
    const [sortBy, setSortBy] = createSignal<SortBy>(readSort());
    const chooseSort = (v: SortBy) => { setSortBy(v); try { localStorage.setItem(SORT_KEY, v); } catch { /* ignore */ } };
    /** The list comes newest first. */
    const shown = createMemo(() => {
        const q = query().trim().toLocaleLowerCase();
        const all: DrawingMeta[] = inBin() ? bin() : items();
        const found = q ? all.filter(d => d.name.toLocaleLowerCase().includes(q)) : all;
        return sortBy() === 'name' ? [...found].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })) : found;
    });
    const [limit, setLimit] = createSignal(BATCH);
    const built = createMemo(() => shown().slice(0, limit()));
    let body: HTMLDivElement | undefined;
    createEffect(on([query, sortBy, inBin], () => { setLimit(BATCH); if (body) body.scrollTop = 0; }, { defer: true }));

    /** Previews of the cards built so far. A drawing saved again gets a new key, so a new preview. */
    const [thumbs, setThumbs] = createSignal<ReadonlyMap<string, string | undefined>>(new Map());
    const thumbKey = (d: DrawingMeta) => `${d.id} ${d.updatedAt}`;
    createEffect(() => {
        const need = built().filter(d => !untrack(thumbs).has(thumbKey(d)));
        if (isOpen() && need.length) void drawingThumbs(need).then(got => setThumbs(had => {
            const next = new Map(had);
            for (const d of need) next.set(thumbKey(d), got.get(d.id));
            return next;
        }));
    });

    /** Builds the next cards when the end of the list comes near. */
    const more = (el: HTMLDivElement) => {
        const seen = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) setLimit(n => n + BATCH); }, { root: body, rootMargin: '1200px' });
        // Look again after each batch: if the mark is still near, nothing would report it.
        createEffect(() => { limit(); seen.unobserve(el); seen.observe(el); });
        onCleanup(() => seen.disconnect());
    };
    const [loading, setLoading] = createSignal(false);
    const [editId, setEditId] = createSignal<string | null>(null);
    const [editName, setEditName] = createSignal('');
    const [hint, setHint] = createSignal('');
    // "cannot read your drawings" and "you have no drawings" render identically
    // otherwise — and the first one shown as the second reads as data loss.
    const [unreadable, setUnreadable] = createSignal(false);

    const refresh = async () => {
        // Only when there is nothing to show yet: taking the list away would lose your place in it.
        setLoading(items().length === 0);
        try {
            const [live, deleted] = await Promise.all([listDrawings(), listDeletedDrawings()]);
            setItems(live);
            setBin(deleted);
            if (!deleted.length) setInBin(false);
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

    createEffect(on(isOpen, open => {
        if (open) { setQuery(''); setInBin(false); setLimit(BATCH); refresh(); refreshHint(); }
        else setThumbs(new Map());
    }));

    const noRoom = () => showToast(t('drawings.changeFailed'), 'error', 8000);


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
        try { await deleteDrawing(d.id); } catch { noRoom(); return; }
        await refresh();
        showToast(t('drawings.deleted', { name: d.name }), 'info', 8000, { label: t('drawings.undo'), run: () => void handleRestore(d) });
    };

    const handleRestore = async (d: DrawingMeta) => {
        try { if (await restoreDrawing(d.id)) showToast(t('drawings.restored', { name: d.name }), 'success'); } catch { noRoom(); }
        refresh();
    };

    const handleDeleteForever = async (d?: DrawingMeta) => {
        if (!confirm(d ? t('drawings.confirmForever', { name: d.name }) : t('drawings.confirmEmpty', { count: bin().length }))) return;
        try { await deleteForever(d && [d.id]); } catch { noRoom(); }
        refresh(); refreshHint();
    };

    // ── one file with everything ────────────────────────────────────────────
    const [busy, setBusy] = createSignal('');
    let picker: HTMLInputElement | undefined;

    const handleBackup = async () => {
        if (busy()) return;
        setBusy(t('drawings.working', { done: 0, total: items().length }));
        try {
            const { backupAll } = await import('../storage/drawings-backup');
            const { blob, saved, skipped } = await backupAll((done, total) => setBusy(t('drawings.working', { done, total })));
            const day = new Date().toLocaleDateString('sv'); // 2027-01-31, by this computer's clock
            if (await saveBlob(blob, `yappy-drawings-${day}.zip`, { description: 'Zip', accept: { 'application/zip': ['.zip'] } })) {
                if (skipped) showToast(t('drawings.backedUpSome', { saved, skipped }), 'error', 10000);
                else showToast(t('drawings.backedUp', { count: saved }), 'success', 5000);
            }
        } catch (e) {
            console.error('[drawings-gallery] backup failed:', e);
            showToast(t('drawings.backupFailed'), 'error', 8000);
        } finally { setBusy(''); refresh(); }
    };

    const handleRestoreBackup = async (file: File | undefined) => {
        if (!file || busy()) return;
        setBusy(t('drawings.working', { done: 0, total: '…' }));
        try {
            const { restoreBackup, NotABackupError } = await import('../storage/drawings-backup');
            try {
                const r = await restoreBackup(file, (done, total) => setBusy(t('drawings.working', { done, total })));
                const said = t('drawings.backupAdded', { added: r.added, already: r.already });
                showToast(r.failed ? `${said} ${t('drawings.backupDamaged', { count: r.failed })}` : said, r.failed ? 'error' : 'success', 8000);
            } catch (e) {
                console.error('[drawings-gallery] restoring a backup failed:', e);
                if (e instanceof NotABackupError) showToast(t('drawings.notABackup'), 'error', 8000); else noRoom();
            }
        } finally { setBusy(''); refresh(); refreshHint(); }
    };

    return (
        <Show when={isOpen()}>
            <Portal>
                <div class="dg-overlay">
                    <div role="dialog" aria-modal="true" aria-labelledby="dg-heading" class="dg-modal">
                        <div class="dg-header">
                            <div class="dg-title"><FolderOpen size={16} /><h2 id="dg-heading">{inBin() ? t('drawings.bin') : t('drawings.title')}</h2>
                                <Show when={inBin() ? bin().length : items().length}>{(n) => <span class="dg-count">{n()}</span>}</Show>
                            </div>
                            <Show when={items().length > 0 || bin().length > 0}>
                                <label class="dg-search">
                                    <Search size={15} />
                                    <input type="search" placeholder={t('drawings.search')} aria-label={t('drawings.search')}
                                        value={query()} onInput={(e) => setQuery(e.currentTarget.value)}
                                        onKeyDown={(e) => {
                                            e.stopPropagation(); // typing here is not a canvas shortcut
                                            if (e.key === 'Escape') { if (query()) setQuery(''); else close(); }
                                            const first = shown()[0];
                                            if (e.key === 'Enter' && query().trim() && first && !inBin()) void handleOpen(first);
                                        }} />
                                </label>
                                <select class="dg-sort" aria-label={t('drawings.sortBy')} title={t('drawings.sortBy')}
                                    value={sortBy()} onChange={(e) => chooseSort(e.currentTarget.value as SortBy)}>
                                    <option value="date">{t('drawings.byDate')}</option>
                                    <option value="name">{t('drawings.byName')}</option>
                                </select>
                            </Show>
                            <div class="dg-header-actions">
                                <Show when={!inBin()} fallback={<>
                                    <button class="dg-btn" type="button" onClick={() => handleDeleteForever()}><Trash2 size={14} /> {t('drawings.emptyBin')}</button>
                                    <button class="dg-btn dg-primary" type="button" onClick={() => setInBin(false)}><ArrowLeft size={14} /> {t('drawings.backToDrawings')}</button>
                                </>}>
                                <Show when={bin().length > 0}>
                                    <button class="dg-btn" type="button" onClick={() => setInBin(true)}><Trash2 size={14} /> {t('drawings.bin')} <span class="dg-count">{bin().length}</span></button>
                                </Show>
                                <button class="dg-btn" type="button" onClick={handleSaveCurrent} title="Save the current canvas into the gallery">
                                    <Save size={14} /> Save current
                                </button>
                                <button class="dg-btn dg-primary" type="button" onClick={handleNewDrawing} title="Start a new blank drawing">
                                    <Plus size={14} /> New drawing
                                </button>
                                </Show>
                                <button aria-label={t('common.close')} class="dg-close" type="button" onClick={close}><X size={18} /></button>
                            </div>
                        </div>

                        <div class="dg-body" ref={body}>
                            <Show when={!loading()} fallback={<div class="dg-empty">Loading…</div>}>
                                <Show when={inBin() || items().length > 0} fallback={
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
                                    <Show when={inBin()}><p class="dg-bin-note">{t('drawings.binNote', { days: BIN_DAYS })}</p></Show>
                                    <div class="dg-grid">
                                        <For each={built()}>
                                            {(d) => (
                                                <div class="dg-card" classList={{ 'dg-active': activeDrawingId() === d.id, 'dg-binned': inBin() }}
                                                    role={inBin() ? 'group' : 'button'} aria-label={d.name} tabindex={inBin() ? undefined : '0'}
                                                    onKeyDown={(e) => { if (!inBin() && e.key === 'Enter' && e.target === e.currentTarget) void handleOpen(d); }}
                                                    onClick={() => { if (!inBin()) void handleOpen(d); }} title={inBin() ? undefined : `Open "${d.name}"`}>
                                                    <div class="dg-thumb">
                                                        <Show when={thumbs().get(thumbKey(d))} fallback={<div class="dg-thumb-empty"><FolderOpen size={22} /></div>}>
                                                            {(src) => <img src={src()} alt="" loading="lazy" decoding="async" />}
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
                                                        <span class="dg-meta">{inBin() ? t('drawings.daysLeft', { days: daysLeft(d as DeletedDrawing) }) : timeAgo(d.updatedAt)} · {d.pageCount} pg · {d.elementCount} el</span>
                                                    </div>
                                                    <div class="dg-actions">
                                                        <Show when={!inBin()} fallback={<>
                                                            <button class="dg-icon" type="button" onClick={() => handleRestore(d)}><RotateCcw size={13} />&nbsp;{t('drawings.restore')}</button>
                                                            <button class="dg-icon dg-danger" type="button" title={t('drawings.deleteForever')} aria-label={t('drawings.deleteForever')} onClick={() => handleDeleteForever(d)}><Trash2 size={13} /></button>
                                                        </>}>
                                                        <Show when={editId() === d.id}
                                                            fallback={<button class="dg-icon" title="Rename" onClick={(e) => startRename(d, e)}><Pencil size={13} /></button>}>
                                                            <button class="dg-icon" title="Save name" onClick={(e) => { e.stopPropagation(); commitRename(d); }}><Check size={13} /></button>
                                                        </Show>
                                                        <button class="dg-icon" title="Duplicate" onClick={(e) => handleDuplicate(d, e)}><Copy size={13} /></button>
                                                        <button class="dg-icon dg-danger" title="Delete" onClick={(e) => handleDelete(d, e)}><Trash2 size={13} /></button>
                                                        </Show>
                                                    </div>
                                                </div>
                                            )}
                                        </For>
                                    </div>
                                    <Show when={built().length < shown().length}><div ref={more} /></Show>
                                </Show>
                            </Show>
                        </div>

                        <div class="dg-footer">
                            <span>{hint()}</span>
                            <span class="dg-backup">
                                <Show when={!busy()} fallback={<span role="status">{busy()}</span>}>
                                    <Show when={items().length > 0}>
                                        <button class="dg-btn" type="button" title={t('drawings.backUpHint')} onClick={handleBackup}><Download size={14} /> {t('drawings.backUpAll')}</button>
                                    </Show>
                                    <button class="dg-btn" type="button" title={t('drawings.restoreBackupHint')} onClick={() => picker?.click()}><Upload size={14} /> {t('drawings.restoreBackup')}</button>
                                </Show>
                            </span>
                            <input ref={picker} type="file" accept=".zip,application/zip" hidden
                                onChange={(e) => { const f = e.currentTarget.files?.[0]; e.currentTarget.value = ''; void handleRestoreBackup(f); }} />
                        </div>
                    </div>
                </div>
            </Portal>
        </Show>
    );
};

export default DrawingsGalleryDialog;
