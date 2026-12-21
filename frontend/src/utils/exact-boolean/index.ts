/**
 * Exact-curve boolean support: trace operands to polygons with back data, clip them with the
 * existing polygon engine, and rebuild results as the exact curves they came from.
 *
 *   const t = traceOperands(elements.map(elementContours));
 *   const result = clipMultiPolys(op, t.multiPolys).result;
 *   for (const poly of result) rebuildPoly(poly, t.trace);
 *
 * See docs (exact-boolean plan): polygon-clipping keeps doing topology; only geometry changes.
 */
import type { Seg } from './cubic';
import { precut } from './intersect';
import { nestRings } from './nest';
import { flattenContours, VertexIndex, type Ring, type Trace } from './trace';

export { rebuildPoly, type RebuildStats } from './rebuild';
export { elementContours, geometryContours, elementAffine } from './source';
export { lineSeg, type Seg, type Pt } from './cubic';
export { nestRings } from './nest';

export interface TracedOperands {
    trace: Trace;
    /** One nested multipolygon per operand, in input order. */
    multiPolys: Ring[][][];
}

/**
 * Trace operands (each a list of closed contours) for one boolean run: segments are numbered
 * across all operands, crossings between them are pre-cut exactly, and every flattened vertex
 * is recorded. `precutCrossings: false` skips the pre-cut (plain flattening, as for a single
 * shape).
 */
export function traceOperands(operands: Seg[][][], precutCrossings = true): TracedOperands {
    const segs: Seg[] = [];
    const contourIdx: number[][][] = operands.map((contours, op) => contours.map((c, ci) =>
        c.map(s => { segs.push({ ...s, op, contour: ci }); return segs.length - 1; })));
    const trace: Trace = { segs, index: new VertexIndex(), chords: [] };
    const cuts = precutCrossings && operands.length > 0 ? precut(segs) : new Map();
    const multiPolys = contourIdx.map(contours => nestRings(flattenContours(contours, trace, cuts).filter(r => r.length >= 4)));
    return { trace, multiPolys };
}
