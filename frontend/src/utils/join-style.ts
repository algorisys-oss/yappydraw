/**
 * The join style every Join command uses (Shift+J, the node bar, the Path panel, the right-click
 * menu and the command palette): Straight by default, or a corner made by carrying both ends on
 * along their tangents (Extend), rounded (Fillet) or cut (Chamfer). Kept for the session, like
 * the Path panel's offset distance, so a style picked once applies until it is changed, and a
 * fresh session always starts with the plain straight join.
 */
import { createSignal } from "solid-js";
import type { JoinStyle } from "./path-edit";

export type JoinKind = JoinStyle['kind'];

const [joinKind, setJoinKind] = createSignal<JoinKind>('straight');
/** Fillet radius and chamfer distance, in px (element units). Each kind keeps its own. */
const [joinRadius, setJoinRadius] = createSignal(10);
const [joinDistance, setJoinDistance] = createSignal(10);

export { joinKind, setJoinKind, joinRadius, setJoinRadius, joinDistance, setJoinDistance };

/** The style to pass to `joinSelectedAnchors` / `joinPaths`. */
export function currentJoinStyle(): JoinStyle {
    switch (joinKind()) {
        case 'extend': return { kind: 'extend' };
        case 'fillet': return { kind: 'fillet', radius: joinRadius() };
        case 'chamfer': return { kind: 'chamfer', distance: joinDistance() };
        default: return { kind: 'straight' };
    }
}
