import { db } from "../../config/database";

export const KINDS = ["template", "drawing"] as const;
export const SHAPES = ["ball", "drop", "gift", "star"] as const;
// NCT light + dark palette first, then three festive extras.
export const COLORS = ["#4896AC", "#FBB61B", "#202946", "#8CE7FF", "#C8323C", "#E86A9E", "#F2F7FC", "#7A5CC7"] as const;
export const ICONS = ["none", "star", "heart", "snow", "bell"] as const;
export const DEPARTMENTS = ["Technology", "HR", "Marcom"] as const;
export const LIMITS = { NAME: 40, MESSAGE: 180, DRAWING_BYTES: 150_000 } as const;
// Fixed hanging spots on the tree (the frontend owns their coordinates). 48 > the ~40 expected members.
export const SLOT_COUNT = 48;

export type Kind = (typeof KINDS)[number];
export type Shape = (typeof SHAPES)[number];

export interface OrnamentRow {
  id: string;
  name: string;
  name_key: string;
  department: string | null;
  message: string;
  kind: Kind;
  shape: Shape;
  color: string;
  icon: string;
  slot: number;
  created_at: number;
}

// Rows read for lists carry a flag instead of the (large) drawing bytes.
export type OrnamentListRow = Omit<OrnamentRow, "name_key"> & { has_drawing: number };

const SCHEMA_VERSION = 2;

const { user_version } = db.prepare("PRAGMA user_version").get() as { user_version: number };
if (user_version < SCHEMA_VERSION) {
  // v1 was the pre-launch scaffold with no real data, so it is replaced rather than migrated.
  db.exec(`
    DROP TABLE IF EXISTS ornaments;
    CREATE TABLE ornaments (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      name_key    TEXT NOT NULL UNIQUE,
      department  TEXT,
      message     TEXT NOT NULL,
      kind        TEXT NOT NULL,
      shape       TEXT NOT NULL,
      color       TEXT NOT NULL,
      icon        TEXT NOT NULL,
      drawing     BLOB,
      slot        INTEGER NOT NULL UNIQUE,
      created_at  INTEGER NOT NULL
    );
    CREATE INDEX ornaments_created_at ON ornaments (created_at);
    PRAGMA user_version = ${SCHEMA_VERSION};
  `);
}
