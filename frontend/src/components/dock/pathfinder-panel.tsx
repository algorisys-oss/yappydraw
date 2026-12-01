/**
 * A dock-native Pathfinder panel — the same shape modes, "keep editable" toggle and region
 * operations as the floating Pathfinder strip (they share `PathfinderControls`), but docked
 * instead of hovering over the artwork. Pro Vector gives it a tab in the right dock; in
 * Freeform it is one more panel you can open and dock.
 */
import { type Component, Show } from "solid-js";
import { PathfinderControls, canRunBooleanOp } from "../boolean-ops-toolbar";
import { t } from "../../i18n";
import "../boolean-ops-toolbar.css";

const DockPathfinderPanel: Component = () => (
    <div class="dock-pathfinder" data-testid="dock-pathfinder">
        <Show when={canRunBooleanOp()} fallback={<div class="dock-pathfinder-empty">{t('dockTabs.pathfinderEmpty')}</div>}>
            <PathfinderControls />
        </Show>
    </div>
);

export default DockPathfinderPanel;
