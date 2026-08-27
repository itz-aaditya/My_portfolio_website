import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";
import {
  listBlogs,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
} from "../controllers/blogController.js";

const router = Router();

router.get("/", listBlogs);
router.get("/:slug", getBlogBySlug);
router.post("/", protect, checkPermission("blogs"), createBlog);
router.put("/:id", protect, checkPermission("blogs"), updateBlog);
router.delete("/:id", protect, checkPermission("blogs"), deleteBlog);

export default router;
