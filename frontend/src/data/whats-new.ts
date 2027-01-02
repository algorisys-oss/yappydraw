/**
 * "What's new" changelog shown when the user clicks the version number.
 *
 * Hand-maintained so the copy stays user-facing (what it does FOR them), not
 * commit-speak. Newest first. When you ship a release, add an entry here with the
 * headline change(s) — see CLAUDE.md "ship it".
 */

export interface WhatsNewEntry {
    version: string;
    date: string;      // YYYY-MM-DD
    items: string[];   // benefit-first, end-user language
}

export const WHATS_NEW: WhatsNewEntry[] = [
    { version: '0.8.360', date: '2027-01-02', items: [
        'Folders in My Drawings, with folders inside them: press New folder, then drag drawings or other folders onto it.',
        'Select several drawings to move, back up or delete them together. Tick one, then click the others.',
        'Pressing Delete right after opening My Drawings no longer deletes shapes on the canvas behind it.',
    ] },
    { version: '0.8.359', date: '2027-01-02', items: [
        'The editor, exported presentations and help pages open even when Google Fonts is slow or blocked on your network.',
        'Text boxes get the right size when a font arrives late.',
    ] },
    { version: '0.8.358', date: '2027-01-02', items: [
        'The editor appears sooner when you open it, most of all on slow connections and devices.',
    ] },
    { version: '0.8.357', date: '2027-01-01', items: [
        'Deleted a drawing by mistake? Press Undo, or open Bin in My Drawings. Deleted drawings stay there for 30 days.',
        'Back up all your drawings to one file, and restore it here or in another browser.',
        'My Drawings opens quickly, even with a thousand drawings.',
        'Fitting an artboard, Add Pages and video framing no longer cut off shapes at the edge.',
    ] },
    { version: '0.8.356', date: '2027-01-01', items: [
        'Exported pictures no longer cut off shapes at the edge, such as a puzzle piece\'s tabs, a 3D block\'s depth or a long label.',
        'Hints like "Double-click to add values" no longer appear in exported pictures or presentations.',
        'The rulers stay in view beside the Pages panel.',
        'SVG files keep the shading on the sides of 3D blocks.',
    ] },
    { version: '0.8.355', date: '2027-01-01', items: [
        'In designs and presentations, X and Y count from the top left corner of the page you are working on, and so do the rulers. The same place on two pages reads the same.',
        'Ruler marks line up with the drawing. They stood a little too far right and too low.',
    ] },
    { version: '0.8.354', date: '2026-12-31', items: [
        'Drawings with pattern fills (stripes, grid, dots, noise, grunge and the rest) are much faster to move around and zoom. Many shapes with Grunge used to freeze the canvas.',
    ] },
    { version: '0.8.353', date: '2026-12-31', items: [
        'Material hatches: fill a shape with brick, concrete, insulation, wood and eight more. Choose Fill → Pattern, or press Ctrl+K and type hatch brick. They stay sharp lines in SVG and PDF, and are real hatches in DXF.',
        'Each page can have its own drawing scale, for example a plan at 1:50 and a detail at 1:10. Sizes, rulers and dimensions follow the page.',
        'Sketch-style shapes keep their gradient, mesh, picture or pattern fill in SVG and PDF files.',
    ] },
    { version: '0.8.352', date: '2026-12-31', items: [
        'Export to DXF for CAD, laser and CNC software. Pick the unit and, for a drawing at a scale, real size or page size. Layers, text and dimensions come along.',
        'SVG and PDF files now show all of a shape: charts keep their bars, cylinders their rims and UML boxes their inner lines.',
        'Sketch-style shapes no longer have lines filled with a stray colour.',
    ] },
    { version: '0.8.351', date: '2026-12-31', items: [
        'Draw to scale: pick 1:50, 1/4″ = 1′-0″ or your own in Settings → Drawing scale. Sizes, rulers and dimensions show real lengths, and you type real lengths too. Centimetres, metres and feet are new.',
        'Dimension tool (Menu → Panels): click two points and place the line. It follows the shapes it is attached to. Right-click a shape → Dimensions to label its length or area.',
        'Type values in Ctrl+K: w 280, rotate 15, fill orange, rename Cover.',
        'SVG files can be exported at true size in mm, cm or inches, for cutting and print software.',
        'Exported pictures no longer cut off or leave out dimension lines, and Measure gives the real area of a shape rather than of its box.',
    ] },
    { version: '0.8.350', date: '2026-12-30', items: [
        'Yappy downloads less the first time you open it, which helps most on a slow connection. Dialogs and panels are fetched when you first open them.',
        'Security fix: text in a mind map node from someone else\'s drawing can no longer run code when you move that node under another one.',
    ] },
    { version: '0.8.347', date: '2026-12-30', items: [
        'Every drawing you work on is now kept in My Drawings by itself, and brought up to date while you draw. Ctrl+S names it and saves at once.',
        'My Drawings fills the page, with search and sorting by date or name.',
        'Opening a file, a template, a cloud drawing or pasted JSON keeps the drawing you have open first. It used to be replaced without a warning.',
        'Restoring an earlier version first keeps what is on the canvas as a version of its own.',
        'Saved templates and brand kits are no longer lost when you use Yappy in two tabs, or save one right after opening the app.',
    ] },
    { version: '0.8.346', date: '2026-12-29', items: [
        'Opening another drawing from My Drawings now saves the one you have open first. Unsaved changes used to be lost without a warning.',
        'After you reload the page, saving updates the drawing you had open instead of adding a copy.',
    ] },
    { version: '0.8.345', date: '2026-12-29', items: [
        'Only Pencil draws: turn it on in Settings → Pen & Input and, with a drawing tool, one finger moves the canvas instead of leaving marks. Your Pencil, stylus or mouse still draws.',
        'Hold a Pencil just above the screen and a ring shows where the stroke will land and how thick it will be, on iPads that sense hover.',
    ] },
    { version: '0.8.344', date: '2026-12-29', items: [
        'Tablets: Shift, Alt and Ctrl on the touch bar. Hold one while your other hand draws, or tap it to keep it down. With Shift down, tap several objects to select them all.',
        'Press and hold a page tab, a page in the list or a layer for its right-click menu. Page menus can now move a page, so you need not drag it.',
        'More room for your artwork in portrait and split view: panels dock beside it, and the page list steps aside when space is short.',
        'Split view no longer shrinks the whole app, and the field you type in stays above the on-screen keyboard.',
        'Add Yappy to your iPad or iPhone home screen from Safari\'s Share menu; it now has its own icon and name.',
    ] },
    { version: '0.8.343', date: '2026-12-29', items: [
        'Tablets: a touch bar with Undo, Redo, Duplicate, Delete and Deselect. Drag it where you like; hide or show it from Menu → Panels → Touch bar.',
        'Two-finger tap (undo) and three-finger tap (redo) now also work over the panels, the toolbar and the animation timeline.',
        'Larger buttons on touch screens in the toolbar, page tabs, Layers panel and animation timeline. Swipe a layer left to lock, duplicate or delete it.',
        'The welcome tour is no longer partly hidden behind the toolbar.',
    ] },
    { version: '0.8.342', date: '2026-12-29', items: [
        'iPad and touch screens: a two-finger tap undoes and a three-finger tap redoes with every tool. With a drawing tool they used to leave stray marks instead.',
        'Pinching to zoom no longer moves the shape under your fingers.',
        'While you draw a path with the Pen or Polyline, a two-finger tap removes the last point.',
    ] },
    { version: '0.8.341', date: '2026-12-28', items: [
        'Any drawing can now have pages: Menu → Add Pages…. If it has artboards, each becomes a page where it stands. Remove Pages turns them back.',
        'Page tabs along the bottom: click to switch, double-click to rename, drag to reorder, right-click for more.',
        'Change the size or turn one page or all of them. The artwork stays with its page.',
        'Export the pages you want: all, the current one, or a range like 1-3, 5. Works for PNG, JPG, SVG, PDF and PowerPoint.',
        'Animation: the add-layer button and the other small timeline icons are visible again.',
        'Animation: undo now covers layer names, visibility and lock, figure poses and clip settings, and Ctrl+Z works right after you use a dropdown or slider.',
        'The Keyframes and Scene Timeline panels can be made taller: drag the top edge.',
        'Documents with many pages stay responsive while their thumbnails are drawn.',
    ] },
    { version: '0.8.340', date: '2026-12-24', items: [
        'Ruler guides now snap in every tool: draw a shape, a line or Pen points onto a guide, drag a node onto one, or resize an edge onto one. Near two guides you land on their crossing.',
        'With a drawing tool you can now start right on a guide; only the selection tool moves guides. A selected shape\'s handle on a guide can be dragged as usual.',
    ] },
    { version: '0.8.339', date: '2026-12-24', items: [
        'New Segment Delete tool: click part of a line and it is removed up to the places where it crosses other lines. Trim overshoots off construction lines in one click each.',
        'Drag a box to remove every part it touches, or Alt+drag a stroke to remove every part it crosses. Find it in the Pro Vector toolbox, the Vector Tools panel or the Command Palette.',
        'On a phone, the Knife tool\'s hint now wraps, so its Done button is no longer off the edge of the screen.',
    ] },
    { version: '0.8.338', date: '2026-12-24', items: [
        'Draw a rectangle or an ellipse at any angle: switch on 3-point in the Rectangle or Ellipse tool bar, drag one edge (or axis), then click to set the height.',
        'Hold Ctrl for 15° steps, or with the ellipse let go with Ctrl held for a circle round the point you pressed. Esc cancels.',
    ] },
    { version: '0.8.337', date: '2026-12-24', items: [
        'Turn an ellipse into a pie, an open arc or a ring: select it and drag the small diamond handle round (inside for a pie, outside for an arc), or pick Shape in the Properties panel. It stays editable.',
        'Hold Ctrl while dragging for 15° steps. A ring has a third handle that sets the size of its hole.',
    ] },
    { version: '0.8.336', date: '2026-12-23', items: [
        'Alt+click selects the object beneath the selected one. Click again to go further down; after the bottom it starts at the top.',
        'Invert Selection, in the right-click menu: selects everything that was not selected.',
        'Pro Vector: Tab and Shift+Tab step the selection up and down through your objects.',
        'New Select Same panel: tick fill, stroke, size, font and more, and select every object that matches on all of them.',
    ] },
    { version: '0.8.335', date: '2026-12-23', items: [
        'Node tool: select two neighbouring points to pick the segment between them. Make it straight (Shift+L) or curved (Shift+U), add a point in its middle (+), or delete it and keep the points.',
    ] },
    { version: '0.8.334', date: '2026-12-23', items: [
        'Node tool: select a few points and switch on Scale or Rotate in the options bar. A frame appears round them: drag its corners to scale or turn just those points, its sides to stretch or skew them.',
        'Flip the selected points with Shift+H or Shift+V.',
        'The Node tool options bar no longer hides buttons off the edge: a fade shows there is more, and the mouse wheel scrolls it.',
    ] },
    { version: '0.8.333', date: '2026-12-23', items: [
        'Node tool: the arrow keys move the selected points, by 1 px, 10 px with Shift or 0.1 px with Ctrl. With no point selected they move the shape, as before.',
    ] },
    { version: '0.8.332', date: '2026-12-23', items: [
        'One Select button, five ways to select: box, ellipse, lasso, polygon lasso and Magic Wand. Click Select again while it is on to pick another.',
        'Magic Wand: click a shape to select everything with the same colour. Polygon lasso: click point by point, press Enter to finish.',
        'Fixed: with the Node tool on, switching the side panel between Properties, Layers and Stroke no longer drops your selection.',
        'Fixed: Clean Up no longer deletes pen paths or images without a border.',
    ] },
    { version: '0.8.331', date: '2026-12-23', items: [
        'Number fields take sums with units: type 24mm + 1in, 1in, or 72pt into a size or position, and it is converted for you.',
    ] },
    { version: '0.8.330', date: '2026-12-23', items: [
        'Node tool: drag the edge between two points to bend it into a curve. The points stay where they are.',
        'Node tool: drag inside the shape to move it, without leaving the tool.',
    ] },
    { version: '0.8.329', date: '2026-12-23', items: [
        'Alt+Q turns snapping off for free placement, and on again. Grid and smart snapping switch together, and come back just as you had them.',
    ] },
    { version: '0.8.328', date: '2026-12-23', items: [
        'Choose how far the arrow keys move your selection: Settings → Pen & Input has a step for the arrow, Shift+arrow and Ctrl+arrow, in px, mm or inches.',
    ] },
    { version: '0.8.327', date: '2026-12-23', items: [
        'Smart duplicate: press Ctrl+D, move the copy, and every further Ctrl+D places the next copy the same distance on. Evenly spaced rows in seconds.',
        'Right-click → Duplicate now does exactly what Ctrl+D does, so a copied group stays a group of its own.',
    ] },
    { version: '0.8.326', date: '2026-12-23', items: [
        'Repeat with Ctrl+R: move, turn, resize or restyle one shape, select another and press Ctrl+R to do the same to it.',
    ] },
    { version: '0.8.325', date: '2026-12-23', items: [
        'Pro Vector is tidier: no mind-map buttons or green connect arrows on your artwork, and tool hints no longer hide under the side panel.',
        'The status bar now names the tool you are using, Node, Knife, Width and the rest, and shows its keys.',
        'New Pro Vector keys: M for Rectangle, C for Knife / Scissors, Shift+W for Width. Toolbox buttons show the same letter as their tooltip.',
    ] },
    { version: '0.8.324', date: '2026-12-23', items: [
        'Small Caps: show lower-case letters as small capitals, for headings and labels with a classic look. Your text keeps the case you typed.',
        'Kerning on or off: switch off the font\'s letter-pair adjustments when you need every letter spaced by its own width.',
    ] },
    { version: '0.8.323', date: '2026-12-23', items: [
        'Text Shape: bend a line of text onto an arch, a wave or a circle from the Properties panel, and switch it back to straight whenever you like.',
        'Letter Orientation: letters on a curve can now stand upright or lean with it, not only turn with it.',
    ] },
    { version: '0.8.322', date: '2026-12-23', items: [
        'Word count: select text and the status bar shows its words. Click for words, characters and paragraphs in the selection, the page and the whole document, and live while you type.',
    ] },
    { version: '0.8.321', date: '2026-12-23', items: [
        'Glyphs panel: type → € ° ± π ✓ ½ é and 300 more special characters. Press Ctrl+Alt+G while typing (or Ω in the text toolbar), search by name or code, and click to insert at the cursor.',
    ] },
    { version: '0.8.320', date: '2026-12-22', items: [
        'Underline words with a double, dotted, dashed or wavy line, from the new underline-style menu in the text toolbar.',
        'Highlighter: mark selected words with a colour, like a highlighter pen. It follows each word\'s size, stays readable on a dark canvas, and survives SVG and PowerPoint export.',
    ] },
    { version: '0.8.319', date: '2026-12-22', items: [
        'Missing fonts: open a drawing that uses fonts you don\'t have and a panel tells you which, then loads them from Google Fonts, takes the font file, or swaps in another font for you.',
        'Find & Replace now says "1 match in 1 object", and its panel fits small phone screens.',
    ] },
    { version: '0.8.318', date: '2026-12-22', items: [
        'Text wrap: make text flow around a picture or shape, like a poster or flyer. Select the object, then Properties ▸ Advanced ▸ Text Wrap: around its box, around its outline, or above and below.',
        'A text box can ignore wrap with Properties ▸ Text ▸ Ignore Text Wrap.',
        'Fixed: SVG export now keeps a text box\'s top or bottom alignment instead of always centring it.',
    ] },
    { version: '0.8.317', date: '2026-12-22', items: [
        'Find & Replace: press Ctrl+F (or Ctrl+H to replace) to find text in text boxes, shape labels and UML classes, on this page or every page. Find next shows each match; Replace all is one undo.',
        'Rich text keeps its bold, colours and fonts when you replace a word inside it. Locked objects are left alone.',
        'Fonts tab: see every font your document uses and swap one for another everywhere in one step.',
    ] },
    { version: '0.8.316', date: '2026-12-22', items: [
        'Corner shapes: round, scallop or chamfer the corners of rectangles and paths, and round triangles, polygons and stars.',
        'Corner rings: select or draw a shape and drag the ring inside a corner to round it.',
        'Change Case: right-click text for Sentence case, lowercase, UPPERCASE, Title Case or tOGGLE cASE.',
        'All Caps shows text in capitals without retyping it; turn it off and your original comes back.',
        'Rich text: superscript and subscript buttons, Alt+Shift+↑/↓ to raise or lower words, Tab / Shift+Tab to indent list items, and first-line indent and space after paragraphs.',
        'Pro Vector now starts new text in Inter at 32 px and opens drawings fitted to the screen, like TraceDraw. Freeform keeps its hand-drawn font.',
        'Fixed: text along a shape\'s outline now follows scalloped, chamfered and rounded corners.',
    ] },
    { version: '0.8.315', date: '2026-12-22', items: [
        'Snap while you draw: the Pen, Node tool, lines, arrows, curves, boxes and polylines snap to other shapes\' points, crossings, centres and midpoints, with a marker showing what you will hit.',
        'Join with Extend, Fillet or Chamfer: two open ends can meet in a sharp, rounded or cut corner where their lines cross. Pick the style beside Join in Pro Vector.',
        'Drag a shape with the right mouse button to get Move Here, Copy Here or Cancel when you let go.',
        'Repeat on Similar: restyle one object, then right-click to give every object that looked like it the same change.',
        'Selection groups: Ctrl+Shift+1–9 saves a selection, Shift+1–9 brings it back.',
        'Undo is lighter on big drawings, and clicking a shape no longer adds an empty undo step or clears Redo.',
        'In Pro Vector, Tab no longer turns shapes into a mind map.',
        'Fixed: a click on a connector port left an invisible arrow behind.',
    ] },
    { version: '0.8.314', date: '2026-12-21', items: [
        'Fixed: the Node tool could draw a path\'s anchor points off to the side of the path, so you had to click beside an anchor to grab it.',
    ] },
    { version: '0.8.313', date: '2026-12-21', items: [
        'Unite, Subtract, Intersect and Exclude keep your curves: uniting two circles gives a few smooth points on the original arcs instead of dozens of corners. Divide, Shape Builder, Live Paint, the Knife and the Path Eraser keep curves too, and flipped or slanted shapes are combined as you see them.',
        'Freehand Knife: drag in the cut tool to cut along the line you draw. Hold Alt for a straight cut.',
        'Scissors snaps to anchor points, and cuts rotated, flipped or slanted paths exactly where you click. A cut through a shape with a hole keeps the hole.',
        'New path commands: Reverse Path Direction, and in the Node tool Cut at Anchors (Shift+B) and Join Anchors (Shift+J). Simplify now keeps curves within a tolerance you can set.',
        'Outline Stroke follows your stroke\'s corner and end-cap settings, and Offset Path gives smooth curves with sharp corners, also for shapes with holes.',
        'Fixed: on iPad, a selection could keep following Apple Pencil after you lifted it.',
    ] },
    { version: '0.8.311', date: '2026-12-01', items: [
        'Freeform gradient: put colour points anywhere on a shape and they blend smoothly across it. Select a shape and set Fill → Freeform Gradient in the Properties panel.',
        'Threaded text: select two or more text boxes in reading order and right-click → Thread text. One story flows through them and reflows when you edit or resize.',
        'Ink brush: a calligraphic nib. Lower Nib Roundness and set Nib Angle for strokes that go thin and thick like a flat pen.',
        'Fixed: an empty chart could freeze the whole app; SVG export of curved lines works and keeps their arrowheads; the status bar fits laptop and phone screens; fit and zoom centre on the drawing area.',
        'Screen readers now announce the Properties panel controls, dialogs and close buttons by name.',
    ] },
    { version: '0.8.307', date: '2026-11-26', items: [
        'Editable images: a .yappy.svg or .yappy.png shows as a normal picture on GitHub, in Markdown or in a browser, and still holds your whole drawing. Open one with Export / Save… → Load → Load from file and keep editing. Scripts can make them with Yappy.exportEditableImage().',
        'Coming soon: a YappyDraw extension for VS Code, Cursor and VSCodium, so you can edit diagrams next to your code. See Help ▸ VS Code Extension.',
    ] },
    { version: '0.8.306', date: '2026-11-05', items: [
        'Waterfall, funnel, histogram, Pareto, box & whisker, treemap and sunburst charts in PowerPoint files now open sharp — drawn from their data in your deck’s colours, instead of as a blurry picture. Their values are in the chart’s alt text.',
    ] },
    { version: '0.8.305', date: '2026-11-05', items: [
        'New chart types: Scatter, Bubble, Radar, Filled radar and Stock. Pick one under Type in the Chart data window — scatter and bubble charts take their X values from the first column, and a bubble chart has a Size column for each series.',
        'Combination charts: show sales as columns and the margin as a line on its own scale on the right. Each series has a type and a Right axis box under its name. Plus 100% stacked charts.',
        'PowerPoint files with scatter, bubble, radar, stock, 100% stacked or combination charts now open with those charts editable, and they go back to PowerPoint as real charts. Dates on a chart’s axis show as dates.',
    ] },
    { version: '0.8.304', date: '2026-11-05', items: [
        'Videos and sound in PowerPoint files now come in and play: clips set to start automatically play when their slide appears, and looping and mute are kept. Export to PowerPoint keeps your videos as real clips too.',
        'Logos and diagrams pasted into PowerPoint from Office or Visio (EMF/WMF) now open as sharp vector pictures instead of placeholders, and TIFF pictures and embedded Excel, Word and equation objects come in as pictures.',
        'Fixed: in a presentation, clicking a video plays it instead of jumping to the next slide, and videos set to play automatically start on their own slide.',
    ] },
    { version: '0.8.303', date: '2026-11-03', items: [
        'Diagram shapes now look right in both sketch and clean style: UML fragments show their operator in the tab and their [condition], actors have their name under them, and storage, gauge, firewall, router and more draw properly.',
        'DFD Data Store keeps its fill in sketch style, has a narrow ID compartment, and a toolbar icon that looks like it.',
        'Press Esc to put a drawing tool down and go back to Selection — then double-click what you drew to label it.',
    ] },
    { version: '0.8.301', date: '2026-11-01', items: [
        'Fixed: Ctrl+Z after changing a slide’s transition or background now undoes just that change.',
        'PowerPoint tables come in more faithfully: merged cells in the right place, rows tall enough for their text, built-in table styles even when the file leaves them out, and vertical text.',
        'Shrink-to-fit text keeps its box while you type, and you see it at the size it will be drawn.',
        'Alt text now goes into PDF and HTML exports too, so screen readers can describe your pictures and charts there.',
        'Fixed: charts in exported HTML presentations now appear.',
    ] },
    { version: '0.8.300', date: '2026-11-01', items: [
        'New slide transitions: Wipe, Cover, Uncover and Split, in every direction — and PowerPoint keeps them.',
        'Shrink text on overflow: turn on Text Fit in Properties and long text shrinks to fit its box, then grows back when it has room.',
        'Alt text: right-click any picture, chart or shape → Alt Text… to describe it for screen readers, or mark it as decorative. It goes to PowerPoint and SVG too.',
        'Check accessibility (Ctrl+K): a list of missing alt text, hard-to-read text and pages with no text, with a button to fix each.',
        'Fixed: switching slides could give a slide the previous slide’s background colour.',
    ] },
    { version: '0.8.299', date: '2026-11-01', items: [
        'Tables go to PowerPoint as real tables: type into them, add rows and restyle them there — colours, widths, merged cells and lines come along.',
        'And they come back: tables in PowerPoint files you open arrive as Yappy tables whenever they can look the same.',
        'Tables can now align text to the top, middle or bottom of their cells (right-click a cell → Align Text Vertically), and you can hide the sort arrows on a table that is just for showing.',
    ] },
    { version: '0.8.298', date: '2026-11-01', items: [
        'Data charts: column, bar, line, area, pie and doughnut charts with a legend, data labels and gridlines. Insert one from the Data/Metrics tools or the command palette.',
        'Edit the numbers in a grid — or copy cells from Excel or Google Sheets and paste them in; the grid grows to fit. Double-click a chart to change its data.',
        'Charts go to PowerPoint as real, editable charts (Edit Data works there), and charts in PowerPoint files you open come in as charts you can edit.',
    ] },
    { version: '0.8.297', date: '2026-11-01', items: [
        'Animations go to PowerPoint: export a deck and your build animations come along as the closest PowerPoint effects — fades, fly-ins from the same side, zooms, spins, pulses — in the order you built them.',
        'And they come back: opening a PowerPoint file brings its animations in, playing in the same order.',
    ] },
    { version: '0.8.296', date: '2026-11-01', items: [
        'Morph between slides: duplicate a slide, move, resize, turn or recolour things on the copy, and set its transition to Morph. While presenting, everything glides into its new place; what is new fades in.',
        'PowerPoint keeps Morph in both directions (PowerPoint 2019 / 365).',
    ] },
    { version: '0.8.295', date: '2026-11-01', items: [
        'Hide a slide: right-click it in the slides panel → Hide slide. The show skips it, but it stays in your deck — perfect for a backup slide you only show if asked.',
        'Sections: right-click a slide → Add section here… to group your deck into named parts in the slides panel.',
        'Self-running shows: set “Advance after” on a slide’s transition and tick “Loop until Esc” for a kiosk or a screen nobody is driving.',
        'PowerPoint keeps hidden slides, timings, sections and looping, in both directions.',
        'Security updates for the desktop app’s updater and several libraries.',
    ] },
    { version: '0.8.294', date: '2026-11-01', items: [
        'Speaker notes: open the notes pane from the slide toolbar and write what you want to say on each slide. Notes come in from PowerPoint files and go out to them, and Markdown import reads Note: lines.',
        'Presenter view: press Alt+F5 to present with a second window just for you — the current and next slide, your notes, a timer and the clock — while the audience sees only the slides.',
        'Links that work while presenting: right-click any object → Link to jump to another slide, go next/back, end the show or open a web page. Great for agenda slides, menus and quizzes. PowerPoint keeps them too.',
        'New slide from a layout: the button beside + Add Slide offers twelve ready layouts (title, two columns, comparison, timeline, key numbers…) that fit your slide’s colours.',
        'Slide numbers, a ${date} field and Slide Master logos and footers now appear on every page of a PDF, image or PowerPoint export, not just the first.',
        'Fixed: in the Dark theme black text and lines no longer vanish from slides, the slide panel is dark too, slides fit fully beside the slide panel, and presented slides are centred on the screen.',
    ] },
    { version: '0.8.293', date: '2026-10-31', items: [
        'Open PowerPoint files: File → Open (or drop a .pptx on the canvas) brings a presentation in as editable slides — shapes, text, bullets, tables in their own style, pictures, SmartArt, backgrounds and transitions.',
        'The Transform fields (X, Y, W, H, rotation) take math, like the rest of the panel: type *2, 200-50% or +10 and press Enter.',
        'The node tool’s Delete button is back in reach on smaller screens, and Esc clears a spotlight before it ends the presentation.',
        'Easier to read: several buttons and hints got stronger colour contrast in the light, dark and focus themes.',
    ] },
    { version: '0.8.292', date: '2026-10-31', items: [
        'Export to PowerPoint is now editable: shapes, text, bullets, connectors and images arrive as real PowerPoint objects you can keep editing in your presentation app. Pick “Pictures” in the export dialog for the old one-image-per-slide file.',
        'Large numbered lists no longer run the number into the text (“IV.Roman”).',
        'Preview for testers: with Dev Mode on, File → Open accepts PowerPoint files, including SmartArt, bullets and theme styling.',
    ] },
    { version: '0.8.291', date: '2026-10-29', items: [
        'After using the Pan tool, the Pen, Rectangle and other tools show their own cursor again instead of the hand.',
        'Connectors that route round other shapes no longer disappear while you pan the diagram.',
        'Drawing a new arrow no longer moves an existing one. Dragging an arrow’s end onto empty canvas now cleanly detaches it from the shape it was on.',
    ] },
    { version: '0.8.290', date: '2026-10-11', items: [
        'Single-line (pen-plotter) text from the Command Palette: press Ctrl/Cmd+K, type "Hershey", pick a face (Simplex, Duplex, Sans, Script or Gothic) and enter the words. They land centred and selected, one editable path per letter, ready for Draw In handwriting or an SVG export a plotter can follow.',
    ] },
    { version: '0.8.289', date: '2026-10-11', items: [
        'Connector labels sit on a straight run of an elbow, never on a bend, and labels of neighbouring connectors no longer pile up: the later one slides clear. Label Position (start / middle / end) now works.',
        'Dragging an elbow’s segment or bend snaps it to other connectors’ runs, to shape edges and centre lines, and to the grid, with a guide line. Hold Shift to drag freely.',
    ] },
    { version: '0.8.288', date: '2026-10-11', items: [
        'Line jumps: where two connectors cross, the one on top hops over the other with a small arc, so a crossing never looks like a junction. On by default; turn it off per drawing under Canvas properties → Line Jumps.',
    ] },
    { version: '0.8.287', date: '2026-10-11', items: [
        'Auto Layout: select a diagram, right-click → Arrange → Auto Layout (or Alt+Shift+A) and it arranges itself in layers, top to bottom or left to right, with every connector re-routed. Frames and pools keep their contents and are resized around them.',
        'Elbow connectors now bend with rounded corners. Corner Radius in the Properties panel sets it per connector; 0 brings back sharp bends.',
        'From a script: Yappy.autoLayout(ids, { direction: \'LR\' }).',
    ] },
    { version: '0.8.286', date: '2026-10-11', items: [
        'Arrowheads now match the line they sit on: thin diagram lines get small heads, heavy sketch lines keep big ones. Several connectors arriving at one box no longer run their heads together. Set Start Size / End Size yourself to override.',
    ] },
    { version: '0.8.285', date: '2026-10-11', items: [
        'Elbow connectors on big diagrams: a 50-box architecture with 60+ connectors now routes every elbow clear of every box — no more routes cutting through a shape just outside their own neighbourhood, and connectors that detour no longer get run along by others.',
        'Ports that land a pixel off a corner attach to the right side, and routes no longer take 1px or 5px side-steps.',
    ] },
    { version: '0.8.284', date: '2026-10-11', items: [
        'Elbow connectors in architecture diagrams route properly now. Inside a frame, pool or cluster box they go round the other shapes instead of straight through them, leave and arrive square to the side they are attached to, and keep clear of other shapes and of each other.',
        'Drag any shape onto an elbow’s path — or resize it, nudge it, move it from a script, or undo onto it — and the elbow re-routes, even though the shape isn’t connected to it.',
        'Adjust an elbow by hand: drag a segment or a bend and it stays where you put it when the shapes move. Right-click → Re-route automatically hands it back.',
        'Long connectors across big diagrams (40–50 boxes) find a clear path instead of giving up and cutting through.',
    ] },
    { version: '0.8.283', date: '2026-10-11', items: [
        'Switching Text on Path on a shape no longer looks like the Properties panel reset. The shape stays selected, and its Text settings now show and edit the text on its outline — label, font, size, colour and position.',
        'Select the shape later and its text is still there under Text, with Text on Path on. Click the letters only when you want to move or style the text on its own.',
        'Switch Text on Path off and the text comes back as the shape’s plain label, keeping its font, size and colour.',
    ] },
    { version: '0.8.282', date: '2026-10-10', items: [
        'Text on a shape is now its own object, like in Illustrator. Click its letters to select it, drag it on its own, and give it its own colour and outline. Restyling the shape never changes the text.',
        'Move curved text closer to a shape or further away with Distance from Path, and put it outside, on, or inside the outline.',
        'Long text runs all the way round a circle now, with no stray letters inside the shape. Text that doesn\u2019t fit is hidden instead of printing over itself.',
        'Flip Horizontal on a rotated shape now mirrors it left to right, instead of what looked like a vertical flip.',
        'Older drawings: right-click a shape \u2192 Detach Text from Shape to make its text a separate object, with every letter left exactly where it was.',
    ] },
    { version: '0.8.281', date: '2026-10-10', items: [
        'Resize an artboard to fit your selection exactly: select the artwork and press Ctrl+Shift+R. A 1280 px circle gives a 1280 \u00d7 1280 artboard that touches it on every side.',
        'The New Artboard dialog can lock the aspect ratio: click the lock, type one side, and the other follows.',
        'Artboard from Selection fits the selection exactly now, with no extra margin.',
        'Fixed: the Create button (and other coloured buttons) turned almost white when you hovered or clicked it.',
    ] },
    { version: '0.8.280', date: '2026-10-09', items: [
        'PDF/X-4 files now check themselves before they\u2019re saved. If something would make a print shop reject the file, Yappy tells you what it is instead of saving it.',
        'Semi-transparent artwork in a PDF/X-4 now blends the way a press prints it, in CMYK.',
        'Fixed: rulers and some tool overlays could sit slightly off from the canvas after the last update.',
    ] },
    { version: '0.8.279', date: '2026-10-09', items: [
        'PDFs are sharp now. Shapes stay crisp at any zoom and text stays real text you can select, search and copy \u2014 the old one-picture-per-page PDF is still there as \u201cImage\u201d.',
        'Sending something to a print shop? Choose CMYK (print) when exporting a PDF: every colour, gradient and photo is converted to printing inks through a real press profile, and black prints as pure black ink.',
        'Give a swatch your brand\u2019s exact CMYK values, or make it a spot ink like PANTONE 186 C that prints on its own plate \u2014 Swatches panel \u2192 the printer button.',
        'PDF/X-4 for print shops, with trim and bleed built in.',
        'See how it will print before you export: command palette \u2192 Toggle Print Preview (CMYK). Colours that can\u2019t be printed show the way they\u2019ll actually come out, and you can keep editing.',
        'Shadows and glows now look the same in 2\u00d7 and 3\u00d7 image exports as on the canvas \u2014 they used to shrink.',
    ] },
    { version: '0.8.276', date: '2026-10-09', items: [
        'The command palette tells you why something is unavailable \u2014 a greyed \u201cGroup\u201d now reads \u201cSelect two or more objects\u201d, instead of doing nothing when you click it.',
        'Every command you run from the palette is a single named undo step, and puts things back if it fails part-way.',
        'For scripts: Yappy.commands.list() is everything the app can do, with whether each one can run right now, and Yappy.commands.run(id) does it.',
    ] },
    { version: '0.8.275', date: '2026-10-08', items: [
        'Undo no longer loses your selection. Undoing an edit puts back whatever you had selected before it, so you keep your place instead of starting again.',
        'The History panel names what you did \u2014 \u201cGroup\u201d, \u201cDelete\u201d \u2014 instead of \u201cState 7\u201d.',
        'Scripts can run a whole action as one named undo step that cleans up after itself if it fails: Yappy.command(\'Scatter\', ...).',
    ] },
    { version: '0.8.274', date: '2026-10-08', items: [
        'Write with single-line fonts \u2014 letters made of pen strokes instead of filled shapes. Five classic Hershey faces, from a clean plotter sans to joined handwriting and blackletter.',
        'Because each letter is the line a pen would travel, your text can draw itself on: write a word, then reveal it stroke by stroke, letter after letter. They also work properly with pen plotters and engravers, which need a line to follow rather than a shape to trace around.',
        'Spotlight while presenting: select something and press the bulb in the presentation toolbar, and the rest of the slide fades back. Press it again or Esc to bring it all back.',
        'Going back through a presentation now lands on the previous slide fully built, the way you last saw it \u2014 it used to reappear half-empty and take one press per reveal to get out of.',
    ] },
    { version: '0.8.272', date: '2026-10-08', items: [
        'Mind maps tidy themselves up again as you work. Adding, deleting, collapsing or moving a node re-arranges the tree, and new maps spread their branches left and right of the centre instead of stacking into one tall column. You can switch it off in Settings \u2192 Mindmap.',
        'Deleting a node now deletes everything under it, in one undo \u2014 it used to leave the children stranded on the canvas with a line drawn to nothing.',
        'Type a long label and the node grows to hold it, instead of the text spilling over the branches next to it.',
        'Reorder a branch: Alt+Shift+Arrow swaps a node with its neighbour, or use Move Earlier / Move Later from the right-click menu. Dragging a node used to look like it reordered and then snap back.',
        'Take a map out as text: right-click \u2192 Hierarchy \u2192 Export Outline for Markdown, plain indented text, or OPML for FreeMind, Xmind and Workflowy. Markdown and text paste straight back in.',
        'Radial maps no longer draw nodes on top of each other, and top-down maps are far narrower.',
        'Focus mode (Shift+F) now dims AND locks the rest of the map, zooms to the branch, and shows a bar telling you how to get back.',
        'Settings \u2192 Mindmap has spacing sliders for how far apart branches and leaves sit.',
        'Arrow keys move between nodes in the direction you actually see them \u2014 left used to always mean \u201cparent\u201d, which was backwards on half of a balanced map. Alt+Arrow nudges a node.',
    ] },
    { version: '0.8.270', date: '2026-10-07', items: [
        'Saving an animation to disk keeps its timeline. Before, a saved animation reopened empty, and saved files also lost pattern swatches and symmetry settings. Cloud save and templates now keep everything too.',
        'Opening a file made with a newer version of Yappy tells you to reload and update, instead of opening it as a blank page.',
        'Pathfinder handles shapes with nearly overlapping edges. If it still can\u2019t combine them, it says so and leaves your shapes as they were.',
        'Editing big drawings is a little smoother: the canvas no longer repaints the same frame several times.',
    ] },
    { version: '0.8.269', date: '2026-09-29', items: [
        'Every font weight: Inter and Poppins now go from Thin to Black, the two code fonts from Thin or ExtraLight to ExtraBold or Black, Merriweather from Light to Black. Pick one from Style under the font. Google fonts show every weight they have.',
        'Hold Shift and drag a text box\u2019s left or right handle to stretch the letters, or its top or bottom handle to make them taller.',
        'The eyedropper stays on after each pick, so you can sample colour after colour; a preview next to the cursor shows what you\u2019ll get. Press Esc when you\u2019re done.',
        'Save to disk now asks where to save your drawing and what to call it (Chrome, Edge and the desktop app).',
        'Variable fonts with a width axis get a Width setting, from condensed to expanded.',
    ] },
    { version: '0.8.268', date: '2026-09-29', items: [
        'The Pen works the way Illustrator\u2019s does: Shift snaps to 45\u00b0, Ctrl-drag a point you already placed to fix it, and hold Space while dragging to move the point you\u2019re placing.',
        'Add or delete points without switching tools: with a path selected and the Pen active, click its outline to add a point, or click a point to remove it. The cursor shows + or \u2212.',
        'Distort effects (Pucker & Bloat, Twirl, Zig-Zag, Roughen, Crystallize) and Scribble now open a dialog with sliders and a live preview. OK keeps it, Cancel puts things back.',
        'Twirl now bends rectangles and other straight-sided shapes, and Roughen and Zig-Zag look right on large shapes.',
    ] },
    { version: '0.8.267', date: '2026-09-29', items: [
        'Artboard tool (Shift+O, or # in the toolbar): drag to draw a frame of any size, or click for the New Artboard dialog with logo, social and print sizes, your own width \u00d7 height, and how many to make side by side.',
        'Compare versions of a design: with the Artboard tool, click inside an artboard to make several copies of it, artwork included, in a row.',
        'Put text on any curve, including ones you draw with the Pen tool: press Alt+T (or Text \u25b8 Type on Path), click the path and type.',
        'Badge text: turn on Flip to Other Side to run text along the bottom of a circle, reading left to right. Center on position keeps it centred.',
        'Knife, Shape Builder, Measure and other Vector Tools now act exactly where you click.',
    ] },
    { version: '0.8.266', date: '2026-09-27', items: [
        'Stick figures have 26 expressions, from laughing and crying to in love, smug and dizzy. Under Face & hair \u25b8 Fine-tune face, set the eyes, brows, mouth and extras (blush, tears, sweat, Zzz) one at a time, e.g. a happy face with angry brows.',
        'Animated figures blink now and then, and their mouth moves while they talk.',
        'Change a figure\u2019s expression mid-animation: open the Scene Timeline, tick Set at playhead, move the playhead and pick a face. Drag the little faces on the timeline to retime them.',
        'Walking looks like walking: feet stay on the ground, arms swing against the legs, and figures walking left no longer bend their knees backwards.',
    ] },
    { version: '0.8.265', date: '2026-09-27', items: [
        'Render any frame of your animation from a script, at an exact time: Yappy.renderFrame(1.5) returns a PNG, and Yappy.renderGif(5) a looping GIF. The same scene always gives the same frames, even on a slow machine. See Help \u25b8 Animation \u25b8 Frame-exact rendering.',
    ] },
    { version: '0.8.264', date: '2026-09-27', items: [
        'Draw from code the way you would on an HTML canvas or with Cairo: Yappy.draw(ctx => { ctx.moveTo(…); ctx.arc(…); ctx.fill(); }). Everything you draw becomes a normal shape you can select, edit, animate and export. See Help \u25b8 Canvas-style Drawing.',
    ] },
    { version: '0.8.263', date: '2026-09-25', items: [
        'Big drawings pan and zoom smoothly in both sketch and architectural style: large shapes such as traced images, imported SVGs and doodles no longer slow the canvas down.',
    ] },
    { version: '0.8.261', date: '2026-09-25', items: [
        'Sketch style is much faster on big drawings: moving around the canvas no longer redraws every hand-drawn shape from scratch.',
        'Try Doodles (turn on Dev Mode in Settings \u25b8 General): fill a page with Truchet tiles, flowing lines or a contour map, reroll until you like it, colour it, or keep it as line art for colouring. Menu \u25b8 Doodle Generator\u2026',
        'A doodle stays editable: right-click it \u25b8 Edit Doodle\u2026 to change any setting, even after you have moved, resized or rotated it.',
    ] },
    { version: '0.8.260', date: '2026-09-22', items: [
        'Put the grid over your artwork: turn on Draw above objects in Canvas properties \u25b8 Grid & Guides.',
        'Shape the grid: set its spacing in px, mm, cm or inches, add a stronger line every few lines, rotate it, and move its origin. Snapping follows.',
        'Show axes: two lines through the grid origin that work with every grid style, even with the grid hidden.',
        'Rows & Columns: turn columns, rows, gutters and margins into guides on your page, artboard or selection, with a live preview.',
        'Guides now snap when you move objects and are saved with your drawing. Ctrl+; hides and shows them, and Ctrl+\' shows the grid.',
    ] },
    { version: '0.8.259', date: '2026-09-17', items: [
        'Drag a text box\u2019s corner to scale the text: drag freely to stretch the letters, or hold Shift to keep their shape. The side handles still set how wide the text wraps.',
        'Variable fonts from Google Fonts work from a single file: add it once and pick Thin, Light, Bold, Black and every weight in between from Style.',
        'Hover over a font in the Font list to see your selected text in it before you choose.',
        'Design pages have a pasteboard: shapes you park beside the page stay visible, and the part of a shape hanging off the edge shows faded instead of disappearing. Exports are unchanged.',
        'Starting a new design at a custom size? Pick Blank page at the top of the templates.',
        'Dragging a mandala moves the whole mandala. Deleting it also turns off the purple symmetry guides it left behind, and a Kaleidoscope \u00d7 button in the status bar turns them off any time.',
        'Save colour combinations: select your artwork and click Group in the Swatches panel.',
        'Layers have a Blend mode, so a texture layer can sit on Multiply or Overlay over your artwork.',
        'Text converted to outlines is recoloured with Fill, and a font pick is one undo step.',
    ] },
    { version: '0.8.258', date: '2026-09-16', items: [
        'Unite, Subtract, Shape Builder and Offset Path keep brush and pencil shapes exactly where you drew them. Before, a small piece could jump up and to the left.',
        'PNG and JPG exports match the canvas: rotated shapes aren\u2019t cropped, clipping masks clip, and animated or parented layers export in the pose you see.',
        'Deleting a layer group asks Cancel, Keep contents or Delete everything, and Cancel really cancels.',
        'New layers appear right above the one you\u2019re on, in the panel as well as on the canvas. Duplicating a group copies everything inside it correctly.',
        'Layers panel: a bigger drag grip for pens, the list scrolls while you drag near its edge, and Move to Top Level works.',
        'Pen: closing a shape keeps the Pen ready for the next one and fills the shape. Alt-click the point you just placed to make the next line straight.',
        'Scribble fill now scribbles inside the shape (a star, a heart), not across the box around it.',
        'The colour wheel no longer spins to red when you reopen it on black or white.',
    ] },
    { version: '0.8.257', date: '2026-09-15', items: [
        'Fixed: selecting a mind map node no longer turns its child green. The child keeps its own colour whether or not its parent is selected.',
    ] },
    { version: '0.8.256', date: '2026-09-14', items: [
        'Import a tinyfly animation with its shapes. In tinyfly choose More \u2192 Export Animation Document, then Menu \u2192 File \u2192 Import tinyfly animation\u2026 in Yappy: the shapes appear in the middle of your view, already animated, ready to play in the Scene Timeline.',
        'Importing a tinyfly timeline into an empty document no longer leaves you stuck: the message tells you how to bring the shapes along.',
        'Fixed: tinyfly colour changes on text now recolour the letters instead of drawing a box behind them, and text that scales in grows its letters too.',
    ] },
    { version: '0.8.255', date: '2026-09-14', items: [
        'Export HTML now plays your keyframe and tinyfly animations, and loops them, instead of showing a still of the first frame.',
        'Scenes loop without the Scene Timeline open: in presentations, in exported HTML, and with Yappy.playScene().',
        'Page GIF and video exports start every animation from the beginning, including animated figures, spinning shapes and flow dashes, and a GIF plays at the speed you see on the canvas.',
        'Null objects (the crosshair controllers you parent animation to) no longer show up in PNG, JPG, PDF, PPTX, GIF, video, copy as image or page thumbnails.',
        'Developers: Yappy.batch(fn) and Yappy.createElements([...]) make a script\u2019s hundred shapes one undo step instead of a hundred.',
    ] },
    { version: '0.8.254', date: '2026-09-14', items: [
        'Developers: the drawing API\u2019s npm package is @algorisys/yappydraw, next to @algorisys/tinyfly. Install it with npm install @algorisys/yappydraw.',
        'Fixed: Help and the last release notes named the package \u201cyappydraw\u201d, which does not exist on npm.',
    ] },
    { version: '0.8.253', date: '2026-09-14', items: [
        'Developers: the YappyDraw drawing API is now on npm. Run npm install @algorisys/yappydraw, import it into your project, and draw sketchy SVG with the same commands as the editor. It comes with TypeScript types.',
        'The npm package holds the same files as the CDN version, so you can switch between the two without any change in behaviour. See Help → Embedding.',
    ] },
    { version: '0.8.252', date: '2026-09-14', items: [
        'Bring tinyfly animations into your designs. Export a timeline from the tinyfly editor, choose Menu \u2192 File \u2192 Import tinyfly animation\u2026, and it plays on your shapes \u2014 bounces, springs and motion paths included.',
        'Yappy matches the animation to your shapes by name, or to the shapes you selected, and tells you if anything did not match. Scrub it in the Scene Timeline and it comes along in MP4, WebM and GIF exports.',
        'Fixed: a video or GIF export could start in the middle of your animation, or show only its last frame. Exports now always start from the beginning.',
        'Fixed: the Scene Timeline now has a playhead for scenes animated with keyframes alone.',
    ] },
    { version: '0.8.251', date: '2026-09-14', items: [
        'The Scene Timeline is now in the menu: Menu \u2192 Panels \u2192 Scene Timeline. Open it to play, loop and scrub a whole animated scene \u2014 before, it only opened from the Stick Figure panel.',
        'Opening the Scene Timeline closes the Keyframes panel, and the other way round, so you always know which one is driving playback.',
        'Fixed: Help sent you to a \u201cView\u201d menu that does not exist. Those steps now point to Menu \u2192 Panels.',
    ] },
    { version: '0.8.250', date: '2026-09-14', items: [
        'Developers: YappyDraw\u2019s drawing API now loads straight from a CDN. Add one import to any web page, draw with the same commands as the editor, and put the result on the page as sketchy SVG \u2014 no editor, no iframe, no build step.',
        'Every shape in that SVG is labelled with its id, so you can animate it with tinyfly, GSAP or plain CSS: spin the sun, slide in a caption, and each shape keeps its own rotation.',
        'Find it under Help \u2192 Embedding, \u201cUse the API without the editor\u201d.',
    ] },
    { version: '0.8.249', date: '2026-09-13', items: [
        'Posting a design? Open Export and pick your platform under \u201cReady for social\u201d \u2014 Instagram post or story, Facebook, X, LinkedIn or a YouTube thumbnail. One click saves it at exactly the size that platform wants.',
        'Design once, post in several places: a square design saves for both Instagram and LinkedIn, and a widescreen one for YouTube, X and a Facebook cover.',
        'Thumbnails stay under YouTube\u2019s 2 MB upload limit, and files are named for you, like \u201cautumn-sale-instagram-story.jpg\u201d.',
        'Made an A4 flyer or a poster? It will suggest Magic Resize to make a social-size version, rather than cropping your design.',
    ] },
    { version: '0.8.248', date: '2026-09-13', items: [
        'Make your QR codes match your design: choose rounded or dot-shaped squares, rounded or circular corners, and a colour of their own for the corners.',
        'Put your logo in the middle of a QR code. Upload it, pick a size, and the code makes room for it. If the logo gets too big to scan, Yappy tells you \u2014 switch Error Correction to High to fit a bigger one.',
        'Fixed: a shape filled with an image could come out empty in an export if it was not on screen at the time. Pattern fills and video thumbnails had the same problem, and all of them now export properly.',
    ] },
    { version: '0.8.247', date: '2026-09-13', items: [
        'Add a QR code to any design \u2014 open Elements and click QR Code, or search for \u201cqr\u201d. Paste in your link and it is ready to scan.',
        'It stays editable. Change the link, the colours, the error correction or the margin whenever you like, and the code updates on the spot. Fixing a typo in a URL no longer means making the code again somewhere else.',
        'Yappy warns you before you print a code that may not scan \u2014 when the link is too long, the colours are too close, or the code is lighter than its background.',
        'It exports as crisp vector squares, so the code stays sharp on a poster at any size.',
    ] },
    { version: '0.8.246', date: '2026-09-13', items: [
        'The illustration library grew from 85 to 1,582. Search the Elements panel for almost anything \u2014 people and jobs, animals, food, travel, objects, symbols, flags \u2014 and drop in a colourful illustration that stays fully editable: recolour it, pull it apart, resize it without losing sharpness.',
        'Search understands keywords, not just names: \u201cdeveloper\u201d finds the technologist, \u201ccelebrate\u201d finds the party popper. The closest matches are shown first.',
        'The new set is Microsoft Fluent Emoji under the MIT licence, so you can use it in anything you make, commercial work included, with no credit needed in the design.',
        'Pictures load the first time you see them and then work offline, so the bigger library does not slow down opening Yappy.',
    ] },
    { version: '0.8.245', date: '2026-09-12', items: [
        'Yappy now keeps itself up to date. It checks for new releases, and when one is ready it installs it while you are away from the tab — so you come back already running it. Nothing to refresh, nothing to clear.',
        'It will never reload while you are looking at the page, and never in the middle of a recording. Your drawing is saved first, so nothing in progress is lost.',
        'In a hurry? An amber dot appears on the version number when an update is waiting — click it and you get the new version straight away. (The blue dot still means there are release notes you have not read.)',
        'Before this, Yappy checked for a new version once when the page loaded and never again. If you kept a tab open for days, you could stay on an old version indefinitely without any sign of it.',
    ] },
    { version: '0.8.244', date: '2026-09-12', items: [
        'Fixed: the Delete key could stop working for the rest of a session. Select everything, press Delete, nothing happens — and nothing on screen tells you why. Reloading the page was the only way out.',
        'It was never really about Delete. The arrow keys, the single-letter tool shortcuts, F2, Enter, Tab and hold-Space-to-pan all went quiet at the same moment, for the same reason — Delete is just the one you notice first.',
        'The cause was last week’s fix for keys interfering with a drag: it could keep believing you were still dragging long after you had let go. It now checks whether a mouse or pen is actually pressed, so it cannot get stuck that way again.',
    ] },
    { version: '0.8.243', date: '2026-09-10', items: [
        'Start dragging out a shape and just type \u2014 what you type becomes its label, and you can watch it land while you size the shape. Let go and the shape is already labelled. Drag, type A, release. Drag, type B, release. Lettering a diagram in front of a room is about as fast as it can get.',
        'Backspace fixes a typo while you drag (it will not delete the shape), Space is a space so \u201cLoad Balancer\u201d works, and Shift still constrains the proportions while you type. Undo takes the shape and its label together, in one go.',
        'Freehand pens, connectors and the text tools ignore typing on purpose \u2014 those drags go on for a while, and a stray key should not turn into a caption.',
    ] },
    { version: '0.8.242', date: '2026-09-10', items: [
        'Select a shape and press Enter to label it. Draw a box, press Enter, type \u2014 no double-click, no reaching for the mouse again. F2 still does the same thing. (On a mindmap node Enter keeps adding a sibling, as before; use F2 to edit the node itself.)',
        'Fixed: brushing a key while dragging \u2014 1, 2, V, R, Space, Delete, an arrow \u2014 threw away the shape you were drawing and left the canvas unable to draw anything at all until you reloaded. Those keys are now simply ignored until you let go of the mouse.',
        'The help page had been telling you to label a shape by selecting it and typing. That never worked, because single letters pick tools. It now says Enter, which does.',
    ] },
    { version: '0.8.241', date: '2026-09-08', items: [
        'Fixed: pasting a text diagram that starts with a `---` settings block built a stack of blank slides instead of drawing the diagram \u2014 and wiped whatever you had on the canvas. Every YSL example did this. It now recognises the diagram, draws it, and leaves your work alone.',
        'Importing a diagram no longer clears the page. It lands where you are looking, alongside what you already drew, so you can bring one in partway through a drawing.',
        'Import from Text is hidden for the moment while the rest of it is sorted out. If you use it, turn on Dev Mode in Settings and it comes back, templates and all.',
    ] },
    { version: '0.8.240', date: '2026-09-08', items: [
        'You can export an animated GIF from the infinite canvas now. Menu \u2192 Export offered PNG, PDF, MP4 and the rest there, but not GIF \u2014 even though the app could make one perfectly well. Pick Animated GIF, choose a frame rate, and it records the canvas as you see it.',
        'While a GIF is recording, a blue GIF badge sits at the top of the canvas showing how long it has been going and how big the file is so far, with a Stop button. A GIF stores every frame whole, so the size climbs faster than you would expect \u2014 now you can watch it and stop when you have enough.',
        'On a page or slide, Animated GIF still does what it always did: renders that page on its own, at its own size, whatever your zoom happens to be.',
    ] },
    { version: '0.8.237', date: '2026-09-07', items: [
        'Supporting YappyDraw is one page and one payment now, and you choose the amount — anything from ₹100 upwards. Give what it is worth to you.',
        'Two amounts come with something in return. ₹1,000 or more puts your name in the app\u2019s supporters list, permanently. ₹2,499 or more makes you a founding member: a founders page thanking you, the founders-only channel, ready-made desktop apps for Mac, Windows and Linux, free or discounted places at our workshops, the collaboration server\u2019s source code once it exists, and a permanent discount on hosted collaboration when that launches.',
        'No countdown and no "places remaining". Give ₹2,499 today or in a year and you are a founding member either way.',
        'Every feature in YappyDraw stays free for everyone, as always. None of this is a tier, and there is still nothing behind a payment.',
        'Payment is taken in rupees. Cards issued outside India work — your bank converts, so the dollar figures on the page are approximate rather than a price we charge.',
    ] },
    { version: '0.8.236', date: '2026-09-07', items: [
        'Your exports now match your canvas. If a drawing used more than one layer, the PNG or JPG could come out with the shapes stacked in a different order than you were looking at — a shadow buried under the thing it was cast by, a shirt over a neck. Everything that leaves the app (PNG, JPG, SVG, PDF, PowerPoint, copy-as-image) now stacks exactly the way the canvas does.',
        'The tool you pick stays picked. Draw three rectangles in a row without going back to the toolbar between them, the way Illustrator and Figma work. The shape you just drew is still selected so you can restyle it straight away. If you preferred the old way, Settings has a switch for it.',
        'Deleting a layer group asks first, and can keep what is inside. Before, deleting a group took all the artwork in it with no warning at all.',
        'The colour wheel works at its corners. Dragging into the black or white corner used to spin the hue instead of setting the shade, so a true black was almost impossible to pick by hand.',
        'The Pen can put a corner in mid-path: hold Alt and click an anchor you have already placed to switch it between corner and curve. That fixes the one where every segment after a curve came out curved too, with no way back. A ring now appears on the first anchor when clicking will close the shape.',
        'Layers: Shift-click for a range and Ctrl-click to pick out individual ones. A new layer lands just above the one you were on, inside the same group, instead of jumping to the top. Duplicating a group now copies everything in it. Reordering layers works with a stylus. And a locked layer no longer stops you panning around the canvas.',
        'Exporting asks where to put the file and what to call it (Chrome, Edge and the desktop app).',
        'Stick figures: the Mono tab now actually looks different from Colour — skirts and tops were keeping their colour in the thumbnails.',
    ] },
    { version: '0.8.234', date: '2026-09-04', items: [
        'A new Dev Mode switch in Settings, under General. It is off, and it hides the parts of YappyDraw that are still being built — starting with the Game builder, which has been sitting in the menu since it was first sketched. If you never used it, the menu is a little shorter now.',
        'If you do want it, turn Dev Mode on and the Game group comes straight back. Anything you have already made is safe either way: a drawing that contains a game keeps its rules, its script and its playable HTML export whether the switch is on or off.',
        'Future half-finished features will appear behind the same switch, so it is worth a look after an update if you like trying things early.',
    ] },
    { version: '0.8.233', date: '2026-09-04', items: [
        'Collaboration is being built, and the Founding Supporter page now says what it will mean for you. Every feature in YappyDraw stays free for everyone, collaboration included — you will be able to point it at a server of your own and work with other people without paying anybody. What costs money is the server we run, because hosting live collaboration bills every month for everyone using it.',
        'Founders get that hosting free for a year from the day it launches, and a founder discount for as long as they want it afterwards. Not free forever, because one payment cannot honestly cover a cost that recurs forever — and a promise we would have to take back later is worth less than a smaller one we can keep.',
        'None of it exists yet, and the page says so plainly above the button rather than below it.',
    ] },
    { version: '0.8.232', date: '2026-09-04', items: [
        'The Founding Supporter page is simpler. The "places remaining" bar has gone, and so has the sidebar full of shapes and tools that sat beside it — it is one page about one decision now. The button to join is exactly where it was.',
    ] },
    { version: '0.8.231', date: '2026-09-03', items: [
        'If you set a background colour on your canvas, your downloads now have it. Previously every export came out on white paper regardless — so a black canvas with white writing downloaded as a blank white page, with your drawing in the file but impossible to see. PNG, JPG, PDF, PowerPoint and copy-as-image were all affected.',
        'Exporting a PDF with the background switched off no longer gives you a black page. It comes out transparent, as it should, so it sits properly on whatever you place it over.',
    ] },
    { version: '0.8.230', date: '2026-09-03', items: [
        'Clearer terms if you ever pay us anything. There are now proper Refund, Delivery and Contact pages, linked from the bottom of the app, with our registered address, phone number and how to reach a person.',
        'The refund terms say plainly what applies to what. A voluntary contribution is a gift and is not refundable, though we will always return a duplicate or an obvious mistake. A Founding Supporter place can be refunded in full within 7 days, no reason needed, because it promises you something in return.',
    ] },
    { version: '0.8.229', date: '2026-09-03', items: [
        'The Help, Learn and Examples pages open properly again. If you had used YappyDraw before, going to any of them could land you back on the drawing canvas instead — the app was answering those addresses from its offline copy rather than fetching the real page. Every one of them now loads what you asked for.',
        'A behind-the-scenes engineering write-up that briefly appeared under Learn has been taken down. It was internal notes rather than something written for you to read.',
    ] },
    { version: '0.8.227', date: '2026-09-03', items: [
        'You can support YappyDraw now, if you would like to. There is a Support button in the top bar, and it opens a small dialog with the ways to do it. It is entirely optional: nothing in YappyDraw is behind a payment, and nothing ever will be.',
        'There is also a Founding Supporter programme at yappydraw.com/founders — a one-off payment for the first 1,000 people, with a founder badge, early access, a vote on what gets built next, and a private community. It is not a paid tier. There is no Pro version and no feature you have to pay for; what it funds is the work continuing.',
        'No payment code runs inside YappyDraw. Both routes are ordinary links that open the payment provider\'s own page in a new tab, so nothing about your drawings is involved and they still never leave your browser.',
        'A new About box, from the menu or the word "About" in the status bar. Version, who made it, the licence, and the artists who test it — Anshika Shukla and Shriraj Naikwadi, whose drawings are behind most of the bugs that get fixed here.',
        'The name in the top-left is spelled correctly again. It had been rendering as "Yappy Draw", two words, with a gap through the middle. It also has a logo now.',
        'Two dialogs did nothing in Zen mode. Support and About were part of the status bar, which Zen mode hides, so their menu items silently failed. They work everywhere now.',
        'The "Found a bug? Report" link in the menu now goes to the repository instead of a page that was not it.',
    ] },
    { version: '0.8.226', date: '2026-08-30', items: [
        'The "Something went wrong" screen should stop interrupting you. Deleting two or more selected objects with the Del key, or combining shapes with Pathfinder, could replace the whole editor with an error page — and because the toolbar went with it, there was no way to press Ctrl+Z afterwards. Both came from the same fault and both are fixed.',
        'And if any error screen ever does appear, your work is not lost. It now has an "Undo last change" button: your drawing and its whole undo history were always still there behind the error page, and that button undoes whatever caused it and puts you back in the editor.',
        'Move the toolbar to the right or bottom edge and the tool menus still open on screen. Every tool group that expands into a menu — Shapes, Pen, UML, BPMN and the rest — was opening its menu off the edge of the window, so those tools simply could not be reached from those two positions.',
        'You can see what the Pen is drawing, even with no outline set. Building a filled shape with the stroke set to None used to draw nothing at all until you closed the path. A thin blue guide now follows the path as you click, with a line running to your cursor, and disappears when you finish. It is only a guide — it is never part of your drawing or your exports.',
        'Move one corner of a shape on its own. Hold Ctrl (or Cmd) and drag a corner handle: that corner follows your pointer and the other three stay put — for tapering a banner end, squaring artwork to a wall, or faking a bit of perspective. Ctrl and a side handle still slants the shape, as before.',
        'A reminder while you are there: dragging a side handle already stretches just that side, leaving the other three where they are. Hold Shift and it keeps the proportions instead — which is the opposite of some other apps, and worth knowing if a stretch is coming out uniform when you did not want it to be.',
        'Picking a P3 Wide-Gamut colour now moves the colour picker with it. The saturation square, the hue slider and the hex box stayed on the previous colour, so the picker disagreed with the swatch you had just clicked.',
        'The Layers panel — and every other panel — moves properly. Drag it by its title bar, which now has a grip on it so you can see that you can. It works with a finger or a pen as well as a mouse, and a panel can no longer end up somewhere off-screen where you cannot grab it back.',
    ] },
    { version: '0.8.225', date: '2026-08-26', items: [
        'Fill and stroke colours are in the toolbar now. Two little squares at the top of the tool column show what the selected shape is painted with — or, if nothing is selected, what the next shape you draw will be painted with. Click either one to change it, without opening the Properties panel and scrolling.',
        'Removing a fill or an outline is one click. The panel that opens has a None button, and every colour palette now starts with a checkerboard swatch that means "no colour" — before this, only the palette called Default had one, so if you were on any other palette there was no way to take a colour off at all.',
        'Pick a colour off a picture. Drop a reference photo onto the canvas, click Pick in the fill or stroke panel, then click anywhere on the photo — that exact colour becomes your fill or your outline. The same eyedropper is now in the colour palette popup at the top of the screen.',
        'Two shortcuts worth knowing: X switches between setting the fill and setting the outline, and Shift+X swaps the two colours over. Shift+X works with nothing selected too, so you can set up the colours before you draw.',
    ] },
    { version: '0.8.224', date: '2026-08-25', items: [
        'YappyDraw is now in French. Every command, shape, menu and tooltip — using the words French designers already know from Illustrator and Photoshop, so a calque is a calque and a tracé is a tracé. If your browser is set to French, it opens in French on its own; otherwise pick it under Settings ▸ General ▸ Language.',
        'Searching the command palette ignores accents and apostrophes. Type "elements" and you get Éléments; type an ordinary apostrophe and you still find the commands whose names use the curly one. English command names keep working too, so you can follow an English tutorial with the interface in your own language.',
        'Text inside your drawings is never translated, and keyboard shortcuts never change — they are tied to physical keys.',
    ] },
    { version: '0.8.223', date: '2026-08-25', items: [
        'Reordering a layer now actually reorders it. Dragging a layer up or down rearranged the Layers panel and left the drawing exactly as it was — the artwork on that layer stayed above or below whatever it was before. If you have ever moved a layer and wondered why nothing changed on the canvas, this was why. Everything that depends on layer order — what covers what, what you select when shapes overlap, exports, animation and slide builds — now follows the panel.',
        'You can see what you are dragging. Reordering a layer shows a small preview of it — its name and colour tag — following your pointer, so on a long list you are not guessing which one you picked up.',
        'And you can see where it will land. A line appears between rows as you drag: drop on the upper half of a row to go above it, the lower half to go below. With Groups on, holding over the middle of a group drops the layer inside it, shown as a dashed outline.',
        'If a drawing you made earlier had its layers reordered, it opens with the stacking the Layers panel had been showing you — which is the one you arranged.',
    ] },
    { version: '0.8.222', date: '2026-08-25', items: [
        'The lock, duplicate and delete buttons in the Layers panel look right again. Swiping a layer row revealed three big coloured blocks with a thin sliver of an icon squeezed into each — the icons were being crushed rather than drawn small. They now fill their buttons properly.',
    ] },
    { version: '0.8.221', date: '2026-08-25', items: [
        'Patterns and images now fill a shape all the way to its edges. A few shapes reach a little outside their own frame on purpose — a puzzle piece has to, or its tabs would not slot into the piece beside it — and on those, a patterned or image fill used to stop short and leave the sticking-out parts blank.',
        'Reordering layers works anywhere in the panel. Drag a layer by its grip and you can move through the whole list, including the gaps and past either end; let go somewhere that is not a layer and the drag is simply cancelled. The red no-entry sign is gone.',
        'The 3D effects are in your language. Extrude, Inflate and Turntable — every slider, button and tooltip — now read in Deutsch, Español or 日本語, using the same words these effects have in Illustrator so they are recognisable if you have used them there.',
    ] },
    { version: '0.8.220', date: '2026-08-25', items: [
        'Nine shapes now fit the box you draw them in. The lightbulb, magnet, scroll, gauge, flag, chain link, burst blob, pointing hand and external entity were each drawing slightly outside their own frame — the gauge by nearly a third of its height. You would have seen it as a patterned fill stopping in a flat line partway across the shape, or selection handles that cut through the artwork instead of hugging it.',
        'The burst blob fills a wide or tall frame properly now, instead of staying round and poking out of the sides.',
        'These were found by looking rather than waiting: after the cloud fix in the last release, every shape was measured against its own frame at several proportions. Nobody had reported the other eight yet.',
    ] },
    { version: '0.8.219', date: '2026-08-25', items: [
        'Inflate turns a flat shape into a 3D one. Draw any outline — a circle, a heart, a blob you made yourself — open Inflate in the properties panel, and it puffs up into a rounded, lit object. There is no modelling and nothing to learn: it follows the shape you drew, so a circle becomes a sphere and a cloud becomes a proper fluffy cloud.',
        'Move the light rather than paint the shading. Sliders set where the light comes from and how high it sits, how bright it is, how dark the shadow side goes, and whether the surface is glossy or matte — with a Metallic slider when you want metal instead of plastic. Rotating the object leaves the light where it was, so a group of them still looks like one scene.',
        'Use a picture as the surface. Give the object an image fill and Inflate shades that picture as the surface of the body instead of pasting it on flat — paint or drop in a skin, inflate it, and light it. Pair it with the ordinary Drop Shadow to sit the object on the ground.',
        'Patterned clouds fill properly. A cloud filled with dots, a grid, a checker, crosshatch or noise used to stop in a dead straight line partway up, with the outline carrying on above it. The cloud had been drawing slightly outside its own frame — which is also why its selection handles cut through it. Fixed at every size and shape.',
        'Layers can be reordered again. Dragging a layer by its grip showed a red no-entry sign and nothing happened. Note that the grip (⋮⋮) at the left of the row is what starts a reorder — dragging the row itself sideways is the swipe that reveals lock, duplicate and delete.',
        'In a design, artwork stops at the edge of the page. Draw or drag past the edge and the overhang is trimmed neatly at the paper, exactly as it already came out in your exported PNG or PDF — and it no longer spills onto the next page. Whatever you are dragging or have selected still shows in full, so nothing gets cut off while you are moving it.',
        'One object no longer appears on two pages. It never was two — pages share one canvas, so an object hanging over an edge was showing on both, which is why deleting it from one page seemed to delete it from the other. Each object now belongs to a single page, including one dropped in the gap between two, which previously belonged to neither and quietly went missing from exports.',
    ] },
    { version: '0.8.218', date: '2026-08-23', items: [
        'Convert to Path keeps your curves. Turning a shape like the Database into an editable path used to trace it as a many-sided polygon — the smooth barrel came back as a row of straight chords you then had to fix by hand. Curves now come through exactly, so a Database becomes six points you can actually work with.',
        'And it keeps the cap. The ellipse across the top of a Database is drawn separately from its body, so converting used to hand you a bare barrel with the rim missing. You now get both, as two editable paths — which makes a converted Database a real starting point for building your own cylinder shapes.',
        'A cylinder can taper. There is a new Taper slider under Dimensions: slide it one way and the cylinder narrows towards the top, for a column or a pillar; slide it the other way and it narrows towards the base, for a pot, a vase or a tumbler. It stays a live cylinder the whole time — the angle and the cap perspective are still yours to change.',
        'Rounded corners stop being squared off. Combining rounded shapes with the Shape Builder or the Pathfinder, cutting them with the Knife, or giving them 3D depth used to throw the rounding away and hand back sharp corners. They keep their curves now — which also means rounding a rectangle and adding a 3D Extrude with some Bevel finally gives you a block with blunt edges, like a dice.',
        '3D blocks can be converted to a path. Cubes and blocks previously refused: the option was simply not there, so there was no way to nudge one into a shape of your own. You now get the outline of the whole solid as an editable path — and the Node tool, Warp, Turntable, the Knife and the Pathfinder work on them too.',
        'The Pen can leave a path open with the mouse or pen. Hold Ctrl (Cmd on a Mac) and click anywhere on the canvas and the path finishes as an open curve, with the Pen still in your hand for the next one. Pressing Enter or Escape always did this, but neither is much use with a stylus.',
        'Undo now steps back one point while you are drawing a path. Pressing Ctrl+Z halfway through the Pen or the Polyline used to throw away everything you had placed. It removes just the last point now — press it again to keep going back. Once the path is finished, Ctrl+Z is the normal undo again.',
        'Hidden layers stay out of your exports. Anything on a layer with its eye switched off was still drawn into every PNG, JPG, SVG and PDF — and, worse, it stretched the size of the exported image, so a stray object parked off to one side could leave your drawing small in a corner of a mostly empty picture. Exports now match what you see on the canvas.',
    ] },
    { version: '0.8.217', date: '2026-08-22', items: [
        'The Cylinder is finally a cylinder. Dragging one taller used to make it flatter — you ended up with a big standing oval instead of a pillar, which is why the Database shape looked more like a cylinder than the cylinder did. The box you draw is now the whole solid: width is the diameter, height is the height.',
        'Both end circles take the perspective together. There is one Cap Perspective slider, from almost edge-on to a full circle seen face-on, and it opens or closes the top and the bottom at the same time — you no longer have to fight a bottom circle that stayed put.',
        'Axis Angle stands the cylinder up (the default), lays it on its side, or tilts it — and a tilted one is a real tilted tube now, not a squashed one. To tip a cylinder over at any angle, rotating the shape is still the easiest way.',
        'An unfilled cylinder looks solid: the hidden half of the far circle is no longer drawn through the middle of it, and the stray line across a short, wide cylinder is gone.',
    ] },
    { version: '0.8.216', date: '2026-08-22', items: [
        'Stick figures now appear where you are looking. Clicking a figure or a motion in the Stick Figures panel used to drop it in the middle of the page — which, once you had zoomed in, panned somewhere, or simply opened a side panel, could be off to the right of the screen or out of sight altogether.',
        'The same applies to illustrations and imported SVGs: anything added from a panel lands in the middle of your current view. Dragging a thumbnail onto the canvas still drops it exactly where you release.',
    ] },
    { version: '0.8.215', date: '2026-08-21', items: [
        'The menu is now in your language. Every item — New, File, Export, the AI and Game sections, all the panel names, the toolbars and view toggles — reads in Español, Deutsch or 日本語 instead of English.',
        'Tooltips in the menu are still English for now. Several of them name keyboard keys, and how a key like Del or Enter should be written in each language is a decision still being made — getting it wrong there would be worse than leaving it.',
    ] },
    { version: '0.8.214', date: '2026-08-21', items: [
        'Settings is now in your language. If you use Yappy in Español, Deutsch or 日本語, the whole Settings dialog — every section, label, dropdown and the longer explanations behind each tooltip — reads in that language instead of English.',
        'That includes the explanations that actually matter: what stroke stabilization does, what print bleed is for, when mindmap auto-layout gets in your way. Those were the strings most worth translating and the ones still in English.',
    ] },
    { version: '0.8.212', date: '2026-08-21', items: [
        'Teaching Mode is now translated. It arrived in English only — in Español, Deutsch and 日本語 the menu entry and its tooltip stayed in English while everything around them had been translated. They read properly in all four languages now.',
    ] },
    { version: '0.8.210', date: '2026-08-21', items: [
        'You can choose how many undo steps Yappy keeps — Settings → Pen & Input → Undo History Depth, anywhere from 10 to 500. It has always been there; it was never mentioned in the help, so there was no way to find it if you hit the 50-step default and wanted more.',
        'Each step holds a full copy of your drawing, so a higher number means deeper cover and more memory used. Changes apply straight away rather than at the next reload, and the setting is remembered per browser — opening someone else\'s drawing will not change yours.',
        'The box now also keeps to the range it shows. Typing a number below 10 or above 500 used to be quietly accepted; it is now nudged to the nearest end.',
    ] },
    { version: '0.8.209', date: '2026-08-21', items: [
        'Links to www.yappydraw.com work again. Every address on the www form of the site was redirecting to a broken location, so anyone who typed it — or opened a www link you had shared — landed on an error rather than the app. The plain yappydraw.com address was never affected, which is why this went unnoticed: typing "www.yappydraw.com" into a browser usually jumps to an address you have already visited, so the broken one was rarely actually requested.',
        'If you have shared a www link with someone and they told you it did not work, it will now.',
    ] },
    { version: '0.8.207', date: '2026-08-21', items: [
        'Teaching mode, for when you are drawing in front of a room. One checkbox — the graduation-cap button in the top bar, or Menu → View → Teaching Mode — and the app is just the tools people actually draw with: select, pen, line, arrow, rectangle, diamond, circle, text, image, eraser.',
        'It takes the professional vector tools off the screen entirely: Vector Tools, Shape Builder, the Pathfinder strip, the Pen and the dimension badge disappear from the top bar, the menu and the right-click menu, and the shape libraries are off, so the toolbar stays one short row.',
        'Their keyboard shortcuts go quiet too, so a stray P or Shift+M cannot drop a beginner into a tool that the mode has just hidden the way out of.',
        'Safe to turn on and off mid-session: your Dimensions and Pathfinder settings come back exactly as you had them. It also survives a reload, so refreshing the page in front of the class does not dump you back into the full tool set.',
        'Pasting gives you something you can actually grab. If you pasted an image — or dropped one, or pasted a copied shape — while a brush or pen was in your hand, it landed on the canvas selected but untouchable: no handles, no dragging, and your next stroke drew straight over it. Paste now hands you the Select tool along with the object, the way finishing a shape already did.',
        'Dropping several SVG files at once now selects all of them, not just the last one.',
    ] },
    { version: '0.8.206', date: '2026-08-20', items: [
        'The cloud keeps its shape at any size. Dragged wide and short it used to fall apart into a spiky bowtie — every one of its curves was sized from the width alone, so there was no room for them once the height got small.',
        'The checkmark is a checkmark. It was drawing as a triangle: the three points were right, but the shape was being closed, so the tip got joined back to the tail.',
        'The heart no longer has a spike through the dip at the top. It was drawing its left lobe twice, and closing the shape ran a straight line back through the middle.',
        'The Properties panel now follows the tool you picked. Choose the Polygon tool and Polygon Sides is right there before you draw anything; choose Star and you get Star Points. It used to show slide settings instead, so the control you wanted was only findable after drawing a shape and selecting it. Select, Pan, Lasso and Crop still show slide and canvas settings, since they do not draw anything.',
    ] },
    { version: '0.8.205', date: '2026-08-20', items: [
        'Sketch shapes now close their corners. Zoom in on a hand-drawn box and the edges used to miss each other — one overshooting the corner, the next starting short, with a little square nib of background showing through. The wobble belongs in the middle of a line, not at its ends, so that is where it stays now.',
        'Thick sketch strokes join like a pen rather than a cut ribbon, so a heavy outline no longer shows a notch at every turn.',
        'Sloppiness now starts at 0. It used to start at 1 — on a drawing style that ignores it — so the first time you switched to Sketch the app had already decided how rough you wanted it. Now you start clean and turn it up.',
        'Your existing drawings are unchanged: every shape keeps the sloppiness it was drawn with. Only new shapes start at 0.',
    ] },
    { version: '0.8.204', date: '2026-08-20', items: [
        'Right-clicking a shape gives you the full menu again. If you right-clicked (or long-pressed) directly on a path — the letters of an outlined word, the lines of an imported icon — you only got the four node commands: Make Smooth, Delete Anchor, Insert Point Here, Constrain Handles. Group, Ungroup, Pathfinder, Arrange, Copy and the rest had quietly been replaced, and pressing slightly off the shape brought them back, which is why it looked like Ungroup was missing only sometimes.',
        'The node commands are still there — they now sit at the top of the usual menu, with everything else underneath. On a tablet this matters most: there is no Ctrl+Shift+G to fall back on, so a group you could only reach by pressing on its artwork could not be ungrouped at all.',
    ] },
    { version: '0.8.203', date: '2026-08-20', items: [
        'Yappy speaks four languages. Pick English, Español, Deutsch or 日本語 in Settings → Language and the interface changes immediately — no reload — and stays that way next time. The command palette, all 188 keyboard shortcuts, the welcome screen, the toolbar and the status bar are fully translated; the rest of the panels are still English and are being worked through.',
        'Text inside your drawings is never translated. Only the interface changes.',
        'The documentation is now on the web, one page per topic. Every help page has its own address — you can link someone straight to the BPMN page or the Vector Paths page, and it opens as a normal web page rather than loading the whole editor first.',
        'A BPMN 2.0 page you could not previously open: it had been written and kept up to date, but was never added to the Help sidebar. It is there now, with all 15 shapes, the event and task markers and the pool lanes.',
        '"If You Can Draw It, You Can Build It" — a full guide to drawing technical diagrams (architecture, flowcharts, sequence, DFD, component and ER) is now published under Learn.',
        'Old help and example links still work. Anything you had bookmarked or shared takes you to the same page at its new address.',
    ] },
    { version: '0.8.202', date: '2026-08-18', items: [
        'Turning text into outlines now gives you exactly the letters you were looking at. If your drawing style was set to Sketch, the outlined word came back roughened — chewed serifs, lumpy bowls — even though you had changed nothing. Text itself is never drawn roughly, so the conversion was quietly restyling your type. Outlines are now always drawn cleanly; switch the new shape to Sketch yourself if you want a hand-drawn wordmark.',
        'The Select tool no longer covers a shape in little square nodes. Selecting a path used to show every anchor point, which is fine on a simple curve and unusable on an outlined word or an imported icon. Select is now for moving, resizing and rotating; nodes belong to the Node tool.',
        'To edit nodes, double-click the shape (or press N) — the same double-click that opens a group or a symbol. Press Esc or N to come back out.',
        'This also fixes a quiet annoyance: on shapes whose nodes sat on the corners of the selection box, grabbing a corner to resize would drag a single node instead of scaling the shape.',
        'Inside the Node tool you can now Alt+click a node to switch it between corner and smooth, and Ctrl+click one to delete it. You can still right-click a path without leaving the Select tool for Make Smooth, Delete Anchor and Insert Point Here.',
    ] },
    { version: '0.8.201', date: '2026-08-16', items: [
        'Animation: you can now copy, cut, paste and duplicate whole blocks of frames, across layers. Drag across the timeline to select a block (hold Shift to start the block on a drawing), then Ctrl+Alt+C and Ctrl+Alt+V. Ctrl+C and Ctrl+V still copy drawings, as before. A pasted frame gets its own copy of the drawing, so working on it never changes the frame you copied it from.',
        'New timing tools on the right-click menu: set how long a drawing is held, split a stretch of the timeline onto twos (or threes, or every frame), and drop an in-between into the middle of a hold. There is also a "/cel" box in the timeline header — set it to 2 and every new drawing you make is held for two frames, so a sequence stays on twos without you doing anything.',
        'The timeline zooms. Use the buttons in the header, or hold Ctrl and roll the mouse wheel over it. There is a Fit button for seeing the whole thing at once, and a button that switches the ruler from frame numbers to seconds, which is what you want when timing to dialogue.',
        'You can flip drawing to drawing with Alt+, and Alt+. — the way you flip paper — instead of stepping one frame at a time. Double-click the ruler to drop a named marker on a key pose, and jump between markers with Alt+Shift+, and Alt+Shift+. Markers stay where you put them even if you retime the drawings underneath.',
        'Right-click the ruler to mark in and out, and everything outside that range greys out. Playback, looping and video/GIF export then cover just that stretch, so you can work on one piece of a long shot.',
        'Out of pegs: you can now slide, turn or resize an onion-skin ghost without moving the drawing itself — the digital version of sliding the paper under your hand to draw over it. Right-click a frame, choose Edit Out of Pegs, then drag on the canvas (Alt to rotate, Shift to resize) and press Esc when you are done. Your artwork is never touched, and playback and export never see it.',
        'Fixed: typing a new length into the timeline\'s frames box changed the length but left the ruler drawn at its old size, so clicking past the old end did nothing.',
        'Fixed: Clear Play Range did not clear the play range.',
    ] },
    { version: '0.8.200', date: '2026-08-16', items: [
        'Shift+S now turns stroke stabilization on and off, which is what the keyboard shortcuts list has always said it does. It was not working: pressing Shift+S quietly changed your stroke style instead. Stabilization itself was fine all along — the shortcut simply never reached it, so the only way to turn it on was through Settings.',
        'Stabilization is the "lazy brush": the line trails slightly behind your cursor, which smooths out the shake and makes long curves and freehand lettering much easier with a mouse.',
    ] },
    { version: '0.8.199', date: '2026-08-15', items: [
        'Strokes can now change thickness along their length. Select a line or a drawn path and pick a shape from the new Width Profile row in the Properties panel: even, fat in the middle and pointed at both ends, pinched in the middle, tapering from thick to thin (or thin to thick), holding full weight then tapering away, or nearly even with rounded ends. Each choice is drawn as a little swatch, so you can see what you are picking.',
        'Choosing a profile shapes the stroke without making it heavier — the thickest part is the stroke width you already set. Select several strokes of different weights and each one keeps its own weight while taking the same shape.',
        'You can still fine-tune by hand with the Width tool, and the row will then say Custom rather than claiming one of the presets. One click undoes a profile.',
        'One thing to know: a profile is fitted to the stroke width at the moment you pick it, so if you change the stroke width afterwards, click the profile again to re-fit it.',
    ] },
    { version: '0.8.198', date: '2026-08-15', items: [
        'The grid can now be diagonal or isometric, as well as square. Diagonal is a 45° cross-hatch; isometric is 30° lines both ways plus uprights, which is the one you want for boxes, three-quarter views and building a character on. Pick it in Settings → Canvas → Grid Style, or search "Grid Style" in the command palette.',
        'Snapping follows whichever grid you chose. On a slanted grid your points land on the crossings of the slanted lines, rather than on the square positions underneath — a slanted grid that still snapped to squares would put everything between its own lines.',
        'Zoom a long way out and a slanted grid draws fewer lines so it stays readable instead of turning into a grey haze. That only affects what you see: things still snap to the full grid, so anything you place while zoomed out is exactly on the grid when you zoom back in.',
    ] },
    { version: '0.8.197', date: '2026-08-15', items: [
        'Combining shapes no longer destroys them. When you Subtract one shape from another, the result is now a shape that remembers what it was made from — so you can change your mind and switch it to Intersect, release it back into the two original shapes, or flatten it to a plain shape, all without undoing your way back. Before this it merged everything and threw the originals away, so getting the cutting shape back meant taking the result apart.',
        'If you preferred the old behaviour, the ❖ button on the Unite / Subtract strip turns it off, and Yappy now remembers that choice between sessions. Fully flattening is also always available on right-click → Pathfinder.',
        'You can move objects between layers: select them, right-click, and choose Move to Layer. A tick shows which layer they are on now. Locked layers and group headings are not offered.',
        'Also documented, because both already worked and neither was written down anywhere: you can reorder layers by dragging a row in the Layers panel, or with Alt+[ and Alt+] to move the layer you are on.',
    ] },
    { version: '0.8.196', date: '2026-08-15', items: [
        'Fixed: pressing Undo while drawing with the Pen tool stopped the Pen working. Clicks did nothing at all afterwards, and the only way out was to press Escape and start again. The Pen was still trying to add points to the path Undo had just removed. It now notices the path is gone and your next click simply starts a new one.',
        'Fixed: cutting a line with the Knife turned it into a filled shape instead of leaving it as a line. Lines and open paths are now cut into shorter lines, and filled shapes still cut into filled pieces as before. If one knife drag crosses the same line in several places, it is cut at each of them, and the whole cut undoes in one step.',
        'Fixed: the Knife did nothing at all to a plain straight line, and the Scissors refused to cut one, saying it could not split that shape. Both work now.',
    ] },
    { version: '0.8.195', date: '2026-08-15', items: [
        'There is now a Mandala generator: it builds a whole mandala for you instead of you drawing every ring. Find it under Vector Tools → Insert → Mandala, on the right-click menu under Insert, or by searching "Mandala" in the command palette. Pick one of the five ready-made designs, drag the Size slider, and press Apply. You see an outline of it on the canvas the whole time you are adjusting, and Cancel leaves nothing behind.',
        'If you want to go further, Edit bands opens the design up ring by ring. Each ring repeats one shape — petal, lotus, teardrop, diamond, dot, arc, scallop, spike, or a plain circle divider — and you choose how many, how far out, how fat, and how far rotated against its neighbours. Add and remove rings freely.',
        'What you get is ordinary shapes, grouped: no fill and a black outline, so it is ready to print and colour, and every piece is still editable and recolourable like anything else you draw. Tick "Arm symmetry after" and Yappy lines the Kaleidoscope symmetry up with your new mandala, so you can keep drawing on it by hand straight away.',
        'Fixed something that would have bitten hard: adding many shapes at once used to fill up the undo history one shape at a time. A large mandala is over a hundred shapes, which was more than the history holds — so it could not be undone at all, and everything you had done before it was lost from the history too. Any generated mandala now undoes in a single press, with your earlier work intact.',
        'Fixed: generated mandalas appeared off-centre, with one edge tucked under the properties panel. They now land in the middle of the drawing area.',
    ] },
    { version: '0.8.194', date: '2026-08-15', items: [
        'The little Unite / Subtract / Intersect / Exclude toolbar no longer pops up on its own. Selecting two things is something you do constantly — to move them, line them up, group them, change their colour, or because you dragged a box round one more than you meant — and a panel of shape-cutting buttons was appearing over your drawing every single time. It now stays out of the way until you ask for it.',
        'When you do want it, click the new Pathfinder button in the top bar, next to Shape Builder. It then behaves exactly as before, appearing whenever two or more shapes are selected, and it stays on until you switch it off again — so if you are doing a stretch of shape-combining work you turn it on once and forget about it. It is also under View, on the right-click menu, and in Settings.',
        'Nothing got harder to reach. Ctrl+Alt+U, D, I and X still combine, cut, keep-the-overlap and drop-the-overlap whether or not the toolbar is showing, and right-click → Pathfinder still has all nine operations including Divide, Trim, Merge, Crop and Outline.',
        'If you liked the old behaviour, one click on that button brings it back permanently — Yappy remembers the choice.',
    ] },
    { version: '0.8.193', date: '2026-08-15', items: [
        'You can draw mandalas properly now. There is a new Kaleidoscope setting next to the existing Symmetry options. The old Radial setting spins whatever you draw around the centre, which gives you a pinwheel — every petal leans the same way. Kaleidoscope also flips it as it goes round, so both sides of each petal match, which is what makes a mandala look like a mandala. Draw half a petal and the whole page fills in around it while you draw.',
        'Mandalas can have up to 36 spokes, up from 24. Colouring-book designs often want 32 or 36, and those simply were not reachable before.',
        'New Ring guides: faint circles spaced evenly out from the centre, so you can keep each band of your mandala the same width instead of eyeballing it and watching the rings drift. Find them under Rings in the Canvas panel. They are only guides — they never print or export, and they stay on screen if you switch symmetry off to finish the fine detail by hand.',
        'The guide lines got easier to draw over. At high spoke counts they used to pile up into a solid purple star that hid your work, especially right in the middle where the detail is finest. They now fade as they get denser and leave the centre clear.',
        'Searching Help for "mandala", "kaleidoscope" or "colouring page" now finds the right page. It used to find nothing.',
    ] },
    { version: '0.8.192', date: '2026-08-14', items: [
        'Fixed: when a help page failed to open and asked you to reload, the Reload button did nothing — you had to leave the Help section entirely and come back. That was not a coincidence. Yappy keeps a copy of itself on your device so it works offline, and that copy is only swapped for a newer one once the app is fully closed. A refresh does not close it, so you were handed the same broken copy again. Leaving and returning did close it, which is why only that worked. The button now clears the old copy first, so it does what it says.',
        'Fixed: one help page failing used to replace the whole Help section, sidebar and all, with an error screen. Now only that one page shows the message and the list of topics keeps working, so you can just click something else.',
        'The Pen tool can be paused and picked up again. Press Esc or switch tools and your unfinished path simply stays on the canvas. When you come back to it, choose the Pen and hover over either end of the path — a blue ring appears on the point you would carry on from. Click it and you are drawing again from there. Click the far end instead and the shape closes.',
        'Fixed: the colour picker\'s pipette gave the wrong colour on gradients. Wherever you clicked, it handed back the colour at the very start of the gradient — so on a gradient between two shades of the same colour it looked like the picker was grabbing a slightly different, duller shade. It now gives you the colour at the exact spot you clicked. Flat colours are unchanged and still come back exactly.',
        'Fixed: after using the pipette, the row of recently-used colours in the picker showed the colour you had *before* the pick, not the one you just picked.',
    ] },
    { version: '0.8.191', date: '2026-08-13', items: [
        'The eyedropper now picks the exact colour of the shape you click. Before, it came back slightly different every time — a pure red would arrive a little duller. It was measuring the pixel on your screen, and on a modern wide-colour display the screen stores that red in a different way than a drawing does, so the number it read back was never quite the number it started from. It now reads the colour straight from the shape itself, so what you pick is exactly what you clicked.',
        'Hold Alt while you click to pick a shape\'s outline colour instead of its fill. Clicking a photo or a patterned fill picks the exact pixel you clicked, and clicking a gradient gives you its first colour.',
        'If you need a colour from outside the app — another window, a reference photo — there is a second button next to the pipette for that. It still works the old way, so it can be slightly off on a wide-colour screen; use the pipette for anything already on your canvas.',
        'A stroke drawn with Fill mode can now be recoloured after you draw it. Select it and use the new Background colour for the filled body, or Stroke for the outline drawn on top — they are separate. Before this there was no control for the fill at all, so it was stuck on whatever colour you drew it in, and changing the Stroke only recoloured the thin edge.',
    ] },
    { version: '0.8.190', date: '2026-08-13', items: [
        'You can now choose where a stroke sits: inside the shape, centred on its edge, or outside it. Until now it was always centred, so half of a thick border sat inside the shape and ate into it. Pick Inside and the shape never grows past the box you drew, or Outside and the border never covers the fill. It is in the Properties panel under Stroke, and it works on shapes and on closed Pen paths.',
        'Corner style — Sharp, Round or Bevel — now works on Pen paths, lines and freehand strokes. It was only offered on closed shapes before, so a hand-drawn route or map line could not use it.',
        'Lines drawn with the Pen tool can now have a flat, round or square end. Round and square ends stick out slightly past your last point; pick Butt (Flat) when a line has to stop exactly on a spot.',
        'Guides can be handled several at a time. Click one to select it, hold Shift to add more, or press Ctrl+Shift+A for all of them. Then drag them together, nudge them with the arrow keys, or delete the whole set at once. Press Esc or click the canvas to let them go.',
        'There is also a Lock Guides command, so once a layout is set you cannot knock a guide out of place by accident.',
        'Fixed: dragging one guide used to move every other guide with it, and deleting one deleted them all. Behind the scenes they had all been given the same name, so the app could not tell them apart.',
        'Fixed: a shape with the new Outside border lost the text inside it.',
        'Fixed: exporting a shape with an Outside border cut off the outer edge of the border.',
    ] },
    { version: '0.8.189', date: '2026-08-12', items: [
        'In an animation, you can now edit a shape anywhere in the middle of a tween. Before, the shape showed its blue selection outline but the resize handles did nothing, clicking the shape itself deselected it, and dragging it made it drift slowly behind your cursor instead of following it. The handles were being drawn where the shape appears but were still being looked for back at its keyframe position, so you were reaching for something that was not there.',
        'When you do edit mid-tween, a keyframe is created for you at that exact point, holding exactly the pose you were looking at. Nothing jumps, and the keyframes at either end of the tween are left alone. Just clicking to select never adds a keyframe.',
        'Hold Alt and Shift while dragging a resize handle to grow or shrink a shape from its centre, keeping its proportions, so it expands evenly on all sides instead of one corner staying put.',
        'While you drag a resize handle, the width and height now show under the shape as you go. Judging a size by eye and then checking the panel afterwards was the only way before.',
        'The side panels and the animation timeline have always been resizable by dragging their edge, but the edge was invisible, so almost nobody found it. There is now a small grip on it.',
        'In the Keyframes panel, the leftmost column of buttons could be seen but not clicked — the tool bar was sitting on top of them.',
    ] },
    { version: '0.8.188', date: '2026-08-11', items: [
        'Zooming and panning work again after you load a presentation or a design template. Every way of doing it was affected — Ctrl and +/−, Ctrl with the mouse wheel, the zoom buttons in the bottom bar, the Pan tool and holding Space and dragging — because the view was being set and then instantly snapped back to fit the slide. Ordinary whiteboard and diagram documents were never affected.',
    ] },
    { version: '0.8.187', date: '2026-08-10', items: [
        'In the Shape Builder, hold Shift and drag a box over several pieces to take them all at once — much quicker than tracing a line through each one. Hold Shift and Alt together to delete them instead. The box works even when it is smaller than the piece you are pointing at, so you can grab a small detail sitting inside a big background shape.',
    ] },
    { version: '0.8.186', date: '2026-08-10', items: [
        'The Perspective Grid now actually helps you draw. Until now it drew a horizon and two fans of lines and nothing paid any attention to them — you still had to line everything up by eye. Turn it on and your lines pull onto the perspective rays as you draw them. Hold Alt at any point to draw free-hand without switching anything off.',
        'How strongly it pulls is up to you. At full strength a wall edge lands exactly on the ray, which is what you want for buildings and interiors; turn it down and it becomes a gentle nudge you can draw straight through, which is what you want for curves and organic shapes. There is also a setting for how close you have to be before it takes hold.',
        'One-, two- and three-point perspective, with vanishing points you can drag, and it all remembers itself. Setting your grid up again every time you opened the app was the reason nobody used the old one.',
        'You can draw straight onto a wall or the floor. Pick which plane in the grid bar and a rectangle drag lands on that surface already foreshortened — windows on a building, tiles on a floor, posters on a wall.',
        'Any shape can have rounded corners now, not just rectangles. Pen paths, polygons, stars, traced artwork — select it and use the new Corners control in Vector Tools. Nothing is destroyed: the corner points stay exactly where they were, so you can move them afterwards and the rounding follows, and setting the radius back to zero gives you your sharp corner back. Round every corner, or select just the ones you want with the Nodes tool.',
        'The Shape Builder now shows you what it is about to do. A + or − sits next to the cursor and changes the instant you press or release Alt — before you start dragging, rather than after, which is when you needed to know.',
    ] },
    { version: '0.8.185', date: '2026-08-09', items: [
        'Flipping a shape now takes its anchor points with it. Flip a pen path horizontally and the outline mirrored, but the little square handles stayed where they were — so the points you could see and grab were no longer on the curve. Drawings already flipped the old way put themselves right the next time you flip them.',
        'Hold Shift while drawing with the Pen and your line snaps to clean angles — dead horizontal, vertical, or 45° — instead of relying on a steady hand. It is the same snap the Line and Arrow tools use, and the preview shows exactly where the point will land before you click.',
        'Moving an anchor point on a shape you have rotated no longer drags the rest of the shape along with it. The further round you had turned the shape, the worse it was; now the point you grabbed is the only thing that moves.',
        'Text has a Line Spacing control, next to Letter Spacing. Set it once and it follows everywhere — wrapping, the box growing to fit, editing on canvas, and every export.',
        'You can give different words in the same text box different sizes. Select the word, pick a size from the new size button in the text toolbar, and one word of a headline can be twice the height of the rest without splitting it into separate text objects.',
        'Rectangles can round each corner on its own. One corner soft and three sharp, or a rounded diagonal pair — the shapes packaging, cards and logos actually need. Corners you do not touch keep following the main Roundness slider.',
        'Groups can be renamed. Double-click a group in the Layers panel and call it "Front panel" instead of "Group (4)". The name stays with the artwork when you save, undo, duplicate or copy it into another drawing.',
        'Cutting a rounded rectangle with the Knife or Scissors keeps its rounded corners instead of squaring them off. The same is true anywhere a shape becomes an editable path.',
        'The Eyedropper has a shortcut: Shift+I. Handy when you are matching one colour across a lot of elements.',
        'The Bend slider for Arc, Wave and the other warp presets was already there, in the Properties panel — it was just impossible to find, and dragging it could not be undone. Both fixed: applying a warp now tells you where the control is, and one drag is one undo.',
    ] },
    { version: '0.8.183', date: '2026-08-07', items: [
        'The Layers panel now shows what is actually on each layer. Click the box icon on a layer row to list its objects, newest on top, with groups you can open up. It is the missing half of the panel: until now it managed layers but never the things inside them, so the only way to reach one object in a busy drawing was to hunt for it on the canvas.',
        'Each object in the list can be selected, hidden, locked, renamed, and dragged up or down to change what sits in front of what. You can pick out a single object inside a group from the list without opening the group first.',
        'Hiding an object hides it properly: it is not drawn, cannot be clicked or caught by a selection box, does not show in the minimap, and is left out of every export — PNG, SVG, PDF, PowerPoint and the HTML player. It is not deleted; it is saved with your drawing and comes back whenever you want it.',
        'Objects name themselves sensibly. A text box is listed by its words, everything else by what it is, so you only need to rename the ones you care about.',
    ] },
    { version: '0.8.182', date: '2026-08-07', items: [
        'If Yappy ever tells you your saved drawings are missing, it now tells you the truth about why. A browser that will not open local storage for the page — most often because another Yappy tab has it open — used to produce an empty "My Drawings" that looked exactly like everything had been deleted. It now says your drawings cannot be read right now, that nothing has been deleted, and to close other tabs and reload. Your work was always still on disk.',
        'A save that does not reach the disk is no longer reported as a success — and, importantly, no longer throws away the crash-recovery copy of your drawing on the way. If saving fails you will see a clear message telling you to export your work to a file.',
        'Dragging a selection box over part of a group now selects the whole group, the way clicking it already did (and the way Illustrator and Figma work). To pick out one object inside a group, double-click into the group first.',
        'A reminder worth repeating: "My Drawings" lives in your browser, and browsers can clear that storage on their own. Anything you would hate to lose is worth exporting to a file.',
    ] },
    { version: '0.8.181', date: '2026-08-07', items: [
        'The "Something went wrong" screen should stop appearing. It was never a fault in your drawing or in the app — the web host was not telling browsers to check for a new version, so a returning visitor could load yesterday\'s page pointing at files that had since been replaced. Reloading fixed it, which is why it looked random. If it ever does happen again, Yappy now quietly reloads itself into the current version instead of showing you the screen.',
        'Yappy loads lighter. It was quietly downloading its whole self in the background — including the HTML-player exporter, the PDF and PowerPoint writers and the maths typesetter, whether or not you ever used them — and doing it again after every update. That background download is now less than half the size, and the optional parts are fetched the first time you actually use one.',
        'Note for offline use: the first time you export to HTML, PDF or PowerPoint, open the Help pages, or render a LaTeX equation, Yappy now needs the internet for a moment. After that they work offline as before.',
    ] },
    { version: '0.8.180', date: '2026-08-07', items: [
        'You can work inside a group. Double-click a grouped object to step into the group — from then on clicks select individual members, so you can move, restyle, restack and align one object without pulling the whole group around. Press Esc (or click outside) to step back out. Double-click again to go deeper into a nested group.',
        'Aligning two groups no longer destroys them. Align Left used to move every member of every group onto the same edge, collapsing the artwork. A group now lines up as one object and keeps its internal arrangement. If you select only part of a group — a marquee, or shift-click — those objects still align individually, because that is plainly what you meant.',
        'Bring Forward and Send Backward have shortcuts: Ctrl+] and Ctrl+[, matching Illustrator and Figma. Bring to Front and Send to Back move to Ctrl+Shift+] and Ctrl+Shift+[. Stepping now moves a whole selection together in one undo, keeps the objects in their relative order, and clears a whole group in one press instead of nudging past one member at a time.',
        'Rasterize turns vector artwork into an image. Right-click → Rasterize, at 1×, 2× or 4× — the picture takes the artwork\'s exact place in the stack, so nothing jumps in front of or behind its neighbours. Only what you selected is drawn, so an overlapping neighbour is never baked in. "Rasterize a Copy" keeps the vectors in case you need them back.',
        'Align to key object is findable at last. The object everything lines up to is now drawn with a thicker outline — and with the mode on, you pick it by clicking any object already in the selection. The toggle also sits in the Align panel, not just in Properties.',
    ] },
    { version: '0.8.178', date: '2026-08-06', items: [
        'Pan, Commands & Tools, the Vector Tools palette and Shape Builder have moved to the top bar, next to Settings. They were sitting in the left column among the pens and shapes, which is meant to be the things you draw with. Pan lights up while it is active; click it again to go back to Select. On a narrow screen all four are in the menu.',
        'On an iPad the top bar now shows all its buttons. In portrait it was collapsing to the phone layout — just the menu button — while the tool column stayed full size, so half the app was in one layout and half in the other.',
        'The size badge on a selection is now off by default, and it lands where it should. Every selected object used to carry a "150 × 120" label that sat on top of the artwork with no way to switch it off — and it was drawn offset from the object it described. Turn it on when you want it with the new Proportions button in the top bar, next to Settings; the choice is remembered.',
        'Yappy now opens with the Select tool, and new sketches start there too. It used to open with the Ink Brush, so the first click on a drawing you had just reopened left a stray stroke on it. If you would rather start with a pen, Settings → Pen & Input → Default Tool still remembers your choice.',
        'Select everything and change the font in one go. Press Ctrl+A, pick a Font in the Properties panel, and every label and text box takes it — the drawings, images and other objects in the selection are simply skipped. The text controls used to vanish entirely as soon as the selection contained anything that was not text, which made this impossible.',
        'The Bold and Italic tick boxes now show whether your text is actually bold or italic. They were ticked on ordinary text, so the first click seemed to do nothing — it was switching them off.',
    ] },
    { version: '0.8.177', date: '2026-08-06', items: [
        'Double-clicking a shape to edit its label no longer moves the text. The editing box used to open offset from the shape — up and to the left, outside the box you clicked — so you were typing in one place and watching the result appear in another. It now sits exactly over the label, at any zoom level.',
        'Text keeps its line breaks and its alignment while you edit it. Labels in circles, diamonds and banners used to re-flow onto fewer lines the moment you started typing and then jump back on commit, and a label aligned to the top or bottom of its shape would leap to the middle. What you edit is now what you get.',
    ] },
    { version: '0.8.176', date: '2026-08-05', items: [
        'Converting italic text to shapes now keeps the italic. It used to come out upright, which quietly undid the styling. Where the font has a real italic — Inter, Poppins, Merriweather, Source Code Pro, JetBrains Mono — the shapes come from it, so you get the true italic letterforms rather than an upright one leaned over. Fonts with no italic of their own (Virgil, Marker, Caveat) are leaned by exactly the amount the screen was already showing, so the shapes match the text they replaced.',
        'Pieces cut with the Knife are curves again, not dozens of straight-line points. Slicing a circle in half used to give you a half-disc made of about twenty corner points along the arc — it looked right, but you could not edit it as the curve it plainly was. Now each half comes back as five points: two at the ends of the straight cut, three along the arc. Corners stay sharp, so a cut rectangle keeps its square corners and flat sides, and the cut edge itself stays a straight line.',
        'The app no longer downloads several megabytes of font data up front for the text-to-shapes feature. Those files are now fetched only if you actually convert some text.',
    ] },
    { version: '0.8.175', date: '2026-08-05', items: [
        'Fonts are now picked the way they are in Illustrator: one list of font families, and a second list underneath for the style — Light, Regular, SemiBold, Bold Italic and so on. Adding a family used to put every one of its files in the list as if they were unrelated fonts, so "Montserrat" appeared four times. Weights other than plain Regular and Bold now work at all, so Light and Black are finally reachable.',
        'Changing family keeps the style you were using. Going from Montserrat SemiBold to a family whose heaviest weight is Bold lands you on Bold, rather than dropping you back to Regular.',
        'Hold Alt while dragging a curve handle to break it away from its partner. A smooth point keeps its two handles in line with each other, which is what you want most of the time — but not for a teardrop, a petal tip, or the sharp join in a script letter. Now one side can curve while the other runs straight in. It works while you are drawing with the Pen and while you are editing a finished shape, and the break stays put after you let Alt go.',
        'The Scissors now cuts where you click, including halfway along a curve. It used to jump to the nearest corner point, so a circle drawn the usual way could only be cut in four places — clicking a quarter of the way round moved the cut about 76 pixels from where you aimed. The two halves still trace exactly the same curve, so nothing shifts when you cut.',
        'The Knife follows the shape properly. Cutting a shape with a hole in it — a ring, a letter O, text you have converted to outlines — used to fill the hole in or come apart completely. Curved edges also came back visibly faceted; they are now accurate to a fraction of a pixel at any size.',
        'Locked objects can be unlocked again. Once you locked something you could no longer click it, which meant you could no longer reach the Unlock command either. Right-click the object and choose Unlock, or press Ctrl+Alt+2 for Unlock All — the menu tells you how many are locked. Unlocking selects what it freed so you can get straight on with it.',
        'Convert text to shapes (Ctrl+Shift+O) now uses the font you actually chose. If you had added your own font, it quietly converted the text in a default sans-serif instead — the right letters in the wrong typeface, which is worse than failing, because it looks like it worked. Fonts you add from a .ttf or .otf file now convert properly. Fonts added by name from Google Fonts cannot be converted at all and now say so, and leave your text alone; download the family and add the file to use it.',
        'Bold now works on connector labels and BPMN shapes, where it had quietly never done anything. Light and SemiBold text also exports to SVG at the right weight instead of coming out Regular.',
    ] },
    { version: '0.8.174', date: '2026-08-03', items: [
        'Bulleted and numbered lists now keep their bullets when you export to SVG. The words were coming out indented with nothing in front of them, so a list read like oddly-spaced prose. PNG, JPG and PDF were always fine.',
    ] },
    { version: '0.8.173', date: '2026-08-03', items: [
        'Help caught up with the last two updates. The shortcuts list now shows all the point-editing gestures, the onion-skinning page says that ghost frames cannot be selected, and the Vector Paths page documents how to drive point editing from a script — which was possible all along but written down nowhere.',
    ] },
    { version: '0.8.172', date: '2026-08-03', items: [
        'While you are editing the points on a shape, you can now just click another shape to start editing that one. Before, clicking it did nothing — you had to turn the point editor off, pick the other shape, and turn it back on. Shift-click to work on two shapes at once.',
        'Clicking an empty part of the canvas now lets go in two steps: the first click unselects the points you had picked, and a second one lets go of the shape. Missing a point by a few pixels no longer loses your place.',
        'If nothing is selected yet, dragging a box in the point editor picks shapes, so you can get started without switching tools.',
    ] },
    { version: '0.8.171', date: '2026-08-03', items: [
        'Editing the points on a path now works where you click. The little square handles were being drawn about 46 pixels to the left and 52 above the shape they belonged to, and — because the same wrong position was used to decide what you had clicked — you had to click to the right of a handle to actually grab it. They sit on the shape now.',
        'While you are editing points, the shape no longer shows its resize and rotate handles on top of them. Those were drawn in the same places as the corner points, could not be clicked, and made it very hard to tell which square was which.',
        'Press N to switch to point editing (Illustrator calls this Direct Selection, Inkscape calls it the Node tool). It is also in the command palette under either name. Select a shape and press Convert to Path first if it is not a path yet — the bar now tells you so instead of showing a tip you cannot act on.',
        'Adding a keyframe with F6 now hands you the copy it just made, with the Select tool ready, so you can drag it straight away. Before, you were left holding whatever brush you had and nothing was selected. F7 (a blank keyframe) still leaves your drawing tool alone, since you are about to draw.',
        'On an iPad or tablet, touch and hold a frame in the timeline to get the menu a right-click gives on a computer — insert a keyframe, add a tween, label a frame, clear or remove it. Without a keyboard there was previously no way to do any of that.',
        'Dragging a selection box in an animation no longer picks up the faded ghosts of neighbouring frames when onion skinning is on. It also stops selecting locked shapes and shapes on hidden layers.',
        'The animation timeline no longer runs underneath the tool column, so the layer names and the start of the frame ruler are readable again. Its buttons — the + that adds a layer, and the eye, lock and delete icons on each row — are easier to see in both light and dark mode.',
        'The documentation can be opened in a new tab, so looking something up no longer replaces the drawing you had open. Searching the help for "ruler" now finds the rulers and guides page, which has been written properly.',
    ] },
    { version: '0.8.170', date: '2026-08-02', items: [
        'Bulleted and numbered lists now look the same on the canvas as they did while you were typing them. Indented sub-points used to disappear altogether when you clicked away, the point after an indented block would get stuck onto the end of the one above it, and a long point that ran onto a second line picked up a second bullet. Pasting an outline from another app brings its sub-levels across correctly now, each indented one step with its own marker.',
        'Editing the same list twice no longer adds a blank line each time you go back into it.',
        'The alignment buttons in the Properties panel now show the right pictures. The behaviour was always correct — the top row aligns left, centre and right; the bottom row aligns top, middle and bottom — but the icons were drawn for the opposite axis, so the buttons looked like they did the other thing.',
        'Note: there is no keyboard shortcut for indenting inside the text editor — Tab finishes editing — so sub-levels come from pasted content. Exported SVG and PNG still keep the indentation but leave the bullet symbols out.',
    ] },
    { version: '0.8.169', date: '2026-08-01', items: [
        'The middle of the top bar now shows options for whatever tool you have picked, instead of being empty for most of them. Pick a shape and you get stroke and fill colour, line style, opacity, corner roundness and the font for text you type inside it. Pick a line or arrow and you get its width, whether it runs straight, curved or in right angles, and the arrowhead on each end. Pick the text tool and you get font, size, bold, italic and alignment. The brushes gained colour and width next to the Fill and Symmetry buttons they already had.',
        'What you set there applies to the next thing you draw — it is the tool\'s own setting, not a change to anything already on the canvas. Each tool remembers its own, so a red brush and a black rectangle stay that way as you switch between them. To restyle something already drawn, select it and use the floating toolbar or the Properties panel.',
        'Tools that would ignore a setting do not show it: the Bezier, Elbow, Polyline and Organic Branch tools have no line-type picker, because those tools are a line type.',
    ] },
    { version: '0.8.168', date: '2026-07-31', items: [
        'Select All (Ctrl+A) now hands you the Selection tool. If you were drawing with a brush, selecting everything used to draw a box around your work that you could not do anything with — clicking a shape did not pick it up, dragging just painted another stroke, and none of the handles responded. Worse, the selection stayed on screen while you carried on drawing and quietly went out of date, because the strokes you drew afterwards were never added to it. Press your tool\'s shortcut (7 for the freehand brush) to go back to drawing.',
        'The lasso keeps its tool, since it already selects, and Select All on an empty canvas leaves your brush alone.',
    ] },
    { version: '0.8.167', date: '2026-07-31', items: [
        'Boxes are now sized correctly the very first time you open Yappy and build a diagram. The handwriting fonts had not always finished arriving at the moment Yappy measured your text to decide how big each box should be, so it measured against a stand-in font and came out a few percent off. That size is saved with the drawing, so it stayed wrong — opening the same diagram again later gave you slightly different boxes than the first time.',
        'If you drive Yappy from a script or from another page, you can now wait for the fonts before you start creating text, so automated diagrams come out the same size every run.',
    ] },
    { version: '0.8.166', date: '2026-07-31', items: [
        'Connectors now leave a shape straight out of the edge they are attached to. If the other shape was well off to one side, the line used to head sideways out of the bottom of the box instead of downwards — hugging the box and slipping past its corner, which left the arrowhead lying flat against the edge instead of standing on it. Diagrams with long connections across a hierarchy were the ones that looked wrong.',
        'Fixed: a label on a connector was being squeezed to the width of the connector, which is nothing at all for a straight up-and-down line. "one at a time" came out as four words stacked on top of each other down the line. Labels now stay on one line, centred on the connector, and only break where you put a line break yourself.',
    ] },
    { version: '0.8.165', date: '2026-07-31', items: [
        'Arrowheads on curved connectors now point the way the line actually goes. The head was being angled at the straight line between the connector\'s two corners rather than at the curve it sits on, so on anything but a perfectly straight or perfectly stacked connector it was turned the wrong way — by as much as 45° in exported SVG. Diagrams where a parent connects down to children spread left and right were the worst affected.',
        'In the clean (architectural) drawing style the problem was bigger still: arrowheads at the start of a curved connector pointed straight to the right no matter which way the line ran. Both ends now follow the curve.',
        'Fixed: exporting a connector whose midpoint you had dragged ignored the reroute and drew it straight between the two ends. The exported shape now matches what you see on the canvas.',
    ] },
    { version: '0.8.164', date: '2026-07-31', items: [
        'Yappy works on a phone again. The toolbar had turned into an invisible panel covering the whole screen — the tool icons floated in the middle of an empty page and tapping the canvas did nothing at all, because that invisible panel was catching every tap. The tools are back to a single row along the bottom, and the drawing area between the top bar and the tools is yours again.',
        'The tools no longer run off the right edge of the screen, and the buttons are finger-sized rather than the tiny mouse-sized ones you were getting.',
        'Fixed: the top bar and the bottom toolbar were being drawn on top of your drawing rather than beside it, so anything you put near the top or bottom of the canvas was covered up and untappable.',
        'Fixed: undo and redo were sitting on top of the tools, so you could not reach either one.',
        'On a narrow tablet (around 600–700px wide) the tool column was overlapping the drawing instead of sitting next to it.',
    ] },
    { version: '0.8.163', date: '2026-07-30', items: [
        'A symbol can now contain itself, and Yappy draws the nesting — a picture inside the picture inside the picture. Edit a symbol in place, drop another copy of the same symbol inside it, scale and rotate that copy, and press Done: nudge it for a receding corridor, shrink and turn it for a spiral, or put two inside for a branching tree. Use the ⟳ button on the symbol card to turn it on or off and to set how many levels deep to go.',
        'Fixed: the symmetry axis was drawn in the wrong place. Your strokes were always mirroring correctly — the dashed line was sitting about 46 pixels to the left of the line they were actually mirroring about, which made symmetry look like it was ignoring the axis. Dragging the axis to a new spot was off by the same amount. Artboard frames and the rulers and guides were all shifted the same way, and are now exact.',
        'Fixed: the ruler down the left edge was the wrong shape and mostly cut off.',
        'Fill mode now shows the fill while you are still drawing, instead of switching to it the moment you lift the pen. With symmetry on, every mirrored copy fills as you go too, so you can judge the shape you are making.',
        'The button at the top of the toolbar now moves the toolbar: click it to step through left edge, top, right edge, bottom, then floating. It used to do nothing at all.',
        'Fixed: the symmetry and Fill buttons became invisible when you pointed at whichever one was switched on.',
    ] },
    { version: '0.8.162', date: '2026-07-29', items: [
        'The Properties panel is now a proper dockable panel like Layers or History. Drag its title bar to the left or right edge to dock it there, drop it anywhere else to float it, drag the edge to resize, or collapse it to just its title — and it comes back the way you left it next time.',
        'Settings is no longer one long scroll. Pick a category on the left — General, Pen & Input, Defaults, Mindmap, Time-lapse, Cloud Storage — or just type in the new search box, which looks across all of them at once.',
        'Help searches too. Type what you want to do and it finds the shortcut, or type the keys and it tells you what they do — "duplicate" and "ctrl+d" both land on the same row.',
        'Settings, the Properties toggle and Help moved out of the bottom-left corner and up into the top bar, so they are no longer floating on top of your drawing.',
        'Fixed: the colour palette and theme buttons at the top right had become invisible — the header bar was being drawn over them.',
    ] },
    { version: '0.8.161', date: '2026-07-30', items: [
        'Fixed: when you made a node smooth, the curve handles appeared but you could not actually grab them. You can now drag a handle to bend the curve, and on a smooth node the opposite handle follows so the curve stays smooth. Hold Alt while dragging to break that and turn it into a sharp corner instead.',
    ] },
    { version: '0.8.160', date: '2026-07-30', items: [
        'Fixed: with the Node tool open, Ctrl+A and Backspace were being grabbed even while you were typing in a text box or a dialog. They now leave your typing alone, and Ctrl+A goes back to selecting all objects when you have no path selected.',
    ] },
    { version: '0.8.159', date: '2026-07-29', items: [
        'There is a proper Node tool now — Vector Tools → Path → Nodes. Every point on a path shows up so you can see and grab it: squares are corners, circles are smooth. Yappy could always edit paths, but it was hidden behind Alt-click and Ctrl-click with nothing telling you so.',
        'You can work on several points at once. Click, Shift-click, or drag a box around a few of them, then move them all together, make them all corners or all smooth, or delete them in one go. Before, everything worked on a single point at a time.',
        'Turning a rectangle into a curvy shape is now three steps: Convert to Path, Ctrl+A, Smooth. There is a Convert to Path button right on the bar when you have a plain shape selected.',
    ] },
    { version: '0.8.158', date: '2026-07-29', items: [
        'The toolbar looks tidy again when you stack it vertically or drag it narrow. The icons now sit in even columns, and each one is centred in its button — tools with a little dropdown arrow used to get pushed against the right edge.',
    ] },
    { version: '0.8.157', date: '2026-07-29', items: [
        'Yappy now loads about three times lighter. It was downloading a PDF library, a PowerPoint library and an entire icon set before you could draw a single line — none of which are needed until you actually export something. Cold-load code is down 62%, so the app is usable much sooner, especially on a slow connection or a first visit.',
        'Holding Shift while you drag now draws a perfect square or circle. The hint in the status bar had been promising this for shape tools for a while, but only lines and arrows were actually listening.',
    ] },
    { version: '0.8.156', date: '2026-07-29', items: [
        'Symmetry drawing is here. Turn it on and whatever you draw is mirrored live — left/right, up/down, a 4-way quadrant, or a mandala of up to 24 spokes. The copies appear as you drag, not when you let go, and every tool is covered: brushes, pen, shapes, connectors, all of it.',
        'Drag the purple handle to put the mirror line or mandala centre wherever you want, and tilt the axes off-vertical if you need to. Buttons live in the footer, or press Alt+Y (Alt+Shift+Y to move the axis).',
        'Fill mode: the paint-bucket button in the footer makes brush strokes come out as solid filled shapes instead of lines. Scribble a rough outline, get a filled mass — the fast way to block in a silhouette. Combine it with symmetry for filled mandalas in one gesture.',
        'Your symmetry setup is saved with the drawing, so reopening a mandala puts the axis back where you left it.',
        'Fixed: shapes animated with Draw In used to trace a clean, precise line and then visibly snap to their hand-drawn look on the very last frame. The reveal now draws the real sketchy strokes the whole way, so a whiteboard-style animation no longer flickers as each shape lands.',
    ] },
    { version: '0.8.155', date: '2026-07-29', items: [
        'Fixed: the combine toolbar only appeared for a handful of shape types. Pentagons, cylinders, speech bubbles, right triangles and many others were silently left out, so selecting two of them showed nothing at all. It now works with every shape that has a fill.',
    ] },
    { version: '0.8.154', date: '2026-07-29', items: [
        'Combining shapes is now a single click. Select two or more and a small toolbar appears right above them with Unite, Subtract, Intersect and Exclude — plus Divide, Trim, Merge, Crop and Outline underneath. No more hunting through the right-click menu.',
        'Keyboard shortcuts for the four main operations (Ctrl+Alt+U / D / I / X), and Shape Builder now has its own button and Shift+M shortcut — for logo work it is often the fastest way to carve a shape out of overlapping circles and rectangles.',
        'A "keep editable" toggle combines shapes without destroying the originals, so you can change or undo the operation later instead of starting over.',
        'Fixed an important one: any shape you had already run a path operation on could stop responding to clicks (you had to drag a box around it) and would refuse to combine with anything else. Both came from the same maths bug in how paths were read back, and both are fixed.',
    ] },
    { version: '0.8.153', date: '2026-07-28', items: [
        'Equations can now morph into one another. Write two versions of a formula and the symbols they share glide into their new places while the rest fades — so a derivation reads as one continuous idea instead of a series of separate slides.',
        'Fixed a long-standing annoyance: dragging the playhead on the Scene Timeline while paused did not actually update the canvas. Animations played correctly but scrubbing showed a stale frame, which made fades in particular look like they were not working at all.',
    ] },
    { version: '0.8.152', date: '2026-07-28', items: [
        'Charts can now use logarithmic scales — on either axis or both. Handy when your data spans orders of magnitude: exponential growth and power laws show up as clean straight lines instead of a curve pinned against the edge of the chart.',
    ] },
    { version: '0.8.151', date: '2026-07-28', items: [
        'Proper mathematical equations at last. You can now typeset LaTeX — fractions stacked over a bar, integrals with limits, matrices, square-root signs — and it arrives as real vector artwork you can resize, recolour and animate like any other shape.',
        'Every symbol in an equation is individually selectable, so you can highlight just the pi, or fade in one term at a time while you explain it.',
        'New plotting tools for vector fields (arrow grids for gradient flow or phase portraits) and polar grids for curves like the cardioid.',
        'Properties can now follow a formula rather than fixed keyframes — say "bob up and down forever" or "keep spinning" in one line instead of keyframing every cycle.',
        'Fixed: SVG files that reuse a shape internally (very common in icon sets and Illustrator exports) used to import as an empty canvas. They now come in correctly.',
    ] },
    { version: '0.8.150', date: '2026-07-28', items: [
        'You can now build maths and science animations by script. A new scene API lets you write an animation as a list of steps — "move this, wait a second, fade that in" — and each step simply starts where the previous one ended, so you never work out timings yourself.',
        'New plotting tools draw proper graphs: pick a coordinate system, then plot any function or parametric curve in one line. Tick marks and number labels are drawn for you, and awkward spots like the gap in 1/x are handled properly instead of drawing a stray line across the chart.',
        'Fixed: a scripted animation longer than four seconds used to stop dead at four seconds, and pressing Play sometimes left the playhead sitting still. Both now behave.',
        'Fixed: the welcome tour could reappear after you had already dismissed it. Skip it once and it stays gone — you can always replay it from Help (?).',
    ] },
    { version: '0.8.149', date: '2026-07-28', items: [
        'Security housekeeping: every known vulnerability in the libraries YappyDraw is built on is now patched, including a critical one that shipped in the app itself. Nothing changes in how the app works — it is just built on safer foundations.',
    ] },
    { version: '0.8.148', date: '2026-07-28', items: [
        'The BETA badge next to the logo was genuinely hard to read — white text on a gradient that only reached 3.5:1 contrast where it should be 4.5:1. The gradient is now a shade deeper, so the label is legible without changing its look.',
    ] },
    { version: '0.8.147', date: '2026-07-28', items: [
        'Fixed the occasional hang on the loading screen. If the editor ever failed to start you would just sit and watch the bicycle bounce forever — now anything that goes wrong at startup gives you a clear message and a Reload button instead.',
        'The usual culprit turned out to be one bad saved preference: a single corrupted setting could stop the whole app from opening. Bad settings are now thrown away automatically rather than blocking startup, so it cannot happen twice.',
        'Help and Examples pages that failed to load after an update used to say "Loading..." forever. They now offer Reload and Try again.',
    ] },
    { version: '0.8.146', date: '2026-07-28', items: [
        'Big flat areas of colour no longer look dead: Vector Tools → Insert → Noise Texture (or Grunge) lays a fine grain over your whole picture, already set to the subtle multiply-at-low-opacity look artists use. Dial it up or down in Properties, or press Randomize for a different grain.',
        'Scribble a hill with the pencil, press Ctrl+L, and it becomes a clean editable curve that keeps the hand-drawn wobble. Simplify (and Smooth) now work straight off a freehand stroke or any shape — no "convert to path" step first, and one undo takes it all back.',
        'An asset library that follows you between drawings: draw a good tree, rock or cloud once, save it from the Symbols panel, and it is one click away in every future document. Inserted copies are fully editable and independent, so you can recolour and resize them freely.',
        'Nine shapes — cloud, database, lightbulb, magnet, magnifying glass, pin, puzzle piece, storage blob and the UML required-interface — could never be converted into editable paths. Now they can, which also unlocks Simplify, Smooth, Offset Path and text-on-path for them.',
        'The size/position badge under a selection is see-through now, so the handles and artwork it sits on top of stay visible.',
    ] },
    { version: '0.8.145', date: '2026-07-22', items: [
        'Your animations are now INTERACTIVE. Right-click a keyframe → Frame Action: Stop holds a pose, Loop to Frame 1 makes sections repeat, Next Scene chains your acts into a film — just like Flash\'s stop() and gotoAndPlay(), little "a" marker and all.',
        'Export HTML gives you a living animation, not a video: a single self-contained web page that plays the real thing — full quality at any size, looping, frame actions running, sound playing — with tap-to-pause controls. Share the file anywhere.',
        'A camera! Frame a shot by zooming the canvas, press 📷, move to a later frame, frame another shot, 📷 again — playback and exports glide between your shots. Documentary-style pans and dramatic zoom-ins in two clicks.',
        'That completes the Animation Studio roadmap: timeline, tweens, morphing, ease curves, motion guides, character posing, sound, scenes, interactivity, and a camera — all in your browser, all free.',
    ] },
    { version: '0.8.144', date: '2026-07-22', items: [
        'Animation Studio grew five big features in one release. Shape tweens: right-click a span → Create Shape Tween and a square MORPHS into a circle, a star into a heart — outlines flow between your keyframes.',
        'A real ease-curve editor: presets like Overshoot and Anticipate, plus two draggable bezier handles for any curve you can imagine. Drag above the box for overshoot, below for a wind-up.',
        'Motion guides: draw a path, select it, click "guide: use selection" — the tween now rides your curve instead of a straight line, with an optional orient that banks into turns.',
        'Pose your stick figures frame by frame: pick a motion clip and the exact cycle instant per keyframe. Same clip on both ends and the walk unfolds between them (feet planted by IK); different clips and the skeleton blends from one pose to the other.',
        'Sound! An ♪ Audio row on the timeline: nine built-in retro sound effects or your own imported audio, placed on exact frames. It plays back in the editor and is mixed into MP4/WebM exports.',
        'Scenes: split a film into acts — each scene has its own stage and timeline, with a picker in the timeline header.',
        'Plus: the timeline sits above the status bar and resizes by dragging its top edge, and the settings buttons stay out of its way.',
    ] },
    { version: '0.8.143', date: '2026-07-22', items: [
        'NEW: Animation Studio — a whole new document type in the spirit of Flash / Adobe Animate. Menu → New → New Animation gives you a fixed stage and a frame timeline: draw on a frame, press F6 to make the next keyframe, and you are animating.',
        'Motion tweens with easing: make two keyframes, right-click the span, Create Motion Tween — position, size, rotation, opacity and colours glide between them.',
        'Onion skinning: ghost the neighbouring frames in red (before) and green (after) while you draw the next pose — the classic animator\'s tool.',
        'Movie clips: turn a selection into a symbol with its OWN looping timeline (F8). One frame on your main timeline can hold a flame that flickers forever. Double-click an instance to edit the clip in place.',
        'Play with Enter, step frames with , and . — and Export defaults to a GIF of exactly one loop, sized for sharing.',
        'Three ready-made samples in Templates → Animations: Bouncing Ball, Rocket Launch, and a 1080×1080 YappyDraw intro card made for social media. Load one, press play, pull it apart.',
        'The in-app help has a full step-by-step tutorial: your first bouncing ball in five minutes.',
    ] },
    { version: '0.8.142', date: '2026-07-22', items: [
        'YappyDraw is in beta, and now it says so — a small Beta badge sits next to the logo. Expect things to keep changing quickly, and please keep the feedback coming.',
        'The footer credit now points to Algorisys Technologies at www.algorisys.com.',
    ] },
    { version: '0.8.141', date: '2026-07-21', items: [
        'Fixed: cropping a rotated image made it jump to the wrong place — about 76 pixels off for a picture turned 45°. Rotated images now stay exactly where they were.',
    ] },
    { version: '0.8.140', date: '2026-07-21', items: [
        'Fixed: after cropping, clicking the image again re-opened crop and showed the whole original picture — which looked like your crop had been thrown away. Finishing a crop now hands you the Select tool with the image selected.',
    ] },
    { version: '0.8.139', date: '2026-07-21', items: [
        'Cropping the same image twice now works properly. Re-entering crop shows the whole picture again, so you can widen a crop back out or remove it entirely — previously you could only ever cut further in.',
        'Crop now has Apply and Cancel buttons on screen. On a tablet there was no way to cancel at all (it needed the Esc key) and applying meant tapping somewhere unmarked.',
    ] },
    { version: '0.8.138', date: '2026-07-21', items: [
        'Fixed: floating panels — Swatches, History, Symbols, Stick Figures, Brand Kit and others — were drawn WHITE in dark and focus mode, with pale grey text on them. They are properly dark now.',
        'The cause was 24 colour names the styles referenced that were never actually defined, so they quietly fell back to light-mode values everywhere.',
        'Small text in those panels, the stick-figure chips, the History counts and the States panel all meet the accessibility contrast standard now too.',
    ] },
    { version: '0.8.137', date: '2026-07-21', items: [
        'Cropping in the editor really is fixed now. The previous release fixed the same bug in a code path the editor doesn\'t use, so pressing Enter to apply a crop still stretched the picture.',
    ] },
    { version: '0.8.136', date: '2026-07-21', items: [
        'Fixed: cropping an image stretched it — the picture kept the old frame\'s shape instead of the shape you cropped. Crops were also landing on the wrong part of the picture.',
        'Colours you save from the OKLCH picker now appear right there in the palette under SAVED, with an × to remove ones you were only trying out.',
        'After inserting an image you get the Select tool, so you can move and resize it straight away instead of the file picker opening again.',
        'The Layers panel title was almost unreadable in dark mode, and the selected layer\'s name and drag handle were too faint. All fixed.',
    ] },
    { version: '0.8.135', date: '2026-07-21', items: [
        'Focus theme now does something Dark doesn\'t: it darkens the page you\'re drawing on, not just the app around it. Exports, thumbnails and presentations stay exactly as authored.',
        'Focus is offered only on presentations and design pages — on an infinite canvas it was identical to Dark, so the theme button now skips it there.',
        'The OKLCH colour picker gained a "+ Swatch" button, so a colour you mix can be saved without painting a shape first and adding it from the Swatches panel.',
    ] },
    { version: '0.8.134', date: '2026-07-21', items: [
        'Small text throughout the app is now properly legible: keyboard-shortcut badges, status-bar hints, menu shortcuts, the version number and footer links were all too faint to meet accessibility standards, in every theme.',
        'Nothing moved or changed shape — only colours and transparency. Light, dark and focus themes now pass WCAG AA contrast everywhere we can measure it.',
    ] },
    { version: '0.8.133', date: '2026-07-21', items: [
        'Buttons like Done, Save and Export are now properly legible in both light and dark themes. Their text was below the accessibility standard for contrast, and hovering made it worse rather than better.',
        'The colour palette now starts on P3 Wide-Gamut, so colours are richer on modern displays. Browsers that can\'t show P3 keep the standard palette automatically.',
    ] },
    { version: '0.8.132', date: '2026-07-21', items: [
        'Fixed: pop-up messages sat on top of the presentation toolbar — hiding the buttons underneath and swallowing clicks meant for them. They now float above the toolbar, and clicks pass straight through.',
    ] },
    { version: '0.8.130', date: '2026-07-21', items: [
        'Capture a looping GIF straight from the presentation toolbar — press the film button to start, press it again to stop. Ideal for a README, a wiki page or a chat message, where a GIF plays inline with no player.',
        'It shows the elapsed time and file size while it runs, so you can see what a long capture costs before you download it.',
        'Stop it the moment your animation returns to where it started and the loop joins invisibly — something a fixed-length timer can never get right.',
        'GIF exports now let you choose the frame rate instead of always using 12.',
    ] },
    { version: '0.8.129', date: '2026-07-21', items: [
        'Record your presentation as a video without leaving it. Press F5 to present, then hit the camera button in the toolbar at the bottom — it turns red, and pressing it again saves an MP4. Slides, animations, laser pointer and your ink annotations are all captured; the toolbars never are.',
        'This is the only way to capture a whole deck — the page export can only render one page at a time, and on an infinite canvas it can\'t run at all.',
        'Fixed: Ctrl+Shift+E seemed to do nothing while presenting, then sprang the Export dialog on you when you pressed Esc.',
        'The Animation help page now explains video and GIF export properly — it previously described settings that don\'t exist and didn\'t mention MP4 at all.',
    ] },
    { version: '0.8.128', date: '2026-07-21', items: [
        'Fixed: My Drawings only kept your most recent drawing. Saving, starting a new drawing and saving again quietly replaced the first one — each drawing now gets its own entry. (Drawings already lost to this can\'t be recovered, sorry.)',
        'Fixed: saving and then choosing New still asked whether to save or discard, for work you had just saved.',
        'Ctrl+S on a new drawing now asks you to name it, instead of filing everything away as "Untitled". After that it saves silently over that name.',
        'Two new options under Settings → Pen & Input: which tool Yappy opens with (now the Ink Brush), and what the cursor looks like over the canvas (now a crosshair — a concentric circle and the old arrow are also available).',
    ] },
    { version: '0.8.127', date: '2026-07-21', items: [
        'Smart Shapes now recognises your stroke almost every time, instead of working on one attempt and quietly ignoring the next. It copes with a mouse or trackpad: wobbly edges, a corner you didn\'t quite close, or running past where you started are all fine.',
        'A stroke you left open — an arc, or half a box — stays as freehand ink rather than being closed up into a shape you didn\'t draw.',
        'After a shape snaps, nothing is left selected — no selection handles sitting on top of the drawing you\'re still working on. Press V and click the shape when you want to edit it.',
    ] },
    { version: '0.8.126', date: '2026-07-21', items: [
        'Hold a freehand stroke still to snap it to a clean shape — and keep drawing. Smart Shapes no longer switches you to the Select tool, so your pen stays in your hand through a whole sketch. Press V when you actually want to move or resize something.',
    ] },
    { version: '0.8.125', date: '2026-07-21', items: [
        'Text you type into a shape is now centred by default, so boxes look right without reaching for the alignment buttons. Your existing drawings are unchanged, and you can still set left or right per shape.',
        'The Properties panel no longer slides open every time you pick a tool. Open it when you want it (Alt+Enter, the sliders button, or right-click a tool group) and it stays where you put it — handy during a long brainstorming session.',
    ] },
    { version: '0.8.124', date: '2026-07-20', items: [
        'Templates you save yourself now show a preview instead of a blank icon — including ones you saved before this update.',
    ] },
    { version: '0.8.123', date: '2026-07-20', items: [
        'Template cards now show what\'s actually inside them. Diagrams show the diagram, designs show the page, and a presentation shows its first few slides — so you can pick by looking instead of by reading the name.',
        'Fixed: rounding the corners of a square or diamond left its fill spilling outside the outline. Gradients, patterns and hatch fills now stay inside the rounded shape.',
        'Fixed: cards on the Designs tab were squashed into thin strips with their names cut off.',
    ] },
    { version: '0.8.122', date: '2026-07-20', items: [
        'Fixed: a stick figure with folded arms wearing a jacket looked like it had a giant bow across its chest. Sleeves now tuck under the top, so folded arms read properly — and every top looks a little cleaner at the shoulder.',
    ] },
    { version: '0.8.121', date: '2026-07-20', items: [
        'Stick figures can wear tops and ties — T-shirt, long sleeve, vest, jacket or hoodie, plus a tie, bow tie or scarf.',
        'Sleeves follow the arms and the tie follows the torso, so clothing moves with the pose just like trousers do.',
        'Front-facing shoes redrawn so they read as shoes head-on, and joggers lost the stray cuff line.',
    ] },
    { version: '0.8.120', date: '2026-07-20', items: [
        'Stick figures can wear trousers and shoes — 8 trouser styles and 6 shoe styles, each with its own colour.',
        'The clothing follows the pose: a seated figure\'s trousers bend at the knee, a cyclist\'s follow the pedalling leg, and animated figures keep theirs through a walk cycle.',
        'Find it under Appearance in the Properties panel, alongside expression and hair.',
        'Existing figures are unchanged — trousers are opt-in, and the Woman and Girl variants keep their skirt.',
    ] },
    { version: '0.8.119', date: '2026-07-20', items: [
        'Comic characters now each have their own hair, so you can tell them apart at a glance — and it stays the same in every panel.',
        'Eight new hair styles for every figure: Swoosh, Mohawk, Afro, Bob, Braids, Top knot, Balding and Cap (18 in all).',
    ] },
    { version: '0.8.118', date: '2026-07-20', items: [
        'Comic emotions now show on the face — write "Ann (angry): ..." and Ann actually looks angry, not just tense.',
        'Comic characters are normal stick figures: select one and change its expression or hair from the Properties panel.',
        'Fixed: changing a comic figure\'s expression used to wipe its hair, and monochrome comics kept coloured hair.',
    ] },
    { version: '0.8.117', date: '2026-07-20', items: [
        'Animated figures have a Speed slider — speed them up or slow them down, including while they walk a path.',
        'Walking a route? "Lap time" sets how long one trip takes, so you can pace a scene exactly.',
        'Ten new motions for everyday scenes: Sit, Type, Squat, Lift weights, Stretch, Kick, Cook, Sweep, Drink and Think — twenty in all.',
        'Fixed: "Walk this path" did nothing when your route was a plain line — the figure now sets off properly.',
    ] },
    { version: '0.8.116', date: '2026-07-20', items: [
        'Stick figures have faces — pick from 12 expressions (happy, sad, angry, surprised, tired, excited, confused, wink…) and 10 hair styles, with a hair colour of your choice.',
        'Change a figure\'s mood any time: select it and use Face & hair in the Properties panel. It still works after you\'ve moved, scaled or ungrouped the figure.',
        'Animated figures get faces too, and keep them when you bake a frame to editable paths.',
        'Turn on "Solid head" to fill the head white so eyes and mouth stay readable over busy artwork.',
    ] },
    { version: '0.8.115', date: '2026-07-19', items: [
        'Set a mood per line in comics — write "Ann (angry): ..." and that line only is angry, so a character can be cheerful in one panel and furious in the next.',
        'Cues combine: "Ann (angry, whispers): ..." gives an angry whisper.',
    ] },
    { version: '0.8.114', date: '2026-07-19', items: [
        'Comic captions — start a line with * (or wrap it in brackets) for a "MEANWHILE..." box that sets the scene without putting anyone in the panel.',
    ] },
    { version: '0.8.113', date: '2026-07-19', items: [
        'Comics can think and whisper — write "Ben (thinks): ..." for a thought cloud, or "Ann (whispers): ..." for a dashed aside.',
    ] },
    { version: '0.8.112', date: '2026-07-19', items: [
        'New Comic Studio panel — write a few lines of dialogue and draw a comic without touching code. Open it from the Window/Panels menu or the command palette.',
        'As you type, it tells you who it found, the pose each character will strike and how many panels your script becomes.',
        'Longer conversations turn into a multi-panel strip automatically, laid out left-to-right.',
        'Set the mood yourself — pick an emotion (happy, angry, shouting, thinking…) or a figure for any character to override what the words suggested.',
    ] },
    { version: '0.8.111', date: '2026-07-19', items: [
        'Turn a script into a comic panel — type a few lines of dialogue and YappyDraw draws it: stick figures posed from what they say, facing each other, with speech balloons above them in the right reading order.',
        'The pose comes from the words: a greeting waves, ALL CAPS shouts, ":-(" looks sad, "lol" laughs, "maybe" thinks, "you" points.',
        'Everything stays editable — the panel is one group you can move, and you can drag any figure or balloon afterwards.',
    ] },
    { version: '0.8.110', date: '2026-07-19', items: [
        'Connectors space themselves out — when several arrows meet the same side of a shape they now fan into evenly spaced points instead of piling onto one spot, arranged so the lines don\'t cross.',
        'Two arrows between the same pair of shapes (or one each way) get their own lanes, so both arrowheads stay visible.',
        'Elbow connectors steer around each other instead of running along the top of another connector — lines still cross where your diagram needs them to.',
        'Endpoints follow your shapes: move a shape to the other side and the arrow hops to the edge facing it, landing on the real outline of circles and diamonds.',
    ] },
    { version: '0.8.109', date: '2026-07-18', items: [
        'Fixed Google Drive sign-in — after signing in, the popup no longer gets stuck on "Connecting…"; it now finishes and connects your Drive.',
        'Tidied the Load/Save panel — the old "Workspace" options are gone; use "My Drawings" (or Ctrl/Cmd+S) to keep and reopen drawings in your browser.',
    ] },
    { version: '0.8.108', date: '2026-07-17', items: [
        'New "My Drawings" gallery — save drawings right in your browser and reopen, rename, duplicate or delete them anytime, no account needed. Open it from the menu, the command palette, or "Jump back in" on the welcome screen.',
        'Press Ctrl/Cmd+S to save the current canvas straight to My Drawings (the full Export/Save dialog is still on Ctrl+Alt+S).',
        'Your saved drawings are kept durably on your device, so they survive browser cleanups — install the app or export a .yappy file for extra-safe backups.',
    ] },
    { version: '0.8.107', date: '2026-07-16', items: [
        'Cleaner construction guides: inserting a Rectangular Grid (or scripting plain lines) no longer adds stray arrowheads — lines are plain, the arrow tool is what adds a head.',
    ] },
    { version: '0.8.106', date: '2026-07-16', items: [
        'Import & export Excalidraw — open a .excalidraw file to bring its shapes in, or Save/Export → Export to Excalidraw to open your work there.',
        'Text boxes: the Auto Resize toggle now shows for text — hug the text (auto width) or drag a side handle to lock the width and let it wrap.',
        'Mind maps: press Tab or Enter and the new node inherits the parent’s font, size, colour and fill — no more re-styling every node.',
        'The Slingshot game got a real slingshot: a Y-fork with stretchy elastic bands, a wall of smashable blocks, and an easier-to-grab bird.',
        'Fixed: on Linux, an accidental middle-click no longer pastes random highlighted text into your labels.',
    ] },
    { version: '0.8.105', date: '2026-07-14', items: [
        'Exported HTML presentations now respond to the keyboard — → / Space to advance, ← to go back, Home/End to jump.',
        'Infinite-canvas HTML exports open perfectly framed to your content (no more hunting for your drawing).',
    ] },
    { version: '0.8.104', date: '2026-07-14', items: [
        'Export your animated page as a looping GIF — Export → Animated GIF. Same page-perfect framing as the MP4 export, plays anywhere, loops forever.',
    ] },
    { version: '0.8.103', date: '2026-07-14', items: [
        'Export your animated page as a real MP4 — Export → MP4 Video renders the page itself (exact bounds, animations playing) for the duration you pick. Plays everywhere.',
        'The Font dropdown is now searchable, keyboard-friendly (↑↓ + Enter) and always stays on screen — and arrow keys no longer move your element while picking a font.',
        'Try the new “Stick-Figure Animation Demo” template — search “animation” in Templates or Elements.',
    ] },
    { version: '0.8.102', date: '2026-07-14', items: [
        "Click the version number (bottom-right) to see “What's new” — a running list of recent updates.",
    ] },
    { version: '0.8.101', date: '2026-07-14', items: [
        'Elements no longer disappear when you drag them to the edge of a page — they stay visible as long as any part is still on the page.',
    ] },
    { version: '0.8.100', date: '2026-07-14', items: [
        'New here? A quick guided tour highlights the essentials on your first visit — replay it anytime from Help (?).',
    ] },
    { version: '0.8.99', date: '2026-07-14', items: [
        'Alignment & spacing guides always clear once you finish dragging (no more stuck guides).',
    ] },
    { version: '0.8.98', date: '2026-07-14', items: [
        'Make text much bigger — font size now goes all the way to 800.',
        'A text box grows to fit when you increase its font size, so big text is still easy to select.',
        'Smoother font-size dragging from the floating toolbar (no flicker).',
    ] },
    { version: '0.8.97', date: '2026-07-14', items: [
        'Hold Shift while dragging to move in a straight line — horizontal, vertical, or 45°.',
        'Click inside an unfilled combined/boolean shape to select it.',
    ] },
    { version: '0.8.96', date: '2026-07-14', items: [
        'Include dimension annotations in your exports — PNG, JPG, PDF and true-vector SVG.',
    ] },
    { version: '0.8.95', date: '2026-07-13', items: [
        'Measure in px, mm or inches, with angle, radius and diameter dimensions — and it follows rotated shapes.',
    ] },
    { version: '0.8.94', date: '2026-07-13', items: [
        'Snap precisely to points where two outlines cross.',
    ] },
    { version: '0.8.93', date: '2026-07-13', items: [
        'Precision boost: measure the gap to a neighbour (Alt-hover), a richer measure readout, and snap-to-point while dragging.',
    ] },
    { version: '0.8.92', date: '2026-07-13', items: [
        'The native colour picker drags smoothly again in the Appearance fill/stroke rows.',
    ] },
    { version: '0.8.91', date: '2026-07-13', items: [
        'Two ways to place text: click to auto-size as you type, or drag a box for fixed-width wrapping.',
    ] },
    { version: '0.8.90', date: '2026-07-13', items: [
        'Templates and greeting cards now show up right in the unified element search.',
    ] },
    { version: '0.8.89', date: '2026-07-13', items: [
        'Tidier main menu with collapsible groups.',
    ] },
    { version: '0.8.88', date: '2026-07-13', items: [
        'Search icons, illustrations and photos together in one box — press Alt+E.',
    ] },
    { version: '0.8.87', date: '2026-07-13', items: [
        'Unified element search: one “Search elements” box across icons, shapes and photos.',
    ] },
    { version: '0.8.86', date: '2026-07-13', items: [
        'Replace an image background in one click with AI.',
    ] },
    { version: '0.8.85', date: '2026-07-13', items: [
        'Stick figures drop in at a friendlier default size, and baked figures are fully reshapeable.',
    ] },
    { version: '0.8.84', date: '2026-07-13', items: [
        'Control which sites are allowed to embed Yappy.',
    ] },
    { version: '0.8.83', date: '2026-07-13', items: [
        'Embed and drive the full editor from another project via a cross-origin API bridge.',
    ] },
    { version: '0.8.82', date: '2026-07-13', items: [
        'Custom stroke dash patterns.',
    ] },
];
