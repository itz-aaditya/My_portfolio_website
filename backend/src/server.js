import "dotenv/config";

import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoSanitize from "express-mongo-sanitize";

import connectDB from "./config/db.js";
import { apiLimiter } from "./middlewares/rateLimiters.js";
import { requireCsrfHeader } from "./middlewares/csrfMiddleware.js";
import { rebuildOnContentChange } from "./middlewares/rebuildOnChange.js";
import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import aboutRoutes from "./routes/aboutRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import experienceRoutes from "./routes/experienceRoutes.js";
import credentialRoutes from "./routes/credentialRoutes.js";
import publicationRoutes from "./routes/publicationRoutes.js";
import galleryRoutes from "./routes/galleryRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import testimonialRoutes from "./routes/testimonialRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import logRoutes from "./routes/logRoutes.js";
import { getSitemap } from "./controllers/sitemapController.js";
import { notFound, errorHandler } from "./middlewares/error.middleware.js";

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === "production";

// CORS is strictly bound to this single origin — never widened with a wildcard
// or a fallback, since credentialed requests (cookies) require an exact match.
if (isProduction && !process.env.CLIENT_URL) {
  console.error(
    "[server] CLIENT_URL is not set in production. Refusing to start: every " +
      "cross-origin request from the real frontend would otherwise be silently " +
      "blocked by CORS instead of failing loudly here."
  );
  process.exit(1);
}
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// Behind a proxy (Render/Railway/Nginx) so rate-limit sees the real client IP.
app.set("trust proxy", 1);

/* ---------------------------- Security & parsing --------------------------- */

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true, // required for httpOnly JWT cookies
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    maxAge: 600, // let browsers cache preflight results for 10 minutes
  })
);

// JSON only. No urlencoded parser on purpose: the frontend never sends form
// bodies, and accepting them is what lets a cross-site <form> drive the API.
// 2mb is ample for blog HTML — images go straight to Cloudinary, not through here.
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

// Strip `$` and `.` operators out of user input to block NoSQL injection.
app.use(mongoSanitize({ replaceWith: "_" }));

/* ------------------------------ Health check ------------------------------ */

// Registered BEFORE the rate limiter on purpose. The hosting platform polls
// this every few seconds from one IP; counted against apiLimiter it exhausted
// the 200-per-15-min budget, got 429s, and the platform marked the service
// unhealthy and restarted it. It's a read-only status probe, safe unlimited.
app.use("/api/health", healthRoutes);

/* ------------------------------ Rate limiting ------------------------------ */

app.use("/api", apiLimiter);

/* ---------------------------------- CSRF ---------------------------------- */

app.use("/api", requireCsrfHeader);

// Rebuild the prerendered frontend after public content changes.
app.use("/api", rebuildOnContentChange);

/* --------------------------------- Routes --------------------------------- */

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/about", aboutRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/experience", experienceRoutes);
app.use("/api/credentials", credentialRoutes);
app.use("/api/publications", publicationRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/testimonials", testimonialRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/logs", logRoutes);

app.get("/", (req, res) => {
  res.json({ success: true, message: "my-cms-portfolio API" });
});

// Not under /api — conventional path, and robots.txt's Sitemap: directive
// can point cross-origin here even though the frontend serves robots.txt itself.
app.get("/sitemap.xml", getSitemap);

/* ---------------------------- Error middlewares ---------------------------- */

app.use(notFound);
app.use(errorHandler);

/* --------------------------------- Startup -------------------------------- */

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(
      `[server] Running in ${process.env.NODE_ENV || "development"} mode on http://localhost:${PORT}`
    );
  });
};

start();

// Don't leave the process in a broken state on an unhandled rejection.
process.on("unhandledRejection", (err) => {
  console.error(`[server] Unhandled rejection: ${err.message}`);
  process.exit(1);
});

export default app;
