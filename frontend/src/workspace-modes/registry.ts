/**
 * The workspace-mode registry. Imports no components, so it — and the session built on it —
 * runs under `bun test` with no DOM. Components arrive on the definitions themselves.
 */
import type { WorkspaceModeDef } from "./types";

export const DEFAULT_WORKSPACE_MODE = 'freeform';

/** Today's Yappy: free-flow canvas, floating smart toolbar, your own panel layout. */
const freeformMode: WorkspaceModeDef = {
    id: DEFAULT_WORKSPACE_MODE,
    label: 'Freeform',
    description: 'The everyday Yappy canvas — floating toolbar, your own panel layout',
};

const modes = new Map<string, WorkspaceModeDef>([[freeformMode.id, freeformMode]]);

/**
 * Add a mode. Registering an id again REPLACES it (hot reload, a plugin updating itself),
 * keeping its place in the list.
 */
export function registerWorkspaceMode(def: WorkspaceModeDef): void {
    if (!def || typeof def.id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(def.id)) {
        throw new Error(`Workspace mode id must be kebab-case, got ${JSON.stringify(def?.id)}`);
    }
    modes.set(def.id, def);
}

export function getWorkspaceMode(id: string): WorkspaceModeDef | undefined {
    return modes.get(id);
}

/** In registration order — Freeform is always first. */
export function listWorkspaceModes(): WorkspaceModeDef[] {
    return [...modes.values()];
}
