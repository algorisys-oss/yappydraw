# Test-failure triage (post-sweep) — RESOLVED + remaining

Full-suite sweep after fixing the collection blocker (2026-06-27). Triaged by
**"is the current app behaviour the intended one?"** — fix the *wrong side*.

Run self-hosting: `npx playwright test` (auto-starts Vite on :5173 via
`playwright.config.ts`).

## ✅ FIXED — real app bug

- **`deleteSlide(index)` didn't delete** a non-active slide below the active one.
  `setActiveSlide` (called inside deleteSlide's batch with the stale
  `activeSlideIndex`) saved the leaving slide via `setStore("slides", staleIndex,
  …)` with an out-of-range index, re-extending the array. Bounds-checked the save.
  `slides.spec.ts` 13/13. (v0.5.1)

## ✅ FIXED — stale tests (app intentionally evolved)

- `api.spec.ts`, `solid-block.spec.ts` — `../src/...` → `../frontend/src/...`
  (collection error that aborted the whole suite).
- `_mesh.spec.ts` — added `waitForSelector('canvas')`.
- `alignment.spec.ts`, `comprehensive-features.spec.ts` — stale button titles →
  public API; honour `YAPPY_URL`.
- `hotkeys.spec.ts` — laser is `Shift+P`. `bpmn.spec.ts` — pool default `600×300`.
  `flare.spec.ts` — rays render as `path`.
- `dsl.spec.ts` — 5 of 7: `nodeIdMap`/`edgeIdMap` are **Maps** (serialize to `{}`
  across `page.evaluate`) → compute `.size` inside the evaluate; and `end` is a
  **reserved word** in the YSL text parser (like Mermaid) → renamed test nodes.

## ⚠️ Needs a PRODUCT decision (left red on purpose — don't mask)

- **`dsl.spec.ts:108`** — `parseDSL('[1,2,3]')` now **succeeds** (non-object JSON
  falls back to the text parser). Should the parser reject input that parses as
  JSON-but-not-a-diagram-object, instead of falling back to text?
- **`dsl.spec.ts:419`** — `importDSL('not valid json')` returns an **empty result**
  (`{elementCount:0,…}`), not `null`. Should import return `null` on parse failure?

  Both are DSL parser-contract calls (robustness vs. lenient text fallback). The
  DSL is a strategic surface (see `docs/strategy.md`); worth a deliberate choice.

## ⬜ Remaining — deeply selector-rotted UI tests (low value)

`layer-background.spec.ts`, `export_shortcut.spec.ts`, `productivity-features.spec.ts`
each chain several stale UI selectors (`.layer-panel` → `.layer-panel-header`,
`text=Export Animation`, `button[title="Rectangle"]` in a flyout, etc.). The
underlying features work; the tests need a per-selector rewrite (or convert the
intent to the public API). Recommend a dedicated UI-test refresh rather than
piecemeal patching. (`layer-background` already had its `.canvas-container` wait
fixed to `canvas`.)

## Infra
`playwright.config.ts` self-hosts the suite. ~108 specs still hardcode a port vs
~83 honour `YAPPY_URL`; standardising on `YAPPY_URL` is the remaining cleanup.
