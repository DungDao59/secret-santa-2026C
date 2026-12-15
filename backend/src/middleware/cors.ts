import type { RequestHandler } from "express";

export const cors: RequestHandler = (req, res, next) => {
  res.set({
    "Access-Control-Allow-Origin": process.env.CORS_ORIGIN ?? "*",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  });
  if (req.method === "OPTIONS") res.sendStatus(204);
  else next();
};
