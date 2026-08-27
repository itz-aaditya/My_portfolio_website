import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";
import {
  listProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../controllers/projectController.js";

const router = Router();

router.get("/", listProjects);
router.post("/", protect, checkPermission("projects"), createProject);
router.put("/:id", protect, checkPermission("projects"), updateProject);
router.delete("/:id", protect, checkPermission("projects"), deleteProject);

export default router;
