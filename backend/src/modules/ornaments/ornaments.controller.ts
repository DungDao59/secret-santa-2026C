import type { Request, Response } from "express";
import { success } from "../../shared/response";
import { ornamentService } from "./ornaments.service";

export const ornamentController = {
  list(_req: Request, res: Response) {
    const { page, limit } = res.locals.input;
    const { items, meta } = ornamentService.list(page, limit);
    success(res, items, meta);
  },
  get(req: Request<{ id: string }>, res: Response) {
    success(res, ornamentService.get(req.params.id));
  },
  create(_req: Request, res: Response) {
    success(res, ornamentService.create(res.locals.input), undefined, 201);
  },
};
