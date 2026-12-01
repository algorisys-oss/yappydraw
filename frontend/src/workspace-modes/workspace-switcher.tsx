import { For, Show, createSignal, onCleanup, onMount, type Component } from "solid-js";
import { LayoutDashboard, Check, RotateCcw } from "lucide-solid";
import { isDevMode } from "../store/app-store";
import { t } from "../i18n";
import { listWorkspaceModes, DEFAULT_WORKSPACE_MODE } from "./registry";
import { activeWorkspaceMode, activeWorkspaceModeDef, resetWorkspaceLayout, setWorkspaceMode } from "./session";
import { modeDescription, modeLabel } from "./workspace-labels";
import "./workspace-switcher.css";

/**
 * Status-bar control for the workspace mode: shows the active mode, opens a list of every
 * registered mode. Behind Dev Mode while workspaces are new — but always shown once you are
 * in a non-default mode, so the way back can never be hidden from you.
 */
export const WorkspaceSwitcher: Component = () => {
    const [open, setOpen] = createSignal(false);
    let root: HTMLDivElement | undefined;

    const visible = () => isDevMode() || activeWorkspaceMode() !== DEFAULT_WORKSPACE_MODE;

    const onDocDown = (e: PointerEvent) => {
        if (open() && root && !root.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
        if (open() && e.key === 'Escape') { e.stopPropagation(); setOpen(false); }
    };
    onMount(() => {
        document.addEventListener('pointerdown', onDocDown, true);
        document.addEventListener('keydown', onKey, true);
    });
    onCleanup(() => {
        document.removeEventListener('pointerdown', onDocDown, true);
        document.removeEventListener('keydown', onKey, true);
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
                    onClick={() => setOpen(!open())}
                >
                    <LayoutDashboard size={13} />
                    <span>{modeLabel(activeWorkspaceModeDef())}</span>
                </button>
                <Show when={open()}>
                    <div class="ws-menu" role="menu" aria-label={t('workspace.switch')}>
                        <For each={listWorkspaceModes()}>{(m) => (
                            <button
                                class="ws-item"
                                role="menuitemradio"
                                aria-checked={activeWorkspaceMode() === m.id}
                                data-workspace-id={m.id}
                                onClick={() => pick(m.id)}
                            >
                                <span class="ws-check">
                                    <Show when={activeWorkspaceMode() === m.id}><Check size={13} /></Show>
                                </span>
                                <span class="ws-text">
                                    <span class="ws-label">{modeLabel(m)}</span>
                                    <span class="ws-desc">{modeDescription(m)}</span>
                                </span>
                            </button>
                        )}</For>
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
            </div>
        </Show>
    );
};

export default WorkspaceSwitcher;
