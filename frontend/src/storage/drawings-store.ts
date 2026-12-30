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
 *   IndexedDB `yappy:drawings:index`  — DrawingMeta[] (id, name, thumb, counts…)
 *   IndexedDB `yappy:drawing:<id>`    — full SlideDocument JSON, one key each
 *   localStorage `yappy:drawings:active` — id of the gallery entry currently open
 *
 * The gallery is convenience, NOT the source of truth: pair it with .yappy
 * export / cloud sync for real durability. On first save we ask the browser to
 * make storage persistent (see persistent-storage.ts) to dodge best-effort /
 * 7-day-ITP eviction.
 */

import { idbGet, idbSet, idbDelete, idbFailure } from './idb-kv';
import { activeDrawingId, setActiveDrawingId, documentEpoch, onDocumentReplaced } from './active-drawing';
import { autoSaveUnkept, buildCurrentDocument, clearAutoSave, connectGallery, forceAutoSave, hasAutoSave, markAutoSaveKept, watchDocumentEdits } from './auto-save';
import { createExclusive } from './exclusive';
import { captureDocThumbnail } from './doc-thumbnails';
import { requestPersistentStorage } from './persistent-storage';
import { loadDocument, setStore, store } from '../store/app-store';
import { drawingId, setDrawingId } from '../components/menu';
import type { SlideDocument } from '../types/slide-types';
import { DocumentTooNewError } from '../utils/migration';
import { showToast } from '../components/toast';
import { t } from '../i18n';

const INDEX_KEY = 'yappy:drawings:index';
const DRAWING_KEY = (id: string) => `yappy:drawing:${id}`;

export interface DrawingMeta {
    id: string;
    name: string;
    createdAt: string;
    updatedAt: string;
    docType?: string;
    elementCount: number;
    pageCount: number;
    sizeBytes: number;
    /** Small JPEG data-URL preview of the first page. */
    thumb?: string;
    isGame?: boolean;
}

// ── active-entry tracking (which gallery drawing is live) ───────────────────
// Lives in its own leaf module so app-store can clear it on load/new without
// importing this one (which imports app-store). Re-exported here so existing
// callers are unaffected.
export { activeDrawingId, setActiveDrawingId };

/** The index holds every entry, so changing it is a read-change-write that tabs must take in turn. */
const exclusive = createExclusive('yappy:drawings');

// ── helpers ─────────────────────────────────────────────────────────────────
function newId(): string {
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

/**
 * Thrown when a save could not be written to disk because IndexedDB was
 * unavailable. Callers MUST surface this: the alternative is telling someone
 * their work is saved when it is sitting in a map that dies with the tab.
 */
export class StorageUnavailableError extends Error {
    constructor() {
        super('Local storage is unavailable — the drawing was not saved to disk.');
        this.name = 'StorageUnavailableError';
    }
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

async function writeIndex(index: DrawingMeta[]): Promise<void> {
    await idbSet(INDEX_KEY, index);
}

// ── CRUD ─────────────────────────────────────────────────────────────────────

/**
 * Upsert a document into the gallery. When `id` matches an existing entry it is
 * updated in place (keeps createdAt); otherwise a new entry is created. `expect` is the
 * `updatedAt` the caller last saw: if another tab has saved the entry since, this document
 * becomes a copy instead of replacing that work.
 */
export async function saveDrawingDoc(
    doc: SlideDocument,
    opts: { id?: string; name?: string; thumb?: string; json?: string; expect?: string | null } = {},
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

    const meta: DrawingMeta = {
        id,
        name,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        docType: doc.metadata?.docType ?? existing?.docType,
        elementCount: Array.isArray(doc.elements) ? doc.elements.length : 0,
        pageCount: Array.isArray(doc.slides) ? doc.slides.length : 0,
        sizeBytes: json.length,
        thumb: opts.thumb ?? existing?.thumb,
        isGame: docIsGame(doc),
    };

    // Both writes must actually reach disk. `idbSet` returns false when the
    // database could not be opened and the value went to the non-durable memory
    // fallback — reporting that as a successful save is how a drawing can appear
    // in the gallery for one session and be gone on reload.
    const bodyOk = await idbSet(DRAWING_KEY(id), json);
    // Before the index: a failed save must leave the entry as it was, or the retry would take
    // this one for another tab's work.
    if (!bodyOk) throw new StorageUnavailableError();
    await writeIndex([meta, ...index.filter(d => d.id !== id)]);
    return meta;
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

async function writeCurrent(doc: SlideDocument, json: string | undefined, thumb: string | undefined, forceNew = false, at = edits): Promise<DrawingMeta> {
    const epoch = documentEpoch(), name = drawingId();
    const id = forceNew ? undefined : activeDrawingId() ?? undefined;
    // Throws if it did not reach disk: everything below, which calls the work saved, is skipped.
    const meta = await saveDrawingDoc(doc, { id, name, thumb, json, expect: id ? entryStamp : null });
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

/** Gallery metadata, newest first (no document bodies loaded). */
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
        await writeIndex(index);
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
    return saveDrawingDoc(copy, { name, thumb: src?.thumb });
}

export function deleteDrawing(id: string): Promise<void> {
    return inTurn(() => deleteNow(id));
}
async function deleteNow(id: string): Promise<void> {
    await exclusive(async () => {
        await writeIndex((await readIndex()).filter(d => d.id !== id));
        await idbDelete(DRAWING_KEY(id));
    });
    if (activeDrawingId() === id) {
        setActiveDrawingId(null);
        // Still on the canvas, but it must not come back by itself: only a new edit keeps it again.
        edited = touched = false;
        markAutoSaveKept(null); // nor after a reload
    }
}

/** Count of saved drawings (cheap — index only). */
export async function countDrawings(): Promise<number> {
    return (await readIndex()).length;
}
