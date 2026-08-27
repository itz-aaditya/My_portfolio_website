import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { checkRole } from "../middlewares/rbacMiddleware.js";
import { listLogs, deleteLog, deleteLogs } from "../controllers/logController.js";

const router = Router();

router.use(protect, checkRole(["superadmin"]));

router.get("/", listLogs);
router.delete("/:id", deleteLog);
router.delete("/", deleteLogs);

export default router;
