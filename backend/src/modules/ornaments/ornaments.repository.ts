import { db } from "../../config/database";
import type { OrnamentRow } from "./ornaments.model";

// No per-user scoping: the product has no accounts (brief §4). Writes are create-only for the public; delete is admin-gated upstream.
export const ornamentRepository = {
  insert(row: OrnamentRow) {
    db.prepare(
      `INSERT INTO ornaments (id, name, department, message, shape, color, icon, created_at)
       VALUES ($id, $name, $department, $message, $shape, $color, $icon, $created_at)`,
    ).run({ ...row });
  },
  findById(id: string) {
    return db.prepare(`SELECT * FROM ornaments WHERE id = $id`).get({ id }) as OrnamentRow | undefined;
  },
  list(limit: number, offset: number) {
    return db
      .prepare(`SELECT * FROM ornaments ORDER BY created_at ASC LIMIT $limit OFFSET $offset`)
      .all({ limit, offset }) as unknown as OrnamentRow[];
  },
  count() {
    return (db.prepare(`SELECT COUNT(*) AS n FROM ornaments`).get() as { n: number }).n;
  },
  remove(id: string) {
    return Number(db.prepare(`DELETE FROM ornaments WHERE id = $id`).run({ id }).changes) > 0;
  },
};
