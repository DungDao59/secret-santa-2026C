import { endpoints } from "../config/endpoints";
import type { Ornament } from "../config/ornament";
import { request } from "../utils/api";

// The tree holds at most 48 ornaments, so one page is always the whole tree.
export const fetchOrnaments = () => request<Ornament[]>(`${endpoints.ornaments}?limit=500`).then((r) => r.data);
