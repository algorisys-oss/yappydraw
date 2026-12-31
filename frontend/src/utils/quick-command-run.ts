/**
 * Does what a quick command says (see `quick-command.ts`), as one undo step. Loaded when the
 * first one is run. Lengths are in the document's unit and drawing scale; stroke widths are
 * page lengths, as everywhere else.
 */
import {
    store, applyPatternFill, isLayerLocked, moveSelectedElements, pushToHistory, setElementName, setPaintColor, setViewState,
    updateElement, viewCentreLocal, viewCentreWorld,
} from '../store/app-store';
import { showToast } from '../components/toast';
import { t } from '../i18n';
import { evaluateNumericExpression } from './eval-expr';
import { lengthPerPx, measureOrigin, measureUnit, pagePerPx } from './measure-settings';
import type { QuickCommand } from './quick-command';
import { refPointOf, rotatePatches, scalePatches, selectionBounds } from '../workspace-modes/pro-vector/selection-math';
import { applyPatches } from '../workspace-modes/pro-vector/actions';

const deg = Math.PI / 180;

/** True when it changed something. Says why in a message when it could not. */
export function runQuickCommand(c: QuickCommand): boolean {
    if (c.kind === 'zoom') {
        const v = evaluateNumericExpression(c.expr, store.viewState.scale * 100);
        if (v === null || !(v > 0)) return false;
        const scale = Math.min(10, Math.max(0.1, v / 100));
        const at = viewCentreWorld(), c0 = viewCentreLocal();
        setViewState({ scale, panX: c0.x - at.x * scale, panY: c0.y - at.y * scale });
        return true;
    }

    const picked = store.elements.filter(e => store.selection.includes(e.id));
    if (!picked.length) { showToast(t('quickCommand.needSelection'), 'info'); return false; }
    const els = picked.filter(e => !e.locked && !isLayerLocked(e.layerId));
    if (els.length < picked.length) { showToast(t('quickCommand.locked'), 'info'); return false; }
    const ids = els.map(e => e.id);

    if (c.kind === 'rename') {
        if (els.length > 1) { showToast(t('quickCommand.renameOne'), 'info'); return false; }
        setElementName(ids[0], c.name);
        return true;
    }
    if (c.kind === 'hatch') { applyPatternFill(ids, c.hatch); return true; }
    if ('color' in c) { setPaintColor(c.kind, c.color, ids); return true; }
    if (c.kind === 'opacity' || c.kind === 'strokeWidth') {
        const isWidth = c.kind === 'strokeWidth', k = isWidth ? pagePerPx() : 1;
        const values = els.map(e => evaluateNumericExpression(c.expr, (isWidth ? e.strokeWidth : e.opacity) * k, isWidth ? { unit: measureUnit() } : {}));
        if (values.some(v => v === null || v < 0)) return false;
        pushToHistory();
        els.forEach((e, i) => updateElement(e.id, isWidth ? { strokeWidth: values[i]! / k } : { opacity: Math.min(100, values[i]!) }));
        return true;
    }

    const b = selectionBounds(els as any);
    if (!b) return false;
    if (c.kind === 'rotate') {
        const v = evaluateNumericExpression(c.expr);
        return v !== null && v % 360 !== 0 && applyPatches(rotatePatches(els as any, b, v * deg));
    }
    /** A typed length as world px. `*2` and `50%` work on the current one. */
    const px = (expr: string, now: number): number | null => {
        const v = evaluateNumericExpression(expr, now * lengthPerPx(), { unit: measureUnit() });
        return v === null ? null : v / lengthPerPx();
    };
    if (c.kind === 'x' || c.kind === 'y') {
        const now = b[c.kind] - measureOrigin()[c.kind], v = px(c.expr, now);
        if (v === null || Math.abs(v - now) < 1e-9) return false;
        moveSelectedElements(c.kind === 'x' ? v - now : 0, c.kind === 'y' ? v - now : 0, true);
        return true;
    }
    const width = c.kind === 'height' ? undefined : px(c.expr, b.width);
    const height = c.kind === 'width' ? undefined : px(c.kind === 'size' ? c.expr2 : c.expr, b.height);
    if (width === null || height === null || (width !== undefined && width <= 0) || (height !== undefined && height <= 0)) {
        showToast(t('quickCommand.badSize'), 'info');
        return false;
    }
    return applyPatches(scalePatches(els as any, b, { width, height }, false, refPointOf('tl')));
}
