import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { getUploadSignature } from "../controllers/uploadController.js";

const router = Router();

router.post("/signature", protect, getUploadSignature);

export default router;
