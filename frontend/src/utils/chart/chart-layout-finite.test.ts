/**
 * #501 — a chart with no data (Yappy.createElement('chart')) laid out a column bar at NaN, and
 * the sketch renderer's RoughJS hachure fill looped forever on it: the whole page froze. Every
 * kind, with empty, partial and all-null data, must lay out only finite numbers.
 */
import { describe, it, expect } from "bun:test";
import { layoutChart, CHART_KINDS } from "./chart-layout";

const nonFinite = (ops: any[]) => ops.filter(o => Object.entries(o).some(([k, v]) =>
    (typeof v === 'number' && !Number.isFinite(v)) ||
    (k === 'points' && Array.isArray(v) && v.some((p: any) => !Number.isFinite(p[0]) || !Number.isFinite(p[1])))));

const specs: Record<string, any> = {
    'no spec': undefined,
    'empty': { categories: [], series: [] },
    'one empty series': { series: [{ name: 'A', values: [] }] },
    'all null': { categories: ['a', 'b'], series: [{ name: 'A', values: [null, null] }] },
    'short series': { categories: ['a', 'b', 'c'], series: [{ name: 'A', values: [1] }, { name: 'B', values: [] }] },
    'one value': { categories: ['a'], series: [{ name: 'A', values: [5] }] },
};

describe("chart layout stays finite", () => {
    for (const kind of CHART_KINDS) for (const [name, spec] of Object.entries(specs)) {
        it(`${kind} — ${name}`, () => {
            for (const [w, h] of [[160, 120], [400, 300]]) {
                const ops = layoutChart(spec === undefined ? undefined : { kind, ...spec }, 10, 10, w, h);
                expect(nonFinite(ops)).toEqual([]);
            }
        });
    }
});
