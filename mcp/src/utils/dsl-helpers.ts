/**
 * DSL Helpers
 *
 * Bridge between MCP tools and YappyDraw's DSL system.
 * Provides analysis functions for extracting entities/relations from diagram elements.
 */

// ─── Types ──────────────────────────────────────────────────────

export interface AnalysisResult {
    entities: AnalyzedEntity[];
    relationships: AnalyzedRelationship[];
    unrecognized: AnalyzedElement[];
    summary: string;
}

export interface AnalyzedEntity {
    elementId: string;
    name: string;
    sourceType: 'table' | 'umlClass';
    fields: AnalyzedField[];
    methods?: AnalyzedMethod[];
}

export interface AnalyzedField {
    name: string;
    type: string;
    required?: boolean;
    unique?: boolean;
    primaryKey?: boolean;
    default?: any;
    enum?: string[];
}

export interface AnalyzedMethod {
    name: string;
    visibility: string;
    params: string;
    returnType?: string;
}

export interface AnalyzedRelationship {
    connectorId: string;
    sourceEntity: string;
    sourceEntityId: string;
    targetEntity: string;
    targetEntityId: string;
    cardinality: string;
    label?: string;
    startArrowhead?: string;
    endArrowhead?: string;
}

export interface AnalyzedElement {
    elementId: string;
    type: string;
    label?: string;
}

// ─── Constants ──────────────────────────────────────────────────

const ENTITY_TYPES = new Set(['umlClass', 'table']);
const CONNECTOR_TYPES = new Set(['line', 'arrow', 'bezier', 'elbow', 'polyline', 'organicBranch']);

// ─── Field Parsing (simplified for analysis) ────────────────────

function parseFieldFromAttribute(line: string): AnalyzedField | null {
    let trimmed = line.trim();
    if (!trimmed) return null;

    // Skip methods
    if (/\w+\s*\(/.test(trimmed) && trimmed.includes(')')) return null;

    // Strip visibility prefix
    if (/^[+\-#]\s/.test(trimmed)) trimmed = trimmed.slice(2);

    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) return null;

    const name = trimmed.slice(0, colonIdx).trim();
    let rest = trimmed.slice(colonIdx + 1).trim();
    if (!name || !rest) return null;

    const field: AnalyzedField = { name, type: 'string' };

    // [PK]
    if (/\[PK\]/i.test(rest)) {
        field.primaryKey = true;
        field.required = true;
        rest = rest.replace(/\[PK\]/i, '').trim();
    }

    // auto:create/update
    rest = rest.replace(/\bauto:(create|update)\b/i, '').trim();

    // unique
    if (/\bunique\b/i.test(rest)) {
        field.unique = true;
        rest = rest.replace(/\bunique\b/i, '').trim();
    }

    // required (*)
    if (rest.includes('*')) {
        field.required = true;
        rest = rest.replace(/\*/g, '').trim();
    }

    // default
    const defaultMatch = rest.match(/=\s*(\S+)/);
    if (defaultMatch) {
        field.default = defaultMatch[1];
        rest = rest.replace(/=\s*\S+/, '').trim();
    }

    // enum [val1,val2]
    const enumMatch = rest.match(/\[([^\]]+)\]/);
    if (enumMatch) {
        field.enum = enumMatch[1].split(',').map(v => v.trim());
        rest = rest.replace(/\[[^\]]+\]/, '').trim();
    }

    // type
    const rawType = rest.split(/\s+/)[0];
    if (rawType) field.type = rawType.toLowerCase();

    return field;
}

function parseMethodFromLine(line: string): AnalyzedMethod | null {
    let trimmed = line.trim();
    if (!trimmed) return null;

    let visibility = '+';
    if (/^[+\-#]\s/.test(trimmed)) {
        visibility = trimmed[0];
        trimmed = trimmed.slice(2);
    }

    const match = trimmed.match(/^(\w+)\s*\(([^)]*)\)\s*(?::\s*(.+))?$/);
    if (!match) return null;

    return {
        name: match[1],
        visibility,
        params: match[2].trim(),
        returnType: match[3]?.trim(),
    };
}

// ─── Cardinality Detection ──────────────────────────────────────

function detectCardinality(startArrowhead: string | null, endArrowhead: string | null): string {
    const start = startArrowhead || '';
    const end = endArrowhead || '';

    // crow's foot on both ends → many_to_many
    if (start === 'crowsfoot' && end === 'crowsfoot') return 'many_to_many';

    // crow's foot on end → one_to_many
    if (end === 'crowsfoot') return 'one_to_many';

    // crow's foot on start → many_to_one (reversed)
    if (start === 'crowsfoot') return 'one_to_many';

    // dot/circle on both → many_to_many
    if ((start === 'dot' || start === 'circle') && (end === 'dot' || end === 'circle')) return 'many_to_many';

    // Default
    return 'one_to_many';
}

// ─── Main Analysis Function ─────────────────────────────────────

export function analyzeDiagramElements(elements: any[]): AnalysisResult {
    const entities: AnalyzedEntity[] = [];
    const relationships: AnalyzedRelationship[] = [];
    const unrecognized: AnalyzedElement[] = [];

    // Build element ID → element lookup
    const elementMap = new Map<string, any>();
    for (const el of elements) {
        elementMap.set(el.id, el);
    }

    // Build element ID → entity name lookup (populated as we find entities)
    const entityNameMap = new Map<string, string>();

    // Pass 1: Extract entities
    for (const el of elements) {
        if (ENTITY_TYPES.has(el.type)) {
            const name = el.containerText || el.text || el.id;
            entityNameMap.set(el.id, name);

            const entity: AnalyzedEntity = {
                elementId: el.id,
                name,
                sourceType: el.type as 'table' | 'umlClass',
                fields: [],
            };

            // Parse from UML attributesText
            if (el.attributesText) {
                const lines = el.attributesText.includes('\n')
                    ? el.attributesText.split('\n')
                    : el.attributesText.split(',');

                for (const line of lines) {
                    const field = parseFieldFromAttribute(line);
                    if (field) entity.fields.push(field);
                }
            }

            // Parse from table data
            if (el.tableData && Array.isArray(el.tableData)) {
                const startRow = el.tableHeaders ? 1 : 0;
                for (let i = startRow; i < el.tableData.length; i++) {
                    const row = el.tableData[i];
                    if (!row || row.length < 2) continue;

                    const field: AnalyzedField = {
                        name: row[0]?.trim() || '',
                        type: row[1]?.trim()?.toLowerCase() || 'string',
                    };

                    if (row[2]) {
                        const constraints = row[2].toLowerCase();
                        if (constraints.includes('pk')) field.primaryKey = true;
                        if (constraints.includes('required') || constraints.includes('*')) field.required = true;
                        if (constraints.includes('unique')) field.unique = true;
                    }

                    if (row[3]) field.default = row[3].trim();

                    if (field.name) entity.fields.push(field);
                }
            }

            // Parse methods from UML methodsText
            if (el.methodsText) {
                entity.methods = [];
                const lines = el.methodsText.split('\n');
                for (const line of lines) {
                    const method = parseMethodFromLine(line);
                    if (method) entity.methods.push(method);
                }
            }

            entities.push(entity);
        } else if (!CONNECTOR_TYPES.has(el.type)) {
            // Not an entity and not a connector
            unrecognized.push({
                elementId: el.id,
                type: el.type,
                label: el.containerText || el.text,
            });
        }
    }

    // Pass 2: Extract relationships from connectors
    for (const el of elements) {
        if (!CONNECTOR_TYPES.has(el.type)) continue;
        if (!el.startBinding?.elementId || !el.endBinding?.elementId) continue;

        const sourceName = entityNameMap.get(el.startBinding.elementId);
        const targetName = entityNameMap.get(el.endBinding.elementId);

        if (!sourceName || !targetName) continue;

        const cardinality = detectCardinality(
            el.startArrowhead || null,
            el.endArrowhead || null
        );

        relationships.push({
            connectorId: el.id,
            sourceEntity: sourceName,
            sourceEntityId: el.startBinding.elementId,
            targetEntity: targetName,
            targetEntityId: el.endBinding.elementId,
            cardinality,
            label: el.containerText,
            startArrowhead: el.startArrowhead,
            endArrowhead: el.endArrowhead,
        });
    }

    const summary = `Found ${entities.length} entities, ${relationships.length} relationships, ${unrecognized.length} other shapes`;

    return { entities, relationships, unrecognized, summary };
}
