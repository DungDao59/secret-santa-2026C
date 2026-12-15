import { useCallback, useEffect, useState } from "react";
import { SOCKET_EVENTS } from "../../config/endpoints";
import type { Ornament } from "../../config/ornament";
import { useSocketEvent, useSocketStatus } from "../../hooks/useSocket";
import { fetchOrnaments } from "./tree.service";

const POLL_MS = 10_000;

export function useTree(added?: Ornament | null) {
  const [ornaments, setOrnaments] = useState<Ornament[]>([]);
  const [error, setError] = useState<string | null>(null);
  const live = useSocketStatus() === "open";

  const upsert = useCallback((o: Ornament) => setOrnaments((prev) => (prev.some((p) => p.id === o.id) ? prev : [...prev, o])), []);

  const load = useCallback(() => {
    fetchOrnaments()
      .then((list) => {
        setOrnaments(list);
        setError(null);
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

  useSocketEvent<Ornament>(SOCKET_EVENTS.ORNAMENT_CREATED, upsert);
  useSocketEvent<{ id: string }>(SOCKET_EVENTS.ORNAMENT_DELETED, ({ id }) => setOrnaments((prev) => prev.filter((o) => o.id !== id)));
  useEffect(() => void (added && upsert(added)), [added, upsert]);

  return { ornaments, error, live };
}

// Deterministic spot inside the tree triangle from the id, so everyone sees the same layout.
// shortcut: hash placement can overlap; switch to slot-based placement if 10+ ornament testing looks crowded.
export function placement(id: string) {
  const hash = (seed: number) => {
    let h = seed;
    for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return (h >>> 0) / 2 ** 32;
  };
  const t = 0.18 + 0.78 * Math.sqrt(hash(2166136261)); // depth down the tree, uniform by area
  const x = 50 + (hash(374761393) - 0.5) * 72 * t;
  const y = 10 + t * 78;
  return { left: `${x}%`, top: `${y}%` };
}
