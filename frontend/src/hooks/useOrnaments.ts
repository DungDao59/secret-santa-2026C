import { useCallback, useEffect, useRef, useState } from "react";
import { SOCKET_EVENTS } from "../config/endpoints";
import type { Ornament } from "../config/ornament";
import { fetchOrnaments } from "../services/ornaments.service";
import { mineStore } from "../stores/mine.store";
import { useSocketEvent, useSocketStatus } from "./useSocket";

const POLL_MS = 10_000;

// Live list of every ornament on the tree, shared by the phone page and the projector.
export function useOrnaments(onCreated?: (o: Ornament) => void) {
  const [ornaments, setOrnaments] = useState<Ornament[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const live = useSocketStatus() === "open";

  const ids = useRef(new Set<string>());
  const onCreatedRef = useRef(onCreated);
  onCreatedRef.current = onCreated;

  const add = useCallback((o: Ornament) => {
    if (ids.current.has(o.id)) return;
    ids.current.add(o.id);
    setOrnaments((prev) => [...prev, o]);
    onCreatedRef.current?.(o);
  }, []);

  const load = useCallback(() => {
    fetchOrnaments()
      .then((list) => {
        ids.current = new Set(list.map((o) => o.id));
        setOrnaments(list);
        setLoaded(true);
        setError(null);
        // An admin removed this browser's ornament: let the person hang a new one.
        const mine = mineStore.get();
        if (mine && !list.some((o) => o.id === mine)) mineStore.set(null);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  // Push is primary; reload on every (re)connect to catch events missed while offline.
  useEffect(load, [live, load]);
  // Pull fallback: poll only while the socket is down, stop the moment it reconnects.
  useEffect(() => {
    if (live) return;
    const t = setInterval(load, POLL_MS);
    return () => clearInterval(t);
  }, [live, load]);

  useSocketEvent<Ornament>(SOCKET_EVENTS.ORNAMENT_CREATED, add);
  useSocketEvent<{ id: string }>(SOCKET_EVENTS.ORNAMENT_DELETED, ({ id }) => {
    ids.current.delete(id);
    setOrnaments((prev) => prev.filter((o) => o.id !== id));
    if (mineStore.get() === id) mineStore.set(null);
  });

  return { ornaments, add, loaded, error, live };
}
