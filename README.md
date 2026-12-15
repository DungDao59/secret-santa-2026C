# NCT Christmas Tree 2026

Members design an ornament, write a short 2026 memory or 2027 wish, and hang it on a shared tree
that updates live. See [the brief](docs/[NCT]-secret-santa-2026.md) and
[architecture](docs/ARCHITECTURE.md).

## Run locally (Node ≥ 22.13)

```
npm install --prefix backend
npm install --prefix frontend
npm run dev --prefix backend
npm run dev --prefix frontend
```

Open http://localhost:3000.

## Deploy

- **backend**: any long-running Node host with a persistent disk for the SQLite file. Set `PORT`,
  `DB_PATH`, `CORS_ORIGIN` (the frontend URL) and `ADMIN_TOKEN`. Start with `npm start`.
- **frontend**: `VITE_API_URL=https://<backend> npm run build`, then serve `frontend/dist/` statically.

## Admin delete

```
curl -X DELETE https://<backend>/api/admin/ornaments/<id> -H "Authorization: Bearer $ADMIN_TOKEN"
```

To clear test ornaments before launch, stop the backend and delete the SQLite file at `DB_PATH`.
