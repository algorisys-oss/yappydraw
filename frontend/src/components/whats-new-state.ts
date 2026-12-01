/**
 * "What's new" open state and the seen-version record — everything the status bar needs at
 * startup, WITHOUT the release history (data/whats-new.ts, ~140 kB). The dialog that lists the
 * entries (whats-new-dialog.tsx) is loaded only when it is opened, keeping that data off the
 * cold-load path (tests/bundle-lazy-load.spec.ts).
 */
import { createSignal } from 'solid-js';

const SEEN_KEY = 'yappy:whatsnew:seen';

// Module-level open state so the popup can be triggered from anywhere (status-bar
// version button, `window.Yappy.showWhatsNew()`).
const [whatsNewOpen, setWhatsNewOpen] = createSignal(false);
export const isWhatsNewOpen = whatsNewOpen;
export { whatsNewOpen };
export function openWhatsNew(): void { setWhatsNewOpen(true); }
export function closeWhatsNew(): void { setWhatsNewOpen(false); }

export function lastSeenVersion(): string | null {
    try { return localStorage.getItem(SEEN_KEY); } catch { return null; }
}
export function markWhatsNewSeen(version: string): void {
    try { localStorage.setItem(SEEN_KEY, version); } catch { /* ignore */ }
}
/**
 * True when the newest entry differs from what the user last saw — used to show a
 * "new" dot on the version. On a brand-new client (no record) we silently mark the
 * current version seen so first-time users aren't nudged (the tour covers them).
 */
export function hasUnseenWhatsNew(currentVersion: string): boolean {
    const seen = lastSeenVersion();
    if (seen === null) { markWhatsNewSeen(currentVersion); return false; }
    return seen !== currentVersion;
}
