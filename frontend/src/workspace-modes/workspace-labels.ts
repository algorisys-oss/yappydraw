import { t } from "../i18n";
import type { WorkspaceModeDef } from "./types";

/**
 * A mode's label and description in the active locale. Modes are open-ended (anyone can
 * register one), so the dictionary can't be required to know every id: a mode with no entry
 * under `workspace.modes.<id>` shows the English text from its own definition.
 */
export function modeLabel(def: WorkspaceModeDef): string {
    const s = (t as any)(`workspace.modes.${def.id}.label`);
    return typeof s === 'string' && s ? s : def.label;
}

export function modeDescription(def: WorkspaceModeDef): string {
    const s = (t as any)(`workspace.modes.${def.id}.description`);
    return typeof s === 'string' && s ? s : def.description;
}
