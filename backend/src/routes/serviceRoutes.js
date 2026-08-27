import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";
import {
  listServices,
  createService,
  updateService,
  deleteService,
} from "../controllers/serviceController.js";

const router = Router();

router.get("/", listServices);
router.post("/", protect, checkPermission("services"), createService);
router.put("/:id", protect, checkPermission("services"), updateService);
router.delete("/:id", protect, checkPermission("services"), deleteService);

export default router;
