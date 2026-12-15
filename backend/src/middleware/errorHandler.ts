import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError, NotFoundError, ValidationError } from "../shared/errors";

// Map body-parser failures onto our typed errors so they get the same envelope.
function normalize(err: any): unknown {
  if (err?.type === "entity.parse.failed") return new ValidationError({ body: "Request body must be valid JSON." });
  if (err?.type === "entity.too.large") return new AppError(413, "payload_too_large", "Request body is too large.");
  return err;
}

// The ONLY place a failure envelope is built.
export const errorHandler: ErrorRequestHandler = (rawErr, _req, res, _next) => {
  const err = normalize(rawErr);
  if (err instanceof AppError) {
    res.status(err.status).json({
      success: false,
      error: { code: err.code, message: err.message, ...(err.details !== undefined && { details: err.details }) },
    });
    return;
  }
  console.error(err);
  res.status(500).json({ success: false, error: { code: "internal_error", message: "Something went wrong. Please try again." } });
};

export const notFound: RequestHandler = (_req, _res, next) => next(new NotFoundError("Route"));
