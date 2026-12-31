import { ShapeRenderer } from "../base/shape-renderer";
import { RenderPipeline } from "../base/render-pipeline";
import type { RenderContext } from "../base/types";
import type { IRenderer } from "../../rendering/IRenderer";
import { cornerRadiiPx, roundRectRadii, roundedRectPath, rectCornerStyle, type CornerRadii } from "../../utils/corner-radius";

export class RectangleRenderer extends ShapeRenderer {
    protected renderArchitectural(context: RenderContext, cx: number, cy: number): void {
        const { renderer, element: el, isDarkMode } = context;
        const radii = cornerRadiiPx(el);
        const options = RenderPipeline.buildRenderOptions(el, isDarkMode);

        this.drawRectArch(renderer, el, isDarkMode, radii, options.fill);

        if (el.drawInnerBorder) {
            const dist = el.innerBorderDistance || 5;
            if (el.width > dist * 2 && el.height > dist * 2) {
                // The inset border keeps each corner's own curvature, just tighter.
                const innerR = radii.map(r => Math.max(0, r - dist)) as CornerRadii;
                this.drawRectArch(renderer, { ...el, x: el.x + dist, y: el.y + dist, width: el.width - dist * 2, height: el.height - dist * 2, strokeColor: el.innerBorderColor || el.strokeColor }, isDarkMode, innerR, 'none');
            }
        }

        RenderPipeline.renderText(context, cx, cy);
    }

    protected renderSketch(context: RenderContext, cx: number, cy: number): void {
        const { rc, element: el, isDarkMode } = context;
        const radii = cornerRadiiPx(el);
        const options = RenderPipeline.buildRenderOptions(el, isDarkMode);

        this.drawRectSketch(rc, el.x, el.y, el.width, el.height, radii, options, rectCornerStyle(el));

        if (el.drawInnerBorder) {
            const dist = el.innerBorderDistance || 5;
            if (el.width > dist * 2 && el.height > dist * 2) {
                const innerR = radii.map(r => Math.max(0, r - dist)) as CornerRadii;
                const innerOpts = { ...options, stroke: el.innerBorderColor || options.stroke, fill: undefined };
                this.drawRectSketch(rc, el.x + dist, el.y + dist, el.width - dist * 2, el.height - dist * 2, innerR, innerOpts, rectCornerStyle(el));
            }
        }

        RenderPipeline.renderText(context, cx, cy);
    }

    private drawRectArch(renderer: IRenderer, el: any, isDarkMode: boolean, radii: CornerRadii, fill?: string) {
        const rounded = radii.some(r => r > 0);
        const style = rectCornerStyle(el);
        if (rounded && style !== 'round') {
            // Scallops and chamfers have no canvas primitive: trace the outline as a Path2D,
            // which must be filled and stroked through the path calls (CLAUDE.md render parity).
            const d = roundedRectPath(el.x, el.y, el.width, el.height, radii, style);
            if (fill && fill !== 'transparent' && fill !== 'none') {
                renderer.fillStyle = fill;
                renderer.fillPath(d);
            }
            RenderPipeline.applyStrokeStyle(renderer, el, isDarkMode);
            renderer.strokePath(d);
            return;
        }
        const trace = () => {
            renderer.beginPath();
            if (rounded) renderer.roundRect(el.x, el.y, el.width, el.height, radii);
            else renderer.rect(el.x, el.y, el.width, el.height);
        };

        if (fill && fill !== 'transparent' && fill !== 'none') {
            trace();
            renderer.fillStyle = fill;
            renderer.fill();
        }

        trace();
        RenderPipeline.applyStrokeStyle(renderer, el, isDarkMode);
        renderer.stroke();
    }

    private drawRectSketch(rc: any, x: number, y: number, w: number, h: number, radii: CornerRadii, options: any, style: 'round' | 'scallop' | 'chamfer' = 'round') {
        if (radii.some(r => r > 0)) {
            rc.path(roundedRectPath(x, y, w, h, radii, style), options);
        } else {
            rc.rectangle(x, y, w, h, options);
        }
    }

    protected definePath(renderer: IRenderer, el: any): void {
        if (rectCornerStyle(el) !== 'round') {
            const r = cornerRadiiPx(el);
            if (r.some(v => v > 0)) { traceStyledRect(renderer, el.x, el.y, el.width, el.height, r, rectCornerStyle(el)); return; }
        }
        const radii = roundRectRadii(el);
        const rounded = Array.isArray(radii) ? radii.some(r => r > 0) : radii > 0;
        if (rounded) {
            renderer.roundRect(el.x, el.y, el.width, el.height, radii as any);
        } else {
            renderer.rect(el.x, el.y, el.width, el.height);
        }
    }
}

/** The scallop/chamfer outline appended to the current path (for definePath callers, which
 *  fill or stroke after it): the same points `roundedRectPath` emits. */
function traceStyledRect(renderer: IRenderer, x: number, y: number, w: number, h: number, radii: CornerRadii, style: 'scallop' | 'chamfer' | 'round') {
    const K = 0.5522847498307936;
    const [tl, tr, br, bl] = radii;
    renderer.moveTo(x + tl, y);
    const corner = (cx: number, cy: number, r: number, ix: number, iy: number, ox: number, oy: number) => {
        if (!r) { renderer.lineTo(cx, cy); return; }
        const ax = cx + ix * r, ay = cy + iy * r, bx = cx + ox * r, by = cy + oy * r;
        renderer.lineTo(ax, ay);
        if (style === 'chamfer') { renderer.lineTo(bx, by); return; }
        const k = K * r;
        renderer.bezierCurveTo(ax + ox * k, ay + oy * k, bx + ix * k, by + iy * k, bx, by);
    };
    corner(x + w, y, tr, -1, 0, 0, 1);
    corner(x + w, y + h, br, 0, -1, -1, 0);
    corner(x, y + h, bl, 1, 0, 0, -1);
    corner(x, y, tl, 0, 1, 1, 0);
    renderer.closePath();
}
