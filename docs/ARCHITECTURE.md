# Architecture — NCT Christmas Tree 2026

Applies the reusable pattern in [MODULAR_MONOLITH.md](MODULAR_MONOLITH.md). This file is authoritative
for *this* project; the pattern doc explains the reasoning.

## Shape

```
frontend/  (Vite + React SPA, static host)  ──REST /api/*──►  backend/ (Node + Express, one process)
                                            ◄──WS   /rt  ───  └─ node:sqlite (file DB)
```

Separate `package.json` per app, coupled only through the REST/WS contract below.

## Bounded contexts

| Module | Owns | Shape | Public surface |
| --- | --- | --- | --- |
| `ornaments` | `ornaments` table | full module (model → repository → service → controller → routes, validator, dto, socket) | `ornaments.interface.ts`: `removeOrnament(id)` |
| `admin` | nothing | model-less; moderation via other modules' interfaces | REST only, behind `authorize` |

The domain is small (one entity), so this is the pattern at its minimum. Add a module only for a new
persistent entity, not for a new page.

## REST

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/ornaments?page&limit` | paginated envelope; `limit` ≤ 500 |
| POST | `/api/ornaments` | `{ name, department?, message, shape, color, icon? }`; 201 |
| GET | `/api/ornaments/:id` | single ornament |
| DELETE | `/api/admin/ornaments/:id` | `Authorization: Bearer $ADMIN_TOKEN` |
| GET | `/api/health` | liveness |

Envelopes: `{ success: true, data, meta? }` / `{ success: false, error: { code, message, details? } }`.
Failure envelopes come only from `middleware/errorHandler.ts`.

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
| Route table + RouteGuard | Single page, no router | One public page, no access tiers. Add when a second page appears. |
| Pipeline/orchestrator, transient vs durable | Not used | No multi-stage jobs or live sessions. |
| Durable event bus | In-memory | One process. Swap `shared/eventBus.ts` if this ever scales out. |
