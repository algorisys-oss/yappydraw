/**
 * Mermaid Adapter
 * Top-level adapter that detects the Mermaid diagram type and dispatches
 * to the appropriate sub-parser (flowchart, sequence, class, state).
 */

import type { DSLAdapter, AdapterResult } from '../adapter-interface';
import { parseMermaidFlowchart } from './flowchart-parser';

/** Detect the Mermaid diagram type from the first non-empty, non-comment line. */
function detectDiagramType(input: string): string | null {
    const lines = input.split('\n');
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('%%')) continue;

        if (/^(graph|flowchart)\s/i.test(trimmed)) return 'flowchart';
        if (/^sequenceDiagram/i.test(trimmed)) return 'sequence';
        if (/^classDiagram/i.test(trimmed)) return 'class';
        if (/^stateDiagram/i.test(trimmed)) return 'state';
        if (/^erDiagram/i.test(trimmed)) return 'er';
        if (/^gantt/i.test(trimmed)) return 'gantt';
        if (/^pie/i.test(trimmed)) return 'pie';
        if (/^mindmap/i.test(trimmed)) return 'mindmap';

        // First meaningful line didn't match any known type
        return null;
    }
    return null;
}

export class MermaidAdapter implements DSLAdapter {
    name = 'mermaid';

    canParse(input: string): boolean {
        return detectDiagramType(input) !== null;
    }

    parse(input: string): AdapterResult {
        const diagramType = detectDiagramType(input);

        switch (diagramType) {
            case 'flowchart':
                return parseMermaidFlowchart(input);

            case 'sequence':
            case 'class':
            case 'state':
                // Phase 7 will add these parsers
                return {
                    success: false,
                    errors: [{
                        line: 1,
                        message: `Mermaid ${diagramType} diagrams are not yet supported. Currently only flowcharts (graph/flowchart) are supported.`,
                    }],
                    warnings: [],
                };

            default:
                return {
                    success: false,
                    errors: [{
                        line: 1,
                        message: 'Could not detect Mermaid diagram type. Supported: flowchart/graph.',
                    }],
                    warnings: [],
                };
        }
    }
}
