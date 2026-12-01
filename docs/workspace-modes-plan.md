# Workspace modes — plan

Branch `feat/workspace-modes` (cut from `dev` @ v0.8.310, 2026-12-01).

## Goal

Yappy keeps working exactly as it does today — free-flow, floating smart toolbar, every
feature — and gains a switch to a **Pro Vector** workspace whose chrome is organised the way
professional vector editors are (Inkscape / Illustrator genre). The `.yappy` file format does
not change: a workspace is how *you* see the app, never a property of the drawing.

The switch is a **reusable module** (`frontend/src/workspace-modes/`): a workspace is one
definition object registered in a registry, so future modes (Diagram, Slides-first, Kiosk, …)
are a new folder plus one `registerWorkspaceMode()` call, with no edits to the shell.

## Clean-room study (what was observed, and how)

The request was to run `storytold/craft-anything` in clean-room mode against the Inkscape
installed on this machine (snap, 1.4.4). Installed v0.6.1 (prebuilt tarball, checksum
verified) at `~/opensource/craft-anything/`; `doctor` reports healthy. Its window-capture
tools (`native-window-capture`, `runtime-ui-read`, `runtime-ui-walkthrough-record`) are
**Windows/macOS only** — on Linux it answers "Picturing a program's window works on Windows
and macOS, not on this system yet. Add pictures of the original yourself." So the capture was
done by hand under Xvfb (`temp/inkscape-study/shoot.sh`, screenshots alongside), which keeps to
the clean-room rule: only what the running app shows on screen, no Inkscape source or files.

Observed workspace anatomy (genre conventions, not a copy of any one app's look):

| Region | What it does |
|---|---|
| Menu bar | File / Edit / View / Layer / Object / Path / Text / … |
| Commands bar | document actions (new, open, save, undo, zoom, …) |
| **Tool controls bar** | changes with the tool; for Select: X / Y / W / H with units, lock ratio, rotate 90°, flip, raise/lower |
| Toolbox | one vertical column on the left |
| Rulers | top and left, always on |
| Canvas | the page, centred |
| **Docked dialogs** | right side, tabbed: Fill & Stroke, Layers, Align & Distribute, … |
| **Palette strip** | full-width swatch row above the status bar; click = fill, Shift+click = stroke |
| **Status bar** | fill/stroke indicator of the selection, opacity, current layer, message, cursor X/Y, zoom, rotation |

Yappy already has the left toolbox, rulers, a dock system with Properties/Layers/Align panels,
a contextual tool-options bar, cursor X/Y, zoom and rotation. What it lacks is a **selection
controls bar**, a **palette strip**, a **paint/opacity/layer status readout**, and a way to
switch between whole layouts. Those are what this branch builds.

## Design

### Module (`frontend/src/workspace-modes/`)

- `types.ts` — `WorkspaceModeDef`: `id`, `label`, `description`, optional `layout` (dock
  panels + rulers to start with), `chrome` (components per shell slot), `insets` (space a mode's
  chrome reserves), `hides` (shell features to suppress, e.g. the floating quick toolbar).
- `registry.ts` — `registerWorkspaceMode`, `getWorkspaceMode`, `listWorkspaceModes`. The
  default `freeform` mode is registered here. Imports no components, so it runs under `bun test`.
- `session.ts` — the active mode (a signal), `setWorkspaceMode`, `resetWorkspaceLayout`,
  `initWorkspaceMode`, `workspaceHides`, `workspaceInsets`. **Each mode remembers its own
  layout**: switching away captures the current dock layout + rulers into
  `localStorage['yappy.workspaceLayouts'][mode]`; switching in restores that mode's saved
  layout, or builds its default the first time. So tweaks you make inside Pro Vector stick,
  and going back to Freeform gives you exactly the layout you left.
- `workspace-slot.tsx` — `<WorkspaceSlot name="…"/>` renders the active mode's component for
  a slot; nothing when the mode has none.
- `workspace-switcher.tsx` — status-bar button + popover, driven by the registry.
- `pro-vector/` — the first non-default mode: definition, selection controls bar, palette
  strip, status paint readout, CSS.
- `index.ts` — registers the built-in modes.

### Shell wiring (the only edits outside the module)

| File | Change |
|---|---|
| `components/menu.tsx` | `<WorkspaceSlot name="toolOptions"/>` beside `<ToolOptionsBar/>` |
| `app.tsx` | `<WorkspaceSlot name="canvasBottom"/>` in the non-Zen chrome; `initWorkspaceMode()` |
| `components/status-bar.tsx` | `<WorkspaceSlot name="statusBar"/>` + `<WorkspaceSwitcher/>` |
| `components/quick-toolbar.tsx` | `workspaceHides('quickToolbar')` |
| `utils/dock-layout.ts` | fold `workspaceInsets()` into `dockInsets()` |
| `store/dock-layout.ts` | `snapshotDockLayout()` / `replaceDockLayout()` |
| `utils/command-registry.ts` | one palette command per registered mode |
| `api.ts` | `setWorkspaceMode` / `getWorkspaceMode` / `listWorkspaceModes` |

### Decisions

- **Not in `globalSettings`.** `globalSettings` is serialised into every saved document
  (`buildSlideDocument`), so a mode stored there would change the file and let a file switch
  your workspace. The mode lives in `localStorage['yappy.workspaceMode']`, and a test pins that
  the saved document is byte-identical in either mode.
- **A mode never writes a `globalSettings` field either** (the quick toolbar is suppressed via
  `hides`, not by flipping `showQuickToolbar`, which is a document field).
- **Dev Mode gating.** Entry points (status-bar switcher, palette commands) show when Dev Mode
  is on — or when a non-default mode is active, so you can always get back. The API works
  regardless.
- **Naming.** "Pro Vector", not a product name.

### Pro Vector — v1 scope

1. Layout default: Properties, Layers, Align & Distribute docked right (Align collapsed);
   rulers on; floating quick toolbar suppressed (the selection controls bar replaces it).
2. Selection controls bar (top bar, Select tool, ≥1 selected): X, Y, W, H of the selection's
   bounds in the measurement unit (px / mm / in, switchable in the bar), lock ratio, rotate
   90° ⟲/⟳, flip ⇋/⇵, raise to top / lower to bottom, math in fields.
   Multi-selection edits act on the bounds as a whole.
3. Palette strip under the canvas: none + the active palette's swatches; click = fill,
   Shift+click = stroke, applied to the selection or to the next shape's defaults.
4. Status readout: fill/stroke swatches of the selection, opacity, active layer.

Out of scope for v1 (candidates later): mode-specific keymaps, tabbed dock zones, a
commands bar, per-mode tool sets.

### Pro Vector — v2 (keys + tabbed docks)

**Mode keymaps (module).** `WorkspaceModeDef.keymap` is a list of `WorkspaceKeyBinding`
(`code`, exact `shift`/`alt`/`mod`, display `keys`, `labelKey`, `run`). `handleWorkspaceKey(e)`
runs in `app.tsx`'s keydown handler right after the "typing in a field" guard and before every
shell key. Two rules keep the shell intact:
- **Modifiers match exactly**, so binding `[` never captures Alt+[ (layer order), Ctrl+[
  (z-order) or Shift+, (view rotation).
- **A binding may decline** (`run` returns `false`) and the shell's meaning runs instead —
  Home with nothing selected still goes to the first slide.
The active mode's keys are listed at the top of Help's shortcuts while it is active.

Pro Vector keys (selection required; not during presentation, node editing, crop or compound
edit): `[` `]` rotate 15° about the selection centre; `,` `.` shrink/grow the larger side by
2px about the centre; Home/End raise to top / lower to bottom; Page Up/Down one step. In an
animation document `,` `.` Home End stay with the frame timeline. Shared with the bar through
`pro-vector/actions.ts`, so a button and its key do the same thing.

**Tabbed dock zones (dock store, generic).** `DockLayout.tabbed[zone]` and
`DockLayout.activeTab[zone]`. `undefined` = classic stack with no toggle (Freeform is
unchanged); `true` = tabs; `false` = stacked by choice, with a button back to tabs. A
workspace asks for tabs with `layout.tabbedZones`; Pro Vector tabs its right zone. In a tabbed
zone the showing panel has no title bar: its tab is the drag handle (tear out after 4px, so a
click still selects), and the strip carries dock-to-other-side, close, and stack. Panels can
give a shorter `tabTitle` (Align & Distribute → Align). Docking a panel into a tabbed zone
brings its tab to the front. Saved per workspace like the rest of the layout.

API: `getWorkspaceKeys()`, `setDockTabs(zone, on)`, `isDockTabbed(zone)`.

### Pro Vector — v3 (Pathfinder tab, tab polish, stroke width)

- **Docked Pathfinder panel** (`components/dock/pathfinder-panel.tsx`, id `pathfinder`). The
  floating strip's buttons were extracted into `PathfinderControls`, which both the strip and
  the panel render, so they can't drift apart. Works in any workspace (Command Palette →
  "Panel: Pathfinder"); Pro Vector docks it as its fourth right-hand tab. SVG mask ids in the
  op icons are now unique per instance (two copies can be on screen).
- **Tabs:** the showing tab carries its own ✕ (a tab is a `div role="tab"`, since a button may
  not contain one); ← / → move between tabs, and `.dock-tabs` is exempt from canvas hotkeys so
  the arrows don't nudge the selection. The "move to the other side" button was dropped from
  the strip (drag the tab, or stack and use the title bar).
- **`layout.zoneWidths`** lets a mode set its starting dock width; Pro Vector's right dock starts
  at 340px so four tab names fit.
- **Status bar:** stroke width of the selection (or the next shape) in the measurement unit.

### Pro Vector — v4 (toolbox)

A new `toolbox` slot: a mode can supply the left toolbar's short tool list in place of
Brainstorm's set. The toolbar's own toggle still opens every tool group, and Teaching mode
still pins its own set (it wins over a workspace). Pro Vector's toolbox: Select, Node, Pen,
Pencil, Line, Rectangle, Ellipse, Polygon, Star, Text, Eraser, Measure, Crop, Artboard. Node,
Measure and Artboard are modes on Select, so each entry carries its own `active`/`run` pair
rather than being a bare `ToolType`.

**Tab reorder.** Sliding a tab along its strip reorders it live (`dockPanelAt`); only leaving
the strip's band (±14px) tears the panel out. A panel dropped on a tabbed zone lands by tab
position when released over the strip, at the end otherwise.

Still out of scope: a commands bar (the shell top bar already carries those commands).

### Pro Vector — v5 (rotated objects)

X/Y/W/H now read the selection's on-screen geometric bounds: each frame turned by its `angle`
about its centre, then boxed (an ellipse analytically); stroke and effects excluded, as
Illustrator's default "geometric bounds". Resizing works on centres: each element's box centre
maps through the selection's scale, and its own frame scales with the sides swapped for odd
quarter turns. A free angle cannot take a non-uniform page-axis scale without skew, which a
frame can't hold, so any free-angle element forces the resize to be proportional (the lock
shows held on, `aria-disabled`). Grow/shrink and rotation pivot on the visual bounds' centre.
The Properties panel keeps the raw frame + angle.

Point-based elements are boxed by their drawn outline (`pro-vector/outline.ts`): connectors via
the renderer's `connectorGeometry` (a cubic boxed at its derivative roots, after turning the
control polygon), freehand by its points, `path` by anchors + handles with live-corner fillets.
Warp/Turntable fall back to the frame. Resizes map the FRAME centre (not the box centre) through
the selection's scale, which is exact because the scale commutes with the turn. Found on the
way: #489, typed X/Y/W/H left a curve's absolute `controlPoints` behind.

### Pro Vector — v6 (reference point)

A 3×3 picker at the start of the selection bar (Illustrator's Transform-panel proxy): X/Y read
and set that point of the selection's on-screen bounds, and a typed W/H scales about it
(`scalePatches(…, ref)`). Default top-left = the v1 behaviour. A browser preference
(`localStorage['yappy.pv.refPoint']`), not document state; API
`setWorkspaceReferencePoint`/`getWorkspaceReferencePoint`. Rotation (buttons and `[` `]`) stays
about the centre — Illustrator's Transform panel would pivot on the reference point; we keep the
keyboard and buttons predictable instead.

### Pro Vector — v7 (distribute spacing, align by what you see)

- **Distribute spacing row on the Align tab**, mounted through a new `alignPanel` slot so the
  shared dock panel never names a mode. It has equal gaps across/down, a **Gap** field (in the
  document unit; px in `localStorage['yappy.pv.spacingGap']`, default 10) and pack-by-gap
  across/down.
- **A set gap packs out from the key object** (`calculateSpacingDistribution(..., keyId)`). The
  key stays put, later objects pack forward and earlier ones backward, and the order never
  changes. A key inside a fully selected group anchors the group. With no key, the first object
  anchors, as before. The store passes the key while Align to key is on, in every workspace:
  the toggle already promised "the key stays put".
- **Align/distribute measure via a mode hook.** `WorkspaceModeDef.alignBox`: session installs
  it with `setAlignBoxProvider` on every switch, and Pro Vector passes `elementBox`.
  - Freeform has no hook, so it keeps the unrotated frame.
  - Moving still shifts `x`/`y`; a translation moves any box by the same amount.
  - A measure that throws or returns non-finite values falls back to the frame.
- API: `distributeSpacing(type, gap?, keyId?)`.
- Tests:
  - `utils/alignment-spacing.test.ts`;
  - the `session.test.ts` "align measure follows the mode" case;
  - the workspace spec's "Align tab" test.

### Pro Vector — v8 (preview bounds)

- **Toggle.** A button after the unit select switches the bar to preview bounds (Illustrator's
  "Use Preview Bounds"). It is stored in `localStorage['yappy.pv.previewBounds']`. API:
  `setWorkspacePreviewBounds`/`getWorkspacePreviewBounds`. Pro Vector's `alignBox` follows it.
- **The box is exact, not padded** (`turnedStrokeBox` in outline.ts).
  - The stroke edge is the centreline offset by r. The offset curve is parallel to the
    centreline, so its upright extremes sit at the centreline's turning points, ± r on that
    axis only.
  - Corners and ends are added as their real shapes:
    - round join or cap: a disc;
    - bevel join: the two edge points;
    - miter join: the tip at r / cos(α/2), bevelled past canvas's limit of 10;
    - butt cap: the two edge points;
    - square cap: the edge points pushed out by r.
  - To give corners and ends a place, outline.ts now returns **runs** (connected segments,
    open or closed) instead of loose pieces. A frame shape strokes as its 4-corner closed run;
    an ellipse is padded by r (exact for a smooth curve).
- **Which cap and join.** Sketch style always strokes round. Architectural style uses
  `strokeLineCap`/`strokeLineJoin`, round by default, as render-pipeline.ts does.
- **Reach** (`strokeReach`) follows `effectiveStrokeAlign`: centre is sw/2, outside is sw,
  inside is 0. It is 0 for an invisible stroke and for text, where `strokeColor` is the text
  colour.
- **Resize.** The outline is scaled to (typed − stroke), about the reference point of the
  OUTLINE box. The stroke's reach per side is constant, so the same point of the stroked box
  stays still (worked through in the code comment).
- Tests:
  - `pro-vector/stroke-bounds.test.ts`;
  - the `session.test.ts` "preview bounds reach align" case;
  - the workspace spec's "preview bounds" test.

### Pro Vector — v9 (the renderer's whole transform; warp and Turntable)

- **The full matrix.** `elementBox` maps through `elementMatrix(el)`, which is rotate · flip ·
  shear · renderScale about the frame centre, exactly as render-pipeline.ts applies it. Before
  this it only rotated, so a flipped curve was boxed bowing the wrong way and a sheared shape by
  its unsheared frame.
  - Frame shapes are boxed as their 4 mapped corners.
  - An ellipse uses the image-of-an-ellipse half extents √((a·rx)² + (c·ry)²).
- **Envelope warp.** outline.ts reads `getShapeGeometry(el)`, the same sampled M/L/Z polyline
  the renderer draws, and turns it into runs. Text never warps; a cage with no usable grid falls
  back to the frame.
- **Turntable.** A path's runs come from `applyTurntable(el)` when it is live.
- **Stroke under the matrix.** A shape-keeping map (rotation/flip × one scale) keeps the exact
  cap/join logic with r scaled. A shear pads by the mapped disc: r·√(a²+c²) across and
  r·√(b²+d²) down. That is exact for round caps and joins, and generous for butt or miter
  under shear (documented).
- **Proportional resize.** `hasFreeRotation` now includes shear: a page-axis stretch does not
  commute with it.
- Tests: `pro-vector/transform-bounds.test.ts`.

### Pro Vector — v10 (angle field)

- **∠ field after H.** It shows `displayAngle`: counter-clockwise degrees in (−180, 180], or
  blank when the selected objects are turned different ways.
- **Typing an angle.** `angleDelta` turns from the shown angle to the typed one; with mixed
  angles the typed value is a relative turn. The turn goes through `rotatePatches(…, pivot)`
  about the bar's reference point, as Illustrator's Transform panel does.
- The 90° buttons and `[` `]` keys still turn about the centre.

### Pro Vector — v11 (Align to; distribute by edges)

- **Store.** `alignToArtboard` is a session flag that excludes `alignToKeyObject`; the toggles
  clear each other. `artboardForSelection()` picks the active artboard, else the one holding the
  selection's centre, else the one with the most overlap. No artboard gives a toast and nothing
  moves.
- **Maths.**
  - `calculateAlignment(…, frame)` aligns to a frame, needs only one unit, and overrides the key.
  - `calculateDistribution(…, {edge, frame})` evens out start/centre/end edges. With a frame,
    the outer objects go flush to its edges.
  - `calculateSpacingDistribution(…, frame)` spans the frame. A set gap ignores the frame.
- **UI** (alignPanel slot):
  - an "Align to" segmented control (Selection / Key object / Artboard);
  - four edge-distribute buttons.
  - The shared panel accepts a single selection while targeting an artboard.
- API: `toggleAlignToArtboard`; `alignSelectedElements(type, keyId?, artboardId?)`;
  `distributeSelectedElements(type, edge?, artboardId?)`; `distributeSpacing(…, artboardId?)`.
- Tests:
  - `utils/alignment-spacing.test.ts` (edges, frame);
  - the workspace spec's "Align to artboard" test.

### Pro Vector — v12 (Transform Each)

- **The maths** (`transformEachPatches`). Per object, L = Rot(δ) · Reflect · (M·diag(sx,sy)·M⁻¹)
  about the object's own pivot P, which is the reference point on its own box. Then:
  - the frame centre goes to P + L·(C − P) + the move;
  - the size goes to |w|·sx × |h|·sy;
  - a reflection mirrors the angle and toggles the matching flip:
    diag(−1,1)·Rot(θ) = Rot(−θ)·diag(−1,1).

  It is exact for every element, sheared and flipped ones included. A test follows material
  frame points through a combined spec. Random scales each value between no change and the
  given value.
- **Action and UI.**
  - `transformEachSelection` is one undo step; Copy uses the new `cloneSelectionInPlace`.
  - The dock panel `transformEach` (tab "Transform") reuses the ref-point picker, which gained a
    test-id prefix so two pickers don't collide.
  - The panel is docked only by Pro Vector's layout (no menu entry), so it stays behind the gate.
  - The right zone now starts at 420px for five tabs.
- API: `transformEach(spec, {copy, random})`.
- Tests:
  - `pro-vector/transform-each.test.ts`;
  - the workspace spec's "Transform Each tab" test.

### Pro Vector — v13 (Stroke tab)

- **Dock panel `pvStroke`** (tab "Stroke", after Layers). It has Weight, Cap, Corner, Align,
  Style, Dashes and Arrowheads.
- **Which objects a control applies to** comes from `stroke-props.ts`, which reads the same
  `properties` config (`applicableTo` plus `visibleWhen`) as the Properties panel, so the two
  agree.
  - `sharedValue` compares only supporting objects and returns `'mixed'` when they differ.
  - A value with no config of its own (`strokeDashArray`) borrows another key's support
    (`strokeStyle`); a test caught that gap.
- **Writes.** `setStrokeProperty` is one undo step and writes only to supporting objects that
  would change. The dash pattern goes through the store's `setStrokeDash`.
- The right zone now starts at 480px for six tabs.
- Tests:
  - `pro-vector/stroke-props.test.ts`;
  - the workspace spec's "Stroke tab" test.

### Pro Vector — v14 (average / align anchors)

- **Maths** (`node-align.ts`, `alignNodes`). It maps the picked anchors to the screen through
  each path's `elementMatrix`, so rotated, flipped and sheared paths are handled. It then
  computes the target (average x/y/both, min, max or middle) and maps back to origin-relative
  anchors. Handles are relative, so they follow their anchor.
- **Action.** `alignSelectedNodes` is one undo step and refits each frame with
  `normalizePathElement`.
- **UI.** A node bar in the toolOptions slot, plus Ctrl+Alt+J (Illustrator's Average) in the
  keymap. API: `alignNodes(mode)` (`setNodeSelection` already existed).
- **Found on the way.** The Node tool overlay's capture-phase pointerdown cleared the anchor
  selection on any press outside `.tool-options-bar`, so a button elsewhere could never act on
  the picked anchors. Chrome that does can now opt out with `data-keeps-nodes`.
- Tests:
  - `pro-vector/node-align.test.ts`;
  - the workspace spec's "Node tool" test.

### Pro Vector — v15 (Path commands)

- **Path section.** `PathPanel`, through a new `pathfinderPanel` slot in the docked Pathfinder.
  A seventh tab would have cut the tab names off at 480px.
- **Commands.** Offset by a typed distance (session value, document unit), Outline Stroke,
  Simplify, Smooth, Join, Make/Release Compound, Convert to Path and Create Outlines. Each
  follows the right-click menu's applicability rules and calls the same store command.
- **Fixed on the way: #491.** Outline Stroke and Offset Path did nothing on point-less lines,
  closed open strokes, ignored rotation, and hid a polygon-clipping crash (see bug-fixes.md).
- Tests:
  - `utils/path-offset-lines.test.ts`;
  - the workspace spec's "Path section" test.

### Pro Vector — v16 (Illustrator Object-menu keys)

Ctrl+3 / Ctrl+Alt+3 hide / show all, Ctrl+7 / Ctrl+Alt+7 clipping mask, Ctrl+8 / Ctrl+Alt+8
compound path, Ctrl+J join. All were free in Yappy's handler (Ctrl+1/2 are zoom; Ctrl+Alt+2 is
unlock all, already Illustrator's). Each declines without a suitable selection, so the keys stay
free in Freeform and when they don't apply. Ctrl+Y (Illustrator's Outline view) and Ctrl+R
(rulers) were left alone: here they are Redo and the browser's reload.
Test: the workspace spec's "Object-menu keys" test.

### Parity — calligraphic nib (ink brush)

- **Attributes.** `nibAngle` (degrees) and `nibRoundness` (0–100 %). Absent or 100 means a round
  nib, so existing strokes are unchanged.
- **Maths.** `utils/calligraphy.ts` `nibFactor` multiplies the ink brush width by
  roundness + (1 − roundness)·|sin(heading − nib)|, using the heading across neighbouring
  samples. This is Illustrator's Calligraphic brush (angle, roundness) and Inkscape's
  Calligraphy tool.
- **Rendering.** The renderer is shared by both styles. The canvas, PNG and the player draw it;
  SVG export keeps its even-width approximation, as for taper.
- **Controls.** Properties-panel sliders; Nib Angle shows once the nib is flattened. Not in the
  tool's default options yet: those read `quick-toolbar-config`.
- Tests: `utils/calligraphy.test.ts`; visual check in both styles (temp/nib.png).

### Parity — freeform gradient

- **Data.** `fillStyle: 'freeform'` plus `freeformGradient.points` (box-normalised 0..1, colour,
  optional `spread`, up to 32 points).
- **Maths.** `utils/freeform-gradient.ts`: Shepard power-2 blend in the box's real proportions,
  exact at each point.
- **Rendering and export.** It is rasterised like the mesh (render-pipeline `applyFreeformFill`,
  svg-paint pattern image, PPTX picture), so both styles, PNG, SVG, PPTX and the player match.
- **Editing.**
  - Store actions: apply/set/add/remove/clear, plus `freeformEditActive`.
  - Properties editor: `components/freeform-gradient-editor.tsx`, i18n'd.
  - Canvas overlay: `components/freeform-overlay.tsx` (drag, click to recolour, Alt+click to
    remove), through the element's render matrix.
- **Found on the way: #492.** The mesh overlay's dots were offset by the dock (canvas-local vs
  window space).
- Tests:
  - `utils/freeform-gradient.test.ts`;
  - `tests/freeform-gradient.spec.ts` (pixels in both styles, overlay placement/drag/remove,
    SVG export).

### Parity — threaded text

- **Model.** The story is the first frame's `text`. `threadNext`/`threadPrev` link the frames.
  Each frame stores a DERIVED `threadText` (its share) and `threadOverset`. The renderer, SVG
  and PPTX draw `displayText(el)`, so no drawing path needs cross-element access and the player
  reads the saved shares.
- **Layout** (`utils/text-thread.ts` `flowThread`). It is the renderer's own wrap and padding.
  Frame capacity is ⌊(h − 8 − fontSize)/lineHeight⌋ + 1. A cut paragraph continues in the next
  frame, re-wrapped at that frame's width.
- **Store** (`store/text-threads.ts`).
  - Link, unlink and thread-the-selection; `threadChains` closes over deleted frames and cuts
    cycles.
  - `initTextThreadSync` watches the threaded frames and reflows on a microtask, writing only
    derived fields.
  - Follow-on frames take the first frame's typography. Threaded frames are fixed, top-aligned
    and never shrink.
- **UI.**
  - Context menu: Thread text, and Remove threading after this frame.
  - Double-click any frame to edit the story in the first frame.
  - Red overset "+" on the selected last frame.
- API: `threadText`, `threadSelectedText`, `unthreadText`, `getTextThreads`.
- Tests:
  - `utils/text-thread.test.ts`;
  - `store/text-threads.test.ts`;
  - `tests/text-threads.spec.ts`: flow order, reflow, overset, unthread, delete, editing
    redirect, SVG.

### Pro Vector — selection bar overflow

At 1280px the centre slot leaves the bar about 400px against about 690px of controls. Before
this change the bar scrolled sideways with no scrollbar, which hid the angle field, the unit,
preview bounds, rotate, flip and raise/lower.
- **Groups.** The core (reference point, X, Y, W, lock, H, angle) always shows. Three groups
  follow (unit + preview, rotate + flip, raise/lower) and move into a "⋯" popover, last group
  first, when they don't fit.
- **Measuring.** A ResizeObserver watches the bar's SLOT. The bar shrinks to what it shows, so
  only the slot says how much room there is. Group widths are cached while shown.
- **Tight mode.** When even the core plus "⋯" overflows, the fields narrow to 48px (angle 40px).
- Test: the workspace spec's "narrow top bar" test, at 1280 and 1800.

### Bug found on the way

`setElementTransform` scaled by `newW / el.width`, so typing a W for a right-to-left line
(negative `width`) mirrored it. Fixed to preserve the element's direction (affects the
Properties panel's Transform group too). Test: `store/set-element-transform.test.ts`.

## Verification

- `workspace-modes/session.test.ts` — registry, switching, per-mode layout memory, reset,
  unknown ids, persistence, saved document unchanged.
- `store/set-element-transform.test.ts` — direction preserved.
- `tests/workspace-modes.spec.ts` — switch via the API, selection bar edits W in mm, palette
  strip paints fill/stroke, switching back restores the Freeform layout; tabs (switch, drag a
  tab out and back, stack, reload, Freeform has none); the Pro Vector keys and their Help list.
- `session.test.ts` also covers the keymap (exact modifiers, declining, animation, presentation)
  and tabbed zones (defaults, fallback tab, docking focus, per-mode memory, reset, bad data).
