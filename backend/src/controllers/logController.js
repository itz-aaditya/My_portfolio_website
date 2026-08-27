import asyncHandler from "../utils/asyncHandler.js";
import ActivityLog from "../models/ActivityLog.js";
import { logActivity } from "../utils/activityLog.js";

// GET /api/logs — superadmin only.
// Optional filters: ?action=create&resource=service&user=admin&from=2026-01-01&to=2026-01-31
export const listLogs = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 100, 200);
  const { action, resource, user, from, to } = req.query;

  const filter = {};
  if (action) filter.action = action;
  if (resource) filter.resource = resource;
  if (user) filter.username = { $regex: user, $options: "i" };

  if (from || to) {
    filter.createdAt = {};
    if (from) {
      const fromDate = new Date(from);
      if (Number.isNaN(fromDate.getTime())) {
        res.status(400);
        throw new Error("Invalid 'from' date");
      }
      filter.createdAt.$gte = fromDate;
    }
    if (to) {
      const toDate = new Date(to);
      if (Number.isNaN(toDate.getTime())) {
        res.status(400);
        throw new Error("Invalid 'to' date");
      }
      // Treat a bare date (no time component) as covering the whole day.
      if (!to.includes("T")) toDate.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = toDate;
    }
  }

  const logs = await ActivityLog.find(filter).sort({ createdAt: -1 }).limit(limit);
  res.status(200).json({ success: true, count: logs.length, logs });
});

// DELETE /api/logs/:id — superadmin only. Deletes one log entry.
export const deleteLog = asyncHandler(async (req, res) => {
  const log = await ActivityLog.findById(req.params.id);
  if (!log) {
    res.status(404);
    throw new Error("Log entry not found");
  }

  await log.deleteOne();
  res.status(200).json({ success: true, message: "Log entry deleted" });
});

// DELETE /api/logs — superadmin only.
// Body: { ids: string[] } deletes just those entries; an empty body clears everything.
export const deleteLogs = asyncHandler(async (req, res) => {
  const ids = req.body?.ids;

  if (ids !== undefined) {
    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400);
      throw new Error("ids must be a non-empty array");
    }
    const result = await ActivityLog.deleteMany({ _id: { $in: ids } });
    res.status(200).json({
      success: true,
      message: `Deleted ${result.deletedCount} log ${result.deletedCount === 1 ? "entry" : "entries"}`,
    });
    return;
  }

  const result = await ActivityLog.deleteMany({});

  // Clearing the whole trail is itself worth a trace — leaves exactly one
  // entry behind documenting who wiped it and when, rather than zero.
  await logActivity({
    user: req.user,
    action: "delete",
    resource: "logs",
    summary: `Cleared all activity logs (${result.deletedCount} ${result.deletedCount === 1 ? "entry" : "entries"} removed)`,
  });

  res.status(200).json({
    success: true,
    message: `Cleared ${result.deletedCount} log ${result.deletedCount === 1 ? "entry" : "entries"}`,
  });
});
