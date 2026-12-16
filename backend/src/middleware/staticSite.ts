import compression from "compression";
import express, { Router } from "express";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

// One service serves both the API and the built frontend (one link for the QR code, no CORS).
// Off when the build is missing, e.g. in local dev where Vite serves the frontend on :3000.
const dir = resolve(process.env.STATIC_DIR ?? resolve(import.meta.dirname, "../../../frontend/dist"));
const index = resolve(dir, "index.html");

export const staticSite = Router();

if (existsSync(index)) {
  staticSite.use(compression());
  staticSite.use(
    express.static(dir, {
      index: false,
      setHeaders(res, path) {
        // Vite fingerprints /assets/*, so they never change; everything else is revalidated.
        res.set("Cache-Control", path.includes("/assets/") ? "public, max-age=31536000, immutable" : "public, max-age=3600");
      },
    }),
  );
  // Client-side pages (/, /display, /print) all boot from index.html. /api stays with the API's 404.
  staticSite.get(/^\/(?!api\/|rt$).*/, (_req, res) => {
    res.set("Cache-Control", "no-cache").sendFile(index);
  });
}
