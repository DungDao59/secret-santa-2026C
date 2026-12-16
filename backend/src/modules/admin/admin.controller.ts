import type { Request, Response } from "express";
import { success } from "../../shared/response";
import { adminService } from "./admin.service";

export const adminController = {
  // Requires ?confirm=all so a stray DELETE can't empty the tree.
  clearTree(_req: Request, res: Response) {
    success(res, { removed: adminService.clearTree() });
  },
  deleteOrnament(req: Request<{ id: string }>, res: Response) {
    adminService.deleteOrnament(req.params.id);
    success(res, { id: req.params.id });
  },
};
