/**
 * MCP Rocket Backend Tools
 *
 * Tools for analyzing diagrams, converting to Rocket Backend schemas,
 * and generating diagrams from Rocket schemas.
 */

import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { readDiagram } from '../utils/diagram-store.js';
import { analyzeDiagramElements } from '../utils/dsl-helpers.js';
import { callExportToRocket, callRocketSchemaToDSL } from '../utils/rocket-bridge.js';

// ─── Tool Registration ─────────────────────────────────────────

export function registerRocketTools(server: McpServer): void {

    // ── analyze_diagram ─────────────────────────────────────────

    server.tool(
        'analyze_diagram',
        'Analyze a Yappy diagram and extract entities, relationships, and structure. Identifies table shapes and UML classes as database entities, and connectors as relationships with cardinality.',
        {
            diagramId: z.string().describe('The diagram file ID to analyze'),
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

                const analysis = analyzeDiagramElements(doc.elements || []);

                return {
                    content: [{
                        type: 'text',
                        text: JSON.stringify(analysis, null, 2),
                    }],
                };
            } catch (error: any) {
                return {
                    content: [{ type: 'text', text: `Error analyzing diagram: ${error.message}` }],
                    isError: true,
                };
            }
        }
    );

    // ── diagram_to_rocket_schema ────────────────────────────────

    server.tool(
        'diagram_to_rocket_schema',
        'Convert a Yappy diagram into a Rocket Backend import JSON schema. Extracts entities from table/UML class shapes and relations from connectors. The output can be directly imported into Rocket Backend via POST /api/:app/_admin/import.',
        {
            diagramId: z.string().describe('The diagram file ID to convert'),
            appName: z.string().optional().describe('Rocket Backend app name (for context)'),
            softDelete: z.boolean().optional().describe('Enable soft delete (adds deleted_at field). Default: false'),
        },
        async ({ diagramId, appName, softDelete }) => {
            try {
                const doc = readDiagram(diagramId);
                if (!doc) {
                    return {
                        content: [{ type: 'text', text: `Diagram "${diagramId}" not found` }],
                        isError: true,
                    };
                }

                // Build a DSLDiagram IR from the drawn elements
                const dslDiagram = elementsToDSLDiagram(doc.elements || []);

                // Call the Rocket exporter from the main Yappy source
                const result = await callExportToRocket(dslDiagram, { appName, softDelete });

                if (!result.success) {
                    return {
                        content: [{
                            type: 'text',
                            text: JSON.stringify({
                                success: false,
                                errors: result.errors,
                                warnings: result.warnings,
                            }, null, 2),
                        }],
                        isError: true,
                    };
                }

                return {
                    content: [{
                        type: 'text',
                        text: JSON.stringify({
                            success: true,
                            schema: result.schema,
                            warnings: result.warnings,
                            usage: `Import this JSON into Rocket Backend:\n  curl -X POST http://localhost:8080/api/${appName || '<app>'}/_admin/import -H "Authorization: Bearer <token>" -H "Content-Type: application/json" -d '<this JSON>'`,
                        }, null, 2),
                    }],
                };
            } catch (error: any) {
                return {
                    content: [{ type: 'text', text: `Error converting diagram: ${error.message}` }],
                    isError: true,
                };
            }
        }
    );

    // ── rocket_schema_to_dsl ────────────────────────────────────

    server.tool(
        'rocket_schema_to_dsl',
        'Convert a Rocket Backend schema (import/export JSON) into a Yappy DSL diagram. The output can be imported into YappyDraw to visualize the database schema.',
        {
            schema: z.record(z.any()).describe('Rocket Backend import/export JSON schema'),
        },
        async ({ schema }) => {
            try {
                const dslDiagram = await callRocketSchemaToDSL(schema);

                return {
                    content: [{
                        type: 'text',
                        text: JSON.stringify({
                            dslJson: dslDiagram,
                            usage: 'Import in YappyDraw: window.Yappy.importDSL(JSON.stringify(<dslJson>))',
                        }, null, 2),
                    }],
                };
            } catch (error: any) {
                return {
                    content: [{ type: 'text', text: `Error converting schema: ${error.message}` }],
                    isError: true,
                };
            }
        }
    );
}

// ─── Helper: DrawingElements → DSLDiagram ───────────────────────

/**
 * Convert raw DrawingElements (from a saved diagram) into a DSLDiagram IR
 * that the Rocket exporter can process.
 */
function elementsToDSLDiagram(elements: any[]): any {
    const ENTITY_TYPES = new Set(['umlClass', 'table']);
    const CONNECTOR_TYPES = new Set(['line', 'arrow', 'bezier', 'elbow', 'polyline', 'organicBranch']);

    const nodes: any[] = [];
    const edges: any[] = [];

    for (const el of elements) {
        if (ENTITY_TYPES.has(el.type)) {
            const node: any = {
                id: el.id,
                shape: el.type === 'umlClass' ? 'entity' : 'table',
                label: el.containerText || el.text || el.id,
            };

            // UML class sections
            if (el.attributesText) {
                node.sections = { attributes: el.attributesText };
                if (el.methodsText) node.sections.methods = el.methodsText;
            }

            // Table data
            if (el.tableData) {
                node.properties = {
                    tableData: el.tableData,
                    tableHeaders: el.tableHeaders,
                };
            }

            nodes.push(node);
        } else if (CONNECTOR_TYPES.has(el.type)) {
            if (!el.startBinding?.elementId || !el.endBinding?.elementId) continue;

            const edge: any = {
                id: el.id,
                from: el.startBinding.elementId,
                to: el.endBinding.elementId,
                type: el.type === 'line' ? 'line' : 'arrow',
            };

            if (el.containerText) edge.label = el.containerText;
            if (el.startArrowhead) edge.startArrowhead = el.startArrowhead;
            if (el.endArrowhead) edge.endArrowhead = el.endArrowhead;

            edges.push(edge);
        }
    }

    return {
        version: 1,
        meta: { sourceFormat: 'yappy-canvas' },
        layout: { strategy: 'manual' },
        nodes,
        edges,
    };
}
