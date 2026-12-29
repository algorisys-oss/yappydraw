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

## Shift, Alt, Ctrl and long-press

- Hold Shift on the touch bar and draw a rectangle with the other hand, then with the Pencil: a square.
- Tap Shift (it turns blue) and tap three objects: all are selected. Tap Shift again.
- Pinch with Shift held, lift the two fingers, then draw: it draws.
- Hold a page tab, a page in the list and a layer row: each menu opens and stays open after you lift.
- Hold and then drag a page tab: note whether it opens the menu, starts a drag, or both.

## Layout

- Turn the iPad with Properties open: in portrait the page list gives way, in landscape it returns.
- Open a split view and drag the divider: nothing is zoomed out or off the screen.
- Tap a number field low in Properties: it stays visible above the keyboard, and the page is back in
  place after the keyboard closes. Then type into a text object near the bottom of the canvas.
- Share > Add to Home Screen: the icon and the name "Yappy", full screen, nothing under the home bar.

## Pencil

- Settings > Only Pencil draws. With the brush: a finger moves the canvas, the Pencil draws, and a hand
  resting on the screen while the Pencil draws moves nothing. With Select, a finger still selects.
- Hold the Pencil just above the screen with the brush, marker and eraser: a ring follows the tip at the
  right size, and goes when the Pencil touches or leaves. (Needs an iPad and Pencil that support hover.)
