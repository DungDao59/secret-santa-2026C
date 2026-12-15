import { Router } from "express";
import { authorize } from "../../middleware/authorize";
import { adminController } from "./admin.controller";

export const adminRoutes = Router().delete("/ornaments/:id", authorize, adminController.deleteOrnament);
