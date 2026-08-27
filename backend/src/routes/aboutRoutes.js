import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";
import { getAbout, upsertAbout } from "../controllers/aboutController.js";

const router = Router();

router.get("/", getAbout);
router.put("/", protect, checkPermission("about"), upsertAbout);

export default router;
