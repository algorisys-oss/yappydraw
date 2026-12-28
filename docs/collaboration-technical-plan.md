# Real-time collaboration: technical plan

Status: **Active for the peer-to-peer phases (P0, L1–L3). The hosted phases (P1–P4) stay on
hold.** Written 2026-12-18, revised 2026-12-25 for D4: free live sessions run peer-to-peer in the
host's browser, before any server exists. The design is in §5a and the order of work in §7.
Built so far: the undo rework (§3.2).
Companion to `docs/collaboration-plan.md`, which holds the business and licence decisions
(D1–D4). This file covers the client side; the server is in `docs/backend-plan.md`. Where the two meet, `collaboration-plan.md` wins.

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

### 3.2 Undo rework: from document snapshots to change sets

This is P0's largest item, and the riskiest client change in the whole plan. It ships first,
in solo mode, with no server, and with **no visible change in behaviour**. Users should
notice only that deep history uses less memory.

> **Status (2026-12-21): implemented** in `frontend/src/store/history/`, as the default engine,
> with the snapshot engine kept as a fallback for one release. Corrections to the design below,
> found while building it:
> - **The open step counts as an entry from the moment it opens.** Autosave
>   (`documentEditSignature`), the doodle dialog's Cancel and the timelapse recorder read a rising
>   `undoStackLength` as "an edit happened" right after a push. An entry that only appears when the
>   step closes would have delayed autosave of the last edit.
> - **Empty steps are kept** (exact parity; dropping them is a separate change).
> - **Drift.** Edits made while no step is open (code adjusting the document after an undo) are
>   folded into the two links that touch the current document: appended to the top undo entry
>   and prepended, reversed, to the top redo entry. Discarding a redo entry merges it into the
>   next one. This is what the snapshot engine did implicitly by restoring whole documents.
> - **Duplicate ids** (old documents) make that collection's change for the step whole.
> - **No freezing in dev** (Solid's `unwrap()` copies frozen values); a JSON-fingerprint check
>   instead.

#### 3.2.1 How undo works today

All of it is in `store/app-store.ts`, ≈ lines 989–1318:

- `HistorySnapshot` is a copy of every document collection: `elements`, `layers`, `slides`,
  `states`, `symbols`, `artboards`, `graphicStyles`, `swatches`, `patterns`,
  `compositionTracks`, `tinyflyClips`, `dimensionAnnotations`, `animTimeline`, `animScenes`,
  plus the single values `gridSettings`, `canvasBackgroundColor` and `docType`.
- `HistoryEntry` adds `label` (shown in the History panel) and `selection` (what was selected
  before the edit).
- `pushToHistory()` is called **before** an edit and stores `captureSnapshot()`, which is a
  one-level clone of everything. There are **415 calls in 56 files**.
- `undo()` / `redo()` store the current state on the other stack, then call
  `restoreSnapshot()`, which replaces every collection wholesale.
- `withoutHistory(fn)` turns pushes off for bulk edits. `withCommandHistory(label, fn)`
  collapses the pushes inside a command into one named entry and rolls the command back if it
  throws.
- Other helpers: `discardLastSnapshot()` (Cancel in live-edit dialogs), `jumpToHistory()` and
  `getHistoryEntries()` (History panel), and `undoStackLength` / `redoStackLength` in the
  store. Outside the store, `canvas.tsx` and `doodle-dialog.tsx` read those lengths.
- Depth is `HISTORY_DEPTH_DEFAULT` (50), within `HISTORY_DEPTH_MIN`–`HISTORY_DEPTH_MAX`
  (10–500).

**Why it has to change:**
1. **Collaboration.** Restoring a whole-document snapshot reverts every change since that
   point, including other people's. A shared document cannot use it.
2. **Memory.** Every entry copies every record. 5,000 elements × 50 entries is 250,000
   shallow copies, even when each step only moved one shape. That is why depth is capped.

#### 3.2.2 The new model

A history entry stores **only the records that the step changed**, with their state before
and after:

```ts
interface RecordChange {
    collection: CollectionKey;   // 'elements' | 'layers' | … | 'singletons'
    id: string;                  // record id (a fixed key for singletons)
    before: unknown | ABSENT;    // ABSENT = the step created it
    after: unknown | ABSENT;     // ABSENT = the step deleted it
}
interface OrderChange {          // one record's orderKey (§3.3)
    collection: CollectionKey;
    id: string;
    before: string | undefined;  // undefined = the record does not exist on that side
    after: string | undefined;
}
interface HistoryEntry {
    label: string | null;
    selectionBefore: string[];
    selectionAfter: string[];
    changes: RecordChange[];
    order: OrderChange[];
    elementCount: { before: number; after: number };   // for the History panel
}
```

**When a step starts and ends.** `pushToHistory()` keeps its signature and stays at all
415 call sites. Today it means "remember the state before this edit". From now on it means
**"close the previous step and open a new one"**:

1. The store keeps a **baseline**: the document as it was when the current step opened.
2. `pushToHistory()` first **closes** the open step. It diffs the baseline against the
   current document. If anything changed, it pushes one `HistoryEntry` with those changes.
   The baseline then moves to the current document. Only changed records are re-cloned, so
   the cost is the size of the change, not of the document.
3. It then opens a new step. It records `selectionBefore` and the label from the current
   `withCommandHistory`, if any.
4. `undo()`, `redo()`, `jumpToHistory()`, the end of `withCommandHistory`, autosave and (in
   P3) the sync outbox also close the open step first. So they always see a complete entry.

This keeps today's rule that a step is **everything between one push and the next**.
Edits made with no push of their own, such as changes inside `withoutHistory` or the
in-between moves of a drag, belong to the step that is open. That is exactly what today's
snapshots do.

**One difference:** a step that changes nothing creates no entry. Today, a
`pushToHistory()` followed by no edit leaves an entry that undoes to the same state, so the
user presses Ctrl+Z and nothing happens. Removing that is a fix, but it changes
`undoStackLength` arithmetic. Callers that compare lengths (`doodle-dialog.tsx`, the
`discardLastSnapshot` contract) must be checked (§3.2.6).

#### 3.2.3 One collection registry

Today the list of document collections is written out three times, in `HistorySnapshot`,
`captureSnapshot` and `restoreSnapshot`. Sync (§3.1) and format v5 (§3.5) would add more
copies. P0 replaces them with **one table** that everything reads:

```ts
interface CollectionSpec<T> {
    key: CollectionKey;
    read(): readonly T[];             // from the store
    write(next: T[]): void;           // the ONLY way history writes it back
    idOf(r: T): string;               // PropertyTrack: `${elementId}:${property}`
    clone(r: T): T;                   // the depth captureSnapshot uses today
    equal(a: T, b: T): boolean;       // compares to exactly the same depth as clone
}
```

- **`clone` and `equal` are defined side by side, to the same depth.** The long comment
  above `captureSnapshot` explains the invariant undo relies on. Solid's `setStore` merges
  top-level props in place, so records must be cloned. Nested arrays such as `points` are
  always replaced, never mutated, so sharing them is safe. `cloneSlideForHistory` and
  `cloneAnimTimeline` go one level deeper because those nested objects *are* merged in place.
  `equal` must follow the same rules. Reference equality is used where `clone` shares a
  value, and value equality where `clone` copies it. Otherwise the diff will miss edits (a
  silent undo failure) or report changes that did not happen (bloated entries).
- **`write` keeps the side effects today's restore has.** `animTimeline` goes through
  `setAnimTimeline` (it bumps the revision), and `animScenes` goes through `reconcile`, so
  removed keys disappear.
- **Singletons** (`gridSettings`, `canvasBackgroundColor`, `docType`, `animTimeline`) are
  one pseudo-collection with fixed ids. `animScenes` is a collection keyed by scene id.
- `HistorySnapshot`, `captureSnapshot` and `restoreSnapshot` are derived from the registry.
  The sync diff in §3.1 later uses the same registry, so a collection added to the document
  is either in undo **and** sync, or in neither. It is never in one only.

A unit test enumerates `SlideDocument`'s array fields and fails if any of them is missing
from the registry without an explicit "not undoable" entry (for example `guides`, which
history does not track today). This test catches a new collection that was never registered.

#### 3.2.4 Undo, redo and the History panel

**Undo:**
1. Close the open step.
2. Pop the top entry. For each `RecordChange`, write `before` (`ABSENT` means remove the
   record). For each `OrderChange`, restore the `before` sequence.
3. Restore `selectionBefore`, filtered through the existing `selectableAfterRestore`.
4. Push the entry onto the redo stack unchanged. It already holds `after`, so nothing needs
   to be captured.

**Redo** is the mirror image: write `after`, restore the `after` order, select
`selectionAfter`. Labels work as today.

**How changes are written back:**
- A changed record is written as a **new object**, never merged into the existing one.
  Identity-keyed caches depend on this. `WeakMap`s in `utils/shape-geometry.ts`,
  `utils/rough-cache.ts` and `utils/animation/frame-timeline-evaluator.ts` key on
  elements or their nested values. Today they invalidate because `restoreSnapshot`
  replaces every object. A merge would leave them serving the pre-undo shape.
- **Unchanged records keep their identity.** Today every undo recreates every object, which
  re-renders and re-roughens the whole drawing. Keeping identity makes undo cheaper.
- One collection write per collection touched. Use `batch()`, so effects run once.
- Undo of an in-place change does not alter any array length. So undo must call
  `bumpDirtyRevision()`, or autosave will not notice.

**`withCommandHistory` rollback:** if the command threw, close the step, apply its changes
in reverse, and discard the entry. This gives the same behaviour as today's pop-and-restore.

**`discardLastSnapshot()`:** unchanged contract, which is undo and then drop the redo entry.

**History panel:** `getHistoryEntries()` reads `elementCount` instead of
`snapshot.elements.length`. `jumpToHistory()` still loops `undo()`/`redo()`. The labels map
the same way: row *i* was produced by entry *i−1*.

#### 3.2.5 Collaboration (P3) on top of this

Nothing above needs a server. P3 adds three rules:
- **Remote changes move the baseline.** `apply-remote.ts` writes a peer's records to the store
  **and** to the baseline, inside `withoutHistory`. So the next close does not count them
  as a local edit. That is the whole of "undo only reverses my own changes".
- **Conflict check per record.** Before writing `before`, undo checks that the record still
  equals this entry's `after`. In P3 the check compares `version`, which is cheaper. In P0 it
  uses `equal`, which is always true in solo use. Records a peer has since changed are skipped.
  If any are skipped, a toast says so ("1 change was not undone: Asha edited it"). The rest
  of the step is still undone. Redo applies the same rule in reverse.
- **Undo becomes a normal local edit for sync:** the records it writes go out as an ordinary
  `changes` message, with new versions.
- `OrderChange` now holds one record's `orderKey` before and after, not the whole id sequence
  (§3.3), so undoing a move leaves the order of every other record alone.

Edge cases to settle in P3, not P0:
- Undoing the deletion of an element whose layer or group a peer has since deleted. The plan:
  restore it into the active layer and say so, rather than skip it silently.
- Undoing the creation of an element a peer has since edited. The plan: skip it, as any
  other conflict.

#### 3.2.6 Call sites that need checking (not rewriting)

The 415 `pushToHistory()` calls keep working without edits. These places depend on how the
history stacks behave, so each gets a look and a test:
- `components/doodle-dialog.tsx`: compares `undoStackLength` to a baseline. Check it against
  the "empty step leaves no entry" difference.
- `discardLastSnapshot()` callers (live-edit dialog Cancel): "the top entry is mine" checks.
- `components/canvas.tsx`: reads `undoStackLength` reactively.
- Everything that wraps work in `withoutHistory` (generators, bulk paste), so each still
  undoes as one step.
- The two `withCommandHistory` callers.

#### 3.2.7 Migration and rollback

1. **Registry first, no behaviour change:** rewrite `captureSnapshot` / `restoreSnapshot` on
   top of the registry. All existing tests must pass unchanged. Ship that on its own.
2. **New engine behind a switch:** a `historyEngine: 'snapshot' | 'diff'` setting, internal
   only and not in the UI, defaulting to `'snapshot'`. Both engines live side by side for one
   release cycle.
3. **Differential test (the main safety net):** a seeded random script of store operations
   runs against **both** engines: add, delete, move, recolour, group, reorder, add slide,
   edit symbol, keyframe edit, `withoutHistory` bulk, a `withCommandHistory` that throws,
   and random undo/redo/jump. After every step the two documents must be deep-equal, and so
   must the selections and stack lengths (allowing for the documented empty-step difference).
   It runs in `npm test`, with a fixed seed list plus one random seed printed on failure.
4. Default to `'diff'` for a release, then delete the snapshot engine.

#### 3.2.8 Tests and exit criteria

- The existing store suites pass unchanged (`history-depth.test.ts`, `app-store.test.ts`,
  `layer-reorder.test.ts` and the rest in `frontend/src/store/`).
- Differential test (§3.2.7) green over at least 200 seeds.
- Round trip: for every registered collection, apply a change, undo it, and get a deep-equal
  document. Redo it and get the edited document back.
- Cache identity: after undo of an element move, the element object is a new reference, and
  an unchanged element is the same reference.
- Autosave: undo of an in-place edit (a recolour) triggers a save.
- Memory: with 5,000 elements and 50 single-element moves, history holds at least 50× less
  than today. This is measured with a heap snapshot in Playwright, not estimated.
- Manual pass in the app: draw, drag, multi-select move, group/ungroup, text edit, slide
  reorder, animation keyframes, the doodle dialog, live-edit Cancel and History panel jumps,
  in both sketch and architectural styles.

**What P0 deliberately leaves alone:** the default history depth stays at 50. Raising it is
a one-line follow-up once the memory measurement is in.

### 3.3 Ids and order
- **Ids (built 2026-12-25, `utils/id-generator.ts`):** the readable prefix plus a short client
  tag, `rect-7.k3f`. The tag is random per page load and never stored, because duplicating a tab
  copies `sessionStorage`. The number counts past **every** client's ids, so numbers stay
  distinct in a document. Existing documents keep their ids. tinyfly clip ids carry the tag too.
  **For L1:** two of eight people share a tag about once in 1,200 sessions, so the host must
  check tags at `hello` and have the newcomer pick another (`setClientTag`) before any edit.
  Server-side ids (users, documents, links, client ids) are UUIDv7, but that is a separate
  choice (`backend-plan.md` §5). Element ids stay readable (decided 2026-12-25).
- **Order (built 2026-12-25, `store/history/order-keys.ts`):** each record has a fractional
  index string, its `orderKey`. Moving a shape changes that shape's key only, so concurrent
  moves both survive. Three choices differ from the first sketch:
  - **Keys live in a table beside the document, not on the records.** About 200 places write
    `store.elements`; none has to know about keys, and a copied or rebuilt element cannot carry
    a wrong one. The wire format already has `orderKey` beside `data` (`backend-plan.md` §5).
  - **The array is the truth locally.** `update()` compares ids at each history step and gives
    new keys to the fewest records that explain the new order. Never sort a loaded file by saved
    keys: an older build may have reordered the array and left the keys behind.
  - **One key across the whole list, not one per layer.** Layers still stack by `Layer.order`.
    That covers every history collection (slides, layers, swatches…) with the same code.

  **For L1/L2:** the host sends its keys with the snapshot, and a guest puts them in with
  `set()`. Sync keeps its own copy of the last sent table and compares it with `update()`. A
  remote change goes into both the document and the table, sorted with `compareByKey` (equal
  keys go by id). Two clients adding at the same spot do pick equal keys; the next `update()`
  repairs that, so let only the host send such repairs. `Layer.order` is still a number per
  layer: after a remote layer change, renumber it from the sorted list (`normalizedLayers`).

### 3.4 Assets
**Built 2026-12-25, `utils/doc-assets.ts`.** `detachAssets` takes every embedded file (a `data:`
URL of 2 KB or more, in any field) out of a document, names it by SHA-256 and leaves
`asset:<hash>`. `attachAssets` puts the files back exactly. References exist only where something
stores or sends both halves:
- **The live store, `.yappy` files and exports keep files inline.** In memory every copy of an
  element shares one string, so there is nothing to save, and a file must stay self-contained.
  So assets need **no document format change**.
- **Version history** stores each file once (`yappy:version-asset:<hash>`) for up to 15 versions.
- **Autosave and the gallery still store files inline.** They hold the main copy of someone's
  work, and an older build in another tab could not read references. Change them only with that
  solved.
- **For L1/L2:** the client detaches before sending, sends a file once per session, and attaches
  on arrival. A peer checks that received bytes match the hash. `crypto.subtle` needs https or
  localhost; without it `detachAssets` returns null.

### 3.5 Document format v5
`SlideDocument` is `version: 4` (`types/slide-types.ts`). v5 was to add
`version`, `versionNonce`, `orderKey` and an asset table. Two of those turned out not to need it:
the array already holds the order (§3.3) and files stay inline (§3.4). `version` and
`versionNonce` are left, and belong to a session rather than a file. **Decide at the start of L1
whether v5 is needed at all.** If it is, the migration in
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
room, email + password sign-in first (other providers later), a server-side entitlement hook that is off for
self-hosters, and milestones B0–B4 matched to the phases below. It runs on a local Ubuntu
machine first; production hosting is decided after measuring.

## 5a. Peer-to-peer live sessions (D4)

### Shape of it
- **Star, not mesh.** Each guest connects to the host only. The host's browser plays the
  server's part from §4: it assigns `seq`, sends `ack` / `reject` / `broadcast`, keeps a short
  change log and relays presence. One authority means the same last-writer-wins rule as the
  hosted server, and no peer-to-peer merge problem.
- **One protocol, two transports.** The sync code talks to a `Transport` interface.
  `WebRtcTransport` comes first; `WebSocketTransport` (hosted) comes later. No sync code may
  know which one it is using. `hello` carries a room proof here instead of an account token.
- **Limit: 8 people**, host included. The host uploads every change to every guest.

### Connecting
- **Library: try Trystero first** (MIT, 0.27.0 on 2026-12-25). It does the handshake over
  public Nostr, MQTT or BitTorrent relays. L1 starts with a spike that checks: bundle size
  (lazy-loaded, nothing added for solo users), whether a star is possible when it connects
  every peer to every other, relay failover, and custom relay and TURN settings. If it cannot
  do a star, write a small signalling client instead.
- **Several relays at once.** On 2026-12-25 one of the three public MQTT brokers InkStudio uses
  (`test.mosquitto.org`) refused a connection, so no single relay may be required.
- **Settings:** own relay URLs and own TURN server, for people on strict networks.
- **Failure is explained:** after a timeout, say the network blocked the connection and what to
  try. Never leave a spinner.

### Invite link and security
- The link is `https://yappydraw.com/#…` with a room id and a random secret (128 bits or more)
  in the **fragment**, which browsers do not send to the web host. It must fit the app's
  existing hash routes (`navigation.ts`, `index.tsx`). Clear it from the address bar after
  joining.
- The secret encrypts the handshake and never reaches a relay. Set it as the Trystero password:
  the default key is derived from the app and room ids alone.
- **View-only and edit use different secrets.** The host decides each guest's role and drops
  `changes` from a viewer. Hiding the tools in the guest's UI is not enforcement.
- The host can remove a guest and can end the session. Ending it, or resetting the link, makes
  a new secret.
- **Peers are untrusted.** Check message size, rate, ids and record shape before applying
  anything. Imported SVG, HTML and links from a peer go through the same sanitising as a file
  from a stranger.

### Session life
- **Host leaves:** guests see "The host left", keep the last state read-only, and can save it as
  their own drawing if the host allowed copies. No automatic new host in the first version.
- **Host reloads or crashes:** autosave restores the document, and the room is kept in
  `sessionStorage` so the host can resume it. Guests retry for a while, then rejoin with a full
  snapshot, because the change log is gone.
- **Host's tab in the background:** browsers slow timers there and phones may suspend the tab.
  Drive the host from incoming messages, not timers, and warn before hosting on a phone.
- **A guest's own work is safe:** joining opens the session beside their current document and
  never replaces their autosave.

### Live timing
§3.1 emits changes when a history step closes, but a step closes only at the **next** push or
undo. Peers would always be one edit behind. Sync therefore keeps **its own baseline** over the
same registry, and diffs shortly after the document stops changing, and at least a few times a
second during a drag. Undo steps are not affected.

### Desktop app
On Linux the desktop app uses WebKitGTK, where WebRTC is off by default (`enable-webrtc`,
2.38+). Until that is checked, detect a missing `RTCPeerConnection` and say sessions need the
browser version.

## 6. Client changes, by file

- `frontend/src/sync/` (new): `diff.ts`, `protocol.ts`, `transport.ts` (the interface),
  `webrtc-transport.ts`, `host.ts` (the host's authority role, §5a), `connection.ts` (later:
  WebSocket, backoff, offline queue), `presence.ts`, `apply-remote.ts` (apply a broadcast without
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

Each phase ships on its own and leaves solo use unchanged. **Order: P0 → L1 → L2 → L3.** The hosted
phases P1–P4 keep their names (`backend-plan.md` refers to them) and stay on hold.

### Now: groundwork and peer-to-peer

| Phase | Delivers | Exit criteria |
|---|---|---|
| **P0 Client groundwork** | Done: diff-based undo (§3.2), unique ids and `orderKey` (§3.3), asset hashing (§3.4). Left: decide whether format v5 is needed (§3.5). | The full unit suite passes. Two stores creating shapes at the same time never share an id. v4 files open, look identical and keep their ids and order. A test round-trips every collection through diff, apply and inverse. |
| **L1 View-only live session** | Transport spike, Share dialog, invite link, guests see the host's canvas live, names and cursors, follow the host's view and slides. | Two browsers on **different networks** connect through public relays, and still do with one relay blocked. A guest's `changes` are refused by the host. A failed connection explains itself. Host reload resumes the session. |
| **L2 Co-editing** | Edit links, `changes` / `ack` / `broadcast`, undo of own changes only (§3.2.5), selection highlights, remove a guest, up to 8 people. | A Playwright spec with one host and two guests making concurrent edits ends identical on all three. Drop-and-rejoin loses no accepted edit. Undo never reverts a peer's edit. |
| **L3 Reliability** (only if L1/L2 use shows the need) | TURN through a small credential function, our own handshake relay. | A guest behind a network that blocks direct connections can join. |

L3 is the first phase that needs an account with a provider. Cloudflare TURN lists 1,000 GB a month
free (checked 2026-12-25); check again before relying on it. We collect no telemetry, so the need is judged
from user reports.

### Later: hosted server (on hold)

P2 and P3 mostly become "the L1/L2 features over `WebSocketTransport`".

| Phase | Delivers | Exit criteria |
|---|---|---|
| **P1 Accounts + view-only link** | Server, email + password accounts, "Share → anyone with the link can view", read-only viewer. The `todo.md` Canva-parity item. | A link opens in a clean browser with no account. Revoking it works. Entitlement is enforced on our host and off on a self-hosted instance. |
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
3. Hosted phases only: which hosting provider and region? Choose once P1 costs are measured.
4. Should share links for Drive-stored documents be a P1 stopgap (`todo.md` mentions one), or
   skipped in favour of the server?
5. ~~Id format.~~ Decided 2026-12-25: readable with a visible client tag, not UUIDv7 (§3.3).
6. L1: does Trystero support a host-and-guests star, or do we write the signalling client?
7. L2: should the host be able to hand the session to a guest before leaving?
