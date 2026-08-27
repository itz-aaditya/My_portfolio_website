import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";
import {
  listTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from "../controllers/testimonialController.js";

const router = Router();

router.get("/", listTestimonials);
router.post("/", protect, checkPermission("testimonials"), createTestimonial);
router.put("/:id", protect, checkPermission("testimonials"), updateTestimonial);
router.delete("/:id", protect, checkPermission("testimonials"), deleteTestimonial);

export default router;
