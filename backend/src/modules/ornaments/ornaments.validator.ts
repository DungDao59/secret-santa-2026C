import { PAGINATION } from "../../shared/constants";
import { ValidationError } from "../../shared/errors";
import { COLORS, DEPARTMENTS, ICONS, KINDS, LIMITS, SHAPES, type Kind, type Shape } from "./ornaments.model";

export interface CreateOrnamentInput {
  name: string;
  department: string | null;
  message: string;
  kind: Kind;
  shape: Shape;
  color: string;
  icon: string;
  drawing: Uint8Array | null;
}

const text = (v: unknown) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ") : "");
const oneOf = <T extends string>(list: readonly T[], v: unknown): v is T => list.includes(v as T);

const PNG_PREFIX = "data:image/png;base64,";
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function decodePng(v: unknown): Uint8Array | null {
  if (typeof v !== "string" || !v.startsWith(PNG_PREFIX)) return null;
  const b64 = v.slice(PNG_PREFIX.length);
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) return null;
  const bytes = Buffer.from(b64, "base64");
  if (bytes.length > LIMITS.DRAWING_BYTES || !PNG_SIGNATURE.every((b, i) => bytes[i] === b)) return null;
  return new Uint8Array(bytes);
}

export function validateCreateOrnament(raw: unknown): CreateOrnamentInput {
  const b = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const errors: Record<string, string> = {};

  const name = text(b.name);
  const message = typeof b.message === "string" ? b.message.trim() : "";
  const department = b.department === undefined || b.department === null || b.department === "" ? null : b.department;
  const kind = b.kind ?? "template";

  if (!name || name.length > LIMITS.NAME) errors.name = `Name is required (max ${LIMITS.NAME} characters).`;
  if (department !== null && !oneOf(DEPARTMENTS, department)) errors.department = "Pick Technology, HR or Marcom.";
  if (!message || message.length > LIMITS.MESSAGE) errors.message = `Message is required (max ${LIMITS.MESSAGE} characters).`;
  if (!oneOf(KINDS, kind)) errors.kind = "Pick decorate or draw.";
  if (!oneOf(COLORS, b.color)) errors.color = "Pick an ornament colour.";

  let drawing: Uint8Array | null = null;
  if (kind === "drawing") {
    drawing = decodePng(b.drawing);
    if (!drawing) errors.drawing = "The drawing couldn't be read. Try drawing it again.";
  } else {
    if (!oneOf(SHAPES, b.shape)) errors.shape = "Pick an ornament shape.";
    if (b.icon !== undefined && !oneOf(ICONS, b.icon)) errors.icon = "Pick a sticker.";
  }

  if (Object.keys(errors).length) throw new ValidationError(errors);
  return {
    name,
    department: department as string | null,
    message,
    kind: kind as Kind,
    // A drawing is always hung as a ball; the chosen colour is its background.
    shape: kind === "drawing" ? "ball" : (b.shape as Shape),
    color: b.color as string,
    icon: kind === "drawing" ? "none" : ((b.icon as string | undefined) ?? "none"),
    drawing,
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
