import { endpoints } from "../config/endpoints";

export type SocketStatus = "connecting" | "open" | "closed";

let ws: WebSocket | null = null;
let status: SocketStatus = "closed";
let attempt = 0;
const statusListeners = new Set<() => void>();
const eventListeners = new Map<string, Set<(data: any) => void>>();

const setStatus = (s: SocketStatus) => {
  status = s;
  statusListeners.forEach((fn) => fn());
};

function open() {
  setStatus("connecting");
  ws = new WebSocket(endpoints.socket);
  ws.onopen = () => {
    attempt = 0;
    setStatus("open");
  };
  ws.onmessage = (e) => {
    try {
      const { event, data } = JSON.parse(e.data);
      eventListeners.get(event)?.forEach((fn) => fn(data));
    } catch {
      // ignore malformed frames
    }
  };
  ws.onclose = () => {
    ws = null;
    setStatus("closed");
    setTimeout(open, Math.min(30_000, 1000 * 2 ** attempt++));
  };
}

// The app's ONE socket connection. Components never construct their own.
export const socketStore = {
  connect() {
    if (!ws) open();
  },
  getStatus: () => status,
  subscribeStatus(fn: () => void) {
    statusListeners.add(fn);
    return () => void statusListeners.delete(fn);
  },
  on(event: string, fn: (data: any) => void) {
    if (!eventListeners.has(event)) eventListeners.set(event, new Set());
    eventListeners.get(event)!.add(fn);
    return () => void eventListeners.get(event)!.delete(fn);
  },
};
