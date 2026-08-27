import asyncHandler from "../utils/asyncHandler.js";
import User, { PERMISSIONS } from "../models/User.js";
import { logActivity } from "../utils/activityLog.js";

const toPublicUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  role: user.role,
  permissions: user.permissions,
  isActive: user.isActive,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const validatePermissions = (permissions = []) => {
  if (!Array.isArray(permissions)) {
    return { valid: false, message: "Permissions must be an array of strings" };
  }
  const invalid = permissions.filter((p) => !PERMISSIONS.includes(p));
  if (invalid.length > 0) {
    return {
      valid: false,
      message: `Invalid permission(s): ${invalid.join(", ")}. Allowed: ${PERMISSIONS.join(", ")}`,
    };
  }
  return { valid: true };
};

// POST /api/users — superadmin creates a sub-admin with checkbox-style permissions
export const createSubAdmin = asyncHandler(async (req, res) => {
  const { username, email, password, permissions = [] } = req.body;

  if (!username || !email || !password) {
    res.status(400);
    throw new Error("username, email and password are required");
  }

  const { valid, message } = validatePermissions(permissions);
  if (!valid) {
    res.status(400);
    throw new Error(message);
  }

  const existing = await User.findOne({
    $or: [{ email: email.toLowerCase().trim() }, { username: username.trim() }],
  });
  if (existing) {
    res.status(400);
    throw new Error("A user with this email or username already exists");
  }

  const user = await User.create({
    username: username.trim(),
    email: email.toLowerCase().trim(),
    password,
    role: "admin", // this endpoint can only ever create sub-admins, never another superadmin
    permissions,
    isActive: true,
  });

  await logActivity({
    user: req.user,
    action: "create",
    resource: "user",
    summary: `Created sub-admin "${user.username}" with permissions: ${permissions.join(", ") || "none"}`,
  });

  res.status(201).json({ success: true, user: toPublicUser(user) });
});

// GET /api/users — list all admins/superadmins
export const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    count: users.length,
    users: users.map(toPublicUser),
  });
});

// PATCH /api/users/:id/toggle-active
export const toggleActive = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (String(user._id) === String(req.user._id)) {
    res.status(400);
    throw new Error("You cannot deactivate your own account");
  }

  user.isActive = !user.isActive;
  await user.save();

  await logActivity({
    user: req.user,
    action: "update",
    resource: "user",
    summary: `${user.isActive ? "Activated" : "Deactivated"} sub-admin "${user.username}"`,
  });

  res.status(200).json({ success: true, user: toPublicUser(user) });
});

// PATCH /api/users/:id/reset-password
export const resetPassword = asyncHandler(async (req, res) => {
  const { newPassword } = req.body;

  if (!newPassword || newPassword.length < 6) {
    res.status(400);
    throw new Error("newPassword is required and must be at least 6 characters");
  }

  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  user.password = newPassword; // pre-save hook re-hashes it
  await user.save();

  await logActivity({
    user: req.user,
    action: "update",
    resource: "user",
    summary: `Reset password for sub-admin "${user.username}"`,
  });

  res.status(200).json({
    success: true,
    message: `Password reset for ${user.email}`,
  });
});
