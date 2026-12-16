import { env } from "./env";

// SINGLE source of truth for backend paths.
export const endpoints = {
  ornaments: `${env.apiUrl}/api/ornaments`,
  drawing: (id: string) => `${env.apiUrl}/api/ornaments/${encodeURIComponent(id)}/drawing.png`,
  socket: env.wsUrl,
};

export const SOCKET_EVENTS = {
  ORNAMENT_CREATED: "ornament:created",
  ORNAMENT_DELETED: "ornament:deleted",
} as const;
