/**
 * DSL Parser Entry Point
 * Auto-detects JSON vs text format and dispatches to the appropriate parser.
 */

import type { ParseResult } from '../types';
import { parseJsonDSL } from './json-parser';
import { parseTextDSL } from './text-parser';

/**
 * Parse DSL input (auto-detects format).
 * JSON input starts with '{'; everything else is treated as text DSL.
 */
export function parseDSL(input: string): ParseResult {
    const trimmed = input.trim();

    if (!trimmed) {
        return {
            success: false,
            errors: [{ line: 0, message: 'Empty input.' }],
            warnings: [],
        };
    }

    // Auto-detect: JSON starts with {
    if (trimmed.startsWith('{')) {
        return parseJsonDSL(trimmed);
    }

    // Text DSL format
    return parseTextDSL(trimmed);
}

export { parseJsonDSL } from './json-parser';
export { parseTextDSL } from './text-parser';
export { validateDiagram } from './schema-validator';
