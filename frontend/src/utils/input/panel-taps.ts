/**
 * Two-finger tap to undo and three-finger tap to redo over the panels, as on the canvas (whose own
 * recogniser is in canvas.tsx). Listeners are passive, so scrolling with a finger is untouched.
 */
import { markHistory, redo, undo } from '../../store/app-store';
import { showToast } from '../../components/toast';
import { t } from '../../i18n';
import { tryPointUndo } from '../point-undo';
import { allFingerTouches, contactCount } from './touch-geometry';

const TAP_MS = 470, SLOP = 14; // as on the canvas
/** Chrome a tap may land on. Not dialogs, and not tool overlays, which take several fingers. */
const PANELS = '.atl-panel, .keyframe-panel, .scene-timeline, .dock-panel, .dock-zone, .slide-navigator, '
    + '.page-tabs, .toolbar-container, .shell-topbar, .status-bar';

export function installPanelTaps(): () => void {
    let start = 0, fingers = 0, moved = false, active = false;
    let rollBack: (() => boolean) | null = null;
    const from = new Map<number, { x: number; y: number }>();

    const onStart = (e: TouchEvent) => {
        const now = allFingerTouches(e);
        if (now.length === 1) { start = e.timeStamp; fingers = 0; moved = false; from.clear(); active = true; }
        if (!active) return;
        if (now.some(f => !(f.target as Element | null)?.closest?.(PANELS))) { active = false; return; }
        fingers = Math.max(fingers, now.length);
        for (const f of now) if (!from.has(f.identifier)) from.set(f.identifier, { x: f.clientX, y: f.clientY });
    };
    const onMove = (e: TouchEvent) => {
        if (!active || moved) return;
        moved = allFingerTouches(e).some(f => {
            const s = from.get(f.identifier);
            return !!s && Math.hypot(f.clientX - s.x, f.clientY - s.y) > SLOP;
        });
    };
    const onEnd = (e: TouchEvent) => {
        if (!active || contactCount(e) > 0) return;
        active = false;
        if (e.type === 'touchcancel' || moved || fingers < 2 || fingers > 3 || e.timeStamp - start > TAP_MS) return;
        rollBack?.(); // anything the first finger's press started (a keyframe drag, say)
        if (fingers === 2) { if (!tryPointUndo()) undo(); showToast(t('touchBar.undo'), 'info', 900); }
        else { redo(); showToast(t('touchBar.redo'), 'info', 900); }
    };
    // Before the panel's own pointerdown handlers, which may open an undo step.
    const onPointerDown = (e: PointerEvent) => { if (e.pointerType === 'touch' && e.isPrimary) rollBack = markHistory(); };

    const opts = { capture: true, passive: true } as const;
    window.addEventListener('pointerdown', onPointerDown, opts);
    window.addEventListener('touchstart', onStart, opts);
    window.addEventListener('touchmove', onMove, opts);
    window.addEventListener('touchend', onEnd, opts);
    window.addEventListener('touchcancel', onEnd, opts);
    return () => {
        window.removeEventListener('pointerdown', onPointerDown, opts);
        window.removeEventListener('touchstart', onStart, opts);
        window.removeEventListener('touchmove', onMove, opts);
        window.removeEventListener('touchend', onEnd, opts);
        window.removeEventListener('touchcancel', onEnd, opts);
    };
}
