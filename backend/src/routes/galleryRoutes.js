import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";
import {
  listGallery,
  createGalleryItem,
  deleteGalleryItem,
} from "../controllers/galleryController.js";

const router = Router();

router.get("/", listGallery);
router.post("/", protect, checkPermission("gallery"), createGalleryItem);
router.delete("/:id", protect, checkPermission("gallery"), deleteGalleryItem);

export default router;
