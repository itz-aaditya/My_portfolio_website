import sanitizeHtml from "sanitize-html";

// Escapes a plain-text value for safe interpolation into an HTML string
// (e.g. notification emails built from public form input).
export const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Allow-list matching what the admin TipTap editor (StarterKit + Link + Image)
// can produce. Blog HTML is rendered with dangerouslySetInnerHTML on the same
// origin as the admin panel, so anything outside this list — <script>, event
// handlers, javascript: URLs, iframes, styles — is stripped before it is stored.
const BLOG_HTML_OPTIONS = {
  allowedTags: [
    "p", "br", "hr",
    "h1", "h2", "h3", "h4", "h5", "h6",
    "strong", "b", "em", "i", "u", "s", "strike", "code", "pre",
    "blockquote", "ul", "ol", "li",
    "a", "img",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "title", "width", "height"],
    ol: ["start"],
    code: ["class"],
  },
  allowedClasses: { code: [/^language-[\w-]+$/] },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesByTag: { img: ["http", "https"] },
  allowProtocolRelative: false,
  transformTags: {
    // Links that open a new tab must not hand the opener window to the target.
    a: (tagName, attribs) =>
      attribs.target === "_blank"
        ? { tagName, attribs: { ...attribs, rel: "noopener noreferrer nofollow" } }
        : { tagName, attribs },
  },
};

export const sanitizeBlogHtml = (html = "") => sanitizeHtml(String(html), BLOG_HTML_OPTIONS);
