/**
 * Workspace modes — a whole-app layout you switch into (Freeform, Pro Vector, …).
 *
 * A mode is ONE definition object. Adding a mode is a new folder that builds one of these and
 * calls `registerWorkspaceMode()`; the shell never names a mode, it only renders
 * `<WorkspaceSlot name="…"/>` placeholders and asks `workspaceHides()` / `workspaceInsets()`.
 *
 * A mode is how YOU see the app, never a property of the drawing: nothing here may be written
 * into `store.globalSettings` (which is saved into every document). See
 * docs/workspace-modes-plan.md.
 */
import type { Component } from "solid-js";
import type { WelcomeFeatureKey } from "../i18n";
import type { DockLayout, DockZone } from "../store/dock-layout";
import type { DrawingElement, FontFamily } from "../types";

/**
 * Places in the shell where a mode can mount its own chrome.
 * - `toolOptions`  — the top bar's contextual middle, beside the tool-options bar
 * - `canvasBottom` — a strip along the bottom of the canvas, above the status bar
 *                    (reserve its height with `insets.bottom`)
 * - `statusBar`    — inside the status bar, after the tool name
 * - `toolbox`      — the left toolbar's short tool list, in place of Brainstorm's set (the
 *                    toolbar's own toggle still opens every tool; Teaching mode still wins)
 * - `alignPanel`   — extra rows at the foot of the Align panel, shown while 2+ objects are selected
 * - `pathfinderPanel` — an extra section at the foot of the docked Pathfinder panel
 */
export type WorkspaceSlotName = 'toolOptions' | 'canvasBottom' | 'statusBar' | 'toolbox' | 'alignPanel' | 'pathfinderPanel';

/**
 * Shell features a mode can switch off while it is active. `mindmapEditing`: the mind-map decorations on linked
 * shapes (＋ add child, collapse) and the keys that grow a map (Tab, and Enter on a linked shape);
 * see utils/mindmap-chrome.ts. `quickConnect`: the green arrows around a selected shape that drag out a
 * connected copy.
 */
export type WorkspaceHideable = 'quickToolbar' | 'mindmapEditing' | 'quickConnect';

/** A panel a mode docks when you enter it for the first time (or reset it). */
export interface WorkspacePanelSpec {
    id: string;
    zone: DockZone;
    order?: number;
    collapsed?: boolean;
}

/** The starting layout of a mode. Omitted entirely = "leave the layout as it is". */
export interface WorkspaceLayoutSpec {
    /** Panels to dock. Every registered panel not listed starts hidden. */
    panels?: WorkspacePanelSpec[];
    showRulers?: boolean;
    /** Dock zones that show their panels as tabs. You can switch a zone back to a stack. */
    tabbedZones?: DockZone[];
    /** Starting width (px) of a dock zone; the user can still drag it (200–560). */
    zoneWidths?: Partial<Record<DockZone, number>>;
}

/** What a mode remembers about itself between visits. */
export interface WorkspaceLayout {
    dock: DockLayout;
    showRulers: boolean;
}

/**
 * A key a mode adds while it is active. Matched on `KeyboardEvent.code` (layout-independent)
 * with EXACT modifiers, so `[` never also fires for Alt+[ or Ctrl+[ — those keep the shell's
 * meaning. Mode keys are checked after the "typing in a field" guard and before the shell's
 * own keys, so a mode can give a free key a meaning in its own workspace only.
 */
export interface WorkspaceKeyBinding {
    /** `KeyboardEvent.code`, e.g. `'BracketLeft'`, `'Home'`. */
    code: string;
    shift?: boolean;
    alt?: boolean;
    /** Ctrl on Windows/Linux, Cmd on macOS. */
    mod?: boolean;
    /** How the key is written in Help, e.g. `'['`. */
    keys: string;
    /** i18n key of what it does (shown in Help and the switcher). */
    labelKey: string;
    /**
     * Do it. Return `false` when it does not apply right now (nothing selected, an animation
     * timeline owns the key) and the shell's own meaning of the key runs instead.
     */
    run: () => boolean | void;
}

export interface WorkspaceInsets { top: number; right: number; bottom: number; left: number }

export interface WorkspaceModeDef {
    /** Stable, kebab-case: persisted in localStorage and accepted by the API. */
    id: string;
    label: string;
    /** One line, shown under the label in the switcher. */
    description: string;
    layout?: WorkspaceLayoutSpec;
    chrome?: Partial<Record<WorkspaceSlotName, Component>>;
    /** Space the mode's chrome takes from the canvas (px). */
    insets?: Partial<WorkspaceInsets>;
    hides?: WorkspaceHideable[];
    /** Keys that mean something only in this mode. */
    keymap?: WorkspaceKeyBinding[];
    /**
     * How Align and Distribute measure an object while this mode is active. Omitted = the
     * stored frame (Freeform). Must be pure: it runs for every selected object on each click.
     */
    alignBox?: (el: DrawingElement) => { x: number; y: number; width: number; height: number };
    /**
     * Narrowest window (CSS px) the mode is usable in. Below it the switcher greys the mode
     * out, and a window that narrows while the mode is on falls back to the default mode —
     * and comes back to this one when it widens again. Omit for "any width".
     */
    minWidth?: number;
    /**
     * Font and size new text starts with the first time this mode is used. After that each
     * mode remembers its own (picked in Settings or the panel while in it), so a font chosen
     * in one mode never changes another's. Omitted = Yappy's built-in default.
     */
    textDefaults?: { fontFamily: FontFamily; fontSize: number };
    /**
     * The view a document opens at. Omitted = as saved (its last view, else the whole page).
     * 'fit' = always fitted: the whole page in a paged document, else all the artwork (never
     * magnified past 100%), else 100%.
     */
    openView?: 'fit';
    /**
     * What the empty-canvas welcome lists, in order. Omitted = the full list. A mode that
     * hides diagram and mind-map tools should not advertise them.
     */
    welcomeFeatures?: WelcomeFeatureKey[];
}
