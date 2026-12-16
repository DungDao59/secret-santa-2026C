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
  // Drawings are served as plain PNGs so lists stay small and browsers can cache them.
  drawing(req: Request<{ id: string }>, res: Response) {
    const png = ornamentService.drawing(req.params.id);
    res.type("png").set("Cache-Control", "public, max-age=31536000, immutable").send(Buffer.from(png));
  },
  create(_req: Request, res: Response) {
    success(res, ornamentService.create(res.locals.input), undefined, 201);
  },
};
