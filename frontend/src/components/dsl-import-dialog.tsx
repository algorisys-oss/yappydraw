/**
 * DSL Import Dialog
 * Modal for importing diagrams from text (YappyDSL or JSON format).
 * Auto-detects format, shows errors, allows layout override.
 */

import { t } from '../i18n';
import { type Component, createSignal, createEffect, onCleanup, Show, For } from "solid-js";
import { X, FileText, AlertTriangle, Check } from "lucide-solid";
import { parseDSL, detectDSLFormat, renderDiagram } from "../dsl";
import type { ParseResult, DSLLayoutStrategy } from "../dsl";
import { isMarkdownSlideContent, parseMarkdownToSlides } from "../utils/markdown-to-slides";
import { store, loadDocument } from "../store/app-store";
import { readyToReplace } from '../storage/drawings-store';
import { showToast } from "./toast";
import { viewportCenter } from "../utils/image-actions";
import "./dsl-import-dialog.css";

interface DSLImportDialogProps {
    isOpen: boolean;
    onClose: () => void;
    initialText?: string;
}

const LAYOUT_OPTIONS: { value: DSLLayoutStrategy | ''; label: string }[] = [
    { value: '', label: 'Auto (from DSL)' },
    { value: 'tree-down', label: 'Tree - Top Down' },
    { value: 'tree-right', label: 'Tree - Left to Right' },
    { value: 'tree-left', label: 'Tree - Right to Left' },
    { value: 'tree-up', label: 'Tree - Bottom Up' },
    { value: 'grid', label: 'Grid' },
    { value: 'sequence', label: 'Sequence' },
    { value: 'radial', label: 'Radial' },
    { value: 'manual', label: 'Manual (x/y positions)' },
];

const DSLImportDialog: Component<DSLImportDialogProps> = (props) => {
    let textareaRef: HTMLTextAreaElement | undefined;
    const [inputText, setInputText] = createSignal('');
    const [layoutOverride, setLayoutOverride] = createSignal<string>('');
    const [parseResult, setParseResult] = createSignal<ParseResult | null>(null);
    const [detectedFormat, setDetectedFormat] = createSignal<'json' | 'text' | 'mermaid' | 'markdown' | ''>('');

    // Escape key
    createEffect(() => {
        if (props.isOpen) {
            const handleKeyDown = (e: KeyboardEvent) => {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    props.onClose();
                }
            };
            window.addEventListener('keydown', handleKeyDown);
            onCleanup(() => window.removeEventListener('keydown', handleKeyDown));

            // Load initial text if provided
            if (props.initialText) {
                setInputText(props.initialText);
            }

            // Focus textarea on open
            requestAnimationFrame(() => textareaRef?.focus());
        }
    });

    // Live validation on input change
    createEffect(() => {
        const text = inputText();
        if (!text.trim()) {
            setParseResult(null);
            setDetectedFormat('');
            return;
        }

        // Ask the DSL module what it will do with this text rather than sniffing it
        // here — a second, looser copy of that logic is what made every YSL source
        // (which opens with `---` frontmatter) look like a Markdown slide break.
        // Markdown is the fallback, claimed only when this is not a diagram.
        const trimmed = text.trim();
        const dslFormat = detectDSLFormat(trimmed);
        if (dslFormat) {
            setDetectedFormat(dslFormat);
        } else if (isMarkdownSlideContent(trimmed)) {
            setDetectedFormat('markdown');
            // Don't parse as DSL — markdown handled separately
            setParseResult(null);
            return;
        } else {
            setDetectedFormat('text');
        }

        const result = parseDSL(text);
        setParseResult(result);
    });

    const handleImport = async () => {
        // Markdown → slides import
        if (detectedFormat() === 'markdown') {
            try {
                const doc = parseMarkdownToSlides(inputText());
                if (!await readyToReplace()) return;
                loadDocument(doc);
                const slideCount = doc.slides?.length || 0;
                showToast(`Markdown imported — ${slideCount} slides`, 'success');
            } catch (err: any) {
                showToast(`Import failed: ${err.message}`, 'error');
            }
            props.onClose();
            setInputText('');
            return;
        }

        const result = parseResult();
        if (!result?.success || !result.diagram) return;

        const diagram = { ...result.diagram };

        // Apply layout override if set
        const override = layoutOverride();
        if (override) {
            diagram.layout = { ...diagram.layout, strategy: override as DSLLayoutStrategy };
        }

        // Draw into the document you are in. Importing used to pass `clearCanvas: true`,
        // which deletes every element and forces the document back to an infinite canvas —
        // so importing a diagram onto a drawing you were working on threw the drawing away.
        // With content already on the canvas, place the diagram at the viewport instead and
        // leave the view where it is; an empty canvas still gets the fit-to-screen treatment.
        const hasContent = store.elements.length > 0;
        const origin = hasContent ? viewportCenter() : { x: 0, y: 0 };
        renderDiagram(diagram, {
            clearCanvas: false,
            offsetX: origin.x,
            offsetY: origin.y,
            zoomToFit: !hasContent,
        });
        props.onClose();
        setInputText('');
        setParseResult(null);
    };

    const canImport = () => {
        if (detectedFormat() === 'markdown') return inputText().trim().length > 0;
        return parseResult()?.success === true;
    };

    const nodeCount = () => parseResult()?.diagram?.nodes?.length ?? 0;
    const edgeCount = () => parseResult()?.diagram?.edges?.length ?? 0;

    return (
        <Show when={props.isOpen}>
            <div class="dsl-import-overlay" onClick={(e) => { if (e.target === e.currentTarget && !window.getSelection()?.toString()) props.onClose(); }}>
                <div role="dialog" aria-modal="true" class="dsl-import-modal" onClick={(e) => e.stopPropagation()}>
                    {/* Header */}
                    <div class="dsl-import-header">
                        <div class="dsl-import-title">
                            <FileText size={18} />
                            <h3>Import Diagram from Text</h3>
                        </div>
                        <button aria-label={t('common.close')} class="close-btn" onClick={props.onClose}>
                            <X size={20} />
                        </button>
                    </div>

                    {/* Toolbar */}
                    <div class="dsl-import-toolbar">
                        <div class="dsl-import-format">
                            <Show when={detectedFormat()}>
                                <span class={`format-badge ${detectedFormat() === 'markdown' ? 'format-badge-markdown' : ''}`}>
                                    {detectedFormat() === 'json' ? 'JSON' : detectedFormat() === 'mermaid' ? 'Mermaid' : detectedFormat() === 'markdown' ? 'Markdown → Slides' : 'Text DSL'}
                                </span>
                            </Show>
                        </div>
                        <div class="dsl-import-layout-select">
                            <label>Layout:</label>
                            <select
                                value={layoutOverride()}
                                onChange={(e) => setLayoutOverride(e.currentTarget.value)}
                            >
                                <For each={LAYOUT_OPTIONS}>
                                    {(opt) => <option value={opt.value}>{opt.label}</option>}
                                </For>
                            </select>
                        </div>
                    </div>

                    {/* Editor */}
                    <div class="dsl-import-body">
                        <textarea
                            ref={textareaRef}
                            class="dsl-import-textarea"
                            placeholder={`Paste your diagram here...\n\nJSON format:\n{"layout":{"strategy":"tree-down"}, "nodes":[...], "edges":[...]}\n\nText format:\n---\nlayout: tree-down\n---\nstart [circle] "Start"\nprocess [rect] "Process"\nstart -> process`}
                            value={inputText()}
                            onInput={(e) => setInputText(e.currentTarget.value)}
                            spellcheck={false}
                        />
                    </div>

                    {/* Status / Errors */}
                    <div class="dsl-import-status">
                        <Show when={detectedFormat() === 'markdown'}>
                            <div class="dsl-status-success">
                                <Check size={14} />
                                <span>Markdown detected — will create slides from headings and content</span>
                            </div>
                        </Show>
                        <Show when={parseResult()?.success}>
                            <div class="dsl-status-success">
                                <Check size={14} />
                                <span>Valid — {nodeCount()} nodes, {edgeCount()} edges</span>
                            </div>
                        </Show>
                        <Show when={parseResult() && !parseResult()!.success}>
                            <div class="dsl-status-errors">
                                <AlertTriangle size={14} />
                                <div class="dsl-error-list">
                                    <For each={parseResult()!.errors}>
                                        {(err) => (
                                            <div class="dsl-error-item">
                                                {err.line > 0 ? `Line ${err.line}: ` : ''}{err.message}
                                            </div>
                                        )}
                                    </For>
                                </div>
                            </div>
                        </Show>
                        <Show when={parseResult()?.warnings && parseResult()!.warnings.length > 0}>
                            <div class="dsl-status-warnings">
                                <For each={parseResult()!.warnings}>
                                    {(w) => (
                                        <div class="dsl-warning-item">
                                            {w.line > 0 ? `Line ${w.line}: ` : ''}{w.message}
                                        </div>
                                    )}
                                </For>
                            </div>
                        </Show>
                    </div>

                    {/* Footer */}
                    <div class="dsl-import-footer">
                        <button class="dsl-import-cancel-btn" onClick={props.onClose}>
                            Cancel
                        </button>
                        <button
                            class="dsl-import-btn"
                            disabled={!canImport()}
                            onClick={handleImport}
                        >
                            {detectedFormat() === 'markdown' ? 'Import Slides' : 'Import Diagram'}
                        </button>
                    </div>
                </div>
            </div>
        </Show>
    );
};

export default DSLImportDialog;
