import { arcParams, ellipseArcPath, sweepOf } from '../../utils/ellipse-arc';
import { ShapeRenderer } from "../base/shape-renderer";
import { RenderPipeline } from "../base/render-pipeline";
import type { RenderContext } from "../base/types";
import type { IRenderer } from "../../rendering/IRenderer";

export class CircleRenderer extends ShapeRenderer {
    protected renderArchitectural(context: RenderContext, cx: number, cy: number): void {
        const { renderer, element: el, isDarkMode } = context;
        const options = RenderPipeline.buildRenderOptions(el, isDarkMode);

        const ap = arcParams(el);
        if (ap.kind !== 'ellipse') {
            // Self-contained path data: fillPath / strokePath (see CLAUDE.md, render parity).
            const ar = ellipseArcPath(el.width / 2, el.height / 2, ap, el.x + el.width / 2, el.y + el.height / 2);
            const fill = options.fill;
            if (ar.closed && fill && fill !== 'transparent' && fill !== 'none') {
                renderer.fillStyle = fill;
                renderer.fillPath(ar.d, ar.evenOdd ? 'evenodd' : 'nonzero');
            }
            RenderPipeline.applyStrokeStyle(renderer, el, isDarkMode);
            renderer.strokePath(ar.d);
            RenderPipeline.renderText(context, cx, cy);
            return;
        }

        this.drawCircleArch(renderer, el, isDarkMode, options.fill);

        if (el.drawInnerBorder) {
            const dist = el.innerBorderDistance || 5;
            if (el.width > dist * 2 && el.height > dist * 2) {
                this.drawCircleArch(renderer, { ...el, x: el.x + dist, y: el.y + dist, width: el.width - dist * 2, height: el.height - dist * 2, strokeColor: el.innerBorderColor || el.strokeColor }, isDarkMode, 'none');
            }
        }

        RenderPipeline.renderText(context, cx, cy);
    }

    protected renderSketch(context: RenderContext, cx: number, cy: number): void {
        const { rc, element: el, isDarkMode } = context;
        const options = RenderPipeline.buildRenderOptions(el, isDarkMode);

        const ap = arcParams(el);
        if (ap.kind !== 'ellipse') {
            const ar = ellipseArcPath(el.width / 2, el.height / 2, ap, el.x + el.width / 2, el.y + el.height / 2);
            rc.path(ar.d, ar.closed ? options : { ...options, fill: undefined });
            RenderPipeline.renderText(context, cx, cy);
            return;
        }

        rc.ellipse(el.x + el.width / 2, el.y + el.height / 2, Math.abs(el.width), Math.abs(el.height), options);

        if (el.drawInnerBorder) {
            const dist = el.innerBorderDistance || 5;
            if (el.width > dist * 2 && el.height > dist * 2) {
                const innerOpts = { ...options, stroke: el.innerBorderColor || options.stroke, fill: undefined };
                rc.ellipse(el.x + el.width / 2, el.y + el.height / 2, Math.abs(el.width) - dist * 2, Math.abs(el.height) - dist * 2, innerOpts);
            }
        }

        RenderPipeline.renderText(context, cx, cy);
    }

    private drawCircleArch(renderer: IRenderer, el: any, isDarkMode: boolean, fill?: string) {
        const cx = el.x + el.width / 2;
        const cy = el.y + el.height / 2;
        const rx = Math.abs(el.width) / 2;
        const ry = Math.abs(el.height) / 2;

        if (fill && fill !== 'transparent' && fill !== 'none') {
            renderer.beginPath();
            renderer.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
            renderer.fillStyle = fill;
            renderer.fill();
        }

        renderer.beginPath();
        renderer.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        RenderPipeline.applyStrokeStyle(renderer, el, isDarkMode);
        renderer.stroke();
    }

    protected definePath(renderer: IRenderer, el: any): void {
        // Appends to the current path (draw-in and flow animations), so a pie / arc / ring is
        // traced with ellipse() angles rather than path data. Our angles run counter-clockwise
        // with y up; the canvas's run clockwise with y down, hence the minus and `true`.
        const cx = el.x + el.width / 2;
        const cy = el.y + el.height / 2;
        const rx = Math.abs(el.width) / 2;
        const ry = Math.abs(el.height) / 2;
        const ap = arcParams(el);
        if (ap.kind === 'ellipse') { renderer.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); return; }
        const sweep = sweepOf(ap.start, ap.end);
        const a0 = (-ap.start * Math.PI) / 180, a1 = a0 - (sweep * Math.PI) / 180;
        const at = (k: number, rad: number) => ({ x: cx + rx * k * Math.cos(rad), y: cy + ry * k * Math.sin(rad) });
        if (ap.kind === 'pie') {
            if (sweep < 360) renderer.moveTo(cx, cy);
            renderer.ellipse(cx, cy, rx, ry, 0, a0, a1, true);
            renderer.closePath();
        } else if (ap.kind === 'arc') {
            const p0 = at(1, a0); renderer.moveTo(p0.x, p0.y);
            renderer.ellipse(cx, cy, rx, ry, 0, a0, a1, true);
        } else {
            const k = ap.inner / 100;
            const p0 = at(1, a0); renderer.moveTo(p0.x, p0.y);
            renderer.ellipse(cx, cy, rx, ry, 0, a0, a1, true);
            if (sweep >= 360) { renderer.closePath(); const q = at(k, a1); renderer.moveTo(q.x, q.y); }
            renderer.ellipse(cx, cy, rx * k, ry * k, 0, a1, a0, false);
            renderer.closePath();
        }
    }

    estimatePathLength(element: any): number {
        const rx = Math.abs(element.width) / 2;
        const ry = Math.abs(element.height) / 2;
        // Ramanujan's approximation for ellipse perimeter
        const h = ((rx - ry) ** 2) / ((rx + ry) ** 2 || 1);
        return Math.PI * (rx + ry) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
    }
}
