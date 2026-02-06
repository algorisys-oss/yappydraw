/**
 * Reparent utility — drag-to-reparent with SweetAlert2 confirmation.
 */
import Swal from 'sweetalert2';
import { store, updateElement, pushToHistory, setStore, setParent } from '../store/app-store';
import { generateId } from './id-generator';
import { getBranchInfo } from './mindmap-layout';
import { refreshBoundLine } from './binding-logic';
import type { DrawingElement } from '../types';

/**
 * Show a SweetAlert2 confirmation and, if accepted, reparent childId under newParentId.
 * Removes the old connector, updates parentId, and creates a new organicBranch.
 */
export async function confirmAndReparent(childId: string, newParentId: string) {
    const child = store.elements.find(e => e.id === childId);
    const newParent = store.elements.find(e => e.id === newParentId);
    if (!child || !newParent) return;

    const childLabel = child.containerText || child.text || child.type;
    const parentLabel = newParent.containerText || newParent.text || newParent.type;

    const result = await Swal.fire({
        title: 'Reparent Node?',
        html: `Move <b>${childLabel}</b> under <b>${parentLabel}</b>?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Yes, move it',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#10b981',
    });

    if (!result.isConfirmed) return;

    pushToHistory();

    // 1. Remove old connector(s) from old parent to child
    const oldParentId = child.parentId;
    if (oldParentId) {
        const oldConnectors = store.elements.filter(e =>
            (e.type === 'organicBranch' || e.type === 'arrow' || e.type === 'line' || e.type === 'bezier') &&
            e.startBinding?.elementId === oldParentId &&
            e.endBinding?.elementId === childId
        );

        for (const conn of oldConnectors) {
            // Remove from old parent's boundElements
            const oldParent = store.elements.find(e => e.id === oldParentId);
            if (oldParent?.boundElements) {
                updateElement(oldParentId, {
                    boundElements: oldParent.boundElements.filter(b => b.id !== conn.id)
                }, false);
            }
            // Remove from child's boundElements
            if (child.boundElements) {
                updateElement(childId, {
                    boundElements: child.boundElements.filter(b => b.id !== conn.id)
                }, false);
            }
            // Delete the connector element
            setStore("elements", els => els.filter(e => e.id !== conn.id));
        }
    }

    // 2. Update parentId
    setParent(childId, newParentId);

    // 3. Create new organicBranch connector
    const branch = getBranchInfo(newParentId, store.elements);
    const cStartX = newParent.x + newParent.width;
    const cStartY = newParent.y + newParent.height / 2;
    const cEndX = child.x;
    const cEndY = child.y + child.height / 2;
    const cNX = Math.min(cStartX, cEndX), cNY = Math.min(cStartY, cEndY);
    const cNW = Math.abs(cEndX - cStartX) || 1;
    const cNH = Math.abs(cEndY - cStartY) || 1;
    const cRSX = cStartX - cNX, cRSY = cStartY - cNY, cREX = cEndX - cNX, cREY = cEndY - cNY;
    const cDX = cREX - cRSX;

    const connector: DrawingElement = {
        ...store.defaultElementStyles,
        id: generateId('organicBranch'),
        type: 'organicBranch',
        x: cNX,
        y: cNY,
        width: cNW,
        height: cNH,
        layerId: child.layerId || store.activeLayerId,
        startBinding: { elementId: newParentId, gap: 0, position: 'right', focus: 0 },
        endBinding: { elementId: childId, gap: 0, position: 'left', focus: 0 },
        curveType: 'bezier',
        angle: 0,
        seed: Math.floor(Math.random() * 2 ** 31),
        roundness: null,
        locked: false,
        link: null,
        opacity: 100,
        renderStyle: newParent.renderStyle,
        strokeColor: branch.color,
        backgroundColor: 'transparent',
        fillStyle: newParent.fillStyle,
        strokeStyle: newParent.strokeStyle,
        strokeWidth: branch.strokeWidth,
        roughness: newParent.roughness,
        points: [cRSX, cRSY, cREX, cREY],
        controlPoints: [
            { x: cNX + cRSX + cDX * 0.5, y: cNY + cRSY },
            { x: cNX + cREX - cDX * 0.5, y: cNY + cREY }
        ]
    };

    const connectorId = connector.id;
    setStore("elements", els => [...els, connector]);

    // 4. Register connector in boundElements of both nodes
    setStore("elements", e => e.id === newParentId, "boundElements", b => [...(b || []), { id: connectorId, type: 'organicBranch' as const }]);
    setStore("elements", e => e.id === childId, "boundElements", b => [...(b || []), { id: connectorId, type: 'organicBranch' as const }]);

    // 5. Snap connector to actual shape boundaries
    refreshBoundLine(connectorId, () => store.elements, (id, upd) => updateElement(id, upd, false));
}
