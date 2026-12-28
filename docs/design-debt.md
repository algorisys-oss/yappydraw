# Design debt

Status: **TODO.** Recorded 2026-12-18, while planning real-time collaboration
(`docs/collaboration-technical-plan.md`, `docs/backend-plan.md`). Since 2026-12-25 the client plan
is active: items 5 and 7 are done and item 8 is partly done. The server plan is on hold.

Each item says where it is (checked against the code on 2026-12-18), what goes wrong, and
the direction of a fix. Line numbers drift, so search for the symbol if one has moved.
**Priority** is how much the item blocks collaboration and how likely it is to cause bugs
today. Items fixed by the collaboration plan's P0 phase are marked with a link to the section.

| # | Item | Priority | Fixed by |
|---|---|---|---|
| 1 | Undo copies the whole document | High | **Done** (2026-12-21, change-set engine) |
| 2 | Document collections listed three times | High | **Done** (2026-12-21, `store/history/registry.ts`) |
| 3 | Undo correctness rests on an unenforced rule | High | **Done** (2026-12-21, dev check, `shapes.ts`) |
| 4 | No single path for edits | High | Partly by §3.1; full fix open |
| 5 | Ids found by counting up | High | **Done** (2026-12-25, client tag; the scan cost remains) |
| 6 | `app-store.ts` is 12k lines | Medium | Open |
| 7 | Stacking order is array position | Medium | **Done** (2026-12-25, order keys beside the document) |
| 8 | Images inline as data URLs | Medium | Partly done (version history); collab plan §3.4 |
| 9 | Command transaction is one shared variable | Low | Open |

## Done (2026-12-21): items 1–3

Undo now stores change sets (`frontend/src/store/history/`):
- **Item 1.** A history entry holds only the records its step changed, before and after
  (`engine-diff.ts`). Measured on 5,000 shapes and 50 one-shape moves: the old engine's history
  grew the heap by 39–42 MB (about 760 KB a step), the new one by less than the measurement noise
  (`tests/history-memory.spec.ts`). Undo rewrites only the changed records, so identity-keyed
  caches keep everything else.
- **Item 2.** One registry (`registry.ts`) lists the undoable collections; a test reads
  `SlideDocument` and fails on a field that is neither registered nor in `NOT_UNDOABLE`.
- **Item 3.** Copy depth and compare depth are defined together (`shapes.ts`). Development builds
  report a record whose nested value was edited in place (a JSON fingerprint per record; the
  design's "freeze in dev" idea was dropped because Solid's `unwrap()` copies frozen values,
  which would itself change identities).
- The previous engine stays one call away for a release: `Yappy.setHistoryEngine('snapshot')`.
  A differential test runs seeded random scripts against both engines and requires identical
  documents, selections, stack lengths, labels and History panel rows after every operation.

## 1. Undo copies the whole document at every step

**Where:** `store/app-store.ts`: `pushToHistory`, `captureSnapshot`, `restoreSnapshot`,
`undo`, `redo` (≈ lines 1065–1290).

**Problem:** every history entry is a one-level copy of every record in the document.
5,000 elements × 50 entries = 250,000 record copies, even when each step moved one shape.
This is why depth is capped (`HISTORY_DEPTH_DEFAULT` 50, `HISTORY_DEPTH_MAX` 500).
Undo recreates every object, which re-renders and re-roughens the whole drawing. With more than
one user, restoring a snapshot would revert everyone else's edits.

**Direction:** store only the records a step changed, before and after. Full design in
`collaboration-technical-plan.md` §3.2.

## 2. Document collections are listed three times

**Where:** `HistorySnapshot`, `captureSnapshot` and `restoreSnapshot` in
`store/app-store.ts`. Each one names all 17 collections and singletons by hand.

**Problem:** a new collection missed in one of the three silently drops out of undo. There
is no test for it. Sync and a new document format would each add another list.

**Direction:** one collection registry (`read`, `write`, `idOf`, `clone`, `equal`) that
history, sync and serialisation all derive from, plus a test that fails when a
`SlideDocument` field is in none of them. See §3.2.3 of the collab plan.

## 3. Undo correctness rests on an unenforced rule

**Where:** the comment above `cloneAnimTimeline` / `captureSnapshot` in
`store/app-store.ts`.

**Problem:** snapshots are shallow (one level), which is correct only if nested values
(`points`, `fill`, `transition`, …) are always **replaced**, never edited in place.
Nothing enforces that. Two collections already break the rule, which is why
`cloneSlideForHistory` and `cloneAnimTimeline` copy one level deeper. A future edit that
changes a nested object in place breaks undo for that property, with no error, and is
noticed only when a user's undo "doesn't work".

**Direction:** define `clone` and `equal` per collection in the registry (item 2), to the same
depth. Add a dev-only check that freezes the nested values of history copies
(`Object.freeze` under `import.meta.env.DEV`), so an in-place edit throws in development
instead of corrupting history.

## 4. No single path for edits

**Where:** ~324 direct `setStore('elements', …)` calls across 50 files; 415
`pushToHistory()` calls across 56 files.

**Problem:** nothing in one place knows what changed, or why. Undo boundaries are wherever a
call site remembered to push. Validation, sync, autosave triggers and "what changed" all have
to be rebuilt by diffing after the fact. A missing push gives a step that undoes too much.
An extra push gives a no-op undo step.

**Direction:** short term, the collab plan diffs at the history boundary (§3.1) and does
not touch the call sites. Long term, route edits through a small set of store mutators, or
the command registry in `docs/command-registry-plan.md`, so that a change is a value that
can be logged, validated and sent. Migrate file by file; no big-bang rewrite.

## 5. New ids are found by counting up

**Where:** `generateId` in `utils/id-generator.ts`.

**Problem:** it scans every element for the highest `rect-N` and adds 1. The cost grows with
the document. Two tabs, two pasted batches or two users will produce the same id, and
everything keyed by id (connectors, groups, keyframes, selection) then points at the wrong
element.

**Direction:** keep the readable prefix and add a per-session client tag, or move element ids
to UUIDv7. That choice is an open question in the collab plan §3.3. Anything that parses ids
by pattern (DSL, `api.ts`, tests) has to be checked either way.

## 6. `store/app-store.ts` is 12,381 lines

**Problem:** state shape, history, selection, layers, slides, animation and hundreds of
actions all live in one module. It is hard to navigate and review, and it gives no
boundaries: anything can write anything.

**Direction:** split by domain (history, elements, layers, slides, animation, view state)
behind the same exports, one domain at a time, with the existing store tests as the safety
net. Do this after items 1–2, since the history code is the first thing to move out.

## 7. Stacking order is array position

**Done 2026-12-25:** `store/history/order-keys.ts` gives every record an order key, kept in a table
beside the document. The array is still what the app reads and writes. Undo stores the keys that
changed, not the id sequence. What follows is the original finding.

**Where:** element order in `store.elements`; reorder functions in `store/layer-order.ts`.

**Problem:** every reorder rewrites the array. Order cannot be expressed per element, so two
concurrent reorders (or an insert during a reorder) cannot be merged, and undo has to record
the whole id sequence.

**Direction:** a fractional index (`orderKey`) per record, with the array sorted from it.
Collab plan §3.3.

## 8. Images are stored inline as data URLs

**Partly done 2026-12-25:** version history stores each file once, by hash (`utils/doc-assets.ts`).
Autosave and the gallery still store files inline, on purpose (collab plan §3.4). What follows is
the original finding.

**Where:** `dataURL?: string` on elements (`types.ts`).

**Problem:** one photo can be megabytes inside the document. That copy goes through every
autosave, every version-history snapshot and every export, and a full document copy
(item 1) carries it too.

**Direction:** content-addressed assets (SHA-256) held in IndexedDB, with elements
referencing `asset:<hash>`. Inline on export so `.yappy` files stay self-contained. Collab plan
§3.4.

## 9. The command transaction is one shared variable

**Where:** `let txn` and `withCommandHistory` in `store/app-store.ts`.

**Problem:** its own comment says two overlapping async commands would share it. Today
nothing does that, and nothing stops it either. When it happens, two commands merge into one
undo step, or one command's rollback undoes the other's work.

**Direction:** reject (dev: throw; prod: log) a second async `withCommandHistory` while one
is open, until there is a real need for overlap.
