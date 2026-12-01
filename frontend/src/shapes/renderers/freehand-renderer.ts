import { ShapeRenderer } from "../base/shape-renderer";
import { RenderPipeline } from "../base/render-pipeline";
import type { RenderContext } from "../base/types";
import type { IRenderer } from "../../rendering/IRenderer";
import { normalizePoints } from "../../utils/render-element";
import { drawTextAlongPath, textPathOptionsFor, curvedTextColor } from "../../utils/text-on-path";
import { getFontString } from "../../utils/text-utils";
import { nibFactor, hasNib } from "../../utils/calligraphy";

export class FreehandRenderer extends ShapeRenderer {
    /**
     * Override base render to bypass the custom points check for freehand elements.
     * Freehand elements use points for their base geometry, not as a morph target.
     */
    render(context: RenderContext) {
        const { renderer, element, layerOpacity } = context;

        // Apply universal transformations
        const { cx, cy } = RenderPipeline.applyTransformations(renderer, element, layerOpacity);

        // Draw-in / draw-out progressive reveal (drawProgress 0..100). Without this,
        // the stroke renders fully while drawIn holds opacity at 0, so the path stays
        // invisible and then pops in at the end. definePath()/estimatePathLength() below
        // trace the freehand polyline, so the base reveal works unchanged.
        const dp = element.drawProgress;
        if (dp != null && dp >= 0 && dp < 100) {
            this.renderDrawProgress(context, cx, cy);
        } else if (element.renderStyle === 'architectural') {
            this.renderArchitectural(context, cx, cy);
        } else {
            this.renderSketch(context, cx, cy);
        }

        // Restore transformations
        RenderPipeline.restoreTransformations(renderer);
    }

    protected renderArchitectural(context: RenderContext, _cx: number, _cy: number): void {
        this.renderCommon(context);
    }

    protected renderSketch(context: RenderContext, _cx: number, _cy: number): void {
        this.renderCommon(context);
    }

    private renderCommon(context: RenderContext): void {
        const { renderer, element: el, isDarkMode, layerOpacity } = context;
        if (!el.points || el.points.length === 0) return;

        const pressures = el.pressures as number[] | undefined;
        let absPoints = normalizePoints(el.points).map((p, i) => ({ x: el.x + p.x, y: el.y + p.y, p: pressures?.[i] }));

        // Apply smoothing if property exists
        if (el.smoothing && el.smoothing > 0) {
            absPoints = this.smoothPoints(absPoints, el.smoothing);
        }

        const strokeColor = RenderPipeline.adjustColor(el.strokeColor, isDarkMode);

        renderer.save();
        renderer.strokeStyle = strokeColor;
        renderer.fillStyle = strokeColor;

        // Fill mode (Alchemy-style silhouette): close the stroke's path and fill it,
        // so the mark reads as a solid shape rather than a line. The stroke is still
        // drawn on top, which keeps thin necks and the stroke's own taper readable.
        const fill = el.backgroundColor && el.backgroundColor !== 'transparent' && el.backgroundColor !== 'none'
            ? el.backgroundColor : strokeColor;
        if (el.fillSilhouette && absPoints.length >= 3) {
            renderer.save();
            renderer.fillStyle = RenderPipeline.adjustColor(fill, isDarkMode);
            renderer.beginPath();
            renderer.moveTo(absPoints[0].x, absPoints[0].y);
            for (let i = 1; i < absPoints.length; i++) renderer.lineTo(absPoints[i].x, absPoints[i].y);
            renderer.closePath();
            renderer.fill();
            renderer.restore();
        }

        if (el.type === 'fineliner') {
            this.renderFineliner(renderer, absPoints, el.strokeWidth);
        } else if (el.type === 'inkbrush') {
            this.renderInkbrush(renderer, absPoints, el.strokeWidth, el.taperAmount, el.velocitySensitivity,
                hasNib(el) ? { angle: el.nibAngle, roundness: el.nibRoundness } : undefined);
        } else if (el.type === 'marker') {
            this.renderMarker(renderer, absPoints, el.strokeWidth, el.opacity, layerOpacity, isDarkMode);
        } else if (el.type === 'ink') {
            this.renderFineliner(renderer, absPoints, el.strokeWidth);
        }

        // Optional text label following the stroke.
        if (el.containerText && !el.isEditing && absPoints.length >= 2) {
            this.renderStrokeText(renderer, el, absPoints, isDarkMode);
        }

        renderer.restore();
    }

    private renderStrokeText(renderer: IRenderer, el: any, absPoints: { x: number; y: number }[], isDarkMode: boolean): void {
        const fontSize = el.fontSize || 16;
        renderer.save();
        renderer.font = getFontString(el);
        renderer.fillStyle = RenderPipeline.adjustColor(curvedTextColor(el), isDarkMode);
        if (el.curvedText) {
            drawTextAlongPath(renderer, el.containerText, absPoints, fontSize, textPathOptionsFor(el, fontSize, false));
        } else {
            // Centered horizontal label at the stroke's bounding-box center.
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            for (const p of absPoints) {
                if (p.x < minX) minX = p.x; if (p.y < minY) minY = p.y;
                if (p.x > maxX) maxX = p.x; if (p.y > maxY) maxY = p.y;
            }
            renderer.textAlign = 'center';
            renderer.textBaseline = 'middle';
            renderer.fillText(el.containerText, (minX + maxX) / 2, (minY + maxY) / 2);
        }
        renderer.restore();
    }

    private smoothPoints(pts: any[], intensity: number): any[] {
        if (pts.length < 3) return pts;
        const smoothed = [pts[0]];
        const windowSize = Math.floor(intensity / 2) || 1;

        for (let i = 1; i < pts.length - 1; i++) {
            let sumX = 0, sumY = 0, count = 0;
            for (let j = Math.max(0, i - windowSize); j <= Math.min(pts.length - 1, i + windowSize); j++) {
                sumX += pts[j].x;
                sumY += pts[j].y;
                count++;
            }
            smoothed.push({ x: sumX / count, y: sumY / count, p: pts[i].p });
        }
        smoothed.push(pts[pts.length - 1]);
        return smoothed;
    }

    private renderFineliner(renderer: IRenderer, pts: any[], width: number) {
        if (pts.length < 6) {
            renderer.beginPath(); renderer.arc(pts[0].x, pts[0].y, width / 2, 0, Math.PI * 2); renderer.fill();
            return;
        }
        renderer.lineWidth = width; renderer.lineJoin = 'round'; renderer.lineCap = 'round';
        renderer.beginPath(); renderer.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 2; i++) {
            const midX = (pts[i].x + pts[i + 1].x) / 2, midY = (pts[i].y + pts[i + 1].y) / 2;
            renderer.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
        }
        const last = pts.length - 1;
        renderer.quadraticCurveTo(pts[last - 1].x, pts[last - 1].y, pts[last].x, pts[last].y);
        renderer.stroke();
    }

    private renderInkbrush(renderer: IRenderer, rawPts: any[], baseWidth: number, taperAmount = 0.15, velocitySensitivity = 0.5,
        nib?: { angle?: number; roundness?: number }) {
        if (rawPts.length < 2) {
            renderer.beginPath(); renderer.arc(rawPts[0].x, rawPts[0].y, baseWidth / 2, 0, Math.PI * 2); renderer.fill();
            return;
        }

        // 1. Filter out points that are too close (reduces jitter from slow drawing)
        const MIN_DIST_SQ = 4;
        const pts = [rawPts[0]];
        for (let i = 1; i < rawPts.length; i++) {
            const dx = rawPts[i].x - pts[pts.length - 1].x;
            const dy = rawPts[i].y - pts[pts.length - 1].y;
            if (dx * dx + dy * dy >= MIN_DIST_SQ || i === rawPts.length - 1) {
                pts.push(rawPts[i]);
            }
        }
        if (pts.length < 2) {
            renderer.beginPath(); renderer.arc(pts[0].x, pts[0].y, baseWidth / 2, 0, Math.PI * 2); renderer.fill();
            return;
        }

        // 2. Calculate velocities (distances between consecutive points)
        const velocities: number[] = [0];
        for (let i = 1; i < pts.length; i++) {
            const dx = pts[i].x - pts[i - 1].x;
            const dy = pts[i].y - pts[i - 1].y;
            velocities.push(Math.sqrt(dx * dx + dy * dy));
        }

        // 3. Bidirectional EMA for smooth velocities (eliminates width wobble)
        const velAlpha = 0.3;
        const smoothedVelocities: number[] = [velocities[0]];
        for (let i = 1; i < velocities.length; i++) {
            smoothedVelocities.push(velAlpha * velocities[i] + (1 - velAlpha) * smoothedVelocities[i - 1]);
        }
        for (let i = smoothedVelocities.length - 2; i >= 0; i--) {
            smoothedVelocities[i] = velAlpha * smoothedVelocities[i] + (1 - velAlpha) * smoothedVelocities[i + 1];
        }

        const maxVelocity = Math.max(...smoothedVelocities, 1);

        // 4. Calculate raw widths. Prefer real input pressure (Apple Pencil
        // force / pointer pressure) when the stroke carries meaningful
        // variation; otherwise fall back to velocity-derived width (mouse /
        // finger record a constant pressure, which we treat as "no pressure").
        const minWidth = baseWidth * (1 - velocitySensitivity * 0.7);
        const maxWidth = baseWidth * (1 + velocitySensitivity * 0.5);
        let hasPressure = false;
        {
            let mn = Infinity, mx = -Infinity;
            for (const pt of pts) {
                if (typeof pt.p === 'number') {
                    if (pt.p < mn) mn = pt.p;
                    if (pt.p > mx) mx = pt.p;
                }
            }
            hasPressure = mx >= 0 && (mx - mn) > 0.05;
        }
        const pMinWidth = baseWidth * 0.4;
        const pMaxWidth = baseWidth * 1.3;
        const rawWidths: number[] = [];

        for (let i = 0; i < pts.length; i++) {
            let width: number;
            if (hasPressure) {
                const pr = Math.max(0, Math.min(1, pts[i].p ?? 0.5));
                width = pMinWidth + (pMaxWidth - pMinWidth) * pr;
            } else {
                const velocityFactor = smoothedVelocities[i] / maxVelocity;
                width = maxWidth - (maxWidth - minWidth) * velocityFactor;
            }

            // Calligraphic nib: thinner where the stroke runs along the nib's edge. The heading
            // is taken across the neighbours, so one jittery sample doesn't flicker the width.
            if (nib) {
                const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
                width *= nibFactor(b.x - a.x, b.y - a.y, nib.angle, nib.roundness);
            }

            const taperLength = Math.min(pts.length * taperAmount, 20);
            if (taperLength > 0) {
                if (i < taperLength) {
                    width *= (i / taperLength) * 0.9 + 0.1;
                }
                if (i > pts.length - taperLength - 1) {
                    const endPos = pts.length - 1 - i;
                    width *= (endPos / taperLength) * 0.9 + 0.1;
                }
            }

            rawWidths.push(Math.max(width, 0.5));
        }

        // 5. Smooth widths with bidirectional EMA for gradual transitions
        const widthAlpha = 0.4;
        const widths: number[] = [rawWidths[0]];
        for (let i = 1; i < rawWidths.length; i++) {
            widths.push(widthAlpha * rawWidths[i] + (1 - widthAlpha) * widths[i - 1]);
        }
        for (let i = widths.length - 2; i >= 0; i--) {
            widths[i] = widthAlpha * widths[i] + (1 - widthAlpha) * widths[i + 1];
        }

        // 6. Render as per-segment trapezoids + per-point joint circles. Each
        // piece is convex and self-contained, so multiple opaque fills compose
        // cleanly via source-over — overlap regions stay opaque regardless of
        // how often the stroke crosses itself or earlier strokes.
        //
        // Each trapezoid + circle is its own beginPath()+fill() to avoid
        // winding-direction interaction in a combined path. (The trapezoid
        // ordering A-left → B-left → B-right → A-right is visually CCW on
        // screen; the canvas-default arc direction is visually CW. In a single
        // combined path under nonzero, those opposite windings cancel where
        // they overlap and leave the trapezoid+circle pairs as a beaded chain
        // with gaps — independent fills sidestep that entirely.)
        //
        // The previous approach built a single big polygon (left edge → end cap
        // → right edge reversed → start cap) with smoothed edges and
        // quadraticCurveTo on both sides, then filled it once. That polygon
        // could self-intersect on curvy strokes — and under nonzero fill,
        // self-intersection regions with even winding count don't fill. Where
        // a hole sat over an earlier stroke, the canvas behind bled through
        // and the earlier stroke read as "lightened/erased."

        // Trapezoid per segment: each uses its own per-segment perpendicular
        // (no cross-segment blending). Adjacent trapezoids may overlap at
        // corners — that's intentional; the joint circles below close any gap.
        for (let i = 0; i < pts.length - 1; i++) {
            const dx = pts[i + 1].x - pts[i].x;
            const dy = pts[i + 1].y - pts[i].y;
            const len = Math.sqrt(dx * dx + dy * dy) || 1;
            const perpX = -dy / len;
            const perpY = dx / len;
            const hwA = widths[i] / 2;
            const hwB = widths[i + 1] / 2;
            renderer.beginPath();
            renderer.moveTo(pts[i].x + perpX * hwA, pts[i].y + perpY * hwA);
            renderer.lineTo(pts[i + 1].x + perpX * hwB, pts[i + 1].y + perpY * hwB);
            renderer.lineTo(pts[i + 1].x - perpX * hwB, pts[i + 1].y - perpY * hwB);
            renderer.lineTo(pts[i].x - perpX * hwA, pts[i].y - perpY * hwA);
            renderer.closePath();
            renderer.fill();
        }

        // Joint circle at each point: rounds the caps at start/end and fills
        // the wedge gap between adjacent trapezoids whenever the stroke turns.
        for (let i = 0; i < pts.length; i++) {
            renderer.beginPath();
            renderer.arc(pts[i].x, pts[i].y, widths[i] / 2, 0, Math.PI * 2);
            renderer.fill();
        }
    }

    private renderMarker(renderer: IRenderer, pts: any[], width: number, opacity: number | undefined, layerOpacity: number, isDarkMode: boolean) {
        renderer.globalAlpha = ((opacity ?? 100) / 100) * layerOpacity * 0.5;
        renderer.globalCompositeOperation = isDarkMode ? 'screen' : 'multiply';
        this.renderFineliner(renderer, pts, width * 4);
    }

    protected definePath(renderer: IRenderer, el: any): void {
        const pts = normalizePoints(el.points).map(p => ({ x: el.x + p.x, y: el.y + p.y }));
        if (pts.length < 2) return;

        // Use similar logic to fineliner for smooth path
        if (pts.length < 6) {
            renderer.moveTo(pts[0].x, pts[0].y);
            for (let i = 1; i < pts.length; i++) renderer.lineTo(pts[i].x, pts[i].y);
            return;
        }

        renderer.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 2; i++) {
            const midX = (pts[i].x + pts[i + 1].x) / 2, midY = (pts[i].y + pts[i + 1].y) / 2;
            renderer.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
        }
        const last = pts.length - 1;
        renderer.quadraticCurveTo(pts[last - 1].x, pts[last - 1].y, pts[last].x, pts[last].y);
    }

    estimatePathLength(element: any): number {
        const pts = normalizePoints(element.points);
        if (pts.length < 2) return 0;
        let total = 0;
        for (let i = 1; i < pts.length; i++) {
            const dx = pts[i].x - pts[i - 1].x;
            const dy = pts[i].y - pts[i - 1].y;
            total += Math.sqrt(dx * dx + dy * dy);
        }
        return total;
    }
}
