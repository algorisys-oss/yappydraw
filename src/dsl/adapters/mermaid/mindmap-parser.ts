/**
 * Mermaid Mindmap Parser
 * Parses `mindmap` syntax into DSL IR with tree-right layout.
 *
 * Supported:
 *   mindmap
 *     root((Central Topic))
 *       Branch A
 *         Leaf A1
 *         Leaf A2
 *       Branch B
 *         Leaf B1
 *
 * Shape brackets (same as flowchart):
 *   ((text)) — circle
 *   (text)   — rounded/capsule
 *   [text]   — rectangle
 *   {{text}} — hexagon
 *   )text(   — bang (cloud)
 *   plain text — rectangle (default)
 */

import type { DSLDiagram, DSLNode, DSLEdge, ParseError } from '../../types';
import type { AdapterResult } from '../adapter-interface';

interface MindmapEntry {
    indent: number;
    id: string;
    shape: string;
    label: string;
}

export function parseMermaidMindmap(input: string): AdapterResult {
    const errors: ParseError[] = [];
    const warnings: ParseError[] = [];
    const lines = input.split('\n');

    let headerParsed = false;
    const entries: MindmapEntry[] = [];
    let nodeCounter = 0;

    for (let i = 0; i < lines.length; i++) {
        const raw = lines[i];
        const trimmed = raw.trim();

        if (!trimmed || trimmed.startsWith('%%')) continue;

        // Header
        if (!headerParsed && /^mindmap\b/i.test(trimmed)) {
            headerParsed = true;
            continue;
        }

        if (!headerParsed) continue;

        // Compute indentation (number of leading spaces)
        const indent = raw.search(/\S/);
        if (indent < 0) continue;

        // Parse node shape + label
        const { shape, label } = parseMindmapNode(trimmed);
        const id = `mm_${nodeCounter++}`;

        entries.push({ indent, id, shape, label });
    }

    if (entries.length === 0) {
        errors.push({ line: 0, message: 'No nodes found in mindmap.' });
        return { success: false, errors, warnings };
    }

    // Build hierarchy from indentation
    const nodes: DSLNode[] = [];
    const edges: DSLEdge[] = [];

    // Stack tracks parent chain: [{entry, indent}]
    const stack: MindmapEntry[] = [];

    for (const entry of entries) {
        // Pop stack until we find a parent with smaller indent
        while (stack.length > 0 && stack[stack.length - 1].indent >= entry.indent) {
            stack.pop();
        }

        const node: DSLNode = {
            id: entry.id,
            shape: entry.shape,
            label: entry.label,
        };
        nodes.push(node);

        // Create curved connector from parent to this node
        if (stack.length > 0) {
            const parent = stack[stack.length - 1];
            edges.push({
                from: parent.id,
                to: entry.id,
                type: 'line',
                curveType: 'bezier',
            });
        }

        stack.push(entry);
    }

    const diagram: DSLDiagram = {
        version: 1,
        meta: { title: 'Mermaid Mindmap', sourceFormat: 'mermaid' },
        layout: { strategy: 'mindmap-right', hSpacing: 120, vSpacing: 40 },
        nodes,
        edges,
    };

    return { success: true, diagram, errors: [], warnings };
}

/** Parse a mindmap node line into shape + label */
function parseMindmapNode(text: string): { shape: string; label: string } {
    const t = text.trim();

    // ((text)) — circle
    let m = t.match(/^\(\((.+)\)\)$/);
    if (m) return { shape: 'circle', label: m[1].trim() };

    // {{text}} — hexagon
    m = t.match(/^\{\{(.+)\}\}$/);
    if (m) return { shape: 'hexagon', label: m[1].trim() };

    // )text( — cloud/bang
    m = t.match(/^\)(.+)\($/);
    if (m) return { shape: 'cloud', label: m[1].trim() };

    // (text) — capsule/rounded
    m = t.match(/^\((.+)\)$/);
    if (m) return { shape: 'capsule', label: m[1].trim() };

    // [text] — rectangle
    m = t.match(/^\[(.+)\]$/);
    if (m) return { shape: 'rect', label: m[1].trim() };

    // Plain text — rectangle
    return { shape: 'rect', label: t };
}
