/**
 * Rocket Bridge
 *
 * Dynamically imports the Rocket exporter from the main Yappy src.
 * This avoids TypeScript rootDir issues while keeping a single source of truth
 * for the export logic.
 *
 * At runtime, tsx resolves the relative imports correctly.
 */

export interface RocketExportResult {
    success: boolean;
    schema: any | null;
    errors: { message: string; nodeId?: string }[];
    warnings: { message: string; nodeId?: string }[];
}

/**
 * Dynamically load and call exportToRocket from the Yappy source.
 */
export async function callExportToRocket(
    dslDiagram: any,
    options?: { appName?: string; softDelete?: boolean }
): Promise<RocketExportResult> {
    // Dynamic import at runtime — tsx resolves this path
    const mod = await import('../../../src/dsl/adapters/rocket/rocket-exporter.js' as string);
    return mod.exportToRocket(dslDiagram, options);
}

/**
 * Dynamically load and call rocketSchemaToDSL from the Yappy source.
 */
export async function callRocketSchemaToDSL(schema: any): Promise<any> {
    const mod = await import('../../../src/dsl/adapters/rocket/rocket-exporter.js' as string);
    return mod.rocketSchemaToDSL(schema);
}
