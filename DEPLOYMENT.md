# Deployment — aadityakumar.com.np

How the live site is set up, how to rebuild it from scratch, and what to check when something breaks.
Real secrets live only in the Render, Cloudflare and GitHub dashboards — never in this repo.

## 1. How it fits together

```
Visitor ──► Cloudflare (DNS, HTTPS, www→root redirect)
              ├─► aadityakumar.com.np      Cloudflare Pages "my-portfolio-website"   (frontend/)
              └─► api.aadityakumar.com.np  Render web service "my-portfolio-api"     (backend/)
                                              ├─► MongoDB Atlas   (content, users, logs)
                                              ├─► Cloudinary      (images)
                                              └─► SMTP            (contact-form e-mails)
```

| Piece | Where | Deploys when |
|---|---|---|
| Frontend (React, prerendered) | Cloudflare Pages · `my-portfolio-website` | Push to `main`, admin content saved, daily at 06:00 NPT |
| Backend (Express API) | Render · `my-portfolio-api` | Push to `main` |
| DNS, `www` redirect | Cloudflare · domain `aadityakumar.com.np` | Manual (dashboard) |

The API sits on a subdomain of the site on purpose: the admin login cookie is then first-party
(`COOKIE_SAMESITE=lax`), which Safari and Firefox don't block, and it adds a second layer of CSRF protection.

## 2. Backend — Render (`my-portfolio-api`)

| Setting | Value |
|---|---|
| Root directory | `backend` |
| Build command | `npm install` |
| Start command | `npm start` |
| Health check path | `/api/health` (never rate-limited) |
| Custom domain | `api.aadityakumar.com.np` |

**Environment variables**

| Variable | Value | Notes |
|---|---|---|
| `NODE_ENV` | `production` | |
| `MONGO_URI` | Atlas connection string | Atlas → Network Access must allow Render (`0.0.0.0/0` on the free tier) |
| `JWT_SECRET` | Long random string | Changing it logs everyone out |
| `JWT_EXPIRES_IN` | `7d` | |
| `COOKIE_EXPIRES_DAYS` | `7` | |
| `COOKIE_SAMESITE` | `lax` | Required for login — see section 1 |
| `CLIENT_URL` | `https://aadityakumar.com.np` | Only origin CORS allows. The server **refuses to start** in production without it |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | From Cloudinary | |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | Mail provider | If missing in production, e-mails are skipped (logged), not sent |
| `ADMIN_NOTIFY_EMAIL` | Your inbox | Receives contact-form messages |
| `FRONTEND_DEPLOY_HOOK_URL` | Cloudflare deploy hook | See section 4. Secret — anyone with it can trigger builds |
| `FRONTEND_REBUILD_DELAY_MS` | *(unset)* | Optional; default 2 minutes |
| `TRUST_CF_CONNECTING_IP` | *(unset)* | Set `false` only if the API is ever served **without** Cloudflare in front |
| `SUPERADMIN_USERNAME` / `_EMAIL` / `_PASSWORD` | | Only needed while running the scripts in section 6 |

**Rate limits** (per visitor IP, read from Cloudflare's `CF-Connecting-IP`): 200 API requests / 15 min,
10 login attempts / 15 min, 5 contact messages / hour.

## 3. Frontend — Cloudflare Pages (`my-portfolio-website`)

Connected to `itz-aaditya/My_portfolio_website`; every push to `main` builds automatically.

| Setting (Settings → Build) | Value |
|---|---|
| Root directory | `frontend` |
| Build command | `npm run build` |
| Build output | `dist` |
| Production branch | `main` |
| Variable `VITE_API_URL` | `https://api.aadityakumar.com.np` (no `/api` — [api.js](frontend/src/services/api.js) adds it) |

`npm run build` bundles the app, then [scripts/prerender.mjs](frontend/scripts/prerender.mjs) fetches the
live content from the API and writes real HTML for the homepage and blog posts, plus `sitemap.xml` and
`llms.txt`. This is what Google and AI crawlers read, so **the build needs the API to be up**. If it
isn't, the build still succeeds but ships an empty shell — the log shows `[prerender] WARNING`.

Redirects come from [public/_redirects](frontend/public/_redirects) (nothing to set in the dashboard):
`/Resume..pdf` → `/Resume.pdf`, and everything else falls back to `index.html` so `/admin/...` routes
work on refresh. [vercel.json](frontend/vercel.json) holds the same rules in case the site moves to Vercel.

## 4. Automatic rebuilds

The prerendered pages are a snapshot, so the frontend is rebuilt whenever content changes:

1. **After admin edits** — saving public content (about, experience, licences, publications, projects,
   services, gallery, blogs, testimonials, settings) calls `FRONTEND_DEPLOY_HOOK_URL` about 2 minutes
   later. Several quick saves trigger one rebuild.
2. **Daily at 06:00 NPT** — [daily-frontend-rebuild.yml](.github/workflows/daily-frontend-rebuild.yml)
   calls the same hook, using the GitHub secret `FRONTEND_DEPLOY_HOOK_URL`
   (repo → Settings → Secrets and variables → Actions). It can also be run by hand from the **Actions** tab.

The hook is created in Cloudflare: Workers & Pages → `my-portfolio-website` → Settings → Build →
**Deploy Hooks** (branch `main`). If it ever leaks, delete it, create a new one, and update both Render
and GitHub.

## 5. Cloudflare and the domain

- **DNS** for `aadityakumar.com.np` is on Cloudflare. The root and `www` point to Pages; `api` points to Render.
- **Redirect rule** "www to root": `https://www.*` → `https://${1}`, 301, query string preserved
  (domain → Rules).
- The backend's rate limiter trusts Cloudflare's `CF-Connecting-IP` header to tell visitors apart.

## 6. Admin accounts

From the backend folder with a `.env` containing `MONGO_URI` and the `SUPERADMIN_*` values (or from
Render's Shell):

| Task | Command |
|---|---|
| Create the first superadmin (empty database) | `npm run seed:admin` |
| Reset the superadmin's password | `node scripts/set-superadmin-password.js` |

Changing a password logs out every existing session for that account. Remove `SUPERADMIN_PASSWORD`
from the environment afterwards.

## 7. Search engines

Already set up — no action needed for routine edits:

- **Google Search Console** — property `https://aadityakumar.com.np/`, sitemap submitted.
- **Bing Webmaster Tools** — imported from Google; also feeds ChatGPT search, Copilot, DuckDuckGo and Yahoo.

After a big change (new section, new blog post), use **URL Inspection → Request indexing** on the
changed page in both. Bing's **AI Performance** report shows when Copilot cites the site.

## 8. Troubleshooting

| Symptom | Likely cause / fix |
|---|---|
| Admin login bounces back to the login page | `COOKIE_SAMESITE` not `lax`, or `CLIENT_URL` doesn't exactly match `https://aadityakumar.com.np` |
| Site doesn't show an admin edit | Wait ~3 min; check Cloudflare → Deployments. No new deployment → check `FRONTEND_DEPLOY_HOOK_URL` on Render |
| Site looks empty to Google / `llms.txt` missing | Last build ran while the API was down — redeploy from Cloudflare → Deployments |
| Render e-mails about failed health checks | Check the backend logs and `https://api.aadityakumar.com.np/api/health` (should show `"database": "connected"`) |
| "Too many requests" errors | Rate limit hit — wait 15 minutes. If it happens to everyone at once, check `TRUST_CF_CONNECTING_IP` |
| Contact form works but no e-mail arrives | `SMTP_*` or `ADMIN_NOTIFY_EMAIL` missing — the backend log says "No SMTP configured" |
| Section missing on the site | Its **Visible on website** switch is off in the admin panel, or it has no items |

## 9. Test a production build locally

**Backend**, against your real `.env`:
```powershell
cd backend
$env:NODE_ENV="production"; node src/server.js
curl http://localhost:5000/api/health    # in a second terminal
```

**Frontend**, prerendering from the live API:
```powershell
cd frontend
$env:VITE_API_URL="https://api.aadityakumar.com.np"; npm run build
npm run preview    # open http://localhost:4173
```
