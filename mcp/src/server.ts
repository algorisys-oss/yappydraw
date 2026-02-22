/**
 * MCP Server Setup
 *
 * Registers all tools and resources with the McpServer instance.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerDiagramTools } from './tools/diagram-tools.js';
import { registerRocketTools } from './tools/rocket-tools.js';
import { registerResources } from './resources/schema-resources.js';

export function registerAll(server: McpServer): void {
    registerDiagramTools(server);
    registerRocketTools(server);
    registerResources(server);
}
