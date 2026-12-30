/**
 * Auto-Save (IndexedDB + localStorage)
 *
 * Provides real-time auto-save with debouncing, immediate save on slide
 * transitions and tab close, crash recovery, and multi-tab awareness.
 *
 * Storage layout:
 *   IndexedDB `yappy:autosave`     — full SlideDocument v4 JSON (no size limit)
 *   localStorage `yappy:autosave`  — synchronous copy while the doc is small
 *                                    (beforeunload safety; IDB writes are async)
 *   localStorage `yappy:autosave:meta` — small metadata; stays in localStorage
 *                                    so cross-tab `storage` events keep working
 */

import { createEffect, on } from 'solid-js';
import { isPagedDocType } from '../types/slide-types';
import { store, setStore, loadDocument, setViewState, setActiveSlide } from '../store/app-store';
import { drawingId, setDrawingId } from '../components/menu';
import { showToast } from '../components/toast';
import type { SlideDocument } from '../types/slide-types';
import { buildSlideDocument } from '../utils/document-io';
import { DocumentTooNewError } from '../utils/migration';
import { idbGet, idbSet, idbDelete } from './idb-kv';
import { maybeSnapshotVersion } from './version-history';
import { activeDrawingId, setActiveDrawingId } from './active-drawing';

const AUTOSAVE_KEY = 'yappy:autosave';
const META_KEY = 'yappy:autosave:meta';
const DEBOUNCE_MS = 1000;
const SIZE_WARN_BYTES = 4 * 1024 * 1024; // 4MB
/** Keep a synchronous localStorage copy only below this size. */
const LOCAL_COPY_LIMIT = 3 * 1024 * 1024; // 3MB

let debounceTimer: number | undefined;
let _isSaving = false;
/** Set when the stored autosave came from a newer Yappy (an older build served by the
 *  service worker, say). This build cannot open it, and must not overwrite it either:
 *  the next autosave would replace the newer drawing with whatever is on screen. */
let heldForNewerBuild = false;

/** My Drawings: told of each autosave, and asked whether it still lacks these edits. */
let gallery: { onSaved(doc: SlideDocument, json: string): void; pending(): boolean } | null = null;
export function connectGallery(g: typeof gallery): void { gallery = g; }
const tabId = crypto.randomUUID();

// ── Public API ──────────────────────────────────────────────

/**
 * Initialize reactive watchers for auto-save.
 * Call once from App.tsx onMount after recovery check.
 */
/**
 * The store reads that mean "the document was edited". Shared by autosave and by hosts that
 * keep the document somewhere else (the VS Code editor marks its tab dirty from the same list),
 * so the two can't disagree about what counts as an edit.
 */
export function documentEditSignature(): unknown[] {
    return [
        store.undoStackLength,
        store.elements.length,
        store.slides.length,
        store.layers.length,
        store.states.length,
        store.docType,
        store.dirtyRevision,
        // Guides are saved with the document; adding or removing one is an edit.
        store.guides.length,
    ];
}

/** Run `onEdit` after every document edit (not on the initial read). Call inside a reactive owner. */
export function watchDocumentEdits(onEdit: () => void): void {
    createEffect(on(documentEditSignature, onEdit, { defer: true }));
}

export function initAutoSave(): void {
    // Watch meaningful document changes (debounced)
    watchDocumentEdits(() => {
        if (_isSaving) return;
        setStore('isDirty', true);
        scheduleAutoSave();
    });

    // Immediate save on slide navigation
    createEffect(
        on(
            () => store.activeSlideIndex,
            () => {
                if (_isSaving) return;
                forceAutoSave();
            },
            { defer: true }
        )
    );

    // Multi-tab: warn if another tab overwrites auto-save
    window.addEventListener('storage', handleStorageEvent);
}

/**
 * Force an immediate auto-save (cancels pending debounce).
 * Safe to call from beforeunload — localStorage.setItem is synchronous.
 */
export function forceAutoSave(): void {
    if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = undefined;
    }
    performAutoSave();
}

/**
 * Clear auto-save data (after manual save or new document).
 */
export function clearAutoSave(): void {
    try {
        localStorage.removeItem(AUTOSAVE_KEY);
        localStorage.removeItem(META_KEY);
    } catch { /* ignore */ }
    void idbDelete(AUTOSAVE_KEY);
    setStore('isDirty', false);
}

/** Record that My Drawings now has the autosaved document, and under which entry. Null: it was deleted there. */
export function markAutoSaveKept(galleryId: string | null): void {
    try {
        const raw = localStorage.getItem(META_KEY);
        if (raw) localStorage.setItem(META_KEY, JSON.stringify({ ...JSON.parse(raw), galleryId: galleryId ?? undefined, unkept: false }));
    } catch { /* ignore */ }
}

/** Did the last session end before My Drawings had the edits? Undefined: too old to say. */
export function autoSaveUnkept(): boolean | undefined {
    try { return JSON.parse(localStorage.getItem(META_KEY) ?? '{}').unkept; } catch { return undefined; }
}

/** Is there autosaved work that no explicit save has replaced? */
export function hasAutoSave(): boolean {
    try { return localStorage.getItem(META_KEY) !== null; } catch { return false; }
}

/**
 * Silently restore the last auto-saved document (like Excalidraw/tldraw).
 * Returns true if a document was restored, false otherwise.
 */
export async function loadAutoSave(): Promise<boolean> {
    try {
        const metaRaw = localStorage.getItem(META_KEY);
        if (!metaRaw) return false;
        const meta: AutoSaveMeta = JSON.parse(metaRaw);
        // Skip truly empty documents (no elements AND no slides beyond default)
        const hasSlides = isPagedDocType(meta.docType) || (meta.slideCount && meta.slideCount > 0);
        if (meta.elementCount === 0 && !hasSlides) return false;

        // Prefer the synchronous localStorage copy (freshest after a crash);
        // large documents only exist in IndexedDB.
        let raw = localStorage.getItem(AUTOSAVE_KEY);
        if (!raw) {
            raw = (await idbGet<string>(AUTOSAVE_KEY)) ?? null;
        }
        if (!raw) return false;

        const doc: SlideDocument = JSON.parse(raw);
        loadDocument(doc);
        // Loading detaches from My Drawings; this is still the same drawing, so the next save updates it.
        if (meta.galleryId) setActiveDrawingId(meta.galleryId);
        // Update drawing name from saved metadata
        if (meta.docName && meta.docName !== 'Untitled') {
            setDrawingId(meta.docName);
        }
        // Restore view state and active slide after loadDocument's deferred zoomToFitSlide (100ms)
        setTimeout(() => {
            if (meta.activeSlideIndex != null && meta.activeSlideIndex >= 0
                && meta.activeSlideIndex < store.slides.length) {
                setActiveSlide(meta.activeSlideIndex, true);
            }
            if (meta.viewState) {
                setViewState(meta.viewState);
            }
        }, 150);
        setStore('isDirty', false);
        return true;
    } catch (e) {
        if (e instanceof DocumentTooNewError) {
            heldForNewerBuild = true;
            showToast(`${e.message} Autosave is paused so your newer drawing is not overwritten.`, 'error', 15000);
            return false;
        }
        console.error('[auto-save] restore failed:', e);
        return false;
    }
}

// ── Internals ───────────────────────────────────────────────

interface AutoSaveMeta {
    timestamp: string;
    tabId: string;
    docName: string;
    elementCount: number;
    sizeBytes: number;
    viewState?: { scale: number; panX: number; panY: number };
    activeSlideIndex?: number;
    docType?: import('../types/slide-types').DocType;
    slideCount?: number;
    /** The My Drawings entry this document belongs to, if any. */
    galleryId?: string;
    /** True while My Drawings does not have these edits yet. Absent in autosaves from before v0.8.347. */
    unkept?: boolean;
}

function scheduleAutoSave(): void {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(performAutoSave, DEBOUNCE_MS);
}

/** Snapshot the live store as the open drawing (see `buildSlideDocument`, the one builder). */
export function buildCurrentDocument(): SlideDocument {
    return buildSlideDocument(drawingId());
}

function performAutoSave(): void {
    // Don't save pristine/empty documents
    if (!store.isDirty) return;
    if (heldForNewerBuild) return;

    _isSaving = true;
    try {
        const slideDoc = buildCurrentDocument();

        const json = JSON.stringify(slideDoc);
        const sizeBytes = new Blob([json]).size;

        if (sizeBytes > SIZE_WARN_BYTES) {
            console.warn(`[auto-save] Document size: ${(sizeBytes / 1024 / 1024).toFixed(1)}MB`);
        }

        // Primary store: IndexedDB (async, effectively unlimited)
        void idbSet(AUTOSAVE_KEY, json);
        // Version history: throttled snapshot (3-min interval, ring of 15)
        void maybeSnapshotVersion(json, {
            name: drawingId(),
            docType: store.docType,
            elementCount: store.elements.length,
            pageCount: store.slides.length,
        });
        // Synchronous localStorage copy while small — survives an immediate
        // tab close where the async IDB write may not complete.
        try {
            if (sizeBytes < LOCAL_COPY_LIMIT) {
                localStorage.setItem(AUTOSAVE_KEY, json);
            } else {
                localStorage.removeItem(AUTOSAVE_KEY);
            }
        } catch {
            // Quota exceeded — IDB still has the document
            try { localStorage.removeItem(AUTOSAVE_KEY); } catch { /* ignore */ }
        }
        localStorage.setItem(META_KEY, JSON.stringify({
            timestamp: new Date().toISOString(),
            tabId,
            docName: drawingId(),
            elementCount: store.elements.length,
            sizeBytes,
            viewState: { ...store.viewState },
            activeSlideIndex: store.activeSlideIndex,
            docType: store.docType,
            slideCount: store.slides.length,
            galleryId: activeDrawingId() ?? undefined,
            unkept: gallery?.pending(),
        } satisfies AutoSaveMeta));
        gallery?.onSaved(slideDoc, json);

    } catch (e: any) {
        console.error('[auto-save] save failed:', e);
    } finally {
        _isSaving = false;
    }
}

function handleStorageEvent(e: StorageEvent): void {
    if (e.key === META_KEY && e.newValue) {
        try {
            const meta: AutoSaveMeta = JSON.parse(e.newValue);
            if (meta.tabId !== tabId) {
                showToast('Another tab is editing this document', 'info');
            }
        } catch { /* ignore */ }
    }
}
