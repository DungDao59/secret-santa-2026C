import { useState } from "react";
import { COLORS, SHAPES, type Ornament } from "../../config/ornament";
import { ApiError } from "../../utils/api";
import { createOrnament, type OrnamentDraft } from "./ornamentCreator.service";

const EMPTY: OrnamentDraft = { name: "", department: "", message: "", shape: SHAPES[0], color: COLORS[0], icon: "star" };

export function useOrnamentCreator(onCreated: (o: Ornament) => void) {
  const [draft, setDraft] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const set = <K extends keyof OrnamentDraft>(key: K, value: OrnamentDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    try {
      onCreated(await createOrnament(draft));
      setDraft(EMPTY);
    } catch (err) {
      setErrors(err instanceof ApiError && err.details ? err.details : { form: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  }

  return { draft, set, errors, submitting, submit };
}
