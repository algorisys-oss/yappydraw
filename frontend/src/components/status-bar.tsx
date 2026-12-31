import { threePointMode, THREE_POINT_TOOLS } from '../store/three-point-mode';
import { threePointStage } from '../utils/tool-handlers/three-point-handler';
import { viewCentreLocal } from "../store/app-store";
import { mindmapChromeHidden } from '../utils/mindmap-chrome';
import { createMemo, type Component, Show, For, createSignal, lazy } from "solid-js";
import { isMultiPageDocType } from '../types/slide-types';
import { t, plural } from '../i18n';
import { store, setViewState, undo, redo, togglePresentationMode, resetRotation, pageNoun, toggleSymmetryAxis, toggleSymmetryEditing, setSymmetryMode, updateGlobalSettings } from "../store/app-store";
import { drawingId } from "./menu";
import { Plus, Minus, Undo2, Redo2, Play, FlipHorizontal, FlipVertical, Crosshair, PaintBucket, X } from "lucide-solid";
import { screenToWorld } from "../utils/viewport-transforms";
import pkg from '../../../package.json';
import { hasUnseenWhatsNew, openWhatsNew, isWhatsNewOpen } from "./whats-new-state";
// The dialog carries the whole release history; load it only when it opens.
const WhatsNewDialog = lazy(() => import("./whats-new-dialog"));
import { updateWaiting, applyPwaUpdate } from "../utils/pwa";
import { openAbout } from "./about-dialog";
import { WorkspaceSlot } from "../workspace-modes/workspace-slot";
import { WorkspaceSwitcher } from "../workspace-modes/workspace-switcher";
import "./status-bar.css";
import { rulerOrigin } from "../utils/measure-settings";
import { textStatsIn } from "../store/find-replace";
import { openWordCount } from "./word-count-panel";

/** Contextual modifier hint: key combo + action description */
type Hint = { key: string; action: string };

const SHAPE_TOOLS = [
    'rectangle', 'circle', 'diamond', 'shape', 'infra', 'sketchnote', 'people',
    'status', 'cloudInfra', 'dataMetrics', 'connectionRel', 'wireframe',
    'technical', 'uml', 'math', 'mindmap',
    'star', 'polygon', 'hexagon', 'parallelogram', 'capsule', 'speechBubble',
];
const CONNECTOR_TOOLS = ['line', 'arrow', 'bezier', 'polyline'];
const DRAWING_TOOLS = ['fineliner', 'inkbrush', 'marker'];

function isMindmapNode(el: any): boolean {
    if (!el) return false;
    if (el.parentId) return true;
    // Check if this element has children (is a mindmap root)
    return store.elements.some(e => e.parentId === el.id);
}

/**
 * The tool modes layered on the Select tool (Node, Knife, Width, Shape Builder, Measure,
 * Artboard). `selectedTool` stays 'selection' while one is on, so the status bar has to ask
 * for it separately, or it names "Select" and lists Select's keys.
 */
export type OverlayTool = 'node' | 'cut' | 'segmentDelete' | 'width' | 'shapeBuilder' | 'measure' | 'dimension' | 'artboard';
export function activeOverlayTool(): OverlayTool | null {
    if (store.nodeToolActive) return 'node';
    if (store.cutToolActive) return 'cut';
    if (store.segmentDeleteActive) return 'segmentDelete';
    if (store.widthToolActive) return 'width';
    if (store.shapeBuilderActive) return 'shapeBuilder';
    if (store.measureActive) return 'measure';
    if (store.dimensionToolActive) return 'dimension';
    if (store.artboardToolActive) return 'artboard';
    return null;
}

const ESC: Hint = { key: 'Esc', action: '' };
function overlayHints(mode: OverlayTool): Hint[] {
    const exit = { ...ESC, action: t('hintAction.exitTool') };
    switch (mode) {
        case 'node': return [
            { key: 'Click', action: t('hintAction.selectAnchor') },
            { key: 'Drag', action: t('hintAction.moveAnchor') },
            { key: 'Shift+Drag', action: t('hintAction.noSnap') },
            { key: '←→↑↓', action: t('hintAction.nudgeAnchors') },
            exit,
        ];
        case 'cut': return [
            { key: 'Drag', action: t('hintAction.knifeCut') },
            { key: 'Click', action: t('hintAction.splitPath') },
            exit,
        ];
        case 'segmentDelete': return [
            { key: 'Click', action: t('hintAction.segmentDeleteClick') },
            { key: 'Drag', action: t('hintAction.segmentDeleteBox') },
            { key: 'Alt+Drag', action: t('hintAction.segmentDeleteStroke') },
            exit,
        ];
        case 'width': return [{ key: 'Drag', action: t('hintAction.varyWidth') }, exit];
        case 'shapeBuilder': return [
            { key: 'Drag', action: t('hintAction.mergeRegions') },
            { key: 'Alt+Drag', action: t('hintAction.deleteRegions') },
            exit,
        ];
        case 'measure': return [{ key: 'Drag', action: t('hintAction.measure') }, exit];
        case 'dimension': return [
            { key: 'Click', action: t('hintAction.dimensionPoints') },
            { key: 'Shift', action: t('hintAction.constrainAngle') },
            { key: 'Del', action: t('hintAction.delete') },
            exit,
        ];
        case 'artboard': return [
            { key: 'Drag', action: t('hintAction.drawArtboard') },
            { key: 'Shift', action: t('hintAction.constrain') },
            exit,
        ];
    }
}

function getContextHints(tool: string, hasSelection: boolean): Hint[] {
    const overlay = activeOverlayTool();
    if (overlay) return overlayHints(overlay);
    if (tool === 'selection' || tool === 'lasso') {
        if (hasSelection) {
            const hints: Hint[] = [
                { key: 'Ctrl+D', action: t('hintAction.duplicate') },
                { key: 'Shift+Drag', action: t('hintAction.constrain') },
                { key: 'Del', action: t('hintAction.delete') },
                { key: 'Ctrl+C', action: t('hintAction.copy') },
            ];
            // Add mindmap-specific hints when a mindmap node is selected
            if (store.selection.length === 1) {
                const sel = store.elements.find(e => e.id === store.selection[0]);
                if (isMindmapNode(sel) && !mindmapChromeHidden()) {
                    hints.push({ key: 'Alt+Drag', action: t('hintAction.moveTree') });
                    hints.push({ key: 'Tab', action: t('hintAction.addChild') });
                    hints.push({ key: 'Enter', action: t('hintAction.addSibling') });
                }
            }
            return hints;
        }
        // The Select group's other shapes say how they are used.
        const v = store.selectVariant;
        if (tool === 'lasso' && v === 'polygon') return [
            { key: 'Click', action: t('hintAction.addPoint') }, { key: 'Enter', action: t('hintAction.finishShape') },
            { key: 'Backspace', action: t('hintAction.undoPoint') }, { key: 'Esc', action: t('hintAction.cancel') },
        ];
        if (tool === 'selection' && v === 'ellipse') return [
            { key: 'Drag', action: t('hintAction.ellipseSelect') }, { key: 'Shift', action: t('hintAction.circle') },
            { key: 'Alt', action: t('hintAction.fromCentre') },
        ];
        if (tool === 'selection' && v === 'wand') return [
            { key: 'Click', action: t('hintAction.selectSimilar') }, { key: 'Shift+Click', action: t('hintAction.addToSelection') },
        ];
        return tool === 'lasso'
            ? [{ key: 'Drag', action: t('hintAction.lassoSelect') }, { key: 'Space+Drag', action: t('hintAction.pan') }]
            : [{ key: 'Click', action: t('hintAction.select') }, { key: 'Drag', action: t('hintAction.boxSelect') }, { key: 'Space+Drag', action: t('hintAction.pan') }];
    }
    if (CONNECTOR_TOOLS.includes(tool)) {
        return [{ key: 'Drag', action: t('hintAction.connect') }, { key: 'Shift', action: t('hintAction.constrainAngle') }];
    }
    if (tool === 'mindmap') {
        return [{ key: 'Click', action: t('hintAction.placeMindmap') }, { key: 'Alt+Drag', action: t('hintAction.moveRootNode') }];
    }
    // 3-point rectangle / ellipse: what the next press or move does.
    if (THREE_POINT_TOOLS.has(tool) && threePointMode()) {
        const st = threePointStage();
        if (st === 'height') return [{ key: 'Move', action: t('hintAction.threePointHeight') }, { key: 'Click', action: t('hintAction.finishShape') }, { key: 'Esc', action: t('hintAction.cancel') }];
        return [
            { key: 'Drag', action: t('hintAction.threePointBase') },
            { key: 'Ctrl', action: tool === 'circle' && st === 'base' ? t('hintAction.threePointCircle') : t('hintAction.constrainAngle') },
            { key: 'Esc', action: t('hintAction.cancel') },
        ];
    }
    if (SHAPE_TOOLS.includes(tool)) {
        // "Type" is type-to-label: characters typed while the drag is still in flight go
        // into the shape's label. Nobody discovers that by accident, so it is advertised
        // here for as long as a shape tool is armed.
        return [
            { key: 'Drag', action: t('hintAction.drawShape') },
            { key: 'Shift', action: t('hintAction.constrain') },
            { key: 'Type', action: t('hintAction.labelWhileDrawing') },
        ];
    }
    if (DRAWING_TOOLS.includes(tool)) {
        return [{ key: 'Drag', action: t('hintAction.draw') }, { key: 'Shift', action: t('hintAction.straightLine') }];
    }
    if (tool === 'text') return [{ key: 'Click', action: t('hintAction.placeText') }];
    if (tool === 'pan') return [{ key: 'Drag', action: t('hintAction.pan') }, { key: 'Ctrl+Scroll', action: t('hintAction.zoom') }];
    if (tool === 'eraser') return [{ key: 'Click/Drag', action: t('hintAction.erase') }];
    if (tool === 'table') return [{ key: 'Drag', action: t('hintAction.drawTable') }];
    if (tool === 'image') return [{ key: 'Click', action: t('hintAction.placeImage') }];
    if (tool === 'video') return [{ key: 'Click', action: t('hintAction.insertVideo') }];
    if (tool === 'crop') return [{ key: 'Click', action: t('hintAction.cropImage') }];
    if (tool === 'path') return [
        { key: 'Click', action: t('hintAction.cornerPoint') },
        { key: 'Drag', action: t('hintAction.curvePoint') },
        { key: 'Shift', action: t('hintAction.constrainAngle') },
    ];
    return [];
}

/**
 * Which dictionary key names each tool in the status bar. The text lives in
 * `toolLabel.*`; this table is only the tool → key mapping, so it can stay a
 * module-level const without freezing English into it.
 */
const TOOL_LABEL_KEYS = [
        'selection', 'lasso', 'pan', 'rectangle', 'circle', 'diamond', 'line', 'arrow', 'bezier', 'polyline', 'text', 'image', 'eraser', 'fineliner', 'inkbrush', 'marker', 'ink', 'laser', 'shape', 'infra', 'math', 'sketchnote', 'people', 'status', 'cloudInfra', 'dataMetrics', 'connectionRel', 'wireframe', 'technical', 'uml', 'mindmap', 'table',
        'polygon', 'star', 'crop', 'path',
] as const;
type ToolLabelKey = (typeof TOOL_LABEL_KEYS)[number];
const isToolLabelKey = (v: string): v is ToolLabelKey => (TOOL_LABEL_KEYS as readonly string[]).includes(v);

const StatusBar: Component = () => {
    const origin = createMemo(rulerOrigin);
    const [hasNews, setHasNews] = createSignal(hasUnseenWhatsNew(pkg.version));

    const handleZoomIn = () => {
        const newScale = Math.min(store.viewState.scale * 1.1, 10);
        zoomToCenter(newScale);
    };

    const handleZoomOut = () => {
        const newScale = Math.max(store.viewState.scale * 0.9, 0.1);
        zoomToCenter(newScale);
    };

    const zoomToCenter = (newScale: number) => {
        // Zoom about the middle of the DRAWING AREA. With a docked toolbar the window
        // centre sits off-centre in the canvas, so zooming would drift sideways.
        // Canvas-local centre: the view transform is canvas-local, so the client centre
        // (canvasCenterClient) would double-count the left/top dock and drift the zoom.
        const c = viewCentreLocal();
        const centerX = c.x;
        const centerY = c.y;
        const { x: worldX, y: worldY } = screenToWorld(centerX, centerY, store.viewState);
        const newPanX = centerX - worldX * newScale;
        const newPanY = centerY - worldY * newScale;
        setViewState({ scale: newScale, panX: newPanX, panY: newPanY });
    };

    const resetZoom = () => {
        setViewState({ scale: 1 });
    };

    // Canvas rotation, in whole degrees, for the compass dial/readout.
    const rotationDeg = () => Math.round((store.viewState.rotation || 0) * 180 / Math.PI);

    // Words in the selected objects (only shown when there are some): cheap, so it simply follows the store.

    const selectionWords = () => { void store.dirtyRevision; return store.selection.length ? textStatsIn('selection').words : 0; };

    const toolLabel = () => {
        const overlay = activeOverlayTool();
        if (overlay) return t(`toolLabel.${overlay}`);
        return isToolLabelKey(store.selectedTool) ? t(`toolLabel.${store.selectedTool}`) : store.selectedTool;
    };

    return (
        <div class="status-bar">
            {/* Document Name */}
            <div class="status-section status-doc-name">
                <Show when={store.isDirty}>
                    <span
                        style={{
                            display: 'inline-block',
                            width: '6px',
                            height: '6px',
                            'border-radius': '50%',
                            background: '#e74c3c',
                            'margin-right': '4px',
                            'flex-shrink': '0',
                        }}
                        title={t('statusBar.unsavedChanges')}
                    />
                </Show>
                {/* Translate the DEFAULT name for display only — never the stored
                    value, which saved files and auto-save both depend on. */}
                <span>{drawingId() === 'Untitled' ? t('statusBar.untitled') : drawingId()}</span>
            </div>

            {/* Current Tool */}
            <div class="status-section">
                <span class="status-tool-name">{toolLabel()}</span>
            </div>

            {/* The active workspace mode's own readout (Pro Vector: fill/stroke, opacity, layer). */}
            <WorkspaceSlot name="statusBar" />

            {/* Cursor Position */}
            <div class="status-section status-coords-section">
                <span class="status-coords">
                    X: {Math.round(store.cursorPosition.x - origin().x)}
                </span>
                <span class="status-coords">
                    Y: {Math.round(store.cursorPosition.y - origin().y)}
                </span>
            </div>

            {/* Selection */}
            <Show when={store.selection.length > 0}>
                <div class="status-section">
                    <span>{store.selection.length} selected</span>
                    <Show when={selectionWords() > 0}>
                        <button
                            class="status-word-count"
                            data-wc="status"
                            title={t('wordCount.open')}
                            onClick={() => openWordCount()}
                        >· {plural(selectionWords(), { one: t('wordCount.statusOne'), other: t('wordCount.statusOther') })}</button>
                    </Show>
                </div>
            </Show>

            {/* Symmetry: vertical / horizontal mirror axes + move-axis (Krita-style) */}
            <div class="status-section status-toggle-group">
                <button
                    class="status-toggle"
                    classList={{ 'is-active': store.symmetry.mode === 'vertical' || store.symmetry.mode === 'both' }}
                    onClick={() => toggleSymmetryAxis('vertical')}
                    title={t('statusBar.symmetryVertical')}
                    aria-label="Toggle vertical symmetry"
                    aria-pressed={store.symmetry.mode === 'vertical' || store.symmetry.mode === 'both'}
                >
                    <FlipHorizontal size={14} />
                </button>
                <button
                    class="status-toggle"
                    classList={{ 'is-active': store.symmetry.mode === 'horizontal' || store.symmetry.mode === 'both' }}
                    onClick={() => toggleSymmetryAxis('horizontal')}
                    title={t('statusBar.symmetryHorizontal')}
                    aria-label="Toggle horizontal symmetry"
                    aria-pressed={store.symmetry.mode === 'horizontal' || store.symmetry.mode === 'both'}
                >
                    <FlipVertical size={14} />
                </button>
                {/* Radial / Kaleidoscope have no axis button above, so without this the only
                    way off was a hotkey or the command palette, and their spokes read as
                    stray marks on the canvas. */}
                <Show when={store.symmetry.mode === 'radial' || store.symmetry.mode === 'kaleidoscope'}>
                    <button
                        class="status-toggle is-active status-symmetry-off"
                        onClick={() => setSymmetryMode('off')}
                        title={t('statusBar.symmetryOffTip', { mode: store.symmetry.mode === 'radial' ? t('statusBar.symmetryRadial') : t('statusBar.symmetryKaleidoscope') })}
                    >
                        <span>{store.symmetry.mode === 'radial' ? t('statusBar.symmetryRadial') : t('statusBar.symmetryKaleidoscope')}</span>
                        <X size={12} />
                    </button>
                </Show>
                <Show when={store.symmetry.mode !== 'off'}>
                    <button
                        class="status-toggle"
                        classList={{ 'is-active': store.symmetry.editing }}
                        onClick={() => toggleSymmetryEditing()}
                        title={t('statusBar.symmetryAxis')}
                        aria-label="Toggle move symmetry axis"
                        aria-pressed={store.symmetry.editing}
                    >
                        <Crosshair size={14} />
                    </button>
                </Show>
                <button
                    class="status-toggle"
                    classList={{ 'is-active': !!store.globalSettings.fillShapeMode }}
                    onClick={() => updateGlobalSettings({ fillShapeMode: !store.globalSettings.fillShapeMode })}
                    title={t('statusBar.fillMode')}
                    aria-label="Toggle fill mode"
                    aria-pressed={!!store.globalSettings.fillShapeMode}
                >
                    <PaintBucket size={14} />
                </button>
            </div>

            {/* Contextual Modifier Hints */}
            <div class="status-section status-hints">
                <For each={getContextHints(store.selectedTool, store.selection.length > 0)}>
                    {(hint) => (
                        <span class="status-hint">
                            <kbd>{hint.key}</kbd> {hint.action}
                        </span>
                    )}
                </For>
            </div>

            {/* Spacer */}
            <div class="status-spacer" />

            {/* Workspace mode switcher (Freeform / Pro Vector / …). */}
            <WorkspaceSwitcher />

            {/* Element Count */}
            <div class="status-section status-count">
                <span>{plural(store.elements.length, {
                    one: t('statusBarCount.one'),
                    other: t('statusBarCount.other'),
                })}</span>
            </div>

            {/* Slide Info (slides mode only) */}
            <Show when={isMultiPageDocType(store.docType)}>
                <div class="status-section">
                    <span>{pageNoun()} {store.activeSlideIndex + 1}/{store.slides.length}</span>
                </div>
            </Show>

            {/* Zoom Controls */}
            <div class="status-section" style={{ gap: '2px' }}>
                <button class="status-btn" onClick={handleZoomOut} title={t('statusBar.zoomOut')}>
                    <Minus size={14} />
                </button>
                <button class="status-btn text-btn" onClick={resetZoom} title={t('statusBar.resetZoom')}>
                    {Math.round(store.viewState.scale * 100)}%
                </button>
                <button class="status-btn" onClick={handleZoomIn} title={t('statusBar.zoomIn')}>
                    <Plus size={14} />
                </button>
            </div>

            {/* Canvas rotation compass — needle tilts with the view; click resets
                to upright. Only shown once the canvas is actually rotated. */}
            <Show when={Math.abs(store.viewState.rotation || 0) > 1e-4}>
                <div class="status-section" style={{ gap: '2px' }}>
                    <button
                        class="status-btn rotation-compass"
                        onClick={resetRotation}
                        title={`Canvas rotated ${rotationDeg()}° — click to reset (Shift+0)`}
                        aria-label={`Reset canvas rotation (currently ${rotationDeg()} degrees)`}
                    >
                        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                            <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1" opacity="0.5" />
                            <g transform={`rotate(${rotationDeg()} 8 8)`}>
                                {/* North needle (filled) + south tail */}
                                <path d="M8 2.5 L6 8 L10 8 Z" fill="currentColor" />
                                <path d="M8 13.5 L6 8 L10 8 Z" fill="currentColor" opacity="0.35" />
                            </g>
                        </svg>
                        <span class="rotation-deg">{rotationDeg()}°</span>
                    </button>
                </div>
            </Show>

            {/* Undo / Redo */}
            <div class="status-section status-undo" style={{ gap: '2px' }}>
                <button
                    class="status-btn"
                    onClick={undo}
                    disabled={store.undoStackLength === 0}
                    title={t('statusBar.undo')}
                >
                    <Undo2 size={14} />
                </button>
                <button
                    class="status-btn"
                    onClick={redo}
                    disabled={store.redoStackLength === 0}
                    title={t('statusBar.redo')}
                >
                    <Redo2 size={14} />
                </button>
            </div>

            {/* Present */}
            <div class="status-section" style={{ gap: '2px' }}>
                <button
                    class="status-btn present-btn"
                    onClick={() => togglePresentationMode(true, 0)}
                    title={t('statusBar.present')}
                >
                    <Play size={14} />
                </button>
            </div>

            {/* Version — tap to see what's new (the popup also carries the
                hard-refresh action). A dot appears when there are updates since
                the user last looked.

                When a NEW BUILD is waiting the button changes job: an amber dot
                instead of blue, and one tap takes the update rather than opening
                the popup. `pkg.version` is baked into the running bundle, so it
                names the build you are ON — it cannot tell you a newer one exists,
                which is why that has to come from the service worker via
                updateWaiting(). Most people will never see this: the update
                applies itself once the tab has been in the background a while
                (utils/pwa.ts). It is here for whoever wants it sooner. */}
            <div class="status-section">
                <button
                    class="status-btn version-btn"
                    style={{ "font-size": "inherit", "font-family": "inherit", width: "auto", padding: "0 4px" }}
                    title={updateWaiting() ? t('statusBar.updateReady') : t('statusBar.whatsNew')}
                    aria-label={updateWaiting() ? t('statusBar.updateReady') : "What's new"}
                    onClick={() => {
                        if (updateWaiting()) { void applyPwaUpdate(); return; }
                        openWhatsNew();
                        setHasNews(false);
                    }}
                >
                    v{pkg.version}
                    <Show when={updateWaiting()}>
                        <span class="version-update-dot" aria-hidden="true" />
                    </Show>
                    <Show when={hasNews() && !updateWaiting()}>
                        <span class="version-news-dot" aria-hidden="true" />
                    </Show>
                </button>
            </div>
            <Show when={isWhatsNewOpen()}><WhatsNewDialog /></Show>

            {/* Legal */}
            <div class="status-section status-attribution">
                {/* A button, not an <a>: the dialog is in-app, so a link here would either
                    navigate away from the user's drawing or need a href it cannot honour. */}
                <button type="button" class="status-link-btn" onClick={() => openAbout()}>
                    {t('statusBar.about')}
                </button>
                <span style={{ opacity: 0.4 }}>|</span>
                <a href="/privacy-policy.html" target="_blank" rel="noopener noreferrer">
                    {t('statusBar.privacy')}
                </a>
                <span style={{ opacity: 0.4 }}>|</span>
                <a href="/terms-of-service.html" target="_blank" rel="noopener noreferrer">
                    {t('statusBar.terms')}
                </a>
                <span style={{ opacity: 0.4 }}>|</span>
                <a href="/contact.html" target="_blank" rel="noopener noreferrer">
                    {t('statusBar.contact')}
                </a>
            </div>

            {/* Attribution */}
            <div class="status-section status-attribution" style={{ 'border-right': 'none' }}>
                <span class="status-heart">❤️</span> {t('statusBar.madeBy')}{' '}
                <a href="https://www.algorisys.com" target="_blank" rel="noopener noreferrer">
                    Algorisys Technologies
                </a>
            </div>
        </div>
    );
};

export default StatusBar;
