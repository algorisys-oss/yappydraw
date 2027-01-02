---
id: workspace
name: Workspace & Productivity
icon: "🛠"
category: Features
description: Smart toolbar, align & distribute, rulers & guides, blend, measure tool, history panel, and vector SVG export
keywords: "my drawings folder folders organise nested folders subfolders select several drawings multi-select move bin createDrawingFolder moveDrawings deleteDrawings dxf export cad autocad librecad freecad lightburn laser cutter cnc router exportDXF quick commands type w 280 command with value rotate 15 fill opacity zoom rename drawing scale workspace guides snap in every tool snap to guides while drawing resize to guide guide crossing pen guide snap number field math sums units 24mm + 1in mm inch pt calculation in fields alt+q snapping on off turn off snapping free placement nudge distance arrow keys nudge step shift arrow ctrl arrow smart duplicate ctrl+d duplicate offset step and repeat repeat ctrl+r repeat last action repeat move repeat rotate repeat resize repeat style workspaces quick-connect arrows green arrows hidden tool badge shortcut letter M rectangle C knife key shift+w width key status bar tool name status hints hint banner cut off welcome right-drag right drag move here copy here ctrl+3 hide ctrl+7 clipping mask ctrl+8 compound path ctrl+j join illustrator shortcuts path commands offset path distance outline stroke simplify join compound path create outlines average anchors average points align nodes align anchor points ctrl+alt+j alignNodes stroke panel stroke tab weight cap corner miter bevel butt square cap align stroke dashes arrowheads transform each transformEach scale each rotate each random jitter scatter apply to each object separately align to artboard align to page align to selection distribute left edges distribute right edges distribute top bottom edges toggleAlignToArtboard rotation angle field rotate by degrees counter-clockwise preview bounds use preview bounds include stroke stroke width in bounds visible bounds setWorkspacePreviewBounds getWorkspacePreviewBounds distribute spacing set gap key object spacing equal gaps align by visible bounds reference point anchor point transform origin 3x3 grid proxy setWorkspaceReferencePoint getWorkspaceReferencePoint rotated bounding box rotated object width height visual bounds geometric bounds workspace mode freeform pro vector small screen narrow window minimum width 1024 phone tablet greyed out workspace hint reorder tabs drag tab toolbox vector toolbox node tool polygon star knife scissors width tool shape builder measure pathfinder panel docked pathfinder stroke width status tabbed dock dock tabs panel tabs stack panels tab strip drag tab rotate 15 degrees bracket keys [ ] scale selection grow shrink comma period home end page up page down raise lower keyboard transform getWorkspaceKeys setDockTabs isDockTabbed pro mode professional mode inkscape illustrator layout switch workspace reset workspace layout palette strip swatch strip shift click stroke selection bar x y w h lock ratio units mm inches rotate 90 flip raise lower setWorkspaceMode getWorkspaceMode listWorkspaceModes resetWorkspaceLayout accessibility alt text alternative text screen reader decorative mark as decorative contrast wcag check accessibility setAltText checkAccessibility layer blend mode multiply overlay texture layer fill stroke fill and stroke swatch pair no fill no stroke remove stroke remove fill none transparent eyedropper pipette pick colour from image sample colour from reference reference image swap fill stroke Shift+X X key active paint channel colour palette palette popup illustrator fill stroke icon ruler rulers guide guides show rulers hide rulers turn on rulers Alt+R alt r toggle rulers and guides drag guide from ruler delete guide double-click clear all guides convert shapes to guides snap to grid tick marks measurement units origin zero canvas coordinates x y precision layout alignment toolbar dock position dock right dock bottom flyout submenu off screen cut off cannot see expanded tools move panel drag panel movable panel layers panel fixed stuck P3 wide gamut picker does not update properties panel smart toolbar align distribute key object spacing gap transform x y width height rotation stroke dash measure tool blend morph spine history panel undo redo save my drawings bin trash recycle deleted drawing recover undelete restore drawing back up all backup zip restore backup move to another browser backupDrawings restoreDrawingsBackup listDeletedDrawings restoreDrawing emptyBin settings pen input default tool pointer export png jpg svg pdf pptx powerpoint editable powerpoint slides google slides keynote export to powerpoint exportPPTX editable shapes pictures import powerpoint speaker notes pptx notes pptx charts powerpoint chart import chart emf wmf emf+ metafile windows metafile vector picture tiff tif picture ole embedded object excel object word object equation object visio object preview picture open pptx waterfall chart funnel chart histogram pareto box and whisker treemap sunburst office 2016 chart chartex open powerpoint file drop pptx importPPTX powerpoint video powerpoint audio sound clip media autoplay start automatically loop until stopped mute poster wmv avi table style pattern fill crop to shape potx ppsx smartart bullets numbering wingdings paragraph spacing paragraph alignment mixed alignment centred heading excalidraw grid style square lines dots diagonal 45 degree isometric 30 degree angled grid lattice snap to grid grid size construction angle move to layer move object between layers reorder layers layer order Alt+[ Alt+] setGridStyle gridStyles grid rotation rotate grid grid angle grid origin grid axes axis lines axial line major lines subdivisions grid units mm cm inches grid above objects grid on top grid over artwork layout grid rows and columns gutter margins margins and guides layout guides hide guides show guides Ctrl+; guide snapping snap to guides setGridSpacing setGridRotation setGridOrigin snapPointToGrid addLayoutGuides toggleGuidesVisible support donate donation contribute sponsor razorpay upi github sponsors pay payment tip buy me a coffee showSupport command palette ctrl+k cmd+k quick actions search commands run command command id namespaced id alias disabled greyed why unavailable reason cannot run requires selection Yappy.commands list run aliases historyEntries undoLabel redoLabel scripting api automate agent"
---

# Workspace & Productivity

The everyday helpers: the floating **smart toolbar**, **align & distribute**, **rulers & guides**, a scrubbing **history** panel, and **export** (including true-vector SVG).

## Where the toolbar lives

The tool column is docked to the **left edge** by default, and the canvas starts after it rather than underneath. The button at the top of the column moves it: each click steps to the next position — **left → top → right → bottom → floating** — and its icon shows where the bar currently sits. A docked bar reserves its edge; **floating** puts it back to a draggable overlay you can park anywhere (drag the grip, or drag its resize grip to wrap the icons into a compact grid).

A tool group's **flyout** (the submenu under Shapes, Pen, UML, BPMN and the rest) follows the bar: it opens *below* the button on a left- or top-docked bar, *beside* it on a right-docked one, and *above* it on a bottom-docked one — always fully on screen and never covering the button you pressed.

:::tip
The position sticks between sessions. Scripted: `Yappy.getState().globalSettings.toolbarDock` reports it.
:::

### The tool you picked stays picked

Choose the Rectangle tool and it **stays** the Rectangle tool: draw three rectangles in a row
without going back to the toolbar between them, the way Illustrator, Affinity, Figma and Inkscape
all behave. The shape you just drew is left selected, so the Properties panel is about it, but the
tool is not thrown away with it. <kbd>Esc</kbd> or <kbd>Enter</kbd> returns to Select when you
actually want it, and <kbd>V</kbd> gets you there directly.

If you prefer the old behaviour — every shape snapping you back to Select — turn off
**Keep tool active after drawing** in Settings.

:::tip
Scripted: `Yappy.getState().globalSettings.keepToolActive`. Double-clicking a tool inside a
flyout still *pins* that specific tool, which is independent of this preference.
:::

### The top bar's view controls

The tool column holds things you *draw* with. Everything else lives in the cluster at the right of the top bar: **Pan** (<kbd>H</kbd>), **Commands & Tools** (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>K</kbd>), the **Vector Tools** palette, **Shape Builder** (<kbd>Shift</kbd>+<kbd>M</kbd>), **Settings**, **Properties** (<kbd>Alt</kbd>+<kbd>Enter</kbd>), **Show Dimensions**, and **Help** — then the colour palette and the theme toggle. Buttons that are toggles light up while they're on; Pan is a tool, so clicking it again returns you to Select.

**Themes and colours.** In **Dark** (and **Focus**) the infinite canvas turns dark, and black and grey colours are shown light so they stay visible; vivid colours stay as they are. Your colours are never changed, only how they're displayed. **Pages are different:** a slide or design page stays white in Dark and shows its true colours, exactly as it will export and present. **Focus** also darkens the page while you edit, so there black shows light, as on the canvas. Exports, slide thumbnails, recordings and presenting always use true colours.

The full row needs about **700px** of width. Below that it collapses into the hamburger menu, where the same entries sit beside *Rulers & Guides*. Every iPad — mini through Pro, portrait or landscape — gets the full bar.

### On a phone

Below **600px** wide the position control is hidden and the tools become a single **full-width strip** pinned just above the status bar, with larger touch targets. Swipe the strip **sideways** to reach the tools that don't fit. There is no docking, dragging or wrapping at this size — an edge is too much of the screen to give away — but the strip, the header and the status bar all *reserve* their space, so the canvas between them is entirely yours to draw on. **Undo** and **redo** float just above the strip.

Between **601px** and roughly a tablet width you get the normal docked column plus the compact header — the toolbar keeps its edge and the canvas still starts after it.

## Workspaces — Freeform and Pro Vector

Yappy has more than one **workspace**: a whole arrangement of the app's chrome that you switch
into. **Freeform** is the everyday Yappy canvas — the floating smart toolbar, your own panel
layout — and nothing about it changes. **Pro Vector** rearranges the app for precise vector work,
the way dedicated vector editors are laid out:

- **TraceDraw's starting defaults.** New text starts in **Inter** (a plain sans-serif) at
  **32 px** (24 pt), and a drawing **opens fitted**: the whole page in a paged document, else all
  of its artwork (never magnified past 100%), instead of at the view it was saved with. Each
  workspace remembers its own default font: pick another in Pro Vector (Settings, or the
  Properties panel with nothing selected) and it stays Pro Vector's, while Freeform keeps the
  hand-drawn one. *Settings ▸ Reset to defaults* in Pro Vector goes back to Inter 32 px.
- **A selection bar across the top.** With the Select tool and something selected, the middle of
  the top bar shows the selection's **X**, **Y**, **W** and **H**, in the unit picked beside them
  (**px**, **mm**, **cm**, **m**, **in** or **ft** — the same setting as *Settings ▸ Measurement Units*). Type a value
  and press <kbd>Enter</kbd>; arithmetic and units work (`*2`, `+10`, `24mm + 1in`: see
  *Typing values: sums and units*). With several objects selected the
  numbers are the selection's overall bounds and the edit moves or scales them together, as one
  object. The numbers are the box you **see**: a rotated object reports the upright box around
  it, not counting stroke, arrowheads or effects. Lines, arrows, curves, pencil strokes and
  paths are boxed by what is drawn (a curve by the curve, not its handles); an ellipse exactly;
  other shapes by their turned outline. Flips, slants (shear) and live effects that redraw the
  outline count too: an **envelope warp** is boxed by the warped shape, a live **Turntable** by
  the turned path.
  The Properties panel's Transform group still shows the object's own unrotated X/Y/W/H and its
  angle. The **lock** keeps the width/height ratio. A selection containing a slanted object, or
  one turned by anything other than a multiple of 90°, always resizes in proportion — stretching it along the
  page would skew it — so the lock shows as held on; the size you type is met exactly and the
  other follows.
  The small **3×3 grid** at the start of the bar is the **reference point**: click a dot to pick
  which point of the selection **X** and **Y** measure — a corner, the middle of an edge, or the
  centre. Typing X/Y puts that point there, and typing W/H keeps that point where it is (pick the
  centre to grow a shape evenly on every side, bottom-right to grow it up and to the left).
  It starts at top-left and is remembered in this browser; it is not saved in the drawing.
  The **∠** field after H is the **rotation angle**, in degrees, **counter-clockwise** (the
  convention of Illustrator and Inkscape). Typing an angle turns the selection to it **about
  the reference point**: pick the centre to spin it in place. If the selected objects are turned
  different ways, the field is blank and a typed value turns them all **by** that much. The
  rotate buttons and keys below always turn about the centre.
  The **double-square button** after the unit switches on **preview bounds**. X/Y/W/H then
  count the **stroke**, up to its outer edge, with line ends and corners as they are drawn. A
  10px stroke centred on a 200px-wide rectangle reads **W 210**. A butt-capped line's ends
  add nothing, and a mitred corner adds its point.
  - Typing W/H with preview bounds on sets the **stroked** size. The stroke keeps its width and
    the outline takes up the rest. A size smaller than the stroke alone is refused.
  - In Pro Vector, Align and Distribute measure the same box.
  - Off by default. It is remembered in this browser and is not saved in the drawing.
  - Arrowheads, shadows and other effects are never counted.
  Then **rotate 90°** left/right,
  **flip** horizontally/vertically, and **raise to top** / **lower to bottom**. Each edit is one
  undo step. It replaces the floating smart toolbar, which Pro Vector hides.
- **No mind-map keys or handles.** In Freeform, <kbd>Tab</kbd> on a selected shape adds a
  mind-map child and links the two. In Pro Vector it does nothing, and <kbd>Enter</kbd> on a
  linked shape opens its label instead of adding a sibling. Linked shapes don't show the
  **＋** (add child) or collapse handles here, Properties has no **Mindmap Actions** or **Auto
  Layout** section, and a selected shape has no green **quick-connect arrows** (the ones that drag
  out a connected copy). The links stay in the drawing: switch to Freeform to keep building a
  mind map or a flowchart.
- **Inspectors docked on the right, as tabs** — **Properties**, **Layers**, **Stroke**, **Align**,
  **Pathfinder** (Unite / Subtract / Intersect / Exclude and the region operations, docked
  instead of floating over the art, plus a **Path** section: Offset Path by a typed distance,
  Outline Stroke, Simplify (with a **Tolerance** field: larger means fewer anchors, 0 means
  automatic), Smooth, Join (with a **join style**: Straight, Extend, Fillet or Chamfer; see
  *Vector Paths*), Reverse Path Direction, Make / Release Compound Path, Convert to
  Path and Create Outlines, each shown when it applies) and **Transform** (Transform Each, below), one
  at a time at full height. Click a tab to switch, or
  focus one and use <kbd>←</kbd> / <kbd>→</kbd>. The showing tab has its own **✕** to close it. A
  tab is also the panel's handle: **slide it along the strip** to reorder the tabs, **drag it
  off the strip** to float the panel, and drag a panel's title bar back onto the strip to put it
  between two tabs (anywhere else on the dock adds it at the end). The order is remembered. The button at the end of the strip
  **stacks the panels** the classic way (one under another, each with its title-bar buttons);
  a stacked dock then shows a small button to go back to tabs. The dock starts 480px wide so
  the six tab names fit; drag its inner edge to change that. (If you used Pro Vector before
  the Stroke and Transform tabs existed, **Reset this workspace layout** adds them.)
- **Stroke** (tab) is Illustrator's Stroke panel. It sets the selection's stroke **Weight** (in
  the measurement unit), **Cap** (butt / round / square), **Corner** (miter / round / bevel),
  **Align stroke** (centre / inside / outside), **Style** (solid / dashed / dotted), your own
  **Dashes** pattern (e.g. `12 4`) and **Arrowheads**.
  - A control appears only when some selected object can use it. Caps and arrowheads are for
    lines and open paths; inside/outside is for closed shapes.
  - A change goes only to the objects that can use it.
  - When the objects differ, no option is lit (the weight reads —).
  - Each change is one undo step.
  In Pro Vector, **Align** and **Distribute** measure the same box as the selection bar — what
  you see. A rotated square aligns by its visible corner, and a diagonal line by its drawn ends.
  In Freeform they measure each object's unrotated frame, as before.
  The Align tab also has an **Align to** choice and two more rows.
  - **Align to: Selection / Key object / Artboard.** This is Illustrator's *Align To*.
    - **Selection** (the default) aligns to the selection's box.
    - **Key object** keeps one object still; it is the same as the Align to key button.
    - **Artboard** aligns inside the active artboard (or the one under the selection), so one
      object on its own can be centred on the artboard. Distribute and equal spacing then reach
      the artboard's edges.
  - **Distribute objects** evens out the **left**, **right**, **top** or **bottom** edges, which
    helps when the objects differ in size. The panel's own distribute buttons even out centres.
  - **Distribute spacing**:
  - The first two buttons give the objects **equal gaps** across or down. The two outer objects
    stay put; this needs three or more objects.
  - **Gap** is the space you want between objects, in the selection bar's unit. It starts at
    10px and is remembered in this browser.
  - The two buttons after **Gap** pack the objects **that far apart**, across or down. This
    works with two or more objects. Their order along the row never changes.
  - With **Align to key** on, the key object stays put and the others pack out from it on both
    sides. With it off, the leftmost (or topmost) object stays put. The line under the row says
    which.
- **Transform Each** (the **Transform** tab) scales, moves, turns and flips **every selected
  object about its own reference point**, not about the selection as a whole. This is
  Illustrator's *Object ▸ Transform ▸ Transform Each* and Inkscape's Transform dialog with
  *Apply to each object separately*.
  - Set **Scale** H/V (%), **Move** H/V (in the measurement unit), **Rotate** (degrees,
    counter-clockwise), and **Flip ↔** / **Flip ↕**.
  - The 3×3 grid picks each object's pivot. It is the same reference point as the selection bar.
  - Scaling follows each object's own sides, so a rotated object grows without slanting.
  - **Random** varies each value per object, anywhere between no change and the value you
    entered. Use it to scatter, jitter or vary the size of repeated items.
  - **Apply** changes the selection; **Copy** transforms duplicates and leaves the originals.
    Either is one undo step.
- **Average and align anchors.** With the **Node** tool on and two or more anchors picked, the
  top bar shows **Average** and **Align**. This is Illustrator's *Object ▸ Path ▸ Average* and
  Inkscape's node align.
  - **Average** has three buttons: across (the anchors share one Y, making a horizontal line),
    down (they share one X), or to one point (<kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>J</kbd>).
  - **Align** lines the anchors up on the leftmost, centre, rightmost, top, middle or bottom one.
  - It works across several paths, measured as you see them, so rotated paths line up on
    screen. Each anchor's handles move with it. Each click is one undo step.
  - With one or more anchors picked, the bar also has a **scissors** button: *Cut Path at
    Selected Anchors* (<kbd>Shift</kbd>+<kbd>B</kbd>). With exactly two end anchors picked, a
    **link** button joins them (<kbd>Shift</kbd>+<kbd>J</kbd> or <kbd>Ctrl</kbd>+<kbd>J</kbd>).
    These keys work in the Node tool in every workspace.
- **A vector toolbox on the left.** Select, **Node** (edit a path's anchors), Pen, Pencil, Line,
  Rectangle, Ellipse, **Polygon**, **Star**, Text, Eraser, **Knife / Scissors**, **Segment Delete**, **Width**,
  **Shape Builder** (<kbd>Shift+M</kbd>), **Measure**, Crop and Artboard — the tools vector work
  uses, one click each. The letter on a button is its key, the same one its tooltip names:
  <kbd>V</kbd> <kbd>N</kbd> <kbd>P</kbd> <kbd>7</kbd> <kbd>L</kbd> <kbd>R</kbd> <kbd>O</kbd>
  <kbd>T</kbd> <kbd>E</kbd> and <kbd>C</kbd> (Knife / Scissors); Width is <kbd>Shift+W</kbd>, Crop
  <kbd>Shift+C</kbd>, Artboard <kbd>Shift+O</kbd>. (The number keys Freeform uses still work.)
  Node, Knife / Scissors, Segment Delete, Width, Shape Builder, Measure and Artboard are modes on the Select tool:
  click once to switch on, again to switch off. It takes the place of
  the short (Brainstorm) tool list; the toolbar's toggle at the top still opens every tool group.
- **The status bar names the tool that is on** (Node, Knife, Width, Polygon…) and lists its keys,
  for the modes on the Select tool too. When the window is short of room, whole hints drop out
  rather than being cut off mid-word.
- **Tool hints sit on the canvas.** The banners the Knife, Segment Delete, Width, Shape Builder, Measure and
  Artboard tools show, and the empty-canvas welcome, centre on the canvas between the docks, so
  the inspectors never hide their right end. The Pen options bar (90°/45°) steps aside while one
  of those banners is up. The welcome lists only what this workspace does.
- **Rulers on.**
- **A palette strip under the canvas.** The active palette first, then a grey ramp and a grid
  of hues. **Click** a swatch to paint the **fill**, **<kbd>Shift</kbd>+click** to paint the
  **stroke** — on the selection, or as the colour of the next shape when nothing is selected.
  The red-slashed swatch removes the fill (or, with Shift, the stroke).
- **A paint readout in the status bar** — the selection's fill and stroke, its stroke width (in
  the measurement unit), its opacity, and the layer new shapes go to. With nothing selected it
  shows what the next shape will get.

**Pro Vector keys.** With objects selected (they act on the whole selection, about its centre,
each as one undo step):

| Key | Does |
|---|---|
| <kbd>[</kbd> / <kbd>]</kbd> | Rotate 15° counter-clockwise / clockwise |
| <kbd>,</kbd> / <kbd>.</kbd> | Shrink / grow by 2px (the larger side), keeping proportions |
| <kbd>Home</kbd> / <kbd>End</kbd> | Raise to top / lower to bottom |
| <kbd>Page Up</kbd> / <kbd>Page Down</kbd> | Raise / lower one step |
| <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>J</kbd> | Node tool: average the picked anchors to one point |
| <kbd>Ctrl</kbd>+<kbd>3</kbd> / <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>3</kbd> | Hide the selection / show everything hidden |
| <kbd>Ctrl</kbd>+<kbd>7</kbd> / <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>7</kbd> | Make / release a clipping mask (the top object clips the rest) |
| <kbd>Ctrl</kbd>+<kbd>8</kbd> / <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>8</kbd> | Make / release a compound path |
| <kbd>Ctrl</kbd>+<kbd>J</kbd> | Join open paths; in the Node tool with two end anchors picked, join those two |

Three tool keys, Illustrator's, that work whatever is selected:

| Key | Does |
|---|---|
| <kbd>M</kbd> | Rectangle tool (in Freeform, <kbd>M</kbd> places a mind-map topic) |
| <kbd>C</kbd> | Knife / Scissors on or off |
| <kbd>Shift</kbd>+<kbd>W</kbd> | Width tool on or off |

The last four rows of the first table are Illustrator's Object-menu keys. Yappy's own keys that Illustrator users
already know keep working everywhere: <kbd>Ctrl</kbd>+<kbd>G</kbd>, <kbd>Ctrl</kbd>+<kbd>]</kbd>,
<kbd>Shift</kbd>+<kbd>X</kbd>, <kbd>Ctrl</kbd>+<kbd>D</kbd>, <kbd>Ctrl</kbd>+<kbd>L</kbd> (simplify),
<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>O</kbd> (create outlines) and the rest.

They are listed at the top of the shortcuts in **Help** (<kbd>?</kbd>) while Pro Vector is
active. With nothing selected the keys keep their usual meaning (<kbd>Home</kbd> still goes to
the first slide); <kbd>Shift</kbd>+<kbd>,</kbd> / <kbd>Shift</kbd>+<kbd>.</kbd> still rotate the
*view*, <kbd>Alt</kbd>+<kbd>[</kbd> / <kbd>]</kbd> still reorder layers, and in an animation
document <kbd>,</kbd> <kbd>.</kbd> <kbd>Home</kbd> <kbd>End</kbd> stay with the frame timeline.
In Freeform none of these keys do anything new.

**Switching.** Click the workspace name in the status bar (it reads **Freeform** or
**Pro Vector**) and pick one, or use the Command Palette (*Workspace: Pro Vector*). While
workspaces are new, the switcher appears when **Dev Mode** is on (*Settings ▸ General*) — and
always while you are in a workspace other than Freeform, so the way back is never hidden. The
first time it appears, a small **Workspaces** note points at it; **Got it**, opening the menu or
switching workspace dismisses it for good.

**Small screens.** Pro Vector needs a window at least **1024px** wide: its docks leave too little
canvas below that. In a narrower window the menu and the Command Palette show it greyed out
with the reason, and on a
phone the switcher is hidden, because Freeform is the only choice. If the window narrows while
you are in Pro Vector, you move to Freeform and a message says why. Widen the window again and
Pro Vector comes back with your layout, unless you picked a workspace yourself in between.

**Each workspace remembers its own layout.** Rearrange panels inside Pro Vector and they are
still there next time; go back to Freeform and you get exactly the layout you left. **Reset
this workspace layout** (in the same menu) puts the current workspace back to how it starts.
Your choice of workspace survives a reload.

**Your drawing is untouched.** A workspace is how you see the app, never part of the file: the
same `.yappy` document is saved in either one, and opening a file never switches workspace.

:::tip
Scripted: `Yappy.setWorkspaceMode('pro-vector')` (returns `true`, or a reason it couldn't: an unknown id, or a window narrower than 1024px),
`Yappy.getWorkspaceMode()`, `Yappy.listWorkspaceModes()`, `Yappy.resetWorkspaceLayout()`,
`Yappy.getWorkspaceKeys()` (the active workspace's extra keys), `Yappy.setDockTabs('right', false)`
(tabs or stack for a dock zone), `Yappy.isDockTabbed('right')`, and
`Yappy.setWorkspaceReferencePoint('mm')` / `Yappy.getWorkspaceReferencePoint()` (the reference
point: `'tl'` `'tm'` `'tr'` `'ml'` `'mm'` `'mr'` `'bl'` `'bm'` `'br'`), and
`Yappy.distributeSpacing('horizontal', 20, keyId)` (pack 20px apart; `keyId` stays put), and
`Yappy.setWorkspacePreviewBounds(true)` / `Yappy.getWorkspacePreviewBounds()` (count the stroke),
`Yappy.transformEach({ scaleX: 50, scaleY: 50, angle: 15 }, { copy: true, random: true })`,
`Yappy.setNodeSelection([...])` + `Yappy.alignNodes('average')` (or `'average-x'`, `'average-y'`,
`'left'` … `'bottom'`), `Yappy.toggleAlignToArtboard(true)` and `Yappy.distributeSelectedElements('horizontal', 'start')`
(even out left edges; `'center'` or `'end'` for the others).
:::

**Known limitations.**
- With preview bounds on, a **slanted** object's stroke is counted as if its ends and corners
  were round. A butt end or a mitred corner on a slanted object can read slightly larger than
  what is drawn.
- Sketch style's hand-drawn wobble is not counted.
- On a narrow screen, the selection bar keeps the reference point, X, Y, W, H and angle in view,
  with slimmer fields. The rest (unit, preview bounds, rotate, flip, raise/lower) moves into the
  **⋯** button at its end.

## Fill & Stroke

At the **foot of the tool column** sits the Illustrator swatch pair: a solid square for the **fill**, a ring behind it for the **stroke**. They show what the selection is painted with — or, with nothing selected, what the **next shape you draw** will be painted with. A red slash across a square means that channel is empty.

**Click either square** to open the paint panel for it:

- **A palette of swatches**, with the palette dropdown at the top — the same palettes the top-bar colour popup offers.
- **None** — takes the fill or stroke away entirely. This is the one-click "no outline" that used to mean scrolling the Properties panel.
- **Pick** — the **eyedropper**. Click anything on the canvas and its colour lands in the channel. It reads the colour out of the *document*, so what you pick is exactly what is there; over an image (a **reference photo** you pasted in, say) it samples the pixel under the cursor, which is what makes matching a palette from a reference straightforward.
- **Swap** and **Reset** — swap fill ⇄ stroke, or go back to a black stroke with no fill.
- A full **colour picker** with a hex field and recents. It **follows the swatch you pick** — choose a colour from any palette and the saturation square, the hue slider and the hex field all move to it, so the picker is always a live readout of the current channel rather than a separate control. That includes the wide-gamut **P3** palette: those swatches are stored as `color(display-p3 …)`, and the picker shows the closest sRGB equivalent while the object keeps the true P3 colour.

**Two picker styles.** The **Square | Wheel** toggle above the picker switches between them:
the **square** (a saturation/value box with a hue slider below) and the **wheel** (a hue ring with
a shade triangle inside it). Your choice is remembered. The wheel's corners are pure white, pure
black and the full-strength hue, and they sit clear of the ring — so dragging into a corner for a
true black or white sets exactly that, without the ring catching the gesture and spinning the hue.

:::tip
**Trying lots of colours quickly?** Click swatches in the palette: each one applies to the
selection immediately, and the picker's **recents** strip keeps the last dozen you used, so going
back to one you had two tries ago is a single click. To sample from a reference, the **Pick**
eyedropper stays on after each click, with the colour previewed beside the cursor, so you can try
colour after colour; press Esc when you're done.
:::

| Key | Does |
| --- | --- |
| <kbd>X</kbd> | Switch which channel you are setting (fill ⇄ stroke) |
| <kbd>Shift</kbd>+<kbd>X</kbd> | Swap the two colours over |

<kbd>Shift</kbd>+<kbd>X</kbd> works with **nothing selected** too — there it swaps the colours the next shape will use.

:::tip
Every palette now leads with a **checkerboard swatch** — that is `transparent`. Clicking it removes the colour, so you can clear a fill or a stroke from the top-bar palette popup as well, whichever palette you are on.
:::

```js
Yappy.setPaintColor('stroke', 'transparent');   // remove the outline
Yappy.setPaintColor('fill', '#e03131');         // and paint the fill red
Yappy.getPaintColor('fill');                    // → '#e03131'
Yappy.swapFillStroke();                         // Shift+X
Yappy.resetPaint();                             // black stroke, no fill
```

## Command Palette

<kbd>Ctrl</kbd>+<kbd>K</kbd> (<kbd>⌘</kbd>+<kbd>K</kbd> on a Mac) opens a searchable list of everything Yappy can do — every tool, shape, view toggle, layer action and edit. Type a few letters, press <kbd>Enter</kbd>. It searches labels, categories and command ids, so English terms from the documentation keep working whatever language the interface is in.

### It tells you why something is unavailable

A command that can't run right now is shown **greyed, with the reason underneath** — a dimmed **Group** reads *"Select two or more objects"* — instead of being hidden, or looking clickable and then doing nothing. Reading the requirement is how you learn what an action needs; a row that has vanished teaches nothing.

### Type a value: `w 280`

Some commands take a value. Type it after the command and press <kbd>Enter</kbd>; the first row says what will happen.

| Type | What it does to the selection |
| --- | --- |
| `w 280`, `h 120` | Sets the width or height. The top left corner stays put. |
| `size 200 x 100` | Sets both |
| `x 40`, `y 0` | Moves it there, counted from the page's top left corner |
| `rotate 15` | Turns it by 15°. `rotate -15` turns it back. |
| `hatch brick` | Fills it with a material hatch: `section`, `steel`, `brick`, `herringbone`, `stone`, `concrete`, `gravel`, `sand`, `earth`, `insulation`, `foam` or `wood`. |
| `opacity 50` | Sets the opacity, in percent |
| `fill #FF6A00`, `fill orange`, `fill none` | Sets or removes the fill |
| `stroke #333`, `stroke 3`, `stroke none` | Sets the stroke's colour or width, or removes it |
| `rename Cover` | Names the object |
| `zoom 200` | Zooms the view, in percent. Needs no selection. |

Lengths are in the drawing's unit and scale, and take sums and other units, as number fields do: `w 2in + 4`, `h *2`, `w 12'6"`. Several selected objects change as one group. Each command is one undo step. Locked objects are left alone, and a message says so. The words are English in every language.

### One command, one undo

Running something from the palette is a **single undo step**, however many changes it makes internally, and the History panel names it. If a command fails part-way it puts everything back rather than leaving half an edit behind.

### Driving it from a script

Every command is addressable by id, and `Yappy.commands` is the same way in that the palette uses — so a scripted command is one named, atomic undo step too.

```
Yappy.commands.list();
// [{ id: 'action.group', label: 'Group', category: 'Actions',
//    shortcut: 'Ctrl+G', enabled: 'Select two or more objects' }, …]

Yappy.commands.run('action.group');
// → { ok: true, result } — or { ok: false, reason: 'Select two or more objects' }
```

`enabled` is `true` when a command can run, or the reason it can't — so a script can check first, or just run it and read `reason`. Ids are grouped by area (`action.group`, `tool.lasso`, `view.zoomFit`); `Yappy.commands.aliases()` maps the older flat ids (`action-group`), which all still work.

:::tip Finding an id
`Yappy.commands.list().filter(c => c.label.includes('Group'))` is the quickest way to find what something is called. `.filter(c => c.enabled !== true)` shows everything currently unavailable, and why.
:::

### Reading the undo history

```
Yappy.historyEntries();   // the timeline the History panel shows, each with its label
Yappy.undoLabel();        // name of the step Ctrl+Z would reverse, or null
Yappy.redoLabel();
```

Steps from commands are named; edits made by hand (dragging, drawing) are unnamed and show as "State n", exactly as before.

## Guided tour

On your **first visit** a short **spotlight tour** highlights the main areas — toolbar, canvas, Properties panel, and the settings/help cluster. Step through with **Next**/**Back** (or **→**/**←**), or **Skip** (**Esc**) anytime. It only auto-runs once.

:::tip
Replay it whenever you like from **Help (?) → “Take the tour”**, or from a script with `window.Yappy.startTour()`.
:::

## What's new

Click the **version number** in the bottom-right status bar to open the **What's new** popup — a running list of recent updates in plain language. A small **blue dot** appears on the version when there are changes since you last looked. The popup also has a **Reload latest** button that clears the cache and reloads the newest build (handy on iPad/iOS). Open it from a script with `window.Yappy.showWhatsNew()`.

### Getting the latest version

Yappy keeps a copy of itself on your device so it works offline, which means a new release does not arrive the instant it is published. You do not have to do anything about that:

- Yappy checks for a new version about once an hour, whenever you come back to the tab, and whenever your connection returns.
- When one is ready you get a short message, and the version number grows an **amber dot** that stays there until you take it.
- **It then updates itself the next time you step away.** Leave the tab in the background for a few minutes and Yappy quietly reloads into the new version, so you come back to it already running. It will never reload while you are looking at the page, and it will never interrupt a recording.
- Do not want to wait? **Click the version number while the amber dot is showing** and the update applies straight away.

Your drawings are saved before any update is applied, so nothing in progress is lost.

:::note
Two dots, two meanings: **blue** means there are release notes you have not read (click to read them), **amber** means a newer version of Yappy is ready to install (click to install it).
:::

:::note
**If a page says it can't load and asks you to reload**, use the button it offers. It does the same full clear as **Reload latest** — dropping the cached copy of the old build and fetching the current one. A plain browser refresh (F5) is *not* enough: Yappy keeps a copy of itself for offline use, and that copy is only replaced once the app is fully closed, which is why refreshing sometimes appeared to do nothing while closing the tab and returning fixed it. Your drawings are never affected either way — they live in local storage, not in the cached build.
:::

## Properties panel

Press **Alt+Enter** (or the sliders button in the top bar) to toggle the **Properties** panel, which docks to the right edge. It shows the controls for whatever is selected — fill, stroke, size, text, effects, animation — or, when nothing is selected, **the defaults for the drawing tool you have picked**, filtered to what that tool can actually draw. Choose the Polygon tool and *Polygon Sides* is there before you draw anything; choose Star and you get *Star Points* instead. Tools that select rather than draw — Select, Pan, Lasso, Crop — show the slide or canvas properties instead, since they create nothing to set defaults for.

:::tip
With **nothing selected** and the Select tool active, Alt+Enter opens **Canvas properties** (background, grid, texture, page size, Line Jumps for connectors) — the same thing you get from *right-click → Canvas Settings*. Clicking an empty spot on the canvas dismisses it.
:::

The panel **never opens by itself**. Picking a drawing tool leaves it exactly as you left it, so a long brainstorming session isn't interrupted by a panel sliding in on every tool switch. Open it deliberately with Alt+Enter, the sliders button, or by **right-clicking a tool group** in the toolbar (which opens the panel on that tool's defaults) — and once it's open it stays docked while you work.

Properties is a **dockable panel** like Layers, History or Swatches, so it is not stuck on the right. **The title bar is the handle** — it carries a grip (⣿) next to the panel's name, and dragging it moves the whole panel, with a finger or pen as well as a mouse. Drag it to the left or right edge to dock it there, drop it anywhere else to float it, drag the zone's inner edge to resize, and use the title-bar buttons to dock left / dock right / float / collapse to the title bar / close. Your arrangement is saved and comes back next time. The resize edge carries a small **grip** — a short vertical bar on the inner edge of the docked column; grab it and drag sideways to set the width (200–560px). The animation timeline has the matching grip on its *top* edge for height. *Duplicate* and *Delete* sit just below the title bar, with the object's properties, because they act on the selection rather than on the panel. In a dock shown **as tabs** (Pro Vector's right dock), the panel has no title bar of its own: its **tab** is the handle, and the buttons sit at the end of the tab strip — see *Workspaces* above.

## Smart toolbar

Select an object and a compact **quick-properties toolbar** floats next to it with the controls that matter for that object type — fill & stroke colour, opacity, stroke style, and (for anything that can hold text) **font & font size**, alignment, and bold/italic. It's the fastest way to restyle without opening the full Properties panel.

:::tip
The toolbar adapts to what's selected: shapes show fill/stroke/roundness + text controls; connectors show line width, type and arrowheads; text shows font, size and weight; images show filter presets. Collapse it to a tiny chip with the slider icon; toggle it in Settings.
:::

**Type an exact value on any mini-slider.** Drag the little sliders (font size, opacity, …) for a quick nudge, or **tap/click the number** beside a slider to type a precise value — press **Enter** to apply, **Esc** to cancel. Values clamp to the slider's range automatically.

## Align & distribute

Select two or more objects → the **Alignment** group in the Properties panel. Align left/centre/right and top/middle/bottom; distribute spreads three or more objects evenly.

### Groups align as one object

A group counts as a *single* object for both align and distribute: the group's bounding box is what lines up, and its members keep their internal arrangement. Selecting one group on its own therefore does nothing — there's nothing to align it against.

To align objects *inside* a group, **double-click into the group** (see below) and select the members there. Clicking a group and dragging a selection box around one both pick up the *whole* group, as in Illustrator and Figma; a partial selection — which does align its members individually — comes from shift-clicking members inside the group, or from the API.

### Align to a key object

Toggle the **crosshair** button (Properties panel, or the **Align** dock panel) to align *to the key object* — one object stays put and everything else lines up to it, instead of to the selection's bounding box. Great for snapping a row of items to one anchor.

The key object is drawn with a **thicker blue outline and a corner pip**. By default it's the last object you added to the selection; with the mode on, **click any already-selected object** to make it the key (Illustrator's gesture). Scripts can name one explicitly instead:

```
Yappy.toggleAlignToKey(true);
Yappy.alignSelectedElements('left', keyId);   // keyId stays put
```

### Align to an artboard, distribute by edges

`Yappy.toggleAlignToArtboard(true)` makes align and distribute work inside an artboard:
- the active artboard, or else the one under the selection;
- or name one: `Yappy.alignSelectedElements('center', undefined, artboardId)`.

A single object can then be aligned, and distributing moves the outer objects flush to the
artboard's edges. Align to artboard and Align to key exclude each other. In the Pro Vector
workspace the **Align** tab has buttons for both (*Align to*).

`Yappy.distributeSelectedElements('horizontal', 'start')` evens out **left edges**; `'end'`
evens out right edges and `'center'` (the default) evens out centres.

### Distribute spacing

The two **space-around** buttons distribute by *gap*, not centre: they make the edge-to-edge spacing between objects equal (first/last stay put). Type a number in the **gap** box to pack the objects with that exact pixel gap instead.

With a gap and **Align to key** on, the **key object stays put** and the others pack out from it on both sides, keeping their order. Without a key, the first (leftmost or topmost) object stays put. In the Pro Vector workspace the same controls are on the **Align** tab, with the gap in your measurement unit.

```js
Yappy.distributeSpacing('horizontal');          // equal gaps, ends fixed
Yappy.distributeSpacing('vertical', 12);        // 12px apart, first object fixed
Yappy.distributeSpacing('horizontal', 12, id);  // 12px apart, object `id` fixed
```

:::tip
Centre distribution equalizes object *centres*; spacing distribution equalizes the *gaps* — use spacing when objects are different sizes and you want even whitespace.
:::

## Working inside a group

Clicking any member of a group selects the whole group — right up until you need to touch one thing inside it. **Double-click** a grouped object to step *into* the group: a bar appears at the top of the canvas, and from then on clicks select individual members, which you can move, restyle, restack and align on their own.

- **Double-click again** to go one level deeper into a nested group.
- **Esc** (or **Up one** in the bar) steps back out one level and re-selects the group.
- Clicking **outside** the group — on other artwork or empty canvas — leaves isolation entirely.
- While inside, marquee-select and <kbd>Ctrl</kbd>+<kbd>A</kbd> are confined to that group's members.

:::tip
Text inside a group needs two double-clicks: the first enters the group, the second starts editing the text — the same as Illustrator.
:::

```
Yappy.enterGroup(elementId);   // step into the group containing this element
Yappy.isolatedGroups;          // ['group-…'] — outermost → innermost
Yappy.exitGroup();             // up one level
Yappy.exitAllGroups();         // leave entirely
```

## The object tree — every object on a layer

The Layers panel is **movable**, like every other dock panel: grab its title bar (the grip ⣿ beside the word *Layers*) and drag. Drop it near the left or right edge to dock it into that column, or anywhere else to leave it floating over the canvas; the title-bar buttons do the same thing in one click. Wherever you leave it is remembered, and a floating panel is always pulled back into view if the window gets smaller, so it can never end up somewhere you cannot reach it.

Open the **Layers** panel and click the **box icon** on a layer row to list the objects on it. The list reads top-of-stack first, exactly like the artwork, and groups appear as one row you can expand.

- **Click a row** to select that object — including one object inside a group, without entering the group. Shift/Ctrl-click adds to the selection.
- **Eye** hides an object. A hidden object isn't drawn, can't be clicked or marquee-selected, and is left out of *every* export (PNG, SVG, PDF, PPTX, the HTML player) and the minimap.
- **Padlock** locks it against selection and editing, the same as Object ▸ Lock.
- **Double-click the name** to rename it. Objects start with a derived label — their own text, or their type ("Rectangle", "Path") — so most never need naming.
- **Groups rename the same way.** Double-click a group row and give it a real name — "Front panel", "Logo lockup" — instead of the default *Group (4)*. Nested groups are named independently, so an inner "Cap" can sit inside an outer "Bottle". Clear the name (empty it) and the row goes back to showing the member count.
- **Drag a row** to restack it; drop on the upper half of a row to go in front of it, the lower half to go behind. Dragging a group moves the whole group.

:::note
**Where a group's name lives.** A group isn't an object — it's an id its members share — so its name is stored on the members themselves. In practice that means the name travels with the artwork: it survives saving, undo, duplicating the group, and copy-pasting it into another drawing. **Ungrouping discards it** (there is no longer a group to name), so re-grouping gives you a fresh *Group (n)* to name again.
:::

:::tip
A renamed object keeps its *id*. The name is a label for you; the id is what scripts address (you can edit it under **GENERAL** in the Properties panel). Hiding is not deleting — hidden objects are saved with the document, and `Yappy.showAllElements()` brings everything back.
:::

**What an id looks like.** A new object gets an id such as `rect-7.k3f`: a short type, a number, and a three-character tag that changes each time you open YappyDraw. The tag keeps ids unique when two tabs or two people add objects to the same drawing. Objects in older drawings keep the ids they have (`rect-7`). In a script, use the id a create method returns, or rename the object to an id of your own; don't build ids like `rect-1` by counting.

```
Yappy.setElementsVisible([id], false);  // hide (accepts group ids too)
Yappy.toggleElementVisible(id);
Yappy.showAllElements();
Yappy.setElementName(id, 'Hero banner');   // '' clears it
Yappy.elementLabel(id);                    // what the tree shows
Yappy.moveElementsNextTo([id], targetId, 'above');

const gid = Yappy.getElement(id).groupIds.at(-1);  // outermost group of an object
Yappy.setGroupName(gid, 'Front panel');    // '' clears it → back to "Group (n)"
Yappy.getGroupName(gid);
```

### Working with layers themselves

The rows above the object lists are the **layers**. A layer is a container with its own
visibility, lock, opacity, **blend mode**, background and colour tag; the artwork on it stacks as a unit.

**Blend** (under Opacity) sets a blend mode for the whole layer, typically a paper or grain
texture on *Multiply* or *Overlay* above the artwork. It applies to every object on the layer that
doesn't set its own Blend Mode, and exports to PNG/JPG as shown. One difference from Photoshop:
objects on the *same* blended layer also blend with each other where they overlap. For a texture
layer that makes no difference. `Yappy.setLayerBlendMode(layerId, 'multiply')`.

- **Click a layer row** to make it active — that is where the next thing you draw lands.
  **<kbd>Shift</kbd>-click** selects a whole **range** of layers, **<kbd>Ctrl</kbd>/<kbd>⌘</kbd>-click**
  toggles one in and out. With more than one selected, the header grows *Group* and *Delete*
  buttons that act on all of them.
- **Selecting artwork on the canvas makes its layer active**, and the panel scrolls that row into
  view — so on a long list you can always see which layer you are working on. If the layer is
  inside a collapsed group, the group opens so the row is visible.
- **The + button adds a layer directly above the active one, inside the same group**, rather than
  at the very top of the stack. Adding a layer while you are working inside a group keeps it in
  that group, and adding one while the *group itself* is active puts it inside that group, at the
  top. The panel and the canvas always agree on the order.
- **Duplicating a group** copies everything inside it — nested layers, their artwork, clipping
  masks and the groups within that artwork — as an independent copy stacked directly above the
  original. It counts toward the layer limit (20), so a group of 12 layers can't be duplicated
  once there are more than 8 others.
- **Deleting a layer that has contents asks first**, and that includes a group whose artwork is
  on its child layers. You get three choices: **Delete everything** removes the layer and all it
  contains; **Keep contents** deletes only the layer or group, lifts the layers that were inside it
  up a level, and moves its own objects onto another layer that still exists; **Cancel** (or <kbd>Esc</kbd>) leaves everything as it was. Selecting a
  group and its children together asks once.
- **Drag the grip** (⋮⋮) at the left of a row to restack. This works with a mouse, a trackpad **and a
  stylus** — the handle claims the gesture so a pen drag isn't mistaken for a scroll, and it has a
  pen-sized target. Hold the pen near the top or bottom edge of the list and it scrolls for you.
  In Groups mode, drop on **Move to Top Level** to take a layer out of its group.
- **A locked layer only blocks editing.** Panning (the Hand tool, or holding <kbd>Space</kbd>) and
  zooming always work, whatever is locked.

:::tip
Layer lock and object lock are separate. The padlock on a layer row locks everything on that
layer at once; <kbd>Ctrl+Shift+L</kbd> locks the selected *objects*.
:::

```
Y.getLayers();                       // bottom of the stack first; groups have isGroup, children parentId
const g = Y.createLayerGroup('Face');
const eyes = Y.addLayer('Eyes', g);  // inside the group
const copy = Y.duplicateLayer(g);    // the group and everything in it
await Y.deleteLayer(copy, 'keep');   // 'keep' | 'delete'; omit to ask the user
```

## Arrange — stacking order

Right-click → **Arrange**, the arrow buttons in the Properties panel, or the keyboard:

| Action | Shortcut |
| --- | --- |
| Bring Forward (one step) | <kbd>Ctrl</kbd>+<kbd>]</kbd> |
| Send Backward (one step) | <kbd>Ctrl</kbd>+<kbd>[</kbd> |
| Bring to Front | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>]</kbd> |
| Send to Back | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>[</kbd> |

These match Illustrator and Figma. A multi-selection moves as one **block** — the selected objects keep their order relative to each other and the whole move is a single undo. One press also steps over an entire **group** rather than one member at a time.

:::tip
Stacking is per **layer**: paint order is layer order first, then position within the layer. Stepping forward moves an object past its neighbours *on its own layer* — to put it above artwork on a higher layer, move the object to that layer (or reorder the layers with <kbd>Alt</kbd>+<kbd>[</kbd> / <kbd>]</kbd>).
:::

### Grid — styles, spacing, rotation, axes

With nothing selected, open **Canvas properties** (<kbd>Alt</kbd>+<kbd>Enter</kbd>, or right-click → *Canvas Settings*) and scroll to **Grid & Guides**. <kbd>Ctrl</kbd>+<kbd>'</kbd> (or <kbd>Shift</kbd>+<kbd>'</kbd>) shows and hides the grid, and <kbd>Shift</kbd>+<kbd>;</kbd> turns Snap to Grid on and off.

:::note
**The grid is not the canvas texture.** The *Line Grid*, *Graph Paper* and *Dot Grid* chips under **Canvas Theme** are paper backgrounds. They always sit behind your artwork and nothing snaps to them. The grid described here is the one you can snap to, rotate, and draw on top of your artwork.
:::

The grid has four styles, set with the buttons in Grid & Guides or from the Command Palette ("Grid Style: …"):

| Style | What you get |
| --- | --- |
| **Lines** | The square grid. |
| **Dots** | The same square grid, marked at the intersections only. |
| **Diagonal** | A 45° cross-hatch, for laying out angled construction. |
| **Isometric** | 30° lines both ways plus verticals — boxes, 3/4 views, and character construction. |

| Setting | What it does |
| --- | --- |
| **Spacing** + unit | The distance between lines, in **px, mm, cm or in** (96 px = 1 in). Switching the unit only changes how the number is shown, not the grid. |
| **Major line every** | Draws every Nth line stronger, like graph paper. Set it to 0 or 1 to draw every line the same. |
| **Rotation** | Turns the whole grid (−90° to 90° on the slider; type any angle). Snapping follows the rotation. |
| **Colour / Opacity** | How the lines look. |
| **Draw above objects** | Draws the grid over your artwork instead of behind it, so you can line things up against it on a filled shape. Selection handles still draw on top. |
| **Show axes** | Two lines through the **origin**, along the grid's own directions, in their own colour. They work with every style and show even while the grid itself is hidden. |
| **Origin X / Y** | Where the grid lines and axes cross. The grid is anchored there, so moving the origin shifts every line. *Reset origin & rotation* puts both back to 0. From the Command Palette, **Set Grid Origin to Selection** moves the origin to the centre of the selected objects. |

**Snapping follows the lines you can see.** On angled and rotated grids, **Snap to Grid** puts points on the *intersections of the drawn lines*, not on square coordinates. A slanted grid that still snapped to squares would drop every point between the lines. Moving an object snaps it by whole cells along the grid's directions, so it stays on the lines it started on.

**Alt+Q turns all snapping off, and on again.** Press <kbd>Alt</kbd>+<kbd>Q</kbd> to switch off
both **Snap to Grid** and **Smart Snapping** (snapping to other shapes, guides and points) at
once, for free placement. Press it again and exactly the ones that were on come back. A message
says which way it went. It is also in the Command Palette as *Snapping On/Off*. To skip snapping
for a single drag, hold <kbd>Shift</kbd> instead.

:::tip
Zoom out far enough and the grid thins out: it draws only the major lines first, then every second one, so it stays a grid instead of turning into a grey wash. That only affects what's *drawn*. Snapping always uses the full spacing, so a point placed while zoomed out is still exactly on the grid at 100%.
:::

For **perspective** drawing (1-, 2- or 3-point, with wall and floor planes), use the **Perspective grid…** button at the bottom of Grid & Guides. It's the same Perspective Grid as in the Vector Tools palette; see the Illustrator tools doc.

```
Y.setGridStyle('isometric');   // 'lines' | 'dots' | 'diagonal' | 'isometric'
Y.updateGridSettings({ enabled: true, snapToGrid: true, gridSize: 40 });
Y.setGridSpacing(5, 'mm');     // spacing in a unit (also sets the panel's unit)
Y.setGridRotation(15);         // degrees; snapping follows
Y.toggleSnapping();            // Alt+Q: all snapping off / back on; returns true when on
Y.setGridOrigin(400, 300);     // world px; Y.setGridOrigin() = centre of the selection
Y.updateGridSettings({ majorEvery: 5, onTop: true, showAxes: true, axisColor: '#b14cff' });
Y.snapPointToGrid(123, 45);    // where a drag would land → { x, y }
Y.gridStyles;                  // the list, with labels
```

### Moving objects between layers

Select the artwork, then right-click → **Move to Layer** and pick the destination. It works on a whole selection at once, and a tick marks the layer the selection is already on (or every such layer, when a mixed selection spans several). Group layers are containers rather than places artwork lives, so they aren’t offered, and neither are locked layers — for the same reason you can’t draw into one. The entry is hidden entirely when there is nowhere else to move to.

To move a **layer itself** up or down the stack, drag it by the grip (<b>⋮⋮</b>) at the left of its row in the Layers panel, or press <kbd>Alt</kbd>+<kbd>[</kbd> / <kbd>Alt</kbd>+<kbd>]</kbd> to move the active layer. Only the grip starts a reorder — dragging the row body sideways is the swipe gesture that reveals the lock/duplicate/delete tray instead.

While you drag, a preview of the layer follows your pointer so you can see what you picked up, and a line shows where it will land: drop on the **upper half** of a row to insert above it, the **lower half** to insert below. With **Groups** enabled, a group row has a third zone — its outer quarters insert beside the group, while holding over its middle drops the layer *inside* it, shown as a dashed outline instead of a line. Release anywhere that isn't a row and the drag is simply cancelled.

Layer order decides what covers what on the canvas, which shape you select when several overlap, and the order layers are drawn in exports, animation and slide builds — all of which follow the panel.

## Rasterize — vector to bitmap

Right-click → **Rasterize** (or the command palette) converts the selected artwork into a single image element. The bitmap takes the selection's place: same layer, same slot in the stacking order, so nothing jumps in front of or behind its neighbours. Rotation, opacity and effects are baked into the pixels.

- **1× / 2× / 4×** — pixels per canvas unit. 2× is the retina-friendly default; 4× is for print-scale zoom.
- **Rasterize on White** — flattens onto an opaque white backdrop instead of keeping transparency.
- **Rasterize a Copy** — keeps the vectors and drops the bitmap directly on top, so you can go back.

Only the selected objects are drawn — overlapping neighbours are never baked in. Rasterizing a whole group produces one ungrouped image; rasterizing *part* of a group leaves the image inside that group.

```
const id = await Yappy.rasterize();                      // selection, 2x, transparent
await Yappy.rasterize([a, b], { scale: 4 });             // print-scale
await Yappy.rasterize(undefined, { keepSource: true });  // keep the vectors
```

:::tip
Rasterizing is one-way — the vectors are gone once you convert (undo aside), so use **Rasterize a Copy** if you might still need to edit the original. Very large selections are capped at 16384px on the longest edge.
:::

## Transform — numeric position, size & rotation

Select a single object → the **Transform** group in the Properties panel shows editable **X**/**Y** (position), **W**/**H** (size), and **∠** (rotation, in degrees). In a document with pages, X and Y count from the top left corner of the page the object is on, so an object at the same place on two pages reads the same. Position and size are in your measurement unit, at the drawing scale. Type a value and press **Enter** (or click away) to apply — each edit is a single undo step, and the fields track the object live as you drag or rotate it on canvas. Resizing rescales the object's geometry (pen points, path anchors, text size) exactly like a handle drag. A line drawn right-to-left (or bottom-to-top) keeps its direction when you type a new width or height — it grows from where it starts, instead of flipping to the other side.

```
Yappy.setElementTransform(id, { x: 120, y: 80 });      // move (scripts count from the canvas's origin, not the page's corner)
Yappy.setElementTransform(id, { width: 240, height: 160 }); // resize
Yappy.setElementTransform(id, { angle: Math.PI / 4 });      // rotate 45° (radians)
```

### Duplicate (Ctrl+D), and smart duplicate

<kbd>Ctrl</kbd>+<kbd>D</kbd> (or right-click → **Duplicate**) copies the selection and selects
the copy, 20 screen pixels down and to the right. Groups are copied as new groups, and
connectors between copied shapes are copied with them. It is one undo step.

It is **smart**: move the copy where you want the next one, and the next
<kbd>Ctrl</kbd>+<kbd>D</kbd> puts a new copy the same distance further on. Duplicate a shape,
drag the copy 150 px to the right, then press <kbd>Ctrl</kbd>+<kbd>D</kbd> three more times for
a row of five, evenly spaced.

- It repeats the offset while the selection is the last copy (or copies) and each copy is the
  same distance from its original. Select something else and it starts again from 20 px.
- To repeat a move without copying, use **Repeat** (<kbd>Ctrl</kbd>+<kbd>R</kbd>, below).
- Scripting: `Yappy.duplicateSelection()` returns the new ids.

### Right-drag: Move Here, Copy Here, Cancel

Drag a shape with the **right** mouse button (Select tool) and it follows the pointer as usual.
When you let go, a small menu asks what to do:

- **Move Here** keeps the move.
- **Copy Here** puts the shape back and drops a **copy** where you let go. Groups stay groups,
  and connectors between copied shapes are copied with them. The copy is selected, and
  <kbd>Ctrl</kbd>+<kbd>D</kbd> or **Transform Again** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd>)
  makes another copy the same distance further on.
- **Cancel**, <kbd>Esc</kbd> or a click away from the menu puts the shape back. Nothing is added
  to the undo history.

A right-click that doesn't drag still opens the usual menu. This is for the mouse; on a tablet,
a long press opens the usual menu.

### Repeat the last change (Ctrl+R)

**Repeat** (<kbd>Ctrl</kbd>+<kbd>R</kbd>) does your last change again, to whatever is selected
now. Move a shape 40 px to the right, click another shape and press <kbd>Ctrl</kbd>+<kbd>R</kbd>:
it moves 40 px to the right too. It repeats the last of these:

| Last change | What Repeat does to the selection |
| --- | --- |
| A move: a drag, an arrow-key nudge | Moves it by the same distance and direction. |
| A turn: the rotate handle, or Pro Vector's <kbd>[</kbd> <kbd>]</kbd> keys | Turns it by the same angle about its centre. |
| A resize: one of the eight box handles, or Pro Vector's <kbd>,</kbd> <kbd>.</kbd> keys | Scales it by the same factor, from the same side (drag the right handle, and the left edge stays put). |
| A style change: fill, stroke, width, font, opacity… | Gives it the same change. |

- Each press is one undo step, so you can press it several times and undo them one by one.
- It changes the selection itself. To make a moved **copy** each time, use **Transform Again**
  (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd>).
- With nothing selected, <kbd>Ctrl</kbd>+<kbd>R</kbd> stays the browser's Reload. If there is
  nothing to repeat yet, a message says so.
- It is also in the Command Palette and in the right-click menu (**Repeat & Mirror → Repeat Last
  Action**). Editing anchors with the Node tool is not repeated.
- Scripting: `Yappy.repeatLastAction()`.

### Size while you drag

Drag any of the eight resize handles and a **W × H chip** appears just under the object, updating live and reading in your chosen measurement unit. It follows a rotated object's own frame, and it exists only for the duration of the drag — so there is nothing to turn on and nothing sitting on your artwork the rest of the time.

### The dimension badge

If you want those numbers *permanently* while something is selected — plus position and rotation, which the drag chip doesn't show — there is also a badge that follows the selection and reads its live **W × H**, position and rotation. It is handy while resizing but in the way the rest of the time, since it sits right under the object on top of your artwork, so it is **off by default** (and it replaces the drag chip when on, rather than stacking with it). Turn it on with the **Proportions** button in the top bar (next to Settings and Properties), or from *Menu → Panels → Show Dimensions* on a phone. The choice sticks between sessions. It reads in your chosen measurement unit, and hides itself in presentation mode and while the Measure tool is active.

```
Yappy.setShowDimensions(true);    // show the badge
Yappy.toggleShowDimensions();     // flip it, returns the new state
Yappy.getShowDimensions();        // -> boolean
```

:::tip
Not the same as **Measure**/`addDimension()`, which places a *permanent* annotation on the canvas, or `setExportIncludeDimensions()`, which bakes those annotations into an export.
:::

## Custom stroke dashes

Beyond the **Stroke Style** preset (solid / dashed / dotted), the **Stroke Dash** group lets you type *any* dash pattern — a comma- or space-separated list of on/off pixel lengths. `12, 4` is a simple dash; ` 12, 5, 2, 5` is a dash-dot. A live preview shows exactly what renders, and quick chips (Dash / Dot / Dash-dot / Long) fill common patterns. **Clear** reverts to the Stroke Style preset. Custom dashes render in both draw styles and export to SVG as ` stroke-dasharray`.

```
Yappy.setStrokeDash([12, 4, 3, 4]);   // dash-dot on the selection
Yappy.setStrokeDash([], ids);         // clear (revert to the Stroke Style preset)
```

:::tip
Appearance-stack strokes (Appearance panel) have their own compact *dash* field, so each stacked stroke can carry a different custom pattern.
:::

## Rulers & guides

**Show them with <kbd>Alt</kbd>+<kbd>R</kbd>** — or ☰ → **View** → **Rulers & Guides** (a tick shows when they're on), or the Command Palette (<kbd>Ctrl</kbd>+<kbd>K</kbd>) → *Toggle Rulers & Guides*. Two strips appear along the **top** and **left** edges of the canvas, plus a small corner box. While the **Pages** or **Slides** panel is open they start beside it. The setting is remembered per browser, so they come back next time you open Yappy.

### Reading the rulers

The top strip measures **X**, the left strip measures **Y**. Tick spacing follows the zoom automatically — it picks a round **1 / 2 / 5 × 10ⁿ** step so major ticks stay roughly evenly spaced and the labels stay readable whether you're at 10% or 800%. In a design document or a presentation, **zero is the top left corner of the page** you are working on: the selection's page, or the current page when nothing is selected. On an infinite canvas, zero is the canvas's own origin. Rulers read the **un-rotated** grid — they're always axis-aligned.

The numbers are in your **measurement unit**, at the **drawing scale** (the current page's, if it has its own), and the marks fall on round values of it. Both are in Settings; see *Drawing scale* under Illustrator Tools.

### Pulling out guides

**Drag down off the top ruler** to pull out a **horizontal** guide; **drag right off the left ruler** for a **vertical** one. The guide follows your pointer and drops where you release. Afterwards, with the **selection tool**, **drag any guide** to move it — hovering one shows a move cursor, and its tooltip reports its exact position (`X = …` / `Y = …`). With any other tool a press on a guide goes through to the canvas, so you can start a shape right on it. A selected object's handle that sits on a guide is still the handle: drag it to resize.

To remove a guide, **double-click it**, or **drag it back onto the ruler** it came from. To clear the lot at once, use the Command Palette (<kbd>Ctrl</kbd>+<kbd>K</kbd>) → *Clear All Guides*.

### Selecting several guides at once

**Click a guide** to select it — it turns pink and thickens. **Shift** (or <kbd>Ctrl</kbd>/<kbd>⌘</kbd>) **+click** adds or removes guides from that selection, and <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>A</kbd> selects *every* guide. Clicking anywhere else clears the selection, as does <kbd>Esc</kbd>.

With a selection live you can manage the whole set together:

- **Drag** any selected guide and the entire selection moves with it. Guides slide along their *own* axis, so a mixed horizontal/vertical set keeps its shape.
- **Arrow keys** nudge the selection by 1px — hold <kbd>Shift</kbd> for 10px.
- <kbd>Delete</kbd> / <kbd>Backspace</kbd> removes every selected guide at once.

Finished with a layout? **Lock guides** (<kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>;</kbd>, the Grid & Guides panel, or *Lock / Unlock Guides* in the Command Palette) freezes them. Locked guides still draw, but they can't be dragged, selected, or deleted by accident.

**Hide them with <kbd>Ctrl</kbd>+<kbd>;</kbd>** (<kbd>⌘</kbd>+<kbd>;</kbd> on a Mac), the same key as Illustrator. Press it again to bring them back. Guides draw with the rulers, so showing guides while the rulers are off turns the rulers on too.

### Rows & Columns — layout guides

**Grid & Guides → Rows & Columns…** (or the Command Palette: *Rows & Columns Layout Guides…*) turns a layout grid into guides, like Affinity's Margins & Guides or Illustrator's Split into Grid → Add Guides.

1. Pick what to divide. Select an object to use its bounding box. With nothing selected, Yappy uses the **active artboard**, or the current **page** in a slide or design document. On a bare infinite canvas with nothing selected, it uses the visible area. The dialog says which one it picked.
2. Set the **Columns** and **Rows** counts and the **Gutter** between them, then the **Margins**. Untick *Same on all sides* to set each margin separately. Lengths use the grid's unit.
3. The cells preview on the canvas, shaded pink, while you tune them. **Add guides** puts a guide at both edges of every column and row. Tick *Replace existing guides* to clear the old ones first.

The result is ordinary guides: they move, lock, hide, snap and save like any other.

### Turning shapes into guides

Select one or more shapes → Command Palette (<kbd>Ctrl</kbd>+<kbd>K</kbd>) → *Convert Shapes to Guides*. Each shape drops a horizontal *and* a vertical guide at every edge of its bounding box, then the shape itself is removed — so a rectangle becomes a four-line frame you can lay out against. This is Illustrator's <kbd>⌘5</kbd>; pair it with *Split Into Grid* to build a whole guide scaffold in two commands (see the Effects doc).

:::tip
**Guides snap in every tool, and save.** While **Smart snapping** is on (Grid & Guides, or <kbd>Alt</kbd>+<kbd>Q</kbd>), a guide within a few pixels pulls:

- a **moved** object's edges and centre;
- a **new shape's** corners and a **line's or arrow's** ends, as you draw them;
- **Pen** clicks, the **3-point** tool's points and **Node-tool** anchors;
- the edge a **resize handle** moves (a corner can land on two guides at once).

Near two guides, a point lands on their crossing. Near one, it lands where the guide crosses a shape's outline if that is in reach, else straight onto the guide, keeping the pointer's other coordinate (on the grid, with Snap to Grid on a square grid). A point of another shape in reach (a node, crossing, centre or midpoint) wins over a guide, and a guide wins over the bare outline. A filled dot labelled *guide* shows the snap, and the guide lights up. Guides are saved with the document. Hidden guides don't snap.

**Known limitations:** guides are always horizontal or vertical; they don't rotate with a rotated grid. Resizing a rotated object, or a corner with <kbd>Shift</kbd> held (proportional), does not snap to guides; side handles do. Freehand strokes do not snap.
:::

```
const Y = window.Yappy;

Y.toggleRulers();            // flip the rulers + guide system
Y.toggleRulers(true);        // force them on

const id = Y.addGuide('h', 200);  // horizontal guide at world y = 200
Y.addGuide('v', 120);             // vertical guide at world x = 120
Y.updateGuide(id, 260);           // move it
Y.removeGuide(id);                // drop that one
Y.clearGuides();                  // drop them all

// Working with several guides at once
Y.listGuides();                   // [{ id, axis, pos }, …]
Y.selectGuides([id1, id2]);       // replace the selection
Y.selectGuide(id3, true);         // Shift+click: toggle into the selection
Y.selectAllGuides();              // Ctrl/Cmd+Shift+A
Y.getSelectedGuides();            // ids of the selected guides
Y.moveSelectedGuides(40, 0);      // v-guides take dx, h-guides take dy
Y.removeSelectedGuides();         // delete them; returns how many went
Y.clearGuideSelection();          // Esc
Y.toggleGuidesLocked(true);       // freeze them in place
Y.toggleGuidesVisible(false);     // Ctrl+; — hide (hidden guides don't snap)

// Rows & Columns layout guides (world px). Target: the selection, else the active
// artboard, else the current page — or pass opts.rect.
Y.addLayoutGuides({ columns: 12, rows: 1, gutterX: 20, marginLeft: 40, marginRight: 40 });
Y.addLayoutGuides({ columns: 3, rows: 4, gutterX: 16, gutterY: 16 },
                  { rect: { x: 0, y: 0, width: 1080, height: 1350 }, replace: true });
Y.openLayoutGuidesDialog();
```

## Measure tool

Turn it on from ☰ → Panels → **Measure Tool** (or `Yappy.toggleMeasure()`), then **drag** anywhere on the canvas to lay down a measuring line. A readout shows the **length** (in your measurement unit, at the drawing scale) and the **angle** from horizontal. The line stays until your next drag; press **Esc** to exit. With one shape selected and no line drawn, it shows the shape's size, area and perimeter, measured on its real outline. For measurements that stay on the drawing, use the **Dimension tool** (see Illustrator Tools).

## Blend

Select exactly **two** objects, then right-click → **Blend** → choose a step count (2–16). Yappy creates that many in-between copies, smoothly interpolating **position, size, rotation, colour, opacity and stroke width** from the first object to the second — a graduated chain (e.g. a small red circle blending into a large blue one).

:::tip
The blend uses the first object's shape for the steps (it grows/recolours toward the second), so it's ideal for graduated copies along a line. `Yappy.blend(steps)`.
:::

### Smooth Morph blend

Right-click two shapes → **Blend ▸ Smooth Morph** to interpolate their *outlines* point-for-point — so a circle actually **morphs into a star** (not just grows/recolours). Each step is a new editable **path**; colours blend too. `Yappy.blendMorph(steps)`. Great for shape-transition sequences and logo/letter morphs.

### Blend along a spine

Select **two objects plus a path or line** (the spine), then right-click → **Blend Along Spine** → step count. The in-between copies are distributed *along the path* (evenly by arc length) and auto-rotated to follow its tangent — Illustrator's *Blend + Replace Spine*. Great for beads-on-a-string, ribbons, and text/shape trails that curve. `Yappy.blendAlongPath(steps, orient)`.

:::tip
The steps interpolate size / colour / rotation / opacity between the two ends (using the first object's shape). Draw the spine with the Pen, Line, or Pencil, then select all three.
:::

## Teaching mode

For running a session in front of a room. The **graduation-cap button** in the top bar (or
*Menu → Panels → Teaching Mode*) strips the app back to the tools people actually draw with —
select, pen, line, arrow, rectangle, diamond, circle, text, image, eraser — and takes the
professional vector surface off the screen:

- **Vector Tools**, **Shape Builder** and the **Pathfinder** strip disappear from the top bar
  and the menu, and their right-click entries go with them.
- The **Pen / path tool** and the **dimension badge** are hidden.
- The shape libraries (UML, BPMN, wireframe, cloud) are off, so the toolbar stays one short row.

The tools are genuinely switched off, not just hidden — their keyboard shortcuts (<kbd>P</kbd>
for the Pen, <kbd>Shift</kbd>+<kbd>M</kbd> for Shape Builder) do nothing while the mode is on
and say so, rather than dropping you into a tool with no visible way back out.

:::tip
It's safe to flip mid-session. Turning the mode off restores your Dimensions and Pathfinder
settings exactly as they were, and the mode survives a reload — so a browser refresh in front
of the class doesn't dump you back into the full tool set.
:::

Scripting: `Yappy.setTeachingMode(true)`, `Yappy.getTeachingMode()`, `Yappy.toggleTeachingMode()`.

## Dev Mode

**Settings ▸ General ▸ Dev Mode** shows the parts of Yappy that are still being built. It is
**off by default**, so an unfinished tool never sits in the menu getting in the way of everyday
drawing — and on by choice, if you want to try things early.

Today it reveals:

- **Menu → Game** — the whole Arcade group: *New Game*, *My Games*, *Build*, *Node Graph*,
  *Blueprint*, *Play* and *Code* (see the **Arcade** doc).
- **Edit Behaviors (Game)…** in the right-click menu of a single selected object.
- **Doodles**: **Doodle Generator…** in the main menu and the command palette, *Insert →
  Doodle…* on the canvas right-click menu, and **Edit Doodle…** when a doodle is selected (see
  the **Doodles** doc).

More work-in-progress features will appear behind this switch as they are built, so it is worth
checking after an update.

:::tip
Only the *entry points* are hidden. A document that already contains a game still holds its
behaviors and script with Dev Mode off, exports normally, and the `Yappy.*` game APIs keep
working — turning the switch back on shows the builder again with nothing lost.
:::

Like Teaching mode it is a **per-browser preference**: remembered across reloads, and never read
from a document, so opening a file someone sent you cannot turn unfinished features on for you.

Scripting: `Yappy.setDevMode(true)`, `Yappy.getDevMode()`, `Yappy.toggleDevMode()`.

## Paste & drop

<kbd>Ctrl</kbd>+<kbd>V</kbd> pastes whatever the clipboard holds — copied Yappy objects,
an image, or plain text (which becomes a text element). Dragging image or **SVG** files
onto the canvas drops them where the pointer is; SVGs come in as editable vector paths
rather than a picture.

Anything that arrives this way lands **selected, with the Select tool armed** — even if you
were mid-sketch with a brush or shape tool. A pasted object is something to place, so you get
its handles straight away and can drag, resize or restyle it without reaching for the toolbar.
The Lasso keeps its place, since it already selects.

## History panel

Open it with **Alt+H** (or Menu → Panels → **History Panel**) to see the document's timeline — past states, the current state, and any redoable future states. **Click any row** to jump straight to that point (it undoes/redoes the difference for you). Each row is named after the edit that made it — **Group**, **Delete** — (a few older actions still show **State 7**) and shows its object count; the current state is highlighted and future states are dimmed. Undo and redo also put back the selection you had at that point, so you keep your place.

:::tip
A faster way to scrub than tapping Undo/Redo repeatedly — jump back several steps, inspect, and jump forward again in one click.

Selecting things is not an edit: clicking a shape (or clicking it without moving it) adds no undo
step, so <kbd>Ctrl</kbd>+<kbd>Z</kbd> always undoes your last real change, and clicking after an
undo keeps your Redo.
:::

### How many steps are kept

**50** by default. Change it in **Settings → Pen & Input → Undo History Depth**, anywhere from
**10 to 500** steps.

Each step keeps only what it changed: moving one shape stores that one shape, before and after,
not a copy of the whole drawing. So deep history is cheap for everyday edits. A step that changes
a lot at once (a big paste, Select All and recolour) keeps all of it, so many such steps on a
heavy document still add up. Raise the limit if you work in long stretches and want deeper
cover; lower it if you are on a modest machine.

The change takes effect **immediately**, not at the next reload: the history is trimmed to the
new limit on your next action, so lowering it discards the oldest steps straight away. The
setting is remembered per browser and is not stored in the drawing — opening someone else's
file will not change it.

Scripting: `Yappy.setHistoryDepth(200)` and `Yappy.getHistoryDepth()`. Values outside 10–500 are
clamped to the nearest end rather than rejected.

If undo ever restores the wrong thing, `Yappy.setHistoryEngine('snapshot')` switches to the
previous undo engine, which copies the whole drawing at every step (it clears the undo history,
and is remembered in this browser). `Yappy.setHistoryEngine('diff')` switches back. Please report
what happened, so it can be fixed.

## Saving to My Drawings

**Every drawing you work on is kept in My Drawings by itself.** This is the library in your browser. A drawing appears there a moment after your first change and is brought up to date about every 10 seconds while you draw, and when you leave the tab. A file or template you only open is not added until you change it.

<kbd>Ctrl</kbd>+<kbd>S</kbd> saves at once. The first time, it asks for a **name**; until then the drawing is listed as *Untitled*.

Open the library with **Menu → My Drawings…**. It fills the page:

- **Click** a drawing to open it.
- **Search** by name, in all folders at once. It finds drawings and folders, and shows where each one is. <kbd>Enter</kbd> opens the first match.
- **Sort** by *Last changed* or *Name*.
- **Rename**, **duplicate** or **delete** with the buttons on the drawing.

**To keep drawings together, use folders.** Press **New folder**, type a name and press <kbd>Enter</kbd>. Drag a drawing onto the folder, or select several and choose **Move to…**. Click a folder to open it. The path at the top of the page, such as *My Drawings › Clients › 2027*, takes you back to any folder on the way, and you can drop things on it too. A drawing you start, duplicate or save for the first time while a folder is open goes into that folder.

**Folders can hold folders**, as deep as you like: open a folder and press **New folder**. To move a folder with everything in it, drag it onto another one, or use the **Move folder to…** button on it. The number on a folder counts the drawings in it and in the folders inside it. **Deleting a folder never deletes drawings:** what was in it moves up one level.

**To select several drawings**, point at one and tick its box (on a touch screen the boxes are always there), then click the others:

- <kbd>Ctrl</kbd>+click a drawing, or press <kbd>Space</kbd> on it, selects it too. <kbd>Shift</kbd>+click selects everything in between.
- <kbd>Ctrl</kbd>+<kbd>A</kbd> or **Select all** selects every drawing in the folder, the search result or the bin.
- **Move to…**, **Back up** and **Delete** (or the <kbd>Delete</kbd> key) act on all of them. In the bin there are **Restore** and **Delete forever**.
- **Done** or <kbd>Esc</kbd> ends it.

Moving and deleting can be undone with **Undo** in the message that appears.

**A deleted drawing goes to the bin.** Press **Undo** in the message that appears, or open **Bin** at the top of the page later and press **Restore**. It goes back into the folder it was in. After 30 days it is deleted for good. **Delete forever** and **Empty bin** do that at once. Drawings in the bin still take up storage.

**To back up everything**, press **Back up all** at the bottom of the page. You get one zip file with every drawing, except the ones in the bin. It remembers which folder each is in. To bring them back, or to move them to another browser or computer, press **Restore backup…** and choose that file. Nothing is replaced: a drawing that is already there unchanged is skipped, and one you have changed since stays, with the backed-up one added beside it. Each drawing inside the zip is a normal `.yappy` file, so you can also unzip it and open just one.

**Starting or opening something else keeps the drawing you have open.** This covers a new drawing, another drawing, a file, a template, a cloud drawing and pasted JSON. You are only asked what to do if the browser could not save it.

**To go back to an earlier state**, undo, or use **Menu → Version History…**: the saved drawing follows your changes, experiments included. Clearing the whole canvas does not clear the saved drawing.

**The same drawing in two tabs:** if both change it, the second is saved as a *copy*, so neither replaces the other.

:::tip
My Drawings lives in this browser's storage, and browsers can clear that. Use **Back up all** now and then. For one drawing, use **Export / Save…** (<kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>S</kbd>) to write a ` .yappy` file, or save to the cloud.
:::

From a script:

```js
const zip = await Yappy.backupDrawings();            // a Blob with every saved drawing; or backupDrawings([id, id])
await Yappy.restoreDrawingsBackup(zip);              // { added, already, failed }

await Yappy.deleteDrawing(id);                       // moves it to the bin
const bin = await Yappy.listDeletedDrawings();       // each has `deletedAt`
await Yappy.restoreDrawing(bin[0].id);
await Yappy.emptyBin();                              // for good; or emptyBin([id])

const clients = await Yappy.createDrawingFolder('Clients'); // { id, name, parent? }; the one there is, if the name is taken
const folder = await Yappy.createDrawingFolder('2027', clients.id); // inside Clients
await Yappy.moveDrawingFolder(folder.id, null);      // to the top; false if it can't go there
await Yappy.moveDrawings([id, id], folder.id);       // null instead of an id: out of any folder
(await Yappy.listDrawings())[0].folder;              // id of its folder, or undefined
await Yappy.listDrawingFolders();
await Yappy.renameDrawingFolder(folder.id, 'Work');  // false if a folder beside it has that name
await Yappy.deleteDrawingFolder(folder.id);          // what is in it moves up
await Yappy.deleteDrawings([id, id]);                // all of them to the bin, or none
```

## Saving a file to your computer

**Export / Save…** (<kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>S</kbd>) → **Save to disk** writes the drawing as a `.yappy` file (or **JSON** for the plain-text version). In Chrome, Edge and the desktop app the browser's own **Save** dialog opens, so you pick the file name and the folder, the same as for image exports; **Cancel** there saves nothing. Browsers without that dialog (Safari, Firefox) download the file under the name you typed, and on a phone the share sheet opens so you can save it to Files. Open it again with **Export / Save… → Load → Load from file**.

**Editable images.** **Load from file** also opens a `.yappy.svg` or `.yappy.png`: an image
that displays anywhere (GitHub, Markdown, a browser) and carries the whole drawing inside it.
The API saves these
(` Yappy.exportEditableImage('svg')`), and so will the VS Code extension once it is published. An ordinary SVG or PNG has no drawing inside; to place
one on the canvas, use the **Insert Image** tool.

The file keeps everything in the drawing, including an animation's timeline, pattern swatches and symmetry settings. A file saved by a **newer version of Yappy** than the one you're running isn't opened as a blank page: you're told to reload the app to update, then open it again.

## Settings — Pen & Input

Open **Settings** from the gear button in the top bar (next to the Properties toggle and Help) or from the menu. It is organised into categories — **General**, **Pen & Input**, **Defaults** (text and shape), **Mindmap**, **Time-lapse** and **Cloud Storage** — pick one on the left to see just its settings. If you know what you want but not where it lives, type in the **search box** at the top: it looks across every category at once and shows only the matching controls.

:::tip
The **Help** dialog (**?**) searches too — its box filters the keyboard shortcuts by name *or* by keys, so “duplicate” and “ctrl+d” both find the same row.
:::

Two options control how the canvas greets you:

- **Default Tool** — which tool is active when Yappy opens, and when you start a new drawing: **Select** (the default, so your first click on the canvas picks things up rather than drawing on them), **Ink Brush** or **Fineliner**. Changing it switches you to that tool right away, so the toolbar matches, and it sticks for next time.
- **Canvas Pointer** — the cursor shown over the canvas while a drawing tool is active: **Crosshair (+)** (the default, easiest to aim), **Concentric circle**, or **Arrow**. Select and Pan keep their own cursors, and hovering a resize or rotate handle always shows that handle's cursor.

Both are per-browser preferences, remembered across sessions, and scriptable: ` Yappy.setDefaultTool('fineliner')` and ` Yappy.setPointerStyle('circle')`.

### Typing values: sums and units

Number fields take a calculation, not just a number. Type it and press <kbd>Enter</kbd> or
<kbd>Tab</kbd>; <kbd>Esc</kbd> puts the old value back.

| Type | Gives |
| --- | --- |
| `10+5`, `2*3`, `(4+1)*8` | the sum, product, brackets |
| `*2`, `/2`, `+10` | relative to the value already in the field (`/2` halves it) |
| `200-50%` | `%` is a percent of the field's value: here, half |
| `24mm + 1in` | **units**: each number in its own unit, added up in the field's unit |
| `3,5` | a decimal comma reads like a point |
| `45°` | a degree mark is read past |

**Units** work in every field that holds a length: the selection bar's X, Y, W and H, the
Transform panel, stroke weight, spacing, offset and the other Pro Vector length fields, the grid
spacing and origin, and Properties fields such as page size, letter spacing and arrowhead size.
Use `px`, `pt`, `pc`, `mm`, `cm`, `m`, `in` or `"`, `ft` or `'`, and feet with inches as `12'6"`. A number with no unit is in the field's own unit,
so in a millimetre field `10 + 1in` is 35.4 mm, and in a px field `1in` is 96. In a field that is
not a length (an angle, a percentage, a count) a unit is refused and the field keeps its value.

### Nudge distances

The arrow keys move the selection by a set distance. **Settings ▸ Pen & Input** has one field
for each:

| Field | Keys | Default |
| --- | --- | --- |
| **Arrow-key nudge** | <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> (and <kbd>Alt</kbd>+arrow on a mind-map node) | 1 px |
| **Shift+arrow nudge** | <kbd>Shift</kbd>+arrow | 10 px |
| **Ctrl+arrow nudge** | <kbd>Ctrl</kbd>+arrow (<kbd>⌘</kbd>+arrow on a Mac) | 0.1 px |

- The fields show and take your **measurement unit** (Settings ▸ General): set it to mm and type
  `1` for a 1 mm nudge.
- A value must be more than 0 (up to 1000 px); anything else is refused and the field shows the
  value in use again.
- In the **Node tool**, with nodes selected, the same keys and distances move the **nodes**
  instead of the shape.
- They are per-browser preferences, like the two above. Guides keep their own step (1 px on
  screen, 10 px with Shift).
- Scripting: `Yappy.setNudgeDistances({ normal: 2, large: 20, fine: 0.25 })` (world px) and
  `Yappy.getNudgeDistances()`.

## Language

**Settings ▸ General ▸ Language** switches the interface. Yappy ships in **English**, **Deutsch**, **Español**, **Français** and **日本語**, and picks one on first run from your browser's language preferences — so a French browser opens in French without you setting anything. Your choice overrides that and is remembered per browser.

**Only the interface is translated. Text inside your drawings is never touched** — not on switching language, not on export. Neither are keyboard shortcuts: they are bound to physical keys, so <kbd>Ctrl</kbd>+<kbd>Z</kbd> is <kbd>Ctrl</kbd>+<kbd>Z</kbd> in every language.

Two things worth knowing:

- **The command palette searches in your language, and in English.** Accents and apostrophes are ignored while matching, so on a French keyboard `elements` finds *Éléments* and `d'exportation` finds *Zone d’exportation* — you do not have to type the typographic apostrophe the label uses. Command names in English keep working too, so you can follow an English tutorial in a French interface.
- **Anything not yet translated stays in English** rather than going blank, string by string. Some panels — Layers among them — are still English in every language while their text is being extracted.

A language is only offered once it is complete, so you will never get a half-translated interface. Translations are our own work rather than a native speaker's review; if a word is wrong in your language, [tell us](https://github.com/algorisys-oss/yappydraw/issues) — that is the fastest way for it to get fixed.

## Accessibility

**Alt text.** Right-click any object → **Alt Text…** and describe it for people who can't see it:
what it shows and why it matters (*"Bar chart: sales doubled from Q1 to Q4"*, not *"chart"*).
Screen readers read it aloud. For borders, backgrounds and ornaments that mean nothing, tick
**Mark as decorative** instead, and screen readers skip them. Saving is one undo step. Alt text goes
to **PowerPoint** (its Alt Text and "Mark as decorative", read back when you open the file), to
**SVG** export (each described object becomes an image named by a `<title>`; decorative ones are
hidden from screen readers), to **PDF** (as invisible text over the object, which screen readers,
search and copy all read; the PDF isn't a tagged PDF) and to the **HTML** presentation export (a
screen reader hears each slide as it comes up: its text and alt text, top to bottom). A selected
group's alt text goes on its first part.

**Check accessibility** (command palette, <kbd>Ctrl+K</kbd>) opens a panel listing:

| Issue | What it means |
|---|---|
| **Alt text** | A picture, video, chart or QR code with no alt text that isn't marked decorative. |
| **Contrast** | Text below WCAG AA contrast against what is behind it — its own box or shape fill, else the page: 4.5:1, or 3:1 for large text (24px and up, or about 18.7px bold). |
| **No text** | A page with no text at all: a screen reader has nothing to read, and nothing to find the page by. |

**Go to** shows the object (or page); **Add alt text** opens the dialog for it. The list updates as
you work, so each issue disappears once fixed. Slide Master artwork is listed once, not per page.

:::note
Contrast is measured against a solid page colour or the object's own fill. Text over a picture, a
gradient or another shape isn't checked, and see-through text colours are skipped. PDF alt text
uses a standard font, so text outside Latin alphabets may not read correctly there.
:::

```
Y.setAltText(id, 'Team photo at the 2026 offsite');
Y.setAltText(borderId, '', { decorative: true });
Y.getAltText(id);              // → { text, decorative }
Y.checkAccessibility();        // → [{ kind: 'alt-text' | 'contrast' | 'no-text', page, elementId?, ratio?, needed? }]
Y.openAccessibilityCheck();    // the panel
```

## Export

From the menu (or right-click → Export) save your work as **PNG**, **JPG**, **SVG**, **DXF**, **PDF**, **PowerPoint (PPTX)** or copy it to the clipboard — the whole canvas or just the selection. An SVG can carry its size in **mm**, **cm** or **in** so it opens at true size in cutting and print software: pick it under **Size unit**. For CAD, laser and CNC software, see **DXF** below. **Artboards** export their region to a fixed-size PNG (see the Artboards doc).

### Naming the file and choosing where it goes

On **Chrome, Edge and the desktop app**, exporting opens the system's Save dialog: rename the
file, pick the folder, and *Cancel* really cancels. On **Firefox and Safari**, which have no such
API, the file goes to the browser's download folder under a default name as before.

### Layer order is export order

An export stacks exactly the way the canvas does — layer by layer, bottom layer first, and in
drawing order within each layer. If the canvas looks right, the PNG, JPG, SVG, PDF and PPTX will
match it.

### Masks and animated poses

- **Clipping and opacity masks** apply in every export — PNG, JPG, SVG, both kinds of PDF, PPTX,
  copy-as-PNG, slices, artboards and Rasterize. The mask shape itself never appears in the file.
  In **SVG** a clipping mask is a real `<clipPath>` and an opacity mask a real `<mask>`, so the
  masked artwork stays vector and editable; in the **Vector** PDF a clipping mask stays vector too,
  and an opacity-masked object becomes an image (a PDF has no luminance mask we can write).
- **Anything posed by animation** exports the way the canvas shows it at the current playhead:
  keyframes, tinyfly clips and parented layers (a head parented to a neck stays on the neck). In an
  animation document, only the current frame is exported.

### What ends up in the file

On the infinite canvas the export is a **tight crop of your artwork** — the box is the visual
bounds of everything exported (rotation, stroke width, shadows, glow and 3D depth included),
and of anything a shape draws outside its own frame, such as a puzzle piece's tabs or a long label,
with 2px of padding, so the drawing fills the image rather than sitting in a corner of it.
Paged documents (Design, Slides, Game, Animation) export at their page bounds instead, and **Pages** in the Export dialog picks all pages, the
current one or a range such as `1-3, 5` (see Design Studio ▸ *Exporting some of the pages*).

What is *excluded* is what the canvas is not showing you:

- objects hidden with the eye toggle in the object tree, **and**
- everything on a **hidden layer**.

Hints for you, such as *Double-click to add values* on an empty data structure, are left out too.

A hidden layer matters for framing, not just for content: anything included stretches the
crop box. If an export comes out much larger than your drawing, with the artwork pushed into
one corner, look for an object sitting far out on the canvas — turning its layer's eye off is
now enough to keep it out of both the pixels *and* the box.

### True-vector SVG

SVG export is real **vector**: shapes become `<path>`s, text becomes ` <text>`, and gradients & gradient-mesh fills export as proper ` <linearGradient>`/`<radialGradient>`/`<pattern>` definitions — so the file stays crisp at any size and is editable in Illustrator, Inkscape or the browser. Sketch-style strokes export as vector too (via rough.js). A few highly decorative shapes fall back to an embedded raster image. Objects with **alt text** export as images named by a `<title>`, and decorative ones are hidden from screen readers (see Accessibility).

### Vector PDF

PDF export is **vector** by default. Pick **PDF** in the Export dialog and you'll see a **PDF type**
switch:

- **Vector** (default) — shapes and sketch strokes stay real paths and gradients become real PDF
  gradients, so the PDF is sharp at any zoom and prints cleanly at any size. (Pattern fills repeat
  a small tile image, exactly as in the SVG export; photos stay photos.) **Text stays text**: it is embedded in
  its font, so you can select, search and copy it in any PDF reader.
- **Image** — the older PDF: each page is one picture, at the **Scale** you choose. Use it when
  your drawing relies on effects the vector version can't carry yet.

Paged documents (Design, Slides) get **one PDF page per page**, at the page's exact size, with its
page colour (untick **White Background** for a transparent page that prints on white paper).
Artwork stops at the page edge, the same as on the canvas.

**Effects and masks.** Everything the canvas shows makes it into the Vector PDF. What can stay
vector does: shapes, text, gradients and **clipping masks**. What a PDF has no vector form for is
kept as a small image of just that part:

- a **drop shadow** or **outer glow** becomes an image of the shadow alone, *under* the shape — the
  shape itself is still vector and its text still selectable;
- a **feathered** object, and an object under an **opacity mask**, become an image of that object;
- **image filters** (brightness, blur, invert…) are baked into the image.

**Image** is still there when you want every page as one picture.

**Fonts.** The built-in fonts are embedded in **Regular**, **Bold** and **Italic** — only the
glyphs you used, so each font adds roughly 10 kB. Merriweather has no Bold Italic bundled (its
Italic is used), and the families with no italic at all (Handlee, Caveat, Permanent Marker) come
out upright. A font you added yourself is embedded if it's a **.ttf** or **.woff** file. Anything
else — a Google font, a `.otf` or `.woff2` — is replaced with the closest standard PDF font
(Helvetica, Times or Courier), and a message names the fonts that were replaced. To embed one,
add it as a `.ttf` with **＋ Add font…**.

### Print-ready PDF (CMYK)

Sending a PDF to a print shop? Under **Vector**, set **Colour** to **CMYK (print)** and pick the
press profile your printer uses:

- **FOGRA39** — coated paper, Europe (ISO Coated). The default.
- **GRACoL** — coated paper, US.

Every colour, gradient and photo is converted to the four printing inks (cyan, magenta, yellow,
black) through that profile, so what the printer gets is what the profile says will print —
not a guess the printer's software makes later.

- **Pure black prints as black ink only** (0/0/0/100), the way printers expect for text and
  lines. Every other colour, including near-blacks, goes through the profile.
- **Very bright screen colours** — pure green, electric blue, neon pink — can't be printed with
  four inks and come out duller. That is the profile telling the truth, not a bug.
- **Exact inks for brand colours.** Give a swatch exact CMYK values (Swatches panel → the
  swatch's **printer** button) and every object using that swatch prints with exactly those
  inks, gradients included. The swatch's on-screen colour is updated to show how those inks will
  look. From a script: `await Yappy.setSwatchCmyk(id, [100, 60, 0, 10])`.
- **Spot inks print on their own plate.** A swatch marked as a spot ink (e.g. *PANTONE 186 C*)
  is written as a real spot colour (a PDF *Separation*), so the printer gets a separate plate with
  exactly that name for every fill and outline in that colour. Its CMYK values are the fallback
  for a four-colour press. Text, gradients and photos in a spot colour use the CMYK fallback.
- If you're not sure which profile to use, ask your printer — it's a one-word answer for them.

**PDF/X-4 for print shops.** Tick **PDF/X-4 (print-shop standard)** under CMYK and give the
document a title. The PDF then carries what a print shop's preflight checks for:

- the **press profile** embedded and named as the output condition (FOGRA39 or GRACoL);
- **trim and bleed boxes** on every page. Your document's **bleed** setting (Settings, or
  `Yappy.setBleed(px)`) is added around each page, and artwork that runs off the page edge
  prints into the bleed so the cut has no white sliver;
- **every font embedded** — a font that can't be embedded is replaced with a bundled one
  (Inter, Merriweather or Source Code Pro), never left as a reference;
- the PDF/X-4 identification printers' software looks for.

Yappy checks every PDF/X file it writes against the PDF/X-4 rules it is responsible for — embedded
fonts, no screen (RGB) colour anywhere, trim/bleed boxes, the press profile, transparency blending in
CMYK — and **refuses to save a file that fails**, telling you what was wrong, rather than handing you
one a print shop would reject. Before sending a file to press, still run your printer's
**preflight** (or Acrobat's *Preflight → PDF/X-4*): it checks far more than Yappy can.
From a script: `await Yappy.exportPDF({ pdfx: true, title: 'Spring poster' })`.

**Print preview.** To see how your design will print *before* exporting, turn on the print
preview: command palette (⌘/Ctrl-K) → **Toggle Print Preview (CMYK)**, or
`await Yappy.setPrintPreview(true)`. The whole canvas — shapes, gradients, photos, shadows — is
shown through the press profile, so colours that can't be printed with four inks show as the
duller colour they'll become, and black shows as black ink. You can keep drawing and editing
while it's on. A **Print preview · FOGRA39** badge at the top shows it's active; click it to turn
the preview off. It needs a browser with WebGL2 (every current one has it). The preview changes
only what you see — nothing in your document.

**Checking it on screen.** Most PDF viewers show CMYK with a rough conversion, so a CMYK PDF can
look a little different from the RGB one on your monitor. Print shops, Acrobat and Affinity
read the inks themselves.

The profiles are free, openly licensed ICC profiles (see `frontend/public/icc/README.md`).

From a script:

```js
await Yappy.exportPDF();                                  // vector, downloads yappy_drawing.pdf
const blob = await Yappy.exportPDF({ download: false });  // get the file without saving it
await Yappy.exportPDF({ vector: false, scale: 3 });       // the Image PDF at 3×
await Yappy.exportPDF({ onlySelected: true, background: false });
await Yappy.exportPDF({ pages: '1-3, 5' });               // some pages of a paged document
await Yappy.exportPDF({ colorMode: 'cmyk', profile: 'gracol' }); // print PDF, US coated
```

:::tip
Choose **SVG** for logos, icons and anything you'll scale or re-edit; **DXF** for CAD, laser and CNC software; **PNG** (2×) for crisp raster output; **PDF** (Vector) for print and sharing documents; **PPTX** (Editable shapes) to keep working on slides in PowerPoint, Google Slides or Keynote.
:::

### DXF, for CAD, laser and CNC

Pick **DXF** in the Export dialog to open a drawing in AutoCAD, LibreCAD, FreeCAD, LightBurn and other CAD and cutting software.

1. Choose the **Unit**: mm, cm, m, in or ft. It starts at the drawing's own unit, or mm when that is pixels. The file names its unit, so most programs open it at the correct size without asking.
2. If the drawing has a scale such as 1:50, choose the **Size**. **Real size** is the size of the real thing, as CAD drawings have it: a 3 m wall is 3 m long. **Page size** is the size on the page, for cutting a scale model. When pages have scales of their own, real size draws each page at its own scale and places the pages side by side, in page order.
3. Press **Export**.

What is in the file:

- **Outlines.** Each closed outline is one closed polyline, once, even when the shape has both a fill and a stroke, so a cutter cuts it once. Curves are arcs that stay within about 0.01 mm of the original, and circles are true circles. The sketchy look is left out.
- **Layers** keep their names. Hidden layers and objects are not exported.
- **Colours** become the nearest of AutoCAD's 255 numbered colours. Black is number 7, which CAD programs show as black or white, against their background.
- **Text** stays text, in a standard font. To cut letters, use **Create Outlines** on them first.
- **Dimensions** are included when *Settings → Include Dimensions in Exports* is on, on a layer of their own, as lines and text.
- **Hatches.** Material hatches (brick, concrete…; see *Masks, Appearance & Trace*) and the Stripes, Grid, Dots and Crosshatch patterns are real CAD hatches, on a layer called *Hatching* that you can switch off before cutting. Noise, Grunge, Checker and custom patterns are left out.
- **Pen strokes** become the line you drew, without its thickness.

What is not: other fills, stroke widths, dashes, shadows and pictures. A message says how many pictures were left out. Objects inside a mask are exported whole, and a message counts those too.

Scripting: `await Yappy.exportDXF()` saves the file. `await Yappy.exportDXF(false, { download: false, unit: 'mm', size: 'page' })` returns its text instead; the first argument is *only the selection*, and `pages: '1-3'` picks pages.

### PowerPoint (PPTX)

Pick **PPTX** in the Export dialog and choose a **PowerPoint type**:

- **Editable shapes** (default) — every object becomes a real PowerPoint object you can select,
  recolour, resize and type into:
  - **Shapes** keep their exact outline. Rectangles, rounded rectangles and ellipses become
    PowerPoint's own shapes (with its resize handles); every other shape — flowchart, UML, BPMN,
    cloud, icons — becomes a custom shape with the same outline and the same inner detail lines
    (a database keeps its lid). Shapes with several colours, such as shaded 3D blocks and icons,
    become a **group** of shapes.
  - **Text stays text** in its font, size, colour, bold/italic/underline/strikethrough,
    underline style (double, dotted, dashed, wavy), highlight and alignment, with **Shrink text on overflow** where you set it, with bullets, numbering and list levels — including a list's own bullet glyph,
    bullet colour and size, numbering style (1. a) (iv)…), start number, indents and the space
    between paragraphs. A shape's label is the shape's own text.
  - **Straight lines and arrows are connectors**: when an end sits on the middle of a shape's side
    they are glued to that shape, so they follow it when you move it in PowerPoint. Curves and
    elbow lines keep their exact path and arrowheads, but are not glued.
  - **Images** keep their crop and opacity; **groups** stay groups. **Alt text** and **Mark as
    decorative** go on every object that has them (see Accessibility).
  - **Tables** become real PowerPoint tables (text, header and row colours, widths, alignment,
    merged cells, lines), so you can type into them there (see Tables ▸ PowerPoint). A rotated
    table goes as a picture.
  - **Videos and audio** become PowerPoint clips that play in the slide show, with their poster
    picture, autoplay, loop and mute settings. A video stored in the document goes inside the
    file; a direct link to a video file stays a link. **YouTube and Vimeo** videos can't be
    PowerPoint clips: they go as a picture of the video, linked to it.
  - **Data charts** become real PowerPoint charts with their data in an embedded workbook, so
    **Edit Data** works in PowerPoint and the chart stays a chart (see Design Studio ▸ Charts).
  - **Slide backgrounds** (colour or gradient) and **transitions** carry over: *Fade* → Fade,
    *Slide left/right/up/down* → Push, *Zoom in/out* → Zoom, *Wipe*, *Cover*, *Uncover* and
    *Split* → PowerPoint's own, in the same direction and duration.
  - Hand-drawn (sketch) strokes come out **clean**, and hatched fills become PowerPoint pattern
    fills.
  - What PowerPoint can't draw is placed as a **picture of just that object**, where it sits:
    drop shadows, glows and feathering, masks, mesh/pattern/image fills, 3D extrude and inflate,
    warps, image filters, text on a path, UML class boxes, rotated tables and code blocks. A message says
    how many objects were placed as pictures.
- **Pictures** — each slide is one image at the **Scale** you choose. It looks exactly like the
  canvas, sketch strokes and all, but nothing on the slide is editable.

Paged documents (Slides, Design) get **one slide per page**. The slide size is taken from the
first page; a page of a different size is scaled to fit and centred, never stretched. On the
infinite canvas (or with **Export Selection Only**) you get one slide around your artwork.
Untick **White Background** to leave the slide background out (PowerPoint then shows its own,
white by default).

**Speaker notes** go along in both types: each slide's notes become its PowerPoint notes, shown
under the slide in PowerPoint's Normal view and in its Presenter View. With **Editable shapes**,
**links** on objects become PowerPoint click actions (a web address, a jump to a slide, or
next/previous/first/last slide and end show); a picture of a whole slide has none. Hidden slides,
auto-advance times, sections and the loop setting go to PowerPoint in both types. With
**Editable shapes**, build **animations** go too, as the closest PowerPoint effects (see
Animation ▸ Animations in PowerPoint).

**Fonts.** The file names each font (Handlee, Inter, Poppins…) but doesn't embed it. On a
computer that doesn't have the font, PowerPoint substitutes another, so text can wrap a little
differently. Installing the font, or switching to one PowerPoint ships with, fixes it.

From a script:

```js
await Yappy.exportPPTX();                               // editable, saves the file
await Yappy.exportPPTX({ mode: 'pictures', scale: 3 }); // one sharp image per slide
await Yappy.exportPPTX({ pages: '2-' });                // slide 2 to the end
const blob = await Yappy.exportPPTX({ download: false }); // just the file, as a Blob
```

### Opening PowerPoint files

**Open** accepts **.pptx** (and .potx / .ppsx), and you can also drop one on the canvas. The presentation opens as a **new slides document**, replacing the current
one, exactly as opening a Yappy file does. Each slide becomes a page at the presentation's slide
size.

- **Shapes**: rectangles, rounded rectangles, ellipses, diamonds and triangles become those Yappy
  shapes. Every other PowerPoint shape (arrows, callouts, flowchart, stars, clouds, freeforms)
  becomes a vector **path** with its exact outline, so it looks right and you can edit its points.
- **Text** keeps its font size, colour, bold/italic/underline (with its style: double, dotted,
  dashed or wavy), highlight and alignment, paragraph by
  paragraph (text PowerPoint shrank to fit comes in at that size, with **Shrink on overflow** on): a centred heading over left-aligned lines stays centred. Text styled by
  the slide master and layouts (titles, body placeholders) gets that styling, and theme colours
  and fonts are resolved. Fonts Yappy doesn't have use the closest built-in face (sans-serif, serif
  or monospace).
- **Bullets and numbering** keep each level's own look: the bullet character (➢ ▪ ✔ – and the
  others templates draw from Wingdings or Symbol), its colour and size, the numbering style
  (1. · a) · (iv) · A.) and start number, the hanging indent, and the space before and after
  each paragraph. They stay editable: Enter in a list continues it in the same style.
- **SmartArt** comes in as the shapes PowerPoint last drew for it — boxes, arrows and labels you
  can edit one by one, grouped as the diagram. It is no longer a SmartArt diagram: adding an item
  doesn't re-flow the others. A diagram saved without its drawing (some older files and other
  apps do that) keeps its **text** as an outline in the diagram's frame.
- **Connectors** become lines and arrows **bound** to the shapes they were glued to.
- **Pictures** keep their crop, transparency and grayscale; a picture **cropped to a shape** (an
  oval photo) comes in clipped to that shape, as a clipping mask you can still edit.
- **EMF and WMF pictures** (logos and diagrams pasted from Office or Visio, common in older
  decks) come in as sharp **vector pictures** (SVG): lines, fills, text and embedded bitmaps
  are kept, and they stay crisp at any zoom and in PDF export. Text inside them uses the
  fonts your computer has. A metafile Yappy can't read still comes in as a labelled
  placeholder.
- **TIFF pictures** (scans, and pictures from older Office and Mac decks) come in as ordinary
  pictures: Yappy converts them to PNG as it opens the file, since browsers can't show TIFF.
  Uncompressed, LZW, Deflate and PackBits TIFFs in grey, colour, palette, CMYK, with or without
  transparency, are covered; the rare JPEG-compressed TIFF still comes in as a placeholder.
- **Embedded objects** (an Excel sheet or chart, a Word document, an equation, a Visio drawing
  placed in the slide) come in as the **picture PowerPoint shows for them**, at the same place
  and size, with the box and outline drawn around it if it had one. It's a picture from then
  on: the sheet or equation itself can't be edited in Yappy (the browser console lists which
  objects came in this way). An object saved without a picture is a labelled frame.
- **Tables** become Yappy **tables** when their look fits one (one font, a bold header row, rows
  in one colour or alternating, the same line on every edge — every table Yappy exports does);
  any other table becomes a group of cells coloured by the deck's own **table style** (header row,
  banded rows and columns, borders — each edge as the style draws it), drawn exactly. A deck that
  names one of PowerPoint's common built-in styles without including it (files from other apps
  often don't) gets that style too: Medium Style 2 and Light Style 1 in their usual colours, and
  Table Grid. Rows grow to fit their text, as in PowerPoint. See Tables ▸ PowerPoint. **Pattern fills** become Yappy pattern fills in the same
  colours. **Groups** stay groups; the **slide master's own artwork** (logo bars, decorations) is
  placed on every slide that shows it.
- **Backgrounds** (colour, gradient, picture — stretched or tiled, see-through ones included) and
  **transitions** (Fade, Push → Slide, Wipe, Cover, Uncover, Split, Zoom, Morph) carry over;
  diagonal covers take their nearest straight direction, and other effects come in as a fade.
- **Links** on objects (a web address, a jump to another slide, next/previous/first/last slide,
  end show) come in as Yappy links that work while presenting. Other click actions (run a
  program, play a sound, a macro) and links on single words in a text box are dropped.
- **Hidden slides**, **auto-advance times** ("After" in PowerPoint), **sections** and **Loop
  continuously until Esc** come in as their Yappy equivalents.
- **Vertical text** (in shapes and table cells) comes in turned a quarter either way, as a text
  box over its shape, grouped with it; stacked text comes in as Yappy's vertical text. Table rows
  grow to fit it.
- **Alt text** and **Mark as decorative** come in on every object (a group's alt text on its
  first part).
- **Speaker notes** come in as each slide's notes (as plain text: bold, bullets and indent levels
  are not kept), and the notes pane opens so you can see them.
- **Video and audio clips** come in as Yappy video elements that play when you click them, showing
  their poster frame (an audio clip shows its speaker icon and plays in a small player bar).
  PowerPoint's **Start: Automatically**, **Loop until Stopped** and mute carry over: a clip set
  to start automatically plays by itself when its slide appears while presenting. A clip linked
  to a web address stays a link. Formats browsers can't play (**WMV, AVI, MPEG, WMA, MIDI**), a
  clip over **25 MB**, clips past **50 MB in all** in one presentation, and clips linked to a file
  on someone's own computer come in as their **poster picture**, and a message names them. Clips
  are stored inside the Yappy document, which is why large ones are left as pictures: every
  autosave writes them again.
- **Charts** (column, bar, line, area, pie, doughnut, scatter, bubble, radar, filled radar,
  stock, and the 3-D versions drawn flat) come in
  as Yappy **data charts** with their data, series colours, title, legend, data labels,
  gridlines and axis range: double-click one to edit its data.

**100% stacked** charts stay 100% stacked, and **combination charts** (columns, lines and areas
together) keep each series' type and whether it is on the secondary (right) axis; a scatter or
stock part of a combination chart is left out, with a message. Scatter and bubble charts keep their X values and bubble sizes (when a chart's series each have
their own X values, they are stacked into one X column, and a message says so). Dates on a
chart's category axis, as stock charts use, show as dates.

**Office 2016 charts** — waterfall, funnel, histogram, Pareto, box & whisker, treemap and
sunburst — come in as a **drawing of the chart**: a group of ordinary shapes (bars, labels,
segments) drawn from the values the file saved, in the theme's colours. It looks like the chart
and you can restyle its parts, but it isn't a data chart: there is no Chart data window for it.
The values are in the group's **alt text**. A region (map) chart, or one saved without its
values, comes in as the picture PowerPoint saved with it.

Not imported yet: **surface charts** come in as labelled frames; **WordArt** text warps flat; a **trim** or **fade** set on a clip in PowerPoint is not kept. **Animations** come in as
Yappy build animations (see Animation ▸ Animations in PowerPoint); motion paths, triggers and
by-paragraph builds don't. A message tells you how many items weren't imported exactly, and the
browser console lists them. A paragraph's own alignment shows on the canvas and in every
export, but Yappy has no control for it yet: while you edit the text it shows the text box's
alignment, and the toolbar's align buttons set the whole text box.

From a script: `const { stats, warnings } = await Yappy.importPPTX(file)` — a File, Blob or
ArrayBuffer.

### Excalidraw import & export

Yappy round-trips with **Excalidraw**. **Export to Excalidraw** (in the Save/Export panel) writes a `.excalidraw` file you can open in Excalidraw — rectangles, ellipses, diamonds, lines, arrows, text, images and pen strokes map across directly; Yappy-only shapes (UML, BPMN, icons, …) are exported as their outline so they still look right. To **import**, just open a `.excalidraw` file from the menu — its elements are added to your current drawing. From a script: `window.Yappy.exportExcalidraw()` and ` window.Yappy.importExcalidraw(json)`.

The native Yappy document format is an open, documented JSON (see ` docs/yappy-format-spec.md`) so other tools can read and write Yappy files too.

## Supporting YappyDraw

YappyDraw is free, open source (AGPL-3.0) and works without an account. Nothing is behind
a payment and nothing is planned to be. If you'd like to chip in anyway, **Menu ▸ ⋮ ▸ Support
YappyDraw**, or `Support` in the command palette (<kbd>Ctrl</kbd>+<kbd>K</kbd>), opens a
small dialog with the ways to do it.

| Route | Good for |
|---|---|
| **Contribute** | One payment, any amount you like. Opens [/founders/](/founders/), which explains what the amounts reach, and pays through Razorpay: cards, UPI and net banking. Best from India. |
| **GitHub Sponsors** | One-off or monthly, in your own currency. Works worldwide. |

Both are ordinary links that open their own page in a new tab.

**There is one contribution and you choose the amount**, anything from ₹100 upwards.
Two amounts come with something in return:

| Amount | What it reaches |
|---|---|
| **₹1,000 or more** | An honourable mention in the app's supporters list, permanently. |
| **₹2,499 or more** | Founding member: everything above, plus a dedicated founders page thanking you, source access to the collaboration server when it is built, desktop builds for macOS, Windows and Linux, the founders-only channel, free or discounted places at our paid webinars and workshops, and a permanent founder discount on hosted collaboration when it launches. |

:::note
**No deadline, and no "places remaining".** These are thresholds, not a countdown: give
₹2,499 today or in a year and you are a founding member either way. The page deliberately
makes no claim about time, because it is a prerendered static site with no server. A
deadline there would be one we could not enforce and you could not check.
:::

:::note
**Payment is taken in rupees.** Cards issued outside India work, but the charge is still in
INR and your bank converts at its own rate, so the thresholds are quoted in rupees only.
They come to roughly $2, $10 and $29, which is why the page says "about".
:::

:::note
**A contribution is not a paid tier.** There is no Pro version of YappyDraw and no
feature behind a payment. The project is AGPL-3.0, so anyone can read the source, fork it
and run it without paying anyone. What a contribution funds is the work continuing; what
it gets back is recognition, access and a say in what gets built.
:::

:::note
**Collaboration, when it arrives, does not change that.** It is being built and is not
available yet. Every feature in the app stays free for everyone, collaboration included, and
anyone can point it at a server of their own and use it without paying anything. What
costs money is the server *we* run, because hosting real-time collaboration bills every
month for every active person on it. Founding members get a permanent discount on it;
nobody is promised free hosting, because one payment cannot honestly fund a cost that
recurs every month for as long as you use it.
:::

:::note
**No payment code runs inside YappyDraw.** There is no payment SDK in the bundle, no
third-party script on the canvas page, and nothing about your drawing is sent anywhere when
you open the dialog. It is a list of links until you click one, and the payment then happens
entirely on the provider's site. This is also why the feature needs no server: YappyDraw is a
static site, and hosted payment pages are the only way to take a payment without one.
:::

If the **Support YappyDraw** item isn't in your menu, no support link is configured in that
build. The entry, the command and the API call all hide themselves rather than offer a dead
link. Self-hosters can set their own with the `VITE_SUPPORT_FOUNDERS_URL`,
`VITE_SUPPORT_RAZORPAY_URL` and `VITE_SUPPORT_GITHUB_URL` build variables, or leave them
empty to switch the feature off.

From a script:

```
window.Yappy.showSupport();   // opens the dialog; no-ops if nothing is configured
```

## Scripting (API)

Every workspace helper is scriptable from the global `window.Yappy` object — paste these into the browser console. History, view-fit, blends and repeat/transform commands act on the current selection unless you pass explicit ids.

```
const Y = window.Yappy;

// History
Y.undo();                 // step back
Y.redo();                 // step forward

// Fit the whole drawing to the viewport
await Y.zoomToFit();
```

### Blends

```
// select exactly two objects first, then:
Y.blend(6);               // 6 graduated in-between copies
Y.blendMorph(8);          // 8 outline-morph steps (editable paths)

// two objects + a path/line (the spine) selected:
Y.blendAlongPath(10, true); // 10 copies along the spine, orient to tangent
```

### Repeat & transform

```
// operate on the current selection
Y.radialRepeat(8, { radius: 160, faceCenter: true }); // 8 around a ring
Y.gridRepeat(3, 4, { gapX: 20, gapY: 20 });           // 3×4 grid of copies
Y.mirrorCopy('horizontal');                           // mirrored duplicate
Y.transformAgain();                                   // repeat the last move/scale/rotate
```

| Method | What it does |
| --- | --- |
| `undo()` / `redo()` | Step through the history timeline. |
| `zoomToFit()` | Fit all artwork to the viewport (async). |
| `blend(steps?, ids?)` | Graduated blend between two objects. |
| `blendMorph(steps?, ids?)` | Outline-morph blend (new editable paths). |
| `blendAlongPath(steps?, orient?, ids?)` | Distribute the blend along a selected spine. |
| `radialRepeat(count, opts?)` | Copies arranged around a ring. |
| `gridRepeat(rows, cols, opts?)` | Copies in a grid. |
| `mirrorCopy(axis)` | Mirrored duplicate (`'horizontal'`/`'vertical'`). |
| `transformAgain()` | Re-apply the last transform. |
| `setElementTransform(id, {x,y,width,height,angle})` | Numeric position / size / rotation (angle in radians). |
| `setStrokeDash(pattern?, ids?)` | Custom dash pattern (on/off px array); empty/omitted clears it. |
| `toggleRulers(visible?)` | Show/hide the edge rulers + guide system (Alt+R). |
| `addGuide(axis, pos)` | Add a guide — `'h'` at world y, `'v'` at world x. Returns its id. |
| `updateGuide(id, pos)` | Move a guide to a new world coordinate. |
| `removeGuide(id)` | Remove one guide. |
| `clearGuides()` | Remove every guide. |
| `listGuides()` | Every guide as `{ id, axis, pos }`. |
| `selectGuides(ids)` | Replace the guide selection. |
| `selectGuide(id, additive?)` | Select one guide; `additive` toggles it in (Shift+click). |
| `selectAllGuides()` | Select every guide (Ctrl/Cmd+Shift+A). |
| `getSelectedGuides()` | Ids of the selected guides. |
| `clearGuideSelection()` | Clear the guide selection (Esc). |
| `moveSelectedGuides(dx, dy)` | Move the selection — vertical guides take `dx`, horizontal take `dy`. |
| `removeSelectedGuides()` | Delete every selected guide; returns the count. |
| `toggleGuidesLocked(locked?)` | Lock/unlock guides against pointer edits. |
| `loadDocument(doc)` | Replace the document with a saved JSON snapshot. Throws (and changes nothing) if the snapshot comes from a newer Yappy than the one running. |

:::tip
Save/restore the whole document as JSON: grab it with a snapshot and reload it later with ` Y.loadDocument(json)` — handy for programmatic scene resets.
:::
