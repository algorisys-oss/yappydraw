/**
 * Pro Vector, complete: the component-free definition from `./mode` plus its chrome.
 */
import { proVectorMode } from "./mode";
import { SelectionControls } from "./selection-controls";
import { SwatchStrip } from "./swatch-strip";
import { StatusPaint } from "./status-paint";
import { ProVectorToolbox } from "./toolbox";
import { AlignSpacing } from "./align-spacing";
import { PathPanel } from "./path-panel";
import type { WorkspaceModeDef } from "../types";
import "./pro-vector.css";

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
