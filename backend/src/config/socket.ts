import type { Server } from "node:http";
import { WebSocket, WebSocketServer } from "ws";
import { SOCKET_PATH } from "../shared/constants";

let wss: WebSocketServer | null = null;

// Read-only broadcast channel: clients only listen, so there is nothing to authenticate (no login by design).
export function attachSocket(server: Server) {
  wss = new WebSocketServer({ server, path: SOCKET_PATH });
}

export function broadcast(event: string, data: unknown) {
  const frame = JSON.stringify({ event, data });
  for (const client of wss?.clients ?? []) if (client.readyState === WebSocket.OPEN) client.send(frame);
}
