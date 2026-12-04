import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const container = document.getElementById('root')
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// Pages prebuilt at build time (scripts/prerender.mjs) already contain the
// rendered HTML for their own URL: attach to it ("hydrate") instead of
// re-rendering. Any other URL served that HTML as a fallback (e.g. /admin)
// starts fresh.
const normalize = (path) => path.replace(/\/+$/, '') || '/'
const prebuiltPath = window.__PRERENDER__?.path
const isPrebuiltForThisUrl =
  container.hasChildNodes() && prebuiltPath && normalize(prebuiltPath) === normalize(window.location.pathname)

if (isPrebuiltForThisUrl) {
  hydrateRoot(container, app)
} else {
  container.textContent = ''
  createRoot(container).render(app)
}

// Set by the prebuilt page's inline script to hide its markup when it was
// served for a different URL — safe to show the app now.
document.documentElement.classList.remove('spa-fallback')
