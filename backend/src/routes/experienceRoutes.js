import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";
import {
  listExperience,
  createExperience,
  updateExperience,
  deleteExperience,
} from "../controllers/experienceController.js";

const router = Router();

router.get("/", listExperience);
router.post("/", protect, checkPermission("experience"), createExperience);
router.put("/:id", protect, checkPermission("experience"), updateExperience);
router.delete("/:id", protect, checkPermission("experience"), deleteExperience);

export default router;
