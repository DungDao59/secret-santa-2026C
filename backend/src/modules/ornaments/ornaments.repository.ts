import { db } from "../../config/database";
import type { OrnamentListRow, OrnamentRow } from "./ornaments.model";

// Every column except the drawing bytes, plus a flag saying whether a drawing exists.
const LIST_COLUMNS = `id, name, department, message, kind, shape, color, icon, slot, created_at,
  (drawing IS NOT NULL) AS has_drawing`;

// No per-user scoping: the product has no accounts (brief §4). Writes are create-only for the public; delete is admin-gated upstream.
export const ornamentRepository = {
  insert(row: OrnamentRow & { drawing: Uint8Array | null }) {
    db.prepare(
      `INSERT INTO ornaments (id, name, name_key, department, message, kind, shape, color, icon, drawing, slot, created_at)
       VALUES ($id, $name, $name_key, $department, $message, $kind, $shape, $color, $icon, $drawing, $slot, $created_at)`,
    ).run({ ...row });
  },
  findById(id: string) {
    return db.prepare(`SELECT ${LIST_COLUMNS} FROM ornaments WHERE id = $id`).get({ id }) as OrnamentListRow | undefined;
  },
  findDrawing(id: string) {
    const row = db.prepare(`SELECT drawing FROM ornaments WHERE id = $id`).get({ id }) as { drawing: Uint8Array | null } | undefined;
    return row?.drawing ?? null;
  },
  nameTaken(nameKey: string) {
    return db.prepare(`SELECT 1 FROM ornaments WHERE name_key = $nameKey`).get({ nameKey }) !== undefined;
  },
  usedSlots() {
    return (db.prepare(`SELECT slot FROM ornaments`).all() as { slot: number }[]).map((r) => r.slot);
  },
  list(limit: number, offset: number) {
    return db
      .prepare(`SELECT ${LIST_COLUMNS} FROM ornaments ORDER BY created_at ASC LIMIT $limit OFFSET $offset`)
      .all({ limit, offset }) as unknown as OrnamentListRow[];
  },
  count() {
    return (db.prepare(`SELECT COUNT(*) AS n FROM ornaments`).get() as { n: number }).n;
  },
  allIds() {
    return (db.prepare(`SELECT id FROM ornaments`).all() as { id: string }[]).map((r) => r.id);
  },
  removeAll() {
    return Number(db.prepare(`DELETE FROM ornaments`).run().changes);
  },
  remove(id: string) {
    return Number(db.prepare(`DELETE FROM ornaments WHERE id = $id`).run({ id }).changes) > 0;
  },
};
