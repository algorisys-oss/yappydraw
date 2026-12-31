import { For, Show, type Component } from "solid-js";
import SelectToolGroup from "../../components/select-tool-group";
import {
    MousePointer2, Spline, PenTool, Pencil, Minus, Square, Circle, Hexagon, Star, Type, Eraser,
    Ruler, RulerDimensionLine, Crop, Frame, Scissors, PenLine, Combine, Slash,
} from "lucide-solid";
import {
    store, setSelectedTool, toggleNodeTool, toggleMeasure, toggleDimensionTool, toggleArtboardTool,
    toggleCutTool, toggleSegmentDelete, toggleWidthTool, toggleShapeBuilder,
} from "../../store/app-store";
import { toggleSelectMode } from "./actions";
import type { ToolType } from "../../types";
import { t } from "../../i18n";

/**
 * Pro Vector's toolbox — the left column's short tool list (it stands in for Brainstorm's set;
 * the toolbar's own toggle still opens every tool). Ordered the way vector editors order
 * theirs: select and node first, then the drawing tools, then the shapes, text, and the
 * measuring/page tools.
 *
 * Some entries are drawing tools (`setSelectedTool`); node editing, measure and artboard are
 * modes layered on the Select tool, so they have their own activate/active pair.
 */
interface ToolboxEntry {
    id: string;
    icon: Component<{ size?: number }>;
    title: () => string;
    /** The key that picks it, shown as the badge: the same key the tooltip names (the
     *  digits that also work are Brainstorm's, and showing both read as two shortcuts). */
    hotkey?: string;
    active: () => boolean;
    run: () => void;
}

/** No overlay mode (node, measure, artboard…) is layered on top of the tool. */
const plain = () => !store.nodeToolActive && !store.measureActive && !store.dimensionToolActive && !store.artboardToolActive
    && !store.cutToolActive && !store.segmentDeleteActive && !store.widthToolActive && !store.shapeBuilderActive;

const tool = (type: ToolType, icon: ToolboxEntry['icon'], title: () => string, hotkey?: string): ToolboxEntry => ({
    id: type, icon, title, hotkey,
    active: () => store.selectedTool === type && plain(),
    run: () => setSelectedTool(type),
});

/** A mode on the Select tool: back to Select, then switch the mode on (or off if it is on). */
const mode = (id: string, icon: ToolboxEntry['icon'], title: () => string, isOn: () => boolean, set: (on: boolean) => void, hotkey?: string): ToolboxEntry => ({
    id, icon, title, hotkey,
    active: isOn,
    run: () => toggleSelectMode(isOn, set),
});

const withKey = (label: string, key?: string) => (key ? `${label} (${key})` : label);

export const PRO_VECTOR_TOOLS: ToolboxEntry[] = [
    tool('selection', MousePointer2, () => withKey(t('toolbarTool.selection'), 'V'), 'V'),
    mode('node', Spline, () => withKey(t('workspace.tools.node'), 'N'), () => store.nodeToolActive, (on) => toggleNodeTool(on), 'N'),
    tool('path', PenTool, () => withKey(t('toolbarTool.path'), 'P'), 'P'),
    tool('fineliner', Pencil, () => withKey(t('workspace.tools.pencil'), '7'), '7'),
    tool('line', Minus, () => withKey(t('toolbarTool.line'), 'L'), 'L'),
    tool('rectangle', Square, () => withKey(t('toolbarTool.rectangle'), 'R'), 'R'),
    tool('circle', Circle, () => withKey(t('toolbarTool.circle'), 'O'), 'O'),
    tool('polygon', Hexagon, () => t('workspace.tools.polygon')),
    tool('star', Star, () => t('workspace.tools.star')),
    tool('text', Type, () => withKey(t('toolbarTool.text'), 'T'), 'T'),
    tool('eraser', Eraser, () => withKey(t('toolbarTool.eraser'), 'E'), 'E'),
    // The path tools a vector editor keeps in its toolbox; until now they were only in the
    // Vector Tools panel, so this workspace's own column had no way to cut a path.
    mode('cut', Scissors, () => withKey(t('workspace.tools.cut'), 'C'), () => store.cutToolActive, (on) => toggleCutTool(on), 'C'),
    mode('segmentDelete', Slash, () => t('workspace.tools.segmentDelete'), () => store.segmentDeleteActive, (on) => toggleSegmentDelete(on)),
    mode('width', PenLine, () => withKey(t('workspace.tools.width'), 'Shift+W'), () => store.widthToolActive, (on) => toggleWidthTool(on)),
    mode('shapeBuilder', Combine, () => withKey(t('workspace.tools.shapeBuilder'), 'Shift+M'), () => store.shapeBuilderActive, (on) => toggleShapeBuilder(on)),
    mode('measure', Ruler, () => t('workspace.tools.measure'), () => store.measureActive, (on) => toggleMeasure(on)),
    mode('dimension', RulerDimensionLine, () => t('workspace.tools.dimension'), () => store.dimensionToolActive, (on) => toggleDimensionTool(on)),
    tool('crop', Crop, () => withKey(t('toolbarTool.crop'), 'Shift+C')),
    mode('artboard', Frame, () => withKey(t('toolbarTool.artboard'), 'Shift+O'), () => store.artboardToolActive, (on) => toggleArtboardTool(on)),
];

export const ProVectorToolbox: Component = () => (
    <For each={PRO_VECTOR_TOOLS}>{(entry) => (
        <Show when={entry.id !== 'selection'} fallback={
            // Select is a group: box, ellipse, lasso, polygon lasso, Magic Wand.
            <SelectToolGroup testId="pv-tool-selection" badge="V"
                active={() => (store.selectedTool === 'selection' || store.selectedTool === 'lasso') && plain()} />
        }>
        <button
            class="toolbar-btn"
            classList={{ active: entry.active() }}
            data-testid={`pv-tool-${entry.id}`}
            aria-pressed={entry.active()}
            title={entry.title()}
            onClick={() => entry.run()}
        >
            <entry.icon size={16} />
            {entry.hotkey && <span class="hotkey-badge">{entry.hotkey}</span>}
        </button>
        </Show>
    )}</For>
);

export default ProVectorToolbox;
