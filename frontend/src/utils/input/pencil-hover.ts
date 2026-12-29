/**
 * Where the Pencil will draw, and how thick, before it touches: a ring under a hovering stylus for
 * the freehand tools and the eraser. iPads that sense hover send it as pen moves with nothing
 * pressed; no other input shows the ring. Moved directly, with no signals, to keep up with the tip.
 */
import { store } from '../../store/app-store';

/** Diameter in document units, or null for a tool with no brush. */
function brushSize(): { size: number; color: string } | null {
    const width = (store.defaultElementStyles.strokeWidth as number | undefined) ?? 2;
    const color = (store.defaultElementStyles.strokeColor as string | undefined) ?? '#000000';
    switch (store.selectedTool) {
        case 'fineliner': case 'inkbrush': case 'ink': return { size: width, color };
        case 'marker': return { size: width * 4, color }; // as renderMarker draws it
        case 'eraser': return { size: store.eraserWidth ?? width, color: '#64748b' };
        default: return null;
    }
}

export function installPencilHover(canvas: HTMLCanvasElement): () => void {
    let ring: HTMLDivElement | null = null, shown = false;
    const hide = () => { if (shown) { shown = false; ring!.style.display = 'none'; } };
    const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'pen') return;
        const brush = e.buttons === 0 && !(e.pressure > 0) ? brushSize() : null;
        if (!brush) { hide(); return; }
        if (!ring) {
            ring = document.createElement('div');
            ring.className = 'pencil-hover-ring';
            ring.setAttribute('aria-hidden', 'true');
            ring.style.cssText = 'position:fixed;left:0;top:0;box-sizing:border-box;border:1.5px solid;border-radius:50%;'
                + 'pointer-events:none;z-index:30;box-shadow:0 0 0 1px rgba(255,255,255,.8);will-change:transform;display:none';
            document.body.appendChild(ring);
        }
        const d = Math.max(4, brush.size * store.viewState.scale);
        ring.style.width = ring.style.height = `${d}px`;
        ring.style.borderColor = brush.color === 'transparent' ? '#64748b' : brush.color;
        ring.style.transform = `translate(${e.clientX - d / 2}px, ${e.clientY - d / 2}px)`;
        if (!shown) { shown = true; ring.style.display = 'block'; }
    };
    const opts = { passive: true } as const;
    canvas.addEventListener('pointermove', onMove, opts);
    for (const n of ['pointerdown', 'pointerleave', 'pointercancel'] as const) canvas.addEventListener(n, hide, opts);
    return () => {
        canvas.removeEventListener('pointermove', onMove);
        for (const n of ['pointerdown', 'pointerleave', 'pointercancel'] as const) canvas.removeEventListener(n, hide);
        ring?.remove();
    };
}
