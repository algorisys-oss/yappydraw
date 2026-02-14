import { ShapeRenderer } from "../base/shape-renderer";
import type { RenderContext } from "../base/types";
import type { IRenderer } from "../../rendering/IRenderer";
import { getImage } from "../../utils/image-cache";

export class ImageRenderer extends ShapeRenderer {
    protected renderArchitectural(context: RenderContext, _cx: number, _cy: number): void {
        this.renderCommon(context);
    }

    protected renderSketch(context: RenderContext, _cx: number, _cy: number): void {
        this.renderCommon(context);
    }

    private renderCommon(context: RenderContext): void {
        const { renderer, element: el } = context;
        if (!el.dataURL) return;

        const img = getImage(el.dataURL);
        if (img) {
            if (el.crop) {
                // Draw cropped region: source rect → destination rect
                // Use raw ctx for 9-arg drawImage (crop) which IRenderer doesn't support
                context.ctx.drawImage(
                    img,
                    el.crop.x, el.crop.y, el.crop.width, el.crop.height,
                    el.x, el.y, el.width, el.height
                );
            } else {
                renderer.drawImage(img, el.x, el.y, el.width, el.height);
            }
        } else {
            // Placeholder while loading
            renderer.save();
            renderer.fillStyle = "#e5e5e5";
            renderer.fillRect(el.x, el.y, el.width, el.height);
            renderer.fillStyle = "#999";
            renderer.font = "12px sans-serif";
            renderer.fillText("Loading image...", el.x + 10, el.y + 20);
            renderer.restore();
        }
    }

    protected definePath(renderer: IRenderer, el: any): void {
        renderer.rect(el.x, el.y, el.width, el.height);
    }
}
