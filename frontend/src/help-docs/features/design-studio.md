---
id: design-studio
name: Design Studio
icon: "🎨"
category: Design
description: "Canva-style design documents: pages & size presets, slides & presentations (slide master, data charts, slide numbers, transitions, presenting), templates, Magic Resize, brand kit, unified elements search (icons/shapes/photos), text effects, AI assists, version history, offline PWA"
keywords: "page tabs page range export pages 1-3 page orientation portrait landscape turn page rename page resize one page this page all pages setPageOrientation renameSlide togglePageTabs add pages remove pages pages in a drawing artboards to pages multi-page drawing wipe cover uncover split transition push pull barn door data chart chart data column chart bar chart line chart area chart pie chart doughnut chart scatter chart xy chart scatter plot bubble chart radar chart spider chart web chart filled radar stock chart candlestick ohlc high low close 100% stacked percent stacked combination chart combo chart column and line secondary axis right axis dual axis insert chart paste from excel google sheets stacked data labels legend gridlines insertChart updateChart getChart openChartData powerpoint chart slides presentation new presentation slide deck slides panel add slide insert slide above below duplicate slide reorder slides slide transition fade zoom easing duration morph magic move morph transition smart animation duplicate slide move objects slide master use as slide master crown master layer logo footer watermark every slide slide number page number slideNumber totalSlides date field ${date} footer formula hide slide hidden slide skip slide section sections auto-advance advance after timing self-running kiosk loop until esc setSlideHidden setSlideSection setSlideAdvanceAfter setSlideShowLoop new slide layout layouts title and content two columns section header comparison key numbers timeline cards closing insertSlideWithLayout getSlideLayouts equals present F5 Shift+F5 present from current slide presentation mode laser pointer ink highlighter ink brush eraser exit presentation importMarkdownSlides markdown slides addSlide updateSlideTransition updateSlideBackground togglePresentationMode speaker notes notes pane presenter notes setSlideNotes getSlideNotes toggleSpeakerNotes markdown notes presenter view link hyperlink jump to slide button menu agenda quiz interactive presentation non-linear setLink getLink end show alt+f5 openPresenterView presenter window timer next slide second screen projector dual monitor canva design document page size preset instagram post story poster flyer business card template search fits badge blank page empty page start blank pasteboard off page objects outside page spare artwork overhang faded trimmed part my templates brand kit font pairing elements panel unified element search blended search icons shapes photos one box type a word alias love heart chat speech box rectangle frames photo frame heart star hexagon stock photos wikimedia orientation landscape portrait square drag drop crop aspect ratio 1:1 4:5 16:9 9:16 lock text effect shadow lift hollow splice outline echo neon glitch background highlight curved set as page background detach image background jpg jpeg png export current page only ready for social one click download for instagram story linkedin facebook cover x twitter youtube thumbnail exact size upload limit 2 mb exportForPlatform getSocialTargets magic write ai image generate remove background replace background swap backdrop thumbnail indexeddb magic resize repurpose format magic edit inpaint magic expand outpaint extend photo ai design generate brief version history snapshot restore recents grid open drawing bullet numbered list rich text pwa install offline service worker app"
---

# Design Studio

Yappy's Canva-style mode: create **fixed-size, multi-page design documents** — social posts, posters, cards, resumes — with size presets, templates, a brand kit, an elements library, one-click text effects, and AI assists.

## Design documents & pages

**Menu → New Design…** opens the size picker: Instagram post/story, YouTube thumbnail, Facebook cover, presentation, A4/US Letter, business card, poster, flyer, or a custom width × height. A design document is paged — the **Pages panel** (left rail) adds, duplicates, reorders, and deletes pages; <kbd>Ctrl+M</kbd> adds a page. New pages inherit the document's page size.

A plain drawing can have pages too: see **Pages in a plain drawing** below.

With nothing selected, the property panel shows the active page — background, and the page's size (see **Page size and orientation** below). Every page in the panel shows a **live thumbnail** that refreshes as you edit (about a second after each change).

### Page tabs

The pages are also **tabs** along the bottom of the canvas:

- **Click** a tab to go to that page. With a tab focused, <kbd>←</kbd> / <kbd>→</kbd> step through the pages, and <kbd>Home</kbd> / <kbd>End</kbd> go to the first and last.
- **Double-click** a tab, or press <kbd>F2</kbd>, to rename the page. <kbd>Enter</kbd> keeps the name, <kbd>Esc</kbd> cancels.
- **Drag** a tab to reorder the pages, and press **+** to add one.
- **Right-click** a tab (on a touch screen, press and hold it) to rename, duplicate, move or delete the page, insert one before or after it, or turn it to portrait or landscape. <kbd>Delete</kbd> also deletes the focused tab's page.

Show or hide the strip with **Page tabs** in the menu, beside **Pages Panel**, or *Show / hide page tabs* in the command palette. On a phone there is no room for it, so use the Pages panel.

### Page size and orientation

With nothing selected, the property panel has the page size controls. **Resize** decides what they change: **All Pages** or **This Page**. **Orientation** swaps width and height, **Page Size** picks a preset, and **Page Width** / **Page Height** take any size. A square page has no orientation to change.

For plans, **Drawing scale → This page** gives one page its own scale, such as a 1:10 detail beside a 1:50 plan. See *A scale for each page* under Illustrator Tools.

The pages are laid out again so they never overlap, and each page's artwork moves with it. Artwork that no longer fits stays beside its page, on the pasteboard, and a message says how many objects that is. Make the page bigger again in the same session and they are back on it, unless you moved them. To scale the artwork to the new size instead, use **Menu → Magic Resize…**.

```
const Y = window.Yappy;
Y.newDesign('instagram-post');          // preset id …
Y.newDesign({ width: 800, height: 600 }); // … or explicit size
Y.getPageSizePresets();                  // list all presets
Y.addSlide();                            // add a page
Y.setPageSize(1280, 720);                // resize all pages
Y.setPageSize(1280, 720, false, 2);      // resize page 3 only (no index: the current page)
Y.setPageOrientation('portrait', false); // turn the current page (leave out false for all pages)
Y.renameSlide(0, 'Cover');               // rename page 1
Y.togglePageTabs(false);                 // hide the page tabs
Y.exportPageToPng(0, 2);                 // export page 1 at 2x
```

### Exporting some of the pages

**Pages** in the Export dialog picks what goes in the file: **All**, **Current**, or **Range**. A range is page numbers such as `1-3, 5`; `4-` means page 4 to the end and `-2` means pages 1 and 2. It works for PNG, JPG, SVG, PDF and PPTX. Page numbers printed on the pages stay what they are in the document.

- **PNG and JPG:** one page is saved at its exact bounds, under the page's name. Several pages are stacked in one picture, each with its own background. JPG has no transparency, so any uncovered area takes the document's background colour.
- **SVG:** the picture is cropped exactly to the pages you pick, which keep their places. **All** includes every page's area and background.
- **PDF and PPTX:** one page or slide for each page. PPTX has editable PowerPoint shapes by default (see Workspace ▸ Export ▸ PowerPoint), and a page of another size is scaled to fit the first one's.

Video and GIF always export the current page.

```
await Y.exportPDF({ pages: '1-3, 5' });  // page numbers, as you would type them …
await Y.exportPPTX({ pages: [0, 2] });   // … or page indexes, counting from 0
Y.exportSVG(false, { pages: '2' });
```

A page the document doesn't have is an error, not a skipped page.

### Pages in a plain drawing

**Menu → New → Add Pages…** gives an ordinary drawing pages. <kbd>Ctrl+M</kbd> does the same while the drawing has none, and it is in the command palette.

- **With artboards:** each artboard becomes a page, in the same place, with its name, size and background.
- **Without artboards:** pick a page size, or **Fit to artwork**. The first page is centred on your artwork.

Your artwork does not move. Anything outside the pages stays beside them on the pasteboard and is not exported. The drawing is now a design document, so the Pages panel, <kbd>Ctrl+M</kbd>, page export and *This page* in Find & Replace all work. Pages are white in every theme except Focus, so a drawing made in the Dark theme shows its true colours.

**Menu → New → Remove Pages** turns a design document back into a plain drawing, with an artboard where each page was. Slide-master artwork is copied onto every artboard, text fields keep the page number they showed, and a gradient, pattern or picture background becomes an object at the back. Transitions are dropped. It is not offered for presentations.

**Document Type** in the canvas properties (nothing selected, Select tool) does the same conversion. Changing a drawing to **Slide Presentation** turns its artboards into slides, or with no artboards makes one 1920 × 1080 slide centred on the artwork.

Each is one undo step (<kbd>Ctrl+Z</kbd>).

```
Y.addPages();                            // artboards → pages, or one page fitted to the artwork
Y.addPages('a4-portrait');               // no artboards: one page of this size (or {width, height})
Y.removePages();                         // pages → artboards
```

Both return `false`, and change nothing, when they don't apply: `addPages` on a document that already has pages, `removePages` on anything but a design document.

### Ready for social — one-click export

For a design headed to a social platform, the top of the Export dialog lists **Ready for social**: one button for every platform whose shape matches the current page. Click one and the page is saved straight away — no format or scale to choose:

- **Exact size.** The page is rendered at the platform's own pixel size, whatever size you designed at. A 1080 × 1080 page gives both an **Instagram Post** (1080 × 1080) and a **LinkedIn Post** (1200 × 1200); a 16:9 page gives a **YouTube Thumbnail**, an **X / Twitter Post** and a **Facebook Cover**.
- **JPG, sharp.** The page is drawn at the target size rather than resized from another export, so text stays crisp. Every one of these platforms re-encodes uploads as JPG anyway.
- **Under the upload limit.** YouTube rejects thumbnails over 2 MB and X rejects images over 5 MB. If a file would be larger, Yappy lowers the JPG quality until it fits, and tells you if it still cannot.
- **Named for you.** The file is named after the document and platform, e.g. `autumn-sale-instagram-story.jpg`.

Only platforms with the page's shape are offered, because anything else would crop or stretch the design. If none match — an A4 flyer, say — the dialog points you to **Menu → Magic Resize…** to make a version in a social size first.

:::note
It exports the **current page**. For an Instagram carousel, export each page in turn.
:::

```
const Y = window.Yappy;
Y.getSocialTargets();                              // platforms the current page fits
Y.openExportDialog();                              // open the Export dialog (false closes it)
await Y.exportForPlatform('instagram-story');      // save it
const r = await Y.exportForPlatform('youtube-thumbnail', { download: false, pageIndex: 0 });
// r → { ok: true, width: 1280, height: 720, bytes, quality, overBudget, fileName, blob }
//   or { ok: false, reason: 'shape-mismatch' | 'not-paged' | 'no-page' | 'unknown-platform' | 'encode-failed' }
```

### The page edge is a real edge

Every page owns its own artwork, and artwork **stops at the paper**. Draw or drag past the edge and the overhang is simply cut off — the same neat trim you get in a paint app, and the same result the exporters produce, so what you see is what the PNG/PDF gets. Nothing spills onto the next page.

Which page an object belongs to is decided by where its **centre** sits: move an object more than halfway onto the next page and it moves house, taking its clipping with it. An object dropped in the gap between two pages goes to whichever page it overlaps most.

While an object is **selected or being dragged**, it draws in full — nothing gets cut off mid-move, so you can always see what you are positioning. Release it and it clips to its page again. An overhang that's currently trimmed away is still clickable where it lies on the pasteboard, which is how you grab an object to pull it back onto the page.

Objects parked **beside** the pages sit on the **pasteboard**, as in Illustrator: they belong to no page, but stay visible and clickable, so you can keep spare artwork, colour tests or alternate versions next to the design. Pasteboard objects are never exported, never appear in page thumbnails, and are hidden when presenting. Drag one more than halfway onto a page to use it there. (An object that only *overhangs* a page edge still belongs to that page and is trimmed at the edge. The trimmed-off part is shown **faded** on the pasteboard while you work, so you can see where the rest of it is; it's never drawn over a neighbouring page, and exports stay trimmed.)

:::note
Pages are frames on one shared canvas, not separate files. An object lives on exactly one page, so deleting it deletes the object — there is no per-page copy to remove. To repeat something on every page, mark its layer as a **Slide Master** (Layers panel → right-click → *Use as Slide Master*).
:::

**Page backgrounds:** drop an image onto empty canvas to set it as the active page's background. Right-click a selected image → **Set as Page Background** does the same; right-click empty canvas → **Detach Image from Background** turns the background back into a regular image element you can move, crop, and filter. `Y.detachBackgroundImage()`

## Slides & presentations

A presentation is a paged document like a design, with slides instead of pages. Start one with **Menu → New → New Presentation**, from a presentation template, with **Menu → AI → AI Presentation**, or by opening a PowerPoint file (see Workspace ▸ Opening PowerPoint files).

**Slides panel.** The left rail lists every slide with a live thumbnail.

- **+ Add Slide** (<kbd>Ctrl+M</kbd>) adds a blank slide at the end. The **layouts** button beside it adds a slide after the current one from a layout — **Blank**, **Title**, **Title and content**, **Two columns**, **Section header**, **Comparison**, **Quote**, **Key numbers**, **Timeline**, **Cards**, **Picture and text** or **Closing** — with placeholder text to type over. The new slide takes the current slide's background, and the layout's colours are picked to read on it (light text on a dark slide). Layout artwork is ordinary objects: there are no placeholders that stay linked to the layout. Right-click a thumbnail (on a touch screen, press and hold it) → **Insert Slide Above** / **Insert Slide Below** puts one exactly where you want it, and **Move up** / **Move down** reorder the slides.
- Hover a thumbnail for its buttons: **✕** deletes the slide (after a confirm), the copy icon duplicates it, and **⚡** opens its transition.
- Drag thumbnails to reorder. <kbd>Alt+→</kbd> / <kbd>Alt+←</kbd> move to the next or previous slide while you edit.

**Transitions.** The **⚡ Slide Transition** picker sets how a slide arrives: **Type** (None, Fade, Slide Left / Right / Up / Down, Zoom In, Zoom Out, Morph, and Wipe, Cover, Uncover and Split — see below), **Duration (ms)** (500 by default), and **Easing** (Quad InOut by default). **Preview Transition** plays it on the canvas.

**Wipe, Cover, Uncover, Split.** These show both slides at once. The arrow in each name is the way it moves: **Wipe ←** reveals the new slide from the right edge, moving left; **Cover ↑** slides the new slide up over the old one; **Uncover →** slides the old slide away to the right, showing the new one underneath; **Split ↕ out** opens the new slide from a line across the middle (**in** closes in from the top and bottom edges), and **Split ↔** does the same sideways. Going back through the deck plays them the other way. They go to PowerPoint as its own Wipe, Cover, Uncover and Split, and come back from it.

**Morph.** Set a slide's transition to **Morph** and anything that is on both it and the slide before moves, resizes, turns and changes colour into its new place; everything else fades out or in, and the backgrounds blend. The easiest way to use it: **duplicate the slide**, then move, resize, rotate or recolour things on the copy. Yappy pairs objects in this order — the same **name** (name both `!!logo` to force a pair), then the same **text** on the same kind of object, then the same kind of shape without text, picking the nearest one when several qualify. Text that changes (say "Q1" → "Q2") cross-fades while it moves. A longer duration (1–2 s) shows the movement best. Objects waiting for a click (build steps) join after the Morph, as on any slide. PowerPoint export writes a real Morph (PowerPoint 2019 / 365), with a fade for older versions; import reads it back.

**Slide Master: artwork on every slide.** Put a logo, footer or watermark on its own layer, then Layers panel → right-click the layer → **Use as Slide Master**. A crown 👑 marks it, and everything on it shows in the same place on every slide. Edit it like any layer (it must be active and unlocked); **Disable Slide Master** turns it back into an ordinary layer. There is one master for the whole deck, and a slide can't opt out of it. Exports put the master's artwork on every page, just as the canvas shows it.

**Slide numbers and the date.** A text box that **starts with `=`** fills in fields: `${slideNumber}` (the slide it's on, from 1), `${totalSlides}`, and `${date}` (today's date, written the way your browser writes dates, e.g. "1 November 2026"). Type `=Page ${slideNumber} of ${totalSlides}` on the master layer and every slide shows its own "Page 2 of 10". Without the leading `=` the text shows as typed; start with `==` to show a literal `=`. Fields are filled in on the canvas, in slide thumbnails, in recordings and in every export (PNG, PDF, SVG, PowerPoint); PowerPoint gets the numbers as plain text, so they don't renumber if you reorder slides there.

**Speaker notes.** Each slide has its own notes: what you want to say, for you and not the audience. Click the **notes** button (the notebook with a pen) in the slide toolbar at the bottom of the canvas, or run **Show / hide speaker notes** from the command palette (<kbd>Ctrl+K</kbd>). A **Speaker notes · Slide N** pane opens along the bottom of the canvas, and the slide shrinks to fit above it. Type into it; the notes follow the slide you have selected. Close it with **✕** or the same button.

- Notes are plain text, one paragraph per line. They never draw on the slide, and the audience never sees them: while presenting they show only in the **presenter view** (below). They are left out of PNG, SVG and PDF exports.
- The whole time you spend typing in the pane counts as one step for <kbd>Ctrl+Z</kbd>.
- Notes are saved with the document. **PowerPoint export** (editable or pictures) writes them as PowerPoint's own speaker notes, and **opening a .pptx** brings its notes in. A document that has notes opens with the pane showing.
- **Markdown import** takes notes too: a line starting `Note:` (or `Notes:`) begins the slide's notes, which run to the next slide break; an HTML comment `<!-- … -->` is also a note.
- Formatting inside PowerPoint notes (bold, bullets, indent levels) comes in as plain text.

**Presenting.**

| Key | Does |
|---|---|
| <kbd>F5</kbd> | Present from the first slide |
| <kbd>Shift+F5</kbd> | Present from the current slide |
| <kbd>Alt+F5</kbd> | Present from the current slide with the **presenter view** |
| <kbd>→</kbd>, <kbd>Space</kbd>, <kbd>Enter</kbd>, <kbd>Page Down</kbd>, or a click | Next build step, then the next slide |
| <kbd>←</kbd>, <kbd>Page Up</kbd>, <kbd>Backspace</kbd> | Previous slide, shown fully built |
| <kbd>Esc</kbd> | End the presentation |

Move the mouse to show the toolbar at the bottom of the screen (it hides again after 3 seconds): **Pointer (Advance Slides)**, **💡 Spotlight**, **Laser Pointer** (<kbd>Shift+P</kbd>), **Ink Highlighter**, **Ink Brush**, **Eraser**, plus **Record** (MP4) and the film button (GIF), **Full screen** (when the slides aren't full screen), **Presenter view**, and **Exit Presentation**. Build steps, Spotlight and recording are covered in Animation ▸ Click-to-Advance and Animation ▸ Recording & Export.

**Presenter view.** Press <kbd>Alt+F5</kbd> (or **Present with presenter view** in the command palette, or the **Presenter view** button in the presentation toolbar) to present from the current slide with a second window just for you. It shows:

- the **current slide**, large, and the **next slide** (or *End of presentation* on the last one);
- the slide's **speaker notes**, with **A−** / **A+** to change their size (remembered for next time);
- a **timer** with **Pause** / **Resume** and **Reset**, the time of day, and *Slide N of M*;
- **Previous**, **Next** and **End show** buttons. The show's keys (<kbd>→</kbd> <kbd>Space</kbd> <kbd>Page Down</kbd> to advance, <kbd>←</kbd> <kbd>Page Up</kbd> to go back, <kbd>Esc</kbd> to end) work in this window too, so you never have to click back into the slides.

With a projector or second screen: put the YappyDraw window on the audience's screen, press <kbd>Alt+F5</kbd>, drag the presenter window to your own screen, then click **Full screen** in the slides' toolbar. (A browser can't open a window and go full screen on the same click, so the slides start out in a normal window.) Ending the show closes the presenter view; closing the presenter view leaves the show running. If nothing opens, your browser blocked the pop-up: allow pop-ups for the site and try again.

The current-slide picture shows the whole slide, not how far its build steps have got.

**Links: buttons that jump.** Any object can be a link — a "Back to agenda" button, a menu of topics, a quiz answer. Right-click it (or select several, such as an icon and its label) → **🔗 Link**:

- **To slide ▸** — pick a slide from the list. The link follows that slide, so it still works after you reorder or insert slides.
- **Show action ▸** — **Next slide**, **Previous slide**, **First slide**, **Last slide** or **End show**.
- **Web address…** — a page to open in a new tab (`https://…`, `mailto:…` and `tel:` work; a bare `www.example.com` gets `https://` added). Anything else, such as `javascript:`, is refused, and never opened even if a file contains one.
- **Open link** tries it; **Remove link** takes it off.

While presenting, the pointer turns into a hand over a linked object, and clicking it follows the link instead of moving to the next build step or slide. A link to a slide that has since been deleted does nothing and says so. The **Link** field under Properties ▸ Advanced holds the same thing as text. PowerPoint export and import keep links, including jumps to slides and the show actions.

**Hide a slide.** Right-click a slide in the slides panel → **Hide slide**. It stays in the deck — dimmed, its number struck through, with an eye-off badge — and in exports, but the show skips it: Next and Back step over it, and presenting from the start begins at the first slide that isn't hidden. A link can still jump to a hidden slide (handy for a backup slide you only show if asked). **Show slide** brings it back.

**Sections.** Right-click the slide a part of your talk starts on → **Add section here…** and name it. The name heads that slide and the ones after it in the slides panel, up to the next section. Double-click a section name (or right-click → **Rename section…**) to rename it; **Remove section** joins its slides to the section above.

**Auto-advance and loop.** Open a slide's **⚡ Transition** and set **Advance after (seconds)**: while presenting, the slide moves on by itself that long after it (or its latest build step) appears; leave it empty for "on click". A click or key still advances straight away and restarts the count. **Loop until Esc (whole deck)** starts the show again from the first slide after the last one — for a kiosk or a screen nobody is driving. Together they make a self-running show.

PowerPoint export and import keep hidden slides, auto-advance times, sections and the loop setting.

**Accessible decks.** Give pictures and charts **Alt Text…** (right-click), and run **Check accessibility** from the command palette before you share a deck: it lists missing alt text, hard-to-read text and slides with no text (see Workspace ▸ Accessibility).

:::note
Links on single words inside a text box (rather than the whole object) are not supported. A deck whose sections start after the first slide gets a "Default Section" for the slides before the first one when it goes through PowerPoint, as PowerPoint requires.
:::

```
const Y = window.Yappy;
Y.addSlide();                              // add a slide
Y.duplicateSlide(0); Y.deleteSlide(2);
Y.reorderSlides(3, 0);                     // move slide 4 to the front
Y.setActiveSlide(1);
Y.updateSlideTransition(1, { type: 'fade', duration: 400 });
Y.updateSlideTransition(2, { type: 'wipe-left', duration: 700 }); // also cover-*, uncover-*, split-horizontal-out/in, split-vertical-out/in
Y.updateSlideBackground(1, '#0f172a');     // colour, or { fillStyle, gradientStops, … }
await Y.importMarkdownSlides('# Title\n- point\n---\n# Next'); // headings → titles, bullets → content, --- → new slide
Y.setSlideNotes(0, 'Open with the story.\nThen the numbers.');  // blank text removes them
Y.getSlideNotes(0);                        // → 'Open with the story.\nThen the numbers.' ('' when none)
Y.toggleSpeakerNotes(true);                // show the notes pane
Y.openPresenterView();                     // present with the presenter view — call from a click/key handler
Y.isPresenterViewOpen(); Y.closePresenterView();
Y.setSlideHidden(3, true);                 // skipped in the show
Y.setSlideSection(4, 'Results');           // a section starts at slide 5 (null removes it)
Y.setSlideAdvanceAfter(0, 5000);           // advance by itself after 5 s (null = on click)
Y.setSlideShowLoop(true);                  // loop until Esc
Y.insertSlideWithLayout('two-column');     // after the current slide; Y.getSlideLayouts() lists the ids
Y.setLink(buttonId, { slide: 4 });         // click → slide 5 (also 'next' | 'previous' | 'first' | 'last' | 'end', or a URL)
Y.setLink([iconId, labelId], 'https://yappydraw.com');
Y.getLink(buttonId);                       // → '#slide:<id>', '#end', 'https://…' or ''
Y.togglePresentationMode(true);            // present
```

## Charts

A **data chart** draws numbers you type or paste: **Column**, **Bar**, **Line**, **Area**,
**Pie**, **Doughnut**, **Scatter**, **Bubble**, **Radar**, **Filled radar** or **Stock**. Insert one from the **Data/Metrics** tools in the toolbar (the
**Data chart** button at the end of the list), or run **Insert data chart** from the command
palette (<kbd>Ctrl+K</kbd>). It lands on the current slide (or the middle of the view) with sample
data, and the **Chart data** window opens.

**Chart data.** Rows are categories (Q1, Q2…) and columns are series. Click a cell and type; the
chart updates as you go.

- **+ Row** and **+ Series** add one; the bin icon beside a category or series name removes it.
- **Paste from a spreadsheet.** Copy cells in Excel, Google Sheets or Numbers and paste into any
  cell: the block fills right and down from there, and the grid grows to fit. Pasting into a
  series name or category cell fills the names too.
- Numbers can be typed as `1,250` or `12%`. A blank cell (or text that isn't a number) is a gap:
  no bar, a break in the line.
- Above the grid: **Type**, **Title**, **Legend** (Bottom, Right, Top, None), **Stacked**,
  **100%**, **Data labels** and **Gridlines**. **100%** (with Stacked) makes every stack the same
  height, each series its share of the category's total; the axis reads 0–100%, and data labels
  still show the values. Negative values go below the zero line; stacked charts stack
  positives up and negatives down.
- A **Pie** or **Doughnut** shows the first series only (the window says so), and leaves out
  negative values.
- **Scatter** and **Bubble** plot numbers against numbers: the first column (headed **X**) holds
  the X values, and each series column its Y values. If the X column isn't numbers, the points
  are numbered 1, 2, 3… as in PowerPoint. A scatter chart shows markers; tick **Lines** to join
  them in row order, and **Smooth** to curve those lines. A **Bubble** series has two columns, **Y**
  and **Size**: a bubble's *area* follows its size (twice the size, twice the area), the largest a
  quarter of the plot across. Switching a chart to Bubble gives every point a size of 1 to start.
- **Radar** puts each category on a spoke from 12 o'clock, clockwise, and draws each series as an
  outline around the centre (**Filled radar** fills it). It needs at least 3 categories.
- **Stock** takes its series in order **Open, High, Low, Close** (or **High, Low, Close**), one
  row per day: a line from high to low, and a box from open to close — hollow when the price
  rose, filled when it fell. With three series, a tick marks the close. Its value axis covers the
  prices rather than starting at zero.
- **Stacked** applies to Column, Bar, Line and Area.
- **Combination charts.** On a Column, Line or Area chart, each series has a type under its name
  (**Column**, **Line** or **Area**) and a **Right axis** box: draw sales as columns and the
  margin as a line, measured on its own scale on the right. Areas are drawn behind, then columns,
  then lines. Only the series of the chart's own type stack.
- Close with **✕**, <kbd>Esc</kbd> or a click outside. Everything you changed while it was open is
  **one undo step**.

Double-click a chart to open its data again. Move, resize and rotate it like any object; it has no
background until you give it a **fill**. Charts draw cleanly in the Architectural style and
hand-drawn (hachured bars and slices) in Sketch, and go into every export. **PowerPoint**
export writes a real PowerPoint chart, with the data in an embedded workbook so **Edit Data**
works there, and opening a .pptx turns its charts back into data charts (see Workspace ▸
PowerPoint).

The **Bar Chart** and **Pie Chart** icons among the Data/Metrics tools are different: they are
small illustration shapes, edited with right-click → **Edit Chart Data…** (see Illustrator tools).

```
const Y = window.Yappy;
const id = Y.insertChart({ kind: 'line', title: 'Visitors',
  categories: ['Jan', 'Feb', 'Mar'],
  series: [{ name: '2025', values: [120, 180, 240] }, { name: '2026', values: [150, null, 300], color: '#ed7d31' }] });
Y.updateChart(id, { kind: 'column', stacked: true, legend: 'right', dataLabels: true }); // one undo step
Y.insertChart({ kind: 'bubble', categories: ['1', '2.5', '4'],          // X values
  series: [{ name: 'Teams', values: [3, 7, 5], sizes: [10, 40, 20] }] }); // Y, and bubble sizes
Y.insertChart({ kind: 'scatter', lines: true, smooth: true });          // the sample, joined and smoothed
Y.insertChart({ kind: 'column', stacked: true, categories: ['Q1', 'Q2'], series: [
  { name: 'Units', values: [120, 150] },
  { name: 'Margin', values: [0.12, 0.18], kind: 'line', secondary: true }] });  // a line on the right axis
Y.insertChart({ kind: 'bar', stacked: true, percent: true });           // 100% stacked bars
Y.getChart(id);              // → { kind, categories, series, title, stacked, legend, … }
Y.openChartData(id);         // open the Chart data window
```

:::note
Axis titles, trendlines, error bars and per-point colours aren't supported yet: pie slices always
take the standard palette, in PowerPoint too. A combination chart combines Column, Line and Area
only (a scatter or stock part of a PowerPoint combination chart is left out, and a message says so).
:::

## Design templates & My Templates

**Menu → Templates → Designs** holds 30+ ready-made designs — Instagram posts (product, quote, tips, testimonial, hiring, podcast, sale), stories (event, countdown, quote), YouTube thumbnails, deck title/section slides, webinar banners, posters, flyers (sale, café menu, open house), business cards, price lists, certificates, vouchers, and invitations — each opens as a design document at its native page size. A **search box** at the top matches names, descriptions, and tags across every category. In a design document, templates that **fit your page** (same size or aspect ratio) float to the top with a green *✓ fits* badge — and picking a size in **New Design…** opens the template browser automatically so you can start from a matching layout — or click the first card, **Blank page**, to start from an empty page at the size you just picked. **Save Current as Template** (in the template browser header) snapshots the whole document into **My Templates**; delete via the × on a card.

Every card shows a **real preview of the template's content**, drawn from the template's own elements — diagram cards show the diagram, design cards show the first page at its true aspect ratio, and a presentation card's strip previews each of its first four slides (with *+N* for the rest). Previews are simplified marks rather than a full render, so text appears as bars and sketch styling isn't applied — enough to tell layouts apart at thumbnail size. **Text Diagram** templates are YSL/Mermaid source, so they show a language badge instead of a preview (that category is currently behind **Settings → Dev Mode** while text-diagram import is reworked), and **My Templates** cards use the real thumbnail captured when you saved them.

```
Y.getTemplates('designs');          // list design templates
Y.searchTemplates('poster');         // search by name/tag/description
Y.applyTemplate('design-poster-event');
Y.saveAsTemplate('My layout');       // → My Templates
Y.deleteUserTemplate(id);
```

## Cropping images

Select an image → property panel → **Crop Image** (Enter applies, Escape cancels). While cropping, **aspect-ratio presets** appear: Free, 1:1, 4:5, 3:4, 16:9, 9:16. Picking one snaps the crop to the largest centered rect of that ratio and **locks the ratio while you drag** the handles — Free unlocks. **Reset Crop** restores the full image.

## Brand Kit

**Menu → Brand Kit** opens the panel. A kit bundles five brand colors (primary/secondary/accent/background/text), a heading + body font pair, and a logo. The wand button extracts colors from the current document. **Apply Brand to Document** recolors everything (each color maps to the closest-luminance brand color, so light/dark structure is preserved) and swaps fonts — text at 40px+ or bold gets the heading font, the rest gets the body font.

```
const kit = Y.createBrandKit({ name: 'Acme', fromDocument: true });
Y.applyBrandKit(kit.id);            // recolor + refont
Y.applyBrandKit(kit.id, { fonts: false }); // colors only
```

## Elements library & SVG import

**Menu → Elements** opens the panel. A single **search box** at the top fans one query across every asset type at once — **type a word and get icons, shapes, and photos together** in one blended grid, filterable with the **All / Icons / Shapes / Photos** chips. Search understands aliases, so ` love` finds the heart, `chat` the speech bubble, and `box` the rectangle — you don't have to know the exact asset name.

- **Icons** — the full **Lucide** library, matched by name. Icons insert as fully editable vector paths (not a font glyph).
- **Shapes** — quick primitives (rectangle, circle, triangle, star, heart, hexagon, diamond, speech bubble, arrow), each searchable by name or alias.
- **Photos** — openly-licensed **stock photos** (Wikimedia Commons, no API key), streamed in as you type, with **All / Landscape / Portrait / Square** orientation filters when the Photos chip is active. Click a result to insert it on the active page, or **drag it onto the canvas** — onto a frame or shape to fill it, onto an image to replace it, or onto empty space to place it at the drop point. The source link and attribution are kept on the element. `Y.searchStockPhotos('mountain')` → `Y.insertStockPhoto(photo)`

When the search box is empty the panel shows a **browse view**: quick shapes, six-shape **frames** (dashed placeholders — drop a photo onto one to fill it, cover-fit), featured icons, and curated heading/body **font pairings** (Modern, Editorial, Bold Statement…, previewed in their own faces). Clicking a pair refonts every text element (40px+/bold → heading font, rest → body) and sets the body font as the default for new text. `Y.applyFontPairing('editorial')`

Dropping an **.svg file** onto the canvas imports it as editable vector paths (not a raster image): full path grammar, groups, transforms, and basic shapes are supported; gradients/text/embedded images inside the SVG are skipped.

```
Y.toggleElementsPanel(true);
Y.importSvg('<svg …>…</svg>', { targetWidth: 300 });
```

## Text effects

Select a text element → property panel → **Text Effect**: Shadow, Lift, Hollow, Splice, Outline, Echo, Neon, **Glitch** (cyan/magenta chromatic-aberration copies), Background — or None to reset. Effects compose shadow, glow, glyph outline, and highlight attributes, so you can fine-tune afterwards.

```
Y.getTextEffectPresets();
Y.applyTextEffect('neon');          // applies to selection
```

## AI assists

Configure an API key in **AI Settings** first (OpenAI needed for images; Magic Write works with OpenAI, Gemini, or Anthropic). The OpenAI section also has an **Image Model** selector — GPT Image 1 (best quality, requires a verified OpenAI organization) or DALL·E 3.

- **Magic Write** — right-click a text element → Magic Write (AI): rewrite, shorten, expand, fix grammar, or a custom instruction.
- **AI Image** — Menu → AI Image…: describe an image, it's generated and inserted on the active page.
- **AI Design** — Menu → AI Design…: describe the design ("sale poster for a coffee shop, warm tones") and a ready-to-edit design document is generated — headline, subhead, bullets, CTA pill, and a matching palette, laid out for the chosen size. Works with any configured text provider. `Y.generateDesign(brief, 'instagram-post')`
- **Remove Background** — right-click an image → Remove Background (AI): replaces it with a transparent-background version. Your original pixels are preserved — the AI result is used only as a transparency mask, so the subject is never restyled (pass `{preserveOriginal: false}` via the API to take the AI's regenerated image instead).
- **Magic Edit** — right-click an image → Magic Edit (AI)…: describe a change ("remove the person on the left") and only that region is repainted. `Y.magicEditImage('remove the car')`
- **Replace Background** — right-click an image → Replace Background (AI)…: describe a new backdrop ("a sunny beach", "a solid teal studio") and the background behind the subject is swapped while the foreground stays pixel-identical. `Y.replaceBackground('a sunny beach at sunset')`
- **Magic Expand** — right-click an image → Magic Expand (AI): outpaint the photo beyond its borders (all sides +25%, wider, taller, or custom guidance). The element grows by the same margins so the subject stays put. `Y.expandImage({ left: 0.5, right: 0.5 })`

```
await Y.magicWrite('shorten');
await Y.generateImage('isometric rocket illustration');
await Y.generateDesign('launch poster for a coffee brand');
await Y.removeBackground();          // selected image
await Y.magicEditImage('make the sky sunset orange');
await Y.expandImage();               // +25% all sides
```

:::tip
Documents, saved templates, and brand kits are stored in **IndexedDB** (works in all modern browsers, including iOS Safari), so large designs with photos and logos are not limited by the old ~5 MB localStorage quota.
:::

## Magic Resize

**Menu → Magic Resize…** repurposes the whole document to another format in one step — design an Instagram post, resize to a story, poster, or banner. Page backgrounds stretch to fill the new size; every other element scales *uniformly* (nothing distorts, font sizes included) and keeps its relative position on the page. All pages resize together, and it's one undo step.

```
Y.magicResize('instagram-story');       // preset id …
Y.magicResize({ width: 1200, height: 628 }); // … or explicit size
```

## Version history & recents

**Menu → Version History…** lists automatic snapshots of your document (about every 3 minutes while editing; newest 15 kept, stored locally in IndexedDB; an image or audio file used by several versions is stored only once), each with a small page preview. Click one to restore it, or use **Snapshot now** before a risky change. The **Open Drawing** dialog shows saved documents as a thumbnail grid, most recently saved first.

Restoring keeps what is on the canvas as a version of its own first (*before restore*). An earlier state of the drawing you have open stays that drawing in **My Drawings**; a version of another drawing opens as a new one.

```
await Y.snapshotVersion('before rebrand');
await Y.listVersions();
await Y.restoreVersion(id);
```

## Lists & rich text

Rich-text elements (the **Rich Text** tool) get a mini toolbar while editing: bold/italic/underline/strikethrough, **underline style**, **superscript/subscript**, text color, **highlight**, font, **font size**, **change case** (the case button: for the selected words), **Ω glyphs** (special characters, see Drawing tools ▸ Special characters), and **bullet / numbered lists** — Enter adds the next item, <kbd>Tab</kbd> moves the item one level deeper and <kbd>Shift</kbd>+<kbd>Tab</kbd> one level back up (a top-level item stays where it is). Pasting a bulleted outline from another app converts to list formatting automatically, **including indented sub-levels**: each level is drawn one indent deeper with its own marker, and the canvas matches the editor line for line.

### First-line indent and space after paragraphs

Select a rich-text object and set **First-line Indent** and **Space After Paragraph** (px) in
Properties ▸ Text. The first line of every paragraph starts that far in (lines it wraps onto
don't, and list items keep their own indent), and each paragraph is followed by that much
space; the box grows to fit. Both export to SVG and PowerPoint (`indent`, `spcAft`).

While you edit, the editor shows the indent but not the space after: that appears when you
finish editing. These are rich-text settings; plain text and shape labels don't have them.

```
Y.updateElement(id, { paragraphIndent: 24, paragraphSpaceAfter: 12 });
```

### Underline styles and highlight

Select words and open the **underline style** menu (the underlined **U** with a small arrow,
next to **U**): **Single**, **Double**, **Dotted**, **Dashed** or **Wavy**, or **No underline**
to take it off. To mark words like a highlighter pen, select them, click the **highlighter**
button and pick a colour; **No highlight** removes it. A highlight sits behind just those
words and follows their size, so a big word gets a taller mark. (To mark a whole text box, use **Text Highlight**
in Properties instead.) On a dark canvas the highlight is
shown as a darker tint, so the light text on it stays readable; exports use the real colour.

Both work in rich-text boxes and in shape labels, in both drawing styles. They export to SVG
(the highlight as a rectangle behind the words, a styled underline as a line drawn under them)
and to PowerPoint (`u="dbl"`, `dotted`, `dash`, `wavy`, and `a:highlight`), and come back when you
import that PowerPoint file. PowerPoint's heavier underline kinds import as the nearest of these.
The underline style and highlight menus are in the editor that opens on the canvas, not in the
expanded editor.

```
Y.createElement('richtext', 100, 100, 400, 80, { richText: [
  { text: 'important', underline: true, underlineStyle: 'wavy' },
  { text: ' and ' },
  { text: 'marked', highlight: '#fff3a3' },
] });
```

### Superscript, subscript and baseline shift

Select the characters and click **x²** (superscript) or **x₂** (subscript) on the editor's
toolbar; click again to undo it. They are drawn at 60% of the text's size, raised or lowered,
for formulas (E=mc², H₂O), footnote marks and ordinals.

To raise or lower words by any amount, select them and press <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>↑</kbd>
or <kbd>↓</kbd>: 2 px a press (add <kbd>Ctrl</kbd> for 10 px). Bringing the shift back to 0
removes it. A shift doesn't make the line taller, so a large one can reach into the line above or
below.

Both export to SVG. PowerPoint export keeps superscript and subscript; a baseline shift on its
own has no PowerPoint equivalent and exports unshifted.

```
Y.createElement('richtext', 100, 100, 300, 80, { text: 'E=mc2',
  richText: [{ text: 'E=mc' }, { text: '2', script: 'super' }] });
// a run raised 6 px: { text: 'up', baselineShift: 6 }  (negative lowers)
```

### Different sizes in the same text box

Select the words you want and pick a size from the **A<sub>A</sub>** button — one word of a headline can be 72 while the rest stay 32, in a single text object. It is a per-run setting, so bold, colour and font can differ across the same line too. Sizes are absolute px, matching the element's own *Font Size*.

**Default** (top of the size list) puts the selection back to the element's own size. Note that this writes that size onto the run explicitly rather than clearing it, so a run reset this way will not follow a later change to the element's base Font Size — reset it again, or retype it, if you change the base afterwards.

Lists survive export: PNG/JPG/PDF render through the canvas, and **SVG** now writes the bullet or number into the item's gutter with the same indent per level, so an exported list reads exactly like the one on canvas. **PowerPoint** export writes real bullets and numbering.

Lists opened from a PowerPoint file keep that deck's look — its bullet characters (▪ ➢ ✔ …), bullet colour and size, numbering style (a) · (iv) · A.), start number, indents and paragraph spacing — and new items you add with Enter continue in the same style. Lists you make in Yappy use the default • and 1. markers.

**Known limitations.** Outside a list, Tab still leaves the text box and commits. Lists are available on rich-text elements only; text typed inside a shape is plain.

## Install & offline (PWA)

Yappy is an installable web app: use your browser's **Install** action to add it to the desktop / home screen. After the first visit everything needed to run is cached, so Yappy **cold-loads and works fully offline** — drawing, design documents, templates, autosave, version history, and export. Online-only features (AI, stock photos, Google Fonts not yet used, Google Drive) resume when you're back on the network; display fonts you've already used are cached for offline reuse.

## Scripting (API) — quick reference

Everything above is scriptable from the global `window.Yappy` object. The snippets in each section run as-is in the browser console; this table collects the Design Studio methods in one place (all verified against `api.ts`).

```
const Y = window.Yappy;
Y.newDesign('instagram-post');           // new fixed-size doc
Y.addSlide();                            // add a page
Y.setPageSize(1280, 720);                // resize all pages
Y.magicResize('instagram-story');        // repurpose the whole doc
await Y.exportPageToPng(0, 2);           // export page 1 at 2×
```

| Area | Methods |
| --- | --- |
| Documents & pages | `newDesign(size?)`, `getPageSizePresets()`, `addSlide()`, `renameSlide(i, name)`, `setPageSize(w, h, all?, i?)`, `setPageOrientation(orientation, all?, i?)`, `setPageScale(i, scale)`, `togglePageTabs(show?)`, `magicResize(size)`, `exportPageToPng(i?, scale?)`, `getSocialTargets(i?)`, `listSocialTargets()`, `exportForPlatform(presetId, opts?)`, `openExportDialog(open?)`, `detachBackgroundImage(i?)` |
| Templates | `getTemplates(cat?)`, `searchTemplates(q)`, `applyTemplate(id)`, `saveAsTemplate(name, desc?)`, `deleteUserTemplate(id)` |
| Brand kit & fonts | `createBrandKit(opts?)`, `applyBrandKit(id, opts?)`, `applyFontPairing(id)` |
| Elements & photos | `toggleElementsPanel(show?)`, `importSvg(text, opts?)`, `searchStockPhotos(q)`, `insertStockPhoto(photo)` |
| Text effects | `getTextEffectPresets()`, `applyTextEffect(id, ids?)` |
| AI assists | `magicWrite(mode?)`, `generateImage(prompt)`, `generateDesign(brief, size?)`, `removeBackground(id?)`, `magicEditImage(instr)`, `expandImage(opts?)` |
| Version history | `snapshotVersion(label?)`, `listVersions()`, `restoreVersion(id)` |
| Charts | `insertChart(spec?, box?)`, `getChart(id)`, `updateChart(id, spec)`, `openChartData(id)` |
