# Real-time collaboration: technical plan

Status: **draft, nothing built.** Written 2026-12-18.
Companion to `docs/collaboration-plan.md`, which holds the business and licence decisions
(D1–D3). This file covers the client side; the server is in `docs/backend-plan.md`. Where the two meet, `collaboration-plan.md` wins.

## 0. Where we start

**There is no production backend.** yappydraw.com is a static build (Hostinger). Everything
a user does lives in their browser: IndexedDB autosave, local version history, files they
save, and optionally their own Google Drive.

What does exist on the server side is local-only:

| Path | What it is | Ships? |
|---|---|---|
| `backend/server/index.ts` | Dev-only Node/Express file store: `/api/drawings` reads and writes `data/`. Used by `storage/file-system-storage.ts` and the examples page in `npm run dev`. | No. Stripped by `.ossignore`, not deployed. |
| `backend/mcp/` | Local stdio MCP server that lets AI agents read and write diagrams in `data/`. | No. Stripped by `.ossignore`. |

Neither is a starting point for collaboration. The dev server is Node and stays dev-only.
The collaboration server is a new **Rust + Axum** program in a new private repo (D2), planned
in `docs/backend-plan.md`.

## 1. Ground rules (carried over from D1–D3, plus the 2026-12-18 decision)

1. **Every client feature is free, on yappydraw.com and in the OSS build.** The collaboration
   client ships in the AGPL app. There is no licence key, feature flag or "Pro" build in the
   client.
2. **A subscription pays for our hosted server**: sync, share links, cloud storage of shared
   documents. Entitlement is checked **only on the server**. The client may read the
   server's answer to show a hint ("this server needs a subscription"), never to hide a
   feature.
3. **Self-hosting is free and complete.** The same server binary runs with
   `ENTITLEMENT=off`. Anyone who points the client at their own server gets everything.
4. **The server imports nothing from `frontend/src`, not even types (D2).** The wire
   protocol is a schema the server owns; the client re-declares it.
5. **Solo use must not get worse.** Offline, PWA, autosave and local files keep working with
   no account and no network. Collaboration is something you join, not a mode you are in.

## 2. What in the current client blocks collaboration

These are verified against the code and are the real work. The server is the easy part.

### 2.1 Undo restores the whole document
`store/app-store.ts`: `HistorySnapshot` (≈ line 989) is a copy of every document
collection. `pushToHistory` / `undo` / `redo` (≈ 1162–1264) swap the whole snapshot back in.
In a shared document that would **wipe out every edit other people made since your last
step**. Undo has to become "reverse my own changes", built from diffs.

### 2.2 Edits are not operations
There are ~324 `setStore('elements', …)` calls across 50 files. Nothing emits a stream of
"what changed". Rewriting those call sites into an op API is not realistic. Section 3.1
avoids it.

### 2.3 Element ids collide across clients
`utils/id-generator.ts` `generateId` produces readable sequential ids (`rect-1`, `rect-2`) by
scanning the store for the highest number. Two people drawing a rectangle at the same moment
both get `rect-7`. Ids must be unique across clients before any sync work.

### 2.4 Z-order is array position
Elements are drawn in array order. Two concurrent "bring to front" moves, or an insert while
someone else reorders, cannot be merged by position. An order key is needed (section 3.3).

### 2.5 Images are inline data URLs
`types.ts` `dataURL?: string` on image elements. One photo can be megabytes, and it would be
resent with every change to that element. Images need to move to content-addressed blobs.

### 2.6 No per-element version
Elements have `id` but no version counter, so there is no way to tell which of two edits is
newer.

## 3. Design

### 3.1 Sync model: per-element last-writer-wins, diffed at the history boundary

**Choice:** the document is a set of records keyed by id. A change is "this whole record is
now X" or "this record is deleted". Conflicts resolve per record: the server's order wins.

**Where changes come from:** `pushToHistory` already marks the end of every committed edit,
and `captureSnapshot` already copies the document. A new `sync/diff.ts` compares the previous
snapshot with the current one **by id** and emits `upsert` / `delete` changes. That gives a
change stream without touching the 324 call sites. Edits made under `withoutHistory` (bulk
operations) still end at a single `pushToHistory`, so they arrive as one batch.

Collections synced the same way: `elements`, `layers`, `slides`, `states`, `symbols`,
`artboards`, `graphicStyles`, `swatches`, `patterns`, `guides`, `dimensionAnnotations`,
`compositionTracks`, `tinyflyClips`, anim scenes. Singletons such as `gridSettings`,
`canvasBackgroundColor` and `docType` are one record each.

Every record gets `version` (incremented on each local change) and `versionNonce` (random,
used as the tie-breaker). The server assigns a global sequence number and is the authority.

**Why not a CRDT (Yjs or Automerge) for the whole document:** the store would have to be
rebuilt around a CRDT document, or mirrored into one through the same diff anyway. For
shapes on a canvas, element-level LWW is what users expect ("the last person to move it
wins"). Excalidraw's collaboration takes the same approach (`version` / `versionNonce`
per element, fractional indices for order).

**Known weakness:** two people editing the *same* element at the same moment lose one
edit. That matters for long text. Later option: per-property LWW for text-heavy elements,
or a Yjs text type only inside `richText`. Not in the first version.

### 3.2 Local undo
Each history entry stores the **diff it made** (before/after for each record it touched)
instead of a full snapshot. Undo applies the inverse for records whose current `version`
still matches what this client wrote. If someone else has since changed the record, skip it
and show a short toast ("1 change was not undone: edited by Asha"). Redo works the same way.

This ships **first, in solo mode**, with no server. It also cuts the memory cost of deep
history, which `HISTORY_DEPTH_DEFAULT` / `HISTORY_DEPTH_MAX` currently have to limit.

### 3.3 Ids and order
- **Ids:** keep the readable prefix and add a short per-session client tag:
  `rect-7.k3f`. `generateId` scans only ids with this client's tag. Existing documents keep
  their ids. **To check in P0:** anything that parses ids by pattern (the DSL, `api.ts`,
  `generateId` callers, tests) must accept the suffix.
- **Order:** each record gets a fractional index string (`orderKey`) inside its layer.
  The array stays the render order and is sorted from `orderKey` on load and on every remote
  change. Concurrent moves then both survive.

### 3.4 Assets
Images and fonts are uploaded once, stored by SHA-256, and referenced as `asset:<hash>`. The
element keeps its `dataURL` for solo and offline use. The server strips it on upload and
peers fetch the blob. Local saves and exports keep inlining data, so a `.yappy` file stays
self-contained.

### 3.5 Document format v5
`SlideDocument` is `version: 4` (`types/slide-types.ts`). v5 adds `version`,
`versionNonce` and `orderKey` to every record, plus the asset table. The migration in
`utils/migration.ts` fills the new fields. `DocumentTooNewError` already protects an older
build from overwriting a v5 document. Peers on mismatched builds are refused at handshake
with "reload to update", not left to corrupt the document.

## 4. Protocol

JSON over WebSocket. The full message table, limits and rejoin rules are in
`docs/backend-plan.md` §7. The server owns the schema (`protocol.schema.json`, generated
from its `protocol` crate). The client keeps its own copy in
`frontend/src/sync/protocol.ts`, and a client test checks sample messages against a
committed copy of the schema. Nothing is shared as code (D2).

What the client must do with it:
- Send one `changes` message per history step, and keep it in an outbox until `ack`.
- Apply `broadcast` messages through `withoutHistory`, so they never become local undo
  entries.
- On reconnect, send `hello` with the last `seq` and replay the unacked outbox.
- Send presence (cursor, selection, viewport) throttled, and never write it to the document.

## 5. Server

Planned in full in **`docs/backend-plan.md`**: Rust + Axum, Postgres, one actor task per
room, Google sign-in plus a dev-only login, a server-side entitlement hook that is off for
self-hosters, and milestones B0–B4 matched to the phases below. It runs on a local Ubuntu
machine first; production hosting is decided after measuring.

## 6. Client changes, by file

- `frontend/src/sync/` (new): `diff.ts`, `protocol.ts`, `connection.ts` (WebSocket,
  backoff, offline queue), `presence.ts`, `apply-remote.ts` (apply a broadcast without
  creating a local undo entry, through `withoutHistory`).
- `store/app-store.ts`: history entries become diffs (3.2); hook `pushToHistory` to emit
  changes when connected.
- `utils/id-generator.ts`: client tag (3.3).
- `utils/migration.ts`, `types/slide-types.ts`: format v5 (3.5).
- `storage/auto-save.ts`: a shared document autosaves to IndexedDB as a cache. The server
  copy is the truth, and the local copy covers offline. Cross-tab handling stays as it is.
- UI: a Share dialog, a peer avatar strip, remote cursors and selection outlines drawn on the
  overlay layer (not inside the document), and follow mode.
- `api.ts`, help docs, hotkeys and i18n are updated in the phase that makes each feature
  visible, as CLAUDE.md requires.
- **WASM parity:** derived geometry (hit-testing, routing, snapping) is computed locally from
  synced records and never sent over the wire, so `wasm/` needs no change.

## 7. Phases

Each phase ships on its own and leaves solo use unchanged.

| Phase | Delivers | Exit criteria |
|---|---|---|
| **P0 Client groundwork** (no server) | Diff-based local undo, unique ids, `orderKey`, format v5 + migration, asset hashing. | The full unit suite passes. A new test round-trips every collection through diff, apply and inverse to the same document. A memory comparison shows history is no larger than before. |
| **P1 Accounts + view-only link** | Server, OAuth, "Share → anyone with the link can view", read-only viewer. The `todo.md` Canva-parity item. | A link opens in a clean browser with no account. Revoking it works. Entitlement is enforced on our host and off on a self-hosted instance. |
| **P2 Presence** | Live cursors, selection highlights, follow mode. Everyone can *see* everyone; only the owner edits. | Two browsers show each other's cursor within 200 ms on the same network. Peers leave cleanly on tab close. |
| **P3 Co-editing** | `changes` / `broadcast`, conflict resolution, offline queue, rejoin. | A Playwright spec with two contexts and concurrent edits ends identical on both. Kill-and-rejoin loses nothing. Undo never reverts a peer's edit. |
| **P4 Comments, roles, teams** | Comment threads pinned to elements, can-view / can-comment / can-edit, link expiry and passwords. | Each role is checked **on the server**. |

P0 is worth doing even if nothing after it is ever built: smaller undo history, no id
collisions on paste between tabs.

## 8. Edge cases to design for

- **Offline:** changes queue in IndexedDB and replay on reconnect. A record rejected on
  replay is reported, never silently dropped.
- **Multi-tab:** two tabs of the same shared document are two peers. That is simpler than
  today's cross-tab autosave arbitration.
- **Version skew:** a peer on an older build is refused at `hello`, not left to drop fields
  it does not know. Unknown fields on a record must be preserved, never stripped, so an
  older client cannot erase a newer feature's data.
- **Large documents:** the snapshot on join is sent gzip-compressed and assets load lazily. Set
  a size ceiling and report it to the user instead of failing.
- **Animation, slides and symbols:** synced as records like everything else. Timeline
  scrubbing and playback position are presence, not document.
- **Text editing in progress:** a remote change to an element you are typing in waits
  until you leave the editor (Figma-style lock indicator in P3, not a hard lock).

## 9. Open questions

1. Is per-element LWW enough for text and tables, or does P3 need per-property LWW from the
   start? Decide after P2 with real use.
2. What terms apply to the server source given to founders (D3)? They must be written before
   the first invite.
3. Which hosting provider and region? Choose once P1 costs are measured.
4. Should share links for Drive-stored documents be a P1 stopgap (`todo.md` mentions one), or
   skipped in favour of the server?
5. Does the id client tag need to stay hidden from the DSL and the API, or can it show?
