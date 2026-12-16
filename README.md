# NCT Christmas Tree 2026

Members design an ornament (decorate a template or draw it), write a short 2026 memory or 2027 wish, and hang it
on a shared tree that updates live. Built for the Secret Santa night on **21 Dec 2026, Audi 2.1.4**.
See [the brief](docs/[NCT]-secret-santa-2026.md) and [architecture](docs/ARCHITECTURE.md).

| Page | Who | What |
| --- | --- | --- |
| `/` | members' phones | view the tree, tap to read, hang one ornament |
| `/display` | laptop on the projector | big tree, "now reading" every 8 s, countdown, QR, new-ornament announcements, background music (starts on the first click; speaker button to mute) |
| `/print` | organisers, before the event | A4 QR poster for the check-in desk (open it on the live site, then Print) |

The lights toggle switches between the NCT light and dark palettes; each browser remembers its choice.
The projector starts with the lights off.

## Run locally (Node ≥ 22.13)

```
npm install --prefix backend
npm install --prefix frontend
cp backend/.env.example backend/.env
npm run dev --prefix backend     # API + WebSocket on :3001
npm run dev --prefix frontend    # app on :3000
```

Open http://localhost:3000, http://localhost:3000/display and http://localhost:3000/print.

Hang 40 test ornaments: `npm run seed --prefix backend -- 40 http://localhost:3001`

Production-like (one server, like Railway): `npm run build && PORT=3001 npm start`, then open http://localhost:3001.

## Deploy on Railway (one service)

1. railway.com → **New Project → Deploy from GitHub repo** → pick this repo (branch `main`).
   `railway.json` already sets the build (`npm run build`), start (`npm start`) and health check (`/api/health`).
2. In the service: **Settings → Volumes → Add volume**, mount path `/data`. Without it every deploy wipes the ornaments.
3. **Variables**:
   - `DB_PATH` = `/data/tree.sqlite`
   - `ADMIN_TOKEN` = a long random string (keep it with the Tech/HR lead)
   - `CORS_ORIGIN` = the site's own URL (only matters if the frontend is ever hosted elsewhere)
4. **Settings → Networking → Generate domain**. That URL is the link for the QR code: open `<url>/print` to get the poster.

## Admin

Delete one ornament (duplicates, accidents, anything inappropriate) — the tree updates on every screen:

```
curl -X DELETE https://<site>/api/admin/ornaments/<id> -H "Authorization: Bearer $ADMIN_TOKEN"
```

Find the id with `curl https://<site>/api/ornaments?limit=500`. Deleting someone's ornament also lets that person
hang a new one.

**Before launch, clear the test ornaments** (every open screen empties live):

```
curl -X DELETE "https://<site>/api/admin/ornaments?confirm=all" -H "Authorization: Bearer $ADMIN_TOKEN"
```

Phones that hung a test ornament forget it automatically, so testers can hang their real one.

## Rules the app enforces

- One ornament per person: the browser remembers it, and the server refuses a second ornament under the same name
  (case and spacing ignored). There are no accounts, so this is a polite guard, not a lock; admins clean up the rest.
- 48 fixed spots on the tree (for ~40 members); when all are taken the server answers `tree_full`.
- Name ≤ 40 characters, message ≤ 180, department one of Technology / HR / Marcom (optional), drawings ≤ 150 KB PNG.

## Music

`public/snowfall-waltz.mp3` is an original piece ("Snowfall Waltz") synthesised by `frontend/scripts/compose_music.py`,
so there are no licensing questions. It loops seamlessly via Web Audio and plays on `/display` only.

## Tree art

`frontend/scripts/generate_tree.py` draws the tree (`public/tree-*.svg`) and writes the matching hanging spots and
lights to `src/config/tree.ts`. Re-run it only if you change the tree; its seeds are fixed.
