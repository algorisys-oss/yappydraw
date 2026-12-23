/**
 * Pro Vector — the definition without its components (so tests can register it without a DOM).
 * `./index.ts` attaches the chrome.
 *
 * Organised the way professional vector editors are: precise numbers in a bar across the top,
 * the inspectors docked down the right, a palette strip under the canvas, paint readout in the
 * status bar. See docs/workspace-modes-plan.md for the clean-room study behind it.
 */
import type { WorkspaceModeDef } from "../types";
import { proVectorKeymap } from "./keymap";
import { elementBox } from "./selection-math";
import { previewBounds } from "./preview-bounds";

/** Height of the palette strip under the canvas. Must match `.pv-swatch-strip` in pro-vector.css. */
export const PRO_VECTOR_STRIP_H = 26;

export const proVectorMode: WorkspaceModeDef = {
    id: 'pro-vector',
    label: 'Pro Vector',
    description: 'Precise vector work — X/Y/W/H bar, docked inspectors, palette strip, rulers',
    layout: {
        panels: [
            { id: 'properties', zone: 'right' },
            { id: 'layers', zone: 'right' },
            { id: 'pvStroke', zone: 'right' },
            { id: 'align', zone: 'right' },
            { id: 'pathfinder', zone: 'right' },
            { id: 'transformEach', zone: 'right' },
        ],
        showRulers: true,
        // One inspector at a time, full height, the way pro editors dock theirs. The tab strip
        // has a button to stack them instead.
        tabbedZones: ['right'],
        // Room for the six tabs without cutting their names off.
        zoneWidths: { right: 480 },
    },
    insets: { bottom: PRO_VECTOR_STRIP_H },
    // Docks (left toolbox + 480px inspectors) leave a 498px canvas at 1024 and under 400 below
    // 900 — measured. Phones and small tablets get Freeform.
    minWidth: 1024,
    // The selection controls bar does the floating toolbar's job, docked instead of over the art.
    // No mind-map decorations or keys: Tab on a selected shape used to add a mind-map child,
    // linking the two and hanging ＋ and collapse handles on both.
    // The green quick-connect arrows go too: they are diagram chrome, not vector handles.
    hides: ['quickToolbar', 'mindmapEditing', 'quickConnect'],
    keymap: proVectorKeymap,
    // Align and distribute measure what you see — the same box as the X/Y/W/H bar — so a
    // rotated square aligns by its visible corner and a diagonal line by its drawn ends. With
    // preview bounds on, that box includes the stroke, as the bar's does.
    alignBox: (el) => elementBox(el as any, { stroke: previewBounds() }),
    // TraceDraw's defaults (docs/behavior/text.md, options.md): new text in a plain sans-serif
    // at 24 pt (= 32 px at 96 dpi), and a drawing opens fitted to its page.
    textDefaults: { fontFamily: 'sans-serif', fontSize: 32 },
    openView: 'fit',
    // Only what this workspace's own tools do: no diagrams, mind maps, slides or games.
    welcomeFeatures: ['shapes', 'freehand', 'styles', 'color', 'fills', 'export', 'privacy'],
};
