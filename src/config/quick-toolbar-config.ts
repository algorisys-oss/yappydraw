/**
 * Quick Toolbar Configuration
 * Maps element type families to the compact quick-property controls shown in the floating toolbar.
 */

import type { ElementType } from '../types';

/** Broad families that group element types for toolbar purposes */
export type ElementFamily = 'shape' | 'connector' | 'text' | 'drawing' | 'image';

/** Control types that can render in the compact toolbar */
export type QuickControlType = 'color-dot' | 'icon-toggle' | 'icon-select' | 'mini-slider';

export interface QuickPropertyDef {
    key: string;                // DrawingElement property key
    controlType: QuickControlType;
    label: string;              // tooltip text
    // For icon-select
    options?: { value: any; icon: string; label: string }[];
    // For mini-slider
    min?: number;
    max?: number;
    step?: number;
}

/** 8 preset colors for quick color pickers */
export const QUICK_COLORS = [
    '#000000', '#e03131', '#e8590c', '#fcc419',
    '#2f9e44', '#1971c2', '#6741d9', '#ffffff'
];

const CONNECTOR_TYPES: ElementType[] = ['line', 'arrow', 'bezier', 'organicBranch', 'polyline'];
const DRAWING_TYPES: ElementType[] = ['fineliner', 'inkbrush', 'marker'];
const TOOL_TYPES: (ElementType | 'lasso')[] = ['eraser', 'pan', 'selection', 'laser', 'ink', 'lasso'];

/** Classify an element type into its family */
export function getElementFamily(type: ElementType): ElementFamily | null {
    if (TOOL_TYPES.includes(type)) return null;
    if (CONNECTOR_TYPES.includes(type)) return 'connector';
    if (type === 'text') return 'text';
    if (DRAWING_TYPES.includes(type)) return 'drawing';
    if (type === 'image') return 'image';
    return 'shape';
}

/** Quick properties for shapes (rectangle, circle, diamond, star, etc.) */
const shapeProperties: QuickPropertyDef[] = [
    { key: 'strokeColor', controlType: 'color-dot', label: 'Stroke Color' },
    { key: 'backgroundColor', controlType: 'color-dot', label: 'Fill Color' },
    {
        key: 'strokeStyle', controlType: 'icon-select', label: 'Stroke Style',
        options: [
            { value: 'solid', icon: 'solid', label: 'Solid' },
            { value: 'dashed', icon: 'dashed', label: 'Dashed' },
            { value: 'dotted', icon: 'dotted', label: 'Dotted' },
        ]
    },
    { key: 'opacity', controlType: 'mini-slider', label: 'Opacity', min: 0, max: 100, step: 5 },
];

/** Quick properties for connectors (line, arrow, bezier) */
const connectorProperties: QuickPropertyDef[] = [
    { key: 'strokeColor', controlType: 'color-dot', label: 'Stroke Color' },
    {
        key: 'strokeStyle', controlType: 'icon-select', label: 'Stroke Style',
        options: [
            { value: 'solid', icon: 'solid', label: 'Solid' },
            { value: 'dashed', icon: 'dashed', label: 'Dashed' },
            { value: 'dotted', icon: 'dotted', label: 'Dotted' },
        ]
    },
    {
        key: 'curveType', controlType: 'icon-select', label: 'Line Type',
        options: [
            { value: 'straight', icon: 'straight', label: 'Straight' },
            { value: 'bezier', icon: 'curve', label: 'Curved' },
            { value: 'elbow', icon: 'elbow', label: 'Elbow' },
        ]
    },
    {
        key: 'endArrowhead', controlType: 'icon-select', label: 'End Arrow',
        options: [
            { value: null, icon: 'none', label: 'None' },
            { value: 'arrow', icon: 'arrow', label: 'Arrow' },
            { value: 'triangle', icon: 'triangle', label: 'Triangle' },
            { value: 'diamond', icon: 'diamond', label: 'Diamond' },
        ]
    },
];

/** Quick properties for text elements */
const textProperties: QuickPropertyDef[] = [
    { key: 'strokeColor', controlType: 'color-dot', label: 'Text Color' },
    {
        key: 'fontFamily', controlType: 'icon-select', label: 'Font',
        options: [
            { value: 'hand-drawn', icon: 'fontHand', label: 'Hand-drawn' },
            { value: 'sans-serif', icon: 'fontSans', label: 'Sans-serif' },
            { value: 'monospace', icon: 'fontMono', label: 'Monospace' },
        ]
    },
    { key: 'fontSize', controlType: 'mini-slider', label: 'Font Size', min: 8, max: 200, step: 2 },
    { key: 'fontWeight', controlType: 'icon-toggle', label: 'Bold' },
    { key: 'fontStyle', controlType: 'icon-toggle', label: 'Italic' },
    {
        key: 'textAlign', controlType: 'icon-select', label: 'Text Align',
        options: [
            { value: 'left', icon: 'alignLeft', label: 'Left' },
            { value: 'center', icon: 'alignCenter', label: 'Center' },
            { value: 'right', icon: 'alignRight', label: 'Right' },
        ]
    },
];

/** Quick properties for freehand drawing tools */
const drawingProperties: QuickPropertyDef[] = [
    { key: 'strokeColor', controlType: 'color-dot', label: 'Stroke Color' },
    { key: 'strokeWidth', controlType: 'mini-slider', label: 'Stroke Width', min: 1, max: 20, step: 1 },
];

/** Quick properties for images */
const imageProperties: QuickPropertyDef[] = [
    { key: 'opacity', controlType: 'mini-slider', label: 'Opacity', min: 0, max: 100, step: 5 },
];

const familyConfigs: Record<ElementFamily, QuickPropertyDef[]> = {
    shape: shapeProperties,
    connector: connectorProperties,
    text: textProperties,
    drawing: drawingProperties,
    image: imageProperties,
};

/** Get the quick property definitions for a given element type */
export function getQuickPropertiesForType(type: ElementType): QuickPropertyDef[] {
    const family = getElementFamily(type);
    if (!family) return [];
    const props = familyConfigs[family];
    if (type === 'table') {
        return props.filter(p => p.key !== 'backgroundColor');
    }
    return props;
}
