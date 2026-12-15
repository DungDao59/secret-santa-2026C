import { endpoints } from "../../config/endpoints";
import type { Ornament } from "../../config/ornament";
import { request } from "../../utils/api";

// shortcut: loads one page of up to 500 ornaments; paginate if the club tree ever outgrows that.
export const fetchOrnaments = () => request<Ornament[]>(`${endpoints.ornaments}?limit=500`).then((r) => r.data);
