#!/usr/bin/env node
/**
 * Yappy MCP Server — Entry Point
 *
 * Starts the MCP server with stdio transport for integration
 * with Claude Desktop, Claude Code, and other MCP clients.
 *
 * Usage:
 *   npx tsx src/index.ts
 *   YAPPY_DATA_DIR=/path/to/data npx tsx src/index.ts
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { SERVER_NAME, SERVER_VERSION } from './config.js';
import { registerAll } from './server.js';

const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
});

registerAll(server);

const transport = new StdioServerTransport();
await server.connect(transport);
