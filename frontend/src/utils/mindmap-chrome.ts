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
