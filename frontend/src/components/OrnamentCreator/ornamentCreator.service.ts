import { endpoints } from "../../config/endpoints";
import type { Ornament } from "../../config/ornament";
import { request } from "../../utils/api";

export type OrnamentDraft = Pick<Ornament, "name" | "message" | "shape" | "color" | "icon"> & { department: string };

export const createOrnament = (draft: OrnamentDraft) =>
  request<Ornament>(endpoints.ornaments, { method: "POST", body: JSON.stringify(draft) }).then((r) => r.data);
