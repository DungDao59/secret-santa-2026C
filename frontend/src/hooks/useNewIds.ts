import { useCallback, useState } from "react";

// Ids of ornaments that just arrived, so the tree can animate them; each one is forgotten after the animation.
export function useNewIds(ms = 2000) {
  const [ids, setIds] = useState<ReadonlySet<string>>(new Set());
  const mark = useCallback(
    (id: string) => {
      setIds((s) => new Set(s).add(id));
      setTimeout(
        () =>
          setIds((s) => {
            const next = new Set(s);
            next.delete(id);
            return next;
          }),
        ms,
      );
    },
    [ms],
  );
  return { ids, mark };
}
