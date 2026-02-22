/**
 * MCP Resources
 *
 * Provides static reference information about YappyDraw capabilities.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

export function registerResources(server: McpServer): void {

    // ── Shape Types Reference ───────────────────────────────────

    server.resource(
        'shape-types',
        'yappy://shape-types',
        async () => ({
            contents: [{
                uri: 'yappy://shape-types',
                mimeType: 'application/json',
                text: JSON.stringify(SHAPE_TYPES_REFERENCE, null, 2),
            }],
        })
    );

    // ── DSL Schema Reference ────────────────────────────────────

    server.resource(
        'dsl-schema',
        'yappy://dsl-schema',
        async () => ({
            contents: [{
                uri: 'yappy://dsl-schema',
                mimeType: 'text/markdown',
                text: DSL_SCHEMA_DOCS,
            }],
        })
    );

    // ── Rocket Conventions Reference ────────────────────────────

    server.resource(
        'rocket-conventions',
        'yappy://rocket-conventions',
        async () => ({
            contents: [{
                uri: 'yappy://rocket-conventions',
                mimeType: 'text/markdown',
                text: ROCKET_CONVENTIONS_DOCS,
            }],
        })
    );
}

// ─── Reference Data ─────────────────────────────────────────────

const SHAPE_TYPES_REFERENCE = {
    entityShapes: {
        description: 'Shapes that represent database entities for Rocket Backend export',
        types: {
            'umlClass': 'UML Class diagram — containerText=name, attributesText=fields, methodsText=methods',
            'table': 'Data table — containerText=title, tableData=2D array of cells',
        },
        aliases: {
            'entity': 'umlClass (preferred for Rocket diagrams)',
            'class': 'umlClass',
        },
    },
    connectorTypes: {
        description: 'Connectors that represent relationships between entities',
        types: {
            'arrow': 'Directed connection with arrowhead',
            'line': 'Undirected connection (implies M:N for Rocket)',
            'bezier': 'Curved connection',
            'elbow': 'Right-angle connection',
        },
        arrowheads: {
            'null': 'No arrowhead',
            'arrow': 'Simple arrow',
            'triangle': 'Filled triangle',
            'crowsfoot': 'Crow\'s foot (indicates "many" side of relation)',
            'dot': 'Dot (indicates "many" side)',
            'circle': 'Circle',
            'diamond': 'Diamond',
            'bar': 'Bar',
        },
    },
    basicShapes: ['rectangle', 'circle', 'diamond', 'triangle', 'hexagon', 'star', 'cloud'],
    flowchartShapes: ['database', 'document', 'predefinedProcess'],
    umlShapes: ['umlClass', 'umlInterface', 'umlActor', 'umlUseCase', 'umlComponent', 'umlState'],
    infrastructureShapes: ['server', 'loadBalancer', 'firewall', 'lambda', 'router', 'kubernetes', 'apiGateway', 'cdn'],
    dataStructures: ['dsArray', 'dsStack', 'dsQueue', 'dsLinkedList', 'dsBinaryTree', 'dsHashTable'],
};

const DSL_SCHEMA_DOCS = `# YappyDraw DSL Schema

## DSLDiagram Structure

\`\`\`json
{
  "version": 1,
  "meta": { "title": "string", "sourceFormat": "string" },
  "layout": { "strategy": "tree-right", "hSpacing": 200, "vSpacing": 100 },
  "nodes": [...],
  "edges": [...]
}
\`\`\`

## Node Definition

\`\`\`json
{
  "id": "unique_id",
  "shape": "entity",
  "label": "Display Name",
  "sections": {
    "attributes": "id: uuid [PK]\\nname: string *\\nemail: string * unique",
    "methods": "+ getName(): string"
  },
  "width": 250,
  "height": 150,
  "style": { "backgroundColor": "#dbeafe", "strokeColor": "#2563eb" }
}
\`\`\`

## Edge Definition

\`\`\`json
{
  "from": "source_node_id",
  "to": "target_node_id",
  "label": "relation_name [1:N cascade]",
  "type": "arrow",
  "curveType": "elbow",
  "properties": { "rel": "1:N", "onDelete": "cascade" }
}
\`\`\`

## Layout Strategies

- \`tree-down\` — Hierarchical top-to-bottom
- \`tree-right\` — Hierarchical left-to-right (recommended for ER diagrams)
- \`grid\` — Grid layout
- \`manual\` — Use explicit x/y coordinates

## Shape Aliases

- \`entity\` → umlClass (for database entity diagrams)
- \`class\` → umlClass
- \`table\` → table
- \`db\` → database
`;

const ROCKET_CONVENTIONS_DOCS = `# Rocket Backend Field Conventions

## Field Syntax (in UML attributesText)

\`\`\`
field_name: type [PK]              # Primary key
field_name: type *                 # Required
field_name: type * unique          # Required + unique
field_name: type = default_value   # Default value
field_name: type [val1,val2,val3]  # Enum
field_name: decimal(2)             # Precision
field_name: timestamp auto:create  # Auto timestamp
+ field_name: type                 # Public visibility
- field_name: type                 # Private visibility
# field_name: type                 # Protected visibility
\`\`\`

## Supported Field Types

| DSL Type | Rocket Type | PostgreSQL |
|----------|-------------|------------|
| string, str | string | TEXT |
| text | text | TEXT |
| int, integer | int | INTEGER |
| bigint | bigint | BIGINT |
| float, double | float | DOUBLE PRECISION |
| decimal(N) | decimal | NUMERIC(18,N) |
| bool, boolean | boolean | BOOLEAN |
| uuid | uuid | UUID |
| date | date | DATE |
| datetime, timestamp | timestamp | TIMESTAMPTZ |
| json | json | JSONB |
| file | file | JSONB |

## Edge Labels (Relation Conventions)

\`\`\`
relation_name [1:N cascade]       # one_to_many, on_delete=cascade
relation_name [1:1 set_null]      # one_to_one, on_delete=set_null
relation_name [M:N]               # many_to_many (auto join table)
\`\`\`

## Cardinality from Arrowheads

| Start | End | Cardinality |
|-------|-----|-------------|
| — | crowsfoot | one_to_many |
| crowsfoot | crowsfoot | many_to_many |
| — | arrow | one_to_many (default) |
| — | — | one_to_many (default) |

## Auto-Generated Fields

- **Primary key**: If no [PK] field, auto-adds \`id: uuid\`
- **Timestamps**: Auto-adds \`created_at\` and \`updated_at\` if not present
- **Soft delete**: When enabled, adds \`deleted_at\` timestamp field
- **Foreign keys**: For 1:N relations, adds \`{source}_id\` to target entity
- **Join tables**: For M:N relations, generates \`{source}_{target}\` join table
`;
