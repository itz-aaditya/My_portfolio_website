import rateLimit from "express-rate-limit";

const isProduction = process.env.NODE_ENV === "production";

// Rate limiting is a production-abuse concern, not a dev-server one — in dev,
// React StrictMode double-invokes effects and pages like the homepage fire
// several parallel GETs per mount, so a production-tight ceiling gets hit
// almost immediately from normal navigation. Limiters are real (and this
// strict) only in production; elsewhere they're a no-op passthrough.
const buildLimiter = (options) => {
  const limiter = rateLimit(options);
  return isProduction ? limiter : (req, res, next) => next();
};

// General ceiling for all /api traffic.
export const apiLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests from this IP, please try again later.",
  },
});

// Tighter limit on login specifically, to slow down credential-stuffing/brute-force attempts.
export const authLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

// The contact form is public and triggers an outbound email, so it's a spam/abuse
// vector beyond the general API limiter — cap it separately.
export const contactLimiter = buildLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many contact submissions from this IP. Please try again later.",
  },
});
