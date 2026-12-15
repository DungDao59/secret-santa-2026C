# NCT Christmas Tree 2026

Brief: `docs/[NCT]-secret-santa-2026.md`. Architecture: `docs/ARCHITECTURE.md` (project) and
`docs/MODULAR_MONOLITH.md` (reusable pattern + reasoning). Don't re-derive it, follow it.

Toolchain: Node ≥ 22.13 + npm. `backend/` and `frontend/` are separate npm projects.
Reference Website: [https://merryverse.paba.dev](https://merryverse.paba.dev)
3D Model Resources: [https://sketchfab.com/search?q=christmas+tree&type=models]

## Non-negotiable rules

Backend (`backend/src`):
- A module never imports another module's service/repository/model. Cross-module calls go through
  `<module>.interface.ts` or `shared/eventBus.ts`.
- Flow is one-way: routes → controller → service → repository → model. Routes/sockets never touch models;
  services never bypass the repository.
- Validators (`<module>.validator.ts`, run via `middleware/validate.ts`) run before controllers;
  controllers read `res.locals.input`.
- Everything leaving a service goes through the module DTO (which composes `shared/dto.ts`).
- Controllers/services `throw` typed errors from `shared/errors.ts`. Only `middleware/errorHandler.ts`
  writes a failure response.
- Services publish domain events; only `<module>.socket.ts` turns events into WebSocket pushes.

Frontend (`frontend/src`):
- A component is a package (`index.tsx` + `use*.hook.ts` + `*.service.ts` + css), imported only via
  its `index.tsx`. `index.tsx` never calls the API; hooks never return JSX.
- Backend paths live only in `config/endpoints.ts`. One socket, owned by `stores/socket.store.ts`.
- Anything driven by a socket event also works via REST polling when the socket is down.

## Commands

```
npm install --prefix backend   && npm install --prefix frontend
npm run dev --prefix backend     # :3001  (copy backend/.env.example → backend/.env)
npm run dev --prefix frontend    # :3000  (VITE_API_URL, default http://localhost:3001)
npm test --prefix backend
npm run build --prefix frontend  # also typechecks
```
