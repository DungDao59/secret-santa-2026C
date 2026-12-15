import { useEffect, useRef, useSyncExternalStore } from "react";
import { socketStore } from "../stores/socket.store";

export const useSocketStatus = () => useSyncExternalStore(socketStore.subscribeStatus, socketStore.getStatus);

export function useSocketEvent<T>(event: string, handler: (data: T) => void) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => socketStore.on(event, (d) => ref.current(d)), [event]);
}
