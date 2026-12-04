// Build-time prerender — runs after `vite build` (see package.json "build").
//
// Search engines and AI crawlers that don't run JavaScript (GPTBot, ClaudeBot,
// PerplexityBot, social link previews…) would otherwise see an empty page. This
// fetches the live content from the API, renders the real React pages to HTML
// with src/entry-server.jsx, and writes:
//
//   dist/index.html              homepage, fully rendered
//   dist/blog/index.html         blog list        (if the blog section is on)
//   dist/blog/<slug>/index.html  each blog post   (if the blog section is on)
//   dist/sitemap.xml             every public page
//   dist/llms.txt                plain-text profile for AI tools
//
// The browser then hydrates that HTML (src/main.jsx). Content is a snapshot of
// build time, so the backend triggers a rebuild when content changes (see
// backend FRONTEND_DEPLOY_HOOK_URL).
//
// Never fails the build: if the API can't be reached, the site ships as a plain
// single-page app exactly like before, with a homepage-only sitemap.

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { sanitizeBlogHtml } from './sanitizeBlogHtml.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const SSR_DIR = path.join(ROOT, 'dist-ssr')

const log = (msg) => console.log(`[prerender] ${msg}`)
const warn = (msg) => console.warn(`[prerender] WARNING: ${msg}`)

const SECTION_DEFAULTS = {
  about: true,
  services: true,
  projects: true,
  gallery: true,
  blogs: true,
  testimonials: true,
  experience: true,
  credentials: true,
  publications: true,
}

/* --------------------------------- helpers -------------------------------- */

const escapeAttr = (v) =>
  String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escapeText = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// JSON that is safe inside an inline <script>: no "</script>", no U+2028/9.
const LINE_SEP = String.fromCharCode(0x2028)
const PARA_SEP = String.fromCharCode(0x2029)
const safeJson = (value) =>
  JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .split(LINE_SEP).join('\\u2028')
    .split(PARA_SEP).join('\\u2029')

const setTitle = (html, title) => html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeText(title)}</title>`)

// Replace a <meta name|property="key" content="…"> (or add it before </head>).
const setMeta = (html, attr, key, content) => {
  const tag = `<meta ${attr}="${key}" content="${escapeAttr(content)}" />`
  const re = new RegExp(`<meta\\s+${attr}="${key}"[^>]*>`)
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `    ${tag}\n  </head>`)
}

const setCanonical = (html, href) => {
  const tag = `<link rel="canonical" href="${escapeAttr(href)}" />`
  const re = /<link\s+rel="canonical"[^>]*>/
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `    ${tag}\n  </head>`)
}

const isoDate = (v) => (v ? new Date(v).toISOString().slice(0, 10) : null)
const newest = (dates) => dates.filter(Boolean).map((d) => new Date(d)).sort((a, b) => b - a)[0] || null

/* ------------------------------ page assembly ----------------------------- */

function buildPage(template, { ssr, route, data, meta, schema }) {
  const appHtml = ssr.render(route, data)
  const url = `${ssr.SITE_URL}${route === '/' ? '/' : route}`

  let html = template
  html = setTitle(html, meta.title)
  if (meta.description) {
    html = setMeta(html, 'name', 'description', meta.description)
    html = setMeta(html, 'property', 'og:description', meta.description)
    html = setMeta(html, 'name', 'twitter:description', meta.description)
  }
  html = setMeta(html, 'property', 'og:title', meta.title)
  html = setMeta(html, 'name', 'twitter:title', meta.title)
  html = setMeta(html, 'property', 'og:type', meta.type || 'website')
  html = setMeta(html, 'property', 'og:url', url)
  if (meta.image) {
    html = setMeta(html, 'property', 'og:image', meta.image)
    html = setMeta(html, 'name', 'twitter:image', meta.image)
    html = setMeta(html, 'name', 'twitter:card', 'summary_large_image')
  }
  html = setMeta(html, 'name', 'robots', meta.noindex ? 'noindex, nofollow' : 'index, follow')
  html = setCanonical(html, url)

  // Structured data: replace the static fallback block with this page's own.
  html = html.replace(/\s*<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/, '')
  const headExtras = [
    schema && `<script type="application/ld+json" id="json-ld-structured-data">${safeJson(schema)}</script>`,
    // Content for the browser to start from (see src/prerender/initialData.js).
    `<script>window.__PRERENDER__=${safeJson(data)}</script>`,
    // If this file is served for another URL (the host's catch-all rewrite,
    // e.g. /admin), hide its markup until the app takes over (src/main.jsx).
    '<style>.spa-fallback #root{visibility:hidden}</style>',
    `<script>(function(){var p=location.pathname.replace(/\\/+$/,'')||'/';if(p!==${JSON.stringify(route)})document.documentElement.classList.add('spa-fallback')})()</script>`,
  ].filter(Boolean)
  html = html.replace('</head>', `    ${headExtras.join('\n    ')}\n  </head>`)

  if (!html.includes('<div id="root"></div>')) throw new Error('<div id="root"></div> not found in dist/index.html')
  return html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)
}

// Hosts differ in which file they serve for "/blog/post" (no trailing slash):
// some look for blog/post.html, others for blog/post/index.html (and may only
// use the latter for "/blog/post/"). Writing both covers every convention.
async function writeRoute(route, html) {
  const parts = route.split('/').filter(Boolean)
  const files =
    route === '/'
      ? [path.join(DIST, 'index.html')]
      : [path.join(DIST, ...parts, 'index.html'), `${path.join(DIST, ...parts)}.html`]
  for (const file of files) {
    await fs.mkdir(path.dirname(file), { recursive: true })
    await fs.writeFile(file, html)
  }
  log(`wrote ${files.map((f) => path.relative(ROOT, f)).join(' + ')}`)
}

/* ------------------------------ sitemap & llms ----------------------------- */

function buildSitemap(urls) {
  const body = urls
    .map(
      (u) =>
        `  <url>\n    <loc>${escapeText(u.loc)}</loc>\n` +
        (u.lastmod ? `    <lastmod>${u.lastmod}</lastmod>\n` : '') +
        `    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}

// Plain-text profile for AI tools (https://llmstxt.org). Only includes
// sections that are switched on in the admin panel.
function buildLlmsTxt({ ssr, home, sections, blogs }) {
  const { about } = home
  const site = ssr.SITE_URL
  const name = about?.name || ssr.SITE_NAME
  const strip = ssr.stripHtml
  const out = []

  out.push(`# ${name}`, '')
  out.push(`> ${[about?.title, 'Based in Nepal'].filter(Boolean).join('. ')}. Official website: ${site}`, '')
  if (about?.bio) out.push(strip(about.bio), '')

  const credentials = sections.credentials ? home.credentials : []
  if (credentials.length) {
    out.push('## Licenses & Certifications')
    for (const c of credentials) {
      const details = [
        c.category,
        c.credentialId && `${c.kind === 'license' ? 'Reg. No.' : 'ID'} ${c.credentialId}`,
        c.issueDate && `since ${new Date(c.issueDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })}`,
      ].filter(Boolean)
      out.push(
        `- ${c.title} — ${c.issuer}${details.length ? ` (${details.join(', ')})` : ''}${c.verifyUrl ? `. Verify: ${c.verifyUrl}` : ''}`
      )
    }
    out.push('')
  }

  const experience = sections.experience ? home.experience : []
  if (experience.length) {
    out.push('## Experience')
    for (const e of experience) {
      const when = ssr.formatDateRange(e.startDate, e.endDate, e.current)
      out.push(`- ${e.role} at ${e.organization} (${[e.employmentType, when, e.location].filter(Boolean).join(', ')})`)
      for (const h of e.highlights || []) out.push(`  - ${h}`)
    }
    out.push('')
  }

  const publications = sections.publications ? home.publications || [] : []
  if (publications.length) {
    out.push('## Publications')
    for (const p of publications) {
      const link = p.doi ? ssr.doiUrl(p.doi) : p.url
      const position = (p.authors || []).findIndex(ssr.isMe)
      const year = p.publishedDate && new Date(p.publishedDate).getUTCFullYear()
      const where = [p.venue, p.publisher, year, p.status !== 'published' && ssr.PUBLICATION_STATUS_LABELS[p.status]]
        .filter(Boolean)
        .join(', ')
      out.push(`- ${link ? `[${p.title}](${link})` : p.title}${where ? ` — ${where}` : ''}`)
      if (p.authors?.length) {
        const role = position >= 0 ? ` (${name} is author ${position + 1} of ${p.authors.length})` : ''
        out.push(`  - Authors: ${p.authors.join(', ')}${role}`)
      }
      if (p.doi) out.push(`  - DOI: ${p.doi}`)
      if (p.summary) out.push(`  - ${p.summary}`)
      if (p.contribution) out.push(`  - Contribution: ${p.contribution}`)
    }
    out.push('')
  }

  const skills = [...new Set([...(about?.tags || []), ...experience.flatMap((e) => e.techStack || [])])]
  if (skills.length) out.push('## Skills', skills.join(', '), '')

  const projects = sections.projects ? home.projects : []
  if (projects.length) {
    out.push('## Projects')
    for (const p of projects) {
      const link = p.liveUrl || p.githubUrl
      out.push(`- ${link ? `[${p.title}](${link})` : p.title}: ${strip(p.description)}`)
    }
    out.push('')
  }

  const services = sections.services ? home.services : []
  if (services.length) {
    out.push('## Services')
    for (const s of services) out.push(`- ${s.title}: ${strip(s.description)}`)
    out.push('')
  }

  if (blogs.length) {
    out.push('## Writing')
    for (const b of blogs) out.push(`- [${b.title}](${site}/blog/${b.slug})`)
    out.push('')
  }

  const profiles = ssr.uniqueUrls([...ssr.PROFILE_LINKS, ...Object.values(about?.socialLinks || {})])
  out.push('## Profiles', `- Website: ${site}`, ...profiles.map((u) => `- ${u}`), '')
  out.push('## Contact', `- Contact form: ${site}/#contact`, '')
  return out.join('\n')
}

/* ---------------------------------- main ---------------------------------- */

async function main() {
  const template = await fs.readFile(path.join(DIST, 'index.html'), 'utf8')
  const ssr = await import(pathToFileURL(path.join(SSR_DIR, 'entry-server.js')).href)

  // The API address comes from VITE_API_URL (baked in at build time); a local
  // build can point elsewhere with PRERENDER_API_URL.
  if (process.env.PRERENDER_API_URL) {
    ssr.api.defaults.baseURL = `${process.env.PRERENDER_API_URL.replace(/\/+$/, '')}/api`
  }
  const apiBase = ssr.api.defaults.baseURL
  if (!/^https?:\/\//.test(apiBase)) {
    throw new Error(`API address "${apiBase}" isn't absolute — set VITE_API_URL (or PRERENDER_API_URL) for this build`)
  }
  ssr.api.defaults.timeout = 20000
  log(`fetching content from ${apiBase}`)

  const [settings, home] = await Promise.all([ssr.getSettings().catch(() => null), ssr.fetchHomeData()])
  if (!settings && !home.about) throw new Error(`couldn't reach the API at ${apiBase}`)

  const sections = { ...SECTION_DEFAULTS, ...settings }
  const footer = { about: home.about, services: home.services }
  const blogs = sections.blogs ? home.blogs.filter((b) => /^[a-z0-9_-]+$/i.test(b.slug || '')) : []

  // Homepage
  await writeRoute(
    '/',
    buildPage(template, {
      ssr,
      route: '/',
      data: { path: '/', settings: sections, home, footer },
      meta: ssr.homeMeta(home.about),
      schema: ssr.buildHomeSchema({
        about: home.about,
        credentials: sections.credentials ? home.credentials : [],
        experience: sections.experience ? home.experience : [],
        publications: sections.publications ? home.publications : [],
      }),
    })
  )

  // Blog list + posts (only when the blog section is switched on)
  if (sections.blogs) {
    await writeRoute(
      '/blog',
      buildPage(template, {
        ssr,
        route: '/blog',
        data: { path: '/blog', settings: sections, blogs, footer },
        meta: ssr.blogListMeta(),
      })
    )
    for (const summary of blogs) {
      const fetched = await ssr.getBlogBySlug(summary.slug).catch(() => null)
      // Cleaned before rendering AND before embedding as data, so the HTML and
      // what the browser hydrates with stay identical.
      const blog = fetched && { ...fetched, content: sanitizeBlogHtml(fetched.content) }
      if (!blog) {
        warn(`couldn't load blog post "${summary.slug}" — skipped`)
        continue
      }
      const route = `/blog/${blog.slug}`
      await writeRoute(
        route,
        buildPage(template, {
          ssr,
          route,
          data: { path: route, settings: sections, blog, footer },
          meta: ssr.blogPostMeta(blog, blog.slug),
          schema: ssr.buildBlogPostingSchema(blog),
        })
      )
    }
  }

  // Sitemap
  const site = ssr.SITE_URL
  const homeLastmod = newest([
    home.about?.updatedAt,
    ...[home.experience, home.credentials, home.publications, home.projects, home.services].flat().map((x) => x?.updatedAt),
  ])
  const urls = [{ loc: `${site}/`, lastmod: isoDate(homeLastmod), changefreq: 'weekly', priority: '1.0' }]
  if (sections.blogs) {
    urls.push({ loc: `${site}/blog`, lastmod: isoDate(newest(blogs.map((b) => b.updatedAt))), changefreq: 'weekly', priority: '0.8' })
    for (const b of blogs) {
      urls.push({ loc: `${site}/blog/${b.slug}`, lastmod: isoDate(b.updatedAt || b.createdAt), changefreq: 'monthly', priority: '0.6' })
    }
  }
  await fs.writeFile(path.join(DIST, 'sitemap.xml'), buildSitemap(urls))
  log(`wrote dist/sitemap.xml (${urls.length} URLs)`)

  await fs.writeFile(path.join(DIST, 'llms.txt'), buildLlmsTxt({ ssr, home, sections, blogs }))
  log('wrote dist/llms.txt')
}

async function writeFallbackSitemap() {
  const { SITE_URL } = await import(pathToFileURL(path.join(SSR_DIR, 'entry-server.js')).href).catch(() => ({
    SITE_URL: 'https://aadityakumar.com.np',
  }))
  await fs.writeFile(
    path.join(DIST, 'sitemap.xml'),
    buildSitemap([{ loc: `${SITE_URL}/`, changefreq: 'weekly', priority: '1.0' }])
  )
}

try {
  await main()
  log('done')
} catch (err) {
  warn(`${err.message}`)
  warn('shipping the plain single-page app instead (no prerendered pages this build)')
  await writeFallbackSitemap().catch(() => {})
} finally {
  await fs.rm(SSR_DIR, { recursive: true, force: true })
}
