/**
 * Workspace modes — public entry point. Importing this registers the built-in modes.
 *
 * Adding a mode:
 *   1. Create `workspace-modes/<id>/` with a `WorkspaceModeDef` (see `types.ts`): a starting
 *      layout, the chrome it mounts in each slot, the space that chrome reserves, and the shell
 *      features it suppresses.
 *   2. Register it below.
 *   3. Add `workspace.modes.<id>` and the `view-workspace-<id>` command label to every locale
 *      (an unlisted mode still works and shows its English label).
 *   4. Document it in help-docs/features/workspace.md.
 */
import { registerWorkspaceMode } from "./registry";
import { proVector } from "./pro-vector";

registerWorkspaceMode(proVector);

export { registerWorkspaceMode, getWorkspaceMode, listWorkspaceModes, DEFAULT_WORKSPACE_MODE } from "./registry";
export {
    activeWorkspaceMode, activeWorkspaceModeDef, setWorkspaceMode, resetWorkspaceLayout,
    initWorkspaceMode, workspaceHides, workspaceInsets, handleWorkspaceKey, workspaceKeyBinding,
} from "./session";
export { WorkspaceSlot } from "./workspace-slot";
export { WorkspaceSwitcher } from "./workspace-switcher";
export type { WorkspaceModeDef, WorkspaceSlotName, WorkspaceHideable, WorkspaceLayoutSpec, WorkspaceKeyBinding } from "./types";
