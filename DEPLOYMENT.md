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

## 2. Frontend — Vercel or Netlify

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

## 3. After both are live

1. Confirm `CLIENT_URL` on the backend exactly matches the frontend's deployed URL (protocol + domain, no trailing slash).
2. Confirm `VITE_API_URL` on the frontend exactly matches the backend's deployed URL.
3. Re-deploy the frontend if `VITE_API_URL` was set after the first build — Vite bakes env vars in at build time, not runtime.
4. Log in at `https://your-frontend/admin/login` with the seeded superadmin and rotate its password immediately.
5. Update [public/robots.txt](frontend/public/robots.txt) — replace the placeholder `Sitemap:` URL with your real deployed backend URL (`https://your-api.onrender.com/sitemap.xml`), then redeploy the frontend. The sitemap itself is generated dynamically by the backend from live blog content — nothing else to maintain there.
6. Submit the sitemap URL to Google Search Console (and Bing Webmaster Tools, if you care about Bing) so it gets crawled rather than just discovered eventually.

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
