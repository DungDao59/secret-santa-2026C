export const EVENTS = {
  ORNAMENT_CREATED: "ornament:created",
  ORNAMENT_DELETED: "ornament:deleted",
} as const;

export const SOCKET_PATH = "/rt";

export const PAGINATION = { DEFAULT_LIMIT: 20, MAX_LIMIT: 500 } as const;
