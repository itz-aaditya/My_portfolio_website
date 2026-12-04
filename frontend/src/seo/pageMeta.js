import { SITE_NAME, SITE_URL } from '../config/site'
import { stripHtml } from './schema'

// Title/description/etc. for each public page. Used by the pages themselves
// (via usePageMeta) and by the build-time prerender, so what crawlers see in
// the HTML matches what the browser shows.

const DEFAULT_DESCRIPTION =
  'Portfolio of Aaditya Kumar Jha — Full-Stack Developer & AI Engineer and NEC Registered Engineer from Nepal.'

export const homeMeta = (about) => ({
  title: about ? `${about.name} — ${about.title}` : SITE_NAME,
  description: (about?.bio && stripHtml(about.bio).slice(0, 160)) || DEFAULT_DESCRIPTION,
  // The purpose-made 1200×630 share card in public/, not the profile photo.
  image: `${SITE_URL}/og-image.png`,
  path: '/',
})

export const blogListMeta = () => ({
  title: `Blog | ${SITE_NAME}`,
  description: `Articles and write-ups by ${SITE_NAME}.`,
  path: '/blog',
})

export const blogPostMeta = (blog, slug) => ({
  title: blog ? `${blog.title} | ${SITE_NAME}` : `Post not found | ${SITE_NAME}`,
  description: blog ? stripHtml(blog.content).slice(0, 160) : undefined,
  image: blog?.coverImage,
  path: `/blog/${blog?.slug || slug}`,
  type: 'article',
  noindex: !blog,
})
