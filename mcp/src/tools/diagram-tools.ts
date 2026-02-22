/**
 * MCP Diagram CRUD Tools
 *
 * Tools for listing, reading, creating, and deleting Yappy diagrams.
 */

import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { listDiagrams, readDiagram, writeDiagram, deleteDiagram } from '../utils/diagram-store.js';
import type { SlideDocument } from '../utils/diagram-store.js';

// ─── Element Summary Helper ────────────────────────────────────

function summarizeElements(elements: any[]): any[] {
    return elements.map(el => {
        const summary: any = {
            id: el.id,
            type: el.type,
        };

        // Label/text
        if (el.containerText) summary.label = el.containerText;
        else if (el.text) summary.label = el.text;

        // Position
        summary.x = Math.round(el.x);
        summary.y = Math.round(el.y);
        summary.width = Math.round(el.width);
        summary.height = Math.round(el.height);

        // UML-specific
        if (el.attributesText) summary.attributes = el.attributesText;
        if (el.methodsText) summary.methods = el.methodsText;

        // Table-specific
        if (el.tableData) {
            summary.tableData = el.tableData;
            summary.tableRows = el.tableRows;
            summary.tableCols = el.tableCols;
            if (el.tableHeaders) summary.tableHeaders = true;
        }

        // Connector bindings
        if (el.startBinding) {
            summary.startBinding = {
                elementId: el.startBinding.elementId,
            };
        }
        if (el.endBinding) {
            summary.endBinding = {
                elementId: el.endBinding.elementId,
            };
        }

        // Arrowheads
        if (el.startArrowhead) summary.startArrowhead = el.startArrowhead;
        if (el.endArrowhead) summary.endArrowhead = el.endArrowhead;

        // Tags
        if (el.tag) summary.tag = el.tag;

        return summary;
    });
}

// ─── Tool Registration ─────────────────────────────────────────

export function registerDiagramTools(server: McpServer): void {

    // ── list_diagrams ───────────────────────────────────────────

    server.tool(
        'list_diagrams',
        'List all saved Yappy diagrams with metadata (name, element count, last modified)',
        {},
        async () => {
            try {
                const diagrams = listDiagrams();
                return {
                    content: [{
                        type: 'text',
                        text: JSON.stringify({ diagrams, count: diagrams.length }, null, 2),
                    }],
                };
            } catch (error: any) {
                return {
                    content: [{ type: 'text', text: `Error listing diagrams: ${error.message}` }],
                    isError: true,
                };
            }
        }
    );

    // ── read_diagram ────────────────────────────────────────────

    server.tool(
        'read_diagram',
        'Read a Yappy diagram and return its elements, connections, and metadata. Use this to understand what a diagram contains.',
        {
            diagramId: z.string().describe('The diagram file ID (without extension)'),
        },
        async ({ diagramId }) => {
            try {
                const doc = readDiagram(diagramId);
                if (!doc) {
                    return {
                        content: [{ type: 'text', text: `Diagram "${diagramId}" not found` }],
                        isError: true,
                    };
                }

                const elements = doc.elements || [];
                const connectors = elements.filter(el =>
                    ['line', 'arrow', 'bezier', 'elbow', 'polyline', 'organicBranch'].includes(el.type)
                );
                const shapes = elements.filter(el => !connectors.includes(el));

                const summary = {
                    metadata: doc.metadata || {},
                    version: doc.version,
                    layerCount: doc.layers?.length || 0,
                    slideCount: doc.slides?.length || 0,
                    totalElements: elements.length,
                    shapes: summarizeElements(shapes),
                    connections: summarizeElements(connectors),
                };

                return {
                    content: [{
                        type: 'text',
                        text: JSON.stringify(summary, null, 2),
                    }],
                };
            } catch (error: any) {
                return {
                    content: [{ type: 'text', text: `Error reading diagram: ${error.message}` }],
                    isError: true,
                };
            }
        }
    );

    // ── create_diagram ──────────────────────────────────────────

    server.tool(
        'create_diagram',
        'Create a new Yappy diagram from a list of elements. Returns the diagram ID.',
        {
            name: z.string().describe('Name for the diagram'),
            elements: z.array(z.record(z.any())).describe('Array of DrawingElement objects'),
            diagramId: z.string().optional().describe('Custom diagram ID (auto-generated if omitted)'),
        },
        async ({ name, elements, diagramId }) => {
            try {
                const id = diagramId || name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

                const doc: SlideDocument = {
                    version: 4,
                    metadata: {
                        name,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                        docType: 'infinite',
                    },
                    elements: elements,
                    layers: [{
                        id: 'default',
                        name: 'Layer 1',
                        visible: true,
                        locked: false,
                        opacity: 1,
                        order: 0,
                    }],
                    slides: [],
                };

                writeDiagram(id, doc);

                return {
                    content: [{
                        type: 'text',
                        text: JSON.stringify({
                            diagramId: id,
                            name,
                            elementCount: elements.length,
                            message: `Diagram "${name}" created successfully`,
                        }, null, 2),
                    }],
                };
            } catch (error: any) {
                return {
                    content: [{ type: 'text', text: `Error creating diagram: ${error.message}` }],
                    isError: true,
                };
            }
        }
    );

    // ── delete_diagram ──────────────────────────────────────────

    server.tool(
        'delete_diagram',
        'Delete a Yappy diagram by its ID',
        {
            diagramId: z.string().describe('The diagram file ID to delete'),
        },
        async ({ diagramId }) => {
            try {
                const deleted = deleteDiagram(diagramId);
                if (!deleted) {
                    return {
                        content: [{ type: 'text', text: `Diagram "${diagramId}" not found` }],
                        isError: true,
                    };
                }

                return {
                    content: [{
                        type: 'text',
                        text: JSON.stringify({ success: true, message: `Diagram "${diagramId}" deleted` }),
                    }],
                };
            } catch (error: any) {
                return {
                    content: [{ type: 'text', text: `Error deleting diagram: ${error.message}` }],
                    isError: true,
                };
            }
        }
    );
}
