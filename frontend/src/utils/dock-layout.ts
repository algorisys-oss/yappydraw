/**
 * dock-layout — where the canvas actually lives.
 *
 * Historically the canvas was sized to the whole window and every panel floated on top
 * of it, so the real drawing area was "whatever the chrome happens not to be covering".
 * A docked toolbar instead *reserves* its edge, and the canvas occupies what is left.
 *
 * This is the single source of truth for that rectangle. It composes the dockable-panel
 * widths from `store/dock-layout.ts` (which owns per-panel placement) with the fixed
 * chrome — toolbar edge, top bar, status bar, property panel. Note the two files share a
 * name: `store/dock-layout` is WHERE EACH PANEL LIVES, this one is HOW MUCH SPACE THE
 * CHROME TAKES. Anything that used to reach for
 * `window.innerWidth/innerHeight` to mean "the drawing area" — canvas sizing, zoom-to-fit,
 * zoom-about-centre, "drop the guide where the user is looking" — should read it here, so
 * those all stay honest as more panels become dockable.
 *
 * Pointer→world conversion needs no changes: `getWorldCoordinates` already subtracts the
 * canvas's own bounding rect, and the view transforms are defined in canvas-local pixels.
 */

import { createSignal } from 'solid-js';
import { store } from '../store/app-store';
import { isMultiPageDocType } from '../types/slide-types';
import { layoutInsets } from '../store/dock-layout';
import { workspaceInsets } from '../workspace-modes/session';

/** Thickness of the docked main toolbar, in CSS px. Matches --dock-size in the CSS. */
export const TOOLBAR_DOCK_SIZE = 46;
/** Status bar height — permanent bottom chrome. Matches .status-bar in status-bar.css. */
export const STATUS_BAR_H = 28;
/** …and its taller mobile form, where the sections stack rather than sit in one row.
 *  Must match the `height` in status-bar.css's `@media (max-width: 768px)` block. */
export const STATUS_BAR_MOBILE_H = 36;
/** Breakpoint at which status-bar.css switches to the taller bar. */
const STATUS_BAR_MOBILE_MAX_W = 768;
/** Shell top bar height — holds the logo/menu and (next) the contextual tool options. */
export const TOP_BAR_H = 52; // sized to the header pill (~42px) plus breathing room

/**
 * Phones. At or below this width the toolbar stops docking to an edge and becomes the
 * full-bleed bottom strip instead — there isn't room to give a whole edge away.
 *
 * ONE constant, because this line is drawn in three places that must agree: here,
 * `PHONE_MAX_WIDTH` in components/toolbar.tsx, and the `@media (max-width: 600px)` block
 * in components/toolbar.css. This file used to draw it at `< 700` on its own, so between
 * 601 and 699 the toolbar docked to the left edge while the insets still said "narrow,
 * reserve nothing" — a 46px tool column sitting on top of the drawing surface.
 */
export const PHONE_MAX_WIDTH = 600;

/** Height of the phone toolbar strip: 8px padding + a 40px touch target + 8px + 1px border.
 *  Matches the `@media (max-width: 600px)` block in components/toolbar.css. */
export const PHONE_TOOLBAR_H = 57;

/** Space the docked main toolbar takes on one edge of the window (0 when floating, on a phone,
 *  hidden, or presenting — the toolbar isn't mounted then). */
export function toolbarInset(edge: 'left' | 'right' | 'top' | 'bottom'): number {
    const dock = store.globalSettings.toolbarDock ?? 'left';
    if (dock !== edge || isPhoneWidth() || store.appMode === 'presentation' || !store.showMainToolbar) return 0;
    return TOOLBAR_DOCK_SIZE;
}

/** Width of the slide navigator column (components/slide-navigator.css). It overlays the canvas
 *  rather than reserving an inset, so the slide fit and the notes pane clear it themselves. It
 *  starts beside a left-docked toolbar (`--toolbar-left`), not under it. */
export const SLIDE_NAVIGATOR_W = 240;

/** Right edge of the slide navigator, in window px. */
const slideNavigatorRight = (): number => toolbarInset('left') + SLIDE_NAVIGATOR_W;

/** How much of the canvas's left the slide navigator lies over: 0 while it is hidden (app.tsx
 *  mounts it under these guards). `canvasX` is the canvas's left edge in window px. */
export const slideNavigatorCover = (canvasX: number): number =>
    isMultiPageDocType(store.docType) && store.showSlideNavigator && store.appMode !== 'presentation' && !store.zenMode
        ? Math.max(0, slideNavigatorRight() - canvasX) : 0;

/** Height of the speaker-notes pane docked above the status bar (slides documents). */
export const SPEAKER_NOTES_H = 150;

/** Is the speaker-notes pane on screen? The guards mirror where app.tsx mounts it. */
export const speakerNotesDocked = (): boolean =>
    store.docType === 'slides' && store.showSpeakerNotes && store.appMode !== 'presentation' && !store.zenMode;

/** The main pointer is a finger, so rows and tabs are made taller. Read once: it is the device. */
export const COARSE_POINTER = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;

/** Height of the page tab strip above the status bar (design documents). */
export const PAGE_TABS_H = COARSE_POINTER ? 41 : 30;

/** Is the page tab strip on screen? A phone has no room for it; the Pages panel does the job there. */
export const pageTabsShown = (): boolean =>
    store.docType === 'design' && store.showPageTabs && store.appMode !== 'presentation' && !store.zenMode && !isPhoneWidth();

/** The window's width, tracked: turning a tablet or opening a split view re-runs what reads it. */
const [windowWidth, setWindowWidth] = createSignal(typeof window !== 'undefined' ? window.innerWidth : Infinity);
if (typeof window !== 'undefined') window.addEventListener?.('resize', () => setWindowWidth(window.innerWidth));

/** Less canvas than this beside the page list, and the list steps aside (utils/page-list-room.ts). */
const MIN_CANVAS_BESIDE_LIST = 360;
export const isPagedDocNarrow = (i: Insets): boolean =>
    windowWidth() - i.left - i.right - SLIDE_NAVIGATOR_W < MIN_CANVAS_BESIDE_LIST;

/** True on phone-width viewports (see PHONE_MAX_WIDTH). */
export function isPhoneWidth(): boolean {
    windowWidth(); // tracked; the live value is read below
    return typeof window !== 'undefined' && window.innerWidth <= PHONE_MAX_WIDTH;
}

/** Status bar height at the current viewport width — it grows on mobile. */
export function statusBarHeight(): number {
    const w = typeof window !== 'undefined' ? window.innerWidth : Infinity;
    return w <= STATUS_BAR_MOBILE_MAX_W ? STATUS_BAR_MOBILE_H : STATUS_BAR_H;
}

export interface Insets { left: number; right: number; top: number; bottom: number }
export interface Rect { x: number; y: number; width: number; height: number }

/** Space reserved by docked chrome on each edge. */
export function dockInsets(): Insets {
    const out: Insets = { left: 0, right: 0, top: 0, bottom: 0 };
    // Mobile keeps the old full-bleed overlay: there isn't room to give an edge away.
    const narrow = isPhoneWidth();

    // Top: the shell header bar. Hidden in Zen and Presentation, which are deliberately
    // chrome-free, so it reserves nothing there.
    //
    // `narrow` is deliberately NOT a condition here. The header renders whenever it isn't
    // chromeless (app.tsx mounts <Menu> under exactly these two guards) and it is an
    // opaque, full-width, z-10050 bar — so on a phone, where this used to reserve nothing,
    // the top 52px of the "drawing area" was permanently painted over by the header and
    // every tap in that band hit the header instead of the canvas.
    const chromeless = store.zenMode || store.appMode === 'presentation';
    if (!chromeless) out.top += TOP_BAR_H;

    // Bottom: the status bar is permanent chrome. The canvas used to be sized to the
    // whole window and simply drew underneath it — 28px of the drawing surface was
    // always occluded. It is taller on mobile, hence the width-dependent height.
    //
    // Only while it is mounted: app.tsx drops it in Zen and Presentation. Reserving it there
    // left a 28px dead strip under every presented slide (bug #462).
    if (!chromeless) out.bottom += statusBarHeight();

    // The main toolbar's edge, when docked — and only when it is on screen (app.tsx mounts it
    // outside Presentation, when showMainToolbar is on). Reserving a hidden toolbar pushed the
    // presented slide 46px right and cut its right edge off (bug #462).
    for (const edge of ['left', 'right', 'top', 'bottom'] as const) out[edge] += toolbarInset(edge);

    // On a phone the toolbar can't take an edge, but it isn't really floating either: it is
    // an opaque full-width strip pinned above the status bar. Reserve it for the same reason
    // as the header — otherwise the bottom ~56px of the drawing surface is permanently
    // covered and untappable. Guards mirror where app.tsx actually mounts <Toolbar>.
    if (narrow && store.showMainToolbar && store.appMode !== 'presentation') {
        out.bottom += PHONE_TOOLBAR_H;
    }

    // The speaker-notes pane takes the bottom edge, as PowerPoint's does: the slide re-fits
    // above it instead of its lower part sitting under the notes.
    if (speakerNotesDocked()) out.bottom += SPEAKER_NOTES_H;

    if (pageTabsShown()) out.bottom += PAGE_TABS_H;

    // Dockable panels (store/dock-layout.ts) already computed their own reserved widths
    // in layoutInsets(), but nothing consumed them — Phase A groundwork that was never
    // wired to the canvas. Fold them in here so there is ONE inset model rather than two.
    if (!narrow) {
        const panels = layoutInsets();
        out.left += panels.left;
        out.right += panels.right;
    }

    // The active workspace mode's own chrome (Pro Vector's palette strip under the canvas).
    // Mounted only where the rest of the chrome is (app.tsx: not Zen, not Presenting), so it
    // reserves only there. Read through a signal, so the canvas effect that calls dockInsets()
    // re-lays-out on a mode switch with no extra wiring.
    if (!chromeless) {
        const ws = workspaceInsets();
        out.top += ws.top; out.right += ws.right; out.bottom += ws.bottom; out.left += ws.left;
    }

    // The property panel used to be special-cased here with its own fixed 280px right inset.
    // It is now a registered dock panel like any other, so its width is already in
    // layoutInsets() above — and, unlike the old hard-coded number, that follows the user
    // when they resize the zone, dock it left, or float it.

    return out;
}

/** The canvas rectangle: the window minus everything docked. */
export function canvasViewport(): Rect {
    const i = dockInsets();
    const w = typeof window !== 'undefined' ? window.innerWidth : 0;
    const h = typeof window !== 'undefined' ? window.innerHeight : 0;
    return {
        x: i.left,
        y: i.top,
        width: Math.max(1, w - i.left - i.right),
        height: Math.max(1, h - i.top - i.bottom),
    };
}

/**
 * Centre of the drawing area in *client* coordinates — what "the middle of the screen"
 * should mean for zoom-about-centre and for dropping a guide where the user is looking.
 * With a left dock this is not the window centre.
 */
export function canvasCenterClient(): { x: number; y: number } {
    const r = canvasViewport();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
}

/**
 * World coordinates of the drawing area's centre — "where the user is looking".
 * The drop point for anything inserted from a panel rather than by pointing at the
 * canvas (a stick figure, an imported SVG).
 *
 * Note the units: the view transform is defined in CANVAS-LOCAL pixels (the canvas
 * element is positioned by the dock insets, and `getWorldCoordinates` subtracts its
 * bounding rect), so the centre to un-project is `width/2`, NOT the client centre
 * from {@link canvasCenterClient}. Un-projecting the client centre double-counts the
 * left/top insets.
 *
 * Returns null when there is no window (SSR / unit tests) so callers can keep their
 * own fallback rather than dropping everything at a bogus (−panX/scale) origin.
 */
export function canvasCenterWorld(): { x: number; y: number } | null {
    if (typeof window === 'undefined') return null;
    const r = canvasViewport();
    const { scale, panX, panY } = store.viewState;
    const s = scale || 1;
    return { x: (r.width / 2 - (panX || 0)) / s, y: (r.height / 2 - (panY || 0)) / s };
}

/**
 * Mirror the insets onto :root as `--dock-left/right/top/bottom`.
 *
 * Chrome that is `position: fixed` to the window (the menu, the status bar, the corner
 * action buttons) can then stay declarative — it offsets itself in CSS instead of every
 * component growing its own dependency on the dock state. Called whenever the layout
 * changes; harmless to call repeatedly.
 */
export function publishDockVars(): void {
    if (typeof document === 'undefined') return;
    const i = dockInsets();
    const r = document.documentElement.style;
    r.setProperty('--dock-left', `${i.left}px`);
    r.setProperty('--dock-right', `${i.right}px`);
    r.setProperty('--dock-top', `${i.top}px`);
    r.setProperty('--dock-bottom', `${i.bottom}px`);
    // The visible canvas between the side docks: its centre and width. Tool hint banners
    // centre on this, not on the window, or a docked panel cuts their right end off.
    r.setProperty('--canvas-cx', `calc(${i.left}px + (100vw - ${i.left + i.right}px) / 2)`);
    r.setProperty('--canvas-w', `calc(100vw - ${i.left + i.right}px)`);
    // Published separately: side docks stop above the status bar, and need its height
    // rather than the whole bottom inset (which may include more chrome later).
    r.setProperty('--statusbar-h', `${statusBarHeight()}px`);
    r.setProperty('--speaker-notes-h', `${SPEAKER_NOTES_H}px`);
    r.setProperty('--page-tabs-h', `${PAGE_TABS_H}px`);
    // Under a workspace mode's own strip, which sits at the top of the bottom chrome.
    r.setProperty('--page-tabs-bottom', `${statusBarHeight() + toolbarInset('bottom')}px`);
    r.setProperty('--topbar-h', `${TOP_BAR_H}px`);
    // The TOOLBAR's own edge contribution, separate from the totals above. Panel dock
    // zones need this rather than --dock-left/right: those already include the panel
    // widths, so a zone offsetting by them would push itself off by its own size. Without
    // it the zone starts at the window edge, lands under the tool column, and leaves a
    // gap the width of the panel between itself and the canvas.
    r.setProperty('--toolbar-left', `${toolbarInset('left')}px`);
    r.setProperty('--toolbar-right', `${toolbarInset('right')}px`);
    r.setProperty('--toolbar-top', `${toolbarInset('top')}px`);
    // 'bottom' is a real dock position too (the position button cycles through it), so
    // bottom-anchored chrome needs it for the same reason the other three exist.
    r.setProperty('--toolbar-bottom', `${toolbarInset('bottom')}px`);
}
