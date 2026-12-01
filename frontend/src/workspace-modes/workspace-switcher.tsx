import { For, Show, createSignal, onCleanup, onMount, type Component } from "solid-js";
import { LayoutDashboard, Check, RotateCcw } from "lucide-solid";
import { isDevMode } from "../store/app-store";
import { t } from "../i18n";
import { listWorkspaceModes, DEFAULT_WORKSPACE_MODE } from "./registry";
import { activeWorkspaceMode, activeWorkspaceModeDef, resetWorkspaceLayout, setWorkspaceMode, workspaceFitsScreen, workspaceHintSeen, dismissWorkspaceHint } from "./session";
import { modeDescription, modeLabel } from "./workspace-labels";
import "./workspace-switcher.css";

/**
 * Status-bar control for the workspace mode: shows the active mode, opens a list of every
 * registered mode. Behind Dev Mode while workspaces are new — but always shown once you are
 * in a non-default mode, so the way back can never be hidden from you.
 */
const tourSeen = () => { try { return localStorage.getItem('yappy:tour:seen') === '1'; } catch { return true; } };
/** Below this the status bar is a phone's: no room for a switcher with nothing to switch to. */
const PHONE_MAX = 700;

export const WorkspaceSwitcher: Component = () => {
    const [open, setOpen] = createSignal(false);
    // Window width, so modes that need a wider window grey out live as it resizes.
    const [width, setWidth] = createSignal(typeof window !== 'undefined' ? window.innerWidth : Infinity);
    let root: HTMLDivElement | undefined;

    const otherModeFits = () => listWorkspaceModes().some(m => m.id !== activeWorkspaceMode() && workspaceFitsScreen(m, width()));
    // Always shown outside the default mode (the way back is never hidden). In the default mode,
    // only in Dev Mode — and not on a phone, where no other workspace fits.
    const visible = () => activeWorkspaceMode() !== DEFAULT_WORKSPACE_MODE
        || (isDevMode() && (width() >= PHONE_MAX || otherModeFits()));
    const dismissHint = dismissWorkspaceHint;
    // One-time pointer to the switcher. Not during the first-run tour (it has its own steps), and
    // not where no other workspace fits the window — the hint would point at greyed-out items.
    const showHint = () => visible() && !workspaceHintSeen() && !open() && tourSeen() && otherModeFits();
    const onResize = () => setWidth(window.innerWidth);

    const onDocDown = (e: PointerEvent) => {
        if (open() && root && !root.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
        if (open() && e.key === 'Escape') { e.stopPropagation(); setOpen(false); }
    };
    onMount(() => {
        document.addEventListener('pointerdown', onDocDown, true);
        document.addEventListener('keydown', onKey, true);
        window.addEventListener('resize', onResize);
    });
    onCleanup(() => {
        document.removeEventListener('pointerdown', onDocDown, true);
        document.removeEventListener('keydown', onKey, true);
        window.removeEventListener('resize', onResize);
    });

    const pick = (id: string) => {
        setWorkspaceMode(id);
        setOpen(false);
    };

    return (
        <Show when={visible()}>
            <div class="status-section ws-switcher" ref={root}>
                <button
                    class="ws-switcher-btn"
                    data-testid="workspace-switcher"
                    aria-haspopup="menu"
                    aria-expanded={open()}
                    title={t('workspace.switch')}
                    onClick={() => { dismissHint(); setOpen(!open()); }}
                >
                    <LayoutDashboard size={13} />
                    <span>{modeLabel(activeWorkspaceModeDef())}</span>
                </button>
                <Show when={open()}>
                    <div class="ws-menu" role="menu" aria-label={t('workspace.switch')}>
                        <For each={listWorkspaceModes()}>{(m) => {
                            const fits = () => workspaceFitsScreen(m, width());
                            return (
                                <button
                                    class="ws-item"
                                    role="menuitemradio"
                                    aria-checked={activeWorkspaceMode() === m.id}
                                    aria-disabled={!fits()}
                                    disabled={!fits()}
                                    data-workspace-id={m.id}
                                    onClick={() => pick(m.id)}
                                >
                                    <span class="ws-check">
                                        <Show when={activeWorkspaceMode() === m.id}><Check size={13} /></Show>
                                    </span>
                                    <span class="ws-text">
                                        <span class="ws-label">{modeLabel(m)}</span>
                                        <span class="ws-desc">{fits() ? modeDescription(m) : t('workspace.needsWidth', { width: m.minWidth ?? 0 })}</span>
                                    </span>
                                </button>
                            );
                        }}</For>
                        <div class="ws-sep" />
                        <button
                            class="ws-item ws-reset"
                            role="menuitem"
                            title={t('workspace.resetHint')}
                            onClick={() => { resetWorkspaceLayout(); setOpen(false); }}
                        >
                            <span class="ws-check"><RotateCcw size={12} /></span>
                            <span class="ws-text"><span class="ws-label">{t('workspace.reset')}</span></span>
                        </button>
                    </div>
                </Show>
                <Show when={showHint()}>
                    <div class="ws-hint" role="note" data-testid="workspace-hint">
                        <strong class="ws-hint-title">{t('workspace.hint.title')}</strong>
                        <span class="ws-hint-body">{t('workspace.hint.body')}</span>
                        <button class="ws-hint-ok" onClick={dismissHint}>{t('workspace.hint.ok')}</button>
                    </div>
                </Show>
            </div>
        </Show>
    );
};

export default WorkspaceSwitcher;
