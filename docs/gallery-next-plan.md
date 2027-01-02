# My Drawings: what is left

Status (2027-01-02): parts 1 and 2 were released in v0.8.357, part 3 in v0.8.360.

## What exists (v0.8.346, v0.8.347)

My Drawings is a full page over the editor with search, sorting, open, rename, duplicate and delete.
Every drawing is kept by itself. The app opens on the last drawing, as decided on 2026-12-29.

## Measured

Dev build, headless Chromium, 1440 x 900, one 17 kB preview per drawing (`temp/gallery-perf.mjs`).

| Drawings | Index size | Open | Longest block while opening | Write the index |
|---|---|---|---|---|
| 50 | 0.9 MB | 118 ms | none over 50 ms | 6 ms |
| 300 | 5.3 MB | 367 ms | 121 ms | 42 ms |
| 1,000 | 17.6 MB | 1,011 ms | 419 ms | 62 ms |

Search takes 10 to 34 ms. Timings are from one run on a busy machine, so read them as sizes, not exact values.

Cause: every preview is stored inside the one index. Opening the page loads them all and builds every
card. While you draw, the whole index is also written again, up to once every 10 seconds. Part of that
write runs on the main thread.

After part 1, measured the same way, previews showing:

| Drawings | Index size | Open | Longest block while opening | Write the index |
|---|---|---|---|---|
| 50 | under 0.1 MB | 156 ms | none over 50 ms | 1 ms |
| 300 | 0.1 MB | 166 ms | none over 50 ms | 4 ms |
| 1,000 | 0.2 MB | 142 ms | none over 50 ms | 4 ms |

## 1. Speed (done)

- Store each preview under its own key. The index keeps names, dates and counts only.
- Load a preview when its card comes near the screen. Build cards in batches.
- Move old previews out of the index once, in the background. Until then, read them from the index.
  Write a preview to its new key before taking it out of the index, so a stop half-way loses nothing.
- `Yappy.listDrawings()` returns `thumb` today. Scripts may use it, so it must still return it.
- Target: 1,000 drawings open in under 200 ms, no block over 50 ms, index write under 5 ms.

## 2. Safety (done)

- Deleted drawings go to a bin for 30 days, with Restore and Delete forever. Delete used to be final.
- "Back up all" saves every drawing to one zip file, and the same file can be restored. Browsers can
  clear this storage, and each drawing had to be exported by hand.
- Restore adds copies. It never replaces a drawing.

## 3. Organising (done)

- Select several drawings to delete, back up or move.
- Folders, and folders in folders (asked for on 2027-01-02; the plan was one level). A drawing is in one folder or none. Search covers all folders.
- Which drawing is where is one small record of its own, so moving writes only that, and saves while you draw cost nothing more.

## Checks

- Browser tests: old index moved over, stopped half-way, two tabs open, delete and restore, back up and
  restore, 1,000 drawings.
- The two existing gallery specs stay green. Workspace help page, `api.ts` and hotkeys updated.

## Not included

Opening the app on the gallery (decided against), sync between devices.
