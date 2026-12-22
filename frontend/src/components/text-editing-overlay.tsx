/**
 * Text Editing Overlay
 * Renders the floating textarea for editing text on canvas elements.
 * Handles UML class section positioning, table cell editing, auto-resize, and blur/escape commits.
 * Extracted from canvas.tsx.
 */

import { caseText } from '../utils/text-case';
import { type Component, createEffect, createMemo, Show } from "solid-js";
import { Maximize2 } from "lucide-solid";
import { store, setSelectedTool, updateElement, shouldRevertToSelect, darkenElementColors } from "../store/app-store";
import { RenderPipeline } from "../shapes/base/render-pipeline";
import { lineHeightPx as lineHeightOf } from "../utils/text-line-height";
import { measureContainerText, measureWrappedTextHeight, resolveFontFamily, getMeasurementContext, getFontString, kerningOf, containerTextAvailableWidth, containerTextWrapWidth, getMeasurementRenderer } from "../utils/text-utils";
import { fitScale } from "../utils/text-fit";
import { fontShorthand } from "../utils/font-variants";
import { CanvasRenderer } from "../rendering/CanvasRenderer";
import { getElementPreviewBaseState } from "../utils/animation/element-animator";
import { normalizePoints } from "../utils/render-element";
import { getUIShapeDef } from "../config/ui-shape-defs";
// World → WINDOW px, not canvas-local. This overlay is a sibling of `.canvas-drop-zone`,
// so its `position` box is the document, while `worldToScreen` speaks canvas-local px
// (clientX/Y minus the canvas rect). The canvas is inset by the docked chrome
// (`marginLeft/Top` = --dock-left/--dock-top), so the editing textarea opened 46px left
// and 52px above the text it was editing in the default layout — the label jumped out of
// the shape the moment you double-clicked it. Same bug the rulers, symmetry axes and node
// tool had; same cure: overlay-transform owns the origin (and the rotation centre).
import { worldToWindow } from "../utils/overlay-transform";
import type { TableEditingCell } from "../utils/tool-handlers/text-editing-handler";
import type { DrawingElement } from "../types";

interface TextEditingOverlayProps {
    editingId: () => string | null;
    setEditingId: (v: string | null) => void;
    editText: () => string;
    setEditText: (v: string) => void;
    editingProperty: () => 'text' | 'containerText' | 'attributesText' | 'methodsText' | 'tableCell' | `bpmnLaneLabel:${number}`;
    tableEditingCell?: () => TableEditingCell | null;
    canvasRef?: HTMLCanvasElement;
    onCommitText: () => void;
    onTextInputRef: (ref: HTMLTextAreaElement) => void;
    onTableCellNavigate?: (direction: 'right' | 'left' | 'down' | 'up') => void;
    onExpand?: () => void;
}

const TextEditingOverlay: Component<TextEditingOverlayProps> = (props) => {
    let textInputRef: HTMLTextAreaElement | undefined;

    const activeTextElement = () => {
        const id = props.editingId();
        if (!id) return null;
        return store.elements.find(e => e.id === id);
    };

    const handleTextBlur = (e: FocusEvent) => {
        // A panel that edits into this text (Glyphs) keeps the editor open; it commits for us
        // when focus leaves it for anything else.
        if ((e.relatedTarget as HTMLElement | null)?.closest('[data-keep-editing]')) return;
        if (props.editingId()) {
            props.onCommitText();
            // After creating a new text element, switch back to selection (unless tool is locked)
            if (store.selectedTool === 'text' && shouldRevertToSelect()) {
                setSelectedTool('selection');
            }
        }
    };

    // Auto-resize textarea to fit content (skip for fixed-height elements)
    createEffect(() => {
        void props.editText(); // track text changes for re-run
        if (props.editingId() && textInputRef) {
            const el = activeTextElement();
            if (props.editingProperty() === 'tableCell') {
                // Table cells have a fixed height — don't auto-resize
                return;
            }
            if (el && (el.type === 'text' || el.type === 'richtext')) {
                const text = props.editText();
                const fontSize = el.fontSize || (el.type === 'text' ? 20 : 28);
                // Horizontally scaled text: the box is the stretched width, layout is unscaled.
                const sx = el.textScaleX && el.textScaleX > 0 ? el.textScaleX : 1;

                if (el.autoResize) {
                    // Autosize (click-placed): grow BOTH width (longest line) and height
                    // (line count) to fit content; nothing wraps. Mirrors the renderer +
                    // commit measurement so the editor and canvas stay in lock-step.
                    const mctx = getMeasurementContext();
                    mctx.font = getFontString(el);
                    mctx.letterSpacing = el.letterSpacing ? `${el.letterSpacing}px` : '0px';
                    mctx.fontKerning = kerningOf(el);
                    let maxW = 0;
                    for (const line of caseText(el, text).split('\n')) maxW = Math.max(maxW, mctx.measureText(line).width);
                    mctx.letterSpacing = '0px'; // shared context — reset so it doesn't leak
                    mctx.fontKerning = 'auto';
                    const padding = 4;
                    const newWidth = Math.max(maxW + padding * 2, fontSize) * sx;
                    const lineCount = Math.max(1, text.split('\n').length);
                    const newHeight = Math.max(lineCount * lineHeightOf(fontSize, el), lineHeightOf(fontSize, el));

                    if (Math.abs(newWidth - el.width) > 1 || Math.abs(newHeight - el.height) > 1) {
                        updateElement(el.id, { width: newWidth, height: newHeight });
                    }
                    const { scale: sc } = store.viewState;
                    const containerDiv = textInputRef.parentElement as HTMLDivElement;
                    if (containerDiv) {
                        containerDiv.style.width = `${newWidth * sc}px`;
                        containerDiv.style.height = `${newHeight * sc}px`;
                    }
                    textInputRef.style.padding = `${4 * sc}px 4px 0 4px`;
                    return;
                }

                // Fixed-width box (drag-placed): auto-grow height only — unless the text shrinks to
                // fit it (textFit 'shrink'): then the box keeps its size and the text gets smaller.
                const existingWidth = el.width || 200;
                const shrinks = el.textFit === 'shrink';
                const k = shrinks ? fitScale(getMeasurementRenderer(), { ...el, text } as DrawingElement, 'text') : 1;
                const measuredHeight = measureWrappedTextHeight(caseText(el, text), existingWidth / sx, fontSize * k, el.fontFamily, el.letterSpacing, el.lineHeight);
                // Only grow, never shrink — preserve existing height to prevent text jumping
                const newHeight = shrinks ? el.height : Math.max(measuredHeight, el.height, lineHeightOf(fontSize, el));

                // Update element height in store (no history — commit records history)
                if (Math.abs(newHeight - el.height) > 1) {
                    updateElement(el.id, { height: newHeight });
                }

                // Update overlay container and textarea padding to match new height
                const { scale } = store.viewState;
                const textareaHeight = newHeight * scale;
                const containerDiv = textInputRef.parentElement as HTMLDivElement;
                if (containerDiv) {
                    containerDiv.style.height = `${textareaHeight}px`;
                }

                // Recalculate vertical padding using wrapped text height to match canvas renderer
                const totalTextH = measuredHeight * scale;
                const vAlign = el.verticalAlign || 'middle';
                let textPaddingTop = 4 * scale;
                if (vAlign === 'middle') {
                    textPaddingTop = Math.max(0, (textareaHeight - totalTextH) / 2);
                } else if (vAlign === 'bottom') {
                    textPaddingTop = Math.max(0, textareaHeight - totalTextH - 4 * scale);
                }
                textInputRef.style.padding = `${textPaddingTop}px 4px 0 4px`;
                return;
            }
            // Container shapes use fixed height matching element — don't auto-resize
            const isConnector = el && (el.type === 'organicBranch' || el.type === 'line' || el.type === 'arrow');
            if (el && !isConnector && props.editingProperty() === 'containerText') {
                return;
            }
            textInputRef.style.height = '0';
            textInputRef.style.height = textInputRef.scrollHeight + 'px';
        }
    });

    // Focus textarea when editing starts
    createEffect(() => {
        if (props.editingId()) {
            // Use rAF to ensure the textarea has been rendered by the <Show> block
            requestAnimationFrame(() => {
                textInputRef?.focus();
                textInputRef?.select();
            });
        }
    });

    return (
        <Show when={props.editingId() && activeTextElement()}>
            {(_) => {
                const el = activeTextElement()!;
                const baseState = getElementPreviewBaseState(el.id);
                const elX = baseState ? baseState.x : el.x;
                const elY = baseState ? baseState.y : el.y;
                const elW = baseState ? baseState.width : el.width;
                const elH = baseState ? baseState.height : el.height;
                const { scale } = store.viewState;

                // Calculate Center based on Editing Property
                const _center = worldToWindow(elX + elW / 2, elY + elH / 2);
                let centerX = _center.x;
                let centerY = _center.y;
                let textAlign = el.textAlign || 'center';
                let fontSizeVal = el.fontSize || (el.type === 'text' ? 20 : 28);
                let textareaWidth = elW * scale;

                // UML class section positioning
                let isUmlSection = false;
                let umlSectionHeight = 0;

                // Table cell positioning — anchor to top-left of cell
                let isTableCell = false;
                let cellHeight = 0;
                if (props.editingProperty() === 'tableCell' && props.tableEditingCell) {
                    const cell = props.tableEditingCell();
                    if (cell) {
                        isTableCell = true;
                        const _p = worldToWindow(cell.cellX, cell.cellY);
                        centerX = _p.x;
                        centerY = _p.y;
                        textareaWidth = cell.cellW * scale;
                        cellHeight = cell.cellH * scale;
                        fontSizeVal = el.fontSize ?? 14;
                    }
                } else if (el.type === 'organicBranch') {
                    // Position at the bezier curve midpoint (matching path-renderer text position)
                    const pts = normalizePoints(el.points);
                    const controls = el.controlPoints || [];
                    if (pts.length >= 2 && controls.length >= 2) {
                        const start = { x: elX + pts[0].x, y: elY + pts[0].y };
                        const end = { x: elX + pts[pts.length - 1].x, y: elY + pts[pts.length - 1].y };
                        const cp1 = controls[0];
                        const cp2 = controls[1];
                        // Cubic bezier at t=0.5
                        const t = 0.5, k = 0.5;
                        const midX = k*k*k*start.x + 3*k*k*t*cp1.x + 3*k*t*t*cp2.x + t*t*t*end.x;
                        const midY = k*k*k*start.y + 3*k*k*t*cp1.y + 3*k*t*t*cp2.y + t*t*t*end.y;
                        const _p = worldToWindow(midX, midY - 15); // -15 offset up like renderer's textOffset
                        centerX = _p.x;
                        centerY = _p.y;
                        textareaWidth = Math.max(200, Math.abs(elW) * scale);
                    }
                    textAlign = 'center'; // connector renderer always uses center
                    fontSizeVal = el.fontSize || 16;
                } else if ((el.type === 'line' || el.type === 'arrow') && el.controlPoints && el.controlPoints.length > 0) {
                    // Position at bezier curve midpoint for lines/arrows with control points
                    const startPt = { x: elX, y: elY };
                    const endPt = { x: elX + elW, y: elY + elH };
                    const cp = el.controlPoints[0];

                    if (el.controlPoints.length === 1) {
                        // Quadratic bezier midpoint
                        const midX = 0.25 * startPt.x + 0.5 * cp.x + 0.25 * endPt.x;
                        const midY = 0.25 * startPt.y + 0.5 * cp.y + 0.25 * endPt.y;
                        const _p = worldToWindow(midX, midY);
                        centerX = _p.x;
                        centerY = _p.y;
                    } else {
                        // Cubic bezier midpoint (2 CPs)
                        const cp2 = el.controlPoints[1];
                        const t = 0.5, k = 0.5;
                        const midX = k*k*k*startPt.x + 3*k*k*t*cp.x + 3*k*t*t*cp2.x + t*t*t*endPt.x;
                        const midY = k*k*k*startPt.y + 3*k*k*t*cp.y + 3*k*t*t*cp2.y + t*t*t*endPt.y;
                        const _p = worldToWindow(midX, midY);
                        centerX = _p.x;
                        centerY = _p.y;
                    }
                    textareaWidth = Math.max(200, Math.abs(elW) * scale);
                    textAlign = 'center'; // connector renderer always uses center
                    fontSizeVal = el.fontSize || 14;
                } else if ((el.type === 'line' || el.type === 'arrow') && (!el.controlPoints || el.controlPoints.length === 0)) {
                    // Straight line/arrow — midpoint is already computed as default centerX/centerY
                    textareaWidth = Math.max(200, Math.abs(elW) * scale);
                    textAlign = 'center'; // connector renderer always uses center
                    fontSizeVal = el.fontSize || 14;
                } else if (el.type === 'umlClass') {
                    const prop = props.editingProperty();
                    const rawCtx = props.canvasRef ? props.canvasRef.getContext("2d") : null;
                    const renderer = rawCtx ? new CanvasRenderer(rawCtx) : null;

                    let headerHeight = el.umlHeaderHeight ?? 30;
                    if (el.umlHeaderHeight === undefined && el.containerText && renderer) {
                        const metrics = measureContainerText(renderer, el, el.containerText, el.width - 10);
                        headerHeight = Math.max(30, metrics.textHeight + 20);
                    }

                    if (prop === 'containerText') {
                        // Header section — anchor to top of element, height = headerHeight
                        const _p = worldToWindow(elX, elY);
                        centerX = _p.x;
                        centerY = _p.y;
                        umlSectionHeight = headerHeight * scale;
                        isUmlSection = true;
                    } else if (prop === 'attributesText' || prop === 'methodsText') {
                        textAlign = 'left';
                        fontSizeVal = fontSizeVal * 0.9;

                        let attrHeight = el.umlAttrHeight ?? 20;
                        if (el.umlAttrHeight === undefined && el.attributesText && renderer) {
                            const metrics = measureContainerText(renderer, { ...el, fontSize: fontSizeVal }, el.attributesText, el.width - 10);
                            attrHeight = Math.max(20, metrics.textHeight + 10);
                        }

                        if (prop === 'attributesText') {
                            const _p = worldToWindow(elX, elY + headerHeight);
                            centerX = _p.x;
                            centerY = _p.y;
                            umlSectionHeight = attrHeight * scale;
                        } else if (prop === 'methodsText') {
                            const methodOffsetY = headerHeight + attrHeight;
                            const _p = worldToWindow(elX, elY + methodOffsetY);
                            centerX = _p.x;
                            centerY = _p.y;
                            umlSectionHeight = (elH - methodOffsetY) * scale;
                        }
                        isUmlSection = true;
                    }
                } else if (el.type === 'umlInterface' || el.type === 'umlEnum' || el.type === 'umlState') {
                    const prop = props.editingProperty();
                    const rawCtx = props.canvasRef ? props.canvasRef.getContext("2d") : null;
                    const renderer = rawCtx ? new CanvasRenderer(rawCtx) : null;
                    let headerHeight = el.umlHeaderHeight ?? 40;
                    if (el.umlHeaderHeight === undefined && el.containerText && renderer) {
                        const metrics = measureContainerText(renderer, el, el.containerText, el.width - 20);
                        headerHeight = Math.max(40, metrics.textHeight + 30);
                    }

                    if (prop === 'containerText') {
                        // Header section — anchor to top of element, height = headerHeight
                        const _p = worldToWindow(elX, elY);
                        centerX = _p.x;
                        centerY = _p.y;
                        umlSectionHeight = headerHeight * scale;
                        isUmlSection = true;
                    } else if ((prop === 'methodsText' && el.type === 'umlInterface') ||
                               (prop === 'attributesText' && (el.type === 'umlEnum' || el.type === 'umlState'))) {
                        textAlign = 'left';
                        fontSizeVal = fontSizeVal * 0.9;
                        const _p = worldToWindow(elX, elY + headerHeight);
                        centerX = _p.x;
                        centerY = _p.y;
                        umlSectionHeight = (elH - headerHeight) * scale;
                        isUmlSection = true;
                    }
                }

                const fontFamily = resolveFontFamily(el.fontFamily);
                // `el.fontWeight || 'normal'` produced "true normal 16px …" from the old
                // boolean — an invalid shorthand, so the editing textarea silently fell back
                // to the browser default and didn't match the canvas behind it.
                const fontSpec = (px: number) => fontShorthand(el.fontWeight, el.fontStyle, px, fontFamily, el.fontStretch, !!el.smallCaps);

                // For text elements and shapes, use element height for vertical centering
                const isConnectorType = el.type === 'organicBranch' || el.type === 'line' || el.type === 'arrow';
                const textareaHeight = isTableCell ? cellHeight
                    : isUmlSection ? umlSectionHeight
                    : isConnectorType ? Math.max(40, fontSizeVal * scale * 2)
                    : elH * scale;
                // Connectors draw their label at a fixed 1.3; everything else follows the
                // element's own line spacing, so the caret sits on the same lines the canvas
                // draws (a mismatch here makes text jump as you start and stop editing).
                const lineHeightPx = isConnectorType
                    ? fontSizeVal * scale * 1.3
                    : lineHeightOf(fontSizeVal, el) * scale;

                const isStandaloneText = el.type === 'text' || el.type === 'richtext';
                // Shrink on overflow: type at the size the canvas draws, re-fitted as the text
                // changes (the canvas hides the text while it's being edited).
                const fitKind = isStandaloneText ? 'text' as const : 'label' as const;
                const fitK = createMemo(() => {
                    if (el.textFit !== 'shrink' || isTableCell || isConnectorType || isUmlSection || (isStandaloneText && el.autoResize)) return 1;
                    const live = isStandaloneText ? { ...el, text: props.editText() } : { ...el, containerText: props.editText() };
                    return fitScale(getMeasurementRenderer(), live as DrawingElement, fitKind);
                });
                // Container shapes: editing containerText on regular shapes (not connectors)
                const isContainerShape = !isStandaloneText && !isTableCell && !isConnectorType
                    && props.editingProperty() === 'containerText';
                // Use top-left anchoring for text elements, container shapes, and UML sections
                let useTopLeftAnchor = isStandaloneText || isContainerShape;

                let textPaddingTop = 4; // default textarea padding
                let textPaddingH = 4; // horizontal padding

                // For UML class sections: use section-specific height and top-left anchor
                if (isUmlSection) {
                    useTopLeftAnchor = true;
                    textPaddingTop = 5 * scale;
                    textPaddingH = 10 * scale;
                }

                // For standalone text/richtext: compute vertical padding to match canvas renderer
                // Use measureWrappedTextHeight to account for word-wrapped lines (not just explicit \n)
                // measureWrappedTextHeight returns N * lineHeight which matches CSS line-height spacing
                if (isStandaloneText) {
                    const text = props.editText() || '';
                    const wrappedHeight = measureWrappedTextHeight(caseText(el, text), (el.width || 200) / (el.textScaleX || 1), fontSizeVal, el.fontFamily, el.letterSpacing, el.lineHeight);
                    const totalTextH = wrappedHeight * scale;
                    const vAlign = el.verticalAlign || 'middle';
                    if (vAlign === 'top') {
                        textPaddingTop = 4 * scale;
                    } else if (vAlign === 'middle') {
                        textPaddingTop = Math.max(0, (textareaHeight - totalTextH) / 2);
                    } else if (vAlign === 'bottom') {
                        textPaddingTop = Math.max(0, textareaHeight - totalTextH - 4 * scale);
                    }
                }

                // For container shapes: reproduce render-pipeline.ts's text box exactly, so
                // double-clicking doesn't move or re-wrap the label.
                // Canvas formula: startY = cy - textHeight/2 + lineHeight/2 + startYOffset
                let containerShiftX = 0;
                let labelTop: ((live: string, k: number) => number) | null = null;
                if (isContainerShape) {
                    const rawCtx = props.canvasRef ? props.canvasRef.getContext("2d") : null;
                    const renderer = rawCtx ? new CanvasRenderer(rawCtx) : null;
                    const box = { ...el, width: elW, height: elH };
                    if (renderer) {
                      // A function of the live text and the fit, so a shrink-to-fit label stays
                      // where the canvas will draw it as you type (see labelPad below).
                      labelTop = (live: string, k: number) => {
                        const text = live || ' ';
                        const sized = k < 1 ? { ...el, fontSize: (el.fontSize || 28) * k } as DrawingElement : el;
                        const metrics = measureContainerText(renderer, sized, text, containerTextAvailableWidth(box));

                        // Shape-specific Y offset (matching render-pipeline.ts)
                        let startYOffset = 0;
                        if (el.type === 'doubleBanner') startYOffset = -(elH * 0.1);
                        else if (el.type === 'starPerson') startYOffset = elH * 0.15;
                        else if (el.type === 'lightbulb') startYOffset = -(elH * 0.1);
                        else if (el.type === 'signpost') startYOffset = -(elH * 0.15);
                        else {
                            const uiDef = getUIShapeDef(el.type);
                            if (uiDef?.textYOffset) startYOffset = uiDef.textYOffset(el);
                        }

                        // The renderer honours verticalAlign here too — the editor only ever
                        // centred, so a top/bottom-aligned label jumped to the middle on
                        // double-click. 10px is the renderer's `padding`.
                        const vAlign = el.verticalAlign || 'middle';
                        let topWorld: number;
                        if (vAlign === 'top') topWorld = 10 + startYOffset;
                        else if (vAlign === 'bottom') topWorld = elH - metrics.textHeight - 10 + startYOffset;
                        else topWorld = elH / 2 - metrics.textHeight / 2 + startYOffset;
                        // …plus the renderer's hand-drawn baseline nudge and the user's
                        // draggable-label offset, both of which the editor used to ignore.
                        topWorld += (el.fontFamily === 'hand-drawn' ? 2 : 0) + (el.textOffsetY || 0);

                        return Math.max(0, topWorld * scale);
                      };
                      textPaddingTop = labelTop(props.editText(), 1);
                    }
                    // Horizontal: centred text wraps in the shape's INSCRIBED width (a circle
                    // can't use its full box), so pad to that or the editor re-flows the label
                    // onto fewer lines than the canvas drew. Left/right-aligned text is drawn
                    // 10px from the edge, so it keeps the 10px margin.
                    textPaddingH = textAlign === 'center'
                        ? Math.max(0, (elW - containerTextWrapWidth(box)) / 2) * scale
                        : 10 * scale;
                    containerShiftX = (el.textOffsetX || 0) * scale;
                }

                // Anchor at element top-left for text and shapes to avoid
                // translate(-50%,-50%) depending on rendered content size
                // UML sections override posTop/posLeft with centerY/centerX (section-specific position)
                const posTop = isUmlSection ? centerY
                    : useTopLeftAnchor ? worldToWindow(elX, elY).y
                    : isTableCell ? centerY : centerY;
                const posLeft = (isUmlSection ? centerX
                    : useTopLeftAnchor ? worldToWindow(elX, elY).x
                    : isTableCell ? centerX : centerX) + containerShiftX;
                const posTransform = useTopLeftAnchor
                    ? 'none'
                    : isTableCell ? 'none' : 'translate(-50%, -50%)';

                // A shrinking label re-centres as it shrinks; everything else keeps its padding.
                const labelPad = createMemo(() => (labelTop && fitK() < 1 ? labelTop(props.editText(), fitK()) : textPaddingTop));
                return (
                    <div
                        style={{
                            // `fixed`, because posTop/posLeft are WINDOW px (see worldToWindow above).
                            position: 'fixed',
                            top: `${posTop}px`,
                            left: `${posLeft}px`,
                            transform: posTransform,
                            width: `${Math.max(50, textareaWidth)}px`,
                            height: useTopLeftAnchor ? `${textareaHeight}px` : undefined,
                            'min-height': useTopLeftAnchor ? undefined : `${textareaHeight}px`,
                            display: 'flex',
                            'align-items': useTopLeftAnchor ? 'flex-start' : 'center',
                            'justify-content': 'center',
                            'box-sizing': 'border-box',
                            border: useTopLeftAnchor ? 'none' : '1px dashed #007acc',
                            overflow: useTopLeftAnchor ? 'hidden' : undefined,
                            background: isTableCell ? 'rgba(255,255,255,0.95)'
                                : isConnectorType ? 'rgba(255,255,255,0.9)'
                                : (el.type?.startsWith('ds') ? 'rgba(255,255,255,0.9)' : 'transparent'),
                        }}
                    >
                        <Show when={!isTableCell && props.onExpand}>
                            <button
                                title="Expand Editor"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => props.onExpand?.()}
                                style={{
                                    position: 'absolute',
                                    top: '-28px',
                                    right: '0',
                                    width: '24px',
                                    height: '24px',
                                    background: 'var(--bg-panel, #ffffff)',
                                    border: '1px solid var(--border-color, #e5e7eb)',
                                    'border-radius': '4px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    'align-items': 'center',
                                    'justify-content': 'center',
                                    color: 'var(--text-secondary, #6b7280)',
                                    'box-shadow': '0 1px 3px rgba(0,0,0,0.1)',
                                    padding: '0',
                                    'z-index': '1',
                                }}
                            >
                                <Maximize2 size={12} />
                            </button>
                        </Show>
                        <textarea
                            data-text-editor
                            ref={(el) => {
                                textInputRef = el;
                                props.onTextInputRef(el);
                                // Native keydown handler — takes full control of Enter to guarantee newlines
                                el.addEventListener('keydown', (e) => {
                                    if (e.key === 'Escape') {
                                        e.preventDefault();
                                        e.stopImmediatePropagation();
                                        props.onCommitText();
                                        if (shouldRevertToSelect()) {
                                            setSelectedTool('selection');
                                        }
                                        return;
                                    }
                                    // Ctrl/Cmd+Enter: commit text and stay on the current shape
                                    // (keeps it selected; no newline, no new mindmap node).
                                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                                        e.preventDefault();
                                        e.stopImmediatePropagation();
                                        props.onCommitText();
                                        if (shouldRevertToSelect()) {
                                            setSelectedTool('selection');
                                        }
                                        return;
                                    }
                                    // Table cell navigation
                                    if (props.editingProperty() === 'tableCell' && props.onTableCellNavigate) {
                                        if (e.key === 'Tab') {
                                            e.preventDefault();
                                            e.stopImmediatePropagation();
                                            props.onCommitText();
                                            props.onTableCellNavigate(e.shiftKey ? 'left' : 'right');
                                            return;
                                        }
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            e.stopImmediatePropagation();
                                            props.onCommitText();
                                            props.onTableCellNavigate('down');
                                            return;
                                        }
                                    }
                                    // Always manually handle Enter — don't rely on browser default
                                    // This guarantees newlines work regardless of capture-phase interference
                                    if (e.key === 'Enter' && props.editingProperty() !== 'tableCell') {
                                        e.preventDefault();
                                        e.stopImmediatePropagation();
                                        const ta = el;
                                        const start = ta.selectionStart;
                                        const end = ta.selectionEnd;
                                        const val = ta.value;
                                        const newVal = val.slice(0, start) + '\n' + val.slice(end);
                                        ta.value = newVal;
                                        ta.selectionStart = ta.selectionEnd = start + 1;
                                        props.setEditText(newVal);
                                        return;
                                    }
                                    // Stop propagation for all keys to prevent global hotkeys from interfering
                                    e.stopImmediatePropagation();
                                });
                                // Block middle-click (button 1) so an accidental scroll-wheel press
                                // can't trigger the X11 PRIMARY-selection paste on Linux — that was
                                // silently dumping whatever text was last highlighted into the label.
                                // Ctrl/Cmd+V and right-click→Paste are untouched.
                                const blockMiddle = (e: MouseEvent) => { if (e.button === 1) e.preventDefault(); };
                                el.addEventListener('mousedown', blockMiddle);
                                el.addEventListener('auxclick', blockMiddle);
                            }}
                            value={props.editText()}
                            onInput={(e) => props.setEditText(e.currentTarget.value)}
                            onBlur={handleTextBlur}
                            wrap={el.autoResize ? 'off' : 'soft'}
                            style={{
                                // Standalone text with a horizontal scale: type into the unscaled
                                // width, stretched to fill the box, as the canvas draws it.
                                width: isStandaloneText && el.textScaleX && el.textScaleX !== 1 ? `${100 / el.textScaleX}%` : '100%',
                                transform: isStandaloneText && el.textScaleX && el.textScaleX !== 1 ? `scaleX(${el.textScaleX})` : undefined,
                                'transform-origin': 'left top',
                                height: useTopLeftAnchor ? '100%' : undefined,
                                'box-sizing': 'border-box',
                                font: fontSpec(fontSizeVal * fitK() * scale),
                                'letter-spacing': `${(el.letterSpacing || 0) * fitK() * scale}px`,
                                // All Caps: shown in capitals, typed and stored as typed.
                                'text-transform': el.allCaps ? 'uppercase' : undefined,
                                'font-variant-caps': el.smallCaps ? 'small-caps' : undefined,
                                'font-kerning': el.fontKerning === 'none' ? 'none' : undefined,
                                color: RenderPipeline.adjustColor(el.textColor || el.strokeColor || '#000000', darkenElementColors()),
                                background: 'transparent',
                                border: 'none',
                                outline: 'none',
                                margin: 0,
                                padding: useTopLeftAnchor
                                    ? `${labelPad()}px ${textPaddingH}px 0 ${textPaddingH}px`
                                    : '4px',
                                resize: 'none',
                                overflow: 'hidden',
                                'white-space': el.autoResize ? 'pre' : undefined,
                                'text-align': textAlign as any,
                                'line-height': `${lineHeightPx * fitK()}px`,
                                filter: 'none',   // dark adjust now applied to `color` above
                            }}
                        />
                    </div>
                );
            }}
        </Show>
    );
};

export default TextEditingOverlay;
