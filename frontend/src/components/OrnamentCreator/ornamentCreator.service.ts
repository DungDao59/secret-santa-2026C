import { endpoints } from "../../config/endpoints";
import type { Ornament } from "../../config/ornament";
import { request } from "../../utils/api";

export interface CreatePayload {
  name: string;
  department: string | null;
  message: string;
  kind: "template" | "drawing";
  shape: Ornament["shape"];
  color: string;
  icon: Ornament["icon"];
  /** PNG data URL, only for kind "drawing". */
  drawing?: string;
}

export const createOrnament = (payload: CreatePayload) =>
  request<Ornament>(endpoints.ornaments, { method: "POST", body: JSON.stringify(payload) }).then((r) => r.data);
