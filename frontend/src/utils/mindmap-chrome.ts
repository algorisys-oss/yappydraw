/**
 * Whether the mind-map decorations are switched off: the ＋ (add child) and collapse handles on
 * linked shapes, and the keys that grow a map (Tab adds a child, Enter a sibling).
 *
 * The workspace mode decides (Pro Vector turns them off: there, Tab on a shape silently turned
 * artwork into a mind map). It is a standalone flag so the renderer and the hit test can read it
 * without importing the workspace shell, which the exported-presentation player does not bundle.
 * The links between shapes are untouched; only the decorations and the keys are.
 */
import { createSignal } from 'solid-js';

const [hidden, setHidden] = createSignal(false);
export const mindmapChromeHidden = hidden;
export const setMindmapChromeHidden = (v: boolean) => setHidden(v);

/**
 * Whether the quick-connect handles are switched off: the four green arrows around a single
 * selected shape that drag out a connected copy. They are diagram chrome; a vector workspace
 * hides them so they do not crowd the artwork's handles.
 */
const [qcHidden, setQcHidden] = createSignal(false);
export const quickConnectHidden = qcHidden;
export const setQuickConnectHidden = (v: boolean) => setQcHidden(v);
