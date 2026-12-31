import { type Component, createSignal, createEffect, For, Show } from "solid-js";
import { store, toggleCommandPalette } from "../store/app-store";
import { searchCommands } from "../utils/command-registry";
import { execute, disabledReason } from "../commands/execute";
import { t } from "../i18n";
import { parseQuickCommand, type QuickCommand } from "../utils/quick-command";
import { measureUnit } from "../utils/measure-settings";
import { showToast } from "./toast";
import "./command-palette.css";

const QUICK = 'quick-command';

/** The row's text: what the typed command will do. */
const quickLabel = (q: QuickCommand): string => {
    // A bare number is in the document's unit; one that names its own unit, or a sum, is shown as typed.
    const len = (s: string) => (/^[\d.,]+$/.test(s) ? `${s} ${measureUnit()}` : s);
    switch (q.kind) {
        case 'fill': case 'stroke':
            return t(q.color === 'transparent' ? `quickCommand.${q.kind}None` : `quickCommand.${q.kind}`, { value: q.color });
        case 'hatch': return t('quickCommand.hatch', { value: t(`hatch.${q.hatch}`) });
        case 'rename': return t('quickCommand.rename', { value: q.name });
        case 'rotate': return t('quickCommand.rotate', { value: q.expr.replace(/\s*(°|deg)$/i, '') });
        case 'opacity': case 'zoom': return t(`quickCommand.${q.kind}`, { value: q.expr });
        case 'size': return t('quickCommand.size', { value: `${len(q.expr)} × ${len(q.expr2)}` });
        default: return t(`quickCommand.${q.kind}`, { value: len(q.expr) });
    }
};

const CommandPalette: Component = () => {
    const [query, setQuery] = createSignal("");
    const [selectedIndex, setSelectedIndex] = createSignal(0);
    let inputRef: HTMLInputElement | undefined;

    const filter = () => store.commandPaletteFilter ?? undefined;
    /**
     * Each row carries why it cannot run, if it cannot. Shown rather than hidden (D5): a
     * command you can see and are told the precondition for is how you learn what it needs;
     * a command that has vanished teaches nothing.
     */
    const results = () => {
        const found = searchCommands(query(), filter())
            .map(c => ({ ...c, disabled: disabledReason(c.id) }));
        const q = quick();
        return q ? [{
            id: QUICK, label: quickLabel(q), category: 'Actions' as const, shortcut: undefined,
            disabled: q.kind !== 'zoom' && !store.selection.length ? t('quickCommand.needSelection') : null,
        }, ...found] : found;
    };

    /** What was typed, when it is a command with a value (`w 280`): it goes first in the list. */
    const quick = () => (filter() ? null : parseQuickCommand(query(), measureUnit()));

    /**
     * Every invocation goes through `execute` — never `item.action()` — so a palette command
     * is one labelled, atomic undo step, and a failure rolls back and says so. Enter and click
     * share this so they cannot drift apart.
     */
    const run = (id: string) => {
        if (id === QUICK) {
            const q = quick();
            if (!q || (q.kind !== 'zoom' && !store.selection.length)) return;
            toggleCommandPalette(false);
            import('../utils/quick-command-run').then(m => { m.runQuickCommand(q); }, () => showToast(t('common.loadFailed'), 'error'));
            return;
        }
        if (disabledReason(id)) return;   // a greyed row is inert
        execute(id);
        toggleCommandPalette(false);
    };

    createEffect(() => {
        if (store.showCommandPalette) {
            setQuery("");
            setSelectedIndex(0);
            setTimeout(() => inputRef?.focus(), 10);
        }
    });

    const handleKeyDown = (e: KeyboardEvent) => {
        const items = results();
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelectedIndex((i) => (i + 1) % items.length);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSelectedIndex((i) => (i - 1 + items.length) % items.length);
        } else if (e.key === "Enter") {
            e.preventDefault();
            const item = items[selectedIndex()];
            if (item) run(item.id);
        } else if (e.key === "Escape") {
            e.preventDefault();
            toggleCommandPalette(false);
        }
    };

    const placeholder = () => {
        const f = filter();
        if (f === 'Shapes') return t("commandPalette.placeholderShapes");
        return t("commandPalette.placeholder");
    };

    return (
        <Show when={store.showCommandPalette}>
            <div class="command-palette-backdrop" onClick={(e) => { if (e.target === e.currentTarget && !window.getSelection()?.toString()) toggleCommandPalette(false); }}>
                <div class="command-palette-container" role="dialog" aria-modal="true" aria-label={t('commandPalette.dialogLabel')} onClick={(e) => e.stopPropagation()}>
                    <div class="command-palette-search">
                        <input
                            ref={inputRef}
                            type="text"
                            placeholder={placeholder()}
                            value={query()}
                            onInput={(e) => {
                                setQuery(e.currentTarget.value);
                                setSelectedIndex(0);
                            }}
                            onKeyDown={handleKeyDown}
                        />
                    </div>
                    <div class="command-palette-results">
                        <For each={results()}>
                            {(item, index) => (
                                <div
                                    class={`command-palette-item ${index() === selectedIndex() ? "selected" : ""} ${item.disabled ? "disabled" : ""}`}
                                    onClick={() => run(item.id)}
                                    onMouseEnter={() => setSelectedIndex(index())}
                                >
                                    <div class="command-palette-item-info">
                                        <span class="command-palette-item-category">{t(`commandCategory.${item.category}`)}</span>
                                        <span class="command-palette-item-label">{item.label}</span>
                                        <Show when={item.disabled}>
                                            <span class="command-palette-item-reason">{item.disabled}</span>
                                        </Show>
                                    </div>
                                    <Show when={item.shortcut}>
                                        <span class="command-palette-item-shortcut">{item.shortcut}</span>
                                    </Show>
                                </div>
                            )}
                        </For>
                        <Show when={results().length === 0}>
                            <div class="command-palette-no-results">{t("commandPalette.noResults")}</div>
                        </Show>
                    </div>
                    <div class="command-palette-footer">
                        <span>{t("commandPalette.hintNavigate")}</span>
                        <span>{t("commandPalette.hintSelect")}</span>
                        <span>{t("commandPalette.hintClose")}</span>
                        <Show when={!filter()}>
                            <span>{t("commandPalette.hintQuick")}</span>
                            <span>{t("commandPalette.hintShapes")}</span>
                        </Show>
                    </div>
                </div>
            </div>
        </Show>
    );
};

export default CommandPalette;
