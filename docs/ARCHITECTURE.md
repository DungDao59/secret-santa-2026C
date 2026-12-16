# Architecture — NCT Christmas Tree 2026

Applies the reusable pattern in [MODULAR_MONOLITH.md](MODULAR_MONOLITH.md). This file is authoritative
for *this* project; the pattern doc explains the reasoning.

## Shape

```
frontend/  (Vite + React SPA)  ──REST /api/*──►  backend/ (Node + Express, one process)
                               ◄──WS   /rt  ───  ├─ node:sqlite (file DB on a volume)
                                                 └─ serves frontend/dist when it exists
```

Separate `package.json` per app, coupled only through the REST/WS contract below. In production one Railway service
builds the frontend and the backend serves it (`middleware/staticSite.ts`), so the QR code is a single same-origin
link. In dev, Vite serves the frontend on :3000 and talks to :3001.

## Bounded contexts

| Module | Owns | Shape | Public surface |
| --- | --- | --- | --- |
| `ornaments` | `ornaments` table | full module (model → repository → service → controller → routes, validator, dto, socket) | `ornaments.interface.ts`: `removeOrnament(id)`, `removeAllOrnaments()` |
| `admin` | nothing | model-less; moderation via other modules' interfaces | REST only, behind `authorize` |

The domain is small (one entity), so this is the pattern at its minimum. Add a module only for a new
persistent entity, not for a new page.

## REST

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/ornaments?page&limit` | paginated envelope; `limit` ≤ 500; never carries drawing bytes |
| POST | `/api/ornaments` | `{ name, department?, message, kind, color, shape?, icon?, drawing? }`; 201. 409 `duplicate_name` / `tree_full` |
| GET | `/api/ornaments/:id` | single ornament |
| GET | `/api/ornaments/:id/drawing.png` | the hand drawing (kind `drawing`), cached forever |
| DELETE | `/api/admin/ornaments/:id` | `Authorization: Bearer $ADMIN_TOKEN` |
| DELETE | `/api/admin/ornaments?confirm=all` | same token; clears the tree before launch |
| GET | `/api/health` | liveness |

Envelopes: `{ success: true, data, meta? }` / `{ success: false, error: { code, message, details? } }`.
Failure envelopes come only from `middleware/errorHandler.ts`.

`kind` is `template` (shape + colour + sticker) or `drawing` (a ≤150 KB PNG data URL, hung as a ball whose colour is
the background). The server assigns `slot` (0–47), the lowest free spot; the frontend owns each slot's coordinates
(`config/tree.ts`, generated with the tree art). `name_key` (normalised name) is unique: one ornament per person.

## Frontend pages

`App.tsx` switches on the path: `/` (TreePage, phones), `/display` (projector), `/print` (QR poster). Shared live data
comes from `hooks/useOrnaments.ts`; the lights toggle is `stores/theme.store.ts` (CSS variables in `index.css`).

## WebSocket `/rt`

One read-only broadcast channel. Frames are `{ event, data }`.

| Event | Publisher (event bus) | Pushed by | Payload |
| --- | --- | --- | --- |
| `ornament:created` | `ornaments.service` | `ornaments.socket` | ornament DTO |
| `ornament:deleted` | `ornaments.service` | `ornaments.socket` | `{ id }` |

Pull fallback (pattern §3.3): `useTree` reloads on every (re)connect and polls
`GET /api/ornaments` every 10 s while the socket is down.

## Deliberate deviations from the pattern

| Pattern rule | Here | Why |
| --- | --- | --- |
| Repositories scope by acting user id | Not applicable | No accounts (brief §4). Public writes are create-only; delete is admin-gated. |
| Socket connection-time auth | Anonymous, receive-only socket | Same data is public via REST; clients can't send anything. |
| Route table + RouteGuard | Path switch in `App.tsx`, no guard | Three public pages, no access tiers. |
| Separate static host | Backend serves `frontend/dist` | One link for the QR code, no CORS, one thing to deploy. |
| Migrations | `PRAGMA user_version`; v1 → v2 drops the table | v1 was the pre-launch scaffold with no real data. Add real migrations after launch. |
| Pipeline/orchestrator, transient vs durable | Not used | No multi-stage jobs or live sessions. |
| Durable event bus | In-memory | One process. Swap `shared/eventBus.ts` if this ever scales out. |
