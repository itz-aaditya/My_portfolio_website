import jwt from "jsonwebtoken";

const COOKIE_NAME = "token";

export const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// Shared cookie options so login/logout always agree on how the cookie was set.
export const cookieOptions = () => {
  const days = Number(process.env.COOKIE_EXPIRES_DAYS) || 7;
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: days * 24 * 60 * 60 * 1000,
    path: "/",
  };
};

export { COOKIE_NAME };
