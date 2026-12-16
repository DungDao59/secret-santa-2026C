// Remembers which ornament this browser hung, for the one-ornament-per-person rule.
// The backend also refuses a second ornament under the same name; this just saves people the trip.
const KEY = "nct-tree-2026:mine";
const listeners = new Set<() => void>();

let mine: string | null = null;
try {
  mine = localStorage.getItem(KEY);
} catch {
  // private mode: no memory between visits
}

export const mineStore = {
  get: () => mine,
  set(id: string | null) {
    mine = id;
    try {
      if (id) localStorage.setItem(KEY, id);
      else localStorage.removeItem(KEY);
    } catch {
      // ignore
    }
    listeners.forEach((fn) => fn());
  },
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => void listeners.delete(fn);
  },
};
