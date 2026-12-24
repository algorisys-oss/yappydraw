/**
 * The Rectangle and Ellipse tools' 3-point mode (TraceDraw's 3-point rectangle and 3-point
 * ellipse): drag a base line, then click a third point. One switch for both tools, on the
 * tool options bar. Not saved with the drawing.
 */
import { createSignal } from 'solid-js';

const [threePointMode, setThreePointModeSignal] = createSignal(false);
export { threePointMode };
export const setThreePointMode = (on: boolean) => setThreePointModeSignal(on);
export const toggleThreePointMode = () => setThreePointModeSignal(v => !v);
/** The tools the mode applies to. */
export const THREE_POINT_TOOLS = new Set(['rectangle', 'circle']);
