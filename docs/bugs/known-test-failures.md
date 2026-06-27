# Known pre-existing test failures (triage backlog)

Surfaced by the first full-suite sweep after fixing the collection blocker
(2026-06-27). These are **pre-existing** — they fail on baseline too and are
unrelated to the recent effects/render/config work (they span DSL parsing, BPMN
defaults, slides, lens-flare, and renamed UI selectors). Cataloged here for a
focused triage pass; each needs a call on **stale-test vs. real app change**.

Run the suite self-hosting: `npx playwright test` (auto-starts Vite on :5173),
or target a running instance with `YAPPY_URL=http://localhost:5174 npx playwright test`.

| Spec | Failing assertion / cause | Likely class |
|---|---|---|
| `dsl.spec.ts` (7) | e.g. `result.errors[0].message` no longer contains `'JSON object'`; node/edge creation + frontmatter assertions | stale assertions (DSL output/messages evolved) — verify intended messages |
| `layer-background.spec.ts` (2) | `waitForSelector('.canvas-container')` times out — class renamed | **stale selector** (test-only fix) |
| `export_shortcut.spec.ts` (1) | `text=Export Animation` / `.export-modal` not found | **stale selector** (test-only fix) |
| `productivity-features.spec.ts` (1) | `button[title="Rectangle"]` not found — toolbar title changed | **stale selector** (test-only fix) |
| `hotkeys.spec.ts` (1) | `Shift+P` expected to select `'laser'` — binding may have changed | verify current hotkey |
| `slides.spec.ts` (1) | delete-slide `countAfter === countBefore - 1` fails | verify slide delete (could be real) |
| `bpmn.spec.ts` (1) | `bpmnPool` width expected `500` (×height `200`) — default size changed | verify intended default |
| `flare.spec.ts` (1) | lens-flare composition `hasLine && hasCircle` — generator output changed | verify intended flare parts |

**Fixed in this pass (were blocking / trivially correct):**
- `api.spec.ts`, `solid-block.spec.ts` — imported `../src/...` (wrong path) → `../frontend/src/...`. The bad import was a **collection error that aborted the entire suite**.
- `_mesh.spec.ts` — queried `canvas` before it mounted (null `getContext`); added `waitForSelector('canvas')`. Mesh renders correctly (4 distinct corners).
- `alignment.spec.ts`, `comprehensive-features.spec.ts` — stale button titles → driven via the public API; honour `YAPPY_URL`.

**Infra:** added `playwright.config.ts` (webServer auto-starts Vite on :5173 with
`reuseExistingServer`, and defaults `YAPPY_URL`) so the suite self-hosts. ~108 specs
still hardcode a port and ~83 honour `YAPPY_URL`; standardising them on `YAPPY_URL`
is the remaining infra cleanup.
