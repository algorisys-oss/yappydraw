import { t } from '../i18n';
import { batch, type Component, Show, For, createSignal, createEffect, createMemo, on, onCleanup, untrack } from "solid-js";
import { Portal } from "solid-js/web";
import { X, FolderOpen, Plus, Save, Copy, Trash2, Pencil, Check, AlertTriangle, Search, ArrowLeft, RotateCcw, Download, Upload, Folder, FolderPlus, FolderInput, ChevronRight } from "lucide-solid";
import {
    listDrawings, switchToDrawing, keepCurrentDrawing, renameDrawing, duplicateDrawing, deleteDrawings,
    saveCurrentToGallery, activeDrawingId, setActiveDrawingId, galleryReadable, StorageUnavailableError, type DrawingMeta,
    drawingThumbs, listDeletedDrawings, restoreDrawings, deleteForever, startedInFolder, BIN_DAYS, type DeletedDrawing,
} from "../storage/drawings-store";
import { createFolder, deleteFolder, folderPath, isInside, moveFolder, placeDrawings, readPlaces, renameFolder, restoreFolder, type DrawingFolder, type Places } from "../storage/drawings-folders";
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

const names = new Intl.Collator(undefined, { numeric: true }); // localeCompare makes one for every comparison
const byName = (a: { name: string }, b: { name: string }) => names.compare(a.name, b.name);
const NONE: ReadonlySet<string> = new Set();
/** A list read again, with the entries that did not change kept as they are, so that their cards are not built again. */
function keepSame<T extends { id: string }>(had: T[], now: T[]): T[] {
    const old = new Map(had.map(d => [d.id, d]));
    return now.map(d => {
        const was = old.get(d.id) as Record<string, unknown> | undefined, keys = Object.keys(d);
        return was && keys.length === Object.keys(was).length && keys.every(k => was[k] === (d as Record<string, unknown>)[k]) ? was as T : d;
    });
}

const DrawingsGalleryDialog: Component = () => {
    const isOpen = () => showDrawingsGallery();
    const close = () => setShowDrawingsGallery(false);
    onEscapeKey(isOpen, () => { if (selected().size) setSelected(NONE); else close(); });

    const [items, setItems] = createSignal<DrawingMeta[]>([]);
    const [bin, setBin] = createSignal<DeletedDrawing[]>([]);
    const [inBin, setInBin] = createSignal(false);
    const [query, setQuery] = createSignal('');
    const [sortBy, setSortBy] = createSignal<SortBy>(readSort());
    const chooseSort = (v: SortBy) => { setSortBy(v); try { localStorage.setItem(SORT_KEY, v); } catch { /* ignore */ } };
    const [places, setPlaces] = createSignal<Places>({ folders: [], in: {} });
    const byId = createMemo(() => new Map(places().folders.map(f => [f.id, f])));
    const pathOf = (id: string | null) => folderPath(places(), id, x => byId().get(x));
    /** The folder you are in. */
    const [folderId, setFolder] = createSignal<string | null>(null);
    const path = createMemo(() => pathOf(folderId()));
    const folder = () => path().at(-1);
    const here = () => folder()?.id ?? null;
    const folderOf = (d: DrawingMeta) => places().in[d.id] ?? null;
    const pathName = (id: string | null) => pathOf(id).map(f => f.name).join(' / ');
    /** Every folder by its full path, to move things to. */
    const targets = createMemo(() => places().folders.map(f => ({ id: f.id, name: pathName(f.id) })).sort(byName));
    /** The folders to show: the ones in here, or the ones a search finds anywhere. */
    const folders = createMemo(() => {
        if (inBin()) return [];
        const q = query().trim().toLocaleLowerCase(), all = places().folders;
        return (q ? all.filter(f => f.name.toLocaleLowerCase().includes(q)) : all.filter(f => (f.parent ?? null) === here())).sort(byName);
    });
    /** Drawings in each folder and the folders inside it. */
    const counts = createMemo(() => {
        const own = new Map<string, number>(), all = new Map<string, number>();
        for (const d of items()) { const f = folderOf(d); if (f) own.set(f, (own.get(f) ?? 0) + 1); }
        for (const [id, n] of own) for (const f of pathOf(id)) all.set(f.id, (all.get(f.id) ?? 0) + n);
        return all;
    });
    /** The list comes newest first. A search covers every folder. */
    const shown = createMemo(() => {
        const q = query().trim().toLocaleLowerCase();
        const all: DrawingMeta[] = inBin() ? bin() : items();
        const found = q ? all.filter(d => d.name.toLocaleLowerCase().includes(q))
            : inBin() ? all : all.filter(d => folderOf(d) === here());
        return sortBy() === 'name' ? [...found].sort(byName) : found;
    });

    // ── selecting ───────────────────────────────────────────────────────────
    const [selected, setSelected] = createSignal(NONE);
    /** Where a Shift+click starts from. */
    let anchor: string | null = null;
    const toggle = (d: DrawingMeta, e: MouseEvent | KeyboardEvent) => {
        const list = shown(), from = e.shiftKey ? list.findIndex(x => x.id === anchor) : -1, to = list.findIndex(x => x.id === d.id);
        const next = new Set(selected());
        if (from >= 0) for (const x of list.slice(Math.min(from, to), Math.max(from, to) + 1)) next.add(x.id);
        else if (!next.delete(d.id)) next.add(d.id);
        anchor = d.id;
        setSelected(next);
    };
    const selectAll = () => setSelected(new Set(shown().map(d => d.id)));
    createEffect(on([query, inBin, here, isOpen], () => setSelected(NONE), { defer: true }));
    const onKey = (e: KeyboardEvent) => {
        if ((e.target as HTMLElement).matches('input:not([type=checkbox]), select')) return;
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'a') { e.preventDefault(); selectAll(); }
        if (e.key === 'Delete' && selected().size) { e.preventDefault(); if (inBin()) void handleDeleteForever([...selected()]); else void handleDelete([...selected()]); }
    };
    const [limit, setLimit] = createSignal(BATCH);
    const built = createMemo(() => shown().slice(0, limit()));
    let body: HTMLDivElement | undefined;
    createEffect(on([query, sortBy, inBin, here], () => { setLimit(BATCH); if (body) body.scrollTop = 0; }, { defer: true }));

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
            const [live, deleted, where] = await Promise.all([listDrawings(), listDeletedDrawings(), readPlaces()]);
            batch(() => {
                setPlaces(had => ({ ...where, folders: keepSame(had.folders, where.folders) }));
                setItems(had => keepSame(had, live));
                setBin(deleted);
                if (!deleted.length) setInBin(false);
                const there = new Set((inBin() ? deleted : live).map(d => d.id));
                if (selected().size) setSelected(new Set([...selected()].filter(id => there.has(id))));
            });
            keepFocus();
            setUnreadable(!(await galleryReadable()));
        } finally { setLoading(false); }
    };

    /** A card that had the focus is gone. Without this, keys would reach the canvas behind. */
    let modal: HTMLDivElement | undefined;
    const keepFocus = () => { if (isOpen() && modal && !modal.contains(document.activeElement)) modal.focus({ preventScroll: true }); };
    const refreshPlaces = async () => {
        const where = await readPlaces();
        setPlaces(had => ({ ...where, folders: keepSame(had.folders, where.folders) }));
        keepFocus();
    };

    const refreshHint = async () => {
        const [persisted, est] = await Promise.all([isStoragePersisted(), getStorageEstimate()]);
        const used = est ? ` · ${(est.usageBytes / 1024 / 1024).toFixed(1)} MB used` : '';
        setHint(persisted
            ? `Stored locally (IndexedDB), marked durable${used}. Export or use cloud for backups.`
            : `Stored locally (IndexedDB)${used}. Install the app or export your work to keep it safe.`);
    };

    createEffect(on(isOpen, open => {
        if (open) { setQuery(''); setInBin(false); setFolder(null); setLimit(BATCH); queueMicrotask(keepFocus); refresh(); refreshHint(); }
        else setThumbs(new Map());
    }));

    const noRoom = () => showToast(t('drawings.changeFailed'), 'error', 8000);


    const handleOpen = async (d: DrawingMeta) => {
        if (await switchToDrawing(d)) close();
    };

    const handleSaveCurrent = async () => {
        if (store.elements.length === 0) { showToast('Nothing on the canvas to save', 'info'); return; }
        await requestPersistentStorage();
        if (!activeDrawingId()) startedInFolder(here());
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
        const at = here();
        handleNew('slides', undefined, () => startedInFolder(at));
        showToast('Started a new drawing', 'success');
        close();
    };

    const startRename = (d: { id: string; name: string }, e: Event) => {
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

    const named = (ids: string[], list: DrawingMeta[]) => list.find(d => d.id === ids[0])?.name ?? '';

    const handleDelete = async (ids: string[]) => {
        const name = named(ids, items());
        try { await deleteDrawings(ids); } catch { noRoom(); return; }
        await refresh();
        showToast(ids.length > 1 ? t('drawings.deletedMany', { count: ids.length }) : t('drawings.deleted', { name }), 'info', 8000,
            { label: t('drawings.undo'), run: () => void handleRestore(ids) });
    };

    const handleRestore = async (ids: string[]) => {
        try {
            const back = await restoreDrawings(ids);
            if (back.length) showToast(back.length > 1 ? t('drawings.restoredMany', { count: back.length }) : t('drawings.restored', { name: back[0].name }), 'success');
        } catch { noRoom(); }
        refresh();
    };

    const handleDeleteForever = async (ids?: string[]) => {
        if (!confirm(!ids ? t('drawings.confirmEmpty', { count: bin().length })
            : ids.length > 1 ? t('drawings.confirmForeverMany', { count: ids.length }) : t('drawings.confirmForever', { name: named(ids, bin()) }))) return;
        try { await deleteForever(ids); } catch { noRoom(); }
        refresh(); refreshHint();
    };

    // ── folders ─────────────────────────────────────────────────────────────
    const handleMove = async (ids: string[], to: string | null) => {
        let before: Awaited<ReturnType<typeof placeDrawings>>;
        try { before = await placeDrawings(ids.map(id => [id, to])); } catch { noRoom(); return; }
        setSelected(NONE);
        await refreshPlaces();
        showToast(t('drawings.moved', { count: before.length, folder: pathName(to) || t('drawings.noFolder') }), 'success', 8000,
            { label: t('drawings.undo'), run: () => void placeDrawings(before).catch(noRoom).then(refreshPlaces) });
    };

    /** Makes a folder, with these drawings in it, and lets you type its name. */
    const handleNewFolder = async (ids: string[] = []) => {
        const at = here(), taken = new Set(places().folders.filter(f => (f.parent ?? null) === at).map(f => f.name.toLocaleLowerCase())), base = t('drawings.newFolder');
        let name = base;
        for (let n = 2; taken.has(name.toLocaleLowerCase()); n++) name = `${base} ${n}`;
        try {
            const made = await createFolder(name, at);
            if (ids.length) await placeDrawings(ids.map(id => [id, made.id]));
            await refreshPlaces();
            batch(() => { setQuery(''); setSelected(NONE); setEditName(name); setEditId(made.id); });
            body?.querySelector('.dg-folders')?.scrollIntoView({ block: 'nearest' });
        } catch { noRoom(); }
    };

    const commitFolderName = async (f: DrawingFolder) => {
        if (editId() !== f.id) return;
        const name = editName().trim();
        setEditId(null);
        if (!name || name === f.name) { keepFocus(); return; }
        try { if (!await renameFolder(f.id, name)) showToast(t('drawings.folderExists', { name }), 'error', 5000); } catch { noRoom(); }
        refreshPlaces();
    };

    const handleDeleteFolder = async (f: DrawingFolder) => {
        let gone: Awaited<ReturnType<typeof deleteFolder>>;
        try { gone = await deleteFolder(f.id); } catch { noRoom(); return; }
        await refreshPlaces();
        if (gone) showToast(t('drawings.folderDeleted', { name: f.name }), 'info', 8000,
            { label: t('drawings.undo'), run: () => void restoreFolder(gone).catch(noRoom).then(refreshPlaces) });
    };

    const handleMoveFolder = async (f: DrawingFolder, to: string | null) => {
        const from = f.parent ?? null;
        if (from === to) return;
        try { if (!await moveFolder(f.id, to)) { showToast(t('drawings.folderExists', { name: f.name }), 'error', 5000); return; } } catch { noRoom(); return; }
        await refreshPlaces();
        showToast(t('drawings.folderMoved', { name: f.name, folder: pathName(to) || t('drawings.title') }), 'success', 8000,
            { label: t('drawings.undo'), run: () => void moveFolder(f.id, from).catch(noRoom).then(refreshPlaces) });
    };

    /** The folder whose Move list is filled in: with many folders, a full list in each would be slow. */
    const [listFor, setListFor] = createSignal<string | null>(null);

    /** What is being dragged, drawings or one folder, and what it is over. */
    let dragged: string[] = [], draggedFolder: DrawingFolder | null = null;
    /** While it is on, the app's own file-drop handling lets these drags be (see `isInternalPanelDrag`). */
    const endDrag = () => { dragged = []; draggedFolder = null; setOver(null); modal?.removeAttribute('data-internal-drag'); };
    const [over, setOver] = createSignal<string | null>(null);
    const dropHere = (el: HTMLElement, where: () => string | null) => {
        const key = where() ?? 'top';
        /** A folder can't go into itself, nor anything to where it is. */
        const fits = () => (draggedFolder ? !isInside(places(), where(), draggedFolder.id) && (draggedFolder.parent ?? null) !== where() : dragged.length > 0);
        el.addEventListener('dragover', e => { if (fits()) { e.preventDefault(); e.stopPropagation(); setOver(key); } });
        el.addEventListener('dragleave', e => { if (!el.contains(e.relatedTarget as Node | null)) setOver(null); });
        el.addEventListener('drop', e => {
            if (!fits()) return;
            e.preventDefault(); e.stopPropagation();
            const ids = dragged, f = draggedFolder;
            endDrag();
            if (f) void handleMoveFolder(f, where()); else void handleMove(ids, where());
        });
    };
    const startDrag = (d: { id: string; name: string }, e: DragEvent, f: DrawingFolder | null = null) => {
        draggedFolder = f;
        dragged = f ? [] : selected().has(d.id) ? [...selected()] : [d.id];
        modal?.setAttribute('data-internal-drag', '');
        e.dataTransfer?.setData('text/plain', d.name);
        if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
    };
    const openFolder = (id: string) => { batch(() => { setQuery(''); setFolder(id); }); queueMicrotask(keepFocus); };
    const focusText = (el: HTMLInputElement) => queueMicrotask(() => { el.focus(); el.select(); });

    // ── one file with everything ────────────────────────────────────────────
    const [busy, setBusy] = createSignal('');
    let picker: HTMLInputElement | undefined;

    const handleBackup = async (ids?: string[]) => {
        if (busy()) return;
        setBusy(t('drawings.working', { done: 0, total: ids?.length ?? items().length }));
        try {
            const { backupAll } = await import('../storage/drawings-backup');
            const { blob, saved, skipped } = await backupAll((done, total) => setBusy(t('drawings.working', { done, total })), ids);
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
                    <div role="dialog" aria-modal="true" aria-labelledby="dg-heading" class="dg-modal" tabindex="-1" ref={modal} onKeyDown={onKey}>
                        <div class="dg-header">
                            <div class="dg-title"><FolderOpen size={16} /><h2 id="dg-heading">{inBin() ? t('drawings.bin') : folder()?.name ?? t('drawings.title')}</h2>
                                <Show when={inBin() ? bin().length : here() ? counts().get(here()!) : items().length}>{(n) => <span class="dg-count">{n()}</span>}</Show>
                            </div>
                            <Show when={selected().size > 0}>
                                <span class="dg-selected" role="status">{t('drawings.selected', { count: selected().size })}</span>
                                <div class="dg-header-actions">
                                    <button class="dg-btn" type="button" onClick={selectAll}>{t('drawings.selectAll')}</button>
                                    <Show when={!inBin()} fallback={<>
                                        <button class="dg-btn" type="button" onClick={() => handleRestore([...selected()])}><RotateCcw size={14} /> {t('drawings.restore')}</button>
                                        <button class="dg-btn dg-danger" type="button" onClick={() => handleDeleteForever([...selected()])}><Trash2 size={14} /> {t('drawings.deleteForever')}</button>
                                    </>}>
                                        <select class="dg-sort" aria-label={t('drawings.moveTo')} onChange={(e) => {
                                            const to = e.currentTarget.value, ids = [...selected()];
                                            e.currentTarget.value = '';
                                            if (to === 'new') void handleNewFolder(ids); else if (to) void handleMove(ids, to === 'top' ? null : to);
                                        }}>
                                            <option value="" disabled selected hidden>{t('drawings.moveTo')}</option>
                                            <For each={targets().filter(f => f.id !== here())}>{f => <option value={f.id}>{f.name}</option>}</For>
                                            <Show when={[...selected()].some(id => places().in[id])}><option value="top">{t('drawings.noFolder')}</option></Show>
                                            <option value="new">{t('drawings.newFolder')}…</option>
                                        </select>
                                        <button class="dg-btn" type="button" disabled={!!busy()} onClick={() => handleBackup([...selected()])}><Download size={14} /> {t('drawings.backUp')}</button>
                                        <button class="dg-btn dg-danger" type="button" onClick={() => handleDelete([...selected()])}><Trash2 size={14} /> {t('drawings.delete')}</button>
                                    </Show>
                                    <button class="dg-btn dg-primary" type="button" onClick={() => { setSelected(NONE); queueMicrotask(keepFocus); }}>{t('drawings.done')}</button>
                                </div>
                            </Show>
                            <Show when={!selected().size && (items().length > 0 || bin().length > 0)}>
                                <label class="dg-search">
                                    <Search size={15} />
                                    <input type="search" placeholder={t('drawings.search')} aria-label={t('drawings.search')}
                                        value={query()} onInput={(e) => setQuery(e.currentTarget.value)}
                                        onKeyDown={(e) => {
                                            e.stopPropagation(); // typing here is not a canvas shortcut
                                            if (e.key === 'Escape') { if (query()) setQuery(''); else close(); }
                                            const first = shown()[0];
                                            if (e.key !== 'Enter' || !query().trim() || inBin()) return;
                                            if (first) void handleOpen(first); else if (folders()[0]) openFolder(folders()[0].id);
                                        }} />
                                </label>
                                <select class="dg-sort" aria-label={t('drawings.sortBy')} title={t('drawings.sortBy')}
                                    value={sortBy()} onChange={(e) => chooseSort(e.currentTarget.value as SortBy)}>
                                    <option value="date">{t('drawings.byDate')}</option>
                                    <option value="name">{t('drawings.byName')}</option>
                                </select>
                            </Show>
                            <Show when={!selected().size}>
                            <div class="dg-header-actions">
                                <Show when={!inBin()} fallback={<>
                                    <button class="dg-btn" type="button" onClick={() => handleDeleteForever()}><Trash2 size={14} /> {t('drawings.emptyBin')}</button>
                                    <button class="dg-btn dg-primary" type="button" onClick={() => setInBin(false)}><ArrowLeft size={14} /> {t('drawings.backToDrawings')}</button>
                                </>}>
                                <Show when={items().length > 0}>
                                    <button class="dg-btn" type="button" onClick={() => handleNewFolder()}><FolderPlus size={14} /> {t('drawings.newFolder')}</button>
                                </Show>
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
                            </div>
                            </Show>
                            <button aria-label={t('common.close')} class="dg-close" type="button" onClick={close}><X size={18} /></button>
                        </div>

                        <div class="dg-body" ref={body}>
                            <Show when={!loading()} fallback={<div class="dg-empty">Loading…</div>}>
                                <Show when={inBin() || items().length > 0 || places().folders.length > 0} fallback={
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
                                    <Show when={folder() && !inBin() && !query().trim()}>
                                        <nav class="dg-crumbs" aria-label={t('drawings.path')}>
                                            <button class="dg-btn" classList={{ 'dg-over': over() === 'top' }} type="button" ref={el => dropHere(el, () => null)} onClick={() => setFolder(null)}><FolderOpen size={14} /> {t('drawings.title')}</button>
                                            <For each={path()}>{(f, i) => <>
                                                <ChevronRight size={14} />
                                                <Show when={i() < path().length - 1} fallback={<span class="dg-here" aria-current="page">{f.name}</span>}>
                                                    <button class="dg-btn" classList={{ 'dg-over': over() === f.id }} type="button" ref={el => dropHere(el, () => f.id)} onClick={() => setFolder(f.id)}>{f.name}</button>
                                                </Show>
                                            </>}</For>
                                        </nav>
                                    </Show>
                                    <Show when={shown().length === 0 && !folders().length && (inBin() || here() || query().trim())}>
                                        <div class="dg-empty"><p>{query().trim() ? t('drawings.noMatch', { name: query().trim() }) : t('drawings.folderEmpty')}</p></div>
                                    </Show>
                                    <Show when={folders().length > 0}>
                                        <div class="dg-folders">
                                            <For each={folders()}>{(f) => (
                                                <div class="dg-folder" classList={{ 'dg-over': over() === f.id }} role="button" tabindex="0" aria-label={t('drawings.openFolder', { name: f.name })}
                                                    onPointerEnter={() => setListFor(f.id)} onPointerDown={() => setListFor(f.id)} onFocusIn={() => setListFor(f.id)}
                                                    draggable={editId() !== f.id} onDragStart={(e) => startDrag(f, e, f)} onDragEnd={endDrag}
                                                    ref={el => dropHere(el, () => f.id)} onClick={() => openFolder(f.id)}
                                                    onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) openFolder(f.id); }}>
                                                    <Folder size={18} />
                                                    <Show when={editId() === f.id} fallback={<span class="dg-name" title={pathName(f.id)}>{query().trim() ? pathName(f.id) : f.name}</span>}>
                                                        <input class="dg-rename" aria-label={t('drawings.renameFolder')} value={editName()} ref={focusText}
                                                            onClick={(e) => e.stopPropagation()} onInput={(e) => setEditName(e.currentTarget.value)}
                                                            onKeyDown={(e) => { if (e.key === 'Enter') void commitFolderName(f); if (e.key === 'Escape') { e.stopPropagation(); setEditId(null); keepFocus(); } }}
                                                            onBlur={() => commitFolderName(f)} />
                                                    </Show>
                                                    <span class="dg-count">{counts().get(f.id) ?? 0}</span>
                                                    <button class="dg-icon" type="button" title={t('drawings.renameFolder')} aria-label={t('drawings.renameFolder')} onClick={(e) => startRename(f, e)}><Pencil size={13} /></button>
                                                    <span class="dg-icon dg-move" onClick={(e) => e.stopPropagation()}>
                                                        <FolderInput size={13} />
                                                        <select aria-label={t('drawings.moveFolder')} title={t('drawings.moveFolder')} onChange={(e) => {
                                                            const to = e.currentTarget.value;
                                                            e.currentTarget.value = '';
                                                            void handleMoveFolder(f, to === 'top' ? null : to);
                                                        }}>
                                                            <option value="" disabled selected hidden>{t('drawings.moveTo')}</option>
                                                            <Show when={listFor() === f.id}>
                                                            <Show when={f.parent}><option value="top">{t('drawings.title')}</option></Show>
                                                            <For each={targets().filter(x => x.id !== f.parent && !isInside(places(), x.id, f.id))}>{x => <option value={x.id}>{x.name}</option>}</For>
                                                            </Show>
                                                        </select>
                                                    </span>
                                                    <button class="dg-icon dg-danger" type="button" title={t('drawings.deleteFolder')} aria-label={t('drawings.deleteFolder')} onClick={(e) => { e.stopPropagation(); void handleDeleteFolder(f); }}><Trash2 size={13} /></button>
                                                </div>
                                            )}</For>
                                        </div>
                                    </Show>
                                    <Show when={inBin()}><p class="dg-bin-note">{t('drawings.binNote', { days: BIN_DAYS })}</p></Show>
                                    <div class="dg-grid">
                                        <For each={built()}>
                                            {(d) => (
                                                <div class="dg-card" classList={{ 'dg-active': activeDrawingId() === d.id, 'dg-binned': inBin(), 'dg-picked': selected().has(d.id) }}
                                                    draggable={!inBin() && editId() !== d.id} onDragStart={(e) => startDrag(d, e)} onDragEnd={endDrag}
                                                    role={inBin() ? 'group' : 'button'} aria-label={d.name} tabindex={inBin() ? undefined : '0'}
                                                    onKeyDown={(e) => {
                                                        if (e.target !== e.currentTarget) return;
                                                        if (e.key === ' ') { e.preventDefault(); toggle(d, e); }
                                                        else if (!inBin() && e.key === 'Enter') void handleOpen(d);
                                                    }}
                                                    onClick={(e) => { if (selected().size || e.ctrlKey || e.metaKey || e.shiftKey) toggle(d, e); else if (!inBin()) void handleOpen(d); }} title={inBin() ? undefined : `Open "${d.name}"`}>
                                                    <div class="dg-thumb">
                                                        <label class="dg-pick" onClick={(e) => e.stopPropagation()}>
                                                            <input type="checkbox" checked={selected().has(d.id)} aria-label={t('drawings.select', { name: d.name })}
                                                                onClick={(e) => { e.stopPropagation(); toggle(d, e); e.currentTarget.checked = selected().has(d.id); }} />
                                                        </label>
                                                        <Show when={thumbs().get(thumbKey(d))} fallback={<div class="dg-thumb-empty"><FolderOpen size={22} /></div>}>
                                                            {(src) => <img src={src()} alt="" draggable={false} loading="lazy" decoding="async" />}
                                                        </Show>
                                                        <Show when={d.isGame}><span class="dg-tag">Game</span></Show>
                                                    </div>
                                                    <div class="dg-card-body">
                                                        <Show when={editId() === d.id} fallback={
                                                            <span class="dg-name">{d.name}</span>
                                                        }>
                                                            <input class="dg-rename" value={editName()} ref={focusText}
                                                                onClick={(e) => e.stopPropagation()}
                                                                onInput={(e) => setEditName(e.currentTarget.value)}
                                                                onKeyDown={(e) => { if (e.key === 'Enter') commitRename(d); if (e.key === 'Escape') { e.stopPropagation(); setEditId(null); keepFocus(); } }}
                                                                onBlur={() => commitRename(d)} />
                                                        </Show>
                                                        <span class="dg-meta">{inBin() ? t('drawings.daysLeft', { days: daysLeft(d as DeletedDrawing) }) : timeAgo(d.updatedAt)} · {d.pageCount} pg · {d.elementCount} el<Show when={query().trim() && !inBin() && pathName(folderOf(d))}>{name => <> · {name()}</>}</Show></span>
                                                    </div>
                                                    <div class="dg-actions">
                                                        <Show when={!inBin()} fallback={<>
                                                            <button class="dg-icon" type="button" onClick={(e) => { e.stopPropagation(); void handleRestore([d.id]); }}><RotateCcw size={13} />&nbsp;{t('drawings.restore')}</button>
                                                            <button class="dg-icon dg-danger" type="button" title={t('drawings.deleteForever')} aria-label={t('drawings.deleteForever')} onClick={(e) => { e.stopPropagation(); void handleDeleteForever([d.id]); }}><Trash2 size={13} /></button>
                                                        </>}>
                                                        <Show when={editId() === d.id}
                                                            fallback={<button class="dg-icon" title="Rename" onClick={(e) => startRename(d, e)}><Pencil size={13} /></button>}>
                                                            <button class="dg-icon" title="Save name" onClick={(e) => { e.stopPropagation(); commitRename(d); }}><Check size={13} /></button>
                                                        </Show>
                                                        <button class="dg-icon" title="Duplicate" onClick={(e) => handleDuplicate(d, e)}><Copy size={13} /></button>
                                                        <button class="dg-icon dg-danger" title="Delete" onClick={(e) => { e.stopPropagation(); void handleDelete([d.id]); }}><Trash2 size={13} /></button>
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
                                        <button class="dg-btn" type="button" title={t('drawings.backUpHint')} onClick={() => handleBackup()}><Download size={14} /> {t('drawings.backUpAll')}</button>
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
