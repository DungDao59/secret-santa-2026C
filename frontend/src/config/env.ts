const apiUrl = (import.meta.env.VITE_API_URL || "http://localhost:3001").replace(/\/$/, "");

export const env = { apiUrl, wsUrl: `${apiUrl.replace(/^http/, "ws")}/rt` };
