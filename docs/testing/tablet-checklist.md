# Tablet checklist (run by hand on a real device)

`tests/touch-gestures.spec.ts` drives fingers in Chromium. It cannot show how Safari or an Apple
Pencil behaves, so run this on an iPad before a release that changes touch. About five minutes.
Write down the iPad model, iPadOS version and what happened instead.

Draw three shapes first.

| # | Do this | Expect |
|---|---|---|
| 1 | With Ink Brush, then Rectangle, then Select: tap with two fingers | The last change is undone. No mark is left |
| 2 | Tap with three fingers | It comes back |
| 3 | Hold two fingers still | It keeps undoing |
| 4 | Start a pinch with one finger on a shape | The view zooms. The shape does not move |
| 5 | Drag a shape for a second, then add a finger and lift | The shape stays where you dragged it |
| 6 | Pen tool: tap three points, tap with two fingers, tap a new point | The last point goes; the path goes on |
| 7 | Rest your palm and draw with the Pencil, quickly, ten strokes | Ten strokes, no palm marks |
| 8 | Pinch with your fingers while the Pencil is lifted | The view zooms, nothing is drawn |
| 9 | Mid-stroke, swipe in from the screen edge | No stray mark, and undo still works |
| 10 | Turn the iPad to portrait and back | Toolbar and panels stay on screen |

## Touch bar and panels

- The touch bar is at the right of the canvas. Each button works; dragging the dots moves the bar.
- Reload: the bar is where you left it. Turn the iPad: it stays on screen.
- Two-finger tap over the Layers panel and the timeline undoes. Scrolling them does not.
- Swipe a layer row left: Lock, Duplicate and Delete appear and work.
