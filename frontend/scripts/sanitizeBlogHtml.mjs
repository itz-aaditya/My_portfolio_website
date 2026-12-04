import sanitizeHtml from 'sanitize-html'

// Build-time copy of the backend's blog HTML allow-list
// (backend/src/utils/html.js — keep the two in sync).
//
// Why here too: prerendered pages contain blog HTML as real markup, where a
// <script> would execute (unlike content React inserts at runtime). The API
// already sanitizes posts, but cleaning again at build time means a post can
// never deliver script through the prebuilt page — even one saved before the
// backend sanitized, or fetched from a backend that hasn't been redeployed.
const OPTIONS = {
  allowedTags: [
    'p', 'br', 'hr',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'strong', 'b', 'em', 'i', 'u', 's', 'strike', 'code', 'pre',
    'blockquote', 'ul', 'ol', 'li',
    'a', 'img',
  ],
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'width', 'height'],
    ol: ['start'],
    code: ['class'],
  },
  allowedClasses: { code: [/^language-[\w-]+$/] },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowedSchemesByTag: { img: ['http', 'https'] },
  allowProtocolRelative: false,
  transformTags: {
    a: (tagName, attribs) =>
      attribs.target === '_blank'
        ? { tagName, attribs: { ...attribs, rel: 'noopener noreferrer nofollow' } }
        : { tagName, attribs },
  },
}

export const sanitizeBlogHtml = (html = '') => sanitizeHtml(String(html), OPTIONS)
