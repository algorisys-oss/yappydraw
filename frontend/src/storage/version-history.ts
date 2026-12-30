/**
 * Version history — periodic document snapshots in IndexedDB.
 *
 * The autosave pipeline calls maybeSnapshotVersion() on every save; a new
 * version is recorded at most every SNAPSHOT_INTERVAL_MS (or on demand via
 * snapshotVersionNow). The index (small metadata array) and the full document
 * JSON (one IDB key per version) are stored separately so listing versions
 * never loads document bodies. Oldest versions are pruned beyond MAX_VERSIONS.
 *
 * Images and audio are stored once each, by content (`yappy:version-asset:<hash>`), and shared by
 * the versions that use them. Fifteen versions of a drawing with a 5 MB photo hold it once, not
 * fifteen times. A file goes when the last version using it goes.
 */

import { idbGet, idbSet, idbDelete, idbKeys } from './idb-kv';
import { attachAssets, detachAssets } from '../utils/doc-assets';
import { showToast } from '../components/toast';
import { loadDocument, store } from '../store/app-store';
import { buildSlideDocument } from '../utils/document-io';
import { drawingId } from '../components/menu';
import { captureDocThumbnail } from './doc-thumbnails';
import { createExclusive } from './exclusive';
import { activeDrawingId, documentEpoch, setActiveDrawingId } from './active-drawing';

const INDEX_KEY = 'yappy:versions:index';
const VERSION_KEY = (id: string) => `yappy:version:${id}`;
const ASSET_PREFIX = 'yappy:version-asset:';
const SNAPSHOT_INTERVAL_MS = 3 * 60 * 1000;
const MAX_VERSIONS = 15;

export interface VersionMeta {
    id: string;
    timestamp: string;
    name: string;
    docType?: string;
    elementCount: number;
    pageCount: number;
    sizeBytes: number;
    /** Set for manual snapshots (snapshotVersionNow). */
    label?: string;
    /** Small page preview (JPEG data URL) captured at snapshot time. */
    thumb?: string;
    /** Hashes of the files this version uses. Absent when they are inline. */
    assets?: string[];
    /** The My Drawings entry the document belonged to, if it had one yet. */
    galleryId?: string;
}

/**
 * A stored version. Older ones, and any saved where files could not be split off, are the plain
 * JSON string. The new form is an object on purpose: an older build fails to open it and says
 * so, where a string with references would have opened with its images missing.
 */
type VersionBody = string | { json: string };

const exclusive = createExclusive('yappy:versions');

/** Store a document's files and return its body, or null to store it whole. */
async function storeSplit(json: string): Promise<{ body: VersionBody; assets: string[] } | null> {
    const split = await detachAssets(JSON.parse(json));
    if (!split?.assets.size) return null;
    const have = new Set(await idbKeys(ASSET_PREFIX));
    for (const [hash, data] of split.assets) {
        if (!have.has(ASSET_PREFIX + hash) && !await idbSet(ASSET_PREFIX + hash, data)) return null;
    }
    return { body: { json: split.json }, assets: [...split.assets.keys()] };
}

/** Delete the files no version in `index` uses. */
async function sweepAssets(index: VersionMeta[]): Promise<void> {
    const used = new Set(index.flatMap(v => v.assets ?? []));
    for (const key of await idbKeys(ASSET_PREFIX)) {
        if (!used.has(key.slice(ASSET_PREFIX.length))) await idbDelete(key);
    }
}

let lastSnapshotAt = 0;
let lastSnapshotSize = 0;

async function readIndex(): Promise<VersionMeta[]> {
    return (await idbGet<VersionMeta[]>(INDEX_KEY)) ?? [];
}

async function writeIndex(index: VersionMeta[]): Promise<void> {
    await idbSet(INDEX_KEY, index);
}

async function saveSnapshot(json: string, meta: Omit<VersionMeta, 'id' | 'timestamp' | 'sizeBytes' | 'assets'>, keep?: string): Promise<VersionMeta> {
    let thumb: string | undefined;
    try { thumb = captureDocThumbnail(); } catch { /* preview is best-effort */ }
    const entry: VersionMeta = {
        ...meta,
        thumb,
        galleryId: activeDrawingId() ?? undefined,
        id: `v-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
        timestamp: new Date().toISOString(),
        sizeBytes: json.length,
    };
    return exclusive(async () => {
        const split = await storeSplit(json);
        if (split) entry.assets = split.assets;
        const index = await readIndex();
        index.unshift(entry);
        const pruned = index.splice(MAX_VERSIONS);
        // Never drop the version that is being restored to make room.
        const kept = pruned.findIndex(v => v.id === keep);
        if (kept >= 0) { index.push(...pruned.splice(kept, 1)); }
        await idbSet(VERSION_KEY(entry.id), split?.body ?? json);
        await writeIndex(index);
        for (const old of pruned) await idbDelete(VERSION_KEY(old.id));
        await sweepAssets(index);
        return entry;
    });
}

/**
 * Called from the autosave pipeline. Records a version if enough time has
 * passed since the last one and the document actually changed size.
 */
export async function maybeSnapshotVersion(
    json: string,
    meta: { name: string; docType?: string; elementCount: number; pageCount: number },
): Promise<void> {
    const now = Date.now();
    if (now - lastSnapshotAt < SNAPSHOT_INTERVAL_MS) return;
    if (json.length === lastSnapshotSize) return; // unchanged since last version
    lastSnapshotAt = now;
    lastSnapshotSize = json.length;
    try {
        await saveSnapshot(json, meta);
    } catch (e) {
        console.warn('[version-history] snapshot failed:', e);
    }
}

/** Record a version immediately (Menu → Version History → Snapshot now). */
export async function snapshotVersionNow(
    json: string,
    meta: { name: string; docType?: string; elementCount: number; pageCount: number },
    label?: string,
    keep?: string,
): Promise<VersionMeta> {
    lastSnapshotAt = Date.now();
    lastSnapshotSize = json.length;
    return saveSnapshot(json, { ...meta, label }, keep);
}

/** Version metadata, newest first. */
export async function listVersions(): Promise<VersionMeta[]> {
    return readIndex();
}

/** Is this version an earlier state of the drawing that is open? */
function isOfOpenDrawing(version: VersionMeta | undefined, doc: { slides?: { id: string }[] }): boolean {
    if (version?.galleryId) return version.galleryId === activeDrawingId();
    // Taken before the drawing had an entry: its first page still has the same id.
    const page = doc.slides?.[0]?.id;
    return !!page && store.slides.some(s => s.id === page);
}

/** The version on the canvas, and what the document looked like right after it was restored. */
let restored: { id: string; state: string } | null = null;
const canvasState = () => JSON.stringify([documentEpoch(), store.undoStackLength, store.dirtyRevision, store.elements.length, store.slides.length, drawingId()]);

/**
 * Load a version's document back into the editor. What is on the canvas is kept as a version
 * first, unless it is itself a version, unchanged: looking through the history must not fill it. An earlier state of the open drawing stays that drawing; any other opens as a new one.
 */
export async function restoreVersion(id: string): Promise<boolean> {
    try {
        const version = (await readIndex()).find(v => v.id === id);
        const read = await exclusive(async () => {
            const body = await idbGet<VersionBody>(VERSION_KEY(id));
            if (!body) return null;
            if (typeof body === 'string') return { doc: JSON.parse(body), missing: 0 };
            const hashes = (await readIndex()).find(v => v.id === id)?.assets ?? [];
            const files = new Map<string, string>();
            let missing = 0;
            for (const hash of hashes) {
                const data = await idbGet<string>(ASSET_PREFIX + hash);
                if (data === undefined) missing++;
                files.set(hash, data ?? '');
            }
            return { doc: attachAssets(body.json, files), missing };
        });
        if (!read) return false;
        const entry = isOfOpenDrawing(version, read.doc) ? activeDrawingId() : null;
        const unchanged = restored?.state === canvasState() && (await readIndex()).some(v => v.id === restored?.id);
        if (store.elements.length > 0 && !unchanged) {
            await snapshotVersionNow(JSON.stringify(buildSlideDocument(drawingId())), {
                name: drawingId(), docType: store.docType, elementCount: store.elements.length, pageCount: store.slides.length,
            }, 'before restore', id);
        }
        loadDocument(read.doc);
        if (entry) setActiveDrawingId(entry);
        restored = { id, state: canvasState() };
        // Should not happen, but the rest of the version is still worth having.
        if (read.missing) showToast(`${read.missing} image or audio file(s) in this version could not be found.`, 'error', 10000);
        return true;
    } catch (e) {
        console.error('[version-history] restore failed:', e);
        return false;
    }
}

export async function deleteVersion(id: string): Promise<void> {
    await exclusive(async () => {
        const index = (await readIndex()).filter(v => v.id !== id);
        await writeIndex(index);
        await idbDelete(VERSION_KEY(id));
        await sweepAssets(index);
    });
}
