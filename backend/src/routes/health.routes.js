import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

const DB_STATES = ["disconnected", "connected", "connecting", "disconnecting"];

// GET /api/health
router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is running",
    uptime: Number(process.uptime().toFixed(2)),
    environment: process.env.NODE_ENV || "development",
    database: DB_STATES[mongoose.connection.readyState] || "unknown",
    timestamp: new Date().toISOString(),
  });
});

export default router;
