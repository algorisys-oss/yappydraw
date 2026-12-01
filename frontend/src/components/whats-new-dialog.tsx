/**
 * "What's new" popup — opened by clicking the version number in the status bar.
 * Lists the most recent user-facing changes (see data/whats-new.ts). Also carries
 * the old version-button action (hard-refresh to the latest build) as a button so
 * that affordance isn't lost.
 */
import { type Component, Show, For, createEffect, onCleanup } from 'solid-js';
import { X, Sparkles, RotateCw } from 'lucide-solid';
import { WHATS_NEW } from '../data/whats-new';
import { hardRefresh } from '../utils/hard-refresh';
import { showToast } from './toast';
import pkg from '../../../package.json';
import './whats-new-dialog.css';

// Open state and the seen record live in whats-new-state.ts so the status bar can use them
// without loading this file (and its ~140 kB of release history) at startup.
import { whatsNewOpen, closeWhatsNew, markWhatsNewSeen } from './whats-new-state';
export { isWhatsNewOpen, openWhatsNew, closeWhatsNew, lastSeenVersion, markWhatsNewSeen, hasUnseenWhatsNew } from './whats-new-state';

const WhatsNewDialog: Component = () => {
    const version = pkg.version;
    // Mark the current version seen whenever the dialog is open.
    createEffect(() => {
        if (whatsNewOpen()) markWhatsNewSeen(version);
    });

    const onKey = (e: KeyboardEvent) => {
        if (whatsNewOpen() && e.key === 'Escape') closeWhatsNew();
    };
    createEffect(() => {
        if (whatsNewOpen()) document.addEventListener('keydown', onKey);
        else document.removeEventListener('keydown', onKey);
    });
    onCleanup(() => document.removeEventListener('keydown', onKey));

    return (
        <Show when={whatsNewOpen()}>
            <div class="whatsnew-overlay" onClick={(e) => { if (e.target === e.currentTarget) closeWhatsNew(); }}>
                <div class="whatsnew-modal" role="dialog" aria-modal="true" aria-label="What's new">
                    <div class="whatsnew-head">
                        <div class="whatsnew-title">
                            <Sparkles size={18} />
                            <span>What's new</span>
                            <span class="whatsnew-ver">v{version}</span>
                        </div>
                        <button class="whatsnew-close" onClick={closeWhatsNew} aria-label="Close">
                            <X size={18} />
                        </button>
                    </div>

                    <div class="whatsnew-body">
                        <For each={WHATS_NEW}>
                            {(entry) => (
                                <div class="whatsnew-entry">
                                    <div class="whatsnew-entry-head">
                                        <span class="whatsnew-badge" classList={{ current: entry.version === version }}>
                                            v{entry.version}
                                        </span>
                                        <span class="whatsnew-date">{entry.date}</span>
                                    </div>
                                    <ul class="whatsnew-list">
                                        <For each={entry.items}>{(it) => <li>{it}</li>}</For>
                                    </ul>
                                </div>
                            )}
                        </For>
                    </div>

                    <div class="whatsnew-foot">
                        <span class="whatsnew-foot-note">On the latest build? Reload to be sure.</span>
                        <button
                            class="whatsnew-refresh"
                            title="Clear cache and reload the latest version"
                            onClick={async () => { showToast('Refreshing to latest version…', 'info', 1500); await hardRefresh(); }}
                        >
                            <RotateCw size={14} /> Reload latest
                        </button>
                    </div>
                </div>
            </div>
        </Show>
    );
};

export default WhatsNewDialog;
