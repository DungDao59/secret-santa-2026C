import { Router } from "express";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import { adminController } from "./admin.controller";
import { validateClearTree } from "./admin.validator";

export const adminRoutes = Router()
  .delete("/ornaments", authorize, validate(validateClearTree, "query"), adminController.clearTree)
  .delete("/ornaments/:id", authorize, adminController.deleteOrnament);
