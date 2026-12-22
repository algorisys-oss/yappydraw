import { Show, type Component } from "solid-js";
import {
    MoveHorizontal, MoveVertical, Dot,
    AlignStartVertical, AlignCenterVertical, AlignEndVertical,
    AlignStartHorizontal, AlignCenterHorizontal, AlignEndHorizontal, Scissors, Link2,
} from "lucide-solid";
import { store, cutPathAtSelectedAnchors, joinSelectedAnchors } from "../../store/app-store";
import { t } from "../../i18n";
import { alignSelectedNodes } from "./actions";
import { currentJoinStyle } from "../../utils/join-style";
import JoinStylePicker from "./join-style-picker";
import type { NodeAlignMode } from "./node-align";

/**
 * The selection bar's Node-tool form: with two or more anchors picked, Average them (across,
 * down, or to one point — Illustrator's Object ▸ Path ▸ Average, Ctrl+Alt+J) or align them to the
 * leftmost / centre / rightmost / top / middle / bottom one (Inkscape's node align). With one or
 * more anchors picked, Cut Path at Selected Anchors (Shift+B); with exactly two, Join them
 * (Shift+J / Ctrl+J), in the join style picked beside the button.
 */
export const NodeBar: Component = () => {
    const btn = (mode: NodeAlignMode, Icon: any, key: string) => (
        <button class="pv-icon" data-testid={`pv-node-${mode}`} title={t(key as any)} onClick={() => alignSelectedNodes(mode)}>
            <Icon size={14} />
        </button>
    );
    return (
        <Show when={store.nodeToolActive && store.selectedTool === 'selection' && store.nodeSelection.length >= 1}>
            <div class="pv-selection-controls" data-testid="pv-node-bar" data-keeps-nodes>
                <button class="pv-icon" data-testid="pv-node-cut" title={`${t('pathCommands.cutAtAnchors')} (Shift+B)`} onClick={() => cutPathAtSelectedAnchors()}>
                    <Scissors size={14} />
                </button>
                <Show when={store.nodeSelection.length === 2}>
                    <button class="pv-icon" data-testid="pv-node-join" title={`${t('pathCommands.joinAnchors')} (Shift+J)`} onClick={() => joinSelectedAnchors(undefined, currentJoinStyle())}>
                        <Link2 size={14} />
                    </button>
                    <JoinStylePicker testId="pv-node-join-style" />
                </Show>
                <Show when={store.nodeSelection.length >= 2}>
                <span class="pv-sep" />
                <span class="pv-field-label">{t('workspace.nodes.average')}</span>
                {btn('average-y', MoveHorizontal, 'workspace.nodes.averageY')}
                {btn('average-x', MoveVertical, 'workspace.nodes.averageX')}
                {btn('average', Dot, 'workspace.nodes.averageBoth')}
                <span class="pv-sep" />
                <span class="pv-field-label">{t('workspace.nodes.align')}</span>
                {btn('left', AlignStartVertical, 'workspace.nodes.left')}
                {btn('center', AlignCenterVertical, 'workspace.nodes.center')}
                {btn('right', AlignEndVertical, 'workspace.nodes.right')}
                {btn('top', AlignStartHorizontal, 'workspace.nodes.top')}
                {btn('middle', AlignCenterHorizontal, 'workspace.nodes.middle')}
                {btn('bottom', AlignEndHorizontal, 'workspace.nodes.bottom')}
                </Show>
            </div>
        </Show>
    );
};

export default NodeBar;
