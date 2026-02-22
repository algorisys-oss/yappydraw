/**
 * MCP Server Configuration
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Directory where Yappy diagram files are stored */
export const DATA_DIR = process.env.YAPPY_DATA_DIR || path.resolve(__dirname, '../../data');

/** Server metadata */
export const SERVER_NAME = 'yappy-mcp-server';
export const SERVER_VERSION = '1.0.0';
