/**
 * DSL Engine — Renders a DSLDiagram IR to canvas elements via YappyAPI.
 *
 * Delegates layout computation to the LayoutManager, then creates
 * canvas elements (nodes, edges, pools) via the YappyAPI.
 */

import type { DSLDiagram, DSLNode, DSLEdge, DSLPool, RenderOptions, RenderResult } from '../types';
import type { ElementType } from '../../types';
import type { NodePosition } from '../layout/types';
import { resolveShapeType } from '../shape-aliases';
import { getShapeDefaults } from '../shape-defaults';
import { mergeNodeStyle, mergeEdgeStyle, mapStyleToOptions } from './render-helpers';
import { computeLayout } from '../layout/layout-manager';
import { YappyAPI } from '../../api';
import { store, pushToHistory, deleteElements } from '../../store/app-store';

/**
 * Render a DSLDiagram to the canvas.
 */
export function renderDiagram(diagram: DSLDiagram, options?: RenderOptions): RenderResult {
    const nodeIdMap = new Map<string, string>();   // DSL id → canvas element id
    const edgeIdMap = new Map<string, string>();
    const poolIdMap = new Map<string, string>();
    let elementCount = 0;

    pushToHistory();

    // ─── Clear canvas if requested ────────────────────────
    if (options?.clearCanvas) {
        const allIds = store.elements.map(e => e.id);
        if (allIds.length > 0) {
            deleteElements(allIds);
        }
    }

    // ─── Compute layout positions ────────────────────────
    const positions = computeLayout(diagram);

    // ─── Render pools first (they need to exist for containment) ──
    if (diagram.pools && diagram.pools.length > 0) {
        for (const pool of diagram.pools) {
            const poolElementId = renderPool(pool, positions, diagram, options);
            if (poolElementId) {
                poolIdMap.set(pool.id, poolElementId);
                elementCount++;
            }
        }
    }

    // ─── Render nodes ────────────────────────────────────
    const allNodes = flattenNodes(diagram.nodes);
    for (const node of allNodes) {
        const pos = positions.get(node.id);
        const elementId = renderNode(node, pos, diagram, options);
        if (elementId) {
            nodeIdMap.set(node.id, elementId);
            elementCount++;

            // Pool containment
            if (node.pool) {
                const poolCanvasId = poolIdMap.get(node.pool.poolId);
                if (poolCanvasId) {
                    const laneIndex = typeof node.pool.lane === 'number'
                        ? node.pool.lane
                        : findLaneIndex(diagram, node.pool.poolId, node.pool.lane);
                    if (laneIndex >= 0) {
                        YappyAPI.assignToPoolLane(elementId, poolCanvasId, laneIndex);
                    }
                }
            }
        }
    }

    // ─── Render edges ────────────────────────────────────
    if (diagram.edges) {
        for (const edge of diagram.edges) {
            const sourceCanvasId = nodeIdMap.get(edge.from);
            const targetCanvasId = nodeIdMap.get(edge.to);
            if (!sourceCanvasId || !targetCanvasId) continue;

            const edgeElementId = renderEdge(edge, sourceCanvasId, targetCanvasId, diagram);
            if (edgeElementId) {
                const edgeKey = edge.id ?? `${edge.from}->${edge.to}`;
                edgeIdMap.set(edgeKey, edgeElementId);
                elementCount++;
            }
        }
    }

    // ─── Zoom to fit ─────────────────────────────────────
    if (options?.zoomToFit !== false) {
        requestAnimationFrame(() => YappyAPI.zoomToFit());
    }

    return { nodeIdMap, edgeIdMap, poolIdMap, elementCount };
}

// ─── Node Rendering ──────────────────────────────────────

function renderNode(
    node: DSLNode,
    pos: NodePosition | undefined,
    diagram: DSLDiagram,
    options?: RenderOptions
): string | null {
    const resolvedType = resolveShapeType(node.shape) as ElementType;
    const defaults = getShapeDefaults(resolvedType);
    const x = (pos?.x ?? node.x ?? 0) + (options?.offsetX ?? 0);
    const y = (pos?.y ?? node.y ?? 0) + (options?.offsetY ?? 0);
    const w = pos?.width ?? node.width ?? defaults.width;
    const h = pos?.height ?? node.height ?? defaults.height;

    // Merge styles
    const mergedStyle = mergeNodeStyle(node.style, node.shape, diagram.defaults);
    const styleOpts = mapStyleToOptions(mergedStyle);

    // Build element options
    const elementOpts: Record<string, any> = {
        ...styleOpts,
        ...(node.label ? { containerText: node.label } : {}),
        ...(node.tag ? { tag: node.tag } : {}),
    };

    // UML class sections
    if (node.sections) {
        if (node.sections.attributes !== undefined) elementOpts.umlAttributes = node.sections.attributes;
        if (node.sections.methods !== undefined) elementOpts.umlMethods = node.sections.methods;
    }

    // Domain-specific properties (BPMN types, DS values, etc.)
    if (node.properties) {
        Object.assign(elementOpts, node.properties);
    }

    // BPMN shapes use createBpmnShape for proper defaults
    if (resolvedType.startsWith('bpmn')) {
        return YappyAPI.createBpmnShape(
            resolvedType as any,
            x, y, w, h,
            elementOpts
        );
    }

    // Text elements
    if (resolvedType === 'text' && node.label) {
        return YappyAPI.createText(x, y, node.label, elementOpts);
    }

    return YappyAPI.createElement(resolvedType, x, y, w, h, elementOpts);
}

// ─── Edge Rendering ──────────────────────────────────────

function renderEdge(
    edge: DSLEdge,
    sourceCanvasId: string,
    targetCanvasId: string,
    diagram: DSLDiagram
): string | null {
    const mergedStyle = mergeEdgeStyle(edge.style, diagram.defaults);
    const styleOpts = mapStyleToOptions(mergedStyle);

    const connectOpts: Record<string, any> = {
        ...styleOpts,
        type: edge.type ?? 'arrow',
        curveType: edge.curveType ?? 'bezier',
    };

    if (edge.startArrowhead !== undefined) connectOpts.startArrowhead = edge.startArrowhead;
    if (edge.endArrowhead !== undefined) connectOpts.endArrowhead = edge.endArrowhead;

    const connectorId = YappyAPI.connect(sourceCanvasId, targetCanvasId, connectOpts);

    // Add label if present
    if (connectorId && edge.label) {
        YappyAPI.updateElement(connectorId, { containerText: edge.label });
    }

    return connectorId;
}

// ─── Pool Rendering ──────────────────────────────────────

function renderPool(
    pool: DSLPool,
    _positions: Map<string, NodePosition>,
    diagram: DSLDiagram,
    options?: RenderOptions
): string | null {
    const x = (options?.offsetX ?? 0) + 100;
    const y = (options?.offsetY ?? 0) + 100;

    const poolOpts: Record<string, any> = {
        containerText: pool.label ?? pool.id,
        bpmnLaneCount: pool.lanes.length,
        bpmnLaneLabels: pool.lanes.map(l => l.label),
    };

    if (pool.orientation) {
        poolOpts.bpmnOrientation = pool.orientation;
    }

    // Lane colors
    const laneColors = pool.lanes.map(l => l.color).filter(Boolean);
    if (laneColors.length > 0) {
        poolOpts.bpmnLaneColors = pool.lanes.map(l => l.color ?? '');
    }
    const laneTextColors = pool.lanes.map(l => l.textColor).filter(Boolean);
    if (laneTextColors.length > 0) {
        poolOpts.bpmnLaneTextColors = pool.lanes.map(l => l.textColor ?? '');
    }

    // Merge pool style
    if (pool.style) {
        const mergedStyle = mergeNodeStyle(pool.style, 'bpmnPool', diagram.defaults);
        Object.assign(poolOpts, mapStyleToOptions(mergedStyle));
    }

    return YappyAPI.createBpmnShape('bpmnPool', x, y, 600, 300, poolOpts);
}

// ─── Helpers ─────────────────────────────────────────────

/**
 * Flatten nested node children into a single list.
 */
function flattenNodes(nodes: DSLNode[]): DSLNode[] {
    const result: DSLNode[] = [];
    for (const node of nodes) {
        result.push(node);
        if (node.children && node.children.length > 0) {
            result.push(...flattenNodes(node.children));
        }
    }
    return result;
}

/**
 * Find lane index by lane id in a pool definition.
 */
function findLaneIndex(diagram: DSLDiagram, poolId: string, laneId: string): number {
    const pool = diagram.pools?.find(p => p.id === poolId);
    if (!pool) return -1;
    return pool.lanes.findIndex(l => l.id === laneId);
}
