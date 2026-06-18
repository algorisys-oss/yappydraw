# Canvas (view) rotation — research & decision

**Date:** 2026-06-18
**Status:** Deferred (not implemented). This note preserves the architecture research so a future effort doesn't have to re-derive it.

## Decision

We evaluated adding **view rotation** (rotate the whole canvas, Procreate-style) and decided **not to build it** for now.

**Rationale**

- Rotation and infinite canvas are **orthogonal**. Infinite canvas solves *reach* (pan/zoom anywhere); rotation solves *wrist ergonomics* (turn the "paper" so a curve falls at a natural angle while sketching). Having infinite canvas does **not** make rotation redundant — but it also means rotation adds no navigation value.
- YappyDraw is primarily a **diagramming tool** (flowcharts, UML, wireframes, mindmaps), which is read/built **axis-aligned**. The only genuine beneficiary of view rotation is **freehand pen sketching on a tablet** — a secondary use case here.
- The cost is **lopsided**: input is cheap, but the DOM overlays are expensive to make rotation-correct (details below). Poor ROI for the benefit.

## What we learned about the architecture

### Cheap side — input & world-space logic

- **Single screen→world chokepoint:** `getWorldCoordinates()` in `frontend/src/components/canvas.tsx:444`
  (`(clientX - rect.left - panX) / scale`). Adding an inverse-rotation step here (un-rotate about the
  viewport center by `-θ` after subtracting pan, before dividing by scale) makes the entire input path correct.
- Because of that, these are **pure world-space and need no changes** once screen→world accounts for `θ`:
  - Hit-testing — `frontend/src/utils/hit-testing.ts` (already un-rotates by *per-element* `angle`)
  - Marquee / lasso select — `frontend/src/utils/tool-handlers/selection-handler.ts`
  - Object snapping — `frontend/src/utils/object-snapping.ts`
  - Connector routing — `frontend/src/utils/routing.ts`
  - Single-element resize/rotate handles (positions derive from world coords)
- **WASM bridges take only world coords** (hit-testing / snapping / geometry / routing) → **no WASM changes**.
- A few inline screen→world copies would also need the same inverse: `app.tsx` (drag-drop ~733, ~910),
  `utils/tool-handlers/canvas-event-handlers.ts` (~260), `components/status-bar.tsx` (~122),
  `components/minimap.tsx` (~136/~184).

### Render chokepoint

- The main view transform is a single block: `frontend/src/components/canvas.tsx:282-294`
  (`setTransform(1,0,0,1,0,0)` → `translate(panX,panY)` → `scale(scale,scale)`).
  Adding `ctx.rotate(θ)` here rotates **all canvas-rendered content** (shapes, ink, selection overlays,
  grid, slide boundaries) for free. Selection/handle rendering already uses `rotatePoint()` so it composes.

### Expensive side — DOM overlays (the real tax)

~20+ sites compute on-screen position manually as `world * scale + pan`. Difficulty to make rotation-aware:

| Overlay | File | Difficulty |
|---|---|---|
| Rich-text editing | `components/rich-text-editing-overlay.tsx` | Easy (already uses CSS transform; add `rotate()`) |
| Path editor | `components/path-editor-overlay.tsx` | Easy (SVG transform string; add `rotate()`) |
| Minimap viewport rect | `components/minimap.tsx` | Easy (canvas-drawn; transform before draw) |
| Scroll-back button | `components/scroll-back-button.tsx` | Easy (viewport-bounds visibility check) |
| Color-drop HUD | `components/color-drop-hud.tsx` | None (screen-space, follows finger) |
| Context menu | `components/context-menu.tsx` | None (screen-space, cursor-anchored) |
| Video overlay | `components/video-overlay.tsx` | Moderate (drag delta must **un-rotate**) |
| Quick toolbar | `components/quick-toolbar.tsx` | Moderate (rotate about anchor + collision logic) |
| **Text editing** | `components/text-editing-overlay.tsx` | **Hard** — UML section bounds and table-cell grids assume axis-aligned layout |

### ViewState changes if revisited

- Type: `frontend/src/types.ts:524` — `ViewState { scale, panX, panY }`. Add `rotation: number`.
- ~14 init/reset sites in `frontend/src/store/app-store.ts` need `rotation: 0`: the default state,
  `setViewState`, `zoomToFit`, `zoomToSelection`, `zoomToFitSlide`, slide `lastViewState` restore, and template loads.
- Reusable math already exists: `rotatePoint` / `unrotatePoint` in `frontend/src/utils/geometry.ts:177`.

## Recommended path *if* this is ever revisited

1. **Scope it to a tablet "sketch mode"**, not a global feature: rotate the canvas content (render chokepoint)
   + fix the input inverse (`getWorldCoordinates`). That alone gives correct drawing/selection/snapping.
2. **Defer or disable the hard DOM overlays while rotated** (especially text-editing on UML/tables) rather than
   making every overlay rotation-perfect on day one.
3. **First introduce a central transform helper** (e.g. `utils/viewport-transforms.ts` with
   `worldToScreen` / `screenToWorld`) and migrate the ~20 inlined `world*scale+pan` sites to it — the math is
   currently duplicated everywhere, which is what makes rotation risky. Centralizing is the prerequisite.
