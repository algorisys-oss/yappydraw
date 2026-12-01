/**
 * Dock container + shared panel chrome. Renders the left/right dock zones (resizable stacks of
 * docked panels) and any floating panels, driven by the `dock-layout` store. The chrome (title bar)
 * offers Dock-left / Dock-right / Float / Collapse / Close.
 *
 * Phase B — drag-to-dock: grab any panel's title bar and drag it; a docked panel tears out into a
 * floating one and follows the cursor, and live drop indicators light up the left/right edges when
 * the pointer nears them. Release over a lit edge docks the panel there; release anywhere else
 * leaves it floating. The opaque dock zones sit above the canvas, so the canvas never receives
 * pointer events under a dock (drawing-under is prevented). See docs/dockable-panel-system-plan.md.
 */
import { type Component, For, Show, Suspense, createSignal, onMount, onCleanup } from "solid-js";
import { Dynamic } from "solid-js/web";
import { X, ChevronDown, ChevronUp, PanelRight, PanelLeft, PictureInPicture2, Rows3, PanelsTopLeft } from "lucide-solid";
import {
    dockLayout, panelState, dockedPanels, hidePanel, dockPanel, dockPanelAt, floatPanel, setFloatPos, toggleCollapse, setZoneWidth,
    clampFloatingPanels, isZoneTabbed, canZoneTab, setZoneTabbed, activeTabId, setActiveTab, type DockZone,
} from "../../store/dock-layout";
import { panelDef } from "./panel-registry";
import { t } from "../../i18n";
import "./dock.css";

/** How close (px) to an edge the pointer must come for that edge to become a drop target. */
const EDGE_THRESHOLD = 96;

// Shared drag state (module singletons — one drag at a time). `dragId` is the panel being dragged;
// `dropZone` is the edge currently armed as a drop target (drives the indicator + the release).
const [dragId, setDragId] = createSignal<string | null>(null);
const [dropZone, setDropZone] = createSignal<DockZone | null>(null);

// Which zone a drop at `clientX` targets. A bare edge uses EDGE_THRESHOLD (dock a new panel);
// an already-populated zone uses its full width so dragging *within* it reorders (the title bar of
// a right-docked panel sits at the zone's inner edge, nowhere near the screen edge).
function edgeAt(clientX: number): DockZone | null {
    const leftReach = dockedPanels('left').length ? Math.max(EDGE_THRESHOLD, dockLayout.leftWidth) : EDGE_THRESHOLD;
    const rightReach = dockedPanels('right').length ? Math.max(EDGE_THRESHOLD, dockLayout.rightWidth) : EDGE_THRESHOLD;
    if (clientX <= leftReach) return 'left';
    if (clientX >= window.innerWidth - rightReach) return 'right';
    return null;
}

/** Insert index within a zone's stack for a drop at `clientY` (by each docked panel's midpoint). */
function insertIndexAt(zone: DockZone, clientY: number, draggedId: string): number {
    const col = document.querySelector(`.dock-zone-${zone} .dock-zone-scroll`);
    if (!col) return dockedPanels(zone).length;
    const panels = Array.from(col.querySelectorAll('.dock-panel[data-panel-id]'))
        .filter((n) => (n as HTMLElement).dataset.panelId !== draggedId) as HTMLElement[];
    let idx = 0;
    for (const el of panels) {
        const r = el.getBoundingClientRect();
        if (clientY > r.top + r.height / 2) idx++;
        else break;
    }
    return idx;
}

/**
 * Drag a panel by its handle — its title bar, or its tab in a tabbed zone. A docked panel tears
 * out into a floating one once the pointer has moved a few px (so a plain click on a tab still
 * just selects it); release near an edge docks it there.
 */
/**
 * Insert index in a TABBED zone's strip for a pointer at `clientX` (by each tab's midpoint),
 * or null when the pointer is not over the strip's band — then the panel goes to the end.
 */
function tabIndexAt(zone: DockZone, clientX: number, clientY: number, draggedId: string): number | null {
    const strip = document.querySelector(`.dock-zone-${zone} .dock-tabs`) as HTMLElement | null;
    if (!strip) return null;
    const r = strip.getBoundingClientRect();
    if (clientY < r.top - TAB_BAND || clientY > r.bottom + TAB_BAND || clientX < r.left || clientX > r.right) return null;
    const tabs = Array.from(strip.querySelectorAll('.dock-tab[data-tab-id]'))
        .filter((n) => (n as HTMLElement).dataset.tabId !== draggedId) as HTMLElement[];
    let idx = 0;
    for (const el of tabs) {
        const b = el.getBoundingClientRect();
        if (clientX > b.left + b.width / 2) idx++;
        else break;
    }
    return idx;
}

/** How far (px) above/below a tab strip a tab drag may stray and still reorder, not tear out. */
const TAB_BAND = 14;

/** Where a released panel lands in `zone`: by tab position in a tabbed zone, by stack position otherwise. */
function dropIndex(zone: DockZone, ev: PointerEvent, id: string): number {
    if (isZoneTabbed(zone)) return tabIndexAt(zone, ev.clientX, ev.clientY, id) ?? dockedPanels(zone).filter(x => x !== id).length;
    return insertIndexAt(zone, ev.clientY, id);
}

/**
 * `tabOf`: the drag started on this panel's tab in a tabbed zone. Sliding along the strip
 * reorders the tabs; only leaving the strip tears the panel out.
 */
function startPanelDrag(e: PointerEvent, id: string, floating: boolean, tabOf?: DockZone) {
    if (e.button !== 0) return;
    e.preventDefault();
    // Capture the pointer on the title bar. Without it a fast drag that outruns the
    // panel — or one that crosses the canvas — hands the pointer stream to whatever is
    // underneath, and the panel stops following: the drag "doesn't work" intermittently,
    // which is exactly how a movable panel gets reported as fixed. Paired with
    // `touch-action: none` in dock.css, which is what stops a touch drag from scrolling
    // the dock zone instead.
    const titleEl = e.currentTarget as HTMLElement;
    try { titleEl.setPointerCapture(e.pointerId); } catch { /* not fatal */ }
    const startedDocked = !floating;
    // Offset of the pointer within the title bar, so the panel doesn't jump under the cursor.
    const grabDX = 30, grabDY = 12;
    let floated = floating;
    const start = { x: e.clientX, y: e.clientY };

    const move = (ev: PointerEvent) => {
        const movedFar = Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 4;
        if (!floated && tabOf && movedFar) {
            const idx = tabIndexAt(tabOf, ev.clientX, ev.clientY, id);
            if (idx !== null) {
                // Still on the strip: reorder in place. `idx` counts the OTHER tabs to the
                // left, which is exactly this tab's final position.
                if (dockedPanels(tabOf).indexOf(id) !== idx) dockPanelAt(id, tabOf, idx);
                return;
            }
        }
        if (!floated && startedDocked && movedFar) {
            // Tear the docked panel out into a floating one that follows the cursor.
            floatPanel(id, ev.clientX - grabDX, ev.clientY - grabDY);
            floated = true;
            setDragId(id);
        }
        if (floated) {
            setFloatPos(id, ev.clientX - grabDX, ev.clientY - grabDY);
            setDropZone(edgeAt(ev.clientX));
        }
    };
    const up = (ev: PointerEvent) => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        try { titleEl.releasePointerCapture(ev.pointerId); } catch { /* already gone */ }
        const zone = floated ? edgeAt(ev.clientX) : null;
        // Dock at the slot under the cursor so dragging over a populated zone reorders it.
        if (zone) dockPanelAt(id, zone, dropIndex(zone, ev, id));
        setDragId(null);
        setDropZone(null);
    };

    // A floating panel is draggable immediately; a docked one only after it tears out (movedFar).
    if (floating) { setDragId(id); }
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    // A cancelled pointer (the OS taking over, a touch turning into a system gesture)
    // never fires pointerup, and without this the listeners — and `dragId` — leaked, so
    // the panel kept following the cursor with no button held.
    window.addEventListener('pointercancel', up);
}

/**
 * `tabbed`: the panel is the showing tab of a tabbed zone. It fills the zone and has no title
 * bar — its tab names it and is its drag handle, and the tab strip carries its buttons.
 */
const PanelChrome: Component<{ id: string; floating?: boolean; tabbed?: boolean }> = (props) => {
    const def = () => panelDef(props.id);
    const st = () => panelState(props.id);

    const onTitleDown = (e: PointerEvent) => {
        if ((e.target as HTMLElement).closest('button')) return; // let action buttons work
        startPanelDrag(e, props.id, props.floating === true);
    };

    return (
        <Show when={def()}>
            <div class="dock-panel" classList={{ dragging: dragId() === props.id, 'is-tab': !!props.tabbed }} data-panel-id={props.id}>
                <Show when={!props.tabbed}>
                <div class="dock-panel-title draggable" onPointerDown={onTitleDown}
                    title="Drag to move this panel — release near the left or right edge to dock it">
                    <span class="dock-panel-name">{def()!.title}</span>
                    <div class="dock-panel-actions">
                        <button title="Dock left" onClick={() => dockPanel(props.id, 'left')}><PanelLeft size={13} /></button>
                        <button title="Dock right" onClick={() => dockPanel(props.id, 'right')}><PanelRight size={13} /></button>
                        <button title="Float" onClick={() => floatPanel(props.id)}><PictureInPicture2 size={13} /></button>
                        <button title={st().collapsed ? 'Expand' : 'Collapse'} onClick={() => toggleCollapse(props.id)}>
                            {st().collapsed ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
                        </button>
                        <button title="Close" onClick={() => hidePanel(props.id)}><X size={13} /></button>
                    </div>
                </div>
                </Show>
                <Show when={props.tabbed || !st().collapsed}>
                    {/* Per-panel Suspense: panel bodies are lazy()-loaded. Without a boundary here,
                        a panel's first-open suspension bubbled up to app.tsx's single shared
                        <Suspense fallback={null}>, which blanked the ENTIRE chrome (toolbar, dock,
                        property panel, status bar) for a frame — the "screen refreshes on first
                        Alt+L" flash. Scoping it here keeps the rest of the UI mounted. */}
                    <div class="dock-panel-body">
                        <Suspense fallback={<div class="dock-panel-loading" />}>
                            <Dynamic component={def()!.component} />
                        </Suspense>
                    </div>
                </Show>
            </div>
        </Show>
    );
};

const DockZoneColumn: Component<{ zone: 'left' | 'right' }> = (props) => {
    const ids = () => dockedPanels(props.zone);
    const width = () => (props.zone === 'left' ? dockLayout.leftWidth : dockLayout.rightWidth);
    const onResize = (e: PointerEvent) => {
        e.preventDefault();
        const startX = e.clientX, startW = width();
        const move = (ev: PointerEvent) => {
            const dx = ev.clientX - startX;
            setZoneWidth(props.zone, props.zone === 'left' ? startW + dx : startW - dx);
        };
        const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
    };
    return (
        <Show when={ids().length}>
            <div class={`dock-zone dock-zone-${props.zone}`} classList={{ 'is-tabbed': isZoneTabbed(props.zone) }}
                style={{ width: `${width()}px` }}>
                <Show when={isZoneTabbed(props.zone)} fallback={
                    <>
                        {/* Only a zone that was tabbed (or that a workspace mode set up with tabs)
                            offers the way back; the classic stacked dock is unchanged. */}
                        <Show when={canZoneTab(props.zone)}>
                            <div class="dock-zone-bar">
                                <span class="dock-zone-bar-fill" />
                                <button class="dock-tabs-toggle" data-testid={`dock-tabs-on-${props.zone}`}
                                    title={t('dockTabs.showAsTabs')} aria-label={t('dockTabs.showAsTabs')}
                                    onClick={() => setZoneTabbed(props.zone, true)}>
                                    <PanelsTopLeft size={13} />
                                </button>
                            </div>
                        </Show>
                        <div class="dock-zone-scroll">
                            <For each={ids()}>{(id) => <PanelChrome id={id} />}</For>
                        </div>
                    </>
                }>
                    <div class="dock-tabs" role="tablist" aria-label={t('dockTabs.tabs')} data-testid={`dock-tabs-${props.zone}`}>
                        <For each={ids()}>{(id) => {
                            const active = () => activeTabId(props.zone) === id;
                            const label = () => panelDef(id)?.tabTitle ?? panelDef(id)?.title ?? id;
                            return (
                                // A div, not a button: the showing tab holds its own Close button,
                                // and a button may not contain another one.
                                <div class="dock-tab" role="tab" tabIndex={active() ? 0 : -1} data-tab-id={id}
                                    aria-selected={active()}
                                    classList={{ 'is-active': active() }}
                                    title={panelDef(id)?.title}
                                    onPointerDown={(e) => {
                                        if ((e.target as HTMLElement).closest('.dock-tab-close')) return;
                                        startPanelDrag(e, id, false, props.zone);
                                    }}
                                    onClick={() => setActiveTab(props.zone, id)}
                                    onKeyDown={(e) => {
                                        const ids2 = ids();
                                        const i = ids2.indexOf(id);
                                        let next: string | undefined;
                                        if (e.key === 'ArrowRight') next = ids2[(i + 1) % ids2.length];
                                        else if (e.key === 'ArrowLeft') next = ids2[(i - 1 + ids2.length) % ids2.length];
                                        else if (e.key === 'Enter' || e.key === ' ') next = id;
                                        if (!next) return;
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setActiveTab(props.zone, next);
                                        const el = (e.currentTarget.parentElement as HTMLElement | null)
                                            ?.querySelector(`[data-tab-id="${next}"]`) as HTMLElement | null;
                                        el?.focus();
                                    }}>
                                    <span class="dock-tab-label">{label()}</span>
                                    <Show when={active()}>
                                        <button class="dock-tab-close" data-testid={`dock-tab-close-${props.zone}`}
                                            title={t('dockTabs.close')} aria-label={t('dockTabs.close')}
                                            onClick={(e) => { e.stopPropagation(); hidePanel(id); }}>
                                            <X size={11} />
                                        </button>
                                    </Show>
                                </div>
                            );
                        }}</For>
                        <span class="dock-zone-bar-fill" />
                        <button class="dock-tabs-toggle" data-testid={`dock-tabs-off-${props.zone}`}
                            title={t('dockTabs.stack')} aria-label={t('dockTabs.stack')}
                            onClick={() => setZoneTabbed(props.zone, false)}>
                            <Rows3 size={13} />
                        </button>
                    </div>
                    <div class="dock-zone-scroll dock-zone-tabbody" role="tabpanel">
                        <Show when={activeTabId(props.zone)} keyed>{(id) => <PanelChrome id={id} tabbed />}</Show>
                    </div>
                </Show>
                <div class={`dock-zone-resize dock-zone-resize-${props.zone}`} onPointerDown={onResize} title="Drag to resize" />
            </div>
        </Show>
    );
};

export const DockContainer: Component = () => {
    const floating = () => Object.entries(dockLayout.panels).filter(([, s]) => s.mode === 'floating').map(([id]) => id);

    // A floating panel's position is saved, so a panel parked near an edge in a big window
    // is off-screen the next time the app opens in a small one — and since the title bar is
    // the only way to move a panel, an off-screen title bar means the panel is stuck for
    // good. Pull them back whenever the viewport changes, and once at startup for a layout
    // saved before this existed.
    onMount(() => {
        clampFloatingPanels();
        const onResize = () => clampFloatingPanels();
        window.addEventListener('resize', onResize);
        onCleanup(() => window.removeEventListener('resize', onResize));
    });

    return (
        <>
            <DockZoneColumn zone="left" />
            <DockZoneColumn zone="right" />
            <For each={floating()}>{(id) => {
                const st = () => panelState(id);
                return (
                    <div class="dock-floating" style={{ left: `${st().floatX ?? 260}px`, top: `${st().floatY ?? 120}px` }}>
                        <PanelChrome id={id} floating />
                    </div>
                );
            }}</For>

            {/* Drag-to-dock drop indicators — shown while a panel is being dragged. */}
            <Show when={dragId()}>
                <div class="dock-drop-hint dock-drop-hint-left" classList={{ active: dropZone() === 'left' }}
                    style={{ width: `${dockLayout.leftWidth}px` }} aria-hidden="true" />
                <div class="dock-drop-hint dock-drop-hint-right" classList={{ active: dropZone() === 'right' }}
                    style={{ width: `${dockLayout.rightWidth}px` }} aria-hidden="true" />
            </Show>
        </>
    );
};

export default DockContainer;
