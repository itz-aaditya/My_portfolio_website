// CSRF guard for cookie-authenticated requests.
//
// In production the auth cookie may be SameSite=None (frontend and API on
// different sites), so the browser attaches it to requests started by ANY
// site. CORS alone doesn't stop that: it only blocks reading the response —
// a cross-site <form> POST still executes.
//
// Requiring a custom header closes the hole: an HTML form can't set custom
// headers, and a cross-origin fetch/XHR that sets one must pass a CORS
// preflight first, which only CLIENT_URL can. Our axios client (frontend
// src/services/api.js) sends this header on every request.
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
export const CSRF_HEADER = "x-requested-with";
const CSRF_HEADER_VALUE = "XMLHttpRequest";

export const requireCsrfHeader = (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) return next();

  if (req.get(CSRF_HEADER) !== CSRF_HEADER_VALUE) {
    res.status(403);
    return next(new Error("Forbidden: missing or invalid X-Requested-With header"));
  }

  next();
};
