type Handler = (payload: any) => void;

const handlers = new Map<string, Set<Handler>>();

// In-memory bus. shortcut: events are lost on restart and not shared across processes; swap this file for a durable queue if we ever run >1 instance.
export const eventBus = {
  on<T>(event: string, handler: (payload: T) => void) {
    if (!handlers.has(event)) handlers.set(event, new Set());
    handlers.get(event)!.add(handler);
    return () => handlers.get(event)!.delete(handler);
  },
  emit(event: string, payload: unknown) {
    for (const handler of handlers.get(event) ?? []) {
      try {
        handler(payload);
      } catch (err) {
        console.error(`[eventBus] handler for ${event} failed`, err);
      }
    }
  },
};
