import type { Response } from "express";

// Success envelope only. Failure envelopes are produced exclusively by middleware/errorHandler.ts.
export const success = (res: Response, data: unknown, meta?: Record<string, unknown>, status = 200) =>
  res.status(status).json({ success: true, data, ...(meta && { meta }) });

export const paginate = (page: number, limit: number, total: number) => ({
  page,
  limit,
  total,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});
