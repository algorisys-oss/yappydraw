import { viewCentreWorld } from "../store/app-store";
import { type Component, For, Show, createSignal } from 'solid-js';
import {
    store,
    toggleShapeBuilder, toggleLivePaint, toggleCutTool, toggleSegmentDelete, toggleWidthTool, toggleCurveTool,
    toggleReshapeTool, toggleBlobBrush, togglePathEraser, togglePuppetWarp, togglePerspectiveGrid,
    toggleSymbolSprayer, toggleSymbolism, toggleSliceTool, selectSimilar,
    setTextVertical, toggleTouchType, toggleTypeOnPath, openDistortDialog, exitAllToolModes, toggleNodeTool,
    setPathCornerRadius, getPathCornerRadius, setPathCornerStyle, pushToHistory,} from '../store/app-store';
import { shapeToPath } from '../utils/shape-to-path';
import { YappyAPI } from '../api';
import {
    Combine, PaintBucket, Spline, Waypoints, Scissors, PenLine, Brush, Eraser,
    Frame, Grid3x3, SprayCan, Sparkles, Crop, Wand2,
    Type, AlignVerticalJustifyCenter, TextCursor, Tornado, Grid2x2, Target, Sun, Waves, PlusCircle, Flower,
    Grip, CloudDrizzle, Move3d, Slash} from 'lucide-solid';
import { openMandalaDialog } from './on-demand-dialogs';
import './vector-tools-panel.css';
import { t } from '../i18n';
import type { CornerStyle } from '../types';

/**
 * Vector Tools — a dockable palette (registered in the dock; drag/float/collapse via the dock
 * chrome) surfacing every Illustrator-class tool as a labelled row (grouped Build / Path / Paint /
 * Warp / Symbol / Text / Insert / Effects). Mode-tool rows highlight while active; one-shot tools
 * fire immediately; the Distort row expands into a flyout of the six effects. Renders body-only;
 * open/where state persists in the dock layout.
 */
type Tool = { label: string; icon: any; active?: () => boolean; run: () => void };

const VectorToolsPanel: Component = () => {
    const [distortOpen, setDistortOpen] = createSignal(false);

    // --- Live Corners -----------------------------------------------------------------
    // Rectangles and diamonds keep their own percent-of-shorter-side `borderRadius`; this
    // control is for everything else with corners, and converts a shape to a path on first
    // use (which is exactly what Illustrator's corner widget does to a live shape).
    const cornerTargets = () => store.elements.filter(el =>
        store.selection.includes(el.id)
        && el.type !== 'rectangle' && el.type !== 'diamond'
        && (el.type === 'path' || !!shapeToPath(el)));
    const cornerInfo = () => getPathCornerRadius(cornerTargets().map(e => e.id));
    const cornerMax = () => Math.max(1, Math.round(cornerInfo().max));
    // Scope label, so it is never a mystery which corners a drag is about to move.
    const cornerScope = () => {
        const n = store.nodeSelection.filter(s => store.selection.includes(s.id)).length;
        const c = cornerInfo().count;
        return n > 0 ? `${c} selected` : `all (${c})`;
    };
    // The style a new rounding gets: the rounded corners' own style when they share one,
    // otherwise the last style picked here.
    const [pickedStyle, setPickedStyle] = createSignal<CornerStyle>('round');
    const cornerStyle = () => cornerInfo().style ?? pickedStyle();
    const applyCorner = (v: number, first: boolean) => {
        if (first) pushToHistory();
        setPathCornerRadius(cornerTargets().map(e => e.id), v, { history: false, style: cornerStyle() });
    };
    const pickCornerStyle = (style: CornerStyle) => {
        setPickedStyle(style);
        setPathCornerStyle(cornerTargets().map(e => e.id), style);
    };
    const CORNER_STYLES: { style: CornerStyle; label: () => string }[] = [
        { style: 'round', label: () => t('pathCommands.cornerRound') },
        { style: 'scallop', label: () => t('pathCommands.cornerScallop') },
        { style: 'chamfer', label: () => t('pathCommands.cornerChamfer') },
    ];

    // viewport centre in world coords, for inserting generative shapes
    const center = () => viewCentreWorld();
    // All selected text/richtext elements (so panel text actions apply to the whole selection,
    // not just the first-selected one).
    const selTexts = () => store.elements.filter(el => store.selection.includes(el.id) && (el.type === 'text' || el.type === 'richtext'));
    // Exclusive mode activation: clicking a mode-tool turns OFF every other overlay (no stacking),
    // and toggles the clicked one. (`turnOn` may be special-cased, e.g. the Symbol Sprayer.)
    const modeRun = (isOn: () => boolean, turnOn: () => void) => () => { const was = isOn(); exitAllToolModes(); if (!was) turnOn(); };

    const groups: { name: string; tools: Tool[] }[] = [
        {
            name: 'Build', tools: [
                { label: 'Shape Builder', icon: Combine, active: () => store.shapeBuilderActive, run: modeRun(() => store.shapeBuilderActive, () => toggleShapeBuilder(true)) },
                { label: 'Live Paint', icon: PaintBucket, active: () => store.livePaintActive, run: modeRun(() => store.livePaintActive, () => toggleLivePaint(true)) },
                { label: 'Magic Wand', icon: Wand2, run: () => selectSimilar() },
            ],
        },
        {
            name: 'Path', tools: [
                { label: 'Nodes', icon: Waypoints, active: () => store.nodeToolActive, run: modeRun(() => store.nodeToolActive, () => toggleNodeTool(true)) },
                { label: 'Curvature', icon: Spline, active: () => store.curveToolActive, run: modeRun(() => store.curveToolActive, () => toggleCurveTool(true)) },
                { label: 'Reshape', icon: Move3d, active: () => store.reshapeToolActive, run: modeRun(() => store.reshapeToolActive, () => toggleReshapeTool(true)) },
                { label: 'Knife / Scissors', icon: Scissors, active: () => store.cutToolActive, run: modeRun(() => store.cutToolActive, () => toggleCutTool(true)) },
                { label: t('segmentDelete.name'), icon: Slash, active: () => store.segmentDeleteActive, run: modeRun(() => store.segmentDeleteActive, () => toggleSegmentDelete(true)) },
                { label: 'Width', icon: PenLine, active: () => store.widthToolActive, run: modeRun(() => store.widthToolActive, () => toggleWidthTool(true)) },
            ],
        },
        {
            name: 'Paint', tools: [
                { label: 'Blob Brush', icon: Brush, active: () => store.blobBrushActive, run: modeRun(() => store.blobBrushActive, () => toggleBlobBrush(true)) },
                { label: 'Path Eraser', icon: Eraser, active: () => store.pathEraserActive, run: modeRun(() => store.pathEraserActive, () => togglePathEraser(true)) },
            ],
        },
        {
            name: 'Warp', tools: [
                { label: 'Puppet Warp', icon: Frame, active: () => store.puppetWarpActive, run: modeRun(() => store.puppetWarpActive, () => togglePuppetWarp(true)) },
                { label: 'Perspective Grid', icon: Grid3x3, active: () => store.perspectiveGridActive, run: () => togglePerspectiveGrid() },
            ],
        },
        {
            name: 'Symbol', tools: [
                { label: 'Symbol Sprayer', icon: SprayCan, active: () => store.sprayerActive, run: modeRun(() => store.sprayerActive, () => toggleSymbolSprayer(store.symbols[0]?.id)) },
                { label: 'Symbolism Brush', icon: Sparkles, active: () => store.symbolismActive, run: modeRun(() => store.symbolismActive, () => toggleSymbolism(true)) },
                { label: 'Slice (export region)', icon: Crop, active: () => store.sliceToolActive, run: modeRun(() => store.sliceToolActive, () => toggleSliceTool(true)) },
            ],
        },
        {
            name: 'Text', tools: [
                { label: 'Vertical Type', icon: AlignVerticalJustifyCenter, active: () => { const ts = selTexts(); return ts.length > 0 && ts.every(t => !!t.verticalText); }, run: () => { const ts = selTexts(); if (!ts.length) return; const makeVertical = ts.some(t => !t.verticalText); ts.forEach(t => setTextVertical(t.id, makeVertical)); } },
                { label: 'Touch Type', icon: TextCursor, active: () => store.touchTypeActive, run: modeRun(() => store.touchTypeActive, () => toggleTouchType(true)) },
                { label: 'Type on Path', icon: Type, active: () => store.typeOnPathActive, run: modeRun(() => store.typeOnPathActive, () => toggleTypeOnPath(true)) },
            ],
        },
        {
            name: 'Insert', tools: [
                { label: 'Spiral', icon: Tornado, run: () => { const c = center(); YappyAPI.createSpiral(c.x, c.y, 100, 3, 0.1); } },
                { label: 'Arc', icon: Spline, run: () => { const c = center(); YappyAPI.createArc(c.x, c.y, 100, 0, 270); } },
                { label: 'Rectangular Grid', icon: Grid2x2, run: () => { const c = center(); YappyAPI.createRectGrid(c.x - 100, c.y - 80, 200, 160, 4, 4); } },
                { label: 'Polar Grid', icon: Target, run: () => { const c = center(); YappyAPI.createPolarGrid(c.x, c.y, 100, 3, 8); } },
                { label: 'Mandala…', icon: Flower, run: () => openMandalaDialog() },
                { label: 'Lens Flare', icon: Sun, run: () => { const c = center(); const ds = store.defaultElementStyles; YappyAPI.createFlare(c.x, c.y, 90, 12, 4, { strokeColor: ds.strokeColor || undefined, backgroundColor: (ds.backgroundColor && ds.backgroundColor !== 'transparent') ? ds.backgroundColor : undefined }); } },
                { label: 'Noise Texture', icon: Grip, run: () => YappyAPI.addTextureOverlay('noise') },
                { label: 'Grunge Texture', icon: CloudDrizzle, run: () => YappyAPI.addTextureOverlay('grunge') },
            ],
        },
    ];

    const distorts: { label: string; kind: any }[] = [
        { label: 'Pucker', kind: 'pucker' }, { label: 'Bloat', kind: 'bloat' },
        { label: 'Twirl', kind: 'twirl' }, { label: 'Zig-Zag', kind: 'zigzag' },
        { label: 'Crystallize', kind: 'crystallize' }, { label: 'Roughen', kind: 'roughen' },
    ];

    return (
        <div class="vt-body">
            <For each={groups}>
                {(g) => (
                    <div class="vt-group">
                        <div class="vt-group-name">{g.name}</div>
                        <For each={g.tools}>
                            {(t) => (
                                <button class={`vt-row ${t.active?.() ? 'vt-on' : ''}`} title={t.label} onClick={() => t.run()}>
                                    <t.icon size={15} /><span>{t.label}</span>
                                </button>
                            )}
                        </For>
                    </div>
                )}
            </For>

            {/* Live Corners — per-anchor rounding for paths and any convertible shape. */}
            <Show when={cornerInfo().count > 0}>
                <div class="vt-group">
                    <div class="vt-group-name">Corners</div>
                    <div class="vt-corner">
                        <div class="vt-corner-head">
                            <span>Radius</span>
                            <span class="vt-corner-scope" title="Select anchors with the Nodes tool to round only those">{cornerScope()}</span>
                        </div>
                        <div class="vt-corner-row">
                            <input
                                type="range" min={0} max={cornerMax()} step={0.5}
                                value={cornerInfo().value ?? 0}
                                onPointerDown={() => pushToHistory()}
                                onInput={(e) => applyCorner(parseFloat(e.currentTarget.value), false)}
                            />
                            <input
                                class="vt-corner-num" type="number" min={0} max={cornerMax()} step={0.5}
                                // Mixed radii show empty rather than picking one of them to display.
                                value={cornerInfo().value === null ? '' : Math.round((cornerInfo().value ?? 0) * 10) / 10}
                                placeholder="—"
                                onChange={(e) => applyCorner(parseFloat(e.currentTarget.value) || 0, true)}
                            />
                        </div>
                        <div class="vt-corner-styles" role="radiogroup" aria-label={t('pathCommands.cornerShape')} title={t('pathCommands.cornerShapeHint')}>
                            <For each={CORNER_STYLES}>{(c) => (
                                <button
                                    class="vt-sub vt-corner-style" role="radio"
                                    aria-checked={cornerStyle() === c.style}
                                    classList={{ active: cornerStyle() === c.style }}
                                    data-corner-style={c.style}
                                    onClick={() => pickCornerStyle(c.style)}
                                >{c.label()}</button>
                            )}</For>
                        </div>
                        <button class="vt-sub vt-corner-reset" onClick={() => applyCorner(0, true)}>Reset corners</button>
                    </div>
                </div>
            </Show>

            {/* Effects — Distort & Transform flyout */}
            <div class="vt-group">
                <div class="vt-group-name">Effects</div>
                <button class={`vt-row ${distortOpen() ? 'vt-on' : ''}`} onClick={() => setDistortOpen(v => !v)}>
                    <Waves size={15} /><span>Distort &amp; Transform</span>
                    <PlusCircle size={13} class="vt-row-caret" />
                </button>
                <Show when={distortOpen()}>
                    <div class="vt-flyout">
                        <For each={distorts}>
                            {(d) => (
                                <button class="vt-sub" onClick={() => openDistortDialog(d.kind)}>{d.label}…</button>
                            )}
                        </For>
                    </div>
                </Show>
            </div>
        </div>
    );
};

export default VectorToolsPanel;
