import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // Denormalized so the log stays readable even if the user is later deleted.
    username: {
      type: String,
      default: "system",
    },
    action: {
      type: String,
      required: true, // e.g. "login", "create", "update", "delete", "toggle"
    },
    resource: {
      type: String,
      required: true, // e.g. "auth", "about", "service", "project", "gallery", "blog", "experience", "credential", "publication", "user", "settings"
    },
    summary: {
      type: String,
      required: true, // human-readable, e.g. "Created service 'Web Development'"
    },
  },
  { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });

const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);

export default ActivityLog;
