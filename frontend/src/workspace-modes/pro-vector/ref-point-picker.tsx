import { For, type Component } from "solid-js";
import { t } from "../../i18n";
import { REF_POINTS } from "./selection-math";
import { refPointId, setRefPointId } from "./ref-point";

/**
 * The 3×3 reference-point picker at the start of the selection bar (Illustrator's Transform
 * panel proxy). Each dot is a button; the lit one is the point X/Y measure and W/H keep fixed.
 */
export const RefPointPicker: Component<{ testId?: string }> = (props) => (
    <div class="pv-ref" role="group" aria-label={t('workspace.selection.ref.title')} title={t('workspace.selection.ref.title')} data-testid={props.testId ?? 'pv-ref'}>
        <For each={REF_POINTS}>{(id) => (
            <button
                type="button"
                class="pv-ref-dot"
                classList={{ 'is-on': refPointId() === id }}
                aria-pressed={refPointId() === id}
                title={`${t('workspace.selection.ref.title')}: ${t(`workspace.selection.ref.${id}`)}`}
                aria-label={t(`workspace.selection.ref.${id}`)}
                data-testid={`${props.testId ?? 'pv-ref'}-${id}`}
                onClick={() => setRefPointId(id)}
            />
        )}</For>
    </div>
);

export default RefPointPicker;
