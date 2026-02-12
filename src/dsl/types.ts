/**
 * YappyDraw DSL - Intermediate Representation Types
 *
 * The DSL IR is the central data structure that all adapters produce
 * and the DSL engine consumes. It describes diagrams declaratively
 * using logical node IDs and edge relationships, with layout handled
 * separately by the layout engine.
 */

import type { FillStyle, StrokeStyle, FontFamily, TextAlign, ArrowHead } from '../types';

// ─── Diagram ─────────────────────────────────────────────────────

export interface DSLDiagram {
    version: 1;
    meta?: DSLDiagramMeta;
    layout: DSLLayoutConfig;
    nodes: DSLNode[];
    edges: DSLEdge[];
    groups?: DSLGroup[];
    pools?: DSLPool[];
    defaults?: DSLStyleDefaults;
}

export interface DSLDiagramMeta {
    title?: string;
    description?: string;
    sourceFormat?: 'mermaid' | 'plantuml' | 'yappy-dsl' | string;
}

// ─── Layout ──────────────────────────────────────────────────────

export type DSLLayoutStrategy =
    | 'tree-down'
    | 'tree-right'
    | 'tree-up'
    | 'tree-left'
    | 'grid'
    | 'force'
    | 'swimlane'
    | 'sequence'
    | 'radial'
    | 'mindmap-right'
    | 'manual';

export interface DSLLayoutConfig {
    strategy: DSLLayoutStrategy;
    hSpacing?: number;
    vSpacing?: number;
    columns?: number;
    origin?: { x: number; y: number };
}

// ─── Nodes ───────────────────────────────────────────────────────

export interface DSLNode {
    id: string;
    shape: string;
    label?: string;
    sections?: {
        attributes?: string;
        methods?: string;
    };
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    style?: DSLNodeStyle;
    properties?: Record<string, any>;
    pool?: { poolId: string; lane: number | string };
    tag?: string;
    children?: DSLNode[];
}

export interface DSLNodeStyle {
    strokeColor?: string;
    backgroundColor?: string;
    fillStyle?: FillStyle;
    strokeWidth?: number;
    strokeStyle?: StrokeStyle;
    opacity?: number;
    roughness?: number;
    fontFamily?: FontFamily;
    fontSize?: number;
    textAlign?: TextAlign;
    textColor?: string;
    borderRadius?: number;
}

// ─── Edges ───────────────────────────────────────────────────────

export interface DSLEdge {
    id?: string;
    from: string;
    to: string;
    label?: string;
    type?: 'arrow' | 'line' | 'organicBranch';
    curveType?: 'straight' | 'bezier' | 'elbow';
    startArrowhead?: ArrowHead;
    endArrowhead?: ArrowHead;
    style?: DSLEdgeStyle;
}

export interface DSLEdgeStyle {
    strokeColor?: string;
    strokeWidth?: number;
    strokeStyle?: StrokeStyle;
    opacity?: number;
}

// ─── Groups ──────────────────────────────────────────────────────

export interface DSLGroup {
    id: string;
    label?: string;
    nodeIds: string[];
    style?: DSLNodeStyle;
}

// ─── Pools (BPMN Swimlanes) ─────────────────────────────────────

export interface DSLPool {
    id: string;
    label?: string;
    orientation?: 'horizontal' | 'vertical';
    lanes: DSLLane[];
    style?: DSLNodeStyle;
}

export interface DSLLane {
    id: string;
    label: string;
    color?: string;
    textColor?: string;
}

// ─── Style Defaults ──────────────────────────────────────────────

export interface DSLStyleDefaults {
    node?: DSLNodeStyle;
    edge?: DSLEdgeStyle;
    shapes?: Record<string, DSLNodeStyle>;
}

// ─── Parse/Render Results ────────────────────────────────────────

export interface ParseError {
    line: number;
    column?: number;
    message: string;
}

export interface ParseResult {
    success: boolean;
    diagram?: DSLDiagram;
    errors: ParseError[];
    warnings: ParseError[];
}

export interface RenderOptions {
    clearCanvas?: boolean;
    offsetX?: number;
    offsetY?: number;
    zoomToFit?: boolean;
}

export interface RenderResult {
    nodeIdMap: Map<string, string>;
    edgeIdMap: Map<string, string>;
    poolIdMap: Map<string, string>;
    elementCount: number;
}
