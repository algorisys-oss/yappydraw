/**
 * Snap & Spacing Guide Renderer
 * Draws alignment snapping guides and equal-spacing indicators on the canvas.
 * Pure rendering functions — no store access, no side effects beyond drawing.
 */

import type { SnappingGuide } from './object-snapping';
import type { SpacingGuide } from './spacing';
import type { MeasureSegment } from './measure-gap';
import { formatValue, type MeasurementUnit } from './units';

/**
 * Draw magenta dashed alignment guides (vertical/horizontal lines).
 */
export function renderSnappingGuides(
    ctx: CanvasRenderingContext2D,
    guides: SnappingGuide[],
    scale: number
): void {
    if (guides.length === 0) return;

    ctx.save();
    ctx.strokeStyle = '#ff00ff';
    ctx.setLineDash([5 / scale, 5 / scale]);
    ctx.lineWidth = 1 / scale;

    guides.forEach(g => {
        ctx.beginPath();
        if (g.type === 'vertical') {
            ctx.moveTo(g.coordinate, -100000);
            ctx.lineTo(g.coordinate, 100000);
        } else {
            ctx.moveTo(-100000, g.coordinate);
            ctx.lineTo(100000, g.coordinate);
        }
        ctx.stroke();
    });
    ctx.restore();
}

/**
 * Draw equal-spacing indicators with measurement lines, ticks, and gap labels.
 */
export function renderSpacingGuides(
    ctx: CanvasRenderingContext2D,
    guides: SpacingGuide[],
    scale: number
): void {
    if (guides.length === 0) return;

    ctx.save();
    ctx.strokeStyle = '#ff00ff';
    ctx.fillStyle = '#ff00ff';
    ctx.lineWidth = 1 / scale;
    ctx.font = `${Math.floor(10 / scale)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    guides.forEach(g => {
        g.segments.forEach(seg => {
            ctx.beginPath();
            if (g.orientation === 'horizontal') {
                // Drawing line with arrows
                ctx.moveTo(seg.from, g.variableCoordinate);
                ctx.lineTo(seg.to, g.variableCoordinate);
                ctx.stroke();

                // Short vertical ticks
                const tickSize = 4 / scale;
                ctx.beginPath();
                ctx.moveTo(seg.from, g.variableCoordinate - tickSize);
                ctx.lineTo(seg.from, g.variableCoordinate + tickSize);
                ctx.moveTo(seg.to, g.variableCoordinate - tickSize);
                ctx.lineTo(seg.to, g.variableCoordinate + tickSize);
                ctx.stroke();

                // Label
                const midX = (seg.from + seg.to) / 2;
                const label = Math.round(g.gap).toString();
                const padding = 2 / scale;
                const textW = ctx.measureText(label).width + padding * 4;
                const textH = (12 / scale);

                ctx.fillStyle = '#ff00ff';
                ctx.fillRect(midX - textW / 2, g.variableCoordinate - textH / 2, textW, textH);
                ctx.fillStyle = 'white';
                ctx.fillText(label, midX, g.variableCoordinate);
                ctx.fillStyle = '#ff00ff'; // Restore
            } else {
                // Vertical
                ctx.beginPath();
                ctx.moveTo(g.variableCoordinate, seg.from);
                ctx.lineTo(g.variableCoordinate, seg.to);
                ctx.stroke();

                // Ticks
                const tickSize = 4 / scale;
                ctx.beginPath();
                ctx.moveTo(g.variableCoordinate - tickSize, seg.from);
                ctx.lineTo(g.variableCoordinate + tickSize, seg.from);
                ctx.moveTo(g.variableCoordinate - tickSize, seg.to);
                ctx.lineTo(g.variableCoordinate + tickSize, seg.to);
                ctx.stroke();

                // Label
                const midY = (seg.from + seg.to) / 2;
                const label = Math.round(g.gap).toString();
                const padding = 2 / scale;
                const textW = ctx.measureText(label).width + padding * 4;
                const textH = (12 / scale);

                ctx.fillStyle = '#ff00ff';
                ctx.fillRect(g.variableCoordinate - textW / 2, midY - textH / 2, textW, textH);
                ctx.fillStyle = 'white';
                ctx.fillText(label, g.variableCoordinate, midY);
                ctx.fillStyle = '#ff00ff'; // Restore
            }
        });
    });
    ctx.restore();
}

/**
 * Draw the anchor-point snap marker (Precision & Measurement — Phase 4b):
 * a small magenta rotated square (diamond) + cross at the world point the dragged
 * anchor locked onto, so a "snap to point" reads differently from an axis guide.
 */
export function renderPointSnapMarker(
    ctx: CanvasRenderingContext2D,
    marker: { x: number; y: number; kind?: string; from?: { x: number; y: number } } | null,
    scale: number
): void {
    if (!marker) return;
    if (marker.kind) { renderDrawSnapMarker(ctx, marker as any, scale); return; }
    const s = 5 / scale; // half-size
    ctx.save();
    ctx.strokeStyle = '#ff00ff';
    ctx.lineWidth = 1.5 / scale;
    // Diamond
    ctx.beginPath();
    ctx.moveTo(marker.x, marker.y - s);
    ctx.lineTo(marker.x + s, marker.y);
    ctx.lineTo(marker.x, marker.y + s);
    ctx.lineTo(marker.x - s, marker.y);
    ctx.closePath();
    ctx.stroke();
    // Cross through the centre
    ctx.beginPath();
    ctx.moveTo(marker.x - s, marker.y);
    ctx.lineTo(marker.x + s, marker.y);
    ctx.moveTo(marker.x, marker.y - s);
    ctx.lineTo(marker.x, marker.y + s);
    ctx.stroke();
    ctx.restore();
}

/**
 * Draw measure-to-neighbor dimension lines (Precision & Measurement — Phase 2).
 * Red arrowed lines with end ticks and a px label at the midpoint, matching the
 * spacing-guide grammar but in the "measure" colour so it reads as inspection,
 * not snapping. Purely presentational; segments come from `getMeasureSegments`.
 */
export function renderMeasureGaps(
    ctx: CanvasRenderingContext2D,
    segments: MeasureSegment[],
    scale: number,
    unit: MeasurementUnit = 'px',
    drawingScale = 1
): void {
    if (segments.length === 0) return;

    const COLOR = '#ff3b30'; // measure red
    ctx.save();
    ctx.strokeStyle = COLOR;
    ctx.lineWidth = 1 / scale;
    ctx.font = `${Math.floor(10 / scale)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const tickSize = 4 / scale;
    const textH = 12 / scale;
    const pad = 2 / scale;

    segments.forEach(seg => {
        const label = formatValue(seg.distance, unit, drawingScale);
        const textW = ctx.measureText(label).width + pad * 4;

        if (seg.orientation === 'horizontal') {
            // Line + end ticks
            ctx.beginPath();
            ctx.moveTo(seg.from, seg.coordinate);
            ctx.lineTo(seg.to, seg.coordinate);
            ctx.moveTo(seg.from, seg.coordinate - tickSize);
            ctx.lineTo(seg.from, seg.coordinate + tickSize);
            ctx.moveTo(seg.to, seg.coordinate - tickSize);
            ctx.lineTo(seg.to, seg.coordinate + tickSize);
            ctx.stroke();
            // Label chip
            const midX = (seg.from + seg.to) / 2;
            ctx.fillStyle = COLOR;
            ctx.fillRect(midX - textW / 2, seg.coordinate - textH / 2, textW, textH);
            ctx.fillStyle = 'white';
            ctx.fillText(label, midX, seg.coordinate);
        } else {
            ctx.beginPath();
            ctx.moveTo(seg.coordinate, seg.from);
            ctx.lineTo(seg.coordinate, seg.to);
            ctx.moveTo(seg.coordinate - tickSize, seg.from);
            ctx.lineTo(seg.coordinate + tickSize, seg.from);
            ctx.moveTo(seg.coordinate - tickSize, seg.to);
            ctx.lineTo(seg.coordinate + tickSize, seg.to);
            ctx.stroke();
            const midY = (seg.from + seg.to) / 2;
            ctx.fillStyle = COLOR;
            ctx.fillRect(seg.coordinate - textW / 2, midY - textH / 2, textW, textH);
            ctx.fillStyle = 'white';
            ctx.fillText(label, seg.coordinate, midY);
        }
    });
    ctx.restore();
}

/**
 * Live W × H chip shown while a bbox handle is being dragged.
 *
 * Resizing was previously a blind gesture — nothing on the canvas reported the
 * size until you let go and looked at the properties panel, which is what made
 * it "difficult to judge the exact size of the object". The chip rides the
 * bottom edge of the box being dragged (offset outward so it never sits under
 * the pointer) and follows the element's rotation.
 */
export function renderSizeReadout(
    ctx: CanvasRenderingContext2D,
    box: { x: number; y: number; width: number; height: number },
    angle: number,
    scale: number,
    unit: MeasurementUnit = 'px',
    drawingScale = 1
): void {
    const label = `${formatValue(Math.abs(box.width), unit, drawingScale)} × ${formatValue(Math.abs(box.height), unit, drawingScale)}`;

    ctx.save();
    ctx.font = `${Math.floor(11 / scale)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const pad = 5 / scale;
    const textW = ctx.measureText(label).width + pad * 2;
    const textH = 16 / scale;
    const gap = 44 / scale; // clears the bm handle AND the quick-connect port at 32/scale

    // Anchor below the bottom edge, in the element's own frame so a rotated box
    // carries its readout with it.
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    let lx = cx;
    let ly = box.y + Math.abs(box.height) + gap + textH / 2;
    if (angle) {
        const c = Math.cos(angle), s = Math.sin(angle);
        const rx = lx - cx, ry = ly - cy;
        lx = cx + rx * c - ry * s;
        ly = cy + rx * s + ry * c;
    }

    ctx.fillStyle = 'rgba(24, 24, 27, 0.92)';
    ctx.beginPath();
    ctx.roundRect(lx - textW / 2, ly - textH / 2, textW, textH, 3 / scale);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, lx, ly);
    ctx.restore();
}

/** What each drawing snap is called next to its marker. */
const DRAW_SNAP_LABEL: Record<string, string> = {
    node: 'node', intersection: 'intersect', centre: 'centre', midpoint: 'midpoint',
    perpendicular: 'perpendicular', tangent: 'tangent', guide: 'guide', path: 'path',
};

/**
 * Marker for a drawing snap (Pen anchor, Node-tool drag; see `draw-snap.ts`). Each kind has its
 * own glyph, so what the point will land on reads at a glance: square = node, × = intersection,
 * circle with dot = centre, triangle = midpoint, ⊥ = perpendicular, circle with line = tangent,
 * filled dot = on a ruler guide, small diamond = on the path. Perpendicular and tangent also draw the
 * line they are measured along, from the previous anchor; a point on a ruler guide (a guide snap,
 * or where the guide crosses an outline) highlights that guide. A label names it.
 */
export function renderDrawSnapMarker(
    ctx: CanvasRenderingContext2D,
    m: { x: number; y: number; kind: string; from?: { x: number; y: number }; guideX?: number; guideY?: number },
    scale: number,
): void {
    const s = 5 / scale, { x, y } = m;
    ctx.save();
    ctx.strokeStyle = '#ff00ff';
    ctx.fillStyle = '#ff00ff';
    ctx.lineWidth = 1.5 / scale;
    if (m.guideX !== undefined || m.guideY !== undefined) {
        renderSnappingGuides(ctx, [
            ...(m.guideX !== undefined ? [{ type: 'vertical' as const, coordinate: m.guideX, elementIds: [] }] : []),
            ...(m.guideY !== undefined ? [{ type: 'horizontal' as const, coordinate: m.guideY, elementIds: [] }] : []),
        ], scale);
    }
    if (m.from && (m.kind === 'perpendicular' || m.kind === 'tangent')) {
        ctx.save();
        ctx.setLineDash([4 / scale, 3 / scale]);
        ctx.lineWidth = 1 / scale;
        ctx.beginPath(); ctx.moveTo(m.from.x, m.from.y); ctx.lineTo(x, y); ctx.stroke();
        ctx.restore();
    }
    ctx.beginPath();
    switch (m.kind) {
        case 'node':
            ctx.rect(x - s, y - s, 2 * s, 2 * s);
            break;
        case 'intersection':
            ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s);
            ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s);
            break;
        case 'centre':
            ctx.arc(x, y, s, 0, Math.PI * 2);
            ctx.moveTo(x + 1.5 / scale, y); ctx.arc(x, y, 1.5 / scale, 0, Math.PI * 2);
            break;
        case 'midpoint':
            ctx.moveTo(x, y - s); ctx.lineTo(x + s, y + s * 0.8); ctx.lineTo(x - s, y + s * 0.8); ctx.closePath();
            break;
        case 'perpendicular':
            ctx.moveTo(x - s, y + s); ctx.lineTo(x + s, y + s);
            ctx.moveTo(x, y + s); ctx.lineTo(x, y - s);
            break;
        case 'guide':
            // A filled dot: the guides are DOM lines drawn ABOVE the canvas, so a glyph along
            // them (a plus) disappears under them. No other kind is filled.
            ctx.arc(x, y, s * 0.8, 0, Math.PI * 2);
            ctx.fill();
            break;
        case 'tangent':
            ctx.arc(x, y + s * 0.4, s * 0.7, 0, Math.PI * 2);
            ctx.moveTo(x - s * 1.4, y - s * 0.3); ctx.lineTo(x + s * 1.4, y - s * 0.3);
            break;
        default: // path
            ctx.moveTo(x, y - s * 0.7); ctx.lineTo(x + s * 0.7, y); ctx.lineTo(x, y + s * 0.7); ctx.lineTo(x - s * 0.7, y); ctx.closePath();
    }
    ctx.stroke();
    const label = DRAW_SNAP_LABEL[m.kind];
    if (label) {
        ctx.font = `${11 / scale}px system-ui, sans-serif`;
        ctx.textBaseline = 'top';
        ctx.lineWidth = 3 / scale;
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.strokeText(label, x + s + 3 / scale, y + s);
        ctx.fillText(label, x + s + 3 / scale, y + s);
    }
    ctx.restore();
}
