import jwt from "jsonwebtoken";

const COOKIE_NAME = "token";

export const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// SameSite for the auth cookie.
// - "lax": use when frontend and API share a site (e.g. example.com +
//   api.example.com). The cookie is first-party, so Safari/Firefox tracking
//   protection never blocks it, and browsers won't send it on cross-site POSTs.
// - "none": only needed when they're on unrelated domains (e.g. *.vercel.app +
//   *.onrender.com). Works in Chrome but can be blocked as a third-party cookie.
// Production defaults to "none" so existing cross-domain deployments keep
// working; set COOKIE_SAMESITE=lax once the API is on a subdomain of the site.
const resolveSameSite = () => {
  const isProduction = process.env.NODE_ENV === "production";
  const configured = (process.env.COOKIE_SAMESITE || "").toLowerCase();
  if (["lax", "strict", "none"].includes(configured)) {
    // SameSite=None is rejected by browsers unless the cookie is also Secure.
    return configured === "none" && !isProduction ? "lax" : configured;
  }
  return isProduction ? "none" : "lax";
};

// Shared cookie options so login/logout always agree on how the cookie was set.
export const cookieOptions = () => {
  const days = Number(process.env.COOKIE_EXPIRES_DAYS) || 7;
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: resolveSameSite(),
    maxAge: days * 24 * 60 * 60 * 1000,
    path: "/",
  };
};

export { COOKIE_NAME };
