# Test-failure triage (post-sweep)

Surfaced by the first full-suite sweep after fixing the collection blocker
(2026-06-27). Triaged by the rule **"is the current app behaviour the intended
one?"** — evidence order: git history / code intent → sibling passing tests →
product reasonableness — then fix the *wrong side* (test or app).

Run self-hosting: `npx playwright test` (auto-starts Vite on :5173 via
`playwright.config.ts`), or `YAPPY_URL=http://localhost:5174 npx playwright test`.

## ✅ FIXED — was a real bug (app, not test)

- **`slides.spec.ts` — `deleteSlide(index)` does not delete.** Reproduced via the
  API: `setDocType('slides')` → `addSlide()×2` (count 3) → `deleteSlide(1)` →
  count stays **3** (verified with waits; not a timing issue). `setActiveSlide`
  *does* run (activeSlideIndex updates), but `store.slides.length` is unchanged.
  Notably **`addSlide` works** with structurally identical code (`setStore("slides",
  newSlides)` + `setActiveSlide`), so it's a subtle store/reconcile interaction in
  the delete path. **Needs a focused, carefully-tested fix** (don't rush — it
  touches presentation-mode slide switching). **FIXED**: `setActiveSlide`'s "save the leaving slide" wrote `setStore("slides", staleIndex, …)` with an out-of-range index after the delete, re-extending the array. Now bounds-checked (`activeSlideIndex < slides.length`). All 13 `slides.spec` tests pass.

## ✅ Fixed (stale tests — app intentionally evolved)

- `api.spec.ts`, `solid-block.spec.ts` — imported `../src/...` → `../frontend/src/...`
  (a collection error that **aborted the whole suite**).
- `_mesh.spec.ts` — queried `canvas` before mount; added `waitForSelector`.
- `alignment.spec.ts`, `comprehensive-features.spec.ts` — stale button titles
  ("Distribute Horizontal", "Toggle Theme") → driven via public API; honour `YAPPY_URL`.
- `hotkeys.spec.ts` — laser moved to **Shift+P** (test used Alt+P).
- `bpmn.spec.ts` — pool default is now **600×300** (was 500×200; api.ts:458).
- `flare.spec.ts` — lens-flare rays now render as **`path`** (were `line`).

## ⬜ Remaining stale tests (test-only fixes; low risk)

- `layer-background.spec.ts` (×2) — `.canvas-container` selector renamed → the
  canvas wrapper is `.canvas-drop-zone` (or use the API).
- `export_shortcut.spec.ts` — stale `text=Export Animation` / `.export-modal`
  selectors → use the current export-dialog markup or the export API.
- `productivity-features.spec.ts` — `button[title="Rectangle"]` not found →
  current toolbar markup or `Yappy.setSelectedTool('rectangle')`.
- `dsl.spec.ts` (×7) — DSL error-message text reworded + output assertions drifted;
  update the expected strings to the current parser output (verify each is the
  intended message, not a real parser regression).

## Infra

`playwright.config.ts` added: webServer auto-starts Vite on :5173
(`reuseExistingServer`) and defaults `YAPPY_URL` so the suite self-hosts. ~108
specs still hardcode a port vs ~83 honour `YAPPY_URL`; standardising on `YAPPY_URL`
is the remaining infra cleanup.
