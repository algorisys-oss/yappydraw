/**
 * DSL Parser Entry Point
 * Auto-detects JSON vs text format and dispatches to the appropriate parser.
 */

import type { ParseResult } from '../types';
import { parseJsonDSL } from './json-parser';

/**
 * Parse DSL input (auto-detects format).
 * Currently supports JSON format. Text format will be added in Phase 4.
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

    // Auto-detect: JSON starts with { or [
    if (trimmed.startsWith('{')) {
        return parseJsonDSL(trimmed);
    }

    // Future: text format parser (Phase 4)
    // For now, attempt JSON parse as fallback
    return parseJsonDSL(trimmed);
}

export { parseJsonDSL } from './json-parser';
export { validateDiagram } from './schema-validator';
