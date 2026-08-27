import ActivityLog from "../models/ActivityLog.js";

// Records an admin action for the superadmin activity log. Never throws —
// a logging failure must not break the actual request it's describing.
export const logActivity = async ({ user, action, resource, summary }) => {
  try {
    await ActivityLog.create({
      user: user?._id,
      username: user?.username || "system",
      action,
      resource,
      summary,
    });
  } catch (err) {
    console.error("[activityLog] failed to record:", err.message);
  }
};
