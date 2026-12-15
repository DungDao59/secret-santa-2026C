import { db } from "../../config/database";

export const SHAPES = ["ball", "star", "heart", "bell"] as const;
export const COLORS = ["#c0392b", "#1e8449", "#d4ac0d", "#2471a3", "#8e44ad", "#ecf0f1"] as const;
export const ICONS = ["none", "star", "gift", "snowflake", "reindeer", "cookie", "candy"] as const;
export const LIMITS = { NAME: 40, DEPARTMENT: 40, MESSAGE: 200 } as const;

export type Shape = (typeof SHAPES)[number];

export interface OrnamentRow {
  id: string;
  name: string;
  department: string | null;
  message: string;
  shape: Shape;
  color: string;
  icon: string;
  created_at: number;
}

db.exec(`
  CREATE TABLE IF NOT EXISTS ornaments (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    department  TEXT,
    message     TEXT NOT NULL,
    shape       TEXT NOT NULL,
    color       TEXT NOT NULL,
    icon        TEXT NOT NULL,
    created_at  INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS ornaments_created_at ON ornaments (created_at);
`);
