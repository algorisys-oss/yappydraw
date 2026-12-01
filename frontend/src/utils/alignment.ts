import type { DrawingElement } from "../types";

export type AlignmentType = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom';
export type DistributionType = 'horizontal' | 'vertical';

/**
 * One align/distribute unit: either a lone element or a whole group, boxed by
 * its members' combined bounds.
 *
 * Align and distribute must treat a group as ONE object — Illustrator-style.
 * Moving each member independently is what used to explode a group (select two
 * groups, hit Align Left, and every member flattened onto the same x). So we
 * cluster the selection by outermost group id, align the cluster's box, then
 * apply that single delta to every member, which leaves the group's internal
 * arrangement untouched.
 */
export interface AlignCluster {
    /** Group id for a grouped cluster, else the element's own id. */
    key: string;
    members: DrawingElement[];
    x: number; y: number; width: number; height: number;
}

/**
 * Bucket the selected elements into align/distribute units.
 *
 * An element's unit is the **outermost group that is entirely selected** — that
 * is what "the group is one object" means in practice. Two consequences worth
 * knowing:
 *  - Click-select a group (which always selects every member) → one unit, so
 *    aligning two groups moves each as a whole.
 *  - Marquee or shift-click *part* of a group → those members are their own
 *    units, because you clearly targeted the objects, not the group.
 * Inside an isolated group ("enter the group"), its members are units in their
 * own right even when all of them are selected, so you can align siblings.
 */
/** An object's box as align/distribute measure it. */
export interface AlignBox { x: number; y: number; width: number; height: number }
export type AlignBoxOf = (el: DrawingElement) => AlignBox;

/** The default measure: the element's stored frame (rotation ignored), as align always used. */
const frameBox: AlignBoxOf = (el) => ({ x: el.x, y: el.y, width: el.width, height: el.height });

let boxProvider: AlignBoxOf | null = null;

/**
 * Let a workspace mode change how align/distribute measure objects — Pro Vector measures the
 * box you see on screen (rotation and drawn outline), the same box its X/Y/W/H bar shows.
 * `null` restores the stored frame. Moving still shifts `x`/`y`, and a translation moves any
 * box by the same amount, so only the measuring changes.
 */
export const setAlignBoxProvider = (fn: AlignBoxOf | null) => { boxProvider = fn; };

/** The box align/distribute use for `el` right now. A provider that throws or returns junk falls back to the frame. */
export const alignBoxOf = (el: DrawingElement): AlignBox => {
    if (boxProvider) {
        try {
            const b = boxProvider(el);
            if (b && [b.x, b.y, b.width, b.height].every(Number.isFinite)) return b;
        } catch { /* fall through */ }
    }
    return frameBox(el);
};

export const clusterSelection = (
    ids: string[], elements: DrawingElement[], isolatedGroupIds: string[] = [],
): AlignCluster[] => {
    const idSet = new Set(ids);
    const selectedElements = elements.filter(el => idSet.has(el.id));

    // group id → how many members exist / how many are selected.
    const total = new Map<string, number>();
    const selected = new Map<string, number>();
    for (const el of elements) {
        if (!el.groupIds) continue;
        const bump = idSet.has(el.id);
        for (const g of el.groupIds) {
            total.set(g, (total.get(g) ?? 0) + 1);
            if (bump) selected.set(g, (selected.get(g) ?? 0) + 1);
        }
    }

    const iso = isolatedGroupIds[isolatedGroupIds.length - 1];
    const unitKeyFor = (el: DrawingElement): string => {
        const gids = el.groupIds;
        if (!gids || gids.length === 0) return el.id;
        // Isolation caps how far out a unit can reach: only groups strictly
        // inside the isolated one count.
        let candidates = gids;
        if (iso) {
            const k = gids.indexOf(iso);
            if (k >= 0) candidates = gids.slice(0, k);
        }
        for (let i = candidates.length - 1; i >= 0; i--) {
            const g = candidates[i];
            if ((selected.get(g) ?? 0) === total.get(g)) return g;
        }
        return el.id;
    };

    const byKey = new Map<string, AlignCluster>();

    for (const el of selectedElements) {
        const key = unitKeyFor(el);
        const existing = byKey.get(key);
        const b = alignBoxOf(el);
        if (!existing) {
            byKey.set(key, { key, members: [el], x: b.x, y: b.y, width: b.width, height: b.height });
            continue;
        }
        existing.members.push(el);
        const minX = Math.min(existing.x, b.x);
        const minY = Math.min(existing.y, b.y);
        const maxX = Math.max(existing.x + existing.width, b.x + b.width);
        const maxY = Math.max(existing.y + existing.height, b.y + b.height);
        existing.x = minX; existing.y = minY;
        existing.width = maxX - minX; existing.height = maxY - minY;
    }

    return [...byKey.values()];
};

/** Turn a per-cluster (dx, dy) into per-member position updates. */
const shiftCluster = (
    cluster: AlignCluster, dx: number, dy: number,
    out: { id: string, updates: Partial<DrawingElement> }[],
) => {
    if (dx === 0 && dy === 0) return;
    for (const el of cluster.members) {
        const up: Partial<DrawingElement> = {};
        if (dx !== 0) up.x = el.x + dx;
        if (dy !== 0) up.y = el.y + dy;
        out.push({ id: el.id, updates: up });
    }
};

export const calculateAlignment = (
    ids: string[], elements: DrawingElement[], type: AlignmentType, keyId?: string, isolatedGroupIds: string[] = [],
    frame?: AlignBox,
): { id: string, updates: Partial<DrawingElement> }[] => {
    const clusters = clusterSelection(ids, elements, isolatedGroupIds);
    // Two *units* are needed — a lone group is one unit and has nothing to align
    // against, so selecting a single group is now a no-op instead of a scramble.
    // Against an explicit frame (an artboard) one unit is enough.
    if (clusters.length < (frame ? 1 : 2)) return [];

    // The alignment frame is normally the selection's bounding box; with a key
    // object it's that object's box instead (and the key object never moves);
    // with an explicit `frame` (Align to artboard) it is that box, and everything moves.
    // A key inside a group promotes its whole group to the key cluster.
    const key = !frame && keyId ? clusters.find(c => c.members.some(el => el.id === keyId)) : undefined;
    let minX: number, minY: number, maxX: number, maxY: number;
    if (frame) {
        minX = frame.x; minY = frame.y; maxX = frame.x + frame.width; maxY = frame.y + frame.height;
    } else if (key) {
        minX = key.x; minY = key.y; maxX = key.x + key.width; maxY = key.y + key.height;
    } else {
        minX = Infinity; minY = Infinity; maxX = -Infinity; maxY = -Infinity;
        clusters.forEach(c => {
            minX = Math.min(minX, c.x);
            minY = Math.min(minY, c.y);
            maxX = Math.max(maxX, c.x + c.width);
            maxY = Math.max(maxY, c.y + c.height);
        });
    }

    const midX = minX + (maxX - minX) / 2;
    const midY = minY + (maxY - minY) / 2;

    const updates: { id: string, updates: Partial<DrawingElement> }[] = [];

    clusters.forEach(c => {
        if (key && c.key === key.key) return; // the key object stays put
        let dx = 0, dy = 0;

        switch (type) {
            case 'left':
                dx = minX - c.x;
                break;
            case 'center': // Horizontal center
                dx = (midX - c.width / 2) - c.x;
                break;
            case 'right':
                dx = (maxX - c.width) - c.x;
                break;
            case 'top':
                dy = minY - c.y;
                break;
            case 'middle': // Vertical middle
                dy = (midY - c.height / 2) - c.y;
                break;
            case 'bottom':
                dy = (maxY - c.height) - c.y;
                break;
        }

        shiftCluster(c, dx, dy, updates);
    });

    return updates;
};

/** Which edge of each object distribution evens out: left/top (`start`), centre, or right/bottom (`end`). */
export type DistributionEdge = 'start' | 'center' | 'end';

/**
 * Distribute objects so the chosen EDGE (or centre) of each is evenly spaced along the axis —
 * Illustrator's six Distribute Objects buttons. The two outer objects stay put; with an
 * explicit `frame` (an artboard) they move flush to its edges instead and the rest spread
 * between. Order along the axis is by that edge. Needs ≥ 3 units (≥ 2 with a frame).
 */
export const calculateDistribution = (
    ids: string[], elements: DrawingElement[], type: DistributionType, isolatedGroupIds: string[] = [],
    opts: { edge?: DistributionEdge; frame?: AlignBox } = {},
): { id: string, updates: Partial<DrawingElement> }[] => {
    // Groups distribute as one unit — see `clusterSelection`.
    const clusters = clusterSelection(ids, elements, isolatedGroupIds);
    const frame = opts.frame;
    if (clusters.length < (frame ? 2 : 3)) return [];
    const horizontal = type === 'horizontal';
    const f = opts.edge === 'start' ? 0 : opts.edge === 'end' ? 1 : 0.5;
    const pos = (c: AlignCluster) => horizontal ? c.x : c.y;
    const size = (c: AlignCluster) => horizontal ? c.width : c.height;
    const edgeOf = (c: AlignCluster) => pos(c) + f * size(c);

    const sorted = [...clusters].sort((a, b) => edgeOf(a) - edgeOf(b));
    const first = sorted[0], last = sorted[sorted.length - 1];
    // "Distribute horizontally" in Figma/Adobe means equal spacing of the chosen edge, ends fixed.
    const start = frame ? (horizontal ? frame.x : frame.y) + f * size(first) : edgeOf(first);
    const end = frame ? (horizontal ? frame.x + frame.width : frame.y + frame.height) - (1 - f) * size(last) : edgeOf(last);
    const step = (end - start) / (sorted.length - 1);

    const updates: { id: string, updates: Partial<DrawingElement> }[] = [];
    sorted.forEach((c, index) => {
        if (!frame && (index === 0 || index === sorted.length - 1)) return; // Don't move ends
        const delta = (start + step * index) - edgeOf(c);
        if (Math.abs(delta) < 1e-12) return;
        shiftCluster(c, horizontal ? delta : 0, horizontal ? 0 : delta, updates);
    });
    return updates;
};

/**
 * Distribute by SPACING — make the edge-to-edge gaps between adjacent objects
 * equal (unlike `calculateDistribution`, which equalizes centres). With an
 * explicit `gap`, pack the objects with exactly that gap; otherwise spread them
 * so the gaps are equal while keeping the first and last objects in place.
 * Needs ≥ 3 objects (or ≥ 2 when an explicit gap is given).
 *
 * With a gap, the packing starts from the KEY object when there is one
 * (Illustrator's "Distribute Spacing" with a key object): the key stays put, the
 * objects after it pack forward from it and the ones before it pack backward. With
 * no key it starts from the first object. The order along the axis never changes.
 * Equal spacing (no gap) keeps both ends fixed whether or not there is a key.
 */
export const calculateSpacingDistribution = (
    ids: string[], elements: DrawingElement[], type: DistributionType, gap?: number, isolatedGroupIds: string[] = [],
    keyId?: string, frame?: AlignBox,
): { id: string, updates: Partial<DrawingElement> }[] => {
    // Groups pack as one unit — see `clusterSelection`.
    const clusters = clusterSelection(ids, elements, isolatedGroupIds);
    const horizontal = type === 'horizontal';
    const size = (c: AlignCluster) => (horizontal ? c.width : c.height);
    const pos = (c: AlignCluster) => (horizontal ? c.x : c.y);
    const sorted = [...clusters].sort((a, b) => pos(a) - pos(b));
    if (sorted.length < (gap !== undefined || frame ? 2 : 3)) return [];

    const updates: { id: string, updates: Partial<DrawingElement> }[] = [];
    const moveTo = (c: AlignCluster, target: number) => {
        const delta = target - pos(c);
        shiftCluster(c, horizontal ? delta : 0, horizontal ? 0 : delta, updates);
    };

    if (gap !== undefined) {
        if (!Number.isFinite(gap)) return [];
        // Pack with a fixed gap outward from the anchor: the key object's unit (a key
        // inside a group anchors its whole group), else the first object.
        const k = keyId ? sorted.findIndex(c => c.members.some(el => el.id === keyId)) : -1;
        const anchor = k >= 0 ? k : 0;
        let cursor = pos(sorted[anchor]) + size(sorted[anchor]) + gap;
        for (let i = anchor + 1; i < sorted.length; i++) {
            moveTo(sorted[i], cursor);
            cursor += size(sorted[i]) + gap;
        }
        cursor = pos(sorted[anchor]) - gap;
        for (let i = anchor - 1; i >= 0; i--) {
            moveTo(sorted[i], cursor - size(sorted[i]));
            cursor -= size(sorted[i]) + gap;
        }
        return updates;
    }

    if (frame) {
        // Equal gaps across the frame, the outer objects flush with its edges.
        const lo = horizontal ? frame.x : frame.y, len = horizontal ? frame.width : frame.height;
        const total = sorted.reduce((s, c) => s + size(c), 0);
        const g = (len - total) / (sorted.length - 1);
        let at = lo;
        for (const c of sorted) { moveTo(c, at); at += size(c) + g; }
        return updates;
    }

    // Equal gaps between first and last (both ends fixed).
    const startEdge = pos(sorted[0]) + size(sorted[0]);
    const endEdge = pos(sorted[sorted.length - 1]);
    const totalSize = sorted.slice(1, -1).reduce((s, c) => s + size(c), 0);
    const equalGap = (endEdge - startEdge - totalSize) / (sorted.length - 1);
    let cursor = startEdge + equalGap;
    for (let i = 1; i < sorted.length - 1; i++) {
        moveTo(sorted[i], cursor);
        cursor += size(sorted[i]) + equalGap;
    }
    return updates;
};
