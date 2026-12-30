import { az as n, cS as X, cT as J, ah as q, cU as Q, aJ as H, cV as Y, al as U, am as ee, ai as a, aq as r, av as _, ar as V, at as Z, aB as m, bg as te, cW as W, as as F, aw as S, ay as oe } from "./index-BfaWHEdm.js";
import { startTour as le } from "./onboarding-tour-Uo9QTvlg.js";
import { s as re } from "./search-COn7ln-r.js";
import { c as ie, l as se, g as ne, b as ae, y as ye } from "./youtube-CJOBO0C0.js";
function ke(e) {
  const o = n(`workspace.modes.${e.id}.label`);
  return typeof o == "string" && o ? o : e.label;
}
const ce = [], de = (e) => e.length && ce.includes(e[0]) ? { locale: e[0], rest: e.slice(1) } : { locale: null, rest: e }, he = (e) => e.split("/").filter(Boolean).map(decodeURIComponent), T = /^[a-z0-9][a-z0-9-]*$/i, ue = (e) => {
  const { rest: o } = de(he(e));
  if (!o.length) return { key: "home" };
  const [y, i, ...k] = o;
  return y === "help" ? i ? k.length || !T.test(i) ? null : { key: "helpDoc", param: i } : { key: "help" } : y === "examples" ? i ? k.length || !T.test(i) ? null : { key: "example", param: i } : { key: "examples" } : y === "learn" ? i ? k.length || !T.test(i) ? null : { key: "learnArticle", param: i } : { key: "learn" } : y === "founders" && !i ? { key: "founders" } : null;
}, g = (e, o) => {
  switch (e) {
    case "home":
      return "/";
    case "help":
      return "/help/";
    case "helpDoc":
      return `/help/${o}/`;
    case "examples":
      return "/examples/";
    case "example":
      return `/examples/${o}/`;
    case "learn":
      return "/learn/";
    case "learnArticle":
      return `/learn/${o}/`;
    case "founders":
      return "/founders/";
    case "embed":
      return `/#/embed/${o}`;
  }
}, pe = (e) => {
  const o = e.replace(/^#/, "");
  if (!o || o.startsWith("/embed/") || o.startsWith("load=") || o.startsWith("doc=")) return null;
  const y = o.replace(/^\/+/, "");
  if (!y) return null;
  const [i, k] = y.split("/").map((s) => decodeURIComponent(s.split("?")[0]));
  return i === "help" ? k && T.test(k) ? g("helpDoc", k) : g("help") : i === "examples" ? k && T.test(k) ? g("example", k) : g("examples") : null;
}, b = typeof window < "u";
b && Q();
const [Ze, R] = q(b ? window.location.pathname : "/"), me = ["home", "help", "helpDoc", "examples", "example"], j = (e, o = {}) => {
  if (!b) return;
  const y = ue(e);
  if (!y || !me.includes(y.key)) {
    if (X()) {
      J(new URL(e, "https://yappydraw.com").href);
      return;
    }
    window.location.assign(e);
    return;
  }
  const i = new URL(e + window.location.search, window.location.href).href;
  o.replace ? window.history.replaceState(null, "", i) : window.history.pushState(null, "", i), R(window.location.pathname), window.scrollTo(0, 0);
}, ge = () => {
  if (!b) return !1;
  const e = pe(window.location.hash);
  return e ? (window.history.replaceState(null, "", e + window.location.search), R(window.location.pathname), !0) : !1;
};
b && (window.addEventListener("popstate", () => R(window.location.pathname)), window.addEventListener("hashchange", () => {
  ge();
}));
var fe = /* @__PURE__ */ S("<button class=help-search-clear>"), Se = /* @__PURE__ */ S('<div class=social-links><button type=button class=social-btn></button><a class=social-btn></a><a class=social-btn target=_blank rel=noopener></a><a class=social-btn></a><a href=https://github.com/algorisys-oss/ target=_blank rel="noopener noreferrer"class=social-btn>GitHub</a><a href=# class=social-btn></a><a href=# class=social-btn>YouTube'), Ce = /* @__PURE__ */ S("<p class=help-empty>"), we = /* @__PURE__ */ S("<div class=help-modal-overlay><div class=help-modal-content role=dialog aria-modal=true aria-labelledby=help-dialog-title><div class=help-modal-header><h2 id=help-dialog-title></h2><div class=help-search><input type=text></div><button class=help-close-btn></button></div><div class=help-modal-body><div class=shortcuts-section><h3></h3><div class=shortcuts-grid>"), ve = /* @__PURE__ */ S("<div class=shortcut-column><h4></h4><div class=shortcut-list>"), Ae = /* @__PURE__ */ S("<div class=shortcut-item><span class=shortcut-label></span><div class=shortcut-keys>"), Te = /* @__PURE__ */ S("<span class=keycap>"), be = /* @__PURE__ */ S("<span class=key-or>");
const De = [{
  titleKey: "file",
  shortcuts: [{
    key: "file-saveToMyDrawings",
    keys: "Ctrl+S"
  }, {
    key: "file-openDrawing",
    keys: "Ctrl+Alt+O"
  }, {
    key: "file-saveDrawing",
    keys: "Ctrl+Alt+S"
  }, {
    key: "file-exportShare",
    keys: "Ctrl+Shift+E"
  }, {
    key: "file-recordTimeLapse",
    keys: "Ctrl+Shift+T"
  }, {
    key: "file-commandPalette",
    keys: "Ctrl+K"
  }, {
    key: "file-findReplace",
    keys: "Ctrl+F / Ctrl+H"
  }, {
    key: "file-glyphs",
    keys: "Ctrl+Alt+G"
  }, {
    key: "file-quickToolFinder",
    keys: "/"
  }, {
    key: "file-newSketch",
    keys: "Alt+N"
  }]
}, {
  titleKey: "tools",
  shortcuts: [{
    key: "tools-selection",
    keys: "V or 1"
  }, {
    key: "tools-putToolDown",
    keys: "Esc"
  }, {
    key: "tools-rectangle",
    keys: "R or 2"
  }, {
    key: "tools-diamond",
    keys: "D or 3"
  }, {
    key: "tools-ellipse",
    keys: "O or 4"
  }, {
    key: "tools-arrow",
    keys: "A or 5"
  }, {
    key: "tools-line",
    keys: "L or 6"
  }, {
    key: "tools-pen",
    keys: "P or 7"
  }, {
    key: "tools-text",
    keys: "T or 8"
  }, {
    key: "tools-insertImage",
    keys: "I or 9"
  }, {
    key: "tools-insertVideo",
    keys: "Toolbar button"
  }, {
    key: "tools-eraser",
    keys: "E or 0"
  }, {
    key: "tools-bezierCurve",
    keys: "B"
  }, {
    key: "tools-panMode",
    keys: "H"
  }, {
    key: "tools-laserPointer",
    keys: "Shift+P"
  }, {
    key: "tools-lasso",
    keys: "Shift+L"
  }, {
    key: "tools-polygonLasso",
    keys: "Enter / Backspace / Esc"
  }, {
    key: "tools-selectBeneath",
    keys: "Alt+Click"
  }, {
    key: "tools-cycleObjects",
    keys: "Tab / Shift+Tab"
  }, {
    key: "tools-inkOverlay",
    keys: "Alt+I"
  }, {
    key: "tools-artboard",
    keys: "Shift+O"
  }, {
    key: "tools-typeOnPath",
    keys: "Alt+T"
  }, {
    key: "tools-lockTool",
    keys: "Double-click"
  }]
}, {
  titleKey: "editor",
  shortcuts: [
    {
      key: "editor-undo",
      keys: "Ctrl+Z"
    },
    {
      key: "editor-redo",
      keys: "Ctrl+Y"
    },
    {
      key: "editor-nodeToolDirectSelection",
      keys: "N"
    },
    {
      key: "editor-nodeToolOpenItOnAPath",
      keys: "Double-click a path"
    },
    {
      key: "editor-nodeToolConvertANodeCornerSmooth",
      keys: "Alt+Click a node"
    },
    {
      key: "editor-nodeToolDeleteOneNode",
      keys: "Ctrl+Click a node"
    },
    {
      key: "editor-nodeToolSelectAllNodes",
      keys: "Ctrl+A"
    },
    {
      key: "editor-nodeToolDeleteSelectedNodes",
      keys: "Del"
    },
    {
      key: "editor-nodeToolNudgeNodes",
      keys: "Arrow / Shift+Arrow / Ctrl+Arrow"
    },
    {
      key: "editor-nodeToolFlipNodes",
      keys: "Shift+H / Shift+V"
    },
    {
      key: "editor-nodeToolSegmentLineCurve",
      keys: "Shift+L / Shift+U"
    },
    {
      key: "editor-nodeToolAddNodesToSegments",
      keys: "+"
    },
    {
      key: "editor-nodeToolAddANodeOnA",
      keys: "Alt+Click"
    },
    {
      key: "editor-nodeToolEditADifferentShape",
      keys: "Click the shape"
    },
    {
      key: "editor-nodeToolEditSeveralShapesAtOnce",
      keys: "Shift+Click a shape"
    },
    {
      key: "editor-nodeToolDropTheNodesThenThe",
      keys: "Click empty space (twice)"
    },
    {
      key: "editor-cornerRingRound",
      keys: "Drag a corner ring"
    },
    {
      key: "editor-richListIndent",
      keys: "Tab / Shift+Tab"
    },
    {
      key: "editor-richBaselineShift",
      keys: "Alt+Shift+↑ / ↓"
    },
    {
      key: "editor-cornerRingAll",
      keys: "Shift+Drag a corner ring"
    },
    {
      key: "editor-cornerRingOne",
      keys: "Ctrl+Drag a corner ring"
    },
    {
      key: "editor-cornerRingShape",
      keys: "Alt+Click a corner ring"
    },
    {
      key: "editor-threePointCtrl",
      keys: "3-point: Ctrl+Drag the base"
    },
    {
      key: "editor-segmentDelete",
      keys: "Segment Delete: Click a stretch"
    },
    {
      key: "editor-segmentDeleteStroke",
      keys: "Segment Delete: Alt+Drag"
    },
    {
      key: "editor-ellipseArc",
      keys: "Drag an ellipse’s ◇ handle"
    },
    {
      key: "editor-ellipseArcSteps",
      keys: "Ctrl+Drag an ellipse’s ◇ handle"
    },
    {
      key: "editor-nodeToolPickShapesWhenNoneIs",
      keys: "Drag on empty space"
    },
    {
      key: "editor-nodeToolLeaveTheTool",
      keys: "Esc or N"
    },
    {
      key: "editor-drawASquarePerfectCircle",
      keys: "Shift+Drag"
    },
    {
      key: "editor-snapALineArrowTo15",
      keys: "Shift+Drag"
    },
    {
      key: "editor-editTextInShape",
      keys: "Double-click"
    },
    {
      key: "editor-commitTextKeepShapeSelected",
      keys: "Ctrl+Enter"
    },
    {
      key: "editor-commitTextExitEdit",
      keys: "Esc"
    },
    {
      key: "editor-delete",
      keys: "Del"
    },
    {
      key: "editor-duplicate",
      keys: "Ctrl+D"
    },
    {
      key: "editor-transformAgain",
      keys: "Ctrl+Shift+D"
    },
    {
      key: "editor-repeat",
      keys: "Ctrl+R"
    },
    {
      key: "editor-toggleSnapping",
      keys: "Alt+Q"
    },
    {
      key: "editor-rightDragMenu",
      keys: "Right-drag element"
    },
    {
      key: "editor-saveSelectionGroup",
      keys: "Ctrl+Shift+1-9"
    },
    {
      key: "editor-recallSelectionGroup",
      keys: "Shift+1-9"
    },
    {
      key: "editor-constrainMoveToAnAxis",
      keys: "Shift+Drag element"
    },
    {
      key: "editor-constrainAngleTo15",
      keys: "Shift+Drag"
    },
    {
      key: "editor-stretchOneSide",
      keys: "Drag a side handle"
    },
    {
      key: "editor-resizeProportionally",
      keys: "Shift+Drag handle"
    },
    {
      key: "editor-resizeProportionallyFromTheCentre",
      keys: "Alt+Shift+Drag handle"
    },
    {
      key: "editor-distortOneCorner",
      keys: "Ctrl+Drag a corner handle"
    },
    {
      key: "editor-shearSlant",
      keys: "Ctrl+Drag a side handle"
    },
    {
      key: "editor-measureToNeighbour",
      keys: "Alt+Hover"
    },
    {
      key: "editor-selectAll",
      keys: "Ctrl+A"
    },
    {
      key: "editor-copyPaste",
      keys: "Ctrl+C / Ctrl+V"
    },
    {
      key: "editor-cut",
      keys: "Ctrl+X"
    },
    {
      key: "editor-bringForward",
      keys: "Ctrl+]"
    },
    {
      key: "editor-sendBackward",
      keys: "Ctrl+["
    },
    {
      key: "editor-bringToFront",
      keys: "Ctrl+Shift+]"
    },
    {
      key: "editor-sendToBack",
      keys: "Ctrl+Shift+["
    },
    {
      key: "editor-rasterizeSelection",
      keys: "Right-click → Rasterize"
    },
    {
      key: "editor-objectTree",
      keys: "Layers panel → box icon on a layer"
    },
    {
      key: "editor-hideLockRenameOneObject",
      keys: "Object tree → eye / padlock / double-click"
    },
    {
      key: "editor-groupUngroup",
      keys: "Ctrl+G / Ctrl+Shift+G"
    },
    {
      key: "editor-enterGroup",
      keys: "Double-click a grouped object"
    },
    {
      key: "editor-leaveGroup",
      keys: "Esc"
    },
    {
      key: "editor-copyPasteStyle",
      keys: "Ctrl+Alt+C / V"
    },
    {
      key: "editor-paletteSetStrokeColor",
      keys: "Click swatch"
    },
    {
      key: "editor-paletteSetFillColor",
      keys: "Shift+Click swatch"
    },
    {
      key: "editor-paletteClose",
      keys: "Esc"
    },
    {
      key: "editor-selectByType",
      keys: "Right-click → Select by Type"
    },
    {
      key: "editor-selectBySameProperty",
      keys: "Right-click → Select by Same Property"
    },
    {
      key: "editor-flipHorizontal",
      keys: "Shift+H"
    },
    {
      key: "editor-flipVertical",
      keys: "Shift+V"
    },
    {
      key: "editor-mirrorCopyRepeat",
      keys: "Right-click → Repeat & Mirror"
    },
    {
      key: "editor-createOutlines",
      keys: "Ctrl+Shift+O"
    },
    {
      key: "editor-fitArtboardToSelection",
      keys: "Ctrl+Shift+R"
    },
    {
      key: "editor-simplifyPath",
      keys: "Ctrl+L"
    },
    {
      key: "editor-smoothPath",
      keys: "Right-click → Path → Smooth"
    },
    {
      key: "editor-reversePath",
      keys: "Right-click → Reverse Path Direction"
    },
    {
      key: "editor-nodeCutAtAnchors",
      keys: "Node tool: Shift+B"
    },
    {
      key: "editor-nodeJoinAnchors",
      keys: "Node tool: Shift+J or Ctrl+J (two end anchors)"
    },
    {
      key: "editor-lockUnlockSelected",
      keys: "Ctrl+Shift+L"
    },
    {
      key: "editor-autoLayout",
      keys: "Alt+Shift+A"
    },
    {
      key: "editor-unlockAllObjects",
      keys: "Ctrl+Alt+2"
    },
    {
      key: "editor-unlockAspectRatio",
      keys: "Shift+Drag"
    },
    {
      key: "editor-penVectorPathAddPointDragTo",
      keys: "P or Toolbar (pen-nib)"
    },
    {
      key: "editor-penStraightSegmentConstrainTo15Steps",
      keys: "Shift+Click"
    },
    // key name predates the 45° change
    {
      key: "editor-penConstrainHandles9045",
      keys: "Shift+Drag handle"
    },
    {
      key: "editor-penNodeBreakTheHandlePair",
      keys: "Alt+Drag handle"
    },
    {
      key: "editor-pathNodeConvertCornerSmooth",
      keys: "Alt+Click anchor"
    },
    {
      key: "editor-penConvertAnchorWhileDrawing",
      keys: "Alt+Click placed anchor"
    },
    {
      key: "editor-pathInsertAPointOnASegment",
      keys: "Alt+Click segment"
    },
    {
      key: "editor-pathNodeDelete",
      keys: "Ctrl+Click anchor"
    },
    {
      key: "editor-penFinishOpenPath",
      keys: "Ctrl+Click empty canvas"
    },
    {
      key: "editor-penMoveAnchorWhilePlacing",
      keys: "Space while dragging"
    },
    {
      key: "editor-penEditEarlierAnchor",
      keys: "Ctrl+Drag anchor/handle"
    },
    {
      key: "editor-penAddDeleteAnchor",
      keys: "Click selected path"
    },
    {
      key: "editor-penUndoLastAnchor",
      keys: "Backspace or Ctrl+Z"
    },
    {
      key: "editor-mindmapTool",
      keys: "M"
    },
    {
      key: "editor-addChildNode",
      keys: "Tab"
    },
    {
      key: "editor-addSiblingNode",
      keys: "Enter"
    },
    {
      key: "editor-editNodeText",
      keys: "F2"
    },
    {
      key: "editor-toggleCollapseHoldToPan",
      keys: "Space"
    },
    {
      key: "editor-navigateMindmap",
      keys: "Arrow Keys"
    },
    {
      key: "editor-nudgeMindmapNode",
      keys: "Alt+Arrow"
    },
    {
      key: "editor-reorderMindmapNode",
      keys: "Alt+Shift+Arrow"
    },
    {
      key: "editor-deleteNodeSubtree",
      keys: "Delete"
    },
    {
      key: "editor-editShapeLabel",
      keys: "Enter or F2"
    },
    {
      key: "editor-typeToLabel",
      keys: "Type (while dragging)"
    },
    {
      key: "editor-nudgeElement",
      keys: "Arrow"
    },
    {
      key: "editor-nudgeCoarseFine",
      keys: "Shift+Arrow / Ctrl+Arrow"
    },
    {
      key: "editor-starPolygonPointCount",
      keys: "Up/Down (when selected)"
    },
    {
      key: "editor-swapFillStroke",
      keys: "Shift+X"
    },
    {
      key: "editor-fillStrokeSwitch",
      keys: "X"
    },
    {
      key: "editor-combineUniteSelectedShapes",
      keys: "Ctrl+Alt+U"
    },
    {
      key: "editor-combineSubtract",
      keys: "Ctrl+Alt+D"
    },
    {
      key: "editor-combineIntersect",
      keys: "Ctrl+Alt+I"
    },
    {
      key: "editor-combineExclude",
      keys: "Ctrl+Alt+X"
    },
    {
      key: "editor-shapeBuilder",
      keys: "Shift+M"
    },
    {
      key: "editor-eyedropperCopyAStyleOntoTheSelection",
      keys: "Shift+I"
    },
    {
      key: "editor-mathInNumberFields",
      keys: "type + Enter"
    },
    {
      key: "editor-focusBranch",
      keys: "Shift+F"
    }
  ]
}, {
  titleKey: "viewZoom",
  shortcuts: [{
    key: "viewZoom-zoomIn",
    keys: "Ctrl+="
  }, {
    key: "viewZoom-zoomOut",
    keys: "Ctrl+-"
  }, {
    key: "viewZoom-resetZoom",
    keys: "Ctrl+0"
  }, {
    key: "viewZoom-zoomToFit",
    keys: "Ctrl+1"
  }, {
    key: "viewZoom-zoomToSelection",
    keys: "Ctrl+2"
  }, {
    key: "viewZoom-rotateCanvasLeftRight",
    keys: "Shift+, / Shift+."
  }, {
    key: "viewZoom-resetCanvasRotation",
    keys: "Shift+0"
  }, {
    key: "viewZoom-toggleProperties",
    keys: "Alt+Enter"
  }, {
    key: "viewZoom-toggleElements",
    keys: "Alt+E"
  }, {
    key: "viewZoom-toggleLayers",
    keys: "Alt+L"
  }, {
    key: "viewZoom-toggleSymbolsPanel",
    keys: "Alt+B"
  }, {
    key: "viewZoom-toggleHistoryPanel",
    keys: "Alt+H"
  }, {
    key: "viewZoom-toggleGraphicStyles",
    keys: "Alt+G"
  }, {
    key: "viewZoom-toggleSwatches",
    keys: "Alt+W"
  }, {
    key: "viewZoom-togglePatterns",
    keys: "Alt+P"
  }, {
    key: "viewZoom-toggleMinimap",
    keys: "Alt+M"
  }, {
    key: "viewZoom-toggleRulersGuides",
    keys: "Alt+R"
  }, {
    key: "viewZoom-selectAGuideAddToSelection",
    keys: "Shift+Click"
  }, {
    key: "viewZoom-selectAllGuides",
    keys: "Ctrl+Shift+A"
  }, {
    key: "viewZoom-deleteSelectedGuides",
    keys: "Delete"
  }, {
    key: "viewZoom-nudgeSelectedGuides",
    keys: "Arrow Keys"
  }, {
    key: "viewZoom-clearGuideSelection",
    keys: "Escape"
  }, {
    key: "viewZoom-toggleKeyframesTimeline",
    keys: "Alt+K"
  }, {
    key: "viewZoom-toggleSymmetry",
    keys: "Alt+Y"
  }, {
    key: "viewZoom-moveSymmetryAxis",
    keys: "Alt+Shift+Y"
  }, {
    key: "viewZoom-togglePanels",
    keys: "Alt+\\"
  }, {
    key: "viewZoom-zenMode",
    keys: "Alt+Z"
  }, {
    key: "viewZoom-toggleGrid",
    keys: "Ctrl+' / Shift+'"
  }, {
    key: "viewZoom-toggleGuides",
    keys: "Ctrl+;"
  }, {
    key: "viewZoom-lockGuides",
    keys: "Ctrl+Alt+;"
  }, {
    key: "viewZoom-snapToGrid",
    keys: "Shift+;"
  }, {
    key: "viewZoom-smartShapes",
    keys: "Shift+Q"
  }, {
    key: "viewZoom-strokeStabilization",
    keys: "Shift+S"
  }, {
    key: "viewZoom-helpDialog",
    keys: "Shift+?"
  }, {
    key: "viewZoom-presentFromStart",
    keys: "F5"
  }, {
    key: "viewZoom-presentFromCurrent",
    keys: "Shift+F5"
  }, {
    key: "viewZoom-presenterView",
    keys: "Alt+F5"
  }, {
    key: "viewZoom-exitPresentation",
    keys: "Esc"
  }]
}, {
  titleKey: "animationTimeline",
  shortcuts: [{
    key: "animationTimeline-insertFrame",
    keys: "F5"
  }, {
    key: "animationTimeline-insertKeyframe",
    keys: "F6"
  }, {
    key: "animationTimeline-insertBlankKeyframe",
    keys: "F7"
  }, {
    key: "animationTimeline-removeFrame",
    keys: "Shift+F5"
  }, {
    key: "animationTimeline-clearKeyframe",
    keys: "Shift+F6"
  }, {
    key: "animationTimeline-convertToMovieClipGraphic",
    keys: "F8 / Shift+F8"
  }, {
    key: "animationTimeline-playPause",
    keys: "Enter"
  }, {
    key: "animationTimeline-stepFrameBackForward",
    keys: ", / ."
  }, {
    key: "animationTimeline-flipCelToCel",
    keys: "Alt+, / Alt+."
  }, {
    key: "animationTimeline-jumpMarkerToMarker",
    keys: "Alt+Shift+, / Alt+Shift+."
  }, {
    key: "animationTimeline-jumpToFirstLastFrame",
    keys: "Home / End"
  }, {
    key: "animationTimeline-copyCutFrames",
    keys: "Ctrl+Alt+C / Ctrl+Alt+X"
  }, {
    key: "animationTimeline-pasteDuplicateFrames",
    keys: "Ctrl+Alt+V / Ctrl+Alt+D"
  }, {
    key: "animationTimeline-selectABlockOfCels",
    keys: "Drag / Shift+Drag"
  }, {
    key: "animationTimeline-zoomTheTimeline",
    keys: "Ctrl+Wheel"
  }, {
    key: "animationTimeline-addARulerMarker",
    keys: "Double-click the ruler"
  }, {
    key: "animationTimeline-leaveOutOfPegsEditing",
    keys: "Esc"
  }]
}, {
  titleKey: "layersSlides",
  shortcuts: [{
    key: "layersSlides-switchLayer",
    keys: "Alt+1-9"
  }, {
    key: "layersSlides-newLayer",
    keys: "Ctrl+Shift+N"
  }, {
    key: "layersSlides-selectLayerRange",
    keys: "Shift+Click layer row"
  }, {
    key: "layersSlides-toggleLayerSelection",
    keys: "Ctrl+Click layer row"
  }, {
    key: "layersSlides-reorderLayer",
    keys: "Alt+[ / Alt+]"
  }, {
    key: "layersSlides-newSlidePage",
    keys: "Ctrl+M"
  }, {
    key: "layersSlides-nextStateSlide",
    keys: "Alt+Right"
  }, {
    key: "layersSlides-prevStateSlide",
    keys: "Alt+Left"
  }, {
    key: "layersSlides-cycleStrokeStyle",
    keys: "S"
  }, {
    key: "layersSlides-cycleFillStyle",
    keys: "F"
  }]
}, {
  titleKey: "touchPen",
  shortcuts: [{
    key: "touchPen-panZoomCanvas",
    keys: "Two-finger drag / pinch"
  }, {
    key: "touchPen-rotateCanvas",
    keys: "Two-finger twist"
  }, {
    key: "touchPen-undo",
    keys: "Two-finger tap"
  }, {
    key: "touchPen-keepUndoing",
    keys: "Two-finger hold"
  }, {
    key: "touchPen-redo",
    keys: "Three-finger tap"
  }, {
    key: "touchPen-copySelection",
    keys: "Three-finger swipe down"
  }, {
    key: "touchPen-deleteSelection",
    keys: "Three-finger scrub (back & forth)"
  }, {
    key: "touchPen-toggleZenMode",
    keys: "Four-finger tap"
  }, {
    key: "touchPen-zoomToFit",
    keys: "Quick pinch-in flick"
  }, {
    key: "touchPen-deleteSelection-2",
    keys: "Tap the ✕ button by the selection"
  }, {
    key: "touchPen-contextMenu",
    keys: "Touch & hold (long-press)"
  }, {
    key: "touchPen-selectAll",
    keys: "Long-press empty canvas → Select all"
  }, {
    key: "touchPen-frameMenuInsertKeyframeTweensFrameActions",
    keys: "Touch & hold a frame in the timeline"
  }, {
    key: "touchPen-layerActions",
    keys: "Drag a layer row left (mouse or touch)"
  }, {
    key: "touchPen-multiSelectLayers",
    keys: "Drag layer rows right → Group / Delete"
  }, {
    key: "touchPen-reorderLayers",
    keys: "Drag the ⋮⋮ grip handle"
  }, {
    key: "touchPen-proportionalResize",
    keys: "Add a finger while dragging a handle"
  }, {
    key: "touchPen-penNodeConvertSmoothCorner",
    keys: "Tap an anchor"
  }, {
    key: "touchPen-penNodeDeleteConvert",
    keys: "Long-press an anchor"
  }, {
    key: "touchPen-penInsertPointOnAPath",
    keys: "Long-press the outline"
  }, {
    key: "touchPen-penConstrainHandles9045",
    keys: "90°/45° toggle / second finger"
  }, {
    key: "touchPen-penStraightSegment",
    keys: "90°/45° toggle / second finger"
  }, {
    key: "touchPen-setShapeFill",
    keys: "Drag palette swatch onto shape"
  }, {
    key: "touchPen-smartShapes",
    keys: "Draw + hold"
  }]
}];
function Pe(e) {
  const o = [], y = e.split(/( or | \/ )/);
  for (const i of y)
    if (i === " or " || i === " / ")
      o.push({
        type: "separator",
        value: i.trim()
      });
    else {
      const k = i.split("+");
      for (let s = 0; s < k.length; s++)
        s > 0 && o.push({
          type: "separator",
          value: "+"
        }), o.push({
          type: "key",
          value: k[s]
        });
    }
  return {
    segments: o
  };
}
function Ee(e) {
  const [o, y] = q(""), i = H(() => {
    const s = De.map((h) => ({
      title: n(`hotkeyCategory.${h.titleKey}`),
      shortcuts: h.shortcuts.map((w) => ({
        label: n(`hotkeys.${w.key}`),
        keys: w.keys
      }))
    })), c = Y();
    return c.keymap?.length && s.unshift({
      title: `${n("workspace.keys.title")} — ${ke(c)}`,
      shortcuts: c.keymap.map((h) => ({
        label: n(h.labelKey),
        keys: h.keys
      }))
    }), s;
  }), k = H(() => {
    const s = o().trim().toLowerCase();
    return s ? i().map((c) => ({
      ...c,
      shortcuts: c.shortcuts.filter((h) => h.label.toLowerCase().includes(s) || h.keys.toLowerCase().includes(s))
    })).filter((c) => c.shortcuts.length > 0) : i();
  });
  return U(() => {
    e.isOpen || y("");
  }), U(() => {
    if (e.isOpen) {
      const s = (c) => {
        c.key === "Escape" && (c.preventDefault(), e.onClose());
      };
      window.addEventListener("keydown", s), ee(() => window.removeEventListener("keydown", s));
    }
  }), a(_, {
    get when() {
      return e.isOpen;
    },
    get children() {
      var s = we(), c = s.firstChild, h = c.firstChild, w = h.firstChild, D = w.nextSibling, P = D.firstChild, $ = D.nextSibling, O = h.nextSibling, E = O.firstChild, N = E.firstChild, z = N.nextSibling;
      return s.$$click = (l) => {
        l.target === l.currentTarget && !window.getSelection()?.toString() && e.onClose();
      }, c.$$click = (l) => l.stopPropagation(), r(w, () => n("helpDialog.title")), r(D, a(re, {
        size: 15
      }), P), P.$$input = (l) => y(l.currentTarget.value), r(D, a(_, {
        get when() {
          return o();
        },
        get children() {
          var l = fe();
          return l.$$click = () => y(""), r(l, a(V, {
            size: 14
          })), Z(() => m(l, "title", n("helpDialog.clearSearch"))), l;
        }
      }), null), te($, "click", e.onClose, !0), r($, a(V, {
        size: 24
      })), r(O, a(_, {
        get when() {
          return !o().trim();
        },
        get children() {
          var l = Se(), u = l.firstChild, d = u.nextSibling, p = d.nextSibling, f = p.nextSibling, v = f.nextSibling, L = v.firstChild, C = v.nextSibling, x = C.nextSibling, A = x.firstChild;
          return u.$$click = () => {
            e.onClose(), le();
          }, r(u, a(ie, {
            size: 16
          }), null), r(u, () => n("helpDialog.takeTheTour"), null), d.$$click = (t) => {
            t.defaultPrevented || t.metaKey || t.ctrlKey || t.shiftKey || t.altKey || t.button !== 0 || (t.preventDefault(), e.onClose(), j(g("help")));
          }, r(d, a(W, {
            size: 16
          }), null), r(d, () => n("helpDialog.documentation"), null), r(p, a(W, {
            size: 16
          }), null), r(p, () => n("helpDialog.docsNewTab"), null), f.$$click = (t) => {
            t.metaKey || t.ctrlKey || t.shiftKey || t.altKey || t.button !== 0 || (t.preventDefault(), e.onClose(), j(g("examples")));
          }, r(f, a(se, {
            size: 16
          }), null), r(f, () => n("helpDialog.examples"), null), r(v, a(ne, {
            size: 16
          }), L), r(C, a(ae, {
            size: 16
          }), null), r(C, () => n("helpDialog.foundAnIssue"), null), r(x, a(ye, {
            size: 16
          }), A), Z((t) => {
            var K = g("help"), M = n("helpDialog.documentationTitle"), G = g("help"), B = n("helpDialog.docsNewTabTitle"), I = g("examples");
            return K !== t.e && m(d, "href", t.e = K), M !== t.t && m(d, "title", t.t = M), G !== t.a && m(p, "href", t.a = G), B !== t.o && m(p, "title", t.o = B), I !== t.i && m(f, "href", t.i = I), t;
          }, {
            e: void 0,
            t: void 0,
            a: void 0,
            o: void 0,
            i: void 0
          }), l;
        }
      }), E), r(N, () => n("helpDialog.shortcutsHeading")), r(E, a(_, {
        get when() {
          return k().length === 0;
        },
        get children() {
          var l = Ce();
          return r(l, () => n("helpDialog.noMatch", {
            query: o().trim()
          })), l;
        }
      }), z), r(z, a(F, {
        get each() {
          return k();
        },
        children: (l) => (() => {
          var u = ve(), d = u.firstChild, p = d.nextSibling;
          return r(d, () => l.title), r(p, a(F, {
            get each() {
              return l.shortcuts;
            },
            children: (f) => {
              const v = Pe(f.keys);
              return (() => {
                var L = Ae(), C = L.firstChild, x = C.nextSibling;
                return r(C, () => f.label), r(x, a(F, {
                  get each() {
                    return v.segments;
                  },
                  children: (A) => A.type === "key" ? (() => {
                    var t = Te();
                    return r(t, () => A.value), t;
                  })() : (() => {
                    var t = be();
                    return r(t, () => A.value), t;
                  })()
                })), L;
              })();
            }
          })), u;
        })()
      })), Z((l) => {
        var u = n("helpDialog.searchPlaceholder"), d = n("helpDialog.close"), p = n("helpDialog.close");
        return u !== l.e && m(P, "placeholder", l.e = u), d !== l.t && m($, "aria-label", l.t = d), p !== l.a && m($, "title", l.a = p), l;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      }), Z(() => P.value = o()), s;
    }
  });
}
oe(["click", "input"]);
export {
  Ee as default
};
