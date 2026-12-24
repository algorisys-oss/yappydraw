---
id: basic-shapes
name: Basic Shapes
icon: "⬜"
category: Shapes
description: Rectangle, circle, diamond, triangle - the fundamental building blocks
seoTitle: "Rectangle, circle, diamond, triangle — the basic diagram shapes"
seoDescription: "The four shapes every diagram is built from, with independent corner rounding, fill styles, text that shrinks to fit, and the scripting API for each."
---

# Basic Shapes

The fundamental building blocks for any diagram. These shapes form the foundation
for flowcharts, wireframes, architecture diagrams, and general-purpose illustrations.

## Quick Reference

| Shape | Shortcut | Common Uses |
| --- | --- | --- |
| **Rectangle** | <kbd>R</kbd> or <kbd>2</kbd> | Process steps, containers, buttons, cards |
| **Circle** | <kbd>O</kbd> or <kbd>3</kbd> | Start/end points, nodes, avatars, bullets |
| **Diamond** | <kbd>D</kbd> | Decision points, conditions, data flow |
| **Triangle** | Toolbar | Warnings, hierarchy, directional indicators |

## Rectangle

The most versatile shape in any diagramming tool. Use rectangles as containers,
process steps, UI components, or any bounded element.

### Properties

| Property | Description |
| --- | --- |
| **Roundness** | Round all four corners at once (0 = sharp, higher = more rounded) |
| **Corner ↖ ↗ ↘ ↙** | Round each corner *independently* — one corner at 40 and the rest sharp, or any mix. See below. |
| **Corner Shape** | How the corners are cut: **Round**, **Scallop** (an arc that bites into the corner) or **Chamfer** (a straight cut). See below. |
| **Fill Style** | Solid, hachure, cross-hatch, or none |
| **Stroke Style** | Solid, dashed, or dotted border |
| **Roughness** | Hand-drawn appearance (0 = clean, higher = sketchy). Starts at **0** — turn it up once you have picked the Sketch drawing style |

### Independent corners

Below **Roundness** sit four per-corner sliders —
**Corner ↖**, **↗**, **↘**, **↙** — for
the shapes packaging, UI cards and logo work actually need: one rounded corner and three
sharp, a rounded diagonal pair, a tab with only its top edge softened.

- A corner you never touch **follows Roundness**, so setting one corner does
  not square the other three. Set a corner to **0** to make it explicitly
  sharp while the rest stay round.
- Values are a **percent of the shorter side**, the same unit Roundness uses —
  so the corners keep their proportions when you resize the rectangle, and 50 is a
  half-round end.
- Each corner is capped at half the shorter side, which is the point where the arcs would
  start crossing each other.

### Corner rings: round corners on the canvas

Select a rectangle (or draw one: it stays selected) and a small orange ring appears just
inside each corner. Drag a ring into its corner to round **all four corners** together, or hold
<kbd>Ctrl</kbd> (<kbd>⌘</kbd> on a Mac) as you press to round **that corner only**. A readout
by the pointer shows the size. <kbd>Alt</kbd>+click a ring for the next **Corner Shape**
(Round → Scallop → Chamfer). The rings set the same values as the sliders above, so the
corners still keep their proportions when you resize. A rectangle too small on screen to
grab them shows no rings: zoom in.
Polygons, triangles and stars have the same rings (see *Geometric Shapes → Rounded corners
for polygons and stars*), and **Roundness** and **Corner Shape** are in the quick toolbar for
all of them, so the corner tools are there as soon as you select the shape.

### Corner shape: Round, Scallop, Chamfer

**Corner Shape** changes how every rounded corner is cut. The corner sizes stay as they are:

- **Round**: an arc that softens the corner (the default).
- **Scallop**: a quarter circle centred on the corner, so the corner is bitten out, like a
  ticket or a stamp.
- **Chamfer**: a straight cut across the corner, like a label or a machined plate.

For Scallop and Chamfer, the size is the distance from the corner along each side. A corner
set to 0 stays sharp in every shape. From a script:
`Yappy.createRectangle(x, y, w, h, { borderRadius: 15, cornerStyle: 'chamfer' })`, or
`Yappy.updateElement(id, { cornerStyle: 'scallop' })`.

It is the real outline, not a decoration: the fill, gradient and image clipping follow it,
both **Sketch** and **Architectural** styles draw it, SVG export
writes one arc per rounded corner, and *Convert to Path* / Knife / Warp keep the
corners you set. *Convert to Path* keeps a Scallop or Chamfer corner **live**: the path's
corners keep their size and shape, adjustable under **Vector Tools → Corners**. Known limit:
text set on the outline of a scalloped or chamfered rectangle follows a round corner.

```
Yappy.createRectangle(40, 40, 240, 140, { radiusTL: 40 });               // one rounded corner
Yappy.createRectangle(40, 40, 240, 140, { radiusTL: 40, radiusBR: 40 }); // rounded diagonal
Yappy.createRectangle(40, 40, 240, 140, { borderRadius: 25, radiusTR: 0 });  // all but one
```

:::tip Tip: Quick Squares
Hold <kbd>Shift</kbd> while drawing to constrain to a perfect square.
:::

## Circle / Ellipse

Draw circles for nodes, avatars, and state indicators. By default, circles maintain
their aspect ratio, but you can create ellipses by adjusting width and height independently.

### Properties

| Property | Description |
| --- | --- |
| **Fill Style** | Solid, hachure, cross-hatch, or none |
| **Stroke Width** | Border thickness |
| **Opacity** | Transparency level (0-100%) |
| **Shape** | Ellipse, Pie (wedge), Arc (open line) or Ring. See below |

:::tip Tip: Perfect Circles
Hold <kbd>Shift</kbd> while drawing to maintain a 1:1 aspect ratio.
:::

### Pie, arc and ring

An ellipse can be drawn as a **pie** (a wedge), an **arc** (an open curve with no fill) or a
**ring** (a band with a hole, whole or in part). The shape stays a live ellipse: you can change
the angles at any time, and set **Shape** back to **Ellipse** to make it whole again.

**On the canvas.** Select one ellipse. Small diamond handles appear.

- A whole ellipse has one handle just inside its right edge. Drag it round the shape: it opens
  into a **pie** while the pointer is inside the outline, and into an **arc** when the pointer
  is outside it. The other end of the gap stays where the handle started (0°).
- A pie or an arc has a handle at each end, inside the outline for a pie and outside for an
  arc. Drag either one. Drag across the outline to change a pie into an arc, or back.
- A ring has a handle at each end on its band, and a third handle on the inner edge. Drag
  that one to make the hole bigger or smaller.
- Hold <kbd>Ctrl</kbd> (<kbd>⌘</kbd> on a Mac) while you drag to move in 15° steps. Bring one
  end to within 3° of the other to close the shape again.
- A label next to the pointer shows the shape and the angle (or the hole) as you drag.
- The handles show only when the ellipse is at least 40 px across on screen. Zoom in to edit
  a small one.

**In the Properties panel.** **Shape** picks **Ellipse**, **Pie (wedge)**, **Arc (open line)**
or **Ring**. **Start Angle (°)** and **End Angle (°)** then set the ends. A new pie, arc or
ring runs from 0° to 270°. For a ring, **Hole (% of radius)** sets the hole (default 50).

- Angles are in degrees, counter-clockwise from the right: 0° is the right side of the
  ellipse, 90° the top, 180° the left and 270° the bottom. The shape runs counter-clockwise
  from the start angle to the end angle.
- The same start and end angle make a whole turn: a whole ring (a donut), or a pie that looks
  like an ellipse.
- Both drawing styles (sketch and architectural), SVG export, Convert to Path and Pathfinder
  use the real outline. Clicks in the gap or the hole go through to what is underneath.
- **Double Border** is not drawn on a pie, an arc or a ring.

From a script:

```
const id = Yappy.createCircle(100, 100, 200, 200);
Yappy.setEllipseArc([id], { kind: 'pie', start: 90, end: 0 });      // a three-quarter pie
Yappy.setEllipseArc([id], { kind: 'ring', start: 0, end: 0, inner: 60 }); // a whole ring
// or set the fields directly: ellipseKind, arcStart, arcEnd, ringInner
Yappy.createElement('circle', 0, 0, 120, 120, { ellipseKind: 'arc', arcStart: 0, arcEnd: 180 });
```

`setEllipseArc(ids, opts)` changes only ellipses, makes one undo step and returns the ids it
changed.

## 3-point rectangle and ellipse

Draw a rectangle or an ellipse at any angle, starting from one of its edges or axes, without
rotating it afterwards.

1. Pick the **Rectangle** or the **Ellipse** tool and switch on **3-point** in the tool
   options bar at the top. (Or open the Command Palette and run *Tools › 3-point rectangle /
   ellipse*: it also picks the Rectangle tool when another tool is active.)
2. **Drag the base.** For a rectangle the base is one side. For an ellipse it is an axis, from
   one end to the other, through the centre. Hold <kbd>Ctrl</kbd> (<kbd>⌘</kbd> on a Mac) to
   turn the base in 15° steps.
3. **Let go, then move the pointer.** The shape grows from the base and follows the pointer:
   the rectangle's height, or half the ellipse's other axis (the ellipse grows to both sides of
   its base alike).
4. **Click** to finish. The new shape is selected. The tool stays armed for the next one,
   as after any shape, unless *Settings → Input → Keep tool active* is off.

- **Ctrl with the ellipse:** hold <kbd>Ctrl</kbd> when you let go of the base to make a
  **circle** round the point where you pressed, with the base as its radius. It is finished at
  once, with no third click.
- <kbd>Esc</kbd> drops the shape in progress and keeps the tool. A base shorter than 5 px
  draws nothing. Changing tools also drops it.
- The status bar says what the next press or move does.
- The shape is an ordinary rotated rectangle or ellipse: its rotation is the base's angle,
  and it can be resized, rounded or turned into a pie like any other.
- The switch applies to both tools and lasts until you switch it off; it is not saved with
  the drawing. From a script: `Yappy.setThreePointMode(true)`, `Yappy.getThreePointMode()`.

## Diamond

The classic decision shape in flowcharts. Diamonds typically represent yes/no questions
or conditional branching points in process flows.

### Common Uses

- **Flowcharts** - Decision points with yes/no branches
- **Data Flow Diagrams** - Data transformation nodes
- **State Machines** - Conditional transitions

:::tip Best Practice
Label diamond shapes with questions that have clear yes/no answers.
Connect "Yes" and "No" branches to different paths.
:::

## Triangle

Triangles serve multiple purposes: warning indicators, hierarchy visualization,
directional markers, and decorative elements.

### Variants

| Type | Description |
| --- | --- |
| **Equilateral Triangle** | All sides equal - balanced, symmetrical look |
| **Right Triangle** | Has a 90° angle - useful for corners and technical diagrams |

Triangles round their corners with **Roundness** and **Corner Shape** in the Properties
panel, and stay triangles. See *Geometric Shapes → Rounded corners for polygons and stars*.

## Common Styling Options

All basic shapes share these styling options:

### Fill Styles

| Style | Description |
| --- | --- |
| **Solid** | Completely filled with background color |
| **Hachure** | Diagonal line pattern (hand-drawn feel) |
| **Cross-Hatch** | Crossed diagonal lines |
| **None** | Transparent fill, outline only |

### Stroke Styles

| Style | Shortcut |
| --- | --- |
| **Solid** | Press <kbd>S</kbd> to cycle |
| **Dashed** | Press <kbd>S</kbd> to cycle |
| **Dotted** | Press <kbd>S</kbd> to cycle |

### Text labels

Give a shape a label in whichever way suits your hands: **double-click** it, or select it
and press <kbd>Enter</kbd> (<kbd>F2</kbd> does the same). Either way the existing text comes
up selected, so typing replaces it. A shape you have just drawn is already selected — so
drag out a box, press <kbd>Enter</kbd>, and type, without touching the mouse again.

<kbd>Enter</kbd> means "add a sibling" on a **mindmap** node, which keeps the outline flow;
use <kbd>F2</kbd> there. And once the editor is open <kbd>Enter</kbd> is a line break again —
commit with <kbd>Esc</kbd> or <kbd>Ctrl</kbd> + <kbd>Enter</kbd>.

**Type while you drag.** The fastest way of all: pick a shape tool, start dragging, and just
type — the characters go straight into the label of the shape you are drawing, and you can see
them land as you size it. Release, and the shape arrives already labelled. Drag, type `A`,
release; drag, type `B`, release. No double-click, no <kbd>Enter</kbd>, no mode to leave.
Handy for lettering a diagram live in a workshop.

<kbd>Backspace</kbd> deletes a character while you drag (it will not delete the shape), and
<kbd>Space</kbd> is a space, so multi-word labels like `Load Balancer` work. Modifier keys are
untouched — <kbd>Shift</kbd> still constrains the proportions while you type. The whole thing
is one undo step: <kbd>Ctrl</kbd> + <kbd>Z</kbd> removes the shape and its label together.

Freehand strokes (Fineliner, Marker, Ink Brush), connectors and the text tools deliberately
ignore typing while drawing — those drags last a long time, and a stray keystroke should not
end up as a caption.

Note that typing a bare letter on a selected shape that you are **not** dragging does **not**
start a label — single letters are tool shortcuts (<kbd>R</kbd> for rectangle, <kbd>V</kbd> for
select), and they keep that job.

Text is **centred by default** — both horizontally and vertically — which is what you want for
almost every diagram box. Change it per shape with the alignment buttons in the Properties panel or
the smart toolbar, or set `textAlign` to `'left'` / `'right'` from
the API. Code blocks and UML attribute/method sections stay left-aligned, and table cells keep their
own per-cell alignment.

While you type, the editor sits exactly where the label is drawn — same position, same line breaks,
same vertical alignment — so nothing shifts when you start or finish editing. Shapes that can't use
their full width for text (a circle, a diamond, a banner) wrap inside their inscribed area, and the
editor wraps there too. Press <kbd>Esc</kbd> or <kbd>Ctrl</kbd> +
<kbd>Enter</kbd> to commit, <kbd>Enter</kbd> for a new line.

### Shrink text on overflow

Too much text for the box? Properties panel → **Text Fit** → **Shrink on overflow** draws a shape's
label — or a text box you drew to a fixed size — smaller, just enough to fit (down to a quarter of
its size). The font size you set is kept: shorten the text or enlarge the box and it grows back.
Bold, coloured and mixed-size (rich) text shrinks together, keeping its proportions. **None** turns
it off. Text boxes that size themselves to their text always fit, so the setting does nothing there.

It goes to PowerPoint as **Shrink text on overflow** and comes back from it. PowerPoint stores the
size it last shrank to, so text it had already shrunk comes in at that size.

While you type, the text is fitted as it grows, and the box keeps its size (without Text Fit, a
text box grows taller to hold its text instead).

```
Yappy.setTextFit(id, 'shrink');           // or 'none'; also an option: { textFit: 'shrink' }
```

### Threaded text (one story through several boxes)

To flow text from one box into the next, as in Illustrator's threaded area type, Inkscape's
flowed text or a magazine column, select two or more text boxes in reading order. Then
right-click → **Thread text**. The story starts in the first box; whatever does not fit carries
on into the second, then the third.
- **Resize** any box, or **edit** the story, and the text reflows through all of them.
- **Double-click any box** in the thread to edit the story. The editor opens on the first box,
  with the whole story.
- The **first box's style** (font, size, colour, alignment, spacing) is the story's style. The
  other boxes take it.
- Text that doesn't fit in the last box is **overset**: the selected last box shows a small red
  **+**. Make a box bigger, or add one: thread the last box to a new box.
- Delete a box in the middle and the text flows straight into the next one.
- Right-click a box → **Remove threading after this frame** splits the thread there. Each part
  keeps the text it was showing.

Plain text boxes thread; rich text and vertical type keep their own layout. PNG, SVG, PDF,
PowerPoint and exported presentations show each box's own part of the story.

```
Yappy.threadText(firstId, secondId);   // true, or a reason it couldn't
Yappy.threadSelectedText();            // the selection, in order
Yappy.getTextThreads();                // [[firstId, secondId, …], …]
Yappy.unthreadText(firstId);           // split after firstId
```

## Keyboard Shortcuts

:::shortcuts
Shift + Drag | Constrain proportions
Alt + Drag | Draw from center
Ctrl + Drag the base | 3-point: 15° steps (ellipse: a circle round the press point)
Esc | 3-point: drop the shape in progress
S | Cycle stroke style
F | Cycle fill style
:::

## Scripting (API)

Create basic shapes from the console or a script via the global
`window.Yappy` (usable as `Yappy`). Each returns the new
element's `id`. Positions are canvas coordinates:
`(x, y)` is the top-left corner, then `width`, `height`.

```
// Dedicated helpers
Yappy.createRectangle(80, 80, 160, 90, { borderRadius: 12, backgroundColor: '#a5d8ff' });
Yappy.createCircle(300, 80, 100, 100, { fillStyle: 'hachure' });
Yappy.createDiamond(80, 240, 140, 100);
Yappy.createTriangle(300, 240, 120, 120, { strokeColor: '#e03131' });

// Generic form (type strings: 'rectangle' | 'circle' | 'diamond' | 'triangle')
const id = Yappy.createElement('rectangle', 0, 0, 200, 120, { roughness: 1.5 });

// Restyle afterwards
Yappy.updateElement(id, { backgroundColor: '#ffd43b', strokeWidth: 3 });
```

| Method | Type string |
| --- | --- |
| `createRectangle(x, y, w, h, opts?)` | `'rectangle'` |
| `createCircle(x, y, w, h, opts?)` | `'circle'` |
| `createDiamond(x, y, w, h, opts?)` | `'diamond'` |
| `createTriangle(x, y, w, h, opts?)` | `'triangle'` |

### Many shapes at once: one undo step

Every `create*` call is its own undo step, and undo remembers 50 steps. A script that draws a
figure from a hundred shapes would need a hundred presses to undo, and would push everything
before it out of history. Wrap the script in `Yappy.batch` and the whole thing is **one** step:

```
Yappy.batch(y => {
  for (let i = 0; i < 100; i++) y.createCircle(i * 14, 0, 12, 12, { backgroundColor: '#ffd43b' });
});
Yappy.undo();   // removes all 100 circles
```

### Naming the step: `Yappy.command`

`batch` groups edits; `command` groups them **and gives the step a name**, so the History panel
reads "Scatter" instead of "State 7":

```
Yappy.command('Scatter', () => {
  for (let i = 0; i < 50; i++) Yappy.createCircle(i * 14, 0, 12, 12);
});
Yappy.undoLabel();   // 'Scatter'
```

Two more differences worth knowing:

- **It leaves no trace if it changes nothing.** `batch` always records a step, even when the
  function turns out to edit nothing; `command` only records one once a real edit happens.
- **It undoes itself if it fails.** If the function throws part-way, `command` puts the document
  back exactly as it found it and re-throws — no half-finished edit to clean up. With `batch`
  the partial work stays and you undo it yourself.

Reach for `command` when you're performing one action a person would name, and `batch` when
you're bulk-creating and want the reactive coalescing too. Both nest.

Undo also **keeps your selection** now: undoing an edit puts back whatever was selected before
it, rather than deselecting everything.

Or pass a list of shapes, which does the same thing:

```
const ids = Yappy.createElements([
  { type: 'rectangle', x: 0, y: 0, width: 160, height: 90, options: { backgroundColor: '#a5d8ff' } },
  { type: 'circle', x: 200, y: 0, width: 90, height: 90 },
]);
```

| Method | What it does |
| --- | --- |
| `batch(fn)` | Runs `fn(Yappy)` as one undo step and returns what `fn` returns. Batches nest; if `fn` throws, undo removes whatever it had made. |
| `createElements(specs)` | Creates each `{ type, x, y, width, height, options? }` in one undo step and returns the ids in order. |

:::tip
`batch` groups synchronous calls only. In an `async` function, calls made after the first
`await` each become their own undo step again, and the console says so.
:::

:::tip
Common `opts`: `backgroundColor`, `strokeColor`,
`strokeWidth`, `fillStyle` (`'solid' | 'hachure' | 'cross-hatch'`),
`strokeStyle` (`'solid' | 'dashed' | 'dotted'`),
`roughness`, `opacity`, `borderRadius`, `textFit` (`'shrink'` to fit long labels).
:::
