import { useState } from "react";
import { COLORS, type Icon, type Ornament, type Shape } from "../../config/ornament";
import { mineStore } from "../../stores/mine.store";
import { ApiError } from "../../utils/api";
import { createOrnament } from "./ornamentCreator.service";
import { useDrawingCanvas } from "./useDrawingCanvas.hook";

export type Mode = "template" | "drawing";

interface Draft {
  name: string;
  department: string;
  message: string;
  shape: Shape;
  color: string;
  icon: Icon;
}

const EMPTY: Draft = { name: "", department: "", message: "", shape: "ball", color: COLORS[0].hex, icon: "star" };
const DRAW_BACKGROUND = "#202946";

export function useOrnamentCreator(onCreated: (o: Ornament) => void) {
  const [mode, setModeState] = useState<Mode>("template");
  const [draft, setDraft] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const drawing = useDrawingCanvas();

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  // Drawings start on a navy ball so the default white ink shows up.
  const setMode = (m: Mode) => {
    setModeState(m);
    if (m === "drawing" && draft.color === EMPTY.color) set("color", DRAW_BACKGROUND);
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const local: Record<string, string> = {};
    if (!draft.name.trim()) local.name = "Add your name so people know who it's from.";
    if (!draft.message.trim()) local.message = "Write a short memory or wish.";
    if (mode === "drawing" && drawing.isEmpty) local.drawing = "Draw something on your ornament first.";
    if (Object.keys(local).length) return setErrors(local);

    setSubmitting(true);
    setErrors({});
    try {
      const created = await createOrnament({
        name: draft.name.trim(),
        department: draft.department || null,
        message: draft.message.trim(),
        kind: mode,
        shape: draft.shape,
        color: draft.color,
        icon: draft.icon,
        ...(mode === "drawing" && { drawing: drawing.toDataUrl() }),
      });
      mineStore.set(created.id);
      onCreated(created);
    } catch (err) {
      if (err instanceof ApiError && err.code === "duplicate_name") setErrors({ name: err.message });
      else if (err instanceof ApiError && err.details) setErrors(err.details);
      else setErrors({ form: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  }

  return { mode, setMode, draft, set, errors, submitting, submit, drawing };
}
