import asyncHandler from "../utils/asyncHandler.js";
import About from "../models/About.js";
import { logActivity } from "../utils/activityLog.js";

// GET /api/about — public. "about" is a singleton section, so a not-yet-configured
// site returns success with about: null rather than a 404.
export const getAbout = asyncHandler(async (req, res) => {
  const about = await About.findOne();
  res.status(200).json({ success: true, about: about || null });
});

// PUT /api/about — permission: about. Creates the singleton on first save, updates it after.
export const upsertAbout = asyncHandler(async (req, res) => {
  const { name, title, bio, profileImage, tags, infoCards, resumeUrl, socialLinks, stats } = req.body;

  if (!name || !title || !bio) {
    res.status(400);
    throw new Error("name, title and bio are required");
  }

  if (stats !== undefined) {
    const isValid = Array.isArray(stats) && stats.every((s) => s && s.label && s.value);
    if (!isValid) {
      res.status(400);
      throw new Error("stats must be an array of { label, value } objects");
    }
  }

  if (tags !== undefined && !Array.isArray(tags)) {
    res.status(400);
    throw new Error("tags must be an array of strings");
  }

  if (infoCards !== undefined) {
    const isValid = Array.isArray(infoCards) && infoCards.every((c) => c && c.label && c.value);
    if (!isValid) {
      res.status(400);
      throw new Error("infoCards must be an array of { label, value, icon? } objects");
    }
  }

  const payload = {
    name,
    title,
    bio,
    profileImage: profileImage || "",
    tags: tags || [],
    infoCards: infoCards || [],
    resumeUrl: resumeUrl || "",
    socialLinks: socialLinks || {},
    stats: stats || [],
  };

  const existing = await About.findOne();
  const about = existing
    ? await About.findByIdAndUpdate(existing._id, payload, {
        new: true,
        runValidators: true,
      })
    : await About.create(payload);

  await logActivity({
    user: req.user,
    action: existing ? "update" : "create",
    resource: "about",
    summary: `${existing ? "Updated" : "Set up"} the About section`,
  });

  res.status(200).json({ success: true, about });
});
