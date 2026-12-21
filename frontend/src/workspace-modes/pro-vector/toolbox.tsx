import { For, type Component } from "solid-js";
import {
    MousePointer2, Spline, PenTool, Pencil, Minus, Square, Circle, Hexagon, Star, Type, Eraser,
    Ruler, Crop, Frame, Scissors, PenLine, Combine,
} from "lucide-solid";
import {
    store, setSelectedTool, toggleNodeTool, toggleMeasure, toggleArtboardTool, exitAllToolModes,
    toggleCutTool, toggleWidthTool, toggleShapeBuilder,
} from "../../store/app-store";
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
    /** The key that already picks it, shown as the badge. */
    hotkey?: string;
    active: () => boolean;
    run: () => void;
}

/** No overlay mode (node, measure, artboard…) is layered on top of the tool. */
const plain = () => !store.nodeToolActive && !store.measureActive && !store.artboardToolActive
    && !store.cutToolActive && !store.widthToolActive && !store.shapeBuilderActive;

const tool = (type: ToolType, icon: ToolboxEntry['icon'], title: () => string, hotkey?: string): ToolboxEntry => ({
    id: type, icon, title, hotkey,
    active: () => store.selectedTool === type && plain(),
    run: () => setSelectedTool(type),
});

/** A mode on the Select tool: back to Select, then switch the mode on (or off if it is on). */
const mode = (id: string, icon: ToolboxEntry['icon'], title: () => string, isOn: () => boolean, set: (on: boolean) => void, hotkey?: string): ToolboxEntry => ({
    id, icon, title, hotkey,
    active: isOn,
    run: () => {
        const was = isOn();
        if (store.selectedTool !== 'selection') setSelectedTool('selection');
        else exitAllToolModes();
        if (!was) set(true);
    },
});

const withKey = (label: string, key?: string) => (key ? `${label} (${key})` : label);

export const PRO_VECTOR_TOOLS: ToolboxEntry[] = [
    tool('selection', MousePointer2, () => withKey(t('toolbarTool.selection'), 'V'), '1'),
    mode('node', Spline, () => withKey(t('workspace.tools.node'), 'N'), () => store.nodeToolActive, (on) => toggleNodeTool(on), 'N'),
    tool('path', PenTool, () => withKey(t('toolbarTool.path'), 'P'), 'P'),
    tool('fineliner', Pencil, () => withKey(t('workspace.tools.pencil'), '7'), '7'),
    tool('line', Minus, () => withKey(t('toolbarTool.line'), 'L'), '6'),
    tool('rectangle', Square, () => withKey(t('toolbarTool.rectangle'), 'R'), '2'),
    tool('circle', Circle, () => withKey(t('toolbarTool.circle'), 'O'), '4'),
    tool('polygon', Hexagon, () => t('workspace.tools.polygon')),
    tool('star', Star, () => t('workspace.tools.star')),
    tool('text', Type, () => withKey(t('toolbarTool.text'), 'T'), '8'),
    tool('eraser', Eraser, () => withKey(t('toolbarTool.eraser'), 'E'), '0'),
    // The path tools a vector editor keeps in its toolbox; until now they were only in the
    // Vector Tools panel, so this workspace's own column had no way to cut a path.
    mode('cut', Scissors, () => t('workspace.tools.cut'), () => store.cutToolActive, (on) => toggleCutTool(on)),
    mode('width', PenLine, () => t('workspace.tools.width'), () => store.widthToolActive, (on) => toggleWidthTool(on)),
    mode('shapeBuilder', Combine, () => withKey(t('workspace.tools.shapeBuilder'), 'Shift+M'), () => store.shapeBuilderActive, (on) => toggleShapeBuilder(on)),
    mode('measure', Ruler, () => t('workspace.tools.measure'), () => store.measureActive, (on) => toggleMeasure(on)),
    tool('crop', Crop, () => withKey(t('toolbarTool.crop'), 'Shift+C')),
    mode('artboard', Frame, () => withKey(t('toolbarTool.artboard'), 'Shift+O'), () => store.artboardToolActive, (on) => toggleArtboardTool(on)),
];

export const ProVectorToolbox: Component = () => (
    <For each={PRO_VECTOR_TOOLS}>{(entry) => (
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
    )}</For>
);

export default ProVectorToolbox;
