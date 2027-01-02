/**
 * Folders in My Drawings, and folders inside them. A drawing is in one folder or in none.
 *
 * Which drawing is where is one small record of its own (IndexedDB `yappy:drawings:folders`), not a
 * field of the drawing's entry: moving drawings writes only this, and a tab with an older Yappy,
 * which rebuilds an entry on every save, cannot take a drawing out of its folder.
 */
import { idbGet } from './idb-kv';
import { exclusive, setAll } from './gallery-write';

export interface DrawingFolder {
    id: string;
    name: string;
    /** The folder it is in, if any. */
    parent?: string;
}
export interface Places {
    folders: DrawingFolder[];
    /** Folder id by drawing id. Drawings in the bin keep theirs. */
    in: Record<string, string>;
}

export const FOLDERS_KEY = 'yappy:drawings:folders';
const MAX_NAME = 120;

export async function readPlaces(): Promise<Places> {
    const stored = await idbGet<Places>(FOLDERS_KEY);
    return { folders: (stored?.folders ?? []).map(f => ({ ...f })), in: { ...stored?.in } };
}

/** The folder and the ones it is in, outermost first. Empty if there is no such folder. */
export function folderPath(places: Places, id: string | null | undefined,
    find = (id: string) => places.folders.find(f => f.id === id)): DrawingFolder[] {
    const path: DrawingFolder[] = [];
    for (let f = id ? find(id) : undefined; f && !path.includes(f); f = f.parent ? find(f.parent) : undefined) path.unshift(f);
    return path;
}

/** Is the folder `id` this one, or somewhere inside it? */
export const isInside = (places: Places, id: string | null, outer: string): boolean => folderPath(places, id).some(f => f.id === outer);

const clean = (name: string) => name.trim().slice(0, MAX_NAME);
const same = (a: string, b: string) => a.toLocaleLowerCase() === b.toLocaleLowerCase();

const siblings = (places: Places, parent?: string) => places.folders.filter(f => f.parent === parent);

/** The folder with this name in `parent`, made if there is none. Changes `places`; the caller stores it. */
function folderNamed(places: Places, name: string, parent?: string): DrawingFolder {
    const wanted = clean(name) || 'Folder', found = siblings(places, parent).find(f => same(f.name, wanted));
    if (found) return found;
    const folder: DrawingFolder = { id: `f-${crypto.randomUUID?.() ?? `${Date.now()}-${Math.floor(Math.random() * 1e9)}`}`, name: wanted, ...(parent ? { parent } : {}) };
    places.folders.push(folder);
    return folder;
}

/** The folder at the end of these names, outermost first; the missing ones are made. Changes `places`. */
export function folderAt(places: Places, path: string[]): string | undefined {
    return path.reduce<string | undefined>((parent, name) => folderNamed(places, name, parent).id, undefined);
}

function change<T>(fn: (places: Places) => T): Promise<T> {
    return exclusive(async () => {
        const places = await readPlaces(), result = fn(places);
        await setAll([[FOLDERS_KEY, places]]);
        return result;
    });
}

/** Make a folder, in `parent` or at the top. If there is one with this name there, that one is returned. */
export function createFolder(name: string, parent?: string | null): Promise<DrawingFolder> {
    return change(p => folderNamed(p, name, p.folders.find(f => f.id === parent)?.id));
}

/** False if there is no such folder, the name is empty, or another folder beside it has the name. */
export function renameFolder(id: string, name: string): Promise<boolean> {
    return change(p => {
        const folder = p.folders.find(f => f.id === id), wanted = clean(name);
        if (!folder || !wanted || siblings(p, folder.parent).some(f => f.id !== id && same(f.name, wanted))) return false;
        folder.name = wanted;
        return true;
    });
}

/**
 * Put a folder, with all that is in it, into another one, or with null at the top. False, and nothing
 * moves, if that is the folder itself or inside it, or there is a folder of the same name there.
 */
export function moveFolder(id: string, parent: string | null): Promise<boolean> {
    return change(p => {
        const folder = p.folders.find(f => f.id === id), to = parent ?? undefined;
        if (!folder || (to && (!p.folders.some(f => f.id === to) || isInside(p, to, id)))) return false;
        if (siblings(p, to).some(f => f.id !== id && same(f.name, folder.name))) return false;
        if (to) folder.parent = to; else delete folder.parent;
        return true;
    });
}

/** What `deleteFolder` took apart, for `restoreFolder`: the folders as they were. */
export interface DeletedFolder { folder: DrawingFolder; inner: DrawingFolder[]; drawings: string[] }

/** Take a folder away. What is in it moves up, to where the folder was. Null if there is no such folder. */
export function deleteFolder(id: string): Promise<DeletedFolder | null> {
    return change(p => {
        const folder = p.folders.find(f => f.id === id);
        if (!folder) return null;
        p.folders = p.folders.filter(f => f !== folder);
        const inner = siblings(p, id).map(f => ({ ...f }));
        for (const f of siblings(p, id)) {
            const taken = siblings(p, folder.parent).map(x => x.name), name = f.name;
            for (let n = 2; taken.some(x => same(x, f.name)); n++) f.name = `${name} ${n}`;
            if (folder.parent) f.parent = folder.parent; else delete f.parent;
        }
        const drawings = Object.keys(p.in).filter(d => p.in[d] === id);
        for (const d of drawings) if (folder.parent) p.in[d] = folder.parent; else delete p.in[d];
        return { folder, inner, drawings };
    });
}

/** Undo `deleteFolder`. What was moved elsewhere since stays there. */
export function restoreFolder({ folder, inner, drawings }: DeletedFolder): Promise<void> {
    return change(p => {
        const parent = p.folders.find(f => f.id === folder.parent)?.id, back = folderNamed(p, folder.name, parent);
        for (const was of inner) {
            const now = p.folders.find(f => f.id === was.id);
            if (!now || now.parent !== folder.parent || isInside(p, back.id, now.id) || siblings(p, back.id).some(f => same(f.name, was.name))) continue;
            now.parent = back.id; now.name = was.name;
        }
        for (const d of drawings) if (p.in[d] === folder.parent) p.in[d] = back.id;
    });
}

/** Put each drawing in a folder, or with null in none. Returns where they were, to undo it with. */
export function placeDrawings(where: Iterable<[drawing: string, folder: string | null]>): Promise<[string, string | null][]> {
    return change(p => {
        const before: [string, string | null][] = [];
        for (const [drawing, folder] of where) {
            if (folder !== null && !p.folders.some(f => f.id === folder)) continue;
            before.push([drawing, p.in[drawing] ?? null]);
            if (folder === null) delete p.in[drawing]; else p.in[drawing] = folder;
        }
        return before;
    });
}
