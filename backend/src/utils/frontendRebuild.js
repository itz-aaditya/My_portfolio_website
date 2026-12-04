// Asks the frontend host to rebuild the site, so the prebuilt HTML that search
// engines and AI crawlers read (frontend/scripts/prerender.mjs) picks up
// content edited in the admin panel.
//
// Set FRONTEND_DEPLOY_HOOK_URL to the frontend's deploy hook (Render: Static
// Site → Settings → Deploy Hook). Unset = feature off.
//
// Debounced: a burst of edits (e.g. filling in several entries) produces a
// single rebuild once things have been quiet for REBUILD_DELAY_MS.

const REBUILD_DELAY_MS = Number(process.env.FRONTEND_REBUILD_DELAY_MS) || 2 * 60 * 1000;

let timer = null;

const callHook = async () => {
  timer = null;
  const url = process.env.FRONTEND_DEPLOY_HOOK_URL;
  if (!url) return;
  try {
    const res = await fetch(url, { method: "POST" });
    if (res.ok) {
      console.log("[rebuild] frontend rebuild triggered");
    } else {
      console.error(`[rebuild] deploy hook returned ${res.status}`);
    }
  } catch (err) {
    console.error("[rebuild] deploy hook failed:", err.message);
  }
};

export const scheduleFrontendRebuild = () => {
  if (!process.env.FRONTEND_DEPLOY_HOOK_URL) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(callHook, REBUILD_DELAY_MS);
};
