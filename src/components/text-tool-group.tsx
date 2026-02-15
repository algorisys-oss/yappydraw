import { type Component, createSignal, Show, For, createEffect, onCleanup } from "solid-js";
import { Portal } from "solid-js/web";
import { store, setSelectedTool, setStore } from "../store/app-store";
import type { ElementType } from "../types";
import { Type, FileText, ChevronDown } from "lucide-solid";
import "./pen-tool-group.css";

export type TextType = 'text' | 'richtext';

const textTools: { type: TextType; icon: Component<{ size?: number; color?: string }>; label: string }[] = [
    { type: 'text', icon: Type, label: 'Text (T or 6)' },
    { type: 'richtext', icon: FileText, label: 'Rich Text (Shift+T)' },
];

const TextToolGroup: Component = () => {
    const [isOpen, setIsOpen] = createSignal(false);
    let buttonRef: HTMLButtonElement | undefined;
    let dropdownRef: HTMLDivElement | undefined;

    createEffect(() => {
        if (isOpen()) {
            const handler = (e: MouseEvent) => {
                const target = e.target as Node;
                if (buttonRef?.contains(target) || dropdownRef?.contains(target)) return;
                setIsOpen(false);
            };
            document.addEventListener('pointerdown', handler);
            onCleanup(() => document.removeEventListener('pointerdown', handler));
        }
    });

    const getCurrentTextTool = () => {
        return textTools.find(t => t.type === store.selectedTextType) || textTools[0];
    };

    const isTextToolActive = () => {
        return ['text', 'richtext'].includes(store.selectedTool);
    };

    const handleSelectText = (textType: TextType) => {
        setStore('selectedTextType', textType);
        setSelectedTool(textType as ElementType);
        setIsOpen(false);
    };

    const handleRightClick = (e: MouseEvent) => {
        e.preventDefault();
        setStore("showPropertyPanel", true);
        setStore("isPropertyPanelMinimized", false);
    };

    const toggleMenu = () => {
        if (!isTextToolActive()) {
            setSelectedTool(store.selectedTextType as ElementType);
        }
        setIsOpen(!isOpen());
    };

    const getDropdownPosition = () => {
        if (!buttonRef) return {};
        const rect = buttonRef.getBoundingClientRect();
        const isMobile = window.innerWidth <= 768;
        if (isMobile) {
            return { bottom: `${window.innerHeight - rect.top + 8}px`, left: '50%', transform: 'translateX(-50%)' };
        }
        return { top: `${rect.bottom + 4}px`, left: `${rect.left}px` };
    };

    return (
        <div class="pen-tool-group">
            <button
                ref={buttonRef}
                class={`toolbar-btn ${isTextToolActive() ? 'active' : ''}`}
                on:click={toggleMenu}
                onContextMenu={handleRightClick}
                title={`${getCurrentTextTool().label} (Click for more)`}
            >
                <div class="tool-icon-wrapper">
                    {(() => {
                        const Icon = getCurrentTextTool().icon;
                        return <Icon size={18} />;
                    })()}
                    <ChevronDown
                        size={9}
                        class="submenu-indicator"
                    />
                </div>
            </button>

            <Show when={isOpen()}>
                <Portal>
                    <div ref={dropdownRef} class="pen-tool-dropdown" style={getDropdownPosition()}>
                        <For each={textTools}>
                            {(tool) => (
                                <button
                                    class={`dropdown-item ${store.selectedTextType === tool.type ? 'active' : ''}`}
                                    on:click={() => handleSelectText(tool.type)}
                                    title={tool.label}
                                >
                                    <tool.icon size={16} />
                                </button>
                            )}
                        </For>
                    </div>
                </Portal>
            </Show>
        </div>
    );
};

export default TextToolGroup;
