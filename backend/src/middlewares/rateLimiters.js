import net from "node:net";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";

const isProduction = process.env.NODE_ENV === "production";

// Who is this request from? The API sits behind Cloudflare and then Render's
// proxy, and `trust proxy` only accounts for one hop — so `req.ip` is the
// Cloudflare edge server, shared by every visitor routed through it. Keying on
// that made whole regions share one budget (and hit 429s together).
//
// Cloudflare puts the real visitor IP in CF-Connecting-IP, so prefer it.
// Trade-off: a client that bypasses Cloudflare (calling the *.onrender.com
// address directly) can forge this header to dodge the limit. Set
// TRUST_CF_CONNECTING_IP=false if the API is ever served without Cloudflare.
const trustCloudflareHeader = process.env.TRUST_CF_CONNECTING_IP !== "false";

export const clientKey = (req) => {
  const cfIp = trustCloudflareHeader ? req.get("cf-connecting-ip")?.trim() : undefined;
  const ip = cfIp && net.isIP(cfIp) ? cfIp : req.ip;
  // Groups an IPv6 address by its /56 subnet, so one user can't rotate through
  // their many IPv6 addresses to get a fresh budget each time.
  return ipKeyGenerator(ip);
};

// Rate limiting is a production-abuse concern, not a dev-server one — in dev,
// React StrictMode double-invokes effects and pages like the homepage fire
// several parallel GETs per mount, so a production-tight ceiling gets hit
// almost immediately from normal navigation. Limiters are real (and this
// strict) only in production; elsewhere they're a no-op passthrough.
const buildLimiter = (options) => {
  const limiter = rateLimit({ keyGenerator: clientKey, ...options });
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
