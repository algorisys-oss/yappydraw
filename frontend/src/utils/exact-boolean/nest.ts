/**
 * Group rings into polygons by containment: a ring inside an odd number of others is a hole
 * in its parent, one inside an even number is a solid (an island in a hole).
 *
 * Rings are nested rather than taken one solid each, because a shape with counters (a donut,
 * the 'o' of outlined text) would otherwise lose them in any polygon operation.
 */
import type { Ring } from './trace';

type Poly = Ring[];

function ringArea(ring: Ring): number {
    let a = 0;
    for (let i = 0, n = ring.length; i < n; i++) {
        const [x1, y1] = ring[i], [x2, y2] = ring[(i + 1) % n];
        a += x1 * y2 - x2 * y1;
    }
    return a / 2;
}

function pointInRing(p: [number, number], ring: Ring): boolean {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i], [xj, yj] = ring[j];
        if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
}

export function nestRings(rings: Ring[]): Poly[] {
    if (rings.length <= 1) return rings.map(r => [r]);
    // Largest first, so a ring's parent is always already placed when we get to it.
    const order = rings.map((r, i) => ({ r, i, area: Math.abs(ringArea(r)) })).sort((a, b) => b.area - a.area);
    const polys: Poly[] = [];
    const polyIndexOf = new Map<number, number>();
    const depthOf = new Map<number, number>();
    for (const { r, i } of order) {
        // Midpoint of the first edge: on this ring's boundary, but not on a vertex of another.
        const probe: [number, number] = [(r[0][0] + r[1][0]) / 2, (r[0][1] + r[1][1]) / 2];
        let parent = -1, parentDepth = -1;
        for (const { i: j } of order) {
            if (j === i || !depthOf.has(j)) continue;
            const d = depthOf.get(j)!;
            if (d > parentDepth && pointInRing(probe, rings[j])) { parent = j; parentDepth = d; }
        }
        const depth = parent === -1 ? 0 : parentDepth + 1;
        depthOf.set(i, depth);
        if (depth % 2 === 1 && parent !== -1) {
            polys[polyIndexOf.get(parent)!].push(r);
            polyIndexOf.set(i, polyIndexOf.get(parent)!);
        } else {
            polyIndexOf.set(i, polys.length);
            polys.push([r]);
        }
    }
    return polys;
}
