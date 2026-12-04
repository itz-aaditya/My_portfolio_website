import jwt from "jsonwebtoken";
import asyncHandler from "../utils/asyncHandler.js";
import { COOKIE_NAME } from "../utils/token.js";
import User from "../models/User.js";

// Requires a valid JWT in the httpOnly "token" cookie and loads the user onto req.user.
export const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    res.status(401);
    throw new Error("Not authorized, no token provided");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    res.status(401);
    throw new Error("Not authorized, invalid or expired token");
  }

  const user = await User.findById(decoded.id).select("+passwordChangedAt");

  if (!user) {
    res.status(401);
    throw new Error("Not authorized, user no longer exists");
  }

  if (user.changedPasswordAfter(decoded.iat)) {
    res.status(401);
    throw new Error("Password was changed. Please log in again.");
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error("Your account has been deactivated. Contact the super admin.");
  }

  req.user = user;
  next();
});
