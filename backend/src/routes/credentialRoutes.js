import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";
import {
  listCredentials,
  createCredential,
  updateCredential,
  deleteCredential,
} from "../controllers/credentialController.js";

const router = Router();

router.get("/", listCredentials);
router.post("/", protect, checkPermission("credentials"), createCredential);
router.put("/:id", protect, checkPermission("credentials"), updateCredential);
router.delete("/:id", protect, checkPermission("credentials"), deleteCredential);

export default router;
