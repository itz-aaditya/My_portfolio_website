import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { checkRole } from "../middlewares/rbacMiddleware.js";
import {
  createSubAdmin,
  listUsers,
  toggleActive,
  resetPassword,
} from "../controllers/userController.js";

const router = Router();

// Everything under /api/users is superadmin-only.
router.use(protect, checkRole(["superadmin"]));

router.route("/").get(listUsers).post(createSubAdmin);

router.patch("/:id/toggle-active", toggleActive);
router.patch("/:id/reset-password", resetPassword);

export default router;
