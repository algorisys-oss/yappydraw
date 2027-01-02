/**
 * My Drawings, or some of them, as one zip file, and back.
 *
 *   drawings.json            the list: names, dates, folders, and which files belong to each drawing
 *   drawings/001 Name.yappy  a normal Yappy file, so one drawing can be opened without a restore
 *   previews/001.txt         its preview, a data URL
 */
import { Zip, ZipPassThrough, strFromU8, strToU8, unzipSync } from 'fflate';
import type { SlideDocument } from '../types/slide-types';
import { gunzipBytes, gzipString } from '../utils/document-io';
import { folderPath, readPlaces } from './drawings-folders';
import { addStored, describeDrawing, keepCurrentDrawing, listDrawings, newId, readStored } from './drawings-store';

const FORMAT = 'yappy-drawings-backup';
const LIST = 'drawings.json';
/** A zip file of this kind cannot hold 4 GB. */
const MAX_BYTES = 3.9 * 2 ** 30;

interface Entry { id: string; name: string; createdAt: string; updatedAt: string; file: string; preview?: string; folder?: string[] }
type Progress = (done: number, total: number) => void;

export class NotABackupError extends Error { }

const fileName = (name: string) => name.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').trim().slice(0, 80) || 'Untitled';

/** `skipped`: drawings that could not be read. Throws if the canvas could not be saved first. */
export async function backupAll(progress?: Progress, ids?: string[]): Promise<{ blob: Blob; saved: number; skipped: number }> {
    await keepCurrentDrawing();
    const wanted = ids && new Set(ids), list = (await listDrawings()).filter(d => !wanted || wanted.has(d.id)), places = await readPlaces(), parts: BlobPart[] = [], entries: Entry[] = [];
    let bytes = 0, failed: Error | null = null;
    const zip = new Zip((err, chunk) => { if (err) failed = err; else { parts.push(chunk as BlobPart); bytes += chunk.length; } });
    // The drawings are compressed already.
    const add = (name: string, data: Uint8Array) => { const f = new ZipPassThrough(name); zip.add(f); f.push(data, true); };
    for (let i = 0; i < list.length; i++) {
        progress?.(i, list.length);
        const item = await readStored(list[i].id);
        if (!item) continue;
        const n = String(i + 1).padStart(3, '0'), { id, name, createdAt, updatedAt } = item.meta;
        const entry: Entry = { id, name, createdAt, updatedAt, file: `drawings/${n} ${fileName(name)}.yappy` };
        const folder = folderPath(places, places.in[id]).map(f => f.name);
        if (folder.length) entry.folder = folder;
        add(entry.file, await gzipString(item.json));
        if (item.thumb) add(entry.preview = `previews/${n}.txt`, strToU8(item.thumb));
        entries.push(entry);
        if (failed || bytes > MAX_BYTES) throw failed ?? new Error('The backup would be too large for one file.');
    }
    add(LIST, strToU8(JSON.stringify({ format: FORMAT, version: 1, createdAt: new Date().toISOString(), drawings: entries }, null, 1)));
    zip.end();
    if (failed) throw failed;
    return { blob: new Blob(parts, { type: 'application/zip' }), saved: entries.length, skipped: list.length - entries.length };
}

export const backupDrawings = async (ids?: string[]): Promise<Blob> => (await backupAll(undefined, ids)).blob;

const date = (v: unknown, other: string) => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : other);

/**
 * Add what is in a backup. A drawing that is here already, unchanged, is not added again; one
 * that has changed since stays, and the backed-up one is added beside it.
 */
export async function restoreBackup(file: Blob, progress?: Progress): Promise<{ added: number; already: number; failed: number }> {
    let files: Record<string, Uint8Array>, entries: Entry[];
    try {
        files = unzipSync(new Uint8Array(await file.arrayBuffer()));
        const list = JSON.parse(strFromU8(files[LIST]));
        if (list.format !== FORMAT || !Array.isArray(list.drawings)) throw new Error('not ours');
        entries = list.drawings;
    } catch { throw new NotABackupError('This file is not a backup of My Drawings.'); }

    const result = { added: 0, already: 0, failed: 0 }, now = new Date().toISOString();
    for (let i = 0; i < entries.length; i += 20) {
        progress?.(i, entries.length);
        const ready: Parameters<typeof addStored>[0] = [];
        for (const e of entries.slice(i, i + 20)) {
            try {
                const json = await gunzipBytes(files[e.file]), doc = JSON.parse(json) as SlideDocument;
                if (!Array.isArray(doc?.elements)) throw new Error('no drawing in it');
                const thumb = e.preview && files[e.preview] ? strFromU8(files[e.preview]) : '';
                ready.push({
                    json,
                    folder: Array.isArray(e.folder) ? e.folder.slice(0, 50).map(String) : undefined,
                    thumb: thumb.startsWith('data:image/') ? thumb : undefined,
                    meta: describeDrawing(doc, json, {
                        id: /^d-[\w-]{1,120}$/.test(e.id) ? e.id : newId(),
                        name: String(e.name ?? '').trim().slice(0, 300) || 'Untitled',
                        createdAt: date(e.createdAt, now), updatedAt: date(e.updatedAt, now),
                    }),
                });
            } catch (err) { console.warn('[drawings-backup] skipped', e?.file, err); result.failed++; }
        }
        const added = await addStored(ready);
        result.added += added;
        result.already += ready.length - added;
    }
    return result;
}
