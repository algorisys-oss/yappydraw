/** Open state for the AI and Rocket settings dialogs, apart from them so the menu can open either
 *  without loading it at start-up. */
import { createSignal } from 'solid-js';
export const [showAISettings, setShowAISettings] = createSignal(false);
export const [showRocketSettings, setShowRocketSettings] = createSignal(false);
