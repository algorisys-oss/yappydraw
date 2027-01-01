import { type Component, createSignal, onMount, onCleanup, Show, lazy, Suspense, createEffect } from "solid-js";
import { isVSCode } from '../vscode/vscode-host';
import { saveBlob, canPickSaveLocation } from '../utils/save-file';
import { showToast } from "./toast";
import { storage } from "../storage/file-system-storage";
import {
    store, deleteElements, toggleTheme, zoomToFit, zoomToFitSlide,
    togglePropertyPanel, toggleLayerPanel, toggleSymbolsPanel, toggleHistoryPanel, toggleGraphicStylesPanel, toggleSwatchesPanel, toggleBrandKitPanel, toggleElementsPanel, toggleStickFigurePanel, toggleComicPanel, togglePatternsPanel, toggleMeasure, toggleDimensionTool, toggleMinimap, toggleRulers, toggleKeyframePanel, toggleSceneTimeline, toggleStatePanel, toggleSlideToolbar,
    toggleUtilityToolbar, loadTemplate, loadDocument, loadPresentationTemplate, loadDesignTemplate, resetToNewDocument, saveActiveSlide, setIsExportOpen,
    toggleMainToolbar, toggleSlideNavigator, togglePageTabs, toggleTouchBar, toggleCanvasToolbar, undo, redo, setShowCanvasProperties, setStore, toggleBehaviorsPanel, toggleGameGraph, toggleBlueprint, toggleGameScript, updateGlobalSettings, toggleCommandPalette, toggleVectorToolsPanel, toggleShapeBuilder, togglePathfinderBar, setSelectedTool, toggleTeachingMode, isDevMode,
} from "../store/app-store";
import { clearAutoSave } from "../storage/auto-save";
import { keepCurrentDrawing } from "../storage/drawings-store";
import { isPanelOpen } from "../store/dock-layout"; // History/Swatches migrated to the dock (Phase D)
import { t } from "../i18n";
import { pickTinyflyFile } from "../utils/tinyfly-import";
/**
 * Narrowest viewport that fits the top bar's full icon row (measured: 628px needed, plus
 * headroom). Below this the clusters collapse into the hamburger menu.
 */
const TOPBAR_FULL_MIN_WIDTH = 700;
import {
    Menu as MenuIcon, FolderOpen, FilePlus, Trash2, Maximize,
    Moon, Sun, Focus, Monitor, Download, Layout, Settings,
    Layers, Check, Play, Pause, Square, Camera, Video, Palette, Undo2, Redo2, MoreVertical, FileText, Files,
    Sparkles, Key, Ruler, RulerDimensionLine, Component as ComponentIcon, History, Film, CirclePlay, Grid2x2, Shapes, PersonStanding, Gamepad2, Workflow, ChevronDown, Code, Network
, Clapperboard, SlidersHorizontal, HelpCircle, Proportions, Command, Combine, Hand, Blend, GraduationCap, Heart, Info, Waves
} from "lucide-solid";
import { openDoodleDialog } from './on-demand-dialogs';
import { loadOnOpen } from './load-on-open';
import { toggleTimelapse, setTimelapsePlayerOpen } from "../utils/timelapse-manager";
import { ColorPalettePicker, isPalettePinned } from "./p3-color-picker";
import { draggablePanel } from "../utils/draggable-panel";
import { isPhoneWidth } from "../utils/dock-layout";
import { ToolOptionsBar } from "./tool-options-bar";
import { WorkspaceSlot } from "../workspace-modes/workspace-slot";
import { sequenceAnimator } from "../utils/animation/sequence-animator";
import { isGlobalPlaying, isGlobalPaused, animationEngine } from "../utils/animation/animation-engine";
import { clickOutside } from "../utils/click-outside";
const HelpDialog = loadOnOpen(() => import("./help-dialog"), p => p.isOpen, p => p.onClose());
import { openSupport } from "./support-dialog";
import { openAbout } from "./about-dialog";
import YappyLogoMark from "./yappy-logo-mark";
import { hasSupportLinks } from "../config/support";
const LoadExportDialog = loadOnOpen(() => import("./load-export-dialog"), p => p.isOpen, p => p.onClose());
const FileOpenDialog = loadOnOpen(() => import("./file-open-dialog"), p => p.isOpen, p => p.onClose());
const ExportDialog = loadOnOpen(() => import("./export-dialog"), p => p.isOpen, p => p.onClose());
const SaveDialog = lazy(() => import("./save-dialog"));
const TemplateBrowser = loadOnOpen(() => import("./template-browser"), p => p.isOpen, p => p.onClose());
const VersionHistoryDialog = loadOnOpen(() => import("./version-history-dialog"), p => p.isOpen, p => p.onClose());
const GameScriptDialog = loadOnOpen(() => import("./game-script-dialog"), () => store.showGameScript, () => toggleGameScript(false));
const NewGameDialog = loadOnOpen(() => import("./new-game-dialog"), () => showNewGame(), () => setShowNewGame(false));
const NewAnimationDialog = loadOnOpen(() => import("./new-animation-dialog"), () => showNewAnimation(), () => setShowNewAnimation(false));
const MyGamesDialog = loadOnOpen(() => import("./my-games-dialog"), () => showMyGames(), () => setShowMyGames(false));
const DrawingsGalleryDialog = loadOnOpen(() => import("./drawings-gallery-dialog"), () => showDrawingsGallery(), () => setShowDrawingsGallery(false));
import { showNewGame, setShowNewGame } from "./new-game-signal";
import { showNewAnimation, setShowNewAnimation } from "./new-animation-signal";
import { showMyGames, setShowMyGames } from "./my-games-signal";
import { showDrawingsGallery, setShowDrawingsGallery } from "./drawings-gallery-signal";
const CloudStorageDialogLazy = loadOnOpen<CloudStorageDialogProps>(() => import("./cloud-storage-dialog").then(m => ({ default: m.CloudStorageDialog })), p => p.isOpen, p => p.onClose());
const DSLImportDialog = loadOnOpen(() => import("./dsl-import-dialog"), p => p.isOpen, p => p.onClose());
const UnsavedChangesDialog = lazy(() => import("./unsaved-changes-dialog"));
const AIPromptDialog = loadOnOpen(() => import("./ai-prompt-dialog"), p => p.isOpen, p => p.onClose());
const AISlidesDialog = loadOnOpen(() => import("./ai-slides-dialog"), p => p.isOpen, p => p.onClose());
const AISettingsDialog = loadOnOpen(() => import("./ai-settings-dialog"), p => p.isOpen, p => p.onClose());
const RocketSettingsDialog = loadOnOpen(() => import("./rocket-settings-dialog"), p => p.isOpen, p => p.onClose());
const SettingsDialog = loadOnOpen(() => import("./settings-dialog"), p => p.isOpen, p => p.onClose());
import { showAISettings, setShowAISettings, showRocketSettings, setShowRocketSettings } from "./ai-settings-signals";
import { features } from "../config/features";
import { cloudStorageManager } from "../storage/cloud";
import type { CloudFileInfo } from "../storage/cloud/types";
import type { CloudStorageDialogProps } from "./cloud-storage-dialog";
import { migrateToSlideFormat, isSlideDocument, DocumentTooNewError } from "../utils/migration";
import { buildSlideDocument } from "../utils/document-io";
import { isPagedDocType } from "../types/slide-types";
import DesignSizeDialog from "./design-size-dialog";
import { openAddPages } from "./add-pages-dialog";
import { removePages } from "../store/pages";
import type { Template } from "../types/template-types";
import { loadAPI, withAPI } from "../api-loader";
import { loadRocketConfig, hasRocketConfig, rocketLogin, rocketEnsureApp, rocketImportSchema } from "../ai/rocket-settings";
import "./menu.css";

// Exported signals for App.tsx integration
export const [drawingId, setDrawingId] = createSignal('Untitled');
export const [isDialogOpen, setIsDialogOpen] = createSignal(false);
export const [isSaveOpen, setIsSaveOpen] = createSignal(false);
export const [isLoadExportOpen, setIsLoadExportOpen] = createSignal(false);
export const [loadExportInitialTab, setLoadExportInitialTab] = createSignal<'load' | 'save'>('load');
export const [showHelp, setShowHelp] = createSignal(false);
export const [showSettings, setShowSettings] = createSignal(false);
export const [isCloudDialogOpen, setIsCloudDialogOpen] = createSignal(false);
export const [cloudDialogMode, setCloudDialogMode] = createSignal<'save' | 'load'>('load');
export const [isDSLImportOpen, setIsDSLImportOpen] = createSignal(false);
export const [dslImportInitialText, setDslImportInitialText] = createSignal('');
export const [isAIPromptOpen, setIsAIPromptOpen] = createSignal(false);
export const [isAISlidesOpen, setIsAISlidesOpen] = createSignal(false);
export const [isUnsavedDialogOpen, setIsUnsavedDialogOpen] = createSignal(false);

// Pending action to execute after save/discard in unsaved changes dialog
let pendingUnsavedAction: (() => void) | null = null;

// Exported handlers for App.tsx integration
export type SaveIntent = 'workspace' | 'disk' | 'disk-json' | 'gallery';
let sharedSetSaveIntent: (intent: SaveIntent) => void = () => { };
export const handleSaveRequest = (intent: SaveIntent) => {
    if (typeof sharedSetSaveIntent === 'function') {
        sharedSetSaveIntent(intent);
        setIsSaveOpen(true);
    }
};

/**
 * One-click "Save to My Drawings" — snapshots the live canvas into the local
 * gallery (updates the open entry, or creates one). Shared by the menu item,
 * Ctrl/Cmd+S, and the command palette. Lazy-imports the store so nothing heavy
 * loads until the user actually saves.
 */
/**
 * True while the document has never been given a real name. 'Untitled' is the
 * placeholder `drawingId` starts at and what `handleNew` resets to, so it means
 * "unnamed", not "a drawing the user decided to call Untitled".
 */
const isUnnamedDrawing = () => {
    const n = drawingId().trim();
    return n === '' || n.toLowerCase() === 'untitled';
};

export const quickSaveToGallery = async () => {
    if (store.elements.length === 0) { showToast('Nothing on the canvas to save yet', 'info'); return; }
    // An unnamed drawing gets the Save dialog rather than being filed away as
    // "Untitled" — a name the user never chose and which every other unnamed
    // drawing would collide with in the gallery. Once named, later Ctrl+S saves
    // silently over that name and never asks again.
    if (isUnnamedDrawing()) { handleSaveRequest('gallery'); return; }
    try {
        const m = await import('../storage/drawings-store');
        const meta = await m.saveCurrentToGallery();
        showToast(`Saved “${meta.name}” to My Drawings`, 'success');
    } catch (e) {
        console.error('[menu] quick save failed:', e);
        // Be specific when the browser refused local storage: "could not save" reads
        // as a transient glitch, and the user carries on drawing over unsaved work.
        showToast((e as Error)?.name === 'StorageUnavailableError'
            ? 'Could not save — the browser blocked local storage. Close other Yappy tabs and reload, then export your work to a file.'
            : 'Could not save to My Drawings', 'error', 8000);
    }
};

/**
 * Do something that replaces the document. The one on the canvas is kept in My Drawings first;
 * only if that fails is the user asked what to do with it.
 */
export const replaceCanvas = async (action: () => unknown) => {
    try {
        // In VS Code the file is the document, and there is no My Drawings.
        if (!isVSCode()) await keepCurrentDrawing();
        else if (store.isDirty) throw new Error('unsaved');
    } catch {
        pendingUnsavedAction = () => { void action(); };
        setIsUnsavedDialogOpen(true);
        return;
    }
    await action();
};

export const handleNew = (docType: import('../types/slide-types').DocType = 'slides', pageSize?: { width: number, height: number }, after?: () => void, anim?: { fps?: number, frameCount?: number }) => {
    const proceed = () => {
        resetToNewDocument(docType, pageSize, anim);
        setDrawingId('Untitled');
        after?.();
    };

    void replaceCanvas(proceed);
};

const Menu: Component = () => {
    const [isMenuOpen, setIsMenuOpen] = createSignal(false);
    /**
     * PHONE, not "mobile". This gates the top bar's icon clusters (view controls, palette,
     * theme) — collapse them into the hamburger and they cost an extra tap.
     *
     * It was `<= 768`, which is *exactly* an iPad portrait: a tablet got the desktop tool
     * column but the phone top bar, and once Pan / Commands / Vector Tools / Shape Builder
     * moved out of that column they were reachable only through the menu on the one device
     * where the toolbar is driven by touch. Every iPad — mini (744) through Pro (1024) — is
     * now on the full bar.
     *
     * The number is `TOPBAR_FULL_MIN_WIDTH`, not `PHONE_MAX_WIDTH`: the bar is a `nowrap`
     * flex row with `overflow: visible`, so anything that doesn't fit is *clipped*, not
     * scrollable. Measured, the full row needs 628px, and at 601 the theme toggle hung 14px
     * off the right edge. 700 keeps a margin for a longer document title and leaves the
     * awkward 601-699 band on the collapsed menu.
     */
    const [isMobile, setIsMobile] = createSignal(window.innerWidth < TOPBAR_FULL_MIN_WIDTH);
    const [isUtilityMenuOpen, setIsUtilityMenuOpen] = createSignal(false);
    let fileInputRef: HTMLInputElement | undefined;

    const [saveIntent, setSaveIntent] = createSignal<SaveIntent>('workspace');
    sharedSetSaveIntent = setSaveIntent;
    const [isTemplateBrowserOpen, setIsTemplateBrowserOpen] = createSignal(false);
    const [isDesignSizeOpen, setIsDesignSizeOpen] = createSignal(false);
    const [isMagicResizeOpen, setIsMagicResizeOpen] = createSignal(false);
    const [isVersionHistoryOpen, setIsVersionHistoryOpen] = createSignal(false);
    const [gameMenuOpen, setGameMenuOpen] = createSignal(false);
    const [aiMenuOpen, setAiMenuOpen] = createSignal(false);
    // Collapsible main-menu sections — keep the dropdown compact (Canva-style).
    // New/Create defaults open (primary actions); the rest default collapsed.
    const [newMenuOpen, setNewMenuOpen] = createSignal(true);
    const [fileMenuOpen, setFileMenuOpen] = createSignal(true);
    const [panelsMenuOpen, setPanelsMenuOpen] = createSignal(false);
    const [toolbarsMenuOpen, setToolbarsMenuOpen] = createSignal(false);
    const [settingsMenuOpen, setSettingsMenuOpen] = createSignal(false);

    const handleUnsavedCancel = () => {
        pendingUnsavedAction = null;
        setIsUnsavedDialogOpen(false);
    };

    const handleUnsavedDiscard = () => {
        const action = pendingUnsavedAction;
        pendingUnsavedAction = null;
        setIsUnsavedDialogOpen(false);
        if (action) action();
    };

    const handleUnsavedSave = () => {
        // Close unsaved dialog, open the standard export/save dialog.
        // The pending action will execute after the user completes the save.
        setIsUnsavedDialogOpen(false);
        setLoadExportInitialTab('save');
        setIsLoadExportOpen(true);
    };
    const [isPalettePickerOpen, setIsPalettePickerOpen] = createSignal(isPalettePinned());
    let palettePickerRef: HTMLDivElement | undefined;

    createEffect(() => {
        // Pinned palettes ignore outside clicks; Esc still closes (see keydown handler below).
        if (isPalettePickerOpen() && palettePickerRef && !isPalettePinned()) {
            clickOutside(palettePickerRef, () => () => setIsPalettePickerOpen(false));
        }
    });

    const onPaletteEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && isPalettePickerOpen()) {
            setIsPalettePickerOpen(false);
        }
    };
    onMount(() => document.addEventListener('keydown', onPaletteEscape));
    onCleanup(() => document.removeEventListener('keydown', onPaletteEscape));

    (window as any).triggerImageUpload = () => fileInputRef?.click();


    const performSave = async (filename: string) => {
        try {
            showToast('Saving...', 'loading', 0);
            setDrawingId(filename);

            // Gallery saves go through the drawings store, which snapshots the
            // live editor itself (thumbnail, active-entry tracking, index) —
            // building a SlideDocument here would duplicate that work and skip
            // the parts only it does.
            if (saveIntent() === 'gallery') {
                const m = await import('../storage/drawings-store');
                const meta = await m.saveCurrentToGallery({ name: filename });
                showToast(`Saved “${meta.name}” to My Drawings`, 'success');
                return;
            }

            // The one document builder (syncs the active slide first).
            const slideDoc = buildSlideDocument(filename);
            const baseFilename = filename.replace(/\.(json|yappy)$/i, '');

            if (saveIntent() === 'workspace') {
                if (!features.enableWorkspacePersistence) {
                    showToast('Workspace saving is disabled', 'error');
                    return;
                }
                await storage.saveDrawing(filename, slideDoc);
                clearAutoSave();
                void import('../storage/doc-thumbnails').then(m => m.setDocThumbnail(filename));
                showToast(`Drawing saved successfully!`, 'success');
            } else {
                const jsonString = JSON.stringify(slideDoc, null, 2);

                let blob: Blob;
                let fileNameWithExt: string;
                let mimeType: string;

                if (saveIntent() === 'disk-json') {
                    // Save as uncompressed JSON
                    blob = new Blob([jsonString], { type: 'application/json' });
                    fileNameWithExt = `${baseFilename}.json`;
                    mimeType = 'application/json';
                } else {
                    // Compress using GZIP (.yappy)
                    const stream = new Blob([jsonString]).stream().pipeThrough(new CompressionStream('gzip'));
                    const compressedResponse = new Response(stream);
                    blob = await compressedResponse.blob();
                    fileNameWithExt = `${baseFilename}.yappy`;
                    mimeType = 'application/octet-stream';
                }

                // For sharing, we might need a file object
                // Note: .yappy mime type is technically application/octet-stream or application/gzip
                // but let's stick to generic binary for now or custom
                const file = new File([blob], fileNameWithExt, { type: mimeType });
                const saveOpts: { description: string; accept: Record<string, string[]> } = saveIntent() === 'disk-json'
                    ? { description: 'Yappy drawing (JSON)', accept: { 'application/json': ['.json'] } }
                    : { description: 'Yappy drawing', accept: { 'application/octet-stream': ['.yappy'] } };

                // Where the browser has a real Save dialog (Chrome, Edge, the desktop build), use it:
                // you choose the name and the folder, as every export already does (save-file.ts).
                // Saving a drawing used to skip it and land in Downloads under a fixed name
                // (Anshika's review, Phase 5). Cancel in the dialog saves nothing.
                if (canPickSaveLocation()) {
                    const saved = await saveBlob(blob, fileNameWithExt, saveOpts);
                    if (saved) { clearAutoSave(); showToast(`Saved as ${fileNameWithExt}`, 'success'); }
                    else showToast('Save cancelled', 'info');
                    return;
                }

                // No Save dialog (Safari, Firefox, most phones): the share sheet is how a phone
                // saves to Files, so offer that first.
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                    try {
                        await navigator.share({
                            files: [file],
                            title: 'Yappy Drawing',
                            text: saveIntent() === 'disk-json' ? 'Save your drawing JSON' : 'Save your compressed drawing'
                        });
                        return;
                    } catch (err) {
                        if ((err as Error).name !== 'AbortError') {
                            console.error('Share failed:', err);
                        }
                    }
                }

                // Plain download. Through saveBlob so the object URL outlives the click: revoking it
                // synchronously, as this used to, can cancel the download before it starts.
                await saveBlob(blob, fileNameWithExt, saveOpts);
                clearAutoSave();
                showToast(`Saved as ${fileNameWithExt}`, 'success');
            }
        } catch (e) {
            console.error('Save failed:', e);
            showToast(`Failed to save: ${e instanceof Error ? e.message : String(e)}`, 'error');
        }
    };

    const handleLoad = async (id?: string) => {
        const targetId = id || drawingId();
        showToast('Loading...', 'loading', 0);
        try {
            const data = await storage.loadDrawing(targetId);
            if (data) {
                // Ensure data is in SlideDocument format (migrate if v2)
                const doc = isSlideDocument(data) ? data : migrateToSlideFormat(data);
                await replaceCanvas(() => {
                    loadDocument(doc);
                    setDrawingId(doc.metadata?.name || targetId);
                    showToast('Drawing loaded successfully', 'success');
                });
            } else {
                showToast('Drawing not found', 'error');
            }
        } catch (e) {
            console.error(e);
            showToast(e instanceof DocumentTooNewError ? e.message : 'Failed to load drawing', 'error');
        }
    };

    const handleResetView = () => {
        isPagedDocType(store.docType) ? zoomToFitSlide() : zoomToFit();
    };


    const loadTemplateAction = (template: Template) => {
        // DSL-based template: open import dialog with code pre-loaded
        if (template.dslContent) {
            setIsTemplateBrowserOpen(false);
            setDslImportInitialText(template.dslContent);
            setIsDSLImportOpen(true);
            return;
        }

        // User-saved template: restore the full document snapshot
        if ((template as any).doc?.version) {
            const snapshot = JSON.parse(JSON.stringify((template as any).doc));
            loadDocument(snapshot);
            setIsTemplateBrowserOpen(false);
            showToast(`"${template.metadata.name}" loaded`, 'success');
            return;
        }

        // Design template: fixed-size multi-page design document
        if ((template as any).pages?.length > 0 && (template as any).pageSize) {
            loadDesignTemplate(template as any);
            setIsTemplateBrowserOpen(false);
            showToast(`"${template.metadata.name}" loaded`, 'success');
            return;
        }

        // Presentation template: multi-slide deck
        if ((template as any).slides?.length > 0) {
            loadPresentationTemplate(template as any);
            setIsTemplateBrowserOpen(false);
            const slideCount = (template as any).slides.length;
            showToast(`"${template.metadata.name}" loaded — ${slideCount} slides`, 'success');
            return;
        }

        loadTemplate(template.data);
        setIsTemplateBrowserOpen(false);
        showToast(`Template "${template.metadata.name}" loaded`, 'success');
    };

    const handleTemplateSelect = (template: Template) => {
        void replaceCanvas(() => loadTemplateAction(template));
    };

    const handleOpenJson = async (e: Event) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (!file) return;

        // PowerPoint: opens as a new slides document.
        if (/\.(pptx|potx|ppsx)$/i.test(file.name)) {
            const { openPptxFile } = await import('../utils/pptx/import');
            await replaceCanvas(async () => {
                if (await openPptxFile(file)) setDrawingId(file.name.replace(/\.(pptx|potx|ppsx)$/i, ''));
            });
            setIsMenuOpen(false);
            (e.target as HTMLInputElement).value = '';
            return;
        }

        // Editable image (`.yappy.svg` / `.yappy.png`, or any SVG/PNG saved with the drawing
        // inside): open the drawing it carries. A plain image has none — say where it goes instead.
        if (/\.(svg|png)$/i.test(file.name)) {
            const bytes = new Uint8Array(await file.arrayBuffer());
            await replaceCanvas(async () => { try {
                const { openEditableImage } = await import('../utils/editable-image');
                if (!await openEditableImage(bytes)) {
                    showToast('That image has no YappyDraw drawing inside. To place it on the canvas, use the Insert Image tool.', 'error');
                } else {
                    setDrawingId(file.name.replace(/(\.yappy)?\.(svg|png)$/i, ''));
                    showToast('File loaded successfully', 'success');
                }
            } catch (err) {
                console.error(err);
                showToast(err instanceof DocumentTooNewError ? err.message : 'Failed to load file. It might be corrupted or invalid format.', 'error');
            } });
            setIsMenuOpen(false);
            (e.target as HTMLInputElement).value = '';
            return;
        }

        try {
            showToast('Loading file...', 'loading', 0);
            let jsonString: string;

            // Try to decompress if extension is .yappy OR detection fails
            if (file.name.endsWith('.yappy') || file.type === 'application/gzip' || file.type === 'application/x-gzip') {
                try {
                    const ds = new DecompressionStream('gzip');
                    const decompressedStream = file.stream().pipeThrough(ds);
                    const decompressedResponse = new Response(decompressedStream);
                    jsonString = await decompressedResponse.text();
                } catch (decompressErr) {
                    console.warn('Decompression failed, trying as plain text...', decompressErr);
                    jsonString = await file.text();
                }
            } else {
                jsonString = await file.text();
            }

            const json = JSON.parse(jsonString);

            // Excalidraw file → import its elements onto the current drawing (doesn't replace the doc).
            if (json?.type === 'excalidraw' || file.name.endsWith('.excalidraw')) {
                const ids = (await loadAPI()).importExcalidraw(json);
                showToast(ids.length ? `Imported ${ids.length} element${ids.length > 1 ? 's' : ''} from Excalidraw` : 'No importable elements in that Excalidraw file', ids.length ? 'success' : 'error');
                setIsMenuOpen(false);
                (e.target as HTMLInputElement).value = '';
                return;
            }

            // Ensure data is in SlideDocument format (migrate if v2)
            const doc = isSlideDocument(json) ? json : migrateToSlideFormat(json);
            await replaceCanvas(() => {
                loadDocument(doc);
                setDrawingId(file.name.replace(/\.(json|yappy)$/i, ''));
                showToast('File loaded successfully', 'success');
            });
        } catch (err) {
            console.error(err);
            showToast(err instanceof DocumentTooNewError ? err.message : 'Failed to load file. It might be corrupted or invalid format.', 'error');
        }

        setIsMenuOpen(false);
        (e.target as HTMLInputElement).value = '';
        (e.target as HTMLInputElement).value = '';
    };

    const handleLoadJsonText = async (jsonString: string) => {
        try {
            showToast('Loading JSON...', 'loading', 0);
            const json = JSON.parse(jsonString);
            const doc = isSlideDocument(json) ? json : migrateToSlideFormat(json);
            await replaceCanvas(() => {
                loadDocument(doc);
                setDrawingId(doc.metadata?.name || 'Pasted Sketch');
                showToast('JSON loaded successfully', 'success');
            });
        } catch (err) {
            console.error(err);
            showToast(err instanceof DocumentTooNewError ? err.message : 'Failed to load JSON. The data may be corrupted or in an invalid format.', 'error');
        }
        setIsLoadExportOpen(false);
        setIsMenuOpen(false);
    };

    const handleExportHtml = async () => {
        try {
            showToast('Generating HTML...', 'loading', 0);
        // Lazy: export-game pulls in assets/player-assets.ts, which embeds the whole
        // player bundle as a 2.4 MB string. Statically importing it here put that
        // string in the eager chunk for every cold load.
            const { exportSceneAsHtml } = await import('../utils/export-game');
            await exportSceneAsHtml(drawingId());
            showToast('HTML Exported successfully!', 'success');
            setIsLoadExportOpen(false);
        } catch (e) {
            console.error(e);
            showToast('Failed to export HTML', 'error');
        }
    };

    const handleExportExcalidraw = async () => {
        try {
            const { json, downgraded } = (await loadAPI()).exportExcalidraw();
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${drawingId()}.excalidraw`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            const note = downgraded ? ` (${downgraded} Yappy-only shape${downgraded > 1 ? 's' : ''} exported as outlines)` : '';
            showToast(`Exported to Excalidraw${note}`, 'success');
            setIsLoadExportOpen(false);
        } catch (e) {
            console.error(e);
            showToast('Failed to export to Excalidraw', 'error');
        }
    };

    const handleExportRocket = async () => {
        try {
            showToast('Generating Rocket schema...', 'loading', 0);
            saveActiveSlide();

            const result = (await loadAPI()).exportToRocket();

            if (!result.success) {
                const msg = result.errors?.map((e: any) => e.message).join(', ') || 'Export failed';
                showToast(msg, 'error');
                return;
            }

            const jsonString = JSON.stringify(result.schema, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${drawingId()}-rocket.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            const warnings = result.warnings?.length ? ` (${result.warnings.length} warning${result.warnings.length > 1 ? 's' : ''})` : '';
            showToast(`Rocket schema exported!${warnings}`, 'success');
            setIsLoadExportOpen(false);
        } catch (e) {
            console.error(e);
            showToast(`Rocket export failed: ${e instanceof Error ? e.message : String(e)}`, 'error');
        }
    };

    const handleDeployToRocket = async () => {
        try {
            // Check config — open settings dialog if unconfigured
            if (!hasRocketConfig()) {
                setIsLoadExportOpen(false);
                setShowRocketSettings(true);
                return;
            }

            showToast('Deploying to Rocket...', 'loading', 0);
            saveActiveSlide();

            const result = (await loadAPI()).exportToRocket();
            if (!result.success) {
                const msg = result.errors?.map((e: any) => e.message).join(', ') || 'Export failed';
                showToast(msg, 'error');
                return;
            }

            const config = loadRocketConfig();
            const loginResult = await rocketLogin(config);
            if (!loginResult.success || !loginResult.accessToken) {
                showToast(`Rocket login failed: ${loginResult.error}`, 'error');
                return;
            }

            const token = loginResult.accessToken;
            await rocketEnsureApp(config, token);

            const importResult = await rocketImportSchema(config, token, result.schema!);
            if (!importResult.success) {
                showToast(`Import failed: ${importResult.error}`, 'error');
                return;
            }

            showToast(`Deployed to Rocket app "${config.appName}"!`, 'success');
            setIsLoadExportOpen(false);
        } catch (e) {
            console.error(e);
            showToast(`Deploy failed: ${e instanceof Error ? e.message : String(e)}`, 'error');
        }
    };

    /* The header clusters used to be draggable pills floating over the canvas, each carrying
       its own x/y offset, drag handle and window-level mousemove/mouseup listeners. The top bar
       is a real docked region now, so they are laid out BY the bar (flex slots) and there is
       nothing left to drag — the whole leftPos/rightPos drag rig is gone. */

    onMount(() => {
        const handleResize = () => setIsMobile(window.innerWidth < TOPBAR_FULL_MIN_WIDTH);
        window.addEventListener('resize', handleResize);

        onCleanup(() => {
            window.removeEventListener('resize', handleResize);
        });

        const params = new URLSearchParams(window.location.search);
        // Not in VS Code: its webview URL carries its own `?id=<webview uuid>`, which this would
        // read as a workspace drawing to fetch (a 401 from /api/drawings on every open).
        const id = isVSCode() ? null : params.get('id');
        if (id) {
            setDrawingId(id);
            handleLoad(id);
        }
    });

    return (
        <>
            <Show when={isMenuOpen() || isUtilityMenuOpen()}>
                <div class="menu-backdrop" onClick={(e) => { if (e.target === e.currentTarget && !window.getSelection()?.toString()) { setIsMenuOpen(false); setIsUtilityMenuOpen(false); } }}></div>
            </Show>

            <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept=".json,.yappy,.svg,.png,.excalidraw,.pptx,.potx,.ppsx"
                onChange={handleOpenJson}
            />

            <Suspense fallback={null}>
                <FileOpenDialog
                    isOpen={isDialogOpen()}
                    onClose={() => setIsDialogOpen(false)}
                    onSelect={(id) => {
                        handleLoad(id);
                        setIsDialogOpen(false);
                    }}
                />

                <ExportDialog
                    isOpen={store.showExportDialog}
                    onClose={() => setIsExportOpen(false)}
                />

                <SaveDialog
                    isOpen={isSaveOpen()}
                    onClose={() => setIsSaveOpen(false)}
                    onSave={performSave}
                    initialFilename={drawingId()}
                />

                <HelpDialog isOpen={showHelp()} onClose={() => setShowHelp(false)} />
                <SettingsDialog isOpen={showSettings()} onClose={() => setShowSettings(false)} />

                <LoadExportDialog
                    isOpen={isLoadExportOpen()}
                    initialTab={loadExportInitialTab()}
                    onClose={() => setIsLoadExportOpen(false)}
                    onLoadDisk={() => { setIsLoadExportOpen(false); fileInputRef?.click(); }}
                    onLoadJson={handleLoadJsonText}
                    onSaveDisk={() => { setIsLoadExportOpen(false); handleSaveRequest('disk'); }}
                    onSaveDiskJson={() => { setIsLoadExportOpen(false); handleSaveRequest('disk-json'); }}
                    onExportImage={() => { setIsLoadExportOpen(false); setIsExportOpen(true); }}
                    onExportHtml={handleExportHtml}
                    onExportExcalidraw={handleExportExcalidraw}
                    onExportRocket={handleExportRocket}
                    onDeployRocket={handleDeployToRocket}
                    onLoadCloud={() => { setIsLoadExportOpen(false); setCloudDialogMode('load'); setIsCloudDialogOpen(true); }}
                    onSaveCloud={() => { setIsLoadExportOpen(false); setCloudDialogMode('save'); setIsCloudDialogOpen(true); }}
                />

                <CloudStorageDialogLazy
                    isOpen={isCloudDialogOpen()}
                    mode={cloudDialogMode()}
                    onClose={() => setIsCloudDialogOpen(false)}
                    currentFileName={drawingId()}
                    onLoad={async (fileId: string) => {
                        setIsCloudDialogOpen(false);
                        showToast('Loading from Google Drive...', 'loading', 0);
                        try {
                            const doc = await cloudStorageManager.load(fileId);
                            await replaceCanvas(() => {
                                loadDocument(doc);
                                setDrawingId(doc.metadata?.name || 'Untitled');
                                showToast('Loaded from Google Drive', 'success');
                            });
                        } catch (e: any) {
                            showToast(e.message || 'Failed to load from Google Drive', 'error');
                        }
                    }}
                    onSaveComplete={(fileInfo: CloudFileInfo) => {
                        setDrawingId(fileInfo.name);
                    }}
                />

                <TemplateBrowser
                    isOpen={isTemplateBrowserOpen()}
                    onClose={() => setIsTemplateBrowserOpen(false)}
                    onSelectTemplate={handleTemplateSelect}
                    // Fresh from New Design this just re-makes the empty page; opened later on a
                    // document with work in it, handleNew asks about unsaved changes first.
                    onBlank={(size) => handleNew('design', size)}
                />

                <DesignSizeDialog
                    isOpen={isDesignSizeOpen()}
                    onClose={() => setIsDesignSizeOpen(false)}
                    onPick={(size) => handleNew('design', size, () => setIsTemplateBrowserOpen(true))}
                />

                <VersionHistoryDialog
                    isOpen={isVersionHistoryOpen()}
                    onClose={() => setIsVersionHistoryOpen(false)}
                />

                <GameScriptDialog />

                <NewGameDialog />

                <NewAnimationDialog />

                <MyGamesDialog />

                <DrawingsGalleryDialog />

                <DesignSizeDialog
                    title="Magic Resize"
                    isOpen={isMagicResizeOpen()}
                    onClose={() => setIsMagicResizeOpen(false)}
                    onPick={(size) => {
                        import('../utils/magic-resize').then(m => {
                            const ok = m.magicResize(size.width, size.height);
                            showToast(ok ? `Resized to ${size.width}×${size.height}` : 'Magic Resize needs a paged document', ok ? 'success' : 'error');
                        });
                    }}
                />

                <DSLImportDialog
                    isOpen={isDSLImportOpen()}
                    onClose={() => { setIsDSLImportOpen(false); setDslImportInitialText(''); }}
                    initialText={dslImportInitialText()}
                />

                <AIPromptDialog
                    isOpen={isAIPromptOpen()}
                    onClose={() => setIsAIPromptOpen(false)}
                />
                <AISlidesDialog
                    isOpen={isAISlidesOpen()}
                    onClose={() => setIsAISlidesOpen(false)}
                />
                <AISettingsDialog
                    isOpen={showAISettings()}
                    onClose={() => setShowAISettings(false)}
                />
                <Show when={features.enableRocketExport}>
                    <RocketSettingsDialog
                        isOpen={showRocketSettings()}
                        onClose={() => setShowRocketSettings(false)}
                    />
                </Show>

                <UnsavedChangesDialog
                    isOpen={isUnsavedDialogOpen()}
                    onCancel={handleUnsavedCancel}
                    onDiscard={handleUnsavedDiscard}
                    onSave={handleUnsavedSave}
                />
            </Suspense>

            {/* ── The shell top bar ────────────────────────────────────────────────────
                A real header region, not a strip of pills floating over the drawing: the bar
                is the element, and the logo/menu, the contextual tool options and the
                view controls are its three flex slots. Each cluster used to be its own
                `position: fixed` overlay with a hand-tuned `top`/`right` (and a drag offset
                on top of that), which is why they needed --dock-right arithmetic to dodge the
                Properties panel and why they fell UNDER the bar's own background.

                Menu's dialogs deliberately stay OUTSIDE this element — nesting them would trap
                every one of them in the bar's stacking context. */}
            <Show when={!store.zenMode}>
                <div class="shell-topbar">
                    <div class="topbar-slot topbar-left">
                        <div class="menu-container" style={{ position: 'relative' }}>
                            <div class="text-logo" title="YappyDraw — beta">
                                <YappyLogoMark class="text-logo-mark" />
                                <span class="text-logo-name"><span class="text-logo-yappy">Yappy</span><span class="text-logo-draw">Draw</span></span>
                                <span class="beta-badge" title="YappyDraw is in beta — expect rapid changes">Beta</span>
                            </div>
                            <button class={`menu-btn ${isMenuOpen() ? 'active' : ''}`} title="Menu" onClick={() => setIsMenuOpen(!isMenuOpen())}>
                                <MenuIcon size={18} />
                            </button>

                            <Show when={isMenuOpen()}>
                                <div class="menu-dropdown">
                                    {/* New/Create tools grouped into one collapsible section. */}
                                    <button class="menu-item menu-group" classList={{ expanded: newMenuOpen() }} onClick={() => setNewMenuOpen(o => !o)}>
                                        <FilePlus size={16} />
                                        <span class="label">{t('menu.new')}</span>
                                        <ChevronDown size={14} class="menu-group-chevron" />
                                    </button>
                                    <Show when={newMenuOpen()}>
                                    <button class="menu-item" onClick={() => { handleNew('infinite'); setIsMenuOpen(false); }}>
                                        <Maximize size={16} />
                                        <span class="label">{t('menu.newInfinite')}</span>
                                    </button>
                                    <button class="menu-item" onClick={() => { handleNew('slides'); setIsMenuOpen(false); }}>
                                        <FilePlus size={16} />
                                        <span class="label">{t('menu.newPresentation')}</span>
                                    </button>
                                    <button class="menu-item" onClick={() => { setIsDesignSizeOpen(true); setIsMenuOpen(false); }}>
                                        <Layout size={16} />
                                        <span class="label">{t('menu.newDesign')}</span>
                                    </button>
                                    <button class="menu-item" onClick={() => { setShowNewAnimation(true); setIsMenuOpen(false); }}>
                                        <Clapperboard size={16} />
                                        <span class="label">{t('menu.newAnimation')}</span>
                                    </button>
                                    <button class="menu-item" onClick={() => { withAPI(api => api.createMindMap()); setIsMenuOpen(false); }}>
                                        <Network size={16} />
                                        <span class="label">{t('menu.newMindMap')}</span>
                                    </button>
                                    <button class="menu-item menu-sub" onClick={() => {
                                        withAPI(api => api.createMindMap({
                                            title: 'Home', direction: 'vertical-down',
                                            branches: [
                                                { label: 'About' },
                                                { label: 'Products', children: ['Product A', 'Product B'] },
                                                { label: 'Blog', children: ['Posts'] },
                                                { label: 'Contact' },
                                            ],
                                        }));
                                        setIsMenuOpen(false);
                                    }}>
                                        <Network size={15} />
                                        <span class="label">{t('menu.sitemap')}</span>
                                    </button>
                                    <button class="menu-item menu-sub" onClick={() => {
                                        withAPI(api => api.createMindMap({
                                            title: 'Brainstorm', direction: 'radial',
                                            branches: [
                                                { label: 'Ocean' }, { label: 'Mountain' }, { label: 'Journey' },
                                                { label: 'Spark' }, { label: 'Rhythm' }, { label: 'Garden' },
                                            ],
                                        }));
                                        setIsMenuOpen(false);
                                    }}>
                                        <Sparkles size={15} />
                                        <span class="label">{t('menu.randomWords')}</span>
                                    </button>
                                    <Show when={store.docType === 'infinite'}>
                                        <button class="menu-item" onClick={() => { openAddPages(); setIsMenuOpen(false); }}>
                                            <Files size={16} />
                                            <span class="label">{t('menu.addPages')}</span>
                                        </button>
                                    </Show>
                                    <Show when={store.docType === 'design'}>
                                        <button class="menu-item" onClick={() => { removePages(); setIsMenuOpen(false); }}>
                                            <Files size={16} />
                                            <span class="label">{t('menu.removePages')}</span>
                                        </button>
                                    </Show>
                                    <Show when={isPagedDocType(store.docType)}>
                                        <button class="menu-item" onClick={() => { setIsMagicResizeOpen(true); setIsMenuOpen(false); }}>
                                            <Maximize size={16} />
                                            <span class="label">{t('menu.magicResize')}</span>
                                        </button>
                                    </Show>
                                    <button class="menu-item" onClick={() => { setIsTemplateBrowserOpen(true); setIsMenuOpen(false); }}>
                                        <Layout size={16} />
                                        <span class="label">{t('menu.templates')}</span>
                                    </button>
                                    {/* Text-diagram import is parked behind Dev Mode while it is fixed. */}
                                    <Show when={isDevMode()}>
                                        <button class="menu-item" onClick={() => { setIsDSLImportOpen(true); setIsMenuOpen(false); }}>
                                            <FileText size={16} />
                                            <span class="label">{t('menu.importFromText')}</span>
                                            <div class="menu-item-right">
                                                <span class="shortcut">Ctrl+Shift+I</span>
                                            </div>
                                        </button>
                                    </Show>
                                    </Show>
                                    {/* Doodle generator — top level so it shows without expanding a group; Dev Mode only
                                        while the generator set is built out. */}
                                    <Show when={isDevMode()}>
                                        <div class="menu-item" data-menu="doodle" onClick={() => { openDoodleDialog(); setIsMenuOpen(false); }}>
                                            <Waves size={16} />
                                            <span class="label">{t('menu.doodleGenerator')}</span>
                                        </div>
                                    </Show>
                                    <div class="menu-separator"></div>
                                    {/* File tools (open / save / export / history / time-lapse) — placed right
                                        after New so document I/O sits together at the top. */}
                                    <button class="menu-item menu-group" classList={{ expanded: fileMenuOpen() }} onClick={() => setFileMenuOpen(o => !o)}>
                                        <FolderOpen size={16} />
                                        <span class="label">{t('menu.file')}</span>
                                        <ChevronDown size={14} class="menu-group-chevron" />
                                    </button>
                                    <Show when={fileMenuOpen()}>
                                    <button class="menu-item" onClick={() => { setLoadExportInitialTab('load'); setIsLoadExportOpen(true); setIsMenuOpen(false); }}>
                                        <FolderOpen size={16} />
                                        <span class="label">{t('menu.loadSketch')}</span>
                                        <div class="menu-item-right">
                                            <span class="shortcut">Ctrl+Alt+O</span>
                                        </div>
                                    </button>
                                    <button class="menu-item" onClick={() => { setLoadExportInitialTab('save'); setIsLoadExportOpen(true); setIsMenuOpen(false); }}>
                                        <Download size={16} />
                                        <span class="label">{t('menu.exportSave')}</span>
                                        <div class="menu-item-right">
                                            <span class="shortcut">Ctrl+Alt+S</span>
                                        </div>
                                    </button>
                                    <button class="menu-item" onClick={() => { setIsExportOpen(true); setIsMenuOpen(false); }}>
                                        <Video size={16} />
                                        <span class="label">{t('menu.export')}</span>
                                        <div class="menu-item-right">
                                            <span class="shortcut">Ctrl+Shift+E</span>
                                        </div>
                                    </button>
                                    <button class="menu-item" onClick={() => { pickTinyflyFile(); setIsMenuOpen(false); }}>
                                        <Clapperboard size={16} />
                                        <span class="label">{t('menu.importTinyfly')}</span>
                                    </button>
                                    <button class="menu-item" onClick={() => { void quickSaveToGallery(); setIsMenuOpen(false); }}>
                                        <FolderOpen size={16} />
                                        <span class="label">{t('menu.saveToMyDrawings')}</span>
                                        <div class="menu-item-right">
                                            <span class="shortcut">Ctrl+S</span>
                                        </div>
                                    </button>
                                    <button class="menu-item" onClick={() => { setShowDrawingsGallery(true); setIsMenuOpen(false); }}>
                                        <FolderOpen size={16} />
                                        <span class="label">{t('menu.myDrawings')}</span>
                                    </button>
                                    <button class="menu-item" onClick={() => { setIsVersionHistoryOpen(true); setIsMenuOpen(false); }}>
                                        <History size={16} />
                                        <span class="label">{t('menu.versionHistory')}</span>
                                    </button>
                                    <div class="menu-item" onClick={() => { toggleTimelapse(); setIsMenuOpen(false); }}>
                                        <Film size={16} />
                                        <span class="label">{store.timelapseRecording ? 'Stop Time-lapse' : 'Record Time-lapse'}</span>
                                        <div class="menu-item-right">
                                            <Show when={store.timelapseRecording}><Check size={14} class="check-icon" /></Show>
                                            <span class="shortcut">Ctrl+Shift+T</span>
                                        </div>
                                    </div>
                                    <button class="menu-item" disabled={!store.activeTimelapseId || store.timelapseRecording} onClick={() => { setTimelapsePlayerOpen(true); setIsMenuOpen(false); }}>
                                        <CirclePlay size={16} />
                                        <span class="label">{t('menu.playTimelapse')}</span>
                                    </button>
                                    </Show>
                                    <div class="menu-separator"></div>
                                    {/* AI tools grouped into one collapsible section (mirrors the Game group). */}
                                    <button class="menu-item menu-group" classList={{ expanded: aiMenuOpen() }} onClick={() => setAiMenuOpen(o => !o)}>
                                        <Sparkles size={16} />
                                        <span class="label">{t('menu.ai')}</span>
                                        <ChevronDown size={14} class="menu-group-chevron" />
                                    </button>
                                    <Show when={aiMenuOpen()}>
                                        <button class="menu-item menu-sub" onClick={() => { setIsAIPromptOpen(true); setIsMenuOpen(false); }}>
                                            <Sparkles size={15} />
                                            <span class="label">{t('menu.aiDrawing')}</span>
                                            <div class="menu-item-right">
                                                <span class="shortcut">Ctrl+Shift+A</span>
                                            </div>
                                        </button>
                                        <button class="menu-item menu-sub" onClick={() => { setIsAISlidesOpen(true); setIsMenuOpen(false); }}>
                                            <Sparkles size={15} />
                                            <span class="label">{t('menu.aiPresentation')}</span>
                                        </button>
                                        <button class="menu-item menu-sub" onClick={() => {
                                            setIsMenuOpen(false);
                                            const brief = prompt('Describe the design (e.g. "sale poster for a coffee shop, warm tones"):');
                                            if (brief) import('../ai/design-generator').then(m => m.generateDesign(brief));
                                        }}>
                                            <Sparkles size={15} />
                                            <span class="label">{t('menu.aiDesign')}</span>
                                        </button>
                                        <button class="menu-item menu-sub" onClick={() => {
                                            setIsMenuOpen(false);
                                            const imgPrompt = prompt('Describe the image to generate:');
                                            if (imgPrompt) import('../ai/canva-ai').then(m => m.generateImage(imgPrompt));
                                        }}>
                                            <Sparkles size={15} />
                                            <span class="label">{t('menu.aiImage')}</span>
                                        </button>
                                    </Show>
                                    {/* The Game builder is still being built, so it lives behind Dev Mode
                                        (Settings -> General -> Dev Mode). The separator is inside the gate too —
                                        otherwise turning the group off leaves two rules stacked together. */}
                                    <Show when={isDevMode()}>
                                    <div class="menu-separator"></div>
                                    <button class="menu-item menu-group" classList={{ expanded: gameMenuOpen() }} onClick={() => setGameMenuOpen(o => !o)}>
                                        <Gamepad2 size={16} />
                                        <span class="label">{t('menu.game')}</span>
                                        <ChevronDown size={14} class="menu-group-chevron" />
                                    </button>
                                    <Show when={gameMenuOpen()}>
                                        <button class="menu-item menu-sub" onClick={() => { setShowNewGame(true); setIsMenuOpen(false); }}>
                                            <FilePlus size={15} />
                                            <span class="label">{t('menu.newGame')}</span>
                                        </button>
                                        <button class="menu-item menu-sub" onClick={() => { setShowMyGames(true); setIsMenuOpen(false); }}>
                                            <Gamepad2 size={15} />
                                            <span class="label">{t('menu.myGames')}</span>
                                        </button>
                                        <button class="menu-item menu-sub" onClick={() => { toggleBehaviorsPanel(true); setIsMenuOpen(false); }}>
                                            <Gamepad2 size={15} />
                                            <span class="label">{t('menu.build')}</span>
                                        </button>
                                        <button class="menu-item menu-sub" onClick={() => { toggleGameGraph(true); setIsMenuOpen(false); }}>
                                            <Grid2x2 size={15} />
                                            <span class="label">{t('menu.nodeGraph')}</span>
                                        </button>
                                        <button class="menu-item menu-sub" onClick={() => { toggleBlueprint(true); setIsMenuOpen(false); }}>
                                            <Workflow size={15} />
                                            <span class="label">{t('menu.blueprint')}</span>
                                        </button>
                                        <Show when={store.sceneBehaviors?.length || store.elements.some(e => e.behaviors?.length) || (store.blueprints && Object.keys(store.blueprints).length) || store.gameScript?.trim()}>
                                            <button class="menu-item menu-sub" onClick={() => {
                                                setIsMenuOpen(false);
                                                Promise.all([import('../game/behaviors-to-script'), import('../game/game-runtime')]).then(([g, r]) => {
                                                    const script = g.effectiveGameScript(store.elements, store.sceneBehaviors ?? [], store.gameScript, store.gameVars ?? [], store.blueprints, store.gameAuthoringMode);
                                                    if (script) r.startGame(script);
                                                });
                                            }}>
                                                <CirclePlay size={15} />
                                                <span class="label">{t('menu.playGame')}</span>
                                            </button>
                                        </Show>
                                        <button class="menu-item menu-sub" onClick={() => { toggleGameScript(true); setIsMenuOpen(false); }}>
                                            <Code size={15} />
                                            <span class="label">{t('menu.code')}</span>
                                        </button>
                                    </Show>
                                    </Show>
                                    <div class="menu-separator"></div>
                                    <button class="menu-item menu-group" classList={{ expanded: panelsMenuOpen() }} onClick={() => setPanelsMenuOpen(o => !o)}>
                                        <Layout size={16} />
                                        <span class="label">{t('menu.panels')}</span>
                                        <ChevronDown size={14} class="menu-group-chevron" />
                                    </button>
                                    <Show when={panelsMenuOpen()}>
                                    <div class="menu-item" onClick={() => { togglePropertyPanel(); setIsMenuOpen(false); }}>
                                        <Layout size={16} />
                                        <span class="label">{t('menu.propertiesPanel')}</span>
                                        <div class="menu-item-right">
                                            <Show when={isPanelOpen('properties')}><Check size={14} class="check-icon" /></Show>
                                            <span class="shortcut">Alt+Enter</span>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { toggleLayerPanel(); setIsMenuOpen(false); }}>
                                        <Layers size={16} />
                                        <span class="label">{t('menu.layersPanel')}</span>
                                        <div class="menu-item-right">
                                            <Show when={isPanelOpen('layers')}><Check size={14} class="check-icon" /></Show>
                                            <span class="shortcut">Alt+L</span>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { toggleSymbolsPanel(); setIsMenuOpen(false); }}>
                                        <ComponentIcon size={16} />
                                        <span class="label">{t('menu.symbolsPanel')}</span>
                                        <div class="menu-item-right">
                                            <Show when={isPanelOpen('symbols')}><Check size={14} class="check-icon" /></Show>
                                            <span class="shortcut">Alt+B</span>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { toggleHistoryPanel(); setIsMenuOpen(false); }}>
                                        <History size={16} />
                                        <span class="label">{t('menu.historyPanel')}</span>
                                        <div class="menu-item-right">
                                            <Show when={isPanelOpen('history')}><Check size={14} class="check-icon" /></Show>
                                            <span class="shortcut">Alt+H</span>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { toggleGraphicStylesPanel(); setIsMenuOpen(false); }}>
                                        <Palette size={16} />
                                        <span class="label">{t('menu.graphicStyles')}</span>
                                        <div class="menu-item-right">
                                            <Show when={isPanelOpen('graphicStyles')}><Check size={14} class="check-icon" /></Show>
                                            <span class="shortcut">Alt+G</span>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { toggleElementsPanel(); setIsMenuOpen(false); }}>
                                        <Shapes size={16} />
                                        <span class="label">{t('menu.elements')}</span>
                                        <div class="menu-item-right">
                                            <Show when={isPanelOpen('elements')}><Check size={14} class="check-icon" /></Show>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { toggleStickFigurePanel(); setIsMenuOpen(false); }}>
                                        <PersonStanding size={16} />
                                        <span class="label">{t('menu.stickFigures')}</span>
                                        <div class="menu-item-right">
                                            <Show when={isPanelOpen('stickFigure')}><Check size={14} class="check-icon" /></Show>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { toggleComicPanel(); setIsMenuOpen(false); }}>
                                        <Clapperboard size={16} />
                                        <span class="label">{t('menu.comicStudio')}</span>
                                        <div class="menu-item-right">
                                            <Show when={isPanelOpen('comic')}><Check size={14} class="check-icon" /></Show>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { toggleBrandKitPanel(); setIsMenuOpen(false); }}>
                                        <Palette size={16} />
                                        <span class="label">{t('menu.brandKit')}</span>
                                        <div class="menu-item-right">
                                            <Show when={isPanelOpen('brandKit')}><Check size={14} class="check-icon" /></Show>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { toggleSwatchesPanel(); setIsMenuOpen(false); }}>
                                        <Palette size={16} />
                                        <span class="label">{t('menu.swatches')}</span>
                                        <div class="menu-item-right">
                                            <Show when={isPanelOpen('swatches')}><Check size={14} class="check-icon" /></Show>
                                            <span class="shortcut">Alt+W</span>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { togglePatternsPanel(); setIsMenuOpen(false); }}>
                                        <Grid2x2 size={16} />
                                        <span class="label">{t('menu.patterns')}</span>
                                        <div class="menu-item-right">
                                            <Show when={isPanelOpen('patterns')}><Check size={14} class="check-icon" /></Show>
                                            <span class="shortcut">Alt+P</span>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { toggleMeasure(); setIsMenuOpen(false); }}>
                                        <Ruler size={16} />
                                        <span class="label">{t('menu.measureTool')}</span>
                                        <div class="menu-item-right">
                                            <Show when={store.measureActive}><Check size={14} class="check-icon" /></Show>
                                        </div>
                                    </div>
                                    <div class="menu-item" data-testid="menu-dimension-tool" onClick={() => { toggleDimensionTool(); setIsMenuOpen(false); }}>
                                        <RulerDimensionLine size={16} />
                                        <span class="label">{t('dimensionTool.name')}</span>
                                        <div class="menu-item-right">
                                            <Show when={store.dimensionToolActive}><Check size={14} class="check-icon" /></Show>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { toggleStatePanel(); setIsMenuOpen(false); }}>
                                        <Camera size={16} />
                                        <span class="label">{t('menu.displayStates')}</span>
                                        <div class="menu-item-right">
                                            <Show when={isPanelOpen('state')}><Check size={14} class="check-icon" /></Show>
                                            <span class="shortcut">Alt+S</span>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { toggleMinimap(); setIsMenuOpen(false); }}>
                                        <Maximize size={16} />
                                        <span class="label">{t('menu.minimap')}</span>
                                        <div class="menu-item-right">
                                            <Show when={store.minimapVisible}><Check size={14} class="check-icon" /></Show>
                                            <span class="shortcut">Alt+M</span>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { toggleRulers(); setIsMenuOpen(false); }}>
                                        <Ruler size={16} />
                                        <span class="label">{t('menu.rulersGuides')}</span>
                                        <div class="menu-item-right">
                                            <Show when={store.showRulers}><Check size={14} class="check-icon" /></Show>
                                            <span class="shortcut">Alt+R</span>
                                        </div>
                                    </div>
                                    {/* These four mirror the top-bar cluster, which isn't rendered
                                        on a phone — without them the buttons moved out of the tool
                                        column would be unreachable there. */}
                                    {/* Teaching mode. Stays visible while the mode is on — it is the
                                        way back out, and the mode hides the items below it. */}
                                    <div class="menu-item" onClick={() => { toggleTeachingMode(); setIsMenuOpen(false); }}>
                                        <GraduationCap size={16} />
                                        <span class="label">{t('menu.teachingMode')}</span>
                                        <div class="menu-item-right">
                                            <Show when={store.globalSettings.teachingMode}><Check size={14} class="check-icon" /></Show>
                                        </div>
                                    </div>
                                    <Show when={!store.globalSettings.teachingMode}>
                                    <div class="menu-item" onClick={() => { updateGlobalSettings({ showDimensions: !store.globalSettings.showDimensions }); setIsMenuOpen(false); }}>
                                        <Proportions size={16} />
                                        <span class="label">{t('menu.showDimensions')}</span>
                                        <div class="menu-item-right">
                                            <Show when={store.globalSettings.showDimensions}><Check size={14} class="check-icon" /></Show>
                                        </div>
                                    </div>
                                    </Show>
                                    <div class="menu-item" onClick={() => { setSelectedTool(store.selectedTool === 'pan' ? 'selection' : 'pan'); setIsMenuOpen(false); }}>
                                        <Hand size={16} />
                                        <span class="label">{t('menu.panTool')}</span>
                                        <div class="menu-item-right">
                                            <Show when={store.selectedTool === 'pan'}><Check size={14} class="check-icon" /></Show>
                                            <span class="shortcut">H</span>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { toggleCommandPalette(true); setIsMenuOpen(false); }}>
                                        <Command size={16} />
                                        <span class="label">{t('menu.commandsTools')}</span>
                                        <div class="menu-item-right">
                                            <span class="shortcut">Ctrl+K</span>
                                        </div>
                                    </div>
                                    {/* The professional vector surface — hidden in Teaching mode. */}
                                    <Show when={!store.globalSettings.teachingMode}>
                                    <div class="menu-item" onClick={() => { toggleVectorToolsPanel(); setIsMenuOpen(false); }}>
                                        <Shapes size={16} />
                                        <span class="label">{t('menu.vectorTools')}</span>
                                        <div class="menu-item-right">
                                            <Show when={isPanelOpen('vectorTools')}><Check size={14} class="check-icon" /></Show>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { toggleShapeBuilder(); setIsMenuOpen(false); }}>
                                        <Combine size={16} />
                                        <span class="label">{t('menu.shapeBuilder')}</span>
                                        <div class="menu-item-right">
                                            <Show when={store.shapeBuilderActive}><Check size={14} class="check-icon" /></Show>
                                            <span class="shortcut">Shift+M</span>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { togglePathfinderBar(); setIsMenuOpen(false); }}>
                                        <Blend size={16} />
                                        <span class="label">{t('menu.pathfinderStrip')}</span>
                                        <div class="menu-item-right">
                                            <Show when={!!store.globalSettings.showPathfinderBar}><Check size={14} class="check-icon" /></Show>
                                        </div>
                                    </div>
                                    </Show>
                                    <div class="menu-item" onClick={() => { toggleKeyframePanel(); setIsMenuOpen(false); }}>
                                        <Key size={16} />
                                        <span class="label">{t('menu.keyframes')}</span>
                                        <div class="menu-item-right">
                                            <Show when={store.showKeyframePanel}><Check size={14} class="check-icon" /></Show>
                                            <span class="shortcut">Alt+K</span>
                                        </div>
                                    </div>
                                    {/* Plays a whole composition. Had no menu entry before — only a button in the
                                        Stick Figure panel. Not offered in animation documents, where the frame
                                        timeline replaces it and it does not mount (app.tsx). */}
                                    <Show when={store.docType !== 'animation'}>
                                    <div class="menu-item" onClick={() => { toggleSceneTimeline(); setIsMenuOpen(false); }}>
                                        <Film size={16} />
                                        <span class="label">{t('menu.sceneTimeline')}</span>
                                        <div class="menu-item-right">
                                            <Show when={store.showSceneTimeline}><Check size={14} class="check-icon" /></Show>
                                        </div>
                                    </div>
                                    </Show>
                                    <div class="menu-item" onClick={() => { withAPI(api => api.createAdjustmentLayer()); setIsMenuOpen(false); }}>
                                        <Layers size={16} />
                                        <span class="label">{t('menu.addAdjustmentLayer')}</span>
                                    </div>
                                    <Show when={isPagedDocType(store.docType)}>
                                        <div class="menu-item" onClick={() => { toggleSlideNavigator(); setIsMenuOpen(false); }}>
                                            <Layout size={16} />
                                            <span class="label">{store.docType === 'design' ? 'Pages Panel' : 'Slide Panel'}</span>
                                            <div class="menu-item-right">
                                                <Show when={store.showSlideNavigator}><Check size={14} class="check-icon" /></Show>
                                            </div>
                                        </div>
                                    </Show>
                                    <div class="menu-item" onClick={() => { toggleTouchBar(); setIsMenuOpen(false); }}>
                                        <Hand size={16} />
                                        <span class="label">{t('touchBar.name')}</span>
                                        <div class="menu-item-right">
                                            <Show when={store.showTouchBar}><Check size={14} class="check-icon" /></Show>
                                        </div>
                                    </div>
                                    <Show when={store.docType === 'design'}>
                                        <div class="menu-item" onClick={() => { togglePageTabs(); setIsMenuOpen(false); }}>
                                            <Layout size={16} />
                                            <span class="label">{t('pageTabs.region')}</span>
                                            <div class="menu-item-right">
                                                <Show when={store.showPageTabs}><Check size={14} class="check-icon" /></Show>
                                            </div>
                                        </div>
                                    </Show>
                                    </Show>

                                    <div class="menu-separator"></div>
                                    <button class="menu-item menu-group" classList={{ expanded: toolbarsMenuOpen() }} onClick={() => setToolbarsMenuOpen(o => !o)}>
                                        <Layout size={16} />
                                        <span class="label">{t('menu.toolbars')}</span>
                                        <ChevronDown size={14} class="menu-group-chevron" />
                                    </button>
                                    <Show when={toolbarsMenuOpen()}>
                                    <div class="menu-item" onClick={() => { toggleMainToolbar(); setIsMenuOpen(false); }}>
                                        <Layout size={16} />
                                        <span class="label">{t('menu.drawingToolbar')}</span>
                                        <div class="menu-item-right">
                                            <Show when={store.showMainToolbar}><Check size={14} class="check-icon" /></Show>
                                        </div>
                                    </div>
                                    <div class="menu-item" onClick={() => { toggleUtilityToolbar(); setIsMenuOpen(false); }}>
                                        <Layout size={16} />
                                        <span class="label">{t('menu.actionToolbar')}</span>
                                        <div class="menu-item-right">
                                            <Show when={store.showUtilityToolbar}><Check size={14} class="check-icon" /></Show>
                                        </div>
                                    </div>
                                    <Show when={isPagedDocType(store.docType)}>
                                        <div class="menu-item" onClick={() => { toggleSlideToolbar(); setIsMenuOpen(false); }}>
                                            <Play size={16} />
                                            <span class="label">{store.docType === 'design' ? 'Page Toolbar' : 'Slide Toolbar'}</span>
                                            <div class="menu-item-right">
                                                <Show when={store.showSlideToolbar}><Check size={14} class="check-icon" /></Show>
                                            </div>
                                        </div>
                                    </Show>
                                    <Show when={store.docType === 'infinite'}>
                                        <div class="menu-item" onClick={() => { toggleCanvasToolbar(); setIsMenuOpen(false); }}>
                                            <Play size={16} />
                                            <span class="label">{t('menu.canvasToolbar')}</span>
                                            <div class="menu-item-right">
                                                <Show when={store.showCanvasToolbar}><Check size={14} class="check-icon" /></Show>
                                            </div>
                                        </div>
                                    </Show>
                                    </Show>

                                    <div class="menu-separator"></div>
                                    <button class="menu-item menu-group" classList={{ expanded: settingsMenuOpen() }} onClick={() => setSettingsMenuOpen(o => !o)}>
                                        <Settings size={16} />
                                        <span class="label">{t('menu.settings')}</span>
                                        <ChevronDown size={14} class="menu-group-chevron" />
                                    </button>
                                    <Show when={settingsMenuOpen()}>
                                    <div class="menu-item" onClick={() => {
                                        setStore("selection", []);
                                        setShowCanvasProperties(true);
                                        togglePropertyPanel(true);
                                        setIsMenuOpen(false);
                                    }}>
                                        <Settings size={16} />
                                        <span class="label">{t('menu.canvasSettings')}</span>
                                    </div>
                                    <div class="menu-item" onClick={() => { setShowSettings(true); setIsMenuOpen(false); }}>
                                        <Settings size={16} />
                                        <span class="label">{t('menu.settings')}</span>
                                    </div>
                                    <div class="menu-item" onClick={() => { setShowAISettings(true); setIsMenuOpen(false); }}>
                                        <Key size={16} />
                                        <span class="label">{t('menu.aiSettings')}</span>
                                    </div>
                                    </Show>
                                    <div class="menu-separator"></div>
                                    {/* Reachable at every width. The utility ("More Actions") menu
                                        that also carries this item only exists on narrow screens. */}
                                    <Show when={hasSupportLinks()}>
                                        <button class="menu-item" onClick={() => { openSupport(); setIsMenuOpen(false); }}>
                                            <Heart size={16} color="#ef4444" />
                                            <span class="label">{t('menu.support')}</span>
                                        </button>
                                    </Show>
                                    <button class="menu-item" onClick={() => { openAbout(); setIsMenuOpen(false); }}>
                                        <Info size={16} />
                                        <span class="label">{t('menu.about')}</span>
                                    </button>
                                    <div style={{ padding: '4px 12px', "font-size": '12px', color: 'var(--text-secondary)' }}>
                                        Found a bug? <a href="https://github.com/algorisys-oss/yappydraw" target="_blank" rel="noopener noreferrer">Report</a>
                                    </div>
                                </div>
                            </Show>

                            <div style={{ width: '1px', height: '24px', background: 'var(--border-color)', margin: '0 4px' }}></div>
                            <button class="menu-btn" onClick={() => deleteElements(store.selection)} title="Delete (Del)" disabled={store.selection.length === 0}>
                                <Trash2 size={16} />
                            </button>
                            <div style={{ width: '1px', height: '24px', background: 'var(--border-color)', margin: '0 4px' }}></div>
                            <button class="menu-btn" onClick={handleResetView} title="Zoom to Fit (Ctrl+1)">
                                <Maximize size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Centre slot: contextual options for the active tool. It is the only
                        elastic slot, so it absorbs the leftover width and scrolls internally
                        rather than pushing the view controls off the right edge. */}
                    <div class="topbar-slot topbar-center">
                        <ToolOptionsBar />
                        {/* The active workspace mode's contextual controls (Pro Vector: the
                            X/Y/W/H selection bar). Empty in Freeform. */}
                        <WorkspaceSlot name="toolOptions" />
                    </div>

                    <div class="topbar-slot topbar-right">
                    {/* Desktop: full utility toolbar */}
                    <Show when={store.showUtilityToolbar && !isMobile()}>
                            <div class="menu-container">
                                <button
                                    class="menu-btn"
                                    onClick={() => sequenceAnimator.playAll('programmatic')}
                                    title="Play All Animations"
                                    disabled={isGlobalPlaying() && !isGlobalPaused()}
                                >
                                    <Play size={16} color={isGlobalPlaying() && !isGlobalPaused() ? "#9ca3af" : "#10b981"} fill={isGlobalPlaying() && !isGlobalPaused() ? "#9ca3af" : "#10b981"} />
                                </button>
                                <button
                                    class="menu-btn"
                                    onClick={() => isGlobalPaused() ? animationEngine.resumeAll() : animationEngine.pauseAll()}
                                    title={isGlobalPaused() ? "Resume Animations" : "Pause Animations"}
                                    disabled={!isGlobalPlaying() && !isGlobalPaused()}
                                >
                                    <Pause size={16} color={!isGlobalPlaying() && !isGlobalPaused() ? "#9ca3af" : "#f59e0b"} fill={!isGlobalPlaying() && !isGlobalPaused() ? "#9ca3af" : "#f59e0b"} />
                                </button>
                                <button
                                    class="menu-btn"
                                    onClick={() => sequenceAnimator.stopAll()}
                                    title="Stop All Animations"
                                    disabled={!isGlobalPlaying() && !isGlobalPaused()}
                                >
                                    <Square size={16} color="#ef4444" fill="#ef4444" />
                                </button>
                            </div>
                    </Show>

                    {/* Desktop: Settings, Properties and Help. These used to be a `position: fixed`
                        circle-button cluster pinned to the bottom-left corner, floating over the
                        drawing and — on a tall document or with the animation timeline open —
                        sitting on top of the very canvas they were meant to sit beside. They are
                        view controls, so they belong with the other view controls. */}
                    <Show when={!isMobile()}>
                            {/* The class hooks are load-bearing: the onboarding tour spotlights
                                `.topbar-view-controls`, `.topbar-properties-btn` and `.help-btn`. */}
                            <div class="menu-container topbar-view-controls">
                                {/* Command palette, Vector Tools and Shape Builder used to sit in
                                    the left tool column, among the DRAWING tools. They aren't
                                    drawing tools — one opens a searchable action list, one opens a
                                    palette, one enters a mode — so they belong with the other
                                    view/action controls up here, and the tool column stays a column
                                    of things you draw with. */}
                                {/* Pan moves the VIEW, not the drawing — the same reason the
                                    three below are here rather than in the tool column. It is a
                                    tool, so it lights up while it's the active one, and clicking
                                    it again drops back to Select. */}
                                <button
                                    class="menu-btn"
                                    classList={{ active: store.selectedTool === 'pan' }}
                                    onClick={() => setSelectedTool(store.selectedTool === 'pan' ? 'selection' : 'pan')}
                                    title="Pan Tool (H) — drag to move the canvas"
                                    aria-label="Toggle Pan tool"
                                    aria-pressed={store.selectedTool === 'pan'}
                                >
                                    <Hand size={16} />
                                </button>
                                <button
                                    class="menu-btn command-palette-btn"
                                    onClick={() => toggleCommandPalette(true)}
                                    title="Commands & Tools (Ctrl/Cmd+K)"
                                    aria-label="Open command palette"
                                >
                                    <Command size={16} />
                                </button>
                                {/* The professional vector cluster — hidden in Teaching mode, which
                                    exists precisely to take it off the screen. */}
                                <Show when={!store.globalSettings.teachingMode}>
                                <button
                                    class="menu-btn"
                                    classList={{ active: isPanelOpen('vectorTools') }}
                                    onClick={() => toggleVectorToolsPanel()}
                                    title="Vector Tools palette"
                                    aria-label="Toggle vector tools palette"
                                >
                                    <Shapes size={16} />
                                </button>
                                <button
                                    class="menu-btn"
                                    classList={{ active: store.shapeBuilderActive }}
                                    onClick={() => toggleShapeBuilder()}
                                    title="Shape Builder (Shift+M) — drag across regions to merge, Alt+drag to delete"
                                    aria-label="Toggle Shape Builder"
                                    aria-pressed={store.shapeBuilderActive}
                                >
                                    <Combine size={16} />
                                </button>
                                <button
                                    class="menu-btn"
                                    classList={{ active: !!store.globalSettings.showPathfinderBar }}
                                    onClick={() => togglePathfinderBar()}
                                    title="Pathfinder strip — pin the Unite / Subtract / Intersect / Exclude buttons open, so they appear whenever two or more shapes are selected"
                                    aria-label="Toggle Pathfinder strip"
                                    aria-pressed={!!store.globalSettings.showPathfinderBar}
                                >
                                    <Blend size={16} />
                                </button>
                                </Show>
                                <button
                                    class="menu-btn"
                                    onClick={() => setShowSettings(true)}
                                    title="Global Settings"
                                >
                                    <Settings size={16} />
                                </button>
                                <button
                                    class="menu-btn topbar-properties-btn"
                                    classList={{ active: isPanelOpen('properties') }}
                                    onClick={() => togglePropertyPanel()}
                                    title="Toggle Properties (Alt+Enter)"
                                >
                                    <SlidersHorizontal size={16} />
                                </button>
                                {/* The live W x H badge under the selection. Off by default —
                                    it sits on top of the artwork — so it needs a visible way
                                    back on, next to the other view controls. */}
                                <Show when={!store.globalSettings.teachingMode}>
                                <button
                                    class="menu-btn topbar-dimensions-btn"
                                    classList={{ active: !!store.globalSettings.showDimensions }}
                                    onClick={() => updateGlobalSettings({ showDimensions: !store.globalSettings.showDimensions })}
                                    title={store.globalSettings.showDimensions ? 'Hide Dimensions' : 'Show Dimensions'}
                                >
                                    <Proportions size={16} />
                                </button>
                                </Show>
                                {/* Teaching mode: the one control that must stay reachable while the
                                    mode is on, since it hides the cluster it sits in. */}
                                <button
                                    class="menu-btn topbar-teaching-btn"
                                    classList={{ active: !!store.globalSettings.teachingMode }}
                                    onClick={() => toggleTeachingMode()}
                                    title={store.globalSettings.teachingMode
                                        ? t('menu.teachingModeOn')
                                        : t('menu.teachingModeOff')}
                                    aria-label={t('menu.teachingModeToggle')}
                                    aria-pressed={!!store.globalSettings.teachingMode}
                                >
                                    <GraduationCap size={16} />
                                </button>
                                <button
                                    class="menu-btn help-btn"
                                    onClick={() => setShowHelp(true)}
                                    title="Shortcuts & Help (?)"
                                >
                                    <HelpCircle size={16} />
                                </button>
                            </div>
                    </Show>

                    {/* Support: a labelled button, deliberately OUTSIDE the utility-toolbar
                        gate above — it should not disappear when someone hides that toolbar.
                        The label collapses to icon-only under 1180px so it cannot push the
                        rest of the top bar off the edge; the accessible name stays either way. */}
                    <Show when={!isMobile() && hasSupportLinks()}>
                        <button
                            class="topbar-support-btn"
                            onClick={() => openSupport()}
                            title={t('menu.support')}
                            aria-label={t('menu.support')}
                        >
                            <Heart size={15} />
                            <span class="topbar-support-label">{t('menu.support')}</span>
                        </button>
                    </Show>

                    {/* Desktop: standalone palette picker */}
                    <Show when={!isMobile()}>
                            <div class="menu-container" ref={palettePickerRef} style={{ position: 'relative' }}>
                                <button
                                    class={`menu-btn ${isPalettePickerOpen() ? 'active' : ''}`}
                                    onClick={() => setIsPalettePickerOpen(!isPalettePickerOpen())}
                                    title={`Color Palettes — current stroke: ${store.defaultElementStyles.strokeColor ?? '#000000'}`}
                                    style={{ position: 'relative' }}
                                >
                                    <Palette size={16} color="#f43f5e" />
                                    <span
                                        aria-hidden="true"
                                        style={{
                                            position: 'absolute',
                                            bottom: '2px',
                                            right: '2px',
                                            width: '8px',
                                            height: '8px',
                                            'border-radius': '50%',
                                            background: (store.defaultElementStyles.strokeColor as string) ?? '#000000',
                                            border: '1px solid var(--bg-primary, white)',
                                            'box-shadow': '0 0 0 1px rgba(0,0,0,0.2)',
                                            'pointer-events': 'none'
                                        }}
                                    />
                                </button>
                                <Show when={isPalettePickerOpen()}>
                                    <div
                                        class="menu-dropdown"
                                        ref={draggablePanel('.palette-drag-handle')}
                                        style={{
                                            /* Stays `position: fixed` because draggablePanel
                                               repositions it in viewport coordinates. Plain
                                               `right: 12px` is correct again now that the bar
                                               spans the full width and ends at the window edge
                                               — the old --dock-right arithmetic existed only to
                                               dodge the then-overlapping Properties panel. */
                                            position: 'fixed',
                                            top: 'calc(var(--topbar-h, 52px) + 2px)',
                                            right: '12px',
                                            left: 'auto',
                                            bottom: 'auto',
                                            margin: 0,
                                            padding: '4px',
                                            width: 'auto',
                                            'min-width': '220px'
                                        }}
                                    >
                                        <ColorPalettePicker />
                                    </div>
                                </Show>
                            </div>
                    </Show>

                    {/* Desktop: standalone theme toggle */}
                    <Show when={!isMobile()}>
                            <div class="menu-container">
                                <button
                                    class="menu-btn"
                                    onClick={toggleTheme}
                                    title={`Toggle Theme — currently ${store.theme} (${isPagedDocType(store.docType) ? 'Light → Dark → Focus → System' : 'Light → Dark → System'})`}
                                >
                                    {store.theme === 'light' ? <Moon size={16} />
                                        : store.theme === 'dark' ? <Focus size={16} />
                                            : store.theme === 'focus' ? <Monitor size={16} />
                                                : <Sun size={16} />}
                                </button>
                            </div>
                    </Show>

                    {/* Mobile: collapsed utility menu button */}
                    <Show when={isMobile()}>
                            <div class="menu-container" style={{ position: 'relative' }}>
                                <button
                                    class={`menu-btn ${isUtilityMenuOpen() ? 'active' : ''}`}
                                    onClick={() => setIsUtilityMenuOpen(!isUtilityMenuOpen())}
                                    title="More Actions"
                                >
                                    <MoreVertical size={18} />
                                </button>
                                <Show when={isUtilityMenuOpen()}>
                                    <div class="menu-dropdown" style={{ right: 0, left: 'auto', width: '200px', top: '48px' }}>
                                        <button class="menu-item" onClick={() => { sequenceAnimator.playAll('programmatic'); setIsUtilityMenuOpen(false); }} disabled={isGlobalPlaying() && !isGlobalPaused()}>
                                            <Play size={16} color="#10b981" />
                                            <span class="label">{t('menu.playAnimations')}</span>
                                        </button>
                                        <button class="menu-item" onClick={() => { isGlobalPaused() ? animationEngine.resumeAll() : animationEngine.pauseAll(); setIsUtilityMenuOpen(false); }} disabled={!isGlobalPlaying() && !isGlobalPaused()}>
                                            <Pause size={16} color="#f59e0b" />
                                            <span class="label">{isGlobalPaused() ? "Resume" : "Pause"}</span>
                                        </button>
                                        <button class="menu-item" onClick={() => { sequenceAnimator.stopAll(); setIsUtilityMenuOpen(false); }} disabled={!isGlobalPlaying() && !isGlobalPaused()}>
                                            <Square size={16} color="#ef4444" />
                                            <span class="label">{t('menu.stop')}</span>
                                        </button>
                                        <div class="menu-separator"></div>
                                        <button class="menu-item" onClick={() => { setShowSettings(true); setIsUtilityMenuOpen(false); }}>
                                            <Settings size={16} />
                                            <span class="label">{t('menu.settings')}</span>
                                        </button>
                                        <button class="menu-item" onClick={() => { togglePropertyPanel(); setIsUtilityMenuOpen(false); }}>
                                            <SlidersHorizontal size={16} />
                                            <span class="label">{t('menu.properties')}</span>
                                        </button>
                                        <button class="menu-item" onClick={() => { setShowHelp(true); setIsUtilityMenuOpen(false); }}>
                                            <HelpCircle size={16} />
                                            <span class="label">{t('menu.shortcutsHelp')}</span>
                                        </button>
                                        <Show when={hasSupportLinks()}>
                                            <button class="menu-item" onClick={() => { openSupport(); setIsUtilityMenuOpen(false); }}>
                                                <Heart size={16} color="#ef4444" />
                                                <span class="label">{t('menu.support')}</span>
                                            </button>
                                        </Show>
                                        <div class="menu-separator"></div>
                                        <button class="menu-item" onClick={() => { toggleTheme(); setIsUtilityMenuOpen(false); }}>
                                            {store.theme === 'light' ? <Moon size={16} />
                                                : store.theme === 'dark' ? <Focus size={16} />
                                                    : store.theme === 'focus' ? <Monitor size={16} />
                                                        : <Sun size={16} />}
                                            <span class="label">{t('menu.toggleTheme', { theme: store.theme })}</span>
                                        </button>
                                    </div>
                                </Show>
                            </div>
                    </Show>
                    </div>
                </div>

                {/* Mobile: floating undo/redo above the bottom toolbar. Anchored to the BOTTOM
                    of the screen, so it is the one cluster that is not part of the top bar and
                    stays a fixed overlay.

                    Offset by --dock-bottom rather than a hand-tuned 60px: on a phone the bottom
                    chrome is the status bar PLUS the full-width toolbar strip (~93px), so a flat
                    60px landed these two buttons on top of the tools. The var is published by
                    utils/dock-layout and is correct in both layouts — on a 601-768px tablet, where
                    the toolbar has taken a side edge instead, it is just the status bar. */}
                <Show when={isMobile() && !(store.showTouchBar && !isPhoneWidth())}>
                        <div
                            style={{
                                position: 'fixed',
                                bottom: 'calc(var(--dock-bottom, 60px) + 12px + env(safe-area-inset-bottom, 0px))',
                                right: '12px',
                                "z-index": 10060,
                                display: 'flex',
                                gap: '4px'
                            }}
                        >
                            <button
                                class="menu-btn"
                                style={{
                                    background: 'var(--bg-panel)',
                                    "box-shadow": 'var(--shadow-sm)',
                                    border: '1px solid var(--border-color)',
                                    width: '40px',
                                    height: '40px',
                                    "border-radius": '8px'
                                }}
                                onClick={undo}
                                disabled={store.undoStackLength === 0}
                                title="Undo"
                            >
                                <Undo2 size={18} />
                            </button>
                            <button
                                class="menu-btn"
                                style={{
                                    background: 'var(--bg-panel)',
                                    "box-shadow": 'var(--shadow-sm)',
                                    border: '1px solid var(--border-color)',
                                    width: '40px',
                                    height: '40px',
                                    "border-radius": '8px'
                                }}
                                onClick={redo}
                                disabled={store.redoStackLength === 0}
                                title="Redo"
                            >
                                <Redo2 size={18} />
                            </button>
                        </div>
                </Show>
            </Show>
        </>
    );
};

export default Menu;
