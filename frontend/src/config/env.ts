// Same-origin by default (one Railway service serves app + API). VITE_API_URL points dev or a split deploy elsewhere.
const fallback = import.meta.env.DEV ? "http://localhost:3001" : "";
const apiUrl = (import.meta.env.VITE_API_URL ?? fallback).replace(/\/$/, "");
const wsUrl = apiUrl
  ? `${apiUrl.replace(/^http/, "ws")}/rt`
  : `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/rt`;

export const env = { apiUrl, wsUrl };
