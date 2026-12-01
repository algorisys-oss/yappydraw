/**
 * Pro Vector, complete: the component-free definition from `./mode` plus its chrome.
 *
 * The chrome is LAZY: it is only drawn while Pro Vector is the active workspace, which most
 * sessions never are, so it stays off the cold-load path (tests/bundle-lazy-load.spec.ts). The
 * mode definition itself (layout, keymap, align measure) stays eager — the shell reads it at
 * startup to restore the saved mode.
 */
import { lazy } from "solid-js";
import { proVectorMode } from "./mode";
import type { WorkspaceModeDef } from "../types";
import "./pro-vector.css";

const SelectionControls = lazy(() => import("./selection-controls"));
const SwatchStrip = lazy(() => import("./swatch-strip"));
const StatusPaint = lazy(() => import("./status-paint"));
const ProVectorToolbox = lazy(() => import("./toolbox"));
const AlignSpacing = lazy(() => import("./align-spacing"));
const PathPanel = lazy(() => import("./path-panel"));

export const proVector: WorkspaceModeDef = {
    ...proVectorMode,
    chrome: {
        toolOptions: SelectionControls,
        canvasBottom: SwatchStrip,
        statusBar: StatusPaint,
        toolbox: ProVectorToolbox,
        alignPanel: AlignSpacing,
        pathfinderPanel: PathPanel,
    },
};
