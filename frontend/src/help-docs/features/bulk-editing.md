---
id: bulk-editing
name: Bulk Editing
icon: "✏️"
category: Features
description: Select and edit multiple shapes at once, and find and replace text and fonts across the document
---

# Bulk Editing & Selection

Yappy provides powerful tools for selecting multiple elements and editing their properties in bulk. This makes it easy to maintain visual consistency across diagrams with many shapes.

## Multi-Select Property Editing

When you select multiple shapes (Shift+click or drag a selection box), the Property Panel shows every property that **at least one selected element supports**.

- Editing a property applies it to the selected elements that **can** take it, and leaves the rest alone. So **Ctrl+A** then picking a Font restyles every label and text box in one go — the freehand strokes, images and other objects in the selection are simply skipped.
- The value shown, and the "Mixed" check, also consider only those elements — a stroke with no font of its own won't make the Font row read as mixed.
- If all the relevant elements share the same value, that value is displayed normally.
- If values differ, a **"Mixed"** indicator appears (badge, italic label, placeholder, or indeterminate checkbox).

The panel header shows **Selection (N)** with the count, and a summary of selected element types (e.g., "3 rectangle, 2 arrow"). Alignment and distribution controls are also available at the top of the panel.

## The Select tool group: box, ellipse, lasso, polygon lasso, Magic Wand

The **Select** button at the top of the toolbar is a group of five ways to select. Click it to
use the shape it shows; click it **again** while it is active to open the list and pick another.
The button then shows the shape you picked, and comes back to it after you use other tools.

| Shape | How it works |
| --- | --- |
| **Select (box)** <kbd>V</kbd> | Click an object, or drag a rectangle: everything the rectangle **touches** is selected. |
| **Ellipse select** | Drag an ellipse: everything whose **centre** is inside it. Hold <kbd>Shift</kbd> for a circle, <kbd>Alt</kbd> to drag it out from the centre. |
| **Lasso** <kbd>Shift</kbd>+<kbd>L</kbd> | Drag a freehand loop: everything whose **centre** is inside it. (In the Node tool with a segment selected, <kbd>Shift</kbd>+<kbd>L</kbd> straightens the segment instead.) |
| **Polygon lasso** | Click point by point to outline an area, for straight-edged selections. **Double-click**, press <kbd>Enter</kbd>, or click the first point again to finish; <kbd>Backspace</kbd> takes back the last point and <kbd>Esc</kbd> cancels, leaving the selection as it was. Every click adds a point, even over a shape. |
| **Magic Wand** | Click an object: everything with the **same fill colour** is selected (the same stroke colour, for an object with no fill). It doesn't move what it picks. |

With every shape, hold <kbd>Shift</kbd> or <kbd>Ctrl</kbd> to **add** to the selection you have.
An object in a group brings its group. Locked objects and objects on hidden or locked layers are
never picked. The status bar shows the keys for the shape in use.

Lasso and Polygon lasso run on the Lasso tool, so you can move or edit what they picked right
away; press <kbd>V</kbd> to go back to the plain Select tool. The group is in the full toolbar,
the short Brainstorm toolbar and Pro Vector's toolbox (Teaching mode keeps a plain Select
button).

```
Yappy.setSelectTool('polygon');   // 'box' | 'ellipse' | 'lasso' | 'polygon' | 'wand'
Yappy.getSelectTool();            // → 'polygon'
```

## Select by Type

Right-click the canvas or any element to access the **Select by Type** submenu. This lets you quickly select all elements of a certain category or shape type.

| Option | Description |
| --- | --- |
| **All Lines & Arrows** | Select all line and arrow connectors |
| **All Text & Notes** | Select all text, rich text, and sticky note elements |
| **All Images / Videos** | Select all image or video elements |
| **All Shapes** | Select all non-linear, non-text, non-media shapes |
| **All Same Type** | Select all elements matching the type(s) of your current selection |
| **Per-type entries** | Individual type entries with counts (e.g., "rectangle (5)") |

## Select by Same Property

When a single element is selected, right-click to access the **Select by Same Property** submenu. This finds all elements on the canvas that share a specific property value with the selected element.

| Matchable Property | Example |
| --- | --- |
| Fill Color | Same Fill Color: #e03131 (7) |
| Stroke Color | Same Stroke Color: #000000 (12) |
| Text Color | Same Text Color: #333333 (5) |
| Stroke Width | Same Stroke Width: 2px (9) |
| Font Size | Same Font Size: 16px (4) |
| Font Family | Same Font Family: sans-serif (6) |
| Opacity | Same Opacity: 100% (15) |
| Fill Style | Same Fill Style: solid (10) |
| Stroke Style | Same Stroke Style: dashed (3) |
| Drawing Style | Same Drawing Style: sketch (8) |

## Select Same: several properties at once

**Select by Same Property** matches one property. The **Select Same** panel matches several:
tick everything that must be the same, and **Select** picks every object that matches one of
the selected objects on all of them.

1. Select one or more objects to compare with.
2. Open the panel: right-click → **Select** → **Same… (several properties)**, or the Command
   Palette → *Panel: Select Same*. The panel docks on the right and stays open.
3. Tick what must match: **Fill**, **Stroke colour**, **Stroke width**, **Kind of object**,
   **Font**, **Font size**, **Opacity**, **Size** (width and height, within 0.5 px).
   **Fill** and **Kind of object** are ticked to start with.
4. Choose **Search**: **The whole page** or **This layer only** (the layer of the first selected
   object), then press **Select**. The panel shows how many objects it selected.

- Each object must match **one** of the selected objects on **every** ticked property. With a
  red rectangle and a blue ellipse selected, Fill + Kind of object picks red rectangles and blue
  ellipses, never red ellipses.
- No fill, `transparent` and `none` count as the same fill. Colours match whatever their case.
- Locked objects, hidden or locked layers and (in an animation) objects not on the current frame
  stay out.
- From a script: `Yappy.selectSame(['fill', 'type'], { scope: 'layer', tolerance: 0.5 })`
  (keys: `fill`, `strokeColor`, `strokeWidth`, `type`, `fontFamily`, `fontSize`, `opacity`,
  `size`). It returns the new selection.

## Invert Selection, the object beneath, and stepping through objects

| How | What it does |
| --- | --- |
| Right-click → **Invert Selection** (on the canvas, or in the **Select** submenu of a selection) | Selects every object that is not selected and deselects the ones that were. Nothing selected: selects everything. |
| <kbd>Alt</kbd>+click (Select tool) | Selects the object **beneath** the selected one, under the pointer. Click again for the next one down; after the bottom one it goes back to the top. With none of the objects under the pointer selected, the first <kbd>Alt</kbd>+click takes the one behind the front object. |
| <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> (Pro Vector) | Selects the next object up / down the stack, round again after the last. |
| Command Palette → *Select › Next object* / *Previous object* | The same as Tab / Shift+Tab, in any workspace. |

- A group counts as one object for all of these (inside a group you entered with a
  double-click, its members do). Locked objects and hidden or locked layers are skipped.
- Invert Selection has no key: <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>I</kbd> opens the browser's
  developer tools, and <kbd>Shift</kbd>+<kbd>1</kbd> recalls a selection group (below). Run it from
  the right-click menu or the Command Palette (*Select › Invert Selection*).
- <kbd>Tab</kbd> only steps through objects while something is selected. Press
  <kbd>Esc</kbd> to deselect, and Tab moves the keyboard focus out of the canvas again.
- In Freeform, <kbd>Tab</kbd> with one object selected still adds a mind-map child. Use the
  Command Palette entries there.
- Move the object you reached with <kbd>Alt</kbd>+click with the arrow keys, or drag it where
  nothing covers it: a drag on the spot where you clicked picks the top object again.
- From a script: `Yappy.invertSelection()`, `Yappy.cycleSelection(1)` (up) or
  `Yappy.cycleSelection(-1)` (down). Both return the new selection.

## Selection Groups

Save a selection under a number and get it back with one key, however many objects it holds or
wherever they are on the canvas.

| Keys | What it does |
| --- | --- |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>1</kbd> … <kbd>9</kbd> | Save the current selection as group 1–9, replacing what the group held. With nothing selected, it clears the group. |
| <kbd>Shift</kbd>+<kbd>1</kbd> … <kbd>9</kbd> | Select group 1–9. |

- Groups last for this session. They are not saved in the drawing and are not part of undo.
- Recalling a group skips objects that were deleted, locked or hidden since it was saved.
- <kbd>Shift</kbd>+<kbd>0</kbd> is not a group: it turns the canvas back upright.
- On keyboard layouts where <kbd>Shift</kbd> plus a number key types the digit itself (French
  AZERTY, for example), <kbd>Shift</kbd>+number picks a tool as before, and groups can only be
  recalled from the API.
- From a script: `Yappy.storeSelectionGroup(n, ids?)`, `Yappy.addToSelectionGroup(n, ids?)`,
  `Yappy.recallSelectionGroup(n)`, `Yappy.listSelectionGroups()`, `Yappy.clearSelectionGroups(n?)`.

## Repeat on Similar

Change the style of one object, then let Yappy make the same change to every object that looked
like it. Recolour one blue box red, and **Repeat on Similar** turns every other blue box red.

1. Change one object's style: fill, stroke, font, opacity, shadow, or anything else **Copy
   Styles** would copy. Several changes made in one go (one undo step) count as one edit.
2. Right-click and choose **Repeat on Similar (N)**, where N is how many objects it will change.
   It is also in the Command Palette.

- "Similar" means the same type of object (rectangle, ellipse, text…) with exactly the style the
  edited object had **before** the change.
- Locked objects and objects on hidden layers are left alone.
- It is one undo step.
- Only style is repeated. Moves and resizes are not, since copying a position would pile the
  objects on top of each other. To repeat a move, a turn or a resize on objects you pick, select
  them and press **Repeat** (<kbd>Ctrl</kbd>+<kbd>R</kbd>, see *Workspace*); to step-and-repeat
  copies, use **Transform Again** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd>).
- **Repeat** (<kbd>Ctrl</kbd>+<kbd>R</kbd>) also repeats a style change, on the objects you
  selected rather than on the ones that looked alike.
- The item appears only when there is something to repeat it on.

## Find & Replace

Press <kbd>Ctrl</kbd>+<kbd>F</kbd> to open **Find & Replace** on the Find box, or
<kbd>Ctrl</kbd>+<kbd>H</kbd> to open it on the Replace box. It is also in the command palette
(<kbd>Ctrl</kbd>+<kbd>K</kbd>, "Find & Replace…"). The panel floats at the right, so you can keep
working on the canvas while it is open. <kbd>Esc</kbd> closes it.

**Text tab**

1. Type in **Find**. The panel lists every object that has a match, with the text around it.
   It searches text boxes, rich text, the labels inside shapes, and the attribute and method
   compartments of UML classes. Linked text frames are searched once, as one story.
2. Tick **Match case** to match capitals exactly, and **Whole words** to skip matches inside
   longer words ("cat" then does not match "category").
3. In a document with pages, choose **This page** or **All pages**. Each result shows its page.
4. Click **Find next** (or press <kbd>Enter</kbd> in Find; <kbd>Shift</kbd>+<kbd>Enter</kbd> goes back),
   or click a result. The object is selected and brought into view, on its own page.
5. Type in **Replace with** and click **Replace** for the current object, or **Replace all**.
   Leave **Replace with** empty to delete the matches.

- **Replace all** is one undo step, also across pages.
- Rich text keeps its formatting: the replacement takes the font, colour and style of the text
  where the match starts.
- Locked objects are listed but not changed. The panel says how many matches it left in them.
- Text boxes that size to their text resize after a replacement.

**Fonts tab**

The Fonts tab lists every font the text in scope uses, with the number of objects that use it.
Click a font, pick a new one in **Replace with**, and click **Replace font**. Runs of a rich text
box and Touch Type letters in that font change too. This is also one undo step, and locked objects are skipped.

To swap colours across the drawing, use **Recolor Artwork** instead.

## Typical Workflow

1. **Select by type or property** — Right-click → "Select by Type" → "All Lines & Arrows", or "Select by Same Property" → "Same Fill Color"
2. **Review selection** — Property panel shows common properties with mixed value indicators
3. **Bulk edit** — Change any property (color, font, stroke, etc.) to apply it to all selected elements

## Tips

- Hold **Shift** and click to add/remove elements from the current selection.
- Use **Ctrl+A** to select all elements, then use the property panel to change shared properties. If a drawing tool was active, Ctrl+A switches you to the Selection tool so the selection can be dragged, resized and edited straight away — press your tool's shortcut (**7** for the freehand brush) to go back to drawing.
- The "Mixed" indicator tells you at a glance which properties vary across your selection.
- You can combine Select by Type with manual Shift+click to refine your selection before bulk editing.

## Scripting (API)

The same select-then-restyle workflow is scriptable from the global `window.Yappy` object. Use **Magic Wand** (`selectSimilar`) to grow a selection by a shared property, then loop over `getSelection()` and call `updateElement` to apply a bulk change.

```
const Y = window.Yappy;

// select every object that shares the first selected object's fill
Y.selectSimilar();

// match a different property (from a specific reference object)
const [refId] = Y.getSelection();
Y.selectSimilar(refId, 'stroke');      // 'fill' | 'stroke' | 'both' |
                                       // 'fontFamily' | 'fontSize' | 'opacity' |
                                       // 'strokeWidth' | 'type'
```

Bulk-edit the current selection by updating each element:

```
const Y = window.Yappy;

// grab all blue shapes, then recolour + thicken them together
Y.selectSimilar(undefined, 'fill');
Y.getSelection().forEach(id =>
    Y.updateElement(id, { backgroundColor: '#e03131', strokeWidth: 3 })
);

// or set the selection explicitly by id
const a = Y.createRectangle(100, 100, 120, 80);   // create methods return the id
const b = Y.createRectangle(260, 100, 120, 80);
Y.setSelected([a, b]);
```

| Method | What it does |
| --- | --- |
| `selectSimilar(refId?, match?)` | Grow the selection to objects sharing a property (Magic Wand). |
| `repeatOnSimilar()` | Apply the last style edit to every object that looked like the edited one before it. Returns the ids changed. |
| `repeatLastAction()` | Repeat (<kbd>Ctrl</kbd>+<kbd>R</kbd>): the last move, turn, resize or style change, on the current selection. Returns `'done'`, `'nothing-recorded'`, `'no-selection'` or `'no-change'`. |
| `getSelection()` | Return the ids of the currently selected elements. |
| `findText(query, options?, scope?)` | Find text. `options`: `{ matchCase, wholeWord }`; `scope`: `'page'` (default) or `'document'`. Returns one hit per object and field: `{ slideIndex, elementId, field, count, preview, locked }`. |
| `replaceText(query, replacement, options?, scope?)` | Replace every match, as one undo step. Returns `{ replaced, elements, skippedLocked }`. |
| `listDocumentFonts(scope?)` | The fonts in use, with object counts. `scope` defaults to `'document'`. |
| `replaceFont(from, to, scope?)` | Swap one font for another, rich-text runs and Touch Type letters included. Returns the number of objects changed. |
| `openFindReplace(focus?)` | Open the panel, on `'find'` (default) or `'replace'`. |
| `setSelected(ids)` | Replace the selection with the given ids. |
| `updateElement(id, patch)` | Apply a property patch to one element (loop for bulk). |
