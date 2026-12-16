import express from "express";
import { cors } from "./middleware/cors";
import { staticSite } from "./middleware/staticSite";
import { errorHandler, notFound } from "./middleware/errorHandler";
import { adminRoutes } from "./modules/admin/admin.routes";
import { ornamentRoutes } from "./modules/ornaments/ornaments.routes";
import { registerOrnamentSocket } from "./modules/ornaments/ornaments.socket";
import { success } from "./shared/response";

export const app = express()
  .disable("x-powered-by")
  .use(cors)
  .use(express.json({ limit: "300kb" }))
  .get("/api/health", (_req, res) => void success(res, { ok: true }))
  .use("/api/ornaments", ornamentRoutes)
  .use("/api/admin", adminRoutes)
  .use(staticSite)
  .use(notFound)
  .use(errorHandler);

registerOrnamentSocket();
