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
import { store, toggleRulers, updateDefaultStyles, setOpenViewPolicy, setModeTextDefaults } from "../store/app-store";
import { replaceDockLayout, snapshotDockLayout, type DockLayout, type PanelDockState } from "../store/dock-layout";
import { setAlignBoxProvider } from "../utils/alignment";
import { setMindmapChromeHidden, setQuickConnectHidden } from "../utils/mindmap-chrome";
import { DEFAULT_WORKSPACE_MODE, getWorkspaceMode } from "./registry";
import type { WorkspaceHideable, WorkspaceInsets, WorkspaceKeyBinding, WorkspaceLayout, WorkspaceModeDef } from "./types";

const MODE_KEY = 'yappy.workspaceMode';
const LAYOUTS_KEY = 'yappy.workspaceLayouts';

const [active, setActiveSignal] = createSignal<string>(DEFAULT_WORKSPACE_MODE);

/**
 * The mode the window was too narrow for, while we stand in for it with the default mode.
 * Set only by `fitWorkspaceToScreen`; any deliberate switch clears it.
 */
let suspended: string | null = null;

// ── First-run hint ───────────────────────────────────────────────────────────
// Kept here, not in the switcher, because the switcher can be re-mounted by the very mode
// switch that should dismiss it.
const HINT_KEY = 'yappy:workspaceHint:seen';
function readHintSeen(): boolean {
    try { return localStorage.getItem(HINT_KEY) === '1'; } catch { return true; }
}
const [hintSeen, setHintSeenSignal] = createSignal(readHintSeen());
/** Whether the one-time "this is the workspace switcher" hint has been dismissed (reactive). */
export const workspaceHintSeen = (): boolean => hintSeen();
/** Dismiss the hint for good. */
export function dismissWorkspaceHint() {
    if (hintSeen()) return;
    setHintSeenSignal(true);
    try { localStorage.setItem(HINT_KEY, '1'); } catch { /* private mode */ }
}

/** The window's width, or Infinity where there is no window (unit tests, SSR). */
function viewportWidth(): number {
    try {
        const w = typeof window !== 'undefined' ? window.innerWidth : NaN;
        return Number.isFinite(w) && w > 0 ? w : Infinity;
    } catch { return Infinity; }
}

/** Whether `mode` is usable at this window width (default: the current window). */
export function workspaceFitsScreen(mode: WorkspaceModeDef | undefined, width = viewportWidth()): boolean {
    return !mode?.minWidth || width >= mode.minWidth;
}

// ── Text defaults per mode ──────────────────────────────────────────────────

const TEXT_DEFAULTS_KEY = 'yappy.workspace.textDefaults';
/** Yappy's own default for new text (store/app-store.ts defaultElementStyles). */
const BUILTIN_TEXT = { fontFamily: 'hand-drawn', fontSize: 28 } as const;
type TextDefaults = { fontFamily: string; fontSize: number };

function readTextDefaults(): Record<string, TextDefaults> {
    try {
        const raw = localStorage.getItem(TEXT_DEFAULTS_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
        const out: Record<string, TextDefaults> = {};
        for (const [k, v] of Object.entries(parsed as Record<string, any>)) {
            if (v && typeof v.fontFamily === 'string' && Number.isFinite(v.fontSize) && v.fontSize > 0) out[k] = { fontFamily: v.fontFamily, fontSize: v.fontSize };
        }
        return out;
    } catch { return {}; }
}
function writeTextDefaults(all: Record<string, TextDefaults>) {
    try { localStorage.setItem(TEXT_DEFAULTS_KEY, JSON.stringify(all)); } catch { /* quota / private mode */ }
}
const currentText = (): TextDefaults => ({
    fontFamily: String(store.defaultElementStyles.fontFamily ?? BUILTIN_TEXT.fontFamily),
    fontSize: Number(store.defaultElementStyles.fontSize ?? BUILTIN_TEXT.fontSize),
});
function applyText(t: TextDefaults) {
    const cur = currentText();
    if (cur.fontFamily !== t.fontFamily || cur.fontSize !== t.fontSize) updateDefaultStyles({ fontFamily: t.fontFamily as any, fontSize: t.fontSize });
}

/**
 * Leaving `from` for `to`: remember the font new text has in `from`, and give `to` its own —
 * what it had last time, else its definition's `textDefaults`, else Yappy's built-in one.
 * The defaults in the store always belong to the ACTIVE mode, which is why changing the font
 * inside a mode needs no bookkeeping here: it is captured on the way out.
 */
function switchTextDefaults(from: string, to: WorkspaceModeDef) {
    const all = readTextDefaults();
    all[from] = currentText();
    const next = all[to.id] ?? to.textDefaults ?? BUILTIN_TEXT;
    all[to.id] = { fontFamily: next.fontFamily, fontSize: next.fontSize };
    writeTextDefaults(all);
    applyText(next);
}

/**
 * At startup the stored defaults are the active mode's latest. The first time a mode with its
 * own `textDefaults` is seen, it gets them, and the defaults it replaces are kept for the
 * default mode (they were made there), so nothing the user had chosen is lost.
 */
function initTextDefaults(id: string) {
    const all = readTextDefaults();
    if (!all[id]) {
        const def = getWorkspaceMode(id)?.textDefaults;
        if (def) {
            if (id !== DEFAULT_WORKSPACE_MODE && !all[DEFAULT_WORKSPACE_MODE]) all[DEFAULT_WORKSPACE_MODE] = currentText();
            applyText(def);
        }
        all[id] = currentText();
        writeTextDefaults(all);
    }
}

/** Make `id` the active mode and install its behaviour hooks (align measure). */
function setActive(id: string) {
    setActiveSignal(id);
    setOpenViewPolicy(() => getWorkspaceMode(active())?.openView === 'fit' ? 'fit' : 'saved');
    setModeTextDefaults(() => getWorkspaceMode(active())?.textDefaults);
    setAlignBoxProvider(getWorkspaceMode(id)?.alignBox ?? null);
    setMindmapChromeHidden(!!getWorkspaceMode(id)?.hides?.includes('mindmapEditing'));
    setQuickConnectHidden(!!getWorkspaceMode(id)?.hides?.includes('quickConnect'));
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
    if (!workspaceFitsScreen(next)) {
        return `${next.label} needs a window at least ${next.minWidth}px wide`;
    }
    suspended = null;
    // Choosing a workspace (menu, key or API) means they have found the switcher.
    if (next.id !== active()) dismissWorkspaceHint();
    switchTo(next);
    return true;
}

/** Capture the current mode's layout, apply `next`'s, and make it active. */
function switchTo(next: WorkspaceModeDef) {
    const from = active();
    if (next.id === from) return;

    const layouts = readLayouts();
    const current = captureLayout();
    layouts[from] = current;
    const saved = layouts[next.id];
    applyLayout(isLayout(saved) ? saved : defaultLayoutFor(next, current));
    writeLayouts(layouts);
    switchTextDefaults(from, next);

    setActive(next.id);
    persistMode(next.id);
    markRoot(next.id);
}

/**
 * Keep the active mode usable at this width. Too narrow for it: stand in with the default mode
 * and remember which one it was. Wide enough again (and nobody switched by hand in between):
 * bring it back. Returns what happened, so the caller can tell the user.
 */
export function fitWorkspaceToScreen(width = viewportWidth()): 'fell-back' | 'restored' | null {
    const cur = activeWorkspaceModeDef();
    if (!workspaceFitsScreen(cur, width)) {
        const fallback = getWorkspaceMode(DEFAULT_WORKSPACE_MODE);
        if (!fallback || fallback.id === cur.id) return null;
        suspended = cur.id;
        switchTo(fallback);
        return 'fell-back';
    }
    if (suspended && active() === DEFAULT_WORKSPACE_MODE) {
        const back = getWorkspaceMode(suspended);
        if (back && workspaceFitsScreen(back, width)) {
            suspended = null;
            switchTo(back);
            return 'restored';
        }
    }
    return null;
}

/** The mode standing by for a wider window, if any. */
export const suspendedWorkspaceMode = (): string | null => suspended;

let resizeHooked = false;
/** Re-fit on resize (once per frame), and tell the user when the mode changes under them. */
function watchScreenWidth() {
    if (resizeHooked || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    resizeHooked = true;
    let queued = false;
    window.addEventListener('resize', () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => { queued = false; announceFit(fitWorkspaceToScreen()); });
    });
}

function announceFit(what: 'fell-back' | 'restored' | null, modeId = suspended) {
    if (what !== 'fell-back') return;
    const label = getWorkspaceMode(modeId ?? '')?.label;
    if (!label) return;
    void Promise.all([import('../components/toast'), import('../i18n')]).then(([toast, i18n]) => {
        toast.showToast(i18n.t('workspace.fellBack', { mode: label }), 'info', 6000);
    }).catch(() => { /* no toast is fine */ });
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
    initTextDefaults(id);
    // Opened on a screen too narrow for the saved mode (a desktop window left narrow): start in
    // the default one. The saved mode's layout is kept, and it comes back if the window widens.
    announceFit(fitWorkspaceToScreen());
    watchScreenWidth();
}

/** Test seam: back to a fresh session. */
export function __resetWorkspaceSessionForTests(opts: { keepStorage?: boolean } = {}) {
    setActive(DEFAULT_WORKSPACE_MODE);
    suspended = null;
    setHintSeenSignal(readHintSeen());
    if (!opts.keepStorage) {
        try {
            localStorage.removeItem(MODE_KEY);
            localStorage.removeItem(LAYOUTS_KEY);
            localStorage.removeItem(TEXT_DEFAULTS_KEY);
        } catch { /* ignore */ }
    }
}
