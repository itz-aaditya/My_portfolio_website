import { useEffect } from 'react'

const upsertMeta = (attr, key, content) => {
  let el = document.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

const upsertLink = (rel, href) => {
  let el = document.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

/**
 * Sets the document title, meta description, canonical link, and Open
 * Graph / Twitter Card tags for the current route. This is a client-rendered
 * SPA with no server-side rendering, so these only help crawlers that
 * execute JavaScript (Googlebot does) — index.html carries static baseline
 * tags as a fallback for crawlers/scrapers that don't (most social-media
 * link previews). Admin routes pass noindex to keep them out of search results.
 */
export default function usePageMeta({
  title,
  description,
  image,
  path,
  type = 'website',
  noindex = false,
}) {
  useEffect(() => {
    if (title) document.title = title

    if (description) {
      upsertMeta('name', 'description', description)
      upsertMeta('property', 'og:description', description)
      upsertMeta('name', 'twitter:description', description)
    }

    if (title) {
      upsertMeta('property', 'og:title', title)
      upsertMeta('name', 'twitter:title', title)
    }

    upsertMeta('property', 'og:type', type)
    upsertMeta('name', 'twitter:card', image ? 'summary_large_image' : 'summary')

    if (image) {
      upsertMeta('property', 'og:image', image)
      upsertMeta('name', 'twitter:image', image)
    }

    const canonicalUrl = path
      ? `${window.location.origin}${path}`
      : `${window.location.origin}${window.location.pathname}`
    upsertMeta('property', 'og:url', canonicalUrl)
    upsertLink('canonical', canonicalUrl)

    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')
  }, [title, description, image, path, type, noindex])
}
