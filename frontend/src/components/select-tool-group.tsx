import { type Component, createSignal, Show, For, createEffect, onCleanup } from "solid-js";
import { Portal } from "solid-js/web";
import { createFlyoutPlacement } from "../utils/tool-flyout";
import { store, setSelectVariant, type SelectVariant } from "../store/app-store";
import { t, type ToolbarToolKey } from "../i18n";
import { MousePointer2, CircleDashed, Lasso, Wand2, ChevronDown } from "lucide-solid";
import "./pen-tool-group.css";
import "./select-tool-group.css";

/** A dashed polygon: the polygon lasso (no stock icon draws one). */
const PolygonLassoIcon: Component<{ size?: number }> = (p) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={p.size ?? 24} height={p.size ?? 24} viewBox="0 0 24 24"
        fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M4 7 12 3l8 6-3 11H7z" stroke-dasharray="3 3" />
        <circle cx="4" cy="7" r="1.6" fill="currentColor" /><circle cx="12" cy="3" r="1.6" fill="currentColor" />
        <circle cx="20" cy="9" r="1.6" fill="currentColor" />
    </svg>
);

export interface SelectShape { v: SelectVariant; icon: Component<{ size?: number }>; labelKey: ToolbarToolKey; hint?: string }
export const SELECT_SHAPES: SelectShape[] = [
    { v: 'box', icon: MousePointer2, labelKey: 'selectBox', hint: 'V' },
    { v: 'ellipse', icon: CircleDashed, labelKey: 'selectEllipse' },
    { v: 'lasso', icon: Lasso, labelKey: 'selectLasso', hint: 'Shift+L' },
    { v: 'polygon', icon: PolygonLassoIcon, labelKey: 'selectPolygon' },
    { v: 'wand', icon: Wand2, labelKey: 'selectWand' },
];

/** The shape the button shows and re-activates: the one in use, else the last one picked. */
const [lastPicked, setLastPicked] = createSignal<SelectVariant>('box');
const groupTool = () => store.selectedTool === 'selection' || store.selectedTool === 'lasso';

/**
 * The Select tool group: one button for box, ellipse, lasso, polygon lasso and Magic Wand.
 * A click on the button picks the shape it shows; a click while it is already active opens
 * the list. `active` lets a workspace add its own conditions (Pro Vector: no mode on top).
 */
const SelectToolGroup: Component<{ active?: () => boolean; testId?: string; badge?: string }> = (props) => {
    const [isOpen, setIsOpen] = createSignal(false);
    let buttonRef: HTMLButtonElement | undefined;
    let dropdownRef: HTMLDivElement | undefined;
    const flyout = createFlyoutPlacement(() => buttonRef);

    const isActive = () => (props.active ? props.active() : groupTool());
    const shown = () => SELECT_SHAPES.find(s => s.v === (isActive() ? store.selectVariant : lastPicked())) ?? SELECT_SHAPES[0];
    createEffect(() => { if (groupTool()) setLastPicked(store.selectVariant); });

    createEffect(() => {
        if (!isOpen()) return;
        const handler = (e: Event) => {
            const target = e.target as Node;
            if (buttonRef?.contains(target) || dropdownRef?.contains(target)) return;
            setIsOpen(false);
        };
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsOpen(false); };
        document.addEventListener('pointerdown', handler);
        document.addEventListener('keydown', onKey);
        onCleanup(() => { document.removeEventListener('pointerdown', handler); document.removeEventListener('keydown', onKey); });
    });

    const pick = (v: SelectVariant) => { setSelectVariant(v); setLastPicked(v); setIsOpen(false); };
    const onClick = () => {
        if (isActive()) { setIsOpen(!isOpen()); return; }
        setSelectVariant(lastPicked());
    };
    const label = (s: SelectShape) => t(`toolbarTool.${s.labelKey}`) + (s.hint ? ` (${s.hint})` : '');

    return (
        <div class="pen-tool-group">
            <button
                ref={buttonRef}
                class={`toolbar-btn ${isActive() ? 'active' : ''}`}
                data-testid={props.testId ?? 'select-tool-group'}
                aria-pressed={isActive()}
                aria-haspopup="menu"
                aria-expanded={isOpen()}
                on:click={onClick}
                title={`${label(shown())} — ${t('toolbarTool.selectGroupHint')}`}
            >
                <div class="tool-icon-wrapper">
                    {(() => { const Icon = shown().icon; return <Icon size={16} />; })()}
                    <ChevronDown size={9} class="submenu-indicator" />
                </div>
                <Show when={props.badge}><span class="hotkey-badge">{props.badge}</span></Show>
            </button>
            <Show when={isOpen()}>
                <Portal>
                    <div ref={el => { dropdownRef = el; flyout.attach(el); }} class="pen-tool-dropdown select-tool-dropdown"
                        role="menu" style={flyout.style()}>
                        <For each={SELECT_SHAPES}>{(s) => (
                            <button
                                role="menuitemradio"
                                aria-checked={isActive() && store.selectVariant === s.v}
                                class={`select-tool-item ${isActive() && store.selectVariant === s.v ? 'active' : ''}`}
                                data-variant={s.v}
                                on:click={() => pick(s.v)}
                            >
                                <s.icon size={16} />
                                <span class="select-tool-label">{t(`toolbarTool.${s.labelKey}`)}</span>
                                <Show when={s.hint}><kbd class="select-tool-key">{s.hint}</kbd></Show>
                            </button>
                        )}</For>
                    </div>
                </Portal>
            </Show>
        </div>
    );
};

export default SelectToolGroup;
