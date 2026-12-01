import { Show, type Component } from "solid-js";
import { Dynamic } from "solid-js/web";
import { activeWorkspaceModeDef } from "./session";
import type { WorkspaceSlotName } from "./types";

/**
 * A place in the shell where the active workspace mode may mount its own chrome. Renders
 * nothing when the mode has no component for it, so the shell can carry every slot
 * unconditionally — and never needs to know which modes exist.
 */
export const WorkspaceSlot: Component<{ name: WorkspaceSlotName }> = (props) => {
    const comp = () => activeWorkspaceModeDef().chrome?.[props.name];
    return (
        <Show when={comp()} keyed>
            {(c) => <Dynamic component={c} />}
        </Show>
    );
};

export default WorkspaceSlot;
