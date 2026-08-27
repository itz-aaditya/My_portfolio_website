import asyncHandler from "../utils/asyncHandler.js";
import { generateToken, cookieOptions, COOKIE_NAME } from "../utils/token.js";
import User from "../models/User.js";
import { logActivity } from "../utils/activityLog.js";

const toPublicUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  role: user.role,
  permissions: user.permissions,
  isActive: user.isActive,
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    "+password"
  );

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error("Your account has been deactivated. Contact the super admin.");
  }

  const token = generateToken(user._id);
  res.cookie(COOKIE_NAME, token, cookieOptions());

  await logActivity({ user, action: "login", resource: "auth", summary: `${user.username} logged in` });

  res.status(200).json({
    success: true,
    user: toPublicUser(user),
  });
});

// POST /api/auth/logout
export const logout = asyncHandler(async (req, res) => {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: undefined });
  res.status(200).json({ success: true, message: "Logged out successfully" });
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: toPublicUser(req.user),
  });
});
