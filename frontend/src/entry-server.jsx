// Build-time renderer, used only by scripts/prerender.mjs (never shipped to
// browsers). Renders the same component tree as main.jsx/App.jsx, but with
// a StaticRouter and the content fetched at build time.
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'
import AppRoutes from './routes/AppRoutes'
import { setServerData } from './prerender/initialData'

export function render(url, data) {
  setServerData(data)
  try {
    return renderToString(
      <ThemeProvider>
        <StaticRouter location={url}>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </StaticRouter>
      </ThemeProvider>
    )
  } finally {
    setServerData(null)
  }
}

// Re-exported so the prerender script uses the exact same data fetching,
// page titles and structured data as the live site.
export { default as api } from './services/api'
export { fetchHomeData } from './services/homeData'
export { getSettings } from './services/settingsService'
export { getBlogBySlug } from './services/blogService'
export { homeMeta, blogListMeta, blogPostMeta } from './seo/pageMeta'
export { buildHomeSchema, buildBlogPostingSchema, stripHtml, uniqueUrls } from './seo/schema'
export { formatDateRange } from './utils/dates'
export { PUBLICATION_STATUS_LABELS, isMe, doiUrl } from './utils/publications'
export { SITE_NAME, SITE_URL, PROFILE_LINKS } from './config/site'
