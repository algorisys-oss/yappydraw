/**
 * The active workspace mode, and switching between modes.
 *
 * Each mode REMEMBERS ITS OWN LAYOUT. Leaving a mode captures the dock layout and rulers into
 * `localStorage['yappy.workspaceLayouts'][mode]`; entering one restores what it had last time,
 * or builds its default layout on the first visit. So Freeform comes back exactly as you left
 * it, and what you rearrange inside Pro Vector is still there next time.
 *
 * Nothing here touches `store.globalSettings` — that object is saved into every document, and a
 * workspace is never part of the drawing (session.test.ts pins it).
 */
import { createSignal } from "solid-js";
import { store, toggleRulers } from "../store/app-store";
import { replaceDockLayout, snapshotDockLayout, type DockLayout, type PanelDockState } from "../store/dock-layout";
import { setAlignBoxProvider } from "../utils/alignment";
import { DEFAULT_WORKSPACE_MODE, getWorkspaceMode } from "./registry";
import type { WorkspaceHideable, WorkspaceInsets, WorkspaceKeyBinding, WorkspaceLayout, WorkspaceModeDef } from "./types";

const MODE_KEY = 'yappy.workspaceMode';
const LAYOUTS_KEY = 'yappy.workspaceLayouts';

const [active, setActiveSignal] = createSignal<string>(DEFAULT_WORKSPACE_MODE);

/** Make `id` the active mode and install its behaviour hooks (align measure). */
function setActive(id: string) {
    setActiveSignal(id);
    setAlignBoxProvider(getWorkspaceMode(id)?.alignBox ?? null);
}

/** Id of the active mode (reactive). */
export const activeWorkspaceMode = (): string => active();

/** Definition of the active mode (reactive). Falls back to Freeform if it was unregistered. */
export const activeWorkspaceModeDef = (): WorkspaceModeDef =>
    getWorkspaceMode(active()) ?? getWorkspaceMode(DEFAULT_WORKSPACE_MODE)!;

export const workspaceHides = (feature: WorkspaceHideable): boolean =>
    !!activeWorkspaceModeDef().hides?.includes(feature);

/** Space the active mode's own chrome reserves from the canvas. */
export function workspaceInsets(): WorkspaceInsets {
    const i = activeWorkspaceModeDef().insets ?? {};
    return { top: i.top ?? 0, right: i.right ?? 0, bottom: i.bottom ?? 0, left: i.left ?? 0 };
}

/** The fields of a KeyboardEvent the keymap reads (so tests can pass a plain object). */
export interface KeyLike { code: string; shiftKey: boolean; altKey: boolean; ctrlKey: boolean; metaKey: boolean }

/** The active mode's binding for this key press, if it has one. Modifiers must match exactly. */
export function workspaceKeyBinding(e: KeyLike): WorkspaceKeyBinding | undefined {
    const mod = !!(e.ctrlKey || e.metaKey);
    return activeWorkspaceModeDef().keymap?.find(b =>
        b.code === e.code && !!b.shift === !!e.shiftKey && !!b.alt === !!e.altKey && !!b.mod === mod);
}

/**
 * Run the active mode's binding for this key. True = handled (the caller stops there and
 * prevents the default); false = not a mode key, or it declined, so the shell's key runs.
 */
export function handleWorkspaceKey(e: KeyLike): boolean {
    const b = workspaceKeyBinding(e);
    if (!b) return false;
    return b.run() !== false;
}

// ── Storage ──────────────────────────────────────────────────────────────────

function readLayouts(): Record<string, WorkspaceLayout> {
    try {
        const raw = localStorage.getItem(LAYOUTS_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
        return {};
    }
}

function writeLayouts(all: Record<string, WorkspaceLayout>) {
    try { localStorage.setItem(LAYOUTS_KEY, JSON.stringify(all)); } catch { /* quota / private mode */ }
}

function persistMode(id: string) {
    try { localStorage.setItem(MODE_KEY, id); } catch { /* ignore */ }
}

function markRoot(id: string) {
    if (typeof document === 'undefined' || !document.documentElement) return;
    const ds = (document.documentElement as any).dataset;
    if (ds) ds.workspace = id;
}

// ── Layouts ──────────────────────────────────────────────────────────────────

function captureLayout(): WorkspaceLayout {
    return { dock: snapshotDockLayout(), showRulers: !!store.showRulers };
}

function isLayout(l: any): l is WorkspaceLayout {
    return !!l && typeof l === 'object' && !!l.dock && typeof l.dock === 'object'
        && !!l.dock.panels && typeof l.dock.panels === 'object';
}

/** A mode's first-visit layout. A mode without a layout spec keeps whatever is on screen. */
function defaultLayoutFor(mode: WorkspaceModeDef, current: WorkspaceLayout): WorkspaceLayout {
    const spec = mode.layout;
    if (!spec) return current;
    const dock: DockLayout = {
        leftWidth: current.dock.leftWidth,
        rightWidth: current.dock.rightWidth,
        panels: current.dock.panels,
    };
    if (spec.panels) {
        const panels: Record<string, PanelDockState> = {};
        spec.panels.forEach((p, i) => {
            panels[p.id] = { mode: 'docked', zone: p.zone, order: p.order ?? i, collapsed: !!p.collapsed };
        });
        dock.panels = panels;
    }
    const w = (n: unknown) => typeof n === 'number' && Number.isFinite(n) ? Math.max(200, Math.min(560, Math.round(n))) : undefined;
    dock.leftWidth = w(spec.zoneWidths?.left) ?? dock.leftWidth;
    dock.rightWidth = w(spec.zoneWidths?.right) ?? dock.rightWidth;
    if (spec.tabbedZones?.length) {
        dock.tabbed = Object.fromEntries(spec.tabbedZones.map(z => [z, true]));
    }
    return { dock, showRulers: spec.showRulers ?? current.showRulers };
}

function applyLayout(l: WorkspaceLayout) {
    replaceDockLayout(l.dock);
    if (!!store.showRulers !== !!l.showRulers) toggleRulers(!!l.showRulers);
}

// ── Public ───────────────────────────────────────────────────────────────────

/**
 * Switch to a registered mode. Returns `true`, or a user-facing reason it couldn't.
 * Switching to the mode you are already in is a no-op (it does NOT reset the layout —
 * that is `resetWorkspaceLayout`).
 */
export function setWorkspaceMode(id: string): true | string {
    const next = typeof id === 'string' ? getWorkspaceMode(id) : undefined;
    if (!next) return `Unknown workspace mode: ${String(id)}`;
    const from = active();
    if (next.id === from) return true;

    const layouts = readLayouts();
    const current = captureLayout();
    layouts[from] = current;
    const saved = layouts[next.id];
    applyLayout(isLayout(saved) ? saved : defaultLayoutFor(next, current));
    writeLayouts(layouts);

    setActive(next.id);
    persistMode(next.id);
    markRoot(next.id);
    return true;
}

/** Put the active mode back to its default layout and forget what it remembered. */
export function resetWorkspaceLayout() {
    const mode = activeWorkspaceModeDef();
    const layouts = readLayouts();
    delete layouts[mode.id];
    writeLayouts(layouts);
    if (mode.layout) applyLayout(defaultLayoutFor(mode, captureLayout()));
}

/**
 * Restore the mode saved by the last session. Called once at startup, after the built-in modes
 * are registered. The dock layout and rulers persist on their own, so the screen already shows
 * that mode's layout; this only restores the mode id. It never resets the layout you had.
 */
export function initWorkspaceMode() {
    let id = DEFAULT_WORKSPACE_MODE;
    try { id = localStorage.getItem(MODE_KEY) || DEFAULT_WORKSPACE_MODE; } catch { /* ignore */ }
    if (!getWorkspaceMode(id)) id = DEFAULT_WORKSPACE_MODE;
    setActive(id);
    markRoot(id);
}

/** Test seam: back to a fresh session. */
export function __resetWorkspaceSessionForTests(opts: { keepStorage?: boolean } = {}) {
    setActive(DEFAULT_WORKSPACE_MODE);
    if (!opts.keepStorage) {
        try {
            localStorage.removeItem(MODE_KEY);
            localStorage.removeItem(LAYOUTS_KEY);
        } catch { /* ignore */ }
    }
}
