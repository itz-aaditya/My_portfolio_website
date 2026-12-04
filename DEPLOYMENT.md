# Deployment Guide — my-cms-portfolio

Two independent deployments: the `backend/` Express API and the `frontend/` Vite SPA.
Deploy the backend first — the frontend build needs its live URL.

## 1. Backend — Render or Railway

Both platforms work the same way for this app: a Node web service, no build step, started with `npm start`.

**Settings**
| Setting | Value |
|---|---|
| Root directory | `backend` |
| Build command | `npm install` |
| Start command | `npm start` |
| Node version | 18+ (set via `engines` in package.json, or the platform's Node version picker) |

**Environment variables** (set in the platform's dashboard — never commit real values):

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | Usually auto-provided by the platform; leave unset or match their default |
| `MONGO_URI` | Your MongoDB Atlas connection string (see below) |
| `JWT_SECRET` | A long random string — generate a new one for production, don't reuse the dev one |
| `JWT_EXPIRES_IN` | `7d` |
| `COOKIE_EXPIRES_DAYS` | `7` |
| `COOKIE_SAMESITE` | `lax` if the API is on a subdomain of your site (recommended, see 2b), else leave unset |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | From your Cloudinary dashboard |
| `CLIENT_URL` | The deployed **frontend** URL, e.g. `https://your-app.vercel.app` — no trailing slash |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | Real SMTP creds — the Ethereal dev fallback is disabled in production (see [sendEmail.js](backend/src/utils/sendEmail.js)) |
| `ADMIN_NOTIFY_EMAIL` | Where contact-form submissions get emailed |

**Why `CLIENT_URL` matters:** CORS is strictly bound to this single value (`server.js`), and the server now **refuses to start** in production if it's unset — this is intentional, so a CORS misconfiguration fails loudly at boot instead of silently blocking every request from your real frontend later.

**MongoDB Atlas**: in Network Access, whitelist Render/Railway's outbound IPs, or `0.0.0.0/0` if the platform uses dynamic egress IPs (common on their free/starter tiers).

**First superadmin**: after the first deploy, run the seed script once via the platform's shell/console (or a one-off job):
```
npm run seed:admin
```
This reads `SUPERADMIN_USERNAME` / `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD` from env — set those too, at least temporarily, then rotate the password after first login.

## 2. Frontend — Render Static Site (or Vercel / Netlify)

**Settings**
| Setting | Value |
|---|---|
| Root directory | `frontend` |
| Build command | `npm run build` |
| Output directory | `dist` |

**Environment variables:**

| Variable | Value |
|---|---|
| `VITE_API_URL` | The deployed **backend** URL, e.g. `https://your-api.onrender.com` (no `/api` suffix — [api.js](frontend/src/services/api.js) appends it) |

**SPA routing fallback** (so refreshing `/admin/blogs` or `/blog/some-post` doesn't 404 — this is already committed so it works with either host without extra setup):
- Vercel reads [vercel.json](frontend/vercel.json) (rewrites everything to `index.html`)
- Netlify reads [public/_redirects](frontend/public/_redirects) (copied into `dist/` at build time)
- **Render Static Site ignores both files** — set the rules in the dashboard (Static Site → Redirects/Rewrites), in this order:

  | Source | Destination | Action |
  |---|---|---|
  | `/Resume..pdf` | `/Resume.pdf` | Redirect (301) — the CV file was renamed; keeps old links working |
  | `/*` | `/index.html` | Rewrite |

  Render serves real files (like the prerendered `blog/<slug>/index.html`) before applying the rewrite.

## 2c. Prerendered pages for search engines & AI crawlers

`npm run build` does more than bundle the app: after `vite build` it runs
[scripts/prerender.mjs](frontend/scripts/prerender.mjs), which fetches the live content from the API
(`VITE_API_URL`) and writes real HTML for the homepage and every blog post, plus `sitemap.xml` and
`llms.txt`. Crawlers that don't run JavaScript (GPTBot, ClaudeBot, PerplexityBot, link previews) would
otherwise see an empty page.

- **`VITE_API_URL` must be set on the frontend's build environment** — the prerender needs it to reach the API.
- **If the API is unreachable during a build**, the build still succeeds and ships the plain single-page app
  (with a homepage-only sitemap) — the log shows `[prerender] WARNING`. Rebuild once the API is up.
- **Keeping it current:** the prebuilt HTML is a snapshot, so:
  1. Copy the frontend's **Deploy Hook** URL (Render: Static Site → Settings → Deploy Hook).
  2. Backend env: `FRONTEND_DEPLOY_HOOK_URL=<that URL>`. Saving public content in the admin panel then
     rebuilds the frontend ~2 minutes later (several quick edits → one rebuild).
  3. Daily backup rebuild: GitHub repo → Settings → Secrets and variables → Actions → add the same URL as
     `FRONTEND_DEPLOY_HOOK_URL`. [daily-frontend-rebuild.yml](.github/workflows/daily-frontend-rebuild.yml) uses it.
- Treat the deploy hook URL like a password — anyone with it can trigger builds.

## 2b. Same-site API domain (recommended)

Admin login uses an httpOnly cookie set by the API. If the frontend and API live on
**unrelated domains** (e.g. `your-app.vercel.app` + `your-api.onrender.com`), that cookie
is a *third-party* cookie, and Safari and Firefox's tracking protection may block it,
so admin login silently fails for those visitors.

Fix: give the API a subdomain of your site, so both are the same "site":

1. On Render/Railway, add a custom domain such as `api.yourdomain.com` and create the
   DNS record (usually a CNAME) the platform tells you to.
2. Backend env: `CLIENT_URL=https://yourdomain.com` and `COOKIE_SAMESITE=lax`.
3. Frontend env: `VITE_API_URL=https://api.yourdomain.com`, then **redeploy** the frontend.

With `lax`, the cookie is first-party and browsers also refuse to send it on cross-site
form POSTs. That's a second CSRF defence on top of the `X-Requested-With` header check in
[csrfMiddleware.js](backend/src/middlewares/csrfMiddleware.js).

Leave `COOKIE_SAMESITE` unset (meaning `none`) only if you truly must run on unrelated domains.

## 3. After both are live

1. Confirm `CLIENT_URL` on the backend exactly matches the frontend's deployed URL (protocol + domain, no trailing slash).
2. Confirm `VITE_API_URL` on the frontend exactly matches the backend's deployed URL.
3. Re-deploy the frontend if `VITE_API_URL` was set after the first build — Vite bakes env vars in at build time, not runtime.
4. Log in at `https://your-frontend/admin/login` with the seeded superadmin and rotate its password immediately.
5. Check `https://your-frontend/sitemap.xml` and `https://your-frontend/llms.txt` exist — both are generated at build time (section 2c). [robots.txt](frontend/public/robots.txt) already points to the sitemap; update its domain if yours differs.
6. Submit `https://your-frontend/sitemap.xml` to **Google Search Console** and **Bing Webmaster Tools** (Bing's index also feeds ChatGPT search, Copilot, DuckDuckGo and Yahoo), then use "URL Inspection → Request indexing" on the homepage.

## 4. Verify the production build locally before deploying

**Backend** — run it exactly as production will, against your real `.env`:
```powershell
cd backend
$env:NODE_ENV="production"; node src/server.js
```
Confirm the console shows `Running in production mode` with no errors, then in another terminal:
```powershell
curl http://localhost:5000/api/health
```
Should return `"database": "connected"`.

**Frontend** — build and serve the actual production bundle:
```powershell
cd frontend
npm run build
npm run preview
```
Open the printed local URL (typically `http://localhost:4173`) and confirm the site loads, and that navigating directly to a nested route (e.g. paste `http://localhost:4173/blog` into the address bar and refresh) doesn't 404.
