import { ValidationError } from "../../shared/errors";

export function validateClearTree(raw: unknown) {
  const q = (raw ?? {}) as Record<string, unknown>;
  if (q.confirm !== "all") throw new ValidationError({ confirm: 'Add ?confirm=all to delete every ornament.' });
  return {};
}
