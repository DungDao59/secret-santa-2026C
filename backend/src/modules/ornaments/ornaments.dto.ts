import { serialize } from "../../shared/dto";
import type { OrnamentListRow } from "./ornaments.model";

export interface OrnamentDto {
  id: string;
  name: string;
  department: string | null;
  message: string;
  kind: "template" | "drawing";
  shape: string;
  color: string;
  icon: string;
  slot: number;
  hasDrawing: boolean;
  createdAt: string;
}

export const toOrnamentDto = (row: OrnamentListRow) =>
  ({ ...serialize({ ...row }), hasDrawing: Boolean(row.has_drawing) }) as unknown as OrnamentDto;
