// Content baked into the HTML at build time (see scripts/prerender.mjs).
//
// On the server render it's set per page via setServerData(); in the browser
// it's read from window.__PRERENDER__. Components use it as their *initial*
// state, so the first browser render matches the prebuilt HTML exactly
// (required for hydration) and shows content instantly instead of a spinner.
// They still fetch fresh data afterwards, so edits made since the last build
// appear as soon as the page loads.

let serverData = null

export const setServerData = (data) => {
  serverData = data
}

export const getInitialData = () => {
  if (typeof window === 'undefined') return serverData
  return window.__PRERENDER__ || null
}
