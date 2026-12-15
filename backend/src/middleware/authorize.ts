import { createHash, timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";
import { UnauthorizedError } from "../shared/errors";

const digest = (s: string) => createHash("sha256").update(s).digest();

// Admin-only gate. No ADMIN_TOKEN configured = admin API disabled.
export const authorize: RequestHandler = (req, _res, next) => {
  const expected = process.env.ADMIN_TOKEN;
  const given = req.headers.authorization?.replace(/^Bearer /, "");
  if (!expected || !given || !timingSafeEqual(digest(given), digest(expected))) throw new UnauthorizedError();
  next();
};
