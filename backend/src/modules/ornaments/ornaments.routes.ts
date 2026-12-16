import { Router } from "express";
import { validate } from "../../middleware/validate";
import { ornamentController } from "./ornaments.controller";
import { validateCreateOrnament, validateListQuery } from "./ornaments.validator";

export const ornamentRoutes = Router()
  .get("/", validate(validateListQuery, "query"), ornamentController.list)
  .post("/", validate(validateCreateOrnament), ornamentController.create)
  .get("/:id", ornamentController.get)
  .get("/:id/drawing.png", ornamentController.drawing);
