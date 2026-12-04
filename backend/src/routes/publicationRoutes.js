import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";
import {
  listPublications,
  lookupDoi,
  createPublication,
  updatePublication,
  deletePublication,
} from "../controllers/publicationController.js";

const router = Router();

router.get("/", listPublications);
router.get("/doi-lookup", protect, checkPermission("publications"), lookupDoi);
router.post("/", protect, checkPermission("publications"), createPublication);
router.put("/:id", protect, checkPermission("publications"), updatePublication);
router.delete("/:id", protect, checkPermission("publications"), deletePublication);

export default router;
