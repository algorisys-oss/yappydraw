# Yappy MCP Server

MCP (Model Context Protocol) server for YappyDraw. Enables AI agents (Claude Desktop, Claude Code, etc.) to read, create, analyze diagrams and export them as Rocket Backend schemas.

## Setup

```bash
cd mcp
npm install
```

### Environment

| Variable | Default | Description |
|----------|---------|-------------|
| `YAPPY_DATA_DIR` | `../../data` (relative to `mcp/src/`) | Path to the Yappy diagrams data directory |

## Running

```bash
# stdio mode (for MCP clients)
npm start

# dev mode (auto-reload)
npm run dev

# MCP Inspector (interactive testing)
npx @modelcontextprotocol/inspector tsx src/index.ts
```

## Claude Code Integration

Add to `~/.claude/mcp.json`:

```json
{
  "mcpServers": {
    "yappy": {
      "command": "npx",
      "args": ["tsx", "/absolute/path/to/yappy/mcp/src/index.ts"],
      "env": {
        "YAPPY_DATA_DIR": "/absolute/path/to/yappy/data"
      }
    }
  }
}
```

## Tools

### Diagram CRUD

| Tool | Description | Input |
|------|-------------|-------|
| `list_diagrams` | List all saved diagrams with metadata | — |
| `read_diagram` | Read a diagram with element summaries | `diagramId` |
| `create_diagram` | Create a new diagram from elements | `name`, `elements[]` |
| `delete_diagram` | Delete a diagram | `diagramId` |

### Rocket Backend Integration

| Tool | Description | Input |
|------|-------------|-------|
| `analyze_diagram` | Extract entities, relationships, and structure from a diagram | `diagramId` |
| `diagram_to_rocket_schema` | Convert a diagram into Rocket Backend import JSON | `diagramId`, `appName?`, `softDelete?` |
| `rocket_schema_to_dsl` | Convert a Rocket Backend schema into a Yappy DSL diagram | `schema` |

## Resources

| URI | Description |
|-----|-------------|
| `yappy://shape-types` | All available shape types (entity, connector, basic, flowchart, UML, etc.) |
| `yappy://dsl-schema` | DSL format documentation — node/edge structure, layout strategies |
| `yappy://rocket-conventions` | Field syntax conventions for entity diagrams |

## Architecture

```
src/
├── index.ts                    # Entry point — stdio transport
├── server.ts                   # Tool & resource registration
├── config.ts                   # DATA_DIR, server name/version
├── tools/
│   ├── diagram-tools.ts        # list, read, create, delete
│   └── rocket-tools.ts         # analyze, diagram_to_rocket, rocket_to_dsl
├── resources/
│   └── schema-resources.ts     # Static reference resources
└── utils/
    ├── diagram-store.ts        # File I/O for .json / .yappy (gzip)
    ├── dsl-helpers.ts          # Element analysis (entities, relationships)
    └── rocket-bridge.ts        # Dynamic import bridge to Rocket adapter
```

The core Rocket mapping logic lives in the main Yappy source at `src/dsl/adapters/rocket/`, not in the MCP server. The MCP server is a thin layer that reads diagrams and calls the adapter via `rocket-bridge.ts`.

## Field Syntax Conventions

Entity fields in UML class `attributesText` follow this format:

```
name: type                        # basic field
name: type *                      # required
name: type * unique               # required + unique
name: type [PK]                   # primary key
name: type = default_value        # default
name: type [val1,val2,val3]       # enum
name: decimal(2)                  # precision
name: timestamp auto:create       # auto timestamp
```

## Edge Label Conventions

Relationship cardinality and behavior in edge labels:

```
"relation_name [1:N cascade]"     # one-to-many, cascade delete
"relation_name [1:1 set_null]"    # one-to-one, set null on delete
"relation_name [M:N]"             # many-to-many (auto join table)
```

## End-to-End Flow

1. Draw entity diagram in YappyDraw (UML Class or Table shapes)
2. AI agent calls `analyze_diagram` to inspect the structure
3. AI agent calls `diagram_to_rocket_schema` to get Rocket import JSON
4. Import into Rocket Backend:
   ```bash
   curl -X POST http://localhost:8080/api/<app>/_admin/import \
     -H "Authorization: Bearer <token>" \
     -H "Content-Type: application/json" \
     -d '<rocket-import-json>'
   ```
5. REST API is live — tables, endpoints, relations, all working

Reverse flow: export from Rocket Backend, call `rocket_schema_to_dsl`, import into YappyDraw.
