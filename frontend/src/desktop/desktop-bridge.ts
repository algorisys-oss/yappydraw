/**
 * Desktop (Tauri) bridge — active only when Yappy runs inside the native shell. Wires the
 * native menu bar (File/Edit/View/Help) to store actions and implements native file Open/Save
 * of `.yappy` (GZIP) / `.json` documents via Rust commands (`open_file` / `save_file`).
 *
 * The web build is unaffected: everything is behind `isTauri()`, and `window.__TAURI__` is only
 * present in the desktop shell (config has `withGlobalTauri: true`).
 */
import { store, loadDocument, resetToNewDocument, undo, redo, zoomToFit, togglePropertyPanel } from "../store/app-store";
import { showToast } from "../components/toast";
import { buildSlideDocument, gzipString, decodeDocumentBytes } from "../utils/document-io";
import { exportToPng, exportToSvg } from "../utils/export";

type TauriGlobal = {
    core: { invoke: (cmd: string, args?: any) => Promise<any> };
    event: { listen: (event: string, cb: (e: { payload: any }) => void) => Promise<() => void> };
    window?: any;
};

export function isTauri(): boolean {
    return typeof window !== 'undefined' && typeof (window as any).__TAURI__ !== 'undefined';
}

function tauri(): TauriGlobal | null {
    return isTauri() ? (window as any).__TAURI__ : null;
}

/** Absolute path of the document currently open on disk (for plain Save vs Save As). */
let currentPath: string | null = null;

function docName(): string {
    return store.slides?.[0]?.name || 'Untitled';
}

async function saveDocument(saveAs: boolean): Promise<void> {
    const t = tauri(); if (!t) return;
    try {
        const doc = buildSlideDocument(docName());
        const bytes = await gzipString(JSON.stringify(doc));
        const path: string | null = await t.core.invoke('save_file', {
            defaultName: `${doc.metadata?.name || 'drawing'}.yappy`,
            data: Array.from(bytes),
            existingPath: saveAs ? null : currentPath,
        });
        if (path) { currentPath = path; showToast(`Saved ${path.split(/[\\/]/).pop()}`, 'success'); }
    } catch (e) {
        showToast(`Save failed: ${e instanceof Error ? e.message : String(e)}`, 'error');
    }
}

async function openDocument(): Promise<void> {
    const t = tauri(); if (!t) return;
    try {
        const res: [string, number[]] | null = await t.core.invoke('open_file');
        if (!res) return;
        const [path, dataArr] = res;
        const doc = await decodeDocumentBytes(new Uint8Array(dataArr));
        loadDocument(doc);
        currentPath = path;
        showToast(`Opened ${path.split(/[\\/]/).pop()}`, 'success');
    } catch (e) {
        showToast(`Open failed: ${e instanceof Error ? e.message : String(e)}`, 'error');
    }
}

const MENU_ACTIONS: Record<string, () => void> = {
    new: () => { currentPath = null; resetToNewDocument('slides'); },
    open: () => { void openDocument(); },
    save: () => { void saveDocument(false); },
    saveAs: () => { void saveDocument(true); },
    exportPng: () => { void exportToPng(2, true, false); },
    exportSvg: () => { void exportToSvg(false); },
    undo: () => undo(),
    redo: () => redo(),
    resetView: () => zoomToFit(),
    togglePanel: () => togglePropertyPanel(),
};

let initialized = false;

/** Initialize the desktop bridge (no-op on web). Safe to call once at app mount. */
export function initDesktop(): void {
    if (initialized || !isTauri()) return;
    initialized = true;
    const t = tauri()!;
    t.event.listen('menu-action', (e) => {
        const id = String(e.payload);
        MENU_ACTIONS[id]?.();
    }).catch(() => { /* ignore */ });
    // Mark the body so CSS can hide web-only chrome (e.g. the in-app menu button) if desired.
    try { document.documentElement.setAttribute('data-desktop', 'tauri'); } catch { /* ignore */ }
}
