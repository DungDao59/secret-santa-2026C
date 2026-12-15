import type { RequestHandler } from "express";

// Runs a module validator before the controller; the controller reads already-valid input from res.locals.input.
export const validate =
  <T>(schema: (raw: unknown) => T, source: "body" | "query" = "body"): RequestHandler =>
  (req, res, next) => {
    res.locals.input = schema(source === "query" ? req.query : req.body);
    next();
  };
