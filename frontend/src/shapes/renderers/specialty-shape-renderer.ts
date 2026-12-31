import { ShapeRenderer } from "../base/shape-renderer";
import { RenderPipeline } from "../base/render-pipeline";
import type { RenderContext } from "../base/types";
import type { DrawingElement } from "../../types";
import type { IRenderer } from "../../rendering/IRenderer";
import { getShapeGeometry } from "../../utils/shape-geometry";
import { geometryToDs } from "../../utils/geometry-to-ds";

export class SpecialtyShapeRenderer extends ShapeRenderer {
    /**
     * Creates a gradient with shading applied for 3D faces.
     * The shading darkens/lightens the gradient colors to simulate lighting.
     */
    private createShadedGradient(renderer: IRenderer, el: DrawingElement, shade: number): ReturnType<IRenderer['createLinearGradient']> | null {
        const w = el.width;
        const h = el.height;
        const mw = w / 2;
        const mh = h / 2;
        const gType = el.gradientType || el.fillStyle || 'linear';

        let grad: ReturnType<IRenderer['createLinearGradient']>;

        if (gType === 'linear') {
            const angleRad = (el.gradientDirection || 45) * (Math.PI / 180);
            const r = Math.sqrt(mw ** 2 + mh ** 2);
            const x1 = -Math.cos(angleRad) * r;
            const y1 = -Math.sin(angleRad) * r;
            const x2 = Math.cos(angleRad) * r;
            const y2 = Math.sin(angleRad) * r;
            grad = renderer.createLinearGradient(x1, y1, x2, y2);
        } else if (gType === 'radial') {
            const angleRad = (el.gradientDirection || 0) * (Math.PI / 180);
            const radius = Math.max(w, h) / 2;
            const focalOffset = radius * 0.4;
            const fx = Math.cos(angleRad) * focalOffset;
            const fy = Math.sin(angleRad) * focalOffset;
            grad = renderer.createRadialGradient(fx, fy, 0, 0, 0, radius);
        } else if (gType === 'conic') {
            const angleRad = (el.gradientDirection || 0) * (Math.PI / 180);
            grad = renderer.createConicGradient(angleRad, 0, 0);
        } else {
            grad = renderer.createLinearGradient(-mw, -mh, mw, mh);
        }

        // Apply gradient stops with shading
        if (el.gradientStops && el.gradientStops.length > 0) {
            [...el.gradientStops]
                .sort((a, b) => a.offset - b.offset)
                .forEach(stop => {
                    const shadedColor = RenderPipeline.shadeColor(stop.color, shade);
                    grad.addColorStop(stop.offset, shadedColor);
                });
        } else if (el.gradientStart && el.gradientEnd) {
            grad.addColorStop(0, RenderPipeline.shadeColor(el.gradientStart, shade));
            grad.addColorStop(1, RenderPipeline.shadeColor(el.gradientEnd, shade));
        } else {
            return null; // No gradient colors defined
        }

        return grad;
    }

    /**
     * Checks if the element has a gradient fill.
     */
    private hasGradientFill(el: DrawingElement): boolean {
        const fillStyle = el.fillStyle;
        return (['linear', 'radial', 'conic'].includes(fillStyle as string)) ||
            ((el.gradientType as any) !== 'none' && el.gradientType !== undefined);
    }

    protected renderArchitectural(context: RenderContext, cx: number, cy: number): void {
        const { renderer, element: el, isDarkMode } = context;
        const options = RenderPipeline.buildRenderOptions(el, isDarkMode);
        const strokeColor = RenderPipeline.adjustColor(el.strokeColor, isDarkMode);
        const backgroundColor = el.backgroundColor === 'transparent' ? undefined : RenderPipeline.adjustColor(el.backgroundColor, isDarkMode);
        const lidColor = el.lidColor ? RenderPipeline.adjustColor(el.lidColor, isDarkMode) : undefined;
        const lidStrokeColor = el.lidStrokeColor ? RenderPipeline.adjustColor(el.lidStrokeColor, isDarkMode) : undefined;
        const backfaceStrokeColor = el.backfaceStrokeColor ? RenderPipeline.adjustColor(el.backfaceStrokeColor, isDarkMode) : undefined;

        const geometry = getShapeGeometry(el);
        if (!geometry) return;

        renderer.save();
        renderer.translate(cx, cy);

        // Painter's Algorithm for 3D solids (solidBlock, cylinder) to ensure proper occlusion
        // We render each face fully (Fill then Stroke) in order.
        const is3D = ['solidBlock', 'cylinder', 'isometricCube', 'perspectiveBlock', 'openBox'].includes(el.type);
        const useGradient = this.hasGradientFill(el);

        if (is3D && geometry.type === 'multi') {
            geometry.shapes.forEach((s: any) => {
                // 1. Fill - use lidColor for lid faces if specified
                // Check per-face: lid can have fill even when background is transparent
                const faceColor = (s.isLid && lidColor) ? lidColor : backgroundColor;
                const shade = s.shade || 1;
                // An SVG-`path` face is a self-contained Path2D: renderGeometry fills it
                // and leaves the current path empty, so it needs fillPath/strokePath
                // rather than the beginPath()+fill()/stroke() pattern the other face
                // types use. (Same trap as the 2D branch below.)
                const isPathFace = s.type === 'path';
                const fillFace = () => {
                    if (isPathFace) renderer.fillPath(s.path, s.evenOdd ? 'evenodd' : undefined);
                    else { renderer.beginPath(); RenderPipeline.renderGeometry(renderer, s); renderer.fill(); }
                };
                const strokeFace = () => {
                    if (isPathFace) renderer.strokePath(s.path);
                    else { renderer.beginPath(); RenderPipeline.renderGeometry(renderer, s); renderer.stroke(); }
                };

                // Apply gradient fill with per-face shading for 3D shapes.
                // `noFill` faces are stroke-only detail (hidden-line arcs, silhouette
                // edges) — filling them would paint a chord across the shape.
                if (s.noFill) {
                    // stroke-only face
                } else if (useGradient && !s.isLid) {
                    const gradient = this.createShadedGradient(renderer, el, shade);
                    if (gradient) {
                        renderer.fillStyle = gradient;
                        fillFace();
                    } else if (faceColor) {
                        // Fallback to solid color if gradient creation failed
                        renderer.fillStyle = shade !== 1 ? RenderPipeline.shadeColor(faceColor, shade) : faceColor;
                        fillFace();
                    }
                } else if (faceColor) {
                    // Solid color fill with shading
                    renderer.fillStyle = shade !== 1 ? RenderPipeline.shadeColor(faceColor, shade) : faceColor;
                    fillFace();
                }

                // 2. Stroke (skip if face is marked as noStroke - used for interior faces)
                if (!s.noStroke) {
                    // Determine the stroke color for this face:
                    // - If backfaceStrokeColor is set and face is back-facing, use it
                    // - Else if lidStrokeColor is set and face is a lid, use it
                    // - Otherwise use the default stroke color
                    let faceStrokeColor = strokeColor;
                    if (s.isBackface && backfaceStrokeColor) {
                        faceStrokeColor = backfaceStrokeColor;
                    } else if (s.isLid && lidStrokeColor) {
                        faceStrokeColor = lidStrokeColor;
                    }

                    // Only stroke if color is visible
                    if (faceStrokeColor && faceStrokeColor !== 'transparent' && faceStrokeColor !== 'none' && el.strokeWidth > 0) {
                        RenderPipeline.applyStrokeStyle(renderer, el, isDarkMode);
                        renderer.strokeStyle = faceStrokeColor;
                        if (s.shade) renderer.strokeStyle = RenderPipeline.shadeColor(renderer.strokeStyle as string, s.shade);
                        strokeFace();
                    }
                }

                // 3. Inner Border (Per Face)
                if (el.drawInnerBorder) {
                    // const dist = el.innerBorderDistance || 5;
                    // Note: calculating scale for arbitrary polygons is hard.
                    // Simple scaling only works well for centered shapes.
                    // For faces of a 3D object, simple scaling might offset them wrongly relative to their own center.
                    // For now, we skip inner border on complex 3D faces or accept the artifact.
                    // Given the complexity, standard inner border logic (scale from center 0,0) is wrong for offset faces.
                    // We will apply it only if the shape is roughly centered or if we accept the look.
                    // Let's keep it simple and skip per-face inner border for now unless requested.
                }
            });
        } else {
            // Standard Merged Rendering (2D shapes).
            // SVG-`path` geometry is self-contained (a Path2D): it must be filled via
            // fillPath and stroked via strokePath. The beginPath+renderGeometry+fill/
            // stroke pattern only works for geometries that append to the current path
            // (rect/ellipse/points) — for 'path', renderGeometry fills but leaves the
            // current path empty, so a plain stroke() would draw nothing.
            const isPathGeo = geometry.type === 'path';
            const fillVisible = options.fill && options.fill !== 'transparent' && options.fill !== 'none';
            if (fillVisible && backgroundColor) {
                renderer.fillStyle = backgroundColor;
                if (isPathGeo) {
                    renderer.fillPath((geometry as any).path, (geometry as any).evenOdd ? 'evenodd' : undefined);
                } else {
                    renderer.beginPath();
                    RenderPipeline.renderGeometry(renderer, geometry);
                    renderer.fill();
                }
            }

            // Only stroke if color is visible
            const strokeVisible = strokeColor && strokeColor !== 'transparent' && strokeColor !== 'none' && el.strokeWidth > 0;
            if (strokeVisible) {
                RenderPipeline.applyStrokeStyle(renderer, el, isDarkMode);
                if (isPathGeo) {
                    renderer.strokePath((geometry as any).path);
                } else {
                    renderer.beginPath();
                    RenderPipeline.renderGeometry(renderer, geometry);
                    renderer.stroke();
                }
            }

            if (el.drawInnerBorder) {
                const dist = el.innerBorderDistance || 5;
                const sx = (el.width - dist * 2) / el.width;
                const sy = (el.height - dist * 2) / el.height;
                if (sx > 0 && sy > 0) {
                    renderer.save();
                    renderer.scale(sx, sy);
                    renderer.strokeStyle = el.innerBorderColor || strokeColor;
                    renderer.beginPath();
                    RenderPipeline.renderGeometry(renderer, geometry);
                    renderer.stroke();
                    renderer.restore();
                }
            }
        }

        renderer.restore();
        RenderPipeline.renderText(context, cx, cy);
    }

    protected renderSketch(context: RenderContext, cx: number, cy: number): void {
        const { rc, renderer, element: el, isDarkMode } = context;
        const options = RenderPipeline.buildRenderOptions(el, isDarkMode);
        const backgroundColor = el.backgroundColor === 'transparent' ? undefined : RenderPipeline.adjustColor(el.backgroundColor, isDarkMode);
        const lidColor = el.lidColor ? RenderPipeline.adjustColor(el.lidColor, isDarkMode) : undefined;
        const lidStrokeColor = el.lidStrokeColor ? RenderPipeline.adjustColor(el.lidStrokeColor, isDarkMode) : undefined;
        const backfaceStrokeColor = el.backfaceStrokeColor ? RenderPipeline.adjustColor(el.backfaceStrokeColor, isDarkMode) : undefined;

        const geometry = getShapeGeometry(el);
        if (!geometry) return;

        renderer.save();
        renderer.translate(cx, cy);

        const is3D = ['solidBlock', 'cylinder', 'isometricCube', 'perspectiveBlock', 'openBox'].includes(el.type);
        const useGradient = this.hasGradientFill(el);

        // For 3D shapes with gradients, fill with canvas gradient first, then stroke with RoughJS
        if (is3D && useGradient && geometry.type === 'multi') {
            // First pass: fill each face with gradient using renderer API
            geometry.shapes.forEach((s: any) => {
                const faceColor = (s.isLid && lidColor) ? lidColor : backgroundColor;
                const shade = s.shade || 1;
                // Stroke-only detail faces (hidden-line arcs, silhouette edges) carry no fill.
                if (s.noFill) return;
                // `path` faces are a self-contained Path2D — fillPath, not beginPath()+fill().
                const fillFace = () => {
                    if (s.type === 'path') renderer.fillPath(s.path, s.evenOdd ? 'evenodd' : undefined);
                    else { renderer.beginPath(); RenderPipeline.renderGeometry(renderer, s); renderer.fill(); }
                };

                if (!s.isLid) {
                    const gradient = this.createShadedGradient(renderer, el, shade);
                    if (gradient) {
                        renderer.fillStyle = gradient;
                        fillFace();
                    } else if (faceColor) {
                        renderer.fillStyle = shade !== 1 ? RenderPipeline.shadeColor(faceColor, shade) : faceColor;
                        fillFace();
                    }
                } else if (faceColor) {
                    renderer.fillStyle = shade !== 1 ? RenderPipeline.shadeColor(faceColor, shade) : faceColor;
                    fillFace();
                }
            });

            // Second pass: stroke with RoughJS (no fill)
            const strokeOnlyOptions = { ...options, fill: undefined };
            this.renderSketchGeometry(rc, geometry, strokeOnlyOptions, lidColor, lidStrokeColor, backfaceStrokeColor);
        } else if (el.type === 'dfdDataStore' && options.fill && options.fill !== 'none') {
            // The data store is drawn from OPEN polylines (its right side is open), and
            // RoughJS linearPath never fills — so a solid fill silently vanished in sketch
            // mode. Fill the body as a stroke-less rectangle, then draw the open outline.
            rc.rectangle(-el.width / 2, -el.height / 2, el.width, el.height, { ...options, stroke: 'none', strokeWidth: 0 });
            this.renderSketchGeometry(rc, geometry, { ...options, fill: undefined }, lidColor, lidStrokeColor, backfaceStrokeColor);
        } else {
            // Standard sketch rendering
            this.renderSketchGeometry(rc, geometry, options, lidColor, lidStrokeColor, backfaceStrokeColor);
        }

        if (el.drawInnerBorder && !is3D) {
            const dist = el.innerBorderDistance || 5;
            const sx = (el.width - dist * 2) / el.width;
            const sy = (el.height - dist * 2) / el.height;
            if (sx > 0 && sy > 0) {
                const innerOptions = { ...options, stroke: el.innerBorderColor || options.stroke, fill: undefined };
                renderer.save();
                renderer.scale(sx, sy);
                this.renderSketchGeometry(rc, geometry, innerOptions, lidColor, lidStrokeColor, backfaceStrokeColor);
                renderer.restore();
            }
        }

        renderer.restore();
        RenderPipeline.renderText(context, cx, cy);
    }

    private renderSketchGeometry(rc: any, geo: any, options: any, lidColor?: string, lidStrokeColor?: string, backfaceStrokeColor?: string) {
        // Determine the base fill color - use lidColor for lid faces if specified
        const baseFill = (geo.isLid && lidColor) ? lidColor : options.fill;

        // Determine stroke color:
        // - If backfaceStrokeColor is set and face is back-facing, use it
        // - Else if lidStrokeColor is set and face is a lid, use it
        // - Otherwise use the default stroke color
        let baseStroke = options.stroke;
        if (geo.isBackface && backfaceStrokeColor) {
            baseStroke = backfaceStrokeColor;
        } else if (geo.isLid && lidStrokeColor) {
            baseStroke = lidStrokeColor;
        }

        // Apply face shading if available
        let localOptions = geo.shade && baseFill && baseFill !== 'transparent' && baseFill !== 'none'
            ? { ...options, fill: RenderPipeline.shadeColor(baseFill, geo.shade), stroke: baseStroke }
            : { ...options, fill: baseFill, stroke: baseStroke };

        // For noStroke faces, only render fill (no stroke)
        if (geo.noStroke) {
            localOptions = { ...localOptions, stroke: 'none', strokeWidth: 0 };
        }

        // For noFill faces, only render stroke — these are hidden-line arcs and
        // silhouette edges, whose "interior" is not a face of the solid.
        if (geo.noFill) {
            localOptions = { ...localOptions, fill: undefined };
        }

        if (geo.type === 'rect') {
            // rc.rectangle has no corner radius, so a rounded face (DFD Process) came out
            // square in sketch mode. Draw rounded faces as a path, like architectural does.
            const radii = Array.isArray(geo.r) ? geo.r : [geo.r || 0, geo.r || 0, geo.r || 0, geo.r || 0];
            const cap = Math.min(Math.abs(geo.w), Math.abs(geo.h)) / 2;
            const [tl, tr, br, bl] = radii.map((v: number) => Math.max(0, Math.min(v || 0, cap)));
            if (tl || tr || br || bl) {
                const { x, y, w, h } = geo;
                rc.path(`M ${x + tl} ${y} L ${x + w - tr} ${y} A ${tr} ${tr} 0 0 1 ${x + w} ${y + tr} L ${x + w} ${y + h - br} A ${br} ${br} 0 0 1 ${x + w - br} ${y + h} L ${x + bl} ${y + h} A ${bl} ${bl} 0 0 1 ${x} ${y + h - bl} L ${x} ${y + tl} A ${tl} ${tl} 0 0 1 ${x + tl} ${y} Z`, localOptions);
            } else {
                rc.rectangle(geo.x, geo.y, geo.w, geo.h, localOptions);
            }
        } else if (geo.type === 'ellipse') {
            rc.ellipse(geo.cx, geo.cy, geo.rx * 2, geo.ry * 2, localOptions);
        } else if (geo.type === 'points') {
            // Points are already relative to center in geometry
            const points: [number, number][] = geo.points.map((p: any) => [p.x, p.y]);
            if (geo.isClosed === false) {
                rc.linearPath(points, localOptions);
            } else {
                rc.polygon(points, localOptions);
            }
        } else if (geo.type === 'path') {
            rc.path(geo.path, localOptions);
        } else if (geo.type === 'multi') {
            geo.shapes.forEach((s: any) => this.renderSketchGeometry(rc, s, options, lidColor, lidStrokeColor, backfaceStrokeColor));
        }
    }



    protected definePath(renderer: IRenderer, el: any): void {
        const geometry = getShapeGeometry(el);
        if (!geometry) return;

        // Translate to center as geometry is relative to center
        renderer.translate(el.x + el.width / 2, el.y + el.height / 2);
        RenderPipeline.renderGeometry(renderer, geometry);
    }

    /**
     * These shapes back onto a self-contained Path2D (`renderGeometry` fills it via
     * fillPath, it does NOT append to the current path). So the base's
     * beginPath()+definePath()+stroke() traces nothing — the drawIn stroke would be
     * invisible (leaving the element hidden by its opacity:0 until the reveal ends).
     * Stroke the SVG `d` directly instead; the active lineDash still applies.
     */
    protected traceDrawStroke(renderer: IRenderer, el: any): void {
        const geometry = getShapeGeometry(el);
        if (!geometry) return;
        const { ds } = geometryToDs(geometry);
        if (!ds.length) return;

        renderer.save();
        // geometryToDs coordinates are centre-relative (same frame as definePath).
        renderer.translate(el.x + el.width / 2, el.y + el.height / 2);
        for (const d of ds) renderer.strokePath(d);
        renderer.restore();
    }
}
