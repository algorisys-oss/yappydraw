/**
 * The ink brush's geometry: which samples it keeps and how wide it is at each — shared by the
 * canvas renderer and the SVG export so an exported stroke has the same pressure, speed, taper
 * and calligraphic nib as the one on screen. Pure (no DOM).
 *
 * The steps are the renderer's, unchanged: drop samples closer than 2px, smooth the speeds both
 * ways, take width from real pressure when the stroke has some (else from speed), apply the nib
 * and the end tapers, then smooth the widths both ways. A stroke is drawn as one trapezoid per
 * segment plus a disc at every sample (`inkbrushPieces`).
 */
import { nibFactor } from "./calligraphy";

export interface InkPoint { x: number; y: number; p?: number }

export function inkbrushWidths(
    rawPts: InkPoint[], baseWidth: number, taperAmount = 0.15, velocitySensitivity = 0.5,
    nib?: { angle?: number; roundness?: number },
): { pts: InkPoint[]; widths: number[] } {
    if (rawPts.length < 2) return { pts: rawPts.slice(0, 1), widths: rawPts.length ? [baseWidth] : [] };

    // 1. Filter out points that are too close (reduces jitter from slow drawing)
    const MIN_DIST_SQ = 4;
    const pts = [rawPts[0]];
    for (let i = 1; i < rawPts.length; i++) {
        const dx = rawPts[i].x - pts[pts.length - 1].x;
        const dy = rawPts[i].y - pts[pts.length - 1].y;
        if (dx * dx + dy * dy >= MIN_DIST_SQ || i === rawPts.length - 1) pts.push(rawPts[i]);
    }
    if (pts.length < 2) return { pts: pts.slice(0, 1), widths: [baseWidth] };

    // 2. Velocities (distances between consecutive points)
    const velocities: number[] = [0];
    for (let i = 1; i < pts.length; i++) velocities.push(Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));

    // 3. Bidirectional EMA for smooth velocities (eliminates width wobble)
    const velAlpha = 0.3;
    const sv: number[] = [velocities[0]];
    for (let i = 1; i < velocities.length; i++) sv.push(velAlpha * velocities[i] + (1 - velAlpha) * sv[i - 1]);
    for (let i = sv.length - 2; i >= 0; i--) sv[i] = velAlpha * sv[i] + (1 - velAlpha) * sv[i + 1];
    const maxVelocity = Math.max(...sv, 1);

    // 4. Raw widths: real pressure when the stroke has meaningful variation, else speed.
    const minWidth = baseWidth * (1 - velocitySensitivity * 0.7);
    const maxWidth = baseWidth * (1 + velocitySensitivity * 0.5);
    let mn = Infinity, mx = -Infinity;
    for (const pt of pts) if (typeof pt.p === 'number') { if (pt.p < mn) mn = pt.p; if (pt.p > mx) mx = pt.p; }
    const hasPressure = mx >= 0 && (mx - mn) > 0.05;
    const pMinWidth = baseWidth * 0.4, pMaxWidth = baseWidth * 1.3;
    const rawWidths: number[] = [];
    for (let i = 0; i < pts.length; i++) {
        let width: number;
        if (hasPressure) {
            const pr = Math.max(0, Math.min(1, pts[i].p ?? 0.5));
            width = pMinWidth + (pMaxWidth - pMinWidth) * pr;
        } else {
            width = maxWidth - (maxWidth - minWidth) * (sv[i] / maxVelocity);
        }
        // Calligraphic nib: thinner where the stroke runs along the nib's edge. The heading is
        // taken across the neighbours, so one jittery sample doesn't flicker the width.
        if (nib) {
            const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
            width *= nibFactor(b.x - a.x, b.y - a.y, nib.angle, nib.roundness);
        }
        const taperLength = Math.min(pts.length * taperAmount, 20);
        if (taperLength > 0) {
            if (i < taperLength) width *= (i / taperLength) * 0.9 + 0.1;
            if (i > pts.length - taperLength - 1) width *= ((pts.length - 1 - i) / taperLength) * 0.9 + 0.1;
        }
        rawWidths.push(Math.max(width, 0.5));
    }

    // 5. Smooth widths with bidirectional EMA for gradual transitions
    const widthAlpha = 0.4;
    const widths: number[] = [rawWidths[0]];
    for (let i = 1; i < rawWidths.length; i++) widths.push(widthAlpha * rawWidths[i] + (1 - widthAlpha) * widths[i - 1]);
    for (let i = widths.length - 2; i >= 0; i--) widths[i] = widthAlpha * widths[i] + (1 - widthAlpha) * widths[i + 1];
    return { pts, widths };
}

/** The pieces a stroke is filled with: a quad per segment and a disc per sample. */
export function inkbrushPieces(pts: InkPoint[], widths: number[]): { quads: [number, number][][]; discs: { x: number; y: number; r: number }[] } {
    const quads: [number, number][][] = [];
    for (let i = 0; i < pts.length - 1; i++) {
        const dx = pts[i + 1].x - pts[i].x, dy = pts[i + 1].y - pts[i].y;
        const len = Math.hypot(dx, dy) || 1;
        const px = -dy / len, py = dx / len;
        const a = widths[i] / 2, b = widths[i + 1] / 2;
        quads.push([
            [pts[i].x + px * a, pts[i].y + py * a], [pts[i + 1].x + px * b, pts[i + 1].y + py * b],
            [pts[i + 1].x - px * b, pts[i + 1].y - py * b], [pts[i].x - px * a, pts[i].y - py * a],
        ]);
    }
    const discs = pts.map((p, i) => ({ x: p.x, y: p.y, r: widths[i] / 2 }));
    return { quads, discs };
}
