/**
 * "My drawings" — a local, multi-document library in IndexedDB (HappyPaint
 * parity). Distinct from:
 *   • auto-save  (single `yappy:autosave` slot — crash recovery for the LIVE doc)
 *   • version-history (throttled ring of snapshots OF the live doc)
 *   • the backend "workspace" (server-stored files, needs an account)
 *
 * This is the offline-first gallery. Every drawing the user edits goes in by itself (see
 * `initAutoKeep`); Ctrl+S names it and saves at once.
 * Layout mirrors version-history so listing never loads document bodies:
 *   IndexedDB `yappy:drawings:index`  — DrawingMeta[] (id, name, counts…), no previews
 *   IndexedDB `yappy:drawing:<id>`    — full SlideDocument JSON, one key each
 *   IndexedDB `yappy:drawing-thumb:<id>` — its preview. The index is rewritten on every save, so
 *     previews inside it (as before v0.8.357) cost more with every drawing there is
 *   IndexedDB `yappy:drawings:bin`    — DeletedDrawing[]; body and preview stay under their own keys
 *   IndexedDB `yappy:drawings:folders` — which drawing is in which folder (see drawings-folders.ts)
 *   localStorage `yappy:drawings:active` — id of the gallery entry currently open
 *
 * The gallery is convenience, NOT the source of truth: pair it with .yappy
 * export / cloud sync for real durability. On first save we ask the browser to
 * make storage persistent (see persistent-storage.ts) to dodge best-effort /
 * 7-day-ITP eviction.
 */

import { idbGet, idbGetMany, idbSet, idbSetMany, idbDelete, idbFailure } from './idb-kv';
import { activeDrawingId, setActiveDrawingId, documentEpoch, onDocumentReplaced } from './active-drawing';
import { autoSaveUnkept, buildCurrentDocument, clearAutoSave, connectGallery, forceAutoSave, hasAutoSave, markAutoSaveKept, watchDocumentEdits } from './auto-save';
import { exclusive, setAll, StorageUnavailableError } from './gallery-write';
import { FOLDERS_KEY, folderAt, readPlaces } from './drawings-folders';
import { captureDocThumbnail } from './doc-thumbnails';
import { requestPersistentStorage } from './persistent-storage';
import { loadDocument, setStore, store } from '../store/app-store';
import { drawingId, setDrawingId } from '../components/menu';
import type { SlideDocument } from '../types/slide-types';
import { DocumentTooNewError } from '../utils/migration';
import { showToast } from '../components/toast';
import { t } from '../i18n';

const INDEX_KEY = 'yappy:drawings:index';
const BIN_KEY = 'yappy:drawings:bin';
const DRAWING_KEY = (id: string) => `yappy:drawing:${id}`;
const THUMB_KEY = (id: string) => `yappy:drawing-thumb:${id}`;

/** A deleted drawing can be brought back for this long. */
export const BIN_DAYS = 30;

export interface DrawingMeta {
    id: string;
    name: string;
    createdAt: string;
    updatedAt: string;
    docType?: string;
    elementCount: number;
    pageCount: number;
    sizeBytes: number;
    /** Small JPEG data-URL preview. Listed entries lack it (see `drawingThumbs`), unless an older Yappy wrote them. */
    thumb?: string;
    isGame?: boolean;
}

export interface DeletedDrawing extends DrawingMeta { deletedAt: string }

// ── active-entry tracking (which gallery drawing is live) ───────────────────
// Lives in its own leaf module so app-store can clear it on load/new without
// importing this one (which imports app-store). Re-exported here so existing
// callers are unaffected.
export { activeDrawingId, setActiveDrawingId };
export { StorageUnavailableError };

// ── helpers ─────────────────────────────────────────────────────────────────
export function newId(): string {
    const rand = (typeof crypto !== 'undefined' && crypto.randomUUID)
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
    return `d-${rand}`;
}

/** Self-contained game detection from a built SlideDocument (no store access). */
function docIsGame(doc: SlideDocument): boolean {
    const anyDoc = doc as any;
    return !!anyDoc.gameScript?.trim()
        || anyDoc.gameAuthoringMode === 'code'
        || (anyDoc.sceneBehaviors?.length ?? 0) > 0
        || (anyDoc.blueprints && Object.keys(anyDoc.blueprints).length > 0)
        || (Array.isArray(doc.elements) && doc.elements.some((e: any) => (e.behaviors?.length ?? 0) > 0));
}

/** Could the gallery index be READ? False means "cannot read", not "empty". */
export async function galleryReadable(): Promise<boolean> {
    await idbGet<DrawingMeta[]>(INDEX_KEY);
    return idbFailure() === null;
}

async function readIndex(): Promise<DrawingMeta[]> {
    const idx = (await idbGet<DrawingMeta[]>(INDEX_KEY)) ?? [];
    // newest first, regardless of historical write order
    return idx.slice().sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
}

async function readBin(): Promise<DeletedDrawing[]> {
    return (await idbGet<DeletedDrawing[]>(BIN_KEY)) ?? [];
}

const without = <T extends { id: string }>(list: T[], ...ids: string[]): T[] => { const gone = new Set(ids); return list.filter(d => !gone.has(d.id)); };
/** An index entry, and its preview to be stored beside it. */
const split = ({ thumb, ...entry }: DrawingMeta): { entry: DrawingMeta; thumb: [string, unknown][] } =>
    ({ entry, thumb: thumb ? [[THUMB_KEY(entry.id), thumb]] : [] });

/** Previews of these drawings, by id. */
export async function drawingThumbs(list: DrawingMeta[]): Promise<Map<string, string>> {
    // A preview inside the entry was put there by an older Yappy since, so it is the newer one.
    const rest = list.filter(d => !d.thumb), found = await idbGetMany<string>(rest.map(d => THUMB_KEY(d.id)));
    const out = new Map(list.filter(d => d.thumb).map(d => [d.id, d.thumb!]));
    rest.forEach((d, i) => { if (found[i]) out.set(d.id, found[i]!); });
    return out;
}

/** Move previews that an older Yappy put in the index to keys of their own, all at once or not at all. */
async function moveThumbsOut(): Promise<void> {
    if (!(await readIndex()).some(d => d.thumb)) return;
    await exclusive(async () => {
        const parts = (await readIndex()).map(split);
        await idbSetMany([...parts.flatMap(p => p.thumb), [INDEX_KEY, parts.map(p => p.entry)]]);
    });
}

/** What the index says about a document. */
export function describeDrawing(doc: SlideDocument, json: string, known: Pick<DrawingMeta, 'id' | 'name' | 'createdAt' | 'updatedAt'> & { docType?: string }): DrawingMeta {
    return {
        id: known.id,
        name: known.name,
        createdAt: known.createdAt,
        updatedAt: known.updatedAt,
        docType: doc.metadata?.docType ?? known.docType,
        elementCount: Array.isArray(doc.elements) ? doc.elements.length : 0,
        pageCount: Array.isArray(doc.slides) ? doc.slides.length : 0,
        sizeBytes: json.length,
        isGame: docIsGame(doc),
    };
}

// ── CRUD ─────────────────────────────────────────────────────────────────────

/**
 * Upsert a document into the gallery. When `id` matches an existing entry it is
 * updated in place (keeps createdAt); otherwise a new entry is created. `expect` is the
 * `updatedAt` the caller last saw: if another tab has saved the entry since, this document
 * becomes a copy instead of replacing that work. A new entry goes into `folder`, or into the
 * folder that the drawing `beside` is in.
 */
export async function saveDrawingDoc(
    doc: SlideDocument,
    opts: { id?: string; name?: string; thumb?: string; json?: string; expect?: string | null; folder?: string; beside?: string } = {},
): Promise<DrawingMeta> {
    // First save in a session: try to make storage durable (best-effort).
    void requestPersistentStorage();

    const json = opts.json ?? JSON.stringify(doc);
    return exclusive(async () => {
    const now = new Date().toISOString();
    const index = await readIndex();
    const found = opts.id ? index.find(d => d.id === opts.id) : undefined;
    const conflict = !!found && !!opts.expect && found.updatedAt !== opts.expect;
    const existing = conflict ? undefined : found;
    const id = conflict ? newId() : existing?.id ?? opts.id ?? newId();
    const wanted = (opts.name ?? doc.metadata?.name ?? existing?.name ?? 'Untitled').trim() || 'Untitled';
    const name = conflict ? `${wanted} copy` : wanted;

    const meta = describeDrawing(doc, json, { id, name, createdAt: existing?.createdAt ?? now, updatedAt: now, docType: existing?.docType });
    const thumb = opts.thumb ?? existing?.thumb;
    // Deleted in another tab while it was open in this one, and saved again here: it is back.
    const bin = existing || !opts.id ? [] : await readBin();

    const beside = conflict ? opts.id : opts.beside;
    const places = !existing && (opts.folder || beside) ? await readPlaces() : null;
    const folder = places && (opts.folder ?? places.in[beside!]);

    // All of it reaches disk or none of it does, and then this throws: a failed save must leave
    // the entry as it was, or the retry would take this one for another tab's work.
    await setAll([
        [DRAWING_KEY(id), json],
        ...(thumb ? [[THUMB_KEY(id), thumb] as [string, unknown]] : []),
        [INDEX_KEY, [meta, ...without(index, id)]],
        ...(bin.some(d => d.id === id) ? [[BIN_KEY, without(bin, id)] as [string, unknown]] : []),
        ...(places?.folders.some(f => f.id === folder) ? [[FOLDERS_KEY, { ...places, in: { ...places.in, [id]: folder } }] as [string, unknown]] : []),
    ]);
    return { ...meta, thumb: thumb ?? (await drawingThumbs([meta])).get(id) };
    });
}

// ── the live document ────────────────────────────────────────────────────────

/** `updatedAt` of the open entry as this tab last saw it, to notice another tab saving it. */
let entryStamp: string | null = null;
/** Counts edits, so a save can tell whether more came in while it was writing. */
let edits = 0;
/** The user edited this document, and My Drawings does not have it all yet. */
let edited = false;
/** Anything about this document changed since it was loaded. */
let touched = false;
let autoKeepOn = false;

/**
 * Snapshot the LIVE editor into the gallery. Updates the currently-open entry
 * (activeDrawingId) if there is one, else creates a new drawing and marks it
 * active. Returns the saved metadata.
 */
export function saveCurrentToGallery(opts: { name?: string; forceNew?: boolean } = {}): Promise<DrawingMeta> {
    return inTurn(async () => {
        const name = opts.name ?? drawingId();
        if (name && name !== drawingId()) setDrawingId(name);
        // Bring the autosave up to date too: a reload must not go back to before this save.
        if (autoKeepOn) { explicit = true; try { forceAutoSave(); } finally { explicit = false; } }
        const doc = buildCurrentDocument(); // after the name: the document carries it too
        return writeCurrent(doc, undefined, takeThumb(), opts.forceNew);
    });
}

/**
 * Saves of the live document, and renames and deletes, one after another. Two saves at once would
 * each create an entry; a save that began during a delete would put the drawing back.
 */
let saving: Promise<unknown> = Promise.resolve();
function inTurn<T>(fn: () => Promise<T>): Promise<T> {
    const result = saving.then(fn, fn);
    saving = result.catch(() => { });
    return result;
}

function takeThumb(): string | undefined {
    try { return captureDocThumbnail(); } catch { return undefined; /* preview is best-effort */ }
}

/** Where the document on the canvas goes when it is first kept. */
let nextFolder: { id: string; epoch: number } | null = null;
/** The drawing just started was started in this folder. */
export function startedInFolder(id: string | null): void {
    nextFolder = id ? { id, epoch: documentEpoch() } : null;
}

async function writeCurrent(doc: SlideDocument, json: string | undefined, thumb: string | undefined, forceNew = false, at = edits): Promise<DrawingMeta> {
    const epoch = documentEpoch(), name = drawingId();
    const id = forceNew ? undefined : activeDrawingId() ?? undefined;
    // Throws if it did not reach disk: everything below, which calls the work saved, is skipped.
    const meta = await saveDrawingDoc(doc, { id, name, thumb, json, expect: id ? entryStamp : null,
        folder: !id && nextFolder?.epoch === epoch ? nextFolder.id : undefined, beside: id ? undefined : activeDrawingId() ?? undefined });
    if (epoch !== documentEpoch()) return meta; // another document is open by now
    setActiveDrawingId(meta.id);
    entryStamp = meta.updatedAt;
    if (id && meta.id !== id) {
        setDrawingId(meta.name);
        showToast(t('drawings.savedAsCopy', { name: meta.name }), 'info', 8000);
    }
    if (at !== edits) return meta; // more edits came in: the next save has them
    edited = false;
    if (autoKeepOn) { markAutoSaveKept(meta.id); setStore('isDirty', false); }
    else clearAutoSave();
    return meta;
}

// ── keeping every drawing without being asked ───────────────────────────────

/** While you draw, My Drawings is brought up to date this often. */
const KEEP_EVERY_MS = 10_000;
/** After an autosave, wait for the page thumbnail, which the app redraws at about the same time. */
const THUMB_WAIT_MS = 500;
let lastKeptAt = 0;
let keepTimer: number | undefined;
let explicit = false;
let warned = false;

const isBlank = () => store.elements.length === 0 && store.slides.length <= 1;
const whenIdle = (fn: () => void) => {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(fn, { timeout: 2000 });
    else setTimeout(fn, 50);
};

/** `built` is the document as the autosave just wrote it: building a large one again costs a visible pause. */
async function keepQuietly(built?: { doc: SlideDocument; json: string; at: number }): Promise<void> {
    window.clearTimeout(keepTimer);
    keepTimer = undefined;
    const epoch = documentEpoch();
    await inTurn(async () => {
        // An emptied canvas never replaces a saved drawing.
        if (!edited || epoch !== documentEpoch() || isBlank()) return;
        lastKeptAt = Date.now();
        try {
            // Drawing a preview of its own would cost a pause: use the page thumbnail there is.
            const thumb = store.slides[store.activeSlideIndex]?.thumbnail;
            if (built) await writeCurrent(built.doc, built.json, thumb, false, built.at);
            else await writeCurrent(buildCurrentDocument(), undefined, thumb);
            warned = false;
        } catch (e) {
            console.error('[drawings-store] could not keep the drawing:', e);
            if (!warned) { warned = true; showToast(t('drawings.keepFailed'), 'error', 10000); }
        }
    });
}

/**
 * Keep every drawing in My Drawings as it is edited. Rides on the autosave, so nothing runs
 * while you draw. Call once, after the autosave is restored, inside a reactive owner.
 */
export function initAutoKeep(): void {
    autoKeepOn = true;
    onDocumentReplaced(() => {
        window.clearTimeout(keepTimer);
        keepTimer = undefined;
        edited = touched = false;
        entryStamp = null;
        lastKeptAt = 0;
    });
    watchDocumentEdits(() => {
        edits++;
        touched = true;
        // A document that is only opened changes the store too. Only an edit can be undone.
        if (store.undoStackLength > 0) edited = true;
    });
    connectGallery({
        pending: () => edited,
        onSaved: (doc, json) => {
            if (!edited || explicit) return;
            window.clearTimeout(keepTimer);
            const built = { doc, json, at: edits };
            const wait = Math.max(THUMB_WAIT_MS, lastKeptAt + KEEP_EVERY_MS - Date.now());
            keepTimer = window.setTimeout(() => whenIdle(() => void keepQuietly(built)), wait);
        },
    });
    // Leaving the tab (on a tablet, often the last thing the page hears): do not wait.
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'hidden' || !edited) return;
        forceAutoSave();
        void keepQuietly();
    });
    // Once the app is up and quiet.
    window.setTimeout(() => whenIdle(() => void moveThumbsOut().then(emptyOldFromBin).catch(e => console.warn('[drawings-store] tidying up failed:', e))), 5000);
    // The last session may have ended in between.
    if (!isBlank() && hasAutoSave() && autoSaveUnkept() !== false) {
        touched = true;
        edited = !!autoSaveUnkept();
        whenIdle(() => void (async () => {
            const epoch = documentEpoch();
            if (!edited && await hasUnkeptWork() && epoch === documentEpoch()) edited = true;
            await keepQuietly();
        })());
    }
}

/** Gallery metadata, newest first (no document bodies or previews loaded). */
export async function listDrawings(): Promise<DrawingMeta[]> {
    return readIndex();
}

/** Full document body for one drawing (null if missing). */
export async function getDrawingDoc(id: string): Promise<SlideDocument | null> {
    const json = await idbGet<string>(DRAWING_KEY(id));
    if (!json) return null;
    try { return JSON.parse(json) as SlideDocument; } catch { return null; }
}

/** Page previews are redrawn on load, and the save time always differs: neither is an edit. */
function editedContent(doc: SlideDocument): string {
    return JSON.stringify({ ...doc, metadata: undefined, slides: doc.slides?.map(s => ({ ...s, thumbnail: undefined })) });
}

/**
 * Does the canvas hold work that My Drawings does not? `store.isDirty` alone cannot say: it is
 * set by merely opening a drawing, and cleared by a reload that restored unsaved edits.
 */
async function hasUnkeptWork(): Promise<boolean> {
    if (isBlank()) return false;
    if (!store.isDirty && !hasAutoSave()) return false;
    const id = activeDrawingId();
    // Opened from a file or a template, or just deleted here, and not changed since.
    if (!id && autoKeepOn && !touched) return false;
    const saved = id ? await getDrawingDoc(id) : null;
    return !saved || editedContent(saved) !== editedContent(buildCurrentDocument());
}

/**
 * Save the canvas into My Drawings if it holds work that is not there yet. Call before replacing
 * it. Throws if it could not be saved: the caller must then leave the canvas alone.
 */
export async function keepCurrentDrawing(): Promise<DrawingMeta | null> {
    if (await hasUnkeptWork()) return saveCurrentToGallery();
    // Already there as it stands: drop a stale "unsaved" mark, or File → New would ask about it.
    if (!isBlank()) setStore('isDirty', false);
    return null;
}

/** `keepCurrentDrawing` for callers with nowhere to go: false, and says so, if it could not be saved. */
export async function readyToReplace(): Promise<boolean> {
    try {
        await keepCurrentDrawing();
        return true;
    } catch {
        showToast(t('drawings.cannotReplace'), 'error', 8000);
        return false;
    }
}

/** Open a drawing for the user: the one on the canvas is kept first. False if nothing was opened. */
export async function switchToDrawing(d: DrawingMeta): Promise<boolean> {
    if (d.id === activeDrawingId()) return true; // it is the one on the canvas
    if (!await readyToReplace()) return false;
    if (!await openDrawing(d.id)) { showToast('Could not open that drawing', 'error'); return false; }
    showToast(`Opened "${d.name}"`, 'success');
    return true;
}

/** Load a gallery drawing into the editor and mark it the active entry. Replaces the canvas as it is. */
export async function openDrawing(id: string): Promise<boolean> {
    const doc = await getDrawingDoc(id);
    if (!doc) return false;
    try {
        loadDocument(doc);
        const index = await readIndex();
        const meta = index.find(d => d.id === id);
        setDrawingId(meta?.name || doc.metadata?.name || 'Untitled');
        setActiveDrawingId(id);
        entryStamp = meta?.updatedAt ?? null;
        return true;
    } catch (e) {
        if (e instanceof DocumentTooNewError) showToast(e.message, 'error', 10000);
        console.error('[drawings-store] open failed:', e);
        return false;
    }
}

export function renameDrawing(id: string, name: string): Promise<void> {
    return inTurn(() => renameNow(id, name));
}
async function renameNow(id: string, name: string): Promise<void> {
    const clean = name.trim() || 'Untitled';
    const updatedAt = new Date().toISOString();
    const renamed = await exclusive(async () => {
        const index = await readIndex();
        const meta = index.find(d => d.id === id);
        if (!meta) return false;
        // Another tab's save, not seen here yet, must still count as a conflict.
        if (activeDrawingId() === id && (!entryStamp || entryStamp === meta.updatedAt)) entryStamp = updatedAt;
        meta.name = clean;
        meta.updatedAt = updatedAt;
        await idbSet(INDEX_KEY, index);
        // keep the stored document's own metadata name in sync
        const doc = await getDrawingDoc(id);
        if (doc) {
            doc.metadata = { ...doc.metadata, name: clean };
            await idbSet(DRAWING_KEY(id), JSON.stringify(doc));
        }
        return true;
    });
    if (renamed && activeDrawingId() === id) setDrawingId(clean);
}

export async function duplicateDrawing(id: string): Promise<DrawingMeta | null> {
    const doc = await getDrawingDoc(id);
    if (!doc) return null;
    const index = await readIndex();
    const src = index.find(d => d.id === id);
    const name = `${src?.name ?? doc.metadata?.name ?? 'Untitled'} copy`;
    const copy: SlideDocument = { ...doc, metadata: { ...doc.metadata, name } };
    return saveDrawingDoc(copy, { name, thumb: src && (await drawingThumbs([src])).get(id), beside: id });
}

// ── deleting, and the bin ────────────────────────────────────────────────────

/** The open drawing that was deleted: undoing that makes the canvas its drawing again. */
let detached: { id: string; epoch: number } | null = null;

/** Move a drawing to the bin. Throws if that did not reach disk. */
export const deleteDrawing = (id: string): Promise<void> => deleteDrawings([id]);

/** Move drawings to the bin, all of them or, if that throws, none. */
export function deleteDrawings(ids: string[]): Promise<void> {
    return inTurn(() => deleteNow(ids));
}
async function deleteNow(ids: string[]): Promise<void> {
    const open = ids.find(id => id === activeDrawingId());
    // What is brought back must have the last edits too.
    if (open && edited && !isBlank()) {
        try { await writeCurrent(buildCurrentDocument(), undefined, undefined); } catch { /* the saved state goes to the bin */ }
    }
    await exclusive(async () => {
        const index = await readIndex(), goes = new Set(ids), found = index.filter(d => goes.has(d.id)).map(split);
        if (!found.length) return;
        const deletedAt = new Date().toISOString();
        await setAll([
            ...found.flatMap(f => f.thumb),
            [BIN_KEY, [...found.map(f => ({ ...f.entry, deletedAt })), ...without(await readBin(), ...ids)]],
            [INDEX_KEY, without(index, ...ids)],
        ]);
    });
    if (open && activeDrawingId() === open) {
        setActiveDrawingId(null);
        detached = { id: open, epoch: documentEpoch() };
        // Still on the canvas, but it must not come back by itself: only a new edit keeps it again.
        edited = touched = false;
        markAutoSaveKept(null); // nor after a reload
    }
}

/** Drawings in the bin, last deleted first. */
export async function listDeletedDrawings(): Promise<DeletedDrawing[]> {
    return (await readBin()).sort((a, b) => b.deletedAt.localeCompare(a.deletedAt));
}

/** Take a drawing out of the bin. Null if it is not in there. */
export const restoreDrawing = async (id: string): Promise<DrawingMeta | null> => (await restoreDrawings([id]))[0] ?? null;

/** Take drawings out of the bin, back to the folders they were in. Returns the ones that were there. */
export function restoreDrawings(ids: string[]): Promise<DrawingMeta[]> {
    return inTurn(async () => {
        const back = await exclusive(async () => {
            const bin = await readBin(), index = await readIndex(), wanted = new Set(ids);
            const found = bin.filter(d => wanted.has(d.id)).map(({ deletedAt: _, ...entry }): DrawingMeta => entry);
            if (found.length) await setAll([[INDEX_KEY, [...found, ...without(index, ...ids)]], [BIN_KEY, without(bin, ...ids)]]);
            return found;
        });
        const open = back.find(d => d.id === detached?.id);
        if (open && detached?.epoch === documentEpoch() && !touched && !activeDrawingId()) {
            setActiveDrawingId(open.id);
            entryStamp = open.updatedAt;
            markAutoSaveKept(open.id);
        }
        return back;
    });
}

/** Delete drawings in the bin for good: these, or all of them. */
export function deleteForever(ids?: string[]): Promise<void> {
    return emptyBin(d => !ids || ids.includes(d.id));
}

const emptyOldFromBin = (): Promise<void> => {
    const before = Date.now() - BIN_DAYS * 86_400_000;
    return emptyBin(d => Date.parse(d.deletedAt) < before);
};

function emptyBin(goes: (d: DeletedDrawing) => boolean): Promise<void> {
    return exclusive(async () => {
        const bin = await readBin(), gone = bin.filter(goes);
        if (!gone.length) return;
        const live = new Set((await readIndex()).map(d => d.id)), places = await readPlaces();
        for (const d of gone) if (!live.has(d.id)) delete places.in[d.id];
        await setAll([[BIN_KEY, bin.filter(d => !goes(d))], [FOLDERS_KEY, places]]);
        for (const d of gone) if (!live.has(d.id)) { await idbDelete(DRAWING_KEY(d.id)); await idbDelete(THUMB_KEY(d.id)); }
    });
}

// ── for backups ──────────────────────────────────────────────────────────────

/** One drawing as it is stored, its entry and body from the same moment. */
export function readStored(id: string): Promise<{ meta: DrawingMeta; json: string; thumb?: string } | null> {
    return exclusive(async () => {
        const meta = (await readIndex()).find(d => d.id === id), json = await idbGet<string>(DRAWING_KEY(id));
        return meta && json ? { meta, json, thumb: (await drawingThumbs([meta])).get(id) } : null;
    });
}

/**
 * Add drawings beside the ones there are, never in place of one. `meta.id` is a wish: one that
 * is taken gets another. `folder` is the names of the folders it is in, outermost first: missing ones are made. Returns how many were added; the rest are here already, unchanged.
 */
export function addStored(items: { meta: DrawingMeta; json: string; thumb?: string; folder?: string[] }[]): Promise<number> {
    return exclusive(async () => {
        const index = await readIndex(), all = new Map<string, DrawingMeta>([...await readBin(), ...index].map(d => [d.id, d]));
        const live = new Set(index.map(d => d.id)), writes: [string, unknown][] = [], added: DrawingMeta[] = [], places = await readPlaces();
        for (const { meta, json, thumb, folder } of items) {
            // The second id is the same each time, so restoring a backup twice adds nothing twice.
            const wanted = [meta.id, `${meta.id}-${Date.parse(meta.updatedAt)}`];
            if (wanted.some(id => live.has(id) && all.get(id)!.updatedAt === meta.updatedAt)) continue;
            const id = wanted.find(w => !all.has(w)) ?? newId(), { entry } = split({ ...meta, id });
            all.set(id, entry); live.add(id); added.push(entry);
            const at = folder && folderAt(places, folder);
            if (at) places.in[id] = at;
            writes.push([DRAWING_KEY(id), json], ...(thumb ? [[THUMB_KEY(id), thumb] as [string, unknown]] : []));
        }
        if (added.length) await setAll([...writes, [INDEX_KEY, [...added, ...index]], [FOLDERS_KEY, places]]);
        return added.length;
    });
}

/** Count of saved drawings (cheap — index only). */
export async function countDrawings(): Promise<number> {
    return (await readIndex()).length;
}
