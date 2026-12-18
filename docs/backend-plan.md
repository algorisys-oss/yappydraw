# Backend plan: collaboration server (Rust + Axum)

Status: **draft, nothing built.** Written 2026-12-18.

Related docs:
- `docs/collaboration-plan.md`: business and licence decisions (D1–D3). It wins on any conflict.
- `docs/collaboration-technical-plan.md`: the client side (sync model, undo, ids, phases P0–P4).

This doc covers the server: what it is, how it is built, and how to run it on a local Ubuntu
machine before any hosting decision.

## 1. Scope

**In scope:**
- Accounts and sign-in (Google, plus a dev-only login).
- Shared documents: create one from a local drawing, store its snapshots and change log.
- View-only share links.
- Real-time rooms: presence (cursors, selection, viewport) and co-editing.

**Not in scope yet:**
- Billing and subscriptions. Only an entitlement hook exists (section 9).
- A document dashboard, teams, workspaces and roles beyond owner/editor/viewer.
- Email/password login, and GitHub login (see open questions).
- Production hosting. Section 12 gives an outline only.

**Starting point:** there is no production backend today. `backend/server/index.ts` is a
dev-only Node/Express file store, and `backend/mcp` is a local MCP server. `.ossignore`
strips both from the OSS mirror. The new server does not grow out of either, and both stay
as they are.

## 2. Ground rules

1. **Separate program, private repo (D2).** The server imports nothing from
   `frontend/src`, not even types. It talks to the client only through the wire protocol.
2. **Records are opaque.** The server checks a record's envelope (section 5) and never
   parses shapes, styles or text. This keeps D2 true by construction, and it means a new
   shape type never needs a server change.
3. **Every client feature is free (D1).** Entitlement is checked on the server, and only
   for using *our* hosted server. A self-hosted server runs with entitlement off and gives
   everything.
4. **The server is the authority** for order (sequence numbers), membership and roles. The
   client is the authority for nothing that another user depends on.

## 3. Repository and stack

**Location:** a new private repo. Locally it is a sibling directory,
`../yappydraw-server`, with its own `git init`. A GitHub remote is added only when Rajesh
asks for one.

**Layout (Cargo workspace):**

```
yappydraw-server/
  Cargo.toml                 workspace
  crates/
    protocol/                serde wire types; exports protocol.schema.json (schemars)
    server/                  the binary
      src/
        main.rs              config, tracing, router, graceful shutdown
        config.rs            env parsing and validation
        http/                REST handlers (auth, me, docs, links, healthz)
        ws/                  upgrade, connection task, message codec
        rooms/               room actor, registry, compaction
        auth/                OAuth, JWT, refresh tokens, dev login
        db/                  sqlx queries
        assets/              AssetStore trait + local-disk implementation
        entitlement.rs       EntitlementPolicy trait
  migrations/                sqlx migrations
  docker-compose.yml         Postgres for local development
  .env.example
  tests/                     integration tests (multi-peer WS client)
```

**Stack:**
- Rust stable (1.100 on the dev machine), `tokio`, `axum` (HTTP + built-in WebSocket),
  `tower-http` (CORS, tracing, body limits), `sqlx` (Postgres, compile-time-checked
  queries, migrations), `serde` / `serde_json`, `schemars`, `tracing`, `flate2` for
  snapshot compression, plus an OAuth client and a JWT crate.
- **Versions are pinned when the project is scaffolded, checked against crates.io at that
  time.** This doc deliberately names no versions. Axum's API has changed between minor
  releases, so examples are written against the version actually pinned.

**The protocol crate and the client:** `crates/protocol` defines every message as a Rust
type and generates `protocol.schema.json`. The client keeps its own TypeScript copy in
`frontend/src/sync/protocol.ts`. A client unit test validates sample messages against a
copy of the schema committed in the client repo. So the two sides agree through a published
document, not through shared code (D2).

## 4. Process model

One tokio process.

- **Room actor:** one tokio task per open document. It owns the room's current records
  (`HashMap<(collection, id), Record>`), the connected peers, the head sequence number and the
  count of changes since the last snapshot. Everything reaches it through an `mpsc` inbox, so
  room state has a single owner and needs no locks.
- **Registry:** `doc_id → RoomHandle` (the inbox sender). The first connection loads the room
  from the latest snapshot plus later changes. When the last peer leaves, the room waits an
  idle period (default 2 minutes), writes a snapshot if needed and exits.
- **Connection task:** one per WebSocket. It reads frames, enforces size and rate limits,
  decodes messages, forwards them to the room, and writes outgoing messages from a bounded
  per-peer queue. A peer whose queue fills (a slow client) is disconnected, not allowed to
  stall the room. It will rejoin with its last `seq`.
- **Single-node only.** Running several server instances would need rooms pinned to one node
  (sticky routing or a lookup table). That is deferred until one machine is not enough.

## 5. Data model (Postgres)

| Table | Columns (main) | Notes |
|---|---|---|
| `users` | `id uuid`, `display_name`, `avatar_url`, `created_at` | |
| `identities` | `provider`, `subject`, `user_id`, `email` | Unique `(provider, subject)`. One user can have several identities later. |
| `refresh_tokens` | `id`, `user_id`, `token_hash`, `expires_at`, `revoked_at`, `replaced_by` | Only the hash is stored. Rotated on every use. Reuse of a rotated token revokes the whole chain. |
| `documents` | `id uuid`, `owner_id`, `title`, `format_version`, `head_seq bigint`, `created_at`, `updated_at` | `format_version` is the client's `SlideDocument` version (5 once P0 ships). |
| `doc_members` | `doc_id`, `user_id`, `role` (`owner`/`editor`/`viewer`) | |
| `doc_changes` | `doc_id`, `seq bigint`, `user_id`, `client_id`, `records jsonb`, `created_at` | Primary key `(doc_id, seq)`. Append-only. Pruned after a snapshot covers it, keeping a short tail. |
| `doc_snapshots` | `doc_id`, `seq`, `body bytea` (gzip JSON), `created_at` | The latest few are kept. |
| `share_links` | `id`, `doc_id`, `token_hash`, `role` (`viewer` only, for now), `expires_at`, `revoked_at` | |
| `assets` | `hash` (SHA-256), `size`, `mime`, `created_at`; `doc_assets(doc_id, hash)` | Content-addressed, deduplicated across documents. |

**Record envelope** (the only part the server reads):

```json
{ "collection": "elements", "id": "rect-7.k3f", "version": 12,
  "versionNonce": 918273, "deleted": false, "orderKey": "a1V", "data": { … } }
```

`data` is stored and forwarded untouched. Validation covers: a known `collection` name, an
`id` length limit, `version` as a positive integer, and a per-record size limit (default
256 KB, since images are assets and not inline data).

**Assets:** an `AssetStore` trait with `put(hash, bytes)` / `get(hash)`. Local disk under
`ASSET_DIR` is the first implementation. An S3-compatible store comes later. Uploads are
checked: the hash must match the bytes, the mime type must be on an allow-list, and there is
a size limit.

## 6. Sync rules

- **Order:** the room gives every accepted `changes` message the next `seq`. All peers apply
  changes in `seq` order.
- **Conflicts:** last arrival wins per record. A record's server copy is replaced whole.
  The client's `version` is not used to reject changes. The client uses it to decide whether
  its own undo still applies (`collaboration-technical-plan.md` §3.2).
- **Durability:** a change is written to `doc_changes` **before** it is acked and
  broadcast. If the write fails, the sender gets `reject` and nobody sees the change.
  To keep this fast under bursts, the room batches the inserts of changes that arrive
  within a few milliseconds into one transaction.
- **Compaction:** after every N changes (default 500), or when the room goes idle, the room
  writes a snapshot of all records at `head_seq` and prunes older changes.
- **Rejoin:** `hello` carries the client's last `seq`. If the change log still covers the
  gap, the server sends those changes. Otherwise it sends a full snapshot.

## 7. Wire protocol

JSON text frames over WebSocket. Every message has a `type` field. The protocol version is
checked in `hello`.

| Message | Direction | Purpose |
|---|---|---|
| `hello {protocol, docFormat, token, doc, lastSeq?, clientId}` | C→S | Join a room. The token is here, **never in the URL** (URLs end up in logs). |
| `welcome {seq, snapshot \| changes, role, peers, you}` | S→C | Full state or the missing changes, your role, who is here. |
| `changes {clientSeq, records[]}` | C→S | One history step from this client. |
| `ack {clientSeq, seq}` | S→C | Accepted, with its server order. |
| `reject {clientSeq, code, message}` | S→C | Not accepted: `forbidden`, `too_large`, `invalid`, `rate_limited`, `storage_error`. |
| `broadcast {seq, from, records[]}` | S→C | Someone else's accepted step. |
| `presence {cursor?, selection?, viewport?, editing?}` | C→S | Ephemeral. Never stored. |
| `peer {id, name, color, presence}` / `peer_left {id}` | S→C | Presence relay, throttled. |
| `error {code, message}` | S→C | Connection-level error, then close: `protocol_mismatch`, `doc_format_too_new`, `unauthorized`, `entitlement_required`, `not_found`. |
| `ping` / `pong` | both | Keepalive every 25 s. |

**Limits (all configurable):** max frame size 1 MB; max peers per room 50; presence relayed
at most 15 times per second per peer; at most 30 `changes` messages per second per client,
with a short burst allowance; the `welcome` snapshot is sent gzip-compressed if large.

## 8. Accounts and authentication

**Google sign-in (OAuth 2.0 code flow + PKCE, run by the server):**
1. The client opens a popup to `GET /auth/google/start`. The server creates `state` and the
   PKCE verifier, keeps them in a short-lived signed cookie on the API host, and redirects to
   Google.
2. Google redirects to `GET /auth/google/callback`. The server checks `state`, exchanges the
   code, reads the ID token's `sub` and email, and finds or creates the user.
3. The server returns a tiny page that `postMessage`s the tokens to the opener window, with
   the target origin set to the configured client origin, and closes. This is the same popup
   pattern the client already uses for Google Drive
   (`storage/cloud/providers/google-drive-auth.ts` with `frontend/public/oauth-callback.html`).
   It avoids cross-site cookies between yappydraw.com and the API host, which browsers
   increasingly block.

Requested scopes are `openid email profile` only. Drive access stays a separate,
client-side permission.

**Tokens:**
- **Access token:** a signed JWT, valid for 15 minutes, with claims `sub` (user id), `name`
  and `plan` (always `free` until billing exists). It is held in memory by the client and sent
  in the WS `hello` and as `Authorization: Bearer` on REST calls.
- **Refresh token:** opaque, random, valid for 30 days, stored only as a hash, and rotated
  on each `POST /auth/refresh`. The client keeps it in IndexedDB. Reuse of an old refresh
  token revokes the whole chain (a sign of theft).
- A connection whose access token expires stays open. The token is checked at `hello`, and
  role changes are pushed by the server.

**Dev login:** `DEV_AUTH=1` enables `GET /auth/dev?name=Asha`, which signs in a local user
with no Google account, so two browsers can test together. **The server refuses to start if
`DEV_AUTH=1` and `PUBLIC_URL` is not a localhost URL.**

## 9. Entitlement

```rust
trait EntitlementPolicy {
    fn can_create_shared_doc(&self, user: &User) -> Result<(), Denied>;
    fn can_join(&self, user: &User, doc: &Document) -> Result<(), Denied>;
}
```

- `Off`: always allows. This is the only implementation built now, and it is the default
  for self-hosters (`ENTITLEMENT=off`).
- `Hosted`: written later, alongside billing. It reads the user's plan and founder discount
  from the database (D1: the discount is a property of the member, not a promotion).
- The client never enforces anything. On `entitlement_required` it shows a message saying
  this *server* needs a subscription, and that self-hosting is free.

## 10. HTTP API

| Method & path | Auth | Purpose |
|---|---|---|
| `GET /healthz` | none | Liveness, plus a database check. |
| `GET /auth/google/start`, `GET /auth/google/callback` | none | Sign-in (section 8). |
| `GET /auth/dev?name=` | none, dev only | Dev login. |
| `POST /auth/refresh` | refresh token | New access + refresh token. |
| `POST /auth/logout` | refresh token | Revoke the chain. |
| `GET /me` | access | Profile and plan. |
| `POST /docs` | access | Create a shared document from a local snapshot. Returns `{id}`. The caller becomes owner. |
| `GET /docs/:id` | access or link | Metadata and your role. |
| `POST /docs/:id/members` | owner | Add a member by email, with a role. |
| `POST /docs/:id/links`, `DELETE /docs/:id/links/:linkId` | owner | Create or revoke a view-only link. |
| `PUT /assets/:hash`, `GET /assets/:hash` | access / member or link | Upload and fetch assets. |
| `GET /ws` | token in `hello` | WebSocket upgrade. |

A view-only link opens the room with role `viewer`, and works without an account. The link
token is exchanged for a short-lived viewer token, so it never travels in WS messages.

## 11. Security

- **Origins:** WebSocket upgrades are accepted only from origins in `ALLOWED_ORIGINS`. CORS
  uses the same list.
- **Authorization on every message:** the room checks the sender's role on each `changes`
  message (viewers cannot write), not only at join. Removing a member closes their connection.
- **Limits:** request body and frame size caps, per-IP rate limits on auth endpoints,
  per-connection message rates, and a cap on rooms per user.
- **Secrets** come only from the environment. `JWT_SECRET` must be at least 32 bytes, or the
  server refuses to start.
- **Logs:** `tracing` with structured fields (doc id, user id, seq, sizes). Never record
  contents, tokens or emails.
- **Database:** sqlx parameterised queries only.

## 12. Configuration

| Variable | Default | Notes |
|---|---|---|
| `BIND` | `127.0.0.1:8787` | |
| `PUBLIC_URL` | `http://localhost:8787` | Used for OAuth redirects. |
| `ALLOWED_ORIGINS` | `http://localhost:5173` | Comma-separated. Production adds `https://yappydraw.com`. |
| `DATABASE_URL` | `postgres://yappy:yappy@localhost:5432/yappy` | |
| `JWT_SECRET` | none, required | |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | none | Google sign-in is disabled if unset. |
| `DEV_AUTH` | `0` | Localhost only (section 8). |
| `ENTITLEMENT` | `off` | |
| `ASSET_DIR` | `./data/assets` | |
| `SNAPSHOT_EVERY`, `ROOM_IDLE_SECS`, `MAX_FRAME_BYTES`, `MAX_PEERS` | 500, 120, 1048576, 50 | |

## 13. Running it locally on Ubuntu

The dev machine runs Ubuntu 24.04 with Rust 1.100 and Docker installed, and no local
Postgres, so Postgres runs in Docker.

```bash
cd ../yappydraw-server
cp .env.example .env               # set JWT_SECRET; DEV_AUTH=1 for local testing
docker compose up -d db            # Postgres on localhost:5432
cargo install sqlx-cli --no-default-features --features postgres   # once
sqlx migrate run
cargo run -p server                # http://localhost:8787
```

Client, in this repo:

```bash
VITE_COLLAB_URL=http://localhost:8787 npm run dev
```

For Google sign-in locally, create an OAuth client in Google Cloud with the redirect URI
`http://localhost:8787/auth/google/callback`. Until then, use dev login.

**Two-person test:** open `localhost:5173` in a normal window and in a private window (or
in two browsers), sign in with dev login under two names, share from one and join from the
other.

**Production, later (outline only):** one VPS running the same `docker-compose` (server +
Postgres), Caddy in front for TLS, an API hostname (for example `api.yappydraw.com`),
nightly `pg_dump` with off-site copies, and an asset directory backup. Choose this after
measuring storage and connections per active user locally.

## 14. Testing

- **Unit:** the room actor (ordering, last-arrival-wins, viewer rejection, compaction
  trigger, idle exit), envelope validation, token rotation and reuse detection.
- **Integration (`tests/`):** against the compose Postgres, using a Rust WebSocket test
  client that simulates 2–3 peers: join, concurrent edits, disconnect, rejoin from `lastSeq`,
  rejoin past compaction (snapshot path), view-only link cannot write, and a server restart
  that loses nothing acked.
- **Client end-to-end** (in this repo, once P3 exists): a Playwright spec with two browser
  contexts editing one document must end identical on both, and undo in one must never
  revert the other's edit.
- `cargo clippy -- -D warnings` and `cargo fmt --check` before every commit.

## 15. Milestones

| Milestone | Delivers | Pairs with | Exit criteria |
|---|---|---|---|
| **B0 Skeleton** | Workspace, config, tracing, `/healthz`, compose Postgres, first migration. | — | `cargo run` + `curl /healthz` reports `ok` with the DB check. Clean clippy. |
| **B1 Accounts** | Dev login, Google login, JWT + refresh rotation, `/me`. | — | Sign in both ways from the local client. Refresh rotation and reuse revocation have tests. |
| **B2 Documents + view links** | `POST /docs`, snapshots, assets, view-only links, a read-only room. | Client P1 | A link opens in a clean browser without an account. Revoking it ends access. |
| **B3 Presence** | Room actor, registry, `hello`/`welcome`, presence relay. | Client P2 | Two browsers see each other's cursor and selection. Tab close removes the peer. |
| **B4 Co-editing** | `changes`/`ack`/`broadcast`, durability, compaction, rejoin, limits. | Client P3 | The integration suite in section 14 passes, including restart-without-loss. |

Client P0 (diff-based undo, unique ids, format v5) needs no server and can run in parallel
with B0–B1.

## 16. Open questions

1. **Postgres or SQLite for self-hosters?** A single-binary SQLite mode makes self-hosting
   trivial, but sqlx queries differ between the two. Start with Postgres only. Revisit if
   self-hosters ask for it.
2. **Which JWT crate?** Choose at B1 after checking current maintenance.
3. **API hostname:** `api.yappydraw.com` on a VPS, or a path behind the same host. The static
   site is on Hostinger, so a separate host is likely.
4. **GitHub sign-in in B1, or later?**
5. **Terms of the server source grant to founders (D3)** must be written before the first
   invite, which is before B4 ships to anyone.
