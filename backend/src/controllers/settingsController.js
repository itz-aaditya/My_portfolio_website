import asyncHandler from "../utils/asyncHandler.js";
import Settings, { SECTION_NAMES } from "../models/Settings.js";
import { logActivity } from "../utils/activityLog.js";

const getOrCreateSettings = async () => {
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});
  return settings;
};

// GET /api/settings — public
export const getSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  res.status(200).json({ success: true, sections: settings.sections });
});

// PATCH /api/settings/:section — requires the permission matching that section
// (superadmin bypasses, same as everywhere else). Not permission-gated via
// middleware since the permission name is dynamic here.
export const updateSectionVisibility = asyncHandler(async (req, res) => {
  const { section } = req.params;
  const { enabled } = req.body;

  if (!SECTION_NAMES.includes(section)) {
    res.status(400);
    throw new Error(`Invalid section. Must be one of: ${SECTION_NAMES.join(", ")}`);
  }

  if (typeof enabled !== "boolean") {
    res.status(400);
    throw new Error("enabled must be a boolean");
  }

  if (!req.user.hasPermission(section)) {
    res.status(403);
    throw new Error(`Forbidden: missing '${section}' permission`);
  }

  const settings = await getOrCreateSettings();
  settings.sections[section] = enabled;
  await settings.save();

  await logActivity({
    user: req.user,
    action: "toggle",
    resource: "settings",
    summary: `${enabled ? "Enabled" : "Disabled"} the "${section}" section on the public site`,
  });

  res.status(200).json({ success: true, sections: settings.sections });
});
