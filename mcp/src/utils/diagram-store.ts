/**
 * Diagram Store
 *
 * File I/O utility for reading/writing Yappy diagram files.
 * Handles both .json (plain) and .yappy (gzip) formats.
 */

import fs from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { DATA_DIR } from '../config.js';

// ─── Types ──────────────────────────────────────────────────────

export interface SlideDocument {
    version: number;
    metadata?: {
        name?: string;
        createdAt?: string;
        updatedAt?: string;
        docType?: 'infinite' | 'slides';
    };
    elements: any[];
    layers: any[];
    slides: any[];
    globalSettings?: any;
    gridSettings?: any;
    states?: any[];
}

export interface DiagramInfo {
    id: string;
    name: string;
    elementCount: number;
    lastModified: string;
    format: 'json' | 'yappy';
}

// ─── Path Safety ────────────────────────────────────────────────

function safePath(fileId: string): string {
    const resolved = path.resolve(DATA_DIR, fileId);
    if (!resolved.startsWith(path.resolve(DATA_DIR))) {
        throw new Error('Invalid path: directory traversal detected');
    }
    return resolved;
}

// ─── Ensure data dir exists ─────────────────────────────────────

function ensureDataDir(): void {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
}

// ─── List Diagrams ──────────────────────────────────────────────

function getRecursiveFiles(dir: string, baseDir: string = ''): string[] {
    if (!fs.existsSync(dir)) return [];

    let results: string[] = [];
    const list = fs.readdirSync(dir);

    for (const file of list) {
        const filePath = path.join(dir, file);
        const relativePath = path.join(baseDir, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
            results = results.concat(getRecursiveFiles(filePath, relativePath));
        } else if (file.endsWith('.json') || file.endsWith('.yappy')) {
            results.push(relativePath);
        }
    }

    return results;
}

export function listDiagrams(): DiagramInfo[] {
    ensureDataDir();

    const files = getRecursiveFiles(DATA_DIR);
    const diagrams: DiagramInfo[] = [];

    // Group by ID (strip extension), prefer .yappy over .json
    const seen = new Set<string>();

    for (const file of files) {
        const id = file.replace(/\.(json|yappy)$/, '');
        if (seen.has(id)) continue;
        seen.add(id);

        try {
            const doc = readDiagram(id);
            if (doc) {
                const format = file.endsWith('.yappy') ? 'yappy' : 'json';
                const filePath = safePath(`${id}.${format}`);
                const stat = fs.statSync(filePath);

                diagrams.push({
                    id,
                    name: doc.metadata?.name || id,
                    elementCount: doc.elements?.length || 0,
                    lastModified: stat.mtime.toISOString(),
                    format,
                });
            }
        } catch {
            // Skip unreadable files
        }
    }

    return diagrams;
}

// ─── Read Diagram ───────────────────────────────────────────────

export function readDiagram(fileId: string): SlideDocument | null {
    const cleanId = fileId.replace(/\.(json|yappy)$/i, '');

    // Try .yappy (gzip) first
    const yappyPath = safePath(`${cleanId}.yappy`);
    if (fs.existsSync(yappyPath)) {
        try {
            const compressed = fs.readFileSync(yappyPath);
            const decompressed = gunzipSync(compressed);
            return JSON.parse(decompressed.toString('utf-8'));
        } catch {
            // Fall through to JSON
        }
    }

    // Try .json
    const jsonPath = safePath(`${cleanId}.json`);
    if (fs.existsSync(jsonPath)) {
        try {
            const content = fs.readFileSync(jsonPath, 'utf-8');
            return JSON.parse(content);
        } catch {
            return null;
        }
    }

    return null;
}

// ─── Write Diagram ──────────────────────────────────────────────

export function writeDiagram(fileId: string, doc: SlideDocument): void {
    ensureDataDir();

    const cleanId = fileId.replace(/\.(json|yappy)$/i, '');
    const filePath = safePath(`${cleanId}.json`);

    // Ensure parent directory exists
    const dirname = path.dirname(filePath);
    if (!fs.existsSync(dirname)) {
        fs.mkdirSync(dirname, { recursive: true });
    }

    // Update metadata
    if (!doc.metadata) doc.metadata = {};
    doc.metadata.updatedAt = new Date().toISOString();
    if (!doc.metadata.createdAt) {
        doc.metadata.createdAt = doc.metadata.updatedAt;
    }

    fs.writeFileSync(filePath, JSON.stringify(doc, null, 2));
}

// ─── Delete Diagram ─────────────────────────────────────────────

export function deleteDiagram(fileId: string): boolean {
    const cleanId = fileId.replace(/\.(json|yappy)$/i, '');
    const jsonPath = safePath(`${cleanId}.json`);
    const yappyPath = safePath(`${cleanId}.yappy`);

    let deleted = false;

    if (fs.existsSync(yappyPath)) {
        fs.unlinkSync(yappyPath);
        deleted = true;
    }
    if (fs.existsSync(jsonPath)) {
        fs.unlinkSync(jsonPath);
        deleted = true;
    }

    return deleted;
}
