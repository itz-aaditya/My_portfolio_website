import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";
import { contactLimiter } from "../middlewares/rateLimiters.js";
import {
  createContact,
  listContacts,
  markContactRead,
  deleteContact,
} from "../controllers/contactController.js";

const router = Router();

router.post("/", contactLimiter, createContact);
router.get("/", protect, checkPermission("contacts"), listContacts);
router.patch("/:id/read", protect, checkPermission("contacts"), markContactRead);
router.delete("/:id", protect, checkPermission("contacts"), deleteContact);

export default router;
