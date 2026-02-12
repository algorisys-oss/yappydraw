/**
 * Render Helpers — Style merging and shape routing utilities for the DSL engine.
 */

import type { DSLNodeStyle, DSLEdgeStyle, DSLStyleDefaults } from '../types';

/**
 * Merge node style from DSL with defaults.
 * Priority: node-level style > shape-specific defaults > global node defaults.
 */
export function mergeNodeStyle(
    nodeStyle: DSLNodeStyle | undefined,
    shapeName: string,
    defaults: DSLStyleDefaults | undefined
): Record<string, any> {
    const globalDefaults = defaults?.node ?? {};
    const shapeDefaults = defaults?.shapes?.[shapeName] ?? {};
    const merged: Record<string, any> = {};

    // Apply in order: global → shape-specific → node-level
    for (const key of Object.keys(globalDefaults) as (keyof DSLNodeStyle)[]) {
        if (globalDefaults[key] !== undefined) merged[key] = globalDefaults[key];
    }
    for (const key of Object.keys(shapeDefaults) as (keyof DSLNodeStyle)[]) {
        if (shapeDefaults[key] !== undefined) merged[key] = shapeDefaults[key];
    }
    if (nodeStyle) {
        for (const key of Object.keys(nodeStyle) as (keyof DSLNodeStyle)[]) {
            if (nodeStyle[key] !== undefined) merged[key] = nodeStyle[key];
        }
    }

    return merged;
}

/**
 * Merge edge style from DSL with defaults.
 */
export function mergeEdgeStyle(
    edgeStyle: DSLEdgeStyle | undefined,
    defaults: DSLStyleDefaults | undefined
): Record<string, any> {
    const globalDefaults = defaults?.edge ?? {};
    const merged: Record<string, any> = {};

    for (const key of Object.keys(globalDefaults) as (keyof DSLEdgeStyle)[]) {
        if (globalDefaults[key] !== undefined) merged[key] = globalDefaults[key];
    }
    if (edgeStyle) {
        for (const key of Object.keys(edgeStyle) as (keyof DSLEdgeStyle)[]) {
            if (edgeStyle[key] !== undefined) merged[key] = edgeStyle[key];
        }
    }

    return merged;
}

/**
 * Map DSL style property names to YappyAPI ElementOptions property names.
 */
export function mapStyleToOptions(style: Record<string, any>): Record<string, any> {
    const opts: Record<string, any> = {};

    if (style.strokeColor !== undefined) opts.strokeColor = style.strokeColor;
    if (style.backgroundColor !== undefined) opts.backgroundColor = style.backgroundColor;
    if (style.fillStyle !== undefined) opts.fillStyle = style.fillStyle;
    if (style.strokeWidth !== undefined) opts.strokeWidth = style.strokeWidth;
    if (style.strokeStyle !== undefined) opts.strokeStyle = style.strokeStyle;
    if (style.opacity !== undefined) opts.opacity = style.opacity;
    if (style.roughness !== undefined) opts.roughness = style.roughness;
    if (style.fontFamily !== undefined) opts.fontFamily = style.fontFamily;
    if (style.fontSize !== undefined) opts.fontSize = style.fontSize;
    if (style.textAlign !== undefined) opts.textAlign = style.textAlign;
    if (style.textColor !== undefined) opts.textColor = style.textColor;
    if (style.borderRadius !== undefined) opts.borderRadius = style.borderRadius;

    return opts;
}
