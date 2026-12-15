import { serialize } from "../../shared/dto";
import type { OrnamentRow } from "./ornaments.model";

export interface OrnamentDto {
  id: string;
  name: string;
  department: string | null;
  message: string;
  shape: string;
  color: string;
  icon: string;
  createdAt: string;
}

export const toOrnamentDto = (row: OrnamentRow) => serialize({ ...row }) as unknown as OrnamentDto;
