import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { getSettings, updateSectionVisibility } from "../controllers/settingsController.js";

const router = Router();

router.get("/", getSettings);
router.patch("/:section", protect, updateSectionVisibility);

export default router;
