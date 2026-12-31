---
id: illustrator-tools
name: Illustrator-class Tools
icon: "🪄"
category: Design
description: Combine shapes (Unite/Subtract/Intersect/Exclude), Shape Builder, Magic Wand, Liquify, Knife & Scissors, Segment Delete, generative shapes, and the Symbol Sprayer — with API examples
keywords: dimension tool dimension line two points drawing scale 1:50 scale for each page page scale setPageScale floor plan architect feet inches metres centimetres area label length label true size svg laser cutter plotter cricut addPointDimension setDrawingScale segment delete delete between crossings trim line trim overshoot remove stretch virtual segment intersections segmentDelete toggleSegmentDelete pathfinder panel docked pathfinder panel-pathfinder exact curves keeps curves no polygon unite union subtract minus front intersect exclude boolean combine merge shapes pathfinder compound shape non-destructive keep editable contextual toolbar pathfinder strip show hide pathfinder strip turn off pathfinder toolbar in the way obstructing floating panel appears on selection pin open lens flare spiral arc rectangular grid polar grid magic wand select similar distort transform pucker bloat twirl zigzag crystallize roughen liquify knife freehand knife straight knife alt drag scissors scissors snap snap to anchor cut marker compound path cut keep holes curvature reshape blob brush path eraser puppet warp perspective grid vanishing point horizon 1-point 2-point 3-point soft snap to perspective lines snap tolerance snap strength grid density touch type vertical type slice graph chart symbolism sprayer width tool width profile width profiles stroke profile variable width uniform bulge waist taper out taper in chisel oval leaf calligraphic nib brush stroke expressive line setWidthProfile widthProfiles live paint shape builder pathfinder offset stroke outline type on path warp preset make with warp arc arch flag wave rise bulge bend slider how much it bends curve amount bend text arc text properties panel bake warp remove warp vector tools palette google fonts font picker variable font variable fonts weight axis wght thin black single file hover preview font preview add font custom font ttf otf woff letter spacing preview applied single line font single-line stroke font hershey engraving centreline pen plotter plotter axidraw cnc laser engrave handwriting write on writes itself draw on strokeText stroke text drawIn drawOut script blackletter gothic simplex duplex command palette stroke text command insert hershey text
---

# Illustrator-class Tools

A toolkit of vector-illustration tools mapped from Adobe Illustrator: select-similar (Magic Wand), the Distort & Transform / Liquify family, Knife & Scissors cutting, generative shapes (spiral, arc, grids), Vertical Type, and the Symbol Sprayer. Every tool has a right-click / panel entry *and* a scripting API on the global ` Yappy` object — paste the examples into the browser console to try them.

:::tip
**Where are these tools?** Open the **Vector Tools palette** — click the **shapes button** in the **top bar** (next to the <kbd>⌘</kbd> Commands button, left of Settings) for a one-tap floating palette grouped by Build / Path / Paint / Warp / Symbol; the active tool highlights. **Shape Builder** sits right beside it. On a phone the same three are under *Menu → Panels*. Everything is also in the **Command Palette** (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>K</kbd> → type a name). The right-click menu works too, but only when you click directly on a filled shape — so for unfilled outlines (common with Live Paint) use the palette.
:::

## ⬤ Combining shapes — Unite, Subtract, Intersect, Exclude

Building a logo or icon is mostly *combining* shapes, so these can live where your hands already are rather than behind a menu. Turn on the **Pathfinder strip** and a small toolbar appears **right above the selection** whenever two or more shapes are selected:

| Operation | Shortcut | What it does |
| --- | --- | --- |
| **Unite** | <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>U</kbd> | Merge everything into one shape |
| **Subtract** | <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>D</kbd> | Minus front — cut the top shape out of the one below |
| **Intersect** | <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>I</kbd> | Keep only the overlap |
| **Exclude** | <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>X</kbd> | Keep everything *except* the overlap |

**The result keeps your curves.** Wherever the result's edge follows one of the original shapes, it *is* that shape's curve, cut at the exact point where the shapes cross. Unite two circles and you get a few smooth points on the two original arcs and a corner at each crossing, not a ring of dozens of corner points. Flipped, slanted and rotated shapes are combined exactly as they are drawn. The same goes for the compound shapes below, the region operations (Divide, Trim, Merge, Crop, Outline), the Shape Builder and Live Paint fills.

**Any closed-looking artwork works**, not just geometric shapes: pencil, brush and marker strokes, lines and pen paths all combine in place. The result sits exactly where the inputs were, and the same goes for Shape Builder, Offset Path, the Distort effects, the Knife and a freehand stroke used as a clipping mask.

Inkscape users: the familiar <kbd>Ctrl</kbd>+<kbd>+</kbd>/<kbd>−</kbd>/<kbd>*</kbd>/<kbd>^</kbd> can’t be used here — the browser reserves those for page zoom — so the same four operations are on <kbd>Ctrl</kbd>+<kbd>Alt</kbd> instead.

### ❖ Keep editable — non-destructive combining (the default)

Combining is **non-destructive by default**. The result is a **compound shape**: a real shape you can move and style, that also remembers the shapes it was made from. So you can change the operation later (Subtract → Intersect), *release* it back into the original shapes when you want one of them again, or *expand* it to a plain path — instead of undoing back through your work.

The **❖** toggle at the end of the strip turns that off if you want the old flattening behaviour, and your choice is remembered between sessions. Fully destructive Pathfinder is also always there on right-click → *Pathfinder*. Illustrator hides the non-destructive version behind Alt-clicking a Pathfinder button, which nobody discovers; here it’s simply what happens.

Right-click → *Pathfinder* still has the region operations — **Divide, Trim, Merge, Crop, Outline** — which are occasional, deliberate choices rather than inner-loop ones. They’re also on the strip’s second row.

### Turning the strip on and off

The strip is **off by default**, because selecting two objects is something you do constantly — to move them, align them, group them, recolour them, or because a rubber-band grabbed one more than you meant. Popping a floating panel of destructive operations over your artwork every time you did that was more often in the way than useful.

Switch it on with the **Pathfinder** button in the top bar (next to Shape Builder), *Menu → Panels → Pathfinder Strip*, right-click → *Show Pathfinder Strip*, or the Command Palette (<kbd>Ctrl</kbd>+<kbd>K</kbd> → “Pathfinder Strip”). It stays pinned across selections and across sessions, so if you’re doing a run of boolean work you turn it on once. Also in *Settings → Canvas → Pathfinder Strip*.

### The docked Pathfinder panel

If you would rather the buttons stayed put than hovered over your artwork, open the **Pathfinder
panel**: Command Palette → “Panel: Pathfinder”. It has exactly the strip's controls — the four
operations, the **❖** keep-editable toggle and the region row — docked at the edge like Layers or
Align, and it works whether or not the strip is switched on. With fewer than two shapes that have
area selected it says so instead of showing buttons. The **Pro Vector** workspace has it as one of
the tabs in its right dock.

:::tip
**The four shortcuts work whether or not the strip is showing.** <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>U</kbd>/<kbd>D</kbd>/<kbd>I</kbd>/<kbd>X</kbd> act on the current selection with no panel at all — which is the point of having them — and right-click → *Pathfinder* has every operation either way.
:::

### ⬣ Shape Builder — combine by hand

For anything beyond a single operation, **Shape Builder** (<kbd>Shift</kbd>+<kbd>M</kbd>, or the icon in the main toolbar) is usually faster than picking operations one at a time: select your shapes, then **drag across regions to merge them**, or <kbd>Alt</kbd>+drag across a region to delete it. It’s the quickest way to carve a finished silhouette out of a pile of overlapping circles and rectangles. The pieces you keep are still the original curves, so a silhouette built from circles stays as smooth and as editable as the circles were.

A **badge follows the cursor** so you always know which one you are about to do: a blue **+** for merge, a red **−** for delete. It updates the moment you press or release <kbd>Alt</kbd> — before you start the stroke, not after — and the region highlight and the drag line take the same colour.

**<kbd>Shift</kbd>+drag draws a box** instead of a stroke, and takes every region the box touches — quicker than threading a line through a dozen small pieces. <kbd>Shift</kbd>+<kbd>Alt</kbd>+drag does the same in delete mode. The box also catches a region *larger* than itself, so you can rubber-band a small detail sitting inside a big background shape. Whether it is a box or a stroke is decided when you press: letting go of <kbd>Shift</kbd> mid-drag won't switch you.

```
                    // the same operations from the API
Yappy.pathfinder([idA, idB], 'union');        // 'subtract' | 'intersect' | 'exclude'
Yappy.pathfinderRegion([idA, idB], 'divide'); // 'trim' | 'merge' | 'crop' | 'outline'

// non-destructive: sources survive, operation can change later
Yappy.makeCompound([idA, idB], 'subtract');
Yappy.setCompoundOp(id, 'intersect');
Yappy.releaseCompound(id);
```

## 📱 On a tablet (iPad / touch)

All of these tools are built on pointer events, so they work with a finger or stylus. A few touch-specific notes:

- **Open the toolset** with the **⌘ Command** button in the toolbar (top-left). The right-click menu and <kbd>Ctrl</kbd>+<kbd>K</kbd> aren't available without a mouse/keyboard, so this button is your gateway to every tool — tap it, then tap the tool you want.
- **Shape Builder** has an on-screen **Merge / Delete** toggle (no <kbd>Alt</kbd> key needed) — tap it to switch modes, then drag across regions. Tap **Done** to exit.
- **Every tool overlay** (Knife, Width, Live Paint, Sprayer…) has a **Done** button or exits when you tap another tool — you're never stuck.
- While a tool is active it captures the canvas, so pinch-zoom/pan pauses; tap **Done** or another tool to get gestures back.

## 🪄 Magic Wand — Select Similar

Select one object, then right-click → **Select Similar (Magic Wand)** to grab every other object that shares its **fill colour**. Great for recolouring or restyling all the “same” pieces of a drawing at once. Locked objects and objects on hidden layers are skipped.

```
// select everything that shares the first selected object's fill
Yappy.selectSimilar();

// match by stroke colour instead, from a specific object
const [refId] = Yappy.getSelection();
Yappy.selectSimilar(refId, 'stroke');

// match BOTH fill and stroke
Yappy.selectSimilar(undefined, 'both');
```

:::tip
Combine it with **Recolor Artwork** (right-click → Recolor Artwork…): Magic Wand to grab all the blue shapes, then shift their hue together.
:::

## 🔒 Locking objects — and getting them back

Select something and press <kbd>Ctrl+Shift+L</kbd> (or right-click → **Lock**) to pin it in place. A locked object still draws, but the canvas stops seeing it: you can't click it, drag it, resize it, or catch it in a marquee. That's the point — it's how you stop a background photo or a finished layout element from getting nudged while you work on top of it.

Which raises the obvious question: if you can't select it, how do you unlock it? Three ways:

| Way in | How | When |
| --- | --- | --- |
| **Right-click the object** | Right-click straight on it → *Unlock “…”* | You can see it and want just that one. The right-click menu works from the point under your cursor rather than from the selection, so it can reach a locked object even though nothing can select one. Several locked objects stacked up? They're listed individually, topmost first. |
| **Unlock All** | <kbd>Ctrl+Alt+2</kbd>, or right-click → *Unlock All (n)* | You've lost track of what's locked, or it's scrolled off-screen. The count in the menu tells you how many are out there. |
| **Layer lock** | The padlock in the Layers panel (<kbd>Alt+L</kbd>) | Locking a whole *layer* is separate from locking individual objects, and is undone from the same padlock you locked it with. |

Unlocking always **selects** what it freed, so you can get straight on with whatever you unlocked it for.

```
Yappy.setLocked([bgId], true);   // pin a background out of the way
Yappy.getLocked();               // → ['img-2']  (ids of everything locked)
Yappy.unlockAll();               // → 1          (frees them and selects them)
```

:::tip
**Note:** <kbd>Ctrl+Shift+L</kbd> toggles lock on the *selection*, so it can lock but never unlock — a locked object isn't in any selection. Use <kbd>Ctrl+Alt+2</kbd> or the right-click menu instead.
:::

## 〰️ Distort & Transform (Liquify)

Select one or more shapes, then right-click → **Distort & Transform** and pick an effect (also in the Vector Tools panel and the command palette). A small **Effect** dialog opens beside the canvas with the effect's settings, and the shape **previews live** as you move the sliders, in whichever style (sketch or architectural) it uses. Untick **Preview** to see the original while you tune. **OK** applies it (one <kbd>Ctrl</kbd>+<kbd>Z</kbd> undoes it); **Cancel** or <kbd>Esc</kbd> leaves the shape untouched. Switch effects from the dialog's **Effect** list without closing it. While the dialog is open the canvas is locked, so nothing you click can be lost when the preview updates.

Each effect replaces the shape with an editable **path**, so you can keep stacking effects or node-edit the result.

| Effect | Settings | Good for |
| --- | --- | --- |
| **Pucker & Bloat** | *Amount* −100…100 %: left pulls the edges in (spiky star), right pushes them out (balloon). | Stars, sparkles, blobs, puffy badges. |
| **Twirl** | *Angle* in degrees, strongest at the centre and fading to nothing at the edge. Works on straight-sided shapes too. | Swirls, spiral motifs. |
| **Zig-Zag** | *Size* in px and *Ridges* per edge. | Stamps, tickets, gears. |
| **Roughen** | *Size* in px, *Detail* (points per 100 px), and **New variation** for a different random pattern. | Hand-torn paper, grunge. |
| **Crystallize** | *Size* and *Detail*; spikes point outward only. | Bursts, shattered looks. |

Every distort effect also has **Points: Smooth / Corner**. Smooth runs curves through the new points (soft, organic); Corner keeps them sharp (crisp, technical). Sizes are in pixels, so a small icon and a large banner get the same ridge size; the first values the dialog shows are scaled to the selected shape.

```
// turn a circle into a spiky star, and a rectangle into a puffy badge
const c = Yappy.createCircle(200, 200, 160, 160, { backgroundColor: '#f59e0b' });
Yappy.distort('pucker', { amount: -60 }, [c]);
const r = Yappy.createRectangle(120, 120, 160, 120, { backgroundColor: '#10b981' });
Yappy.distort('bloat', { amount: 40, points: 'smooth' }, [r]);

Yappy.distort('twirl', { angle: 120 });                 // the selection
Yappy.distort('zigzag', { size: 6, ridges: 5 });
Yappy.distort('roughen', { size: 3, detail: 12, seed: 7 });
Yappy.openEffectDialog('roughen');                       // the dialog, with preview
```

A number instead of settings (`Yappy.distort('twirl', 0.25)`) is the older 0–1 strength and still works.

:::tip
Effects are *deterministic*: the same shape and settings always give the same result (Roughen's pattern comes from its *seed*), so they're safe to script and reproduce. Distort bakes a new path; duplicate first (<kbd>Ctrl</kbd>+<kbd>D</kbd>) if you want to keep the original.
:::

## 〜 Warp Presets — Make with Warp

Bend a shape or text along a named envelope — Illustrator's *Object → Envelope Distort → Make with Warp*. Select an object, right-click → **Path → Warp Preset**, and pick a style. That first click applies a **50% bend**; how much it bends is then yours to set, live, from the Properties panel (below). Renders in both **Sketch** and **Architectural** styles.

A warp bends the letters themselves. To set a line of text along an arch, wave or circle and keep the letters' own shapes, use **Text Shape** in the Properties panel instead (see *Drawing Tools → Text Shape presets*).

### Controlling how much it bends

With the warped object selected, open the **Properties** panel (<kbd>Alt</kbd>+<kbd>Enter</kbd>, the sliders button in the top bar, or *Menu → Panels → Properties Panel*) — it grows a **WARP PRESET** section. This is where the bend lives; the right-click menu only starts the warp. Everything stays editable from here for as long as you haven't baked it:

| Control | What it does |
| --- | --- |
| **Style** | Switch between Arc / Arch / Flag / Wave / Rise / Bulge *after* the fact — the object re-warps from its original outline, so swapping styles never compounds. |
| **Bend** | Drag from **−100%** to **+100%**. The shape re-warps as you drag. **0%** is flat (undeformed); **negative** bends the other way — a Wave inverts its humps, an Arc becomes a frown instead of a rainbow. |
| **Bake** | Freeze the warp into permanent geometry. The anchors move to where the bend put them and the WARP PRESET section disappears — after this, the bend is no longer adjustable. |
| **Remove** | Drop the warp and go back to the unbent outline. |

:::tip
**Drag, don't re-apply.** Re-picking a preset from the right-click menu always resets the bend to 50% — it's the "start a warp" action. Once a warp exists, use the **Bend** slider: it re-warps live as you drag, is the only way to get the values in between, and a whole drag counts as **one** undo step, so <kbd>Ctrl</kbd>+<kbd>Z</kbd> returns you to the bend you started the drag from rather than unwinding it a notch at a time.
:::

:::note
**Text and non-path shapes convert to a path** when you warp them. That is what lets the outline bend — but it means a warped headline is no longer editable text (you can't retype it), and a warped rectangle is no longer a rectangle (its corner-radius and shape properties are gone). Warp last, after the wording and styling are settled, or keep an unwarped copy on a hidden layer.
:::

| Preset | Shape |
| --- | --- |
| **Arc** | Whole object bows into a rainbow. |
| **Arch** | Top edge arcs up, base held. |
| **Flag** | Single S-wave across the width. |
| **Wave** | Double wave (two humps). |
| **Rise** | Linear slope — one side rises. |
| **Bulge** | Fattens the middle (top up, bottom down). |

```
const t = Yappy.createElement('text', 200, 200, 360, 120, { containerText: 'WARP', fontSize: 96 });
Yappy.setSelected([t]);
Yappy.applyWarpPreset('arc', 0.6);   // bend -1..1 (the slider's -100%..100%)
Yappy.applyWarpPreset('arc', 0.15);  // same preset, gentler — what dragging Bend does
Yappy.applyWarpPreset('flag', -0.5); // negative bends the other way
Yappy.bakeWarp();                    // make it permanent geometry
```

:::tip
For a fully custom envelope, use **Mesh Warp** (drag the orange control points) or **Envelope Distort** (4-corner) in the same Path menu.
:::

### Make with Top Object

Select some **artwork plus a shape on top**, then right-click → **Envelope: Make with Top Object**. The top shape becomes the envelope (consumed), and the artwork is squeezed into its *silhouette* — text into a heart, a logo into a circle, etc. `Yappy.envelopeWithTopObject()`. Bake with **Apply / Bake Warp** to make it permanent.

## ✂️ Knife & Scissors

Right-click → **Knife / Scissors** to enter the cut tool (in the Pro Vector workspace it is also in the toolbox on the left, key <kbd>C</kbd>). It does two things depending on your gesture:

- **Knife** — *drag across* one or more objects and it cuts **along the path you draw**, curves and all. A filled shape is divided only where your stroke goes right through it; a stroke that stops inside a shape leaves it whole, and a loop drawn inside a shape cuts that piece out. Hold <kbd>Alt</kbd> while you drag for a **straight cut** instead (add <kbd>Shift</kbd> for 45° steps); a straight cut is extended across the shapes it touches, so it divides them even if it ends inside. With nothing selected the Knife cuts everything it crosses; with a selection it only cuts those. <br />**Filled shapes** are sliced into separate, fully-closed pieces. **Lines and open paths keep their nature**: they're split at each crossing into shorter lines rather than being turned into filled shapes, so cutting a drawn stroke gives you two strokes. The crossings are found on the curve itself, so a stroke that bulges across the knife line is cut where it really crosses. One knife drag across the same wavy line several times cuts it at every crossing, and the whole drag is a single undo step.
- **Scissors** — *click once on a path*, and it cuts **exactly where you clicked**, including in the middle of a curve. A closed shape opens there into a single open path; an open path splits into two. Non-path shapes are converted to a path first.
  - **It snaps to anchors.** As you move the pointer, a small marker shows where the click will cut. Within 8 screen pixels of an anchor, the marker fills in and the cut lands exactly on that anchor. The two ends of an open path are not snap targets, because a cut there divides nothing; over one, the marker is crossed out.
  - **Compound paths stay compound.** Cutting one ring of a compound path (the counter of an *o*, the hole in a donut) opens that ring and keeps it in the same compound path, so holes stay holes. Use **Release Compound Path** to separate the rings.
  - **Rotated, flipped and slanted paths** are cut where you see them, and the pieces stay exactly where the path was drawn.

Press <kbd>Esc</kbd> to exit the tool.

:::note
**Rounded corners survive the cut.** Cutting converts the shape to a path first, and that conversion now carries the corner radius across as real arcs — so slicing a rounded rectangle (a packaging panel, a UI card) leaves the uncut corners as round as they were instead of squaring them off. The same applies anywhere else a shape becomes a path: Warp presets, Pathfinder, Convert to Path.
:::

:::tip
**Cutting doesn't move the shape, and the pieces are still curves.** The Scissors subdivides the curve at the cut point rather than approximating it, so the two halves trace exactly the outline the original did — cut a circle anywhere and the pieces still sit on a perfect circle. The Knife is exact too: each piece keeps the shape's own curves, cut at the precise point where your stroke crosses them. Cut a circle in half and each half is its two original arcs plus the straight cut — three anchors, with a corner at each end of the cut. A freehand cut follows the stroke you drew. Real corners, the shape's own and the cut's, stay sharp, so a knifed rectangle keeps square corners and flat sides. Shapes with holes keep their holes.
:::

```
// slice a rectangle in half with a vertical knife line
const r = Yappy.createRectangle(100, 100, 200, 120, { backgroundColor: '#3b82f6' });
Yappy.knife({ x: 200, y: 60 }, { x: 200, y: 260 }, [r]);  // → two pieces

// freehand: cut along a wavy path, as a plain drag in the tool does
const wave = Array.from({ length: 30 }, (_, i) => ({ x: 80 + i * 10, y: 160 + 20 * Math.sin(i / 3) }));
Yappy.knifePath(wave);

// cut a circle open at its 45° point — not at whichever anchor happens to be nearest
const circle = Yappy.createPath(circleAnchors, { closed: true });
Yappy.splitPath(circle, { x: 370.7, y: 229.3 });   // opens exactly there

// snap the cut to an anchor within 8 units of the point, as a click in the tool does at 100%
Yappy.splitPath(path, { x: 396, y: 402 }, { snapRadius: 8 });
```

## ⟋ Segment Delete — remove a line between its crossings

Turn on **Segment Delete** from the Pro Vector toolbox (the slash button after Knife / Scissors), from the **Path** group of the Vector Tools panel, or from the Command Palette (*Segment Delete*). It removes the **stretch** of a line between the places where the line crosses something: another object's outline, another part of the same object, or itself. It is the quick way to trim the overshoot off construction lines, or to clear out the parts of a sketch you drew too long.

- **Click a stretch** and it goes, as far as the crossings at its ends (or the end of the line). Before you click, the stretch under the pointer is drawn in red, so you see exactly what will go. The click picks the nearest outline within 5 screen pixels; of two at the same distance, the one on top.
- **Drag a box** and every stretch the box touches goes, on all objects at once. A short drag that reaches nothing acts as a click where you pressed.
- **<kbd>Alt</kbd>+drag** a freehand stroke and every stretch it crosses goes.

What is left:

- **The object stays one object, with its id.** A line that loses its middle stretch keeps both ends as one path with two pieces. Use **Release Compound Path** to separate them.
- **A closed outline that loses a stretch opens**, and what is left runs on over its start point as one piece. A closed outline that nothing crosses is a single stretch, so a click removes it whole. An object with nothing left is deleted.
- **Paths, lines, arrows, Pencil strokes and the basic shapes** (rectangle, ellipse, polygon, star, diamond, triangle and the like) can lose stretches; a shape becomes a path when it does. Diagram shapes with text inside, such as UML classes, are left alone.
- **Every visible object cuts**, including locked ones; text and pictures do not. Locked objects and objects on locked or hidden layers lose nothing.
- **Curves stay curves.** The cut lands on the curve itself, and what is left traces the original exactly.
- **A fill still closes across the gap.** An open path with a fill is filled as if it were closed, the same as after a Scissors cut. Set the fill to none if you want just the outline.

One click or drag is one undo step. Press <kbd>Esc</kbd> or **Done** to leave the tool.

```
// two cutters across a line, then remove the stretch between them
const line = Yappy.createPath([{ x: 200, y: 300, kind: 'corner' }, { x: 600, y: 300, kind: 'corner' }], { closed: false });
Yappy.createPath([{ x: 300, y: 200, kind: 'corner' }, { x: 300, y: 400, kind: 'corner' }], { closed: false });
Yappy.createPath([{ x: 500, y: 200, kind: 'corner' }, { x: 500, y: 400, kind: 'corner' }], { closed: false });
Yappy.segmentDelete({ at: { x: 400, y: 300 } });              // → 1 object changed: the line keeps 200–300 and 500–600

Yappy.segmentDelete({ rect: { x: 280, y: 280, width: 40, height: 40 } });   // every stretch the box touches
Yappy.segmentDelete({ stroke: [{ x: 250, y: 280 }, { x: 250, y: 320 }] }); // every stretch the stroke crosses
Yappy.toggleSegmentDelete(true);                               // the tool itself
```

## ➕ Generative Shapes — Spiral, Arc, Grids

Right-click on empty canvas → **Insert** to drop a spiral, arc, rectangular grid, or polar grid at the cursor. Each is a real, editable path/line set you can restyle or node-edit. They're also fully parameterised in the API:

```
// Archimedean spiral: centre, radius, turns, decay(0..1 tightens turns)
Yappy.createSpiral(300, 300, 120, 4, 0.15);

// circular arc: centre, radius, start°, end° (clockwise from +x)
Yappy.createArc(300, 300, 120, 0, 270);

// rectangular grid: x, y, w, h, rows, cols  (a grouped set of lines)
Yappy.createRectGrid(100, 100, 240, 180, 4, 6);

// polar grid: centre, radius, rings, spokes
Yappy.createPolarGrid(300, 300, 140, 4, 12);

// full-composition texture overlay: 'noise' (film grain) or 'grunge' (soft blotches)
Yappy.addTextureOverlay('noise');
Yappy.addTextureOverlay('grunge', { opacity: 20, color: '#2b1d14', scale: 1.5 });
```

:::tip
Grids return one **group** so they move as a unit — double-click to enter the group and edit individual lines, or ungroup (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>G</kbd>). A spiral pairs nicely with **Width**-style tapering via the inkbrush, and an arc is the basis for **Type on a Path**.
:::

:::tip
**Noise Texture** / **Grunge Texture** (Vector Tools → Insert) cover the active artboard — else the page, else your artwork’s bounding box — with a procedural grain rectangle already set to *Multiply* at 14% opacity. It’s the one-click version of importing a grungy photo, stretching it over the picture and dialling the opacity down, and it keeps large flat colour areas from reading as dead. See **Masks, Appearance & Trace → Pattern Fills** for the per-shape controls.
:::

## ✍️ Single-line text — letters as pen strokes

**Create Outlines** and `Yappy.tex` both turn text into *filled glyph shapes*. For two jobs that's the wrong shape:

- **Handwriting that writes itself.** The draw-on reveal traces a path beautifully, but tracing a glyph's *outline* draws its silhouette — an **o** appears as two circles, not as one pen stroke.
- **Pen plotters and engravers**, which need a centreline and can't invent one from an outline.

A single-line (stroke) font *is* the centreline. The quickest way in is the **Command Palette**: press <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>K</kbd>, type **Hershey** (or *stroke text*) and pick a face — **Stroke Text: Hershey Simplex…**, *Duplex*, *Sans*, *Script* or *Gothic*. Type the words into the prompt and they land centred in the drawing area, 48px cap height, selected and ready to move, restyle or animate. From a script, `Yappy.strokeText` does the same with every option, producing one editable path per letter:

```
const t = await Yappy.strokeText(120, 200, 'Hello', { font: 'hershey-script', fontSize: 72 });
Yappy.drawIn(t.ids, 600, { stagger: 90 });   // writes itself, letter by letter
```

### The faces

| Id | Looks like |
| --- | --- |
| `hershey-simplex` | Clean single-stroke sans — the default, and the one to plot with |
| `hershey-duplex` | Double-stroked, so it reads as the "bold" |
| `hershey-sans` | Geometric, Futura-ish |
| `hershey-script` | Joined handwriting |
| `hershey-gothic` | Blackletter |

`Yappy.strokeFonts()` lists them. These are Dr A. V. Hershey's 1967 letterforms — the data every plotter has used since — not fonts your system provides, so they look the same everywhere.

### What you get

One `path` element per glyph, grouped so the word drags as one object. Each letter is an ordinary path: restyle it, animate it, edit its points with the Node tool, export it to SVG. Because they're real paths, `Yappy.drawIn` traces them, which is what makes the handwriting effect work — and in **sketch** style it traces the hand-drawn strokes themselves, so the reveal ends exactly on the finished letterform instead of popping into it.

| Option | Default | Meaning |
| --- | --- | --- |
| `font` | `hershey-simplex` | One of the ids above |
| `fontSize` | 32 | **Cap height** in px, same as `tex` |
| `letterSpacing` | 0 | Extra px between letters; negative tightens |
| `lineHeight` | 1.6 | Multiple of `fontSize` between baselines |
| `align` | `left` | `left` / `center` / `right`, for multi-line text |
| `strokeColor`, `strokeWidth`, `opacity`, `renderStyle` | — | Applied to every letter |
| `group` | true | Group the letters so the word moves as one |

:::tip Pen plotters
Stroke text exports to SVG as open paths with no fill, which is exactly what plotter software (AxiDraw, Inkscape's extensions, GRBL senders) expects. Outlined text gives those tools a shape to trace *around* instead of a line to draw.
:::

:::note Coverage
Hershey faces cover ASCII 32–126. Characters outside that — accents, emoji, non-Latin scripts — are skipped and listed in the returned `missingChars`, rather than silently drawn as something else. For those, use ordinary text or **Create Outlines**.
:::

## ↕ Vertical Type

Select a text object, then right-click → **Vertical Type** to stack its characters top-to-bottom. Each line you type (each `\n`) becomes its own column, and columns advance **right→left** — the classic vertical-signage / CJK orientation. The text box **resizes to fit** the columns, so the selection bounds and hit-area match exactly; editing the text re-flows and re-sizes it, and **Vertical Align** (top / middle / bottom) positions the columns. Toggle it off to re-flow back to a normal horizontal box.

```
const t = Yappy.createText(160, 120, 'SALE\\nNOW', { fontSize: 40 });
Yappy.setTextVertical(t, true);   // stack vertically
Yappy.setTextVertical(t);         // toggle back to horizontal
```

## 🫧 Symbol Sprayer

Make a **Symbol** first (select artwork → Symbols panel → *＋*, or ` Yappy.createSymbol()`). Then in the Symbols panel click the **spray-can** button on that symbol and **drag on the canvas** — instances scatter along your stroke, spaced by the brush radius (drag slower for denser coverage) with random size variation. Press <kbd>Esc</kbd> to stop.

Because every dab is an ordinary symbol *instance*, redefining the symbol updates them all at once, and you can move, rotate, or recolour any of them with the normal tools.

```
// build a symbol from a shape
const dot = Yappy.createCircle(0, 0, 24, 24, { backgroundColor: '#8b5cf6' });
const sym = Yappy.createSymbol('confetti', [dot]);

// arm the sprayer (then drag on canvas), or spray programmatically:
Yappy.toggleSymbolSprayer(sym);
Yappy.spraySymbols(sym, [
  { x: 200, y: 200 }, { x: 240, y: 215 }, { x: 285, y: 235 }, { x: 330, y: 250 },
], { scaleJitter: 0.3 });
```

## 🪣 Live Paint Bucket

Draw overlapping shapes (even unfilled outlines), select them all (≥2), then right-click → **Live Paint Bucket**. The shapes become a **Live Paint group** and the cursor turns into a bucket — **click any enclosed region** to flood it with the active fill colour, just like colouring a line drawing. Two overlapping circles give three paintable regions (two crescents + the central lens); three give seven.

The fills are **live**: drag, scale, or rotate any source outline and every region recolours and reshapes to follow — the colour stays pinned to “the lens”, “that crescent”, and so on. The region fills sit beneath the outlines and are inert (you always grab the source shapes), so you can keep tweaking the artwork and the colouring keeps up.

```
// outline art → live paint group → flood regions
const a = Yappy.createCircle(120, 160, 140, 140, { backgroundColor: 'transparent', strokeColor: '#111' });
const b = Yappy.createCircle(210, 160, 140, 140, { backgroundColor: 'transparent', strokeColor: '#111' });
Yappy.makeLivePaint([a, b]);
Yappy.livePaintFill({ x: 215, y: 230 }, '#22c55e');  // the overlap lens
Yappy.livePaintFill({ x: 160, y: 230 }, '#3b82f6');  // left crescent

// move a source — the fills follow automatically
Yappy.updateElement(b, { x: 230 });

// bake it back to plain shapes when you're happy
Yappy.releaseLivePaint(/* groupId */);
```

:::tip
Live Paint shares the same atomic-region engine as the **Shape Builder** — Shape Builder *merges/deletes* regions into new geometry, Live Paint *colours* them while keeping the originals editable. Bounded to 8 source shapes per group.
:::

## 🖊 Width Tool — variable-width strokes

Select an open path, then right-click → **Width Tool**. Press on the path and **drag away from it** — the drag distance becomes the stroke width at that point, so the line swells and tapers like a calligraphic nib or a brush stroke. Add as many width points as you like; the thickness interpolates smoothly between them. Press <kbd>Esc</kbd> to exit, and right-click → **Reset Width** to go back to a uniform stroke.

```
// a calligraphic stroke: thin → thick → thin
const s = Yappy.createPath([
  { x: 80, y: 240, kind: 'smooth' },
  { x: 240, y: 120, kind: 'smooth' },
  { x: 400, y: 240, kind: 'smooth' },
], { strokeColor: '#0f172a', strokeWidth: 3 });
Yappy.setWidthPoint(s, 0.0, 2);    // t (0..1 along the path), width
Yappy.setWidthPoint(s, 0.5, 44);
Yappy.setWidthPoint(s, 1.0, 2);

Yappy.clearWidthProfile([s]);      // back to a uniform stroke
```

### Width profiles — one-click stroke shapes

Dragging width points by hand is the precise route; most of the time you want a named shape. Select a stroke and the Properties panel shows a **Width Profile** row of small drawn ribbons — click one and the stroke takes that shape. They’re also on the Command Palette (“Width Profile: …”).

| Profile | Shape |
| --- | --- |
| **Uniform** | A plain, even stroke (removes the profile). |
| **Bulge** | Pointed at both ends, widest in the middle — a leaf. |
| **Waist** | Full at both ends, pinched in the middle. |
| **Taper out** | Full weight at the start, tapering to a point. |
| **Taper in** | Starts at a point, growing to full weight. |
| **Chisel** | Holds full weight, then tapers away at the end. |
| **Oval** | Nearly even, rounded off at both ends. |

A profile **shapes** a stroke without making it heavier: the widest point is the stroke weight you already set, so switching profiles never changes how heavy the artwork reads. On a mixed selection each stroke is shaped relative to *its own* weight, so a thin line and a thick one stay thin and thick. Once you nudge width points by hand the row reports **Custom** rather than pretending a preset is still applied.

```
Yappy.setWidthProfile('bulge');           // the selection
Yappy.setWidthProfile('taper-out', [id]); // specific ids
Yappy.setWidthProfile('uniform', [id]);   // back to a plain stroke
Yappy.getWidthProfile();                  // 'bulge' | null (null = custom / mixed)
Yappy.widthProfiles;                      // the list, with labels
```

:::tip
The variable stroke renders as a filled ribbon, so it exports as true vector and prints crisply — and it appears in both drawing styles, since it’s a fill. Width applies to **open paths** (the calligraphy use-case); closed shapes keep their uniform stroke, and picking a profile for one says so rather than storing something invisible. A line or arrow is converted to a path first.
:::

:::note
**Width points are absolute.** A profile is fitted to the stroke weight at the moment you pick it, so changing *Stroke width* afterwards won’t rescale it — click the profile again to re-fit. (Cutting a path also drops its profile: the positions along the path no longer mean the same thing on a shorter piece.)
:::

## ✒️ Curvature & Reshape

**Curvature** (Command Palette → “Curvature”) lets you click a series of points and fits a smooth curve *through* them, updating live — click the first point to close, Enter/double-click to finish, Backspace to undo a point. **Reshape** grabs the nearest point on a path and bends it (neighbours follow with a falloff) while the path's endpoints stay pinned.

```
Yappy.createCurvature([{x:80,y:200},{x:200,y:120},{x:320,y:200}]);  // smooth path through points
Yappy.toggleReshapeTool(true);   // then drag a path to bend it
```

## 🖌 Blob Brush & Path Eraser

**Blob Brush** paints filled shapes — drag to lay down a stroke and it becomes a filled path; overlapping strokes of the *same colour* merge into one organic blob. **Path Eraser** is the destructive counterpart: drag to carve a swath out of shapes by boolean difference (splitting or notching real geometry). The rest of the shape keeps its exact curves; the erased edge comes back as smooth curves along the brush. On **lines and open paths** it removes the stretch of the stroke under the swath and leaves the rest as open strokes, cut exactly at the swath's edge; it no longer turns a stroke into filled shapes. <kbd>[</kbd> <kbd>]</kbd> resize either brush.

## 📌 Puppet Warp

Select a shape and turn on **Puppet Warp**: click it to drop pins, then drag a pin to bend the mesh around it while the other pins anchor their regions. Alt-click a pin to remove it. It drives the same smooth mesh-warp the Envelope tool uses, so the deformation is fluid.

```
const r = Yappy.createRectangle(120,120,200,140,{ backgroundColor:'#c4b5fd' });
Yappy.togglePuppetWarp(true);
Yappy.addPuppetPin(r,120,120); Yappy.addPuppetPin(r,320,120);     // anchors
const c = Yappy.addPuppetPin(r,220,190); Yappy.movePuppetPin(r,c,300,110); // pull
```

## 📐 Perspective Grid

Turn on the **Perspective Grid** (Vector Tools palette, or the command palette) for a perspective drawing aid — a horizon with its vanishing points and converging guides. Drag a vanishing point or the horizon to set up the scene; the grid is anchored to the drawing, so it pans and zooms with your artwork. With a shape selected, the **Left / Floor / Right** buttons project it onto that plane (foreshortened toward the vanishing points). <kbd>Esc</kbd> or **Done ✕** exits.

### Settings (the ⚙ button)

- **Mode** — **1-pt** (one vanishing point, plus free horizontals and verticals), **2-pt** (left + right vanishing points, verticals stay vertical) or **3-pt** (a third vanishing point below the horizon, so verticals converge too). The **3rd VP** slider sets how far below the horizon that point sits — drag its handle directly when it is on screen.
- **Density** — how many guides are drawn per fan (4–40). Display only; snapping does not care how many lines you can see.
- **Snap to perspective lines** — on by default, with a **Tolerance** (how far off a ray you can be and still be captured) and a **Strength**.
- **Reset grid** — puts the vanishing points back on the current view.

Everything here is remembered between sessions, so you set the scene up once.

### Soft snap

While the grid is on, the **line**, **arrow**, **curve** and **pen** tools are pulled toward the nearest perspective ray — including the pen's Bézier *handles*, which is what lets a curve leave an anchor in perspective. The pull is deliberately *soft*: at **100%** strength a segment locks onto the ray, and below that it is only biased toward it, so freehand-feeling curves stay drawable. Rectangles and other box shapes are left alone (a box has no single direction to aim), and freehand pen/brush strokes are never snapped.

:::note
**Precedence.** A connector snapping to a shape wins over the grid; <kbd>Shift</kbd> gives you the plain 15° constraint instead; the grid beats grid-snap (which would otherwise drag the endpoint straight back off the ray); and <kbd>Alt</kbd> ignores the grid entirely for that stroke.
:::

```
Yappy.togglePerspectiveGrid(true);
Yappy.setPerspectiveGrid({ mode: 3, density: 20, snapAngle: 10, snapStrength: 1 });
Yappy.getPerspectiveGrid();     // current config
Yappy.projectToPlane('right');  // foreshorten the selection onto the right wall
Yappy.resetPerspectiveGrid();
```

## ✦ Lens Flare, Touch Type & Slice

- **Lens Flare** (right-click canvas → Insert → Lens Flare): a glow + rays + halo rings + ghost reflections, grouped.
- **Touch Type** — per-letter styling on a single-line text element *or* a **shape's label** (right-click → Touch Type, or the command palette). **Select several letters at once**: <kbd>Shift</kbd>-click to extend a range, or **drag a box** across glyphs (<kbd>Ctrl/Cmd</kbd>+<kbd>A</kbd> selects all). Then drag to move, <kbd>[</kbd><kbd>]</kbd> scale, <kbd>,</kbd><kbd>.</kbd> rotate, or use the floating **A−/A+/↺/↻** buttons, **colour swatch** and **font dropdown** — all applied to every selected glyph. <kbd>Ctrl/⌘</kbd>-click adds any individual letter (discontiguous). On tablets, **pinch to scale** and **two-finger twist** work too. **Exit** by clicking outside the element, pressing <kbd>Esc</kbd>, or **Done ✕**.
- **Custom & Google fonts**: the **Font** dropdown (property panel and the Touch Type controls) is searchable — type to filter, <kbd>↑</kbd>/<kbd>↓</kbd> + <kbd>Enter</kbd> to apply, each row previewed in its own face — and **hovering a font (or arrowing to it) previews it on the selected text**, as in Illustrator. Move off the list or press <kbd>Esc</kbd> and the original font comes back; only a click (or <kbd>Enter</kbd>) applies it, as one undo step. It stays on screen no matter how many fonts you've added. From it choose **＋ Add font…** to upload a `.ttf/.otf/.woff/.woff2`, or **🔍 Google Fonts…** to search a curated list of popular Google Fonts. The picker docks to the right with the canvas still visible: each click — or <kbd>↑</kbd>/<kbd>↓</kbd> + <kbd>Enter</kbd> from the search box — applies the font to your selection live (marked *✓ applied*), so you can try fonts back-to-back and close with **Done**, <kbd>Esc</kbd>, or ✕ when happy. Added fonts load immediately, persist across reloads, and work like any built-in font.
- **Font Family and Font Style are two dropdowns**, as in Illustrator. Font files are named `Family-Weight` (`Montserrat-Light`, `Montserrat-SemiBoldItalic`), so adding a whole family used to fill the list with entries that looked like unrelated typefaces. They are now grouped: **Font** lists each family once, and **Style** beneath it lists that family's weights and italics (*Light, Regular, SemiBold, Bold Italic…*). Switching family keeps the style you were in wherever the new family has it — Montserrat SemiBold → a family whose heaviest is Bold lands on Bold rather than resetting to Regular. The **Style** row only appears when the family actually has more than one style.
- **Variable fonts** work from a single file. Google Fonts downloads are variable files named like `Roboto-VariableFont_wght.ttf`. Add that one file with **＋ Add font…** and it shows up as *Roboto*, with every weight it supports (*Thin, Light, Regular, Medium, SemiBold, Bold, Black…*) in the **Style** dropdown, drawn from the font's real weight axis rather than a faked bold. There's no need to add each static weight. Google ships italics as a second file (`Roboto-Italic-VariableFont_wght.ttf`); add it too and the italic weights join the same family. Yappy reads the weight range from the file (TTF, OTF, WOFF). For WOFF2 it trusts the `VariableFont_wght` / `[wght]` in the file name and assumes Thin–Black. A file with a width (`wdth`) axis also gets a **Width** control (see *Font weights and width* in Drawing Tools); other axes are not exposed. Fonts you added before this version are detected on the next reload. **Create Outlines** can only outline a variable font at its default weight (usually Regular); for other weights, add that static file. The **Bold** and **Italic** buttons still work and are a two-state view of the same thing: Bold lights up for anything SemiBold or heavier.
- **Weight is the full 100–900 axis** (`fontWeight: 300` for Light, `600` for SemiBold, …), not just on/off bold, so Light and Black are reachable from the API as well as the Style dropdown. The old `fontWeight: true` and `'bold'` still work and mean 700 — documents made before this keep rendering exactly as they did.
- **Letter spacing**: the **Letter Spacing** property (Text group) tightens or loosens tracking on text elements, **shape labels** and **connector labels** alike, applied through measurement, wrapping, in-place editing and drawing (`Yappy.createElement(type, x, y, w, h, { letterSpacing: 2 })`).
- **Line spacing (leading)**: the **Line Spacing** property (Text group) sets how far apart the lines sit, as a *multiple of the font size* like CSS `line-height` — **1.2** unless you change it, `1` for solid setting, `2` for double-spaced. A multiple rather than a pixel value, so resizing the text keeps the spacing proportional and it still means something when rich-text runs on the same line have different sizes. Applies to text elements, shape labels and rich text, and follows through wrapping, auto-height, in-place editing and SVG/PNG/PDF export (`Yappy.createElement(type, x, y, w, h, { lineHeight: 1.6 })`).
- **Slice** (Command Palette → Slice): drag a rectangle to export exactly that region as a PNG (`Yappy.exportRegion(x,y,w,h)`). Artboards remain for persistent named export regions.

## 📊 Graph data · 🫧 Symbolism brush · 🪣 Live Paint Selection

- **Graph tool**: bar & pie charts are data-driven — right-click a chart → “Edit Chart Data…”, or `Yappy.setChartData(id, [10,80,45,95])`. For a real chart with categories, series, axes and a legend that goes to PowerPoint as a chart, use a **data chart** (Design Studio ▸ Charts).
- **Symbolism brush** (the symbol sub-tools): brush over sprayed symbol instances to *Sizer* (scale), *Spinner* (rotate), *Shifter* (nudge), *Screener* (fade), *Stainer* (tint) or *Styler* — pick a mode in the hint bar, <kbd>[</kbd><kbd>]</kbd> resize, Alt reverses.
- **Live Paint Selection**: in the Live Paint tool the face under the cursor highlights; click to fill it, or **Alt-click to clear** that face's colour.

## ✒️ Pen / Vector Path — anchors, curves & the Clock Method

Grab the **Pen** (<kbd>P</kbd>): *click* drops a corner anchor, *click-drag* drops a smooth anchor and pulls out its Bézier handles, and clicking the first anchor closes the path. <kbd>Enter</kbd>/<kbd>Esc</kbd> (or double-click) finishes; <kbd>Backspace</kbd> removes the last anchor.

**Straight segments (45° constrain).** Hold <kbd>Shift</kbd> *between* clicks and the next point snaps to the nearest **45°** from the previous anchor, as in Illustrator, so horizontal, vertical and diagonal segments are one click rather than a steady hand. (The Line and Arrow tools keep their finer 15° steps.) It takes precedence over Snap to Grid for that click (the grid would pull the point back off the angle). The rubber-band preview shows the constrained position, so what you see is where the anchor lands — and clicking the first anchor still closes the path with <kbd>Shift</kbd> held.

**Fixing points without leaving the Pen.** While dragging out an anchor, hold <kbd>Space</kbd> to move the anchor itself (its handles come with it); let go to go back to shaping the curve. <kbd>Ctrl</kbd>/<kbd>⌘</kbd>-drag an anchor or handle you already placed to fix it without ending the path. With a path selected and the Pen idle, click its outline to add an anchor (the cursor shows **+**) or click an anchor to delete it (the cursor shows **−**). The full gesture list is in the Vector Paths doc.

**Clock Method (90°/45° constrain).** Hold <kbd>Shift</kbd> while dragging a handle to snap it to the nearest 45° — straight to 12/3/6/9 o'clock for clean, editable curves. Don't have a keyboard? Toggle the **90°/45°** button in the floating Pen bar, or rest a **second finger** on the canvas while you drag with the stylus (the Procreate-style constrain modifier). Both constrain modes share that toggle, so tablet users get straight segments as well as clean handles.

:::note
**Shift means two things.** Which one you get depends on whether the button is down: *between* clicks it aims the segment (45°), *during* a drag it aims the handles (45°). They never apply at once, so there is nothing to switch between.
:::

**Breaking a handle (cusps).** A smooth anchor keeps its two handles in line with each other — move one and the other swings to stay opposite. Hold <kbd>Alt</kbd> while dragging a handle to **break that pairing**: the handle you are dragging moves on its own and the other stays put, so one side of the anchor can curve while the other runs straight into it. That's how you get a teardrop, a petal tip, or the sharp join in a script letterform.

It works in both places you touch a handle — while *drawing* with the Pen (hold <kbd>Alt</kbd> partway through the drag that pulls the handles out), and when *editing* an existing anchor with the Node tool (<kbd>N</kbd>, or double-click the path). The break is permanent, not just for that drag: the anchor becomes a *corner*, so letting go of <kbd>Alt</kbd> won't snap the two sides back into line. To pair them up again, <kbd>Alt</kbd>-click the anchor to convert it back to smooth.

**Corner ↔ smooth *while you are still drawing*.** <kbd>Alt</kbd>-click an anchor you have already placed and it flips between the two — no need to finish the path and come back with the Node tool. This is the one to reach for after a curve: the anchor that ended it keeps an outgoing handle, so the *next* segment leaves curved too whether you wanted that or not. <kbd>Alt</kbd>-click that anchor to retract its handles and the path carries on straight from the cusp. <kbd>Alt</kbd>-clicking a plain corner does the reverse, fitting a smooth pair aimed along its neighbours.

:::note
<kbd>Alt</kbd>-clicking the **first** anchor converts it like any other rather than closing the path — so you can put a cusp at the start of a shape you are about to close. Click it without <kbd>Alt</kbd> to close.
:::

**Knowing when a click will close the path.** Bring the cursor within a few pixels of the first anchor and a **hollow blue ring** appears on it: that is the "this click closes the shape" signal. No ring means the click adds another anchor instead. (The filled blue dot is a different thing — it marks the end of an *existing* open path you can continue from.)

**Editing anchors** (**Node tool** — press <kbd>N</kbd> or double-click the path; the Select tool moves and resizes, it no longer shows anchors):

| Action | Desktop | Tablet / touch |
| --- | --- | --- |
| Smooth ↔ Corner | <kbd>Alt</kbd>-click the anchor (also works mid-draw with the Pen) | **Tap** the anchor, or long-press → *Make Smooth/Corner* |
| Break the handle pair (cusp) | <kbd>Alt</kbd>-drag the *handle* | Long-press the anchor → *Make Corner*, then drag each handle |
| Delete anchor | <kbd>Ctrl/⌘</kbd>-click the anchor | Long-press the anchor → *Delete Anchor* |
| Insert anchor | <kbd>Alt</kbd>-click the path outline | Long-press the outline → *Insert Point Here* |
| Bend an edge into a curve | Drag the edge between two anchors | Drag the edge |
| Move the whole shape | Drag inside it | Drag inside it |
| Constrain handles 90°/45° | Hold <kbd>Shift</kbd> while dragging | **90°/45°** toggle, or second-finger contact |
| Constrain segment to 45° (Pen, while drawing) | Hold <kbd>Shift</kbd> between clicks | **90°/45°** toggle, or second-finger contact |

:::note
**Alt on an anchor vs. Alt on a handle.** They do different things, and which one you get depends on what is under the cursor: on the *anchor dot*, <kbd>Alt</kbd>-click converts smooth ↔ corner; on the *handle* at the end of a control arm, <kbd>Alt</kbd>-drag breaks the pair.
:::

### ◜ Live Corners — round the corners of any path

Rectangles have their own **Roundness** and four independent **Corner** sliders, and polygons, triangles and stars have a **Roundness** slider that keeps them live shapes (see *Geometric Shapes*). Everything with corners — pen paths, traced artwork, anything you converted to a path, and polygons or stars whose corners you want to round one by one — rounds through **Vector Tools → Corners**. Drag the **Radius** slider and the corners fillet live.

- **It is non-destructive.** The radius is stored on the anchor and the rounded outline is rebuilt every time the path is drawn — so the anchor you edit is still the original sharp corner. Move it, and the rounding follows. Set the radius back to 0 (or hit **Reset corners**) and the corner returns exactly.
- **Some corners or all of them.** With nothing but the object selected, every corner rounds. Select individual anchors with the **Nodes** tool first and only those round — the panel header tells you which scope you are in.
- **Radius is in pixels**, not a percentage. A rectangle's roundness is a percent of its shorter side so it survives resizing; an open path has no “shorter side”, so paths use real units.
- **It clamps itself.** A corner can never eat more than half of either neighbouring segment, so two rounded corners on a short edge shrink together instead of crossing over. Drag past the limit and it simply maxes out.
- **Corner rings on the canvas.** With the **Nodes** tool on, every corner that can be rounded shows a small orange ring just inside it (hollow while the corner is sharp, filled once it is rounded). **Drag the ring into the corner** to round it; a readout by the pointer shows the size. The ring of a picked anchor rounds all picked anchors together; hold <kbd>Shift</kbd> as you press to round every corner of the path. <kbd>Alt</kbd>+click a ring for the next corner shape (Round → Scallop → Chamfer). A path with more than 32 corners shows rings only on picked anchors, and corners too small to round by hand show none.
- **Three corner shapes.** Under the Radius slider, pick **Round** (an arc that softens the corner), **Scallop** (an arc centred on the corner that bites into it) or **Chamfer** (a straight cut). The button applies to the rounded corners in scope and keeps their size; it is also the shape new rounding gets. For Scallop and Chamfer the number is the **distance from the corner** along each side, not a radius.
- **Corners between curves** round too. The trim distance comes from the angle, so an obtuse elbow and a sharp spike with the same radius look like the same amount of rounding.
- Applying it to a non-path shape **converts it to a path first** (the same thing Illustrator does to a live shape). Rectangles and diamonds are left alone — they'd lose their own corner controls.

```
                    // Live Corners from the API
Yappy.setPathCornerRadius(12);              // all corners of the selection
Yappy.setPathCornerRadius(12, [pathId]);    // a specific path
Yappy.setPathCornerRadius(0);               // un-round

// only certain anchors: {id, sub, i} — sub = subpath index, i = anchor index
Yappy.setPathCornerRadius(20, [pathId], [{ id: pathId, sub: 0, i: 1 }]);

// corner shape: 'round' | 'scallop' | 'chamfer'
Yappy.setPathCornerRadius(10, [pathId], undefined, 'chamfer'); // size and shape together
Yappy.setPathCornerStyle('scallop');        // restyle, keep the sizes

// read it back: value (and style) are null when the scoped corners disagree
const { value, max, count, style } = Yappy.getPathCornerRadius();
```

## 📐 On-canvas measurement

**Transform HUD.** Select anything and a small badge rides just below it showing its live **W × H** and position **X, Y** (from the page's top left corner, in a document with pages) — plus the **rotation ∠** when a single object is turned. It updates as you drag, resize, or rotate, so you always know the exact size and placement without opening a panel. A multi-selection reports its combined bounding box. (The badge is passive — it never blocks the canvas — and hides in Presentation mode.)

**Measure tool** (☰ → **Panels** → **Measure Tool**): drag a line across the canvas to read its **distance** and **angle**. For a diagonal drag it also draws the **right triangle** with its **Δx** and **Δy** legs labelled, so you can read the horizontal and vertical spans at a glance. If you *select a single shape first*, the tool shows a card with that shape's **W/H, area, and perimeter**, measured on its real outline (lines report their length). Pair it with **Rulers & Guides** (<kbd>Alt</kbd>+<kbd>R</kbd>), **Snap to Grid** (<kbd>Shift</kbd>+<kbd>;</kbd>), and the alignment/equal-spacing guides that appear while you drag for precise layout. Scripting: `Yappy.measureShape(id)` returns `{ width, height, area, perimeter }`. <kbd>Esc</kbd> exits.

**Snap to point.** With object snapping on, dragging an element makes its corners, edge midpoints, centre — and the anchor points of vector paths — **snap onto another element's matching points** when they line up on both axes. A small magenta diamond marks where it locked, so you can butt shapes corner-to-corner (or onto a path anchor) exactly, not just align a single edge. It also snaps to **path intersections** — the points where two other objects' outlines cross — so you can drop a corner right where two lines or edges meet. Hold <kbd>Shift</kbd> while dragging to suspend snapping. The **Pen** and the **Node tool** snap too, to other shapes' nodes, crossings, midpoints, centres, perpendicular and tangent points and outlines, each with its own marker: see *Vector Paths → Snapping while you draw*.

**Fixed-angle constraint** (<kbd>Shift</kbd>). Hold <kbd>Shift</kbd> to lock to clean **15° increments** while you **draw a line/arrow**, **rotate** an element, or drag the **Measure** line — perfect horizontals, verticals, and 45° diagonals without guessing. The drag keeps its length; only the angle snaps. The rotation angle shows live in the transform badge, and the Measure line reports the locked angle.

**Measure to a neighbour** (<kbd>Alt</kbd>-hover). With one or more objects selected, hold <kbd>Alt</kbd> and hover another object: red dimension lines show the exact **pixel gaps** between your selection and that object, plus the distance from the selection to each edge of its **artboard** (or page). It's a read-only inspection — nothing moves — and the lines vanish the moment you release <kbd>Alt</kbd> or move off. This is the Illustrator/Figma "measure-the-gap" gesture. Scripting: `Yappy.measureBetween(idA, idB, includeArtboardEdges?)` returns the same gap segments (distance, orientation, kind). *(v1: axis-aligned bounding boxes.)*

**Dimensions on a shape.** Right-click a shape → **Dimensions** and pick one. It is a permanent, CAD-style line or label that updates as the shape moves, resizes, turns or animates, and it is saved with the drawing.

| Choice | What it shows |
| --- | --- |
| **Add Width**, **Add Height** | A line along that side, also when the shape is turned |
| **Add Radius**, **Add Diameter** | For circles |
| **Add Angle** | How far the shape is turned |
| **Add Length** | How long the outline or the line is |
| **Add Area** | The area inside a closed shape |
| **Between Two Points…** | Starts the Dimension tool, below |

Length and area follow the real outline: curves, rounded corners and holes count. For shapes made of several parts, such as icons, the area is approximate. **Remove Dimensions** takes them all off the shape.

### Dimension tool — between any two points

Start it from ☰ → **Panels** → **Dimension Tool**, the Command Palette (<kbd>Ctrl</kbd>+<kbd>K</kbd>, "dimension tool"), or the Pro Vector toolbox.

1. Click the first point.
2. Click the second point. You can also drag from the first to the second.
3. Click where the dimension line should go.

- **Points snap** to corners, midpoints, centres and crossings. A point on a shape **stays on that shape** when it moves, resizes, turns or flips. A point on empty canvas stays where it is.
- **Direction** is in the bar at the top. *Automatic* chooses from where you put the line: above or below measures across, left or right measures up and down, and near the points measures straight between them. *Aligned*, *Horizontal* and *Vertical* fix it.
- Hold <kbd>Shift</kbd> to keep the second point to **15° steps** from the first.
- **Move a dimension's line** by dragging it while no point is placed. This works on two-point dimensions.
- **Remove one:** click it, then press <kbd>Delete</kbd>.
- <kbd>Esc</kbd> goes back one step at a time, and then leaves the tool. Scrolling and zooming work throughout.

If you delete a shape that one end is on, that end stays where it was. If both ends lose their shapes, the dimension goes too. Undo brings it all back. A point on a curve follows the shape as a whole; it does not follow a single anchor you drag with the Node tool.

**In exports.** Turn on *Settings → Include Dimensions in Exports* to put dimensions in PNG, JPG, SVG and PDF files. The picture grows to fit lines that stand outside the artwork.

```
Yappy.addDimension(id, 'width');            // 'height' | 'radius' | 'diameter' | 'angle' | 'length' | 'area'
const d = Yappy.addPointDimension({ x: 0, y: 0 }, { x: 400, y: 0 }, { offset: 40, direction: 'horizontal' });
Yappy.updateDimension(d, { offset: 60 });   // move its line
Yappy.getDimensionValue(d);                 // 400: world px, before the drawing scale
Yappy.listDimensions();
Yappy.removeDimension(d);
Yappy.toggleDimensionTool(true);
```

Points given to `addPointDimension` attach to a shape when they are on its outline or centre. Pass `attach: false` to keep them free.

**Measurement units.** *Settings → Measurement Units* sets the unit for every readout and size field: the transform badge, the Measure tool, gap measuring, dimensions, rulers, and X, Y, W and H. Choose **px**, **mm**, **cm**, **m**, **in** or **ft** (96 px = 1 in). Feet show as feet and inches, to the nearest eighth: `12′ 6″`. Scripting: `Yappy.setMeasurementUnit('m')`.

### Drawing scale — plans at 1:50

Set *Settings → Drawing scale* when the real thing is larger than the page, such as a room, a garden or a machine. At **1:50**, a line 2 cm long on the page reads **1.00 m**.

- Pick a common scale, or an architect's one such as **1/4″ = 1′-0″**. For another, choose **Custom…** and type `1:75`, `75`, or `2:1` for something drawn larger than life.
- Nothing on the page changes size; only the numbers do. Sizes, dimensions, areas, the Measure tool and rulers show real lengths, and you **type** real lengths too: `w 3.6` makes a wall 3.6 m long.
- **Stroke widths, corner sizes, the grid and arrow-key nudges stay page lengths.**
- The scale is saved with the drawing. Drawings without one open at 1:1. A page can have a scale of its own; see below.
- A scale means nothing in pixels, so setting one while in **px** switches the unit to **mm**.

Scripting: `Yappy.setDrawingScale(50)`, `Yappy.getDrawingScale()`.

### A scale for each page

In a design document or a presentation, each page can have its own scale: a floor plan at 1:50 on page 1, and a window detail at 1:10 on page 2.

1. Go to the page and select nothing.
2. In the Properties panel, under **Drawing scale**, set **This page**. *Settings → Scale of (page name)* does the same.
3. To undo the choice, pick **Same as drawing**. That page then follows *Settings → Drawing scale* again.

- **Dimensions** use the scale of the page their shape or points are on. So does the Measure tool.
- **Size fields, rulers and typed values** use the scale of the selection's page, or of the current page when nothing is selected. Artwork beside the pages uses the nearest page's scale.
- **X, Y and ruler zero** count from the top left corner of that same page.
- The **page tab** shows the scale, such as `1:10`, on pages that have their own.
- A copied page keeps its scale. A new page follows the drawing's.
- **DXF at real size** puts every page at its own scale, with the pages side by side.
- Artboards have no scale of their own. **Remove Pages** keeps the scale when all pages share one; otherwise the drawing's scale is used, and a message says so.
- In a presentation the control appears in the Properties panel once the unit is not **px**.

Scripting: `Yappy.setPageScale(1, 10)` puts the second page at 1:10, `Yappy.setPageScale(1, null)` makes it follow the drawing, and `Yappy.getPageScale(1)` reads it.

### SVG at true size, for cutters and plotters

In **Export**, choose **SVG** and then a **Size unit**. In **mm**, **cm** or **in**, cutting and print software opens the file at its real size, with no resizing by hand. The choice starts at the drawing's own unit; **px** is for screens and the web.

The size is that of the **page**, so a 1:50 plan comes out as a 1:50 plan. For cutting, use the **Architectural** drawing style: Sketch draws lines twice, and a cutter would cut them twice.

Scripting: `Yappy.exportSVG(false, { unit: 'mm' })`. Without `unit`, the size is in pixels.

For CAD and CNC software, or when the cutter should follow single lines, export **DXF** instead: it can also use the real size of a scaled plan. See *Export → DXF* under Workspace.

## Where these map in Illustrator

| Illustrator tool | In Yappy |
| --- | --- |
| Pen / Vector Path (P) | Toolbar pen-nib (P) — click anchors, drag for Bézier handles; anchors & handles show live, click first anchor to close |
| Shape Builder (Shift+M) | Right-click → Shape Builder (face-level) |
| Magic Wand (Y) | Right-click → Select Similar |
| Live Paint Bucket (K) | Right-click → Live Paint Bucket (click regions) |
| Effect → Distort & Transform / Liquify | Right-click → Distort & Transform |
| Knife | Cut tool — drag along the cut (Alt+drag: straight line) |
| Scissors (C) | Cut tool — click a path (key C in Pro Vector) |
| *(no Illustrator equivalent; TraceDraw / Inkscape-style)* Segment delete | Segment Delete — click the stretch between crossings |
| Spiral / Arc / Rectangular & Polar Grid | Right-click empty canvas → Insert |
| Vertical Type | Right-click text → Vertical Type |
| Symbol Sprayer (Shift+S) | Symbols panel → spray-can |
| Width Tool (Shift+W) | Right-click path → Width Tool (Shift+W in Pro Vector) |
| Curvature (Shift+~) | Command Palette → Curvature |
| Reshape | Command Palette → Reshape |
| Blob Brush (Shift+B) | Command Palette → Blob Brush |
| Eraser / Path Eraser | Command Palette → Path Eraser (destructive) |
| Puppet Warp | Command Palette → Puppet Warp |
| Perspective Grid | Vector Tools → Warp → Perspective Grid, or Command Palette |
| Flare | Insert → Lens Flare |
| Grain / texture overlay | Vector Tools → Insert → Noise Texture / Grunge Texture |
| Touch Type (Shift+T) | Right-click text → Touch Type |
| Slice (Shift+K) | Command Palette → Slice |
| Graph tools (J) | Chart shapes → Edit Chart Data… |
| Symbolism sub-tools (Shift+S) | Command Palette → Symbolism Brush |
| Live Paint Selection (Shift+L) | Live Paint → hover/Alt-click faces |
