/**
 * Polyline Handler
 * Multi-click tool: click to place points, double-click to finish.
 * Creates a line element with curveType: 'elbow' and a points array.
 * Polylines are free-form (no shape binding) — use arrows for connectors.
 */

import type { DrawingElement } from '../../types';
import type { PointerState } from '../pointer-state';
import type { PointerHelpers, PointerSignals } from '../pointer-helpers';
import { store, addElement, updateElement, setStore, setSelectedTool, pushToHistory, applyLiveSymmetry } from '../../store/app-store';
import { gridSnap } from '../grid-lattice';
import { snapDrawPoint, clearDrawSnapMarker } from '../draw-snap-store';
import { generateId } from '../id-generator';

/** Snap options for the next polyline point: skip the polyline itself, measure from its last point. */
function polylineSnapOpts(pState: PointerState) {
    const last = pState.isPolylineBuilding ? pState.polylinePoints[pState.polylinePoints.length - 1] : null;
    return {
        exclude: pState.isPolylineBuilding && pState.currentId ? [pState.currentId] : [],
        from: last ? { x: pState.startX + last.x, y: pState.startY + last.y } : null,
    };
}

// ─── Pointer Down: Create or append point ────────────────────────────

export function polylineOnDown(
    x: number,
    y: number,
    pState: PointerState,
    _helpers: PointerHelpers
): void {
    let px = x;
    let py = y;
    // Other shapes' points first (from the previous point: perpendicular and tangent too), else
    // the grid. The polyline being drawn is not a target; clicking its start closes it.
    const ds = snapDrawPoint(x, y, polylineSnapOpts(pState));
    if (ds) {
        px = ds.x;
        py = ds.y;
    } else if (store.gridSettings.snapToGrid) {
        const snapped = gridSnap(x, y, store.gridSettings);
        px = snapped.x;
        py = snapped.y;
    }

    if (!pState.isPolylineBuilding) {
        // First click — create the element
        pushToHistory();
        pState.isPolylineBuilding = true;
        pState.isDrawing = true;
        pState.startX = px;
        pState.startY = py;
        pState.currentId = generateId('line');
        pState.polylinePoints = [{ x: 0, y: 0 }];

        const newElement = {
            ...store.defaultElementStyles,
            id: pState.currentId,
            type: 'line',
            x: px,
            y: py,
            width: 0,
            height: 0,
            seed: Math.floor(Math.random() * 2 ** 31) + 1,
            layerId: store.activeLayerId,
            curveType: 'elbow' as const,
            points: [{ x: 0, y: 0 }],
            startArrowhead: null,
            endArrowhead: null,
        } as DrawingElement;

        addElement(newElement);
    } else if (pState.currentId) {
        // Check if clicking near the start point to close the shape
        const closeThreshold = 15 / store.viewState.scale;
        // Measured from the click itself: a snap elsewhere must not make the start unreachable.
        const distToStart = Math.sqrt((x - pState.startX) ** 2 + (y - pState.startY) ** 2);

        if (pState.polylinePoints.length >= 3 && distToStart < closeThreshold) {
            clearDrawSnapMarker();
            // Snap to start point (close the polygon) and finalize
            pState.polylinePoints.push({ x: 0, y: 0 });
            updateElement(pState.currentId, {
                points: [...pState.polylinePoints],
            });
            // Auto-finalize
            setStore('selection', [pState.currentId]);
            pState.isPolylineBuilding = false;
    clearDrawSnapMarker();
            pState.isDrawing = false;
            pState.polylinePoints = [];
            pState.currentId = null;
            setSelectedTool('selection');
            return;
        }

        // Subsequent click — commit the preview point as a real point
        const relX = px - pState.startX;
        const relY = py - pState.startY;
        pState.polylinePoints.push({ x: relX, y: relY });

        // Update the element with committed points (no preview tail)
        updateElement(pState.currentId, {
            points: [...pState.polylinePoints],
        });
    }
}

// ─── Pointer Move: Rubber-band preview ───────────────────────────────

export function polylineOnMove(
    x: number,
    y: number,
    pState: PointerState,
    _helpers: PointerHelpers,
    signals: PointerSignals
): void {
    if (!pState.isPolylineBuilding || !pState.currentId) return;

    let px = x;
    let py = y;

    // Check for snap-to-start (close polygon) when >= 3 points
    const closeThreshold = 15 / store.viewState.scale;
    const distToStart = Math.sqrt((px - pState.startX) ** 2 + (py - pState.startY) ** 2);
    const canClose = pState.polylinePoints.length >= 3 && distToStart < closeThreshold;

    if (canClose) {
        // Snap to start point
        clearDrawSnapMarker();
        px = pState.startX;
        py = pState.startY;
    } else {
        const ds = snapDrawPoint(x, y, polylineSnapOpts(pState));
        if (ds) { px = ds.x; py = ds.y; }
        else if (store.gridSettings.snapToGrid) {
            const snapped = gridSnap(x, y, store.gridSettings);
            px = snapped.x;
            py = snapped.y;
        }
    }
    signals.setSuggestedBinding(null);

    const relX = px - pState.startX;
    const relY = py - pState.startY;

    // Show committed points + preview point at cursor
    const previewPoints = [...pState.polylinePoints, { x: relX, y: relY }];

    // Compute bounding box for width/height
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of previewPoints) {
        minX = Math.min(minX, p.x);
        minY = Math.min(minY, p.y);
        maxX = Math.max(maxX, p.x);
        maxY = Math.max(maxY, p.y);
    }

    updateElement(pState.currentId, {
        points: previewPoints,
        width: maxX - minX || relX,
        height: maxY - minY || relY,
    });
}

// ─── Pointer Up: No-op (keep building) ──────────────────────────────

export function polylineOnUp(_pState: PointerState): void {
    // Intentionally empty — polyline keeps building until double-click or Escape
}

// ─── Finalize: Commit the polyline ───────────────────────────────────

export function polylineFinalize(
    pState: PointerState,
    _helpers?: PointerHelpers,
    _signals?: PointerSignals
): void {
    if (!pState.isPolylineBuilding || !pState.currentId) return;

    // Need at least 2 points for a valid polyline
    if (pState.polylinePoints.length < 2) {
        // Remove the element if only 1 point
        const idx = store.elements.findIndex(e => e.id === pState.currentId);
        if (idx >= 0) {
            setStore('elements', els => els.filter(e => e.id !== pState.currentId));
        }
    } else {
        // Commit final points (no binding for polylines)
        updateElement(pState.currentId, {
            points: [...pState.polylinePoints],
        });
    }

    // Select the created element
    if (pState.polylinePoints.length >= 2 && pState.currentId) {
        applyLiveSymmetry(pState.currentId); // live mirror / quadrant / mandala copies
        setStore('selection', [pState.currentId]);
    }

    // Reset state
    pState.isPolylineBuilding = false;
    clearDrawSnapMarker();
    pState.isDrawing = false;
    pState.polylinePoints = [];
    pState.currentId = null;
    setSelectedTool('selection');
}

// ─── Undo last point (Backspace) ─────────────────────────────────────

export function polylineUndo(pState: PointerState): void {
    if (!pState.isPolylineBuilding || !pState.currentId) return;

    if (pState.polylinePoints.length <= 1) {
        // Only origin point — cancel entirely
        setStore('elements', els => els.filter(e => e.id !== pState.currentId));
        pState.isPolylineBuilding = false;
    clearDrawSnapMarker();
        pState.isDrawing = false;
        pState.polylinePoints = [];
        pState.currentId = null;
        return;
    }

    // Remove last committed point
    pState.polylinePoints.pop();
    updateElement(pState.currentId, {
        points: [...pState.polylinePoints],
    });
}
