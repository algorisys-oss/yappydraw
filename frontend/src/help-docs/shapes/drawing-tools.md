---
id: drawing-tools
name: Drawing Tools
icon: "✏️"
category: Drawing
description: Pencil, fineliner, marker, and ink brush for freehand drawing
seoTitle: "Free online drawing tools — pencil, fineliner, marker and ink brush"
seoDescription: "Draw freehand in the browser with pressure-aware brushes, stroke stabilisation and a real eraser. Free, no signup, nothing uploaded."
---

# Drawing Tools

Freehand drawing tools for sketching, annotating, and adding personal touches to your diagrams. Each tool has unique characteristics for different drawing styles.

## Available Tools

| Tool | Shortcut | Characteristics |
| --- | --- | --- |
| **Pencil** | <kbd>P</kbd> or <kbd>8</kbd> | Basic freehand drawing with consistent width |
| **Fineliner** | Toolbar | Precise, thin strokes for detailed work |
| **Marker** | Toolbar | Wide, bold strokes for highlighting |
| **Ink Brush** | Toolbar | Pressure-sensitive, calligraphic strokes |

## Pencil

The default freehand drawing tool. Creates smooth, consistent-width strokes perfect for quick sketches and annotations.

### Properties

| Property | Description |
| --- | --- |
| **Stroke Width** | Line thickness (1-20px) |
| **Color** | Stroke color |
| **Opacity** | Transparency level |

:::tip Tip: Smooth Lines
Draw slowly for smoother lines. The pencil tool applies automatic smoothing to reduce jagged edges.
:::

## Fineliner

A precision drawing tool that produces thin, consistent strokes. Ideal for detailed illustrations, signatures, and fine annotations.

### Best For

- Technical sketches
- Handwritten labels
- Fine detail work
- Signatures

## Marker

A bold, wide-stroke tool perfect for highlighting, emphasis, and creating impactful visual elements.

### Properties

| Property | Description |
| --- | --- |
| **Stroke Width** | Marker thickness (typically 10-30px) |
| **Opacity** | Semi-transparent for highlighter effect |

:::tip Highlighter Effect
Set opacity to 40-60% and use bright yellow or green for a realistic highlighter effect over text and shapes.
:::

## Ink Brush

A calligraphic brush that varies stroke width based on drawing speed. Creates elegant, expressive strokes with an organic feel.

### Characteristics

- **Speed Sensitivity** - Fast strokes are thinner, slow strokes are thicker
- **Tapered Ends** - Natural stroke start/end tapering
- **Smooth Curves** - Optimized for flowing, continuous lines
- **Calligraphic nib** - A flat pen held at an angle, as in Illustrator's Calligraphic brush and
  Inkscape's Calligraphy tool. Two sliders in the Properties panel set it:
  - **Nib Roundness**: 100% is a round nib, which means no calligraphy. Lower it to flatten
    the nib.
  - **Nib Angle**: the angle the nib is held at; it appears once the nib is flattened.
  The stroke is thin where it runs along the nib's edge and full where it crosses it, so a
  circle drawn with a 45° nib swells and thins like a broad-edged pen.

  To draw with a nib, pick the **Ink Brush** and set the two sliders in its tool options bar
  first. To change strokes you've already drawn, select them and use the sliders in the
  **Properties** panel or the floating toolbar. Script:
  `Yappy.updateElement(id, { nibRoundness: 15, nibAngle: 45 })`, or for new strokes
  `Yappy.updateDefaultStyles({ nibRoundness: 15, nibAngle: 45 })`. The width variation (nib,
  pressure, speed and tapered ends) is the same on the canvas and in PNG, SVG and the player.

### Best For

- Calligraphy and lettering
- Artistic flourishes
- Expressive illustrations
- Asian-style brush strokes

## Eraser

Remove parts of freehand drawings or delete entire elements.

### Modes

| Mode | Description |
| --- | --- |
| **Element Eraser** | Click to delete entire shapes/elements |
| **Stroke Eraser** | Erase portions of freehand strokes |

:::tip Quick Access
Press <kbd>E</kbd> or <kbd>7</kbd> to quickly switch to the eraser tool.
:::

## Laser Pointer

A temporary drawing tool for presentations. Strokes fade away after a few seconds, perfect for pointing out elements during screen sharing or presentations.

### Usage

- Activate with <kbd>Shift</kbd>+<kbd>P</kbd>
- Draw attention to specific areas
- Strokes automatically fade after ~2 seconds
- Great for presentations and demos

## Tool options (top bar)

The middle of the top bar shows the options for whichever tool is active, and changes as you switch tools. What you set there applies to the **next** thing you draw — it is the tool's own setting, not an edit to anything already on the canvas. To restyle something you have already drawn, select it and use the floating quick toolbar or the Properties panel.

| Tool | Options |
| --- | --- |
| **Shapes** | Stroke colour, fill colour, stroke style, opacity, corner roundness (on shapes that have corners), and the font, size and alignment used for text typed inside the shape. |
| **Connectors**<br />(line, arrow) | Stroke colour, line width, stroke style, line type (straight / curved / elbow) and the arrowhead at each end. |
| **Text** | Colour, font, size, bold, italic and alignment. |
| **Brushes**<br />(Fineliner, Ink Brush, Marker) | Stroke colour and width, plus Fill mode and Symmetry. |
| **Node tool** | Takes over the bar entirely with its node operations, and hands it back to the active tool on exit. |

Each tool remembers its own settings, so a red brush and a black rectangle stay that way as you switch between them. The Bezier, Elbow, Polyline and Organic Branch tools do not show a line type — those tools *are* a line type, and the setting would be ignored. A tool with nothing to offer (Selection, Pan, Eraser) leaves the bar empty rather than showing placeholders.

## Keyboard Shortcuts

:::shortcuts
P or 8 | Pencil tool
E or 7 | Eraser tool
Shift+P | Laser pointer
[ / ] | Decrease/increase brush size
Shift+Q | Toggle Smart Shapes
Alt+T | Type on Path (click a path, type, Enter)
:::

## Smart Shapes (hold to correct)

Draw a shape freehand with any pen tool (Pencil, Fineliner, Ink Brush, Marker) and **hold the pen still for about half a second** before lifting. The freehand stroke instantly snaps to a clean geometric shape.

Your **pen tool stays active** and nothing is left selected, so you can carry straight on drawing without a trip back to the toolbar or a set of selection handles sitting on top of your work. Switch to **Select** (<kbd>V</kbd>) and click the shape when you want to move, resize, fill or connect it.

- A roughly straight stroke becomes a **line**.
- A closed round stroke becomes an **ellipse / circle**.
- A four-cornered stroke becomes a **rectangle** (or a **diamond** when drawn on its points).
- A three-cornered stroke becomes a **triangle**.

It is built to cope with a **mouse or trackpad**, not just a stylus: wobbly edges, a corner you didn't quite close, and running past your own starting point are all recognised normally. Draw roughly — you don't need a steady hand.

If the stroke is genuinely ambiguous it is left as freehand ink, so holding still never forces a wrong shape. Open strokes are only ever turned into a line: an arc or a half-drawn box stays as ink rather than being closed up for you. Toggle the feature with <kbd>Shift</kbd>+<kbd>Q</kbd>, from the Command Palette, or in **Settings → Pen & Input**.

## Pressure Sensitivity

With an Apple Pencil or other pressure-capable stylus, the **Ink Brush** varies its width with how hard you press — light for fast, fine lines and heavy for bold strokes. Input without pressure (mouse, finger) falls back to velocity-based width. Turn pressure on or off in **Settings → Pen & Input**.

## Stroke Stabilization (lazy brush)

For confident, clean inking, turn on **stroke stabilization**. The brush trails your cursor on a "pulled string" — small jitter inside the string's length is absorbed, and the line is dragged along only once you pull past it. Higher strength means a longer string: smoother and heavier, with a little more lag. The same Procreate/Krita inking feel, and it works with mouse, finger, and Apple Pencil.

Because you'll flip it on and off as you work, it's available several ways: a quick toggle with <kbd>Shift</kbd>+<kbd>S</kbd>, the **stabilization button** in the toolbar (shown while a pen tool is active), the **brush properties panel** (a 0–100% strength slider), the Command Palette, and **Settings → Pen & Input**. The toggle remembers your last strength. It stacks on top of the always-on light smoothing.

## Touch Gestures (iPad & touch)

On a touchscreen, multi-finger gestures give you quick, keyboard-free shortcuts while you draw — inspired by Procreate. One finger draws (with palm rejection when an Apple Pencil is paired), or moves the canvas if you turn on **Only Pencil draws** (below); extra fingers act as commands.

- **Two-finger drag / pinch** — pan and zoom the canvas.
- **Two-finger tap** — undo, with any tool. Hold two fingers still to keep undoing. While you build a path with the Pen or Polyline, it removes the last point.
- **Three-finger tap** — redo.
- Both taps also work over the panels, the toolbar and the animation timeline. Scrolling with your fingers is not a tap.
- **Three-finger swipe down** — copy the current selection.
- **Four-finger tap** — toggle Zen mode (hide the UI chrome).
- **Quick pinch-in flick** — zoom to fit.

A quick two-finger tap no longer nudges the canvas — panning only begins once your fingers actually move, so taps stay crisp commands.

A tap or pinch never draws or moves anything, even if its first finger lands on a shape. If you have been dragging a shape for half a second or more, adding a finger ends the drag and leaves the shape where it is.

### The touch bar

On a tablet a small bar floats at the right of the canvas with **Undo**, **Redo**, **Duplicate**, **Delete** and **Deselect**, so you don't need a keyboard for them. Drag the dots at its top to move it nearer your free hand; it stays where you put it.

The bar also has **Shift**, **Alt** and **Ctrl**, which do what the keyboard's keys do while you draw, drag or select:

- **Hold** one with your free hand while the other hand draws. Holding **Shift** while you drag out a rectangle makes a square.
- **Tap** one to keep it down, shown in blue, and tap it again to let it go. With **Shift** kept down, tap several objects to select them all; tap one again to take it out.

They work for drawing and tapping, not for keyboard shortcuts such as `Ctrl+C`.

**Menu → Panels → Touch bar** hides or shows it, on any device, and Yappy remembers your choice in this browser. Script it with `Yappy.toggleTouchBar(true)`. Phones have their own Undo and Redo buttons above the toolbar instead.

On touch screens the toolbar, page tabs, and the buttons in the Layers panel and the animation timeline are also larger, at 40 pixels. To lock, duplicate or delete a layer, swipe its row left in the Layers panel.

### Only Pencil draws

Turn on **Only Pencil draws** in **Settings → Pen & Input** to stop fingers from leaving marks. With a drawing tool, one finger then moves the canvas, and only a Pencil, another stylus or a mouse draws. Fingers still select objects, place text, pinch to zoom and tap to undo. It is off to begin with, and is remembered on this device. In the command palette it is *Toggle Only Pencil Draws*; in a script, `Yappy.setPencilOnly(true)`.

### See the stroke before you draw

On an iPad that senses a hovering Pencil, and with other hovering styluses, a ring shows where a pen, the marker or the eraser will land and how thick it will be.

Double-tapping or squeezing the Pencil does nothing in Yappy: as far as we know, Safari does not pass those on to web pages.

### Panels, portrait and split view

- On a tablet, a panel you open for the first time docks at the right, beside your artwork. Use the buttons in its title to dock it left or float it.
- In portrait or a split view, the page list hides itself when it would leave too little room for the artwork, and comes back when there is room. **Pages Panel** in the menu shows it anyway.
- While the on-screen keyboard is up, docked panels end above it and the field you are typing in stays in view.
- To use Yappy full screen on an iPad, open Safari's **Share** menu and choose **Add to Home Screen**.

### Long-press for the right-click menu

Press and hold for half a second, without moving, to open the menu a right-click would open. It works on the canvas, page tabs, the page list, layer rows and the animation timeline. In a page's menu, **Move left** and **Move right** (**Move up** and **Move down** in the page list) reorder pages without dragging. Holding a layer's *name* renames it instead.

## ColorDrop — drag a colour onto a shape

Open the colour palette and **drag a swatch onto any shape** to set its fill — a colour chip follows your finger and the shape under it is filled on release. A plain tap on a swatch still sets the stroke colour (<kbd>Shift</kbd>+click for fill on desktop). On desktop you can also drag a swatch onto a shape with the mouse.

## Text sizing — auto width vs fixed width

A text box has two sizing modes, shown as the **Auto Resize** toggle in the Properties panel (Text group):

- **Auto Resize on — auto width.** The box hugs the text and never wraps; it grows and shrinks as you type. Only your own line breaks split lines. This is what you get when you **click** with the Text tool.
- **Auto Resize off — fixed width.** The width you set is held, the text wraps inside it, and the height re-flows to fit. This is what you get when you **drag out a box** with the Text tool.

:::tip
**Dragging the left or right handle switches an auto-width box to fixed width** — the width you drag to is the width you keep, and the text wraps into it (as in Figma). Use the Auto Resize toggle to go back: the box snaps in to hug the text again. Top/bottom handles resize the box freely and never change the font size.
:::

## Scaling text by dragging a corner

Once you've finished typing, **drag a corner handle to scale the text itself**, not just its box:

- **Drag a corner** to stretch freely. The font size follows the height, and any extra width (or lost width) becomes **Horizontal Scale**, so letters can be widened or condensed, as in Illustrator.
- **<kbd>Shift</kbd>-drag a corner** to scale proportionally. Only the font size changes, and the letters keep their shape. Add <kbd>Alt</kbd> to scale about the centre.
- **<kbd>Shift</kbd>-drag a left or right handle** to stretch the letters **horizontally** only: the font size stays, and the **Horizontal Scale** changes. **<kbd>Shift</kbd>-drag the top or bottom handle** to scale them **vertically**: the font size follows the height while the width holds, so the letters get taller and narrower-looking rather than wider.
- **Left/right handles** without Shift still set the wrap width (see the tip above), and top/bottom handles still resize the box.

**Horizontal Scale** appears in the Properties panel (Text group); type **1** to remove a stretch. Letter spacing and rich-text span sizes scale along with the font size. Stretched text exports to PNG, JPG and SVG as it looks, and **Create Outlines** produces the stretched shapes. `Yappy.updateElement(id, { textScaleX: 1.5 })` sets it from a script.

**Known limitations:** vertical text ignores Horizontal Scale, and a multi-selection resize still scales font size only (no stretch).

## Change Case

Right-click a text object, a rich-text object or a shape with a label → **Change Case**:
**Sentence case**, **lowercase**, **UPPERCASE**, **Title Case** or **tOGGLE cASE**. It is also in
the command palette (type "case"). It changes the text itself, keeps bold, colours and other
formatting, works on several selected objects at once, and is one undo step; a box that sizes
itself to its text grows to fit the capitals.

To change **some of the words** only, double-click rich text to edit it, select the words and
use the **Aa** button on its toolbar. The text before your selection decides whether it starts a
sentence.

**All Caps** (Properties ▸ Text, a checkbox) is the other way: the text is *shown* in
capitals, measured for capitals (an auto-sized box grows to fit) and exported in capitals, but
it keeps the case you typed: turn it off and the original comes back. The editor shows
capitals too while you type into the original. It works on text, rich text, shape labels, text
on a path and linked text frames, and **Create Outlines** outlines the capitals. PowerPoint
export keeps it as PowerPoint's own All Caps (`cap="all"`), and importing reads it back.

```
Y.updateElement(id, { allCaps: true });   // display only; Y.changeTextCase('upper') rewrites
```

**Small Caps** (Properties ▸ Text, a checkbox) draws lower-case letters as small capitals:
capitals the height of a lower-case letter, while capital letters, digits and punctuation stay
full size. As with All Caps, the text keeps the case you typed. Most fonts have no small
capitals of their own, so they are made from the font's capitals at 70% size, as browsers do.
It works on text, rich text, shape labels, text on a path and linked text frames; an auto-sized
box resizes to fit. SVG export writes `font-variant="small-caps"`, PowerPoint export writes its
own Small Caps (`cap="small"`) and importing reads it back, and **Create Outlines** outlines the
small capitals as drawn.

**Kerning** (Properties ▸ Text: *On (font)* or *Off*) controls the font's pair kerning, the
small adjustments that tuck letters such as *AV*, *To* and *Wa* together. It is on by default.
Turn it off to space every letter by its own width only, for example to match text set in a
program that does not kern. Text gets slightly wider without kerning, and an
auto-sized box grows with it. SVG export and Create Outlines keep the setting. Text on a path
places each letter on its own, so kerning has no effect there.

```
Y.updateElement(id, { smallCaps: true });        // lower-case letters as small capitals
Y.updateElement(id, { fontKerning: 'none' });    // kerning off; 'auto' (or leave it out) for on
```

Characters whose capital is longer than one letter (German *ß* → *SS*) are left as they are
(by Change Case and All Caps alike),
so formatting and per-letter Touch Type stay on the right letters.

```
Y.changeTextCase('title');            // the selection
Y.changeTextCase('upper', [id1, id2]); // 'sentence' | 'lower' | 'upper' | 'title' | 'toggle'
```

## Text wrap around objects

Text can flow around a picture or a shape, as in a poster or a flyer. Wrap is set on the
**object**, not on the text:

1. Place the object over a text box.
2. Select the object and open **Properties ▸ Advanced ▸ Text Wrap**.
3. Choose how text goes around it:

| Text Wrap | What the text does |
| --- | --- |
| **None** | Runs under or over the object, as before (the default). |
| **Around box** | Goes around the object's bounding box, turned with the object. |
| **Around shape** | Follows the object's outline: the curve of a circle, the points of a star, a path. A picture uses its box. |
| **Above and below** | Nothing beside the object: the text stops above it and continues below it. |

4. **Wrap Gap** sets the space between the text and the object (12 px by default).

- Text fills the space on **both sides** of an object, left side first, then the right, then the
  next line. A gap narrower than about two letters stays empty.
- It works for rich text boxes and for text boxes with a fixed width (drag to make one). Text
  placed with a click grows with what you type, so it has no box to wrap in. Vertical text,
  linked text frames and Touch Type text don't wrap.
- To keep one text box clear of all wrap, select it and tick **Properties ▸ Text ▸ Ignore Text Wrap**.
- The layer order does not matter: an object behind the text pushes it aside too.
- Wrapped text keeps its box. If it no longer fits, make the box taller.
- SVG and PNG export keep the wrap. While you edit the text, the editor shows it without
  wrap; it flows around the object again when you finish. PowerPoint has no text wrap, so a
  PowerPoint export sets the text in the full box.

```
const photo = Y.createRectangle(80, 90, 200, 120);
Y.updateElement(photo, { textWrap: 'box', textWrapGap: 10 });  // 'none' | 'box' | 'contour' | 'jump'
Y.updateElement(textId, { ignoreTextWrap: true });              // this box ignores wrap
```

## Special characters (Glyphs)

To type a character your keyboard doesn't have (→ € ° ± π ✓ ½ é …), open the **Glyphs** panel:
press <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>G</kbd> (also while typing), click **Ω** on the rich-text
toolbar, or choose "Glyphs…" in the command palette (<kbd>Ctrl</kbd>+<kbd>K</kbd>).

- **Click a glyph** and it is typed at the text cursor, replacing any selected text, in plain
  text, rich text and shape labels alike. It is part of that edit, so one undo removes it with
  the rest of what you typed.
- **Search** by name ("arrow", "euro", "check"), by the character, or by its code
  (`U+2192`). Or pick a category: punctuation and typography, arrows, math, Greek, currency,
  symbols and bullets, accented letters, superscript and subscript.
- **Any Unicode character**: type its code in the box at the bottom (`U+00B0`) and press
  <kbd>Enter</kbd> or **Insert**.
- **Recently used** glyphs come first.
- The glyphs are shown in the font you're typing in. A glyph that font doesn't have shows in a
  fallback font, both here and on the canvas.

You can type in the panel's search box without ending your text edit. Click back on the canvas
to finish, as usual; <kbd>Esc</kbd> in the panel closes it and puts you back in your text. With no
text being edited, a click copies the glyph instead, to paste anywhere.

```
Y.openGlyphs();
Y.listGlyphs('arrow');        // [{ ch: '←', name: 'left arrow', category: 'arrows' }, …]
Y.insertTextAtCursor('→');    // false when no text is being edited
```

## Word count

Select objects with text and the status bar shows how many words they hold, after the
selection count ("2 selected · 6 words"). Click it, or choose "Word count…" in the command
palette, for the **Word count** panel: words, characters, characters without spaces, paragraphs
and text objects, for the **Selection**, **This page** (in a document with pages) and the whole
**Document**. While you edit a text, an **Editing** column counts it as you type.

It counts the text Find & Replace searches: text, rich text, shape labels and UML class
compartments (a linked text frame's story once). Words are counted as a word processor counts
them, Japanese and Chinese included; an emoji is one character, and line breaks don't count.

```
Y.textStats();             // { words, characters, charactersNoSpaces, paragraphs, objects } for the document
Y.textStats('selection');  // or 'page'
Y.openWordCount();
```

## Missing fonts

A document made in another browser can use fonts this browser doesn't have: a font file
someone added on their computer, or a Google font they picked. Until it's fixed, that text is
drawn in a stand-in font. So when you open such a document, a **Missing fonts** panel opens
at the bottom right and lists each font with the number of objects that use it. For each:

- **Load from Google Fonts** (for a Google font): one click, and the text shows in its own font.
  With several, **Load all from Google Fonts** does them together.
- **Add font file…** (for a font file): pick the same font file, and the text switches to it.
- **Replace with**: pick any available font and click **Replace**. It changes every object
  that used the missing font, rich-text runs and Touch Type letters included, as one undo step.

The panel doesn't block the canvas, and **Esc** or **✕** closes it. To open it again, use the
command palette (<kbd>Ctrl</kbd>+<kbd>K</kbd>, "Missing Fonts…"). Fonts you added in this
browser are never reported, even while they are still loading.

```
Y.listMissingFonts();               // [{ key, kind: 'google' | 'file' | 'unknown', name, count }]
Y.replaceFont('custom-3', 'serif'); // swap a missing font everywhere
Y.openMissingFonts();
```

## Font weights and width

The **Style** menu under Font lists every weight a family really has. The built-in **Inter** and **Poppins** go from **Thin** to **Black**, **JetBrains Mono** from Thin to ExtraBold, **Source Code Pro** from ExtraLight to Black, all with italics; **Merriweather** from Light to Black, with italics; **Caveat** Regular to Bold; **Hand-drawn** and **Marker** have one weight. A **Google font** you add by name lists exactly the weights Google has for it, and a **variable font file** lists every weight on its axis. The **B** button is still a quick Regular ↔ Bold toggle.

**Width.** A variable font file with a **width axis** (for example Roboto Flex, or any file whose name ends in `wdth`) adds a **Width** control, from *Ultra-condensed* to *Ultra-expanded*. It uses the font's real condensed and expanded shapes, unlike **Horizontal Scale**, which stretches the letters. It only appears for fonts that have the axis.

```
Y.updateElement(id, { fontFamily: 'sans-serif', fontWeight: 300 });   // Inter Light
Y.updateElement(id, { fontStretch: 'condensed' });                     // needs a width axis
```

Weights and width export to SVG as `font-weight` / `font-stretch`. **Create Outlines** converts the built-in fonts in Regular and Bold; for other weights, add the static font file with *＋ Add font…*.

## Text on Path (Curved Text)

Text can follow any path: a curve you drew with the **Pen tool**, a line or connector, a freehand stroke, or the outline of a closed shape. It is the tool for a logo's circular type, an arched headline, or a label that bends along a road.

**Type on Path tool.** Press **Alt+T**, or open the Text tool's flyout in the toolbar and choose **Type on Path**. Hover a path (it highlights), click it, type, and press **Enter**. Esc closes the field, and a second Esc leaves the tool. The first time, the text is **centred**: at the top of a circle or other closed shape, and mid-way along an open path.

Works on:

- **Pen paths** (P): any curve or shape you draw, open or closed. On a compound path, the text follows its first subpath.
- **Connectors**: lines, arrows, bezier curves, elbows and polylines.
- **Pen strokes** (Fineliner, Ink Brush, Marker).
- **Closed shapes**: rectangle, circle, diamond, triangle and polygons; the text wraps around the outline.

You can also double-click a shape or connector to type a label and switch on **Text on Path** in the quick toolbar or Properties panel.

### Text Shape presets: Arch, Wave, Circle

To bend a line of text without drawing a path first, select a plain text object and pick a shape in **Properties → Text → Text Shape**:

| Text Shape | What you get |
| --- | --- |
| **Arch** | The text curves up over a rainbow arc. |
| **Arch down** | The text curves down along a smile. |
| **Wave** | The text follows a gentle wave. |
| **Circle** | The text runs round the top of a ring, starting at the top. |
| **Straight** | Turns the curved text back into a plain text object. |

The text is replaced, in the same place, by a curved text object: an invisible path that carries the text, sized so the text fits. Font, size, colour, outline and letter spacing come along. While it is selected, **Text Shape** shows its preset, so you can switch it to another shape, or back to **Straight**. Each change is one undo step. All the other text-on-path settings below work on it too.

Text Shape is offered on one-line plain text. It is not offered on rich text (mixed fonts or colours), vertical text, text threaded across boxes, or text changed with Touch Type, because one curved line cannot keep those. To fit any other shape, draw the path with the Pen tool and use the Type on Path tool instead.

Text Shape moves the letters along a curve and keeps their shapes. The **Arc**, **Arch**, **Flag** and **Wave** *warp* presets bend the letters themselves.

### Text on a shape is its own object

As in Illustrator, putting text on a **closed shape** (with Alt+T or the Text on Path switch) makes a **separate text object** that follows the shape's outline. The shape itself is unchanged and carries no text.

- **Select the text by clicking its letters.** Click the shape anywhere else to select the shape.
- **Move it on its own:** drag the letters, or nudge them with the arrow keys. The shape stays where it is.
- **Style the letters from the Text settings only:** Text Color, Text Outline (outline colour and width), font and size. The shape's fill and stroke never change the text. Changing a shape's stroke no longer recolours any text inside it either.
- **Bring it closer or push it away** with **Distance from Path**.
- **It follows the corners the shape draws:** rounded, scalloped and chamfered rectangles, and rounded polygons and triangles.

**The shape's own Text settings still work.** Switching **Text on Path** on in the Properties panel or quick toolbar keeps the **shape** selected — its Stroke and Background stay where they were — and from then on the shape's **Text** group shows and edits its outline text: Label, Font, Size, Text Color, Position, Start Position and the rest all go to the text object. Selecting the shape later shows the same thing, with Text on Path still on. You only need to click the letters when you want to move, stroke or delete the text on its own. Switching Text on Path **off** on the shape (or on the text) brings the text back as the shape's plain label, keeping its font, size and colour, and removes the text object. The **Type on Path tool** (Alt+T) and `attachTextToPath` select the new text object instead, since there the text is what you came to make.

Documents made before 0.8.282 can still have text attached to the shape itself. Right-click the shape → **Detach Text from Shape** (also in the command palette) moves it onto its own object without moving a single letter.

Lines, connectors, pen strokes and Pen paths still carry their own text along themselves.

**Layout** (Properties panel → Text, once Text on Path is on):

| Setting | What it does |
| --- | --- |
| **Start Position** | Where the text sits along the path, 0–1 (0 = the start, or the top of a loop). |
| **Text Align** | *Start at position* puts the first letter there; *Center on position* puts the middle of the text there. |
| **Flip to Other Side** | Runs the text the other way round a loop, so it reads left to right along the bottom of a badge. On an open path it moves the text below the line. |
| **Position** | *Outside / above*, *Centred on the line*, or *Inside / below*. On a closed shape, outside and inside mean the shape's outside and inside, even when flipped. |
| **Distance from Path** | Gap in px between the path and the letters. 0 makes them touch; negative pulls them across the line. |
| **Letter Spacing** | Extra space between letters (negative tightens). |
| **Letter Orientation** | *Rotate with path* turns each letter with the curve. *Upright* keeps every letter vertical, like steps. *Skew* keeps each letter's sides vertical and tilts its baseline with the curve. |

**Too much text?** As in Illustrator, text that doesn't fit is hidden rather than drawn over itself: a loop shows at most one full turn, and on an open path letters past either end are left out. Make the font smaller, tighten Letter Spacing, or shorten the text.

**Logo badge recipe.** Draw a circle (O) and give it the top text: Alt+T, click, type. For the bottom line, select the circle again, add a second line with Alt+T, then set **Flip to Other Side** on and **Start Position** to **0.5**. Both lines are separate objects, so each can be moved and styled on its own.

```
const Y = window.Yappy;
const ring = Y.createCircle(0, 0, 300, 300);
const top = Y.attachTextToPath(ring, 'YAPPY DRAW STUDIO', { position: 'outside', distance: 8 }); // its own object
Y.attachTextToPath(ring, 'EST 2026', { flip: true, align: 'center', offset: 0.5 });          // a second one
Y.updateElement(top, { textStrokeEnabled: true, textStrokeColor: '#f59e0b', textStrokeWidth: 2 });
const arch = Y.createPath([
  { x: 400, y: 200, kind: 'smooth', outX: 80, outY: -150 },
  { x: 700, y: 200, kind: 'smooth', inX: -80, inY: -150 },
]);
Y.attachTextToPath(arch, 'along a pen path');                            // mid-way, centred
const title = Y.createElement('text', 100, 500, 300, 40, { text: 'GRAND OPENING', fontSize: 36 });
const [curved] = Y.setTextPathPreset(title, 'arch');                      // Arch, Arch down, Wave, Circle
Y.updateElement(curved, { textPathOrientation: 'upright' });              // letters stand straight
Y.setTextPathPreset(curved, 'none');                                      // back to plain text
```

`attachTextToPath(id, text, { align, offset, flip, position, distance, spacing, orientation })` returns the id of the element now carrying the text: the new text object for a closed shape, otherwise the path itself. It returns `false` when the element has no path to follow. `putTextOnOutline(shapeId, text?, opts?)` does the same for a shape directly, and `detachTextFromShape(ids?)` converts older documents. `setTextPathPreset(ids, preset)` applies a Text Shape (`'arch'`, `'archDown'`, `'wave'`, `'circle'`, or `'none'` for Straight) and returns the new ids, which it selects. The settings are element properties: `curvedText`, `textPathOffset`, `textPathAlign`, `textPathFlip`, `textPathPosition`, `textPathDistance`, `textPathSpacing`, `textPathOrientation` (`'rotate'`, `'upright'`, `'skew'`), `textPathPreset`, plus `textStrokeEnabled` / `textStrokeColor` / `textStrokeWidth` for the outline. (`textPathSide`, the old *On the line / Outside* setting, is still read for older documents.)

Curved text renders in both the sketch and architectural styles and is exported to PNG and SVG as it appears.

Text follows the outline each shape actually draws, including rounded rectangle corners and a capsule's round ends.

**Known limitations:** A compound path carries text on its first subpath only, since text jumping between separate contours would be unreadable. The text is laid out along the path; it does not warp the letter shapes. For bent letterforms use a warp preset (Arc, Arch, Flag, Wave…).

## Scripting (API)

The freehand tools (Pencil, Fineliner, Marker, Ink Brush) are primarily *interactive* — you draw with a pointer or stylus. For programmatic strokes, the global `window.Yappy` (usable as `Yappy`) exposes a few ways to commit ink from a list of world points.

```
// Blob brush: filled stroke from world points (radius = half-thickness).
// Same-colour overlaps merge into one shape.
Yappy.blobStroke([
  { x: 100, y: 100 }, { x: 160, y: 130 }, { x: 220, y: 100 },
], 14);

// A vector "pen" stroke as an open path (crisp, fully editable)
Yappy.createPath([
  { x: 100, y: 220, kind: 'smooth', outX: 40, outY: -40 },
  { x: 240, y: 220, kind: 'smooth', inX: -40, inY: -40 },
], { closed: false, strokeColor: '#1e1e1e', strokeWidth: 3 });
```

| Method | Purpose |
| --- | --- |
| `blobStroke(points, radius?)` | Commit a filled brush stroke (default radius 14) |
| `createPath(anchors, opts?)` | A crisp, editable vector stroke as a path |
| `toggleBlobBrush(active?)` | Turn the blob brush tool on/off |
| `togglePathEraser(active?)` | Turn the path eraser on/off |
| `pathErase(points, radius?)` | Carve an eraser swath out of overlapping shapes; open strokes lose the stretch under it and stay strokes |

:::tip
For the full vector-path scripting surface (smoothing, simplifying, outlining a stroke into a filled shape), see the **Vector Paths** help page.
:::
