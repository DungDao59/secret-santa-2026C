import { PAGINATION } from "../../shared/constants";
import { ValidationError } from "../../shared/errors";
import { COLORS, ICONS, LIMITS, SHAPES, type Shape } from "./ornaments.model";

export interface CreateOrnamentInput {
  name: string;
  department: string | null;
  message: string;
  shape: Shape;
  color: string;
  icon: string;
}

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const oneOf = <T extends string>(list: readonly T[], v: unknown): v is T => list.includes(v as T);

export function validateCreateOrnament(raw: unknown): CreateOrnamentInput {
  const b = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const errors: Record<string, string> = {};

  const name = text(b.name);
  const department = text(b.department);
  const message = text(b.message);

  if (!name || name.length > LIMITS.NAME) errors.name = `Name is required (max ${LIMITS.NAME} characters).`;
  if (department.length > LIMITS.DEPARTMENT) errors.department = `Department is max ${LIMITS.DEPARTMENT} characters.`;
  if (!message || message.length > LIMITS.MESSAGE) errors.message = `Message is required (max ${LIMITS.MESSAGE} characters).`;
  if (!oneOf(SHAPES, b.shape)) errors.shape = "Pick an ornament shape.";
  if (!oneOf(COLORS, b.color)) errors.color = "Pick an ornament colour.";
  if (b.icon !== undefined && !oneOf(ICONS, b.icon)) errors.icon = "Pick a sticker.";

  if (Object.keys(errors).length) throw new ValidationError(errors);
  return {
    name,
    department: department || null,
    message,
    shape: b.shape as Shape,
    color: b.color as string,
    icon: (b.icon as string | undefined) ?? "none",
  };
}

export function validateListQuery(raw: unknown) {
  const q = (raw ?? {}) as Record<string, string | undefined>;
  const page = q.page === undefined ? 1 : Number(q.page);
  const limit = q.limit === undefined ? PAGINATION.DEFAULT_LIMIT : Number(q.limit);
  const errors: Record<string, string> = {};
  if (!Number.isInteger(page) || page < 1) errors.page = "page must be a positive integer.";
  if (!Number.isInteger(limit) || limit < 1 || limit > PAGINATION.MAX_LIMIT)
    errors.limit = `limit must be an integer between 1 and ${PAGINATION.MAX_LIMIT}.`;
  if (Object.keys(errors).length) throw new ValidationError(errors);
  return { page, limit };
}
