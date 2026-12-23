import { createSignal } from 'solid-js';

/**
 * The Node tool's transform frame: off, Scale (corners scale, sides stretch) or Rotate
 * (corners turn, sides skew). A UI preference, not part of the document; it stays as set
 * between uses of the tool, as TraceDraw's toggles do.
 */
export type NodeTransformMode = 'off' | 'scale' | 'rotate';
const [nodeTransformMode, setMode] = createSignal<NodeTransformMode>('off');
export { nodeTransformMode };
/** Pick a mode; picking the one that is on turns it off (the buttons are toggles). */
export const toggleNodeTransformMode = (m: Exclude<NodeTransformMode, 'off'>) => setMode(cur => (cur === m ? 'off' : m));
export const setNodeTransformMode = (m: NodeTransformMode) => setMode(m);
