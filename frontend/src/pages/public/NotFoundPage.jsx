import { Link } from 'react-router-dom'
import usePageMeta from '../../hooks/usePageMeta'
import { SITE_NAME } from '../../config/site'

export default function NotFoundPage({ homeLink = '/' }) {
  usePageMeta({ title: `Page not found | ${SITE_NAME}`, noindex: true })

  return (
    <div className="relative flex min-h-[80vh] flex-col items-center justify-center gap-4 overflow-hidden px-6 text-center">
      <div className="bg-blob left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 bg-accent/10" />
      <p className="relative font-display text-8xl font-bold text-border">404</p>
      <h1 className="relative font-display text-3xl font-bold text-foreground">Page not found</h1>
      <p className="relative text-muted">The page you're looking for doesn't exist.</p>
      <Link
        to={homeLink}
        className="relative mt-4 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-background transition hover:bg-accent/90"
      >
        Go back home
      </Link>
    </div>
  )
}
