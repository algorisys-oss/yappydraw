/**
 * Magic Resize — repurpose a design to another page size in one step.
 *
 * v1 heuristics (per page):
 *  - "Background" elements (covering ≥85% of the page) stretch to fill the
 *    new page exactly (non-uniform).
 *  - Everything else scales uniformly by min(sx, sy) — so nothing distorts —
 *    and is repositioned so its normalized center (relative to the old page)
 *    is preserved on the new page. Font sizes scale with the same factor.
 *  - Point-based geometry (freehand, polylines, control points) scales with
 *    the element.
 *
 * Pages themselves are re-laid out left-to-right, matching setPageSize.
 */

import { batch } from 'solid-js';
import { store, setStore, pushToHistory, bumpDirtyRevision, saveActiveSlide, zoomToFitSlide } from '../store/app-store';
import { isPagedDocType } from '../types/slide-types';
import type { DrawingElement } from '../types';
import { scalePoints, scalePathAnchors, scalePathSubpaths, scaleEraseStrokes } from './geometry-scale';

const PAGE_GAP = 80;
const BACKGROUND_COVERAGE = 0.85;
/** Elements whose margin to a page edge is under this fraction of the page
 *  dimension are treated as edge-anchored: the margin scales with the element
 *  instead of drifting with the normalized center. */
const EDGE_ANCHOR_FRACTION = 0.08;

interface Rect { x: number; y: number; width: number; height: number }

/** An element's freeform geometry scaled with its box. All of it is relative to the element's
 *  origin except a curve's control points, which are absolute. */
const scaledGeometry = (el: DrawingElement, x: number, y: number, sx: number, sy: number): Partial<DrawingElement> => ({
    ...(el.points ? { points: scalePoints(el.points, sx, sy) } : {}),
    ...(el.controlPoints ? { controlPoints: el.controlPoints.map(p => ({ x: x + (p.x - el.x) * sx, y: y + (p.y - el.y) * sy })) } : {}),
    ...(el.pathAnchors ? { pathAnchors: scalePathAnchors(el.pathAnchors, sx, sy) as DrawingElement['pathAnchors'] } : {}),
    ...(el.pathSubpaths ? { pathSubpaths: scalePathSubpaths(el.pathSubpaths, sx, sy) as DrawingElement['pathSubpaths'] } : {}),
    ...(el.eraseStrokes ? { eraseStrokes: scaleEraseStrokes(el.eraseStrokes, sx, sy) } : {}),
});

/** Map one element from its old page rect onto the new page rect. */
function mapElement(el: DrawingElement, oldPage: Rect, newPage: Rect): Partial<DrawingElement> {
    const cx = el.x + el.width / 2;
    const cy = el.y + el.height / 2;
    const relX = (cx - oldPage.x) / oldPage.width;
    const relY = (cy - oldPage.y) / oldPage.height;

    const coverage = (el.width * el.height) / (oldPage.width * oldPage.height);
    if (coverage >= BACKGROUND_COVERAGE) {
        // Background: stretch to fill the new page
        return {
            x: newPage.x, y: newPage.y, width: newPage.width, height: newPage.height,
            ...scaledGeometry(el, newPage.x, newPage.y, newPage.width / (el.width || 1), newPage.height / (el.height || 1)),
        };
    }

    const s = Math.min(newPage.width / oldPage.width, newPage.height / oldPage.height);
    const w = el.width * s;
    const h = el.height * s;

    // Per-axis position: edge-anchored elements keep their (scaled) margin to
    // that edge; everything else maps by normalized center.
    const leftMargin = el.x - oldPage.x;
    const rightMargin = oldPage.x + oldPage.width - (el.x + el.width);
    const topMargin = el.y - oldPage.y;
    const bottomMargin = oldPage.y + oldPage.height - (el.y + el.height);
    const tx = oldPage.width * EDGE_ANCHOR_FRACTION;
    const ty = oldPage.height * EDGE_ANCHOR_FRACTION;

    let x: number;
    if (leftMargin >= 0 && leftMargin < tx && leftMargin <= rightMargin) {
        x = newPage.x + leftMargin * s;
    } else if (rightMargin >= 0 && rightMargin < tx) {
        x = newPage.x + newPage.width - rightMargin * s - w;
    } else {
        x = newPage.x + relX * newPage.width - w / 2;
    }

    let y: number;
    if (topMargin >= 0 && topMargin < ty && topMargin <= bottomMargin) {
        y = newPage.y + topMargin * s;
    } else if (bottomMargin >= 0 && bottomMargin < ty) {
        y = newPage.y + newPage.height - bottomMargin * s - h;
    } else {
        y = newPage.y + relY * newPage.height - h / 2;
    }

    const patch: Partial<DrawingElement> = { x, y, width: w, height: h, ...scaledGeometry(el, x, y, s, s) };
    if (el.fontSize) patch.fontSize = Math.max(4, el.fontSize * s);
    return patch;
}

/**
 * Resize every page of a paged document to width × height, rescaling and
 * repositioning the content of each page. Returns false if not applicable.
 */
export function magicResize(width: number, height: number): boolean {
    if (!isPagedDocType(store.docType) || store.slides.length === 0) return false;
    const newW = Math.max(16, Math.round(width));
    const newH = Math.max(16, Math.round(height));

    saveActiveSlide();
    pushToHistory();

    const oldRects: Rect[] = store.slides.map(s => ({
        x: s.spatialPosition.x, y: s.spatialPosition.y,
        width: s.dimensions.width, height: s.dimensions.height,
    }));

    // New page layout: left-to-right, same y, fixed gap (matches setPageSize)
    const newRects: Rect[] = [];
    let x = 0;
    for (const r of oldRects) {
        newRects.push({ x, y: r.y, width: newW, height: newH });
        x += newW + PAGE_GAP;
    }

    // Assign each element to the page containing its center (same rule the
    // page exporter uses); elements outside every page keep index of nearest.
    const pageIndexFor = (el: DrawingElement): number => {
        const cx = el.x + el.width / 2;
        const cy = el.y + el.height / 2;
        let idx = oldRects.findIndex(r => cx >= r.x && cx <= r.x + r.width && cy >= r.y && cy <= r.y + r.height);
        if (idx === -1) {
            let best = Infinity;
            oldRects.forEach((r, i) => {
                const d = Math.hypot(cx - (r.x + r.width / 2), cy - (r.y + r.height / 2));
                if (d < best) { best = d; idx = i; }
            });
        }
        return Math.max(0, idx);
    };

    const mapped = store.elements.map(el => {
        const i = pageIndexFor(el);
        return { ...el, ...mapElement(el, oldRects[i], newRects[i]) } as DrawingElement;
    });

    const newSlides = store.slides.map((s, i) => ({
        ...s,
        dimensions: { width: newW, height: newH },
        spatialPosition: { x: newRects[i].x, y: newRects[i].y },
        lastViewState: undefined,
        thumbnail: undefined, // stale after resize; recaptured by the thumbnail effect
    }));

    batch(() => {
        setStore('slides', newSlides);
        setStore('elements', mapped);
        const active = newSlides[store.activeSlideIndex];
        if (active) setStore('dimensions', { ...active.dimensions });
    });
    zoomToFitSlide();
    bumpDirtyRevision();
    return true;
}
