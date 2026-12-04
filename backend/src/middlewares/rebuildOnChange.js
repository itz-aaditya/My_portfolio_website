import { scheduleFrontendRebuild } from "../utils/frontendRebuild.js";

// Content that appears on the public site (and so in the prebuilt HTML).
// Excludes auth, users, logs, uploads and contact messages — changing those
// doesn't change any public page.
const PUBLIC_CONTENT = /^\/(about|services|projects|gallery|blogs|testimonials|experience|credentials|publications|settings)(\/|$)/;

const WRITE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

// Mounted on /api: after any successful write to public content, schedule a
// frontend rebuild (debounced; no-op unless FRONTEND_DEPLOY_HOOK_URL is set).
export const rebuildOnContentChange = (req, res, next) => {
  if (WRITE_METHODS.has(req.method) && PUBLIC_CONTENT.test(req.path)) {
    res.on("finish", () => {
      if (res.statusCode >= 200 && res.statusCode < 300) scheduleFrontendRebuild();
    });
  }
  next();
};
