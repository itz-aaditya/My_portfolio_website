import { SITE_NAME, SITE_URL, ALTERNATE_NAMES, PROFILE_LINKS, HOME_COUNTRY } from '../config/site'
import { isMe, doiUrl } from '../utils/publications'

// schema.org structured data. Shared by the browser (useJsonLd) and the
// build-time prerender, so both always describe you identically.
// Google uses this for knowledge panels / rich results; AI tools use it to
// understand who the page is about.

export const PERSON_ID = `${SITE_URL}/#person`
const WEBSITE_ID = `${SITE_URL}/#website`

export const stripHtml = (html) =>
  (html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

const isoDate = (value) => (value ? new Date(value).toISOString().slice(0, 10) : undefined)

// Drops empties and duplicates that differ only by a trailing slash.
export const uniqueUrls = (list) => {
  const seen = new Set()
  return list.filter(Boolean).map((u) => u.trim().replace(/\/+$/, '')).filter((u) => {
    const key = u.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

const buildCredential = (c) => ({
  '@type': 'EducationalOccupationalCredential',
  name: c.title,
  credentialCategory: c.kind === 'license' ? 'license' : 'certificate',
  ...(c.category && { educationalLevel: c.category }),
  ...(c.credentialId && { identifier: c.credentialId }),
  ...(c.issueDate && { dateCreated: isoDate(c.issueDate) }),
  ...(c.expiryDate && { expires: isoDate(c.expiryDate) }),
  ...(c.verifyUrl && { url: c.verifyUrl }),
  recognizedBy: { '@type': 'Organization', name: c.issuer },
})

export function buildPerson({ about, credentials = [], experience = [] }) {
  const currentJobs = experience.filter((e) => e.current)
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: about?.name || SITE_NAME,
    alternateName: ALTERNATE_NAMES,
    url: SITE_URL,
    ...(about?.profileImage && { image: about.profileImage }),
    ...(about?.title && { jobTitle: about.title }),
    ...(about?.bio && { description: stripHtml(about.bio) }),
    ...(about?.tags?.length && { knowsAbout: about.tags }),
    homeLocation: { '@type': 'Country', name: HOME_COUNTRY === 'NP' ? 'Nepal' : HOME_COUNTRY },
    nationality: { '@type': 'Country', name: HOME_COUNTRY === 'NP' ? 'Nepal' : HOME_COUNTRY },
    sameAs: uniqueUrls([...PROFILE_LINKS, ...Object.values(about?.socialLinks || {})]),
    ...(credentials.length && { hasCredential: credentials.map(buildCredential) }),
    ...(currentJobs.length && {
      worksFor: currentJobs.map((e) => ({
        '@type': 'Organization',
        name: e.organization,
        ...(e.organizationUrl && { url: e.organizationUrl }),
      })),
    }),
  }
}

// A paper you co-authored. Your author entry points at the Person node, so
// search engines and AI tools link the paper to you rather than to a namesake.
export function buildScholarlyArticle(p) {
  const link = p.doi ? doiUrl(p.doi) : p.url
  return {
    '@type': 'ScholarlyArticle',
    ...(link && { '@id': link, url: link }),
    headline: p.title,
    name: p.title,
    author: (p.authors || []).map((name) =>
      isMe(name) ? { '@id': PERSON_ID } : { '@type': 'Person', name }
    ),
    ...(p.publishedDate && { datePublished: isoDate(p.publishedDate) }),
    ...(p.venue && { isPartOf: { '@type': 'Periodical', name: p.venue } }),
    ...(p.publisher && { publisher: { '@type': 'Organization', name: p.publisher } }),
    ...(p.doi && { identifier: { '@type': 'PropertyValue', propertyID: 'DOI', value: p.doi } }),
    ...(p.summary && { description: p.summary }),
  }
}

// Homepage: a ProfilePage about you, on your WebSite, describing the Person.
export function buildHomeSchema(data) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${SITE_URL}/#profilepage`,
        url: `${SITE_URL}/`,
        name: data.about ? `${data.about.name} — ${data.about.title}` : SITE_NAME,
        isPartOf: { '@id': WEBSITE_ID },
        mainEntity: { '@id': PERSON_ID },
        about: { '@id': PERSON_ID },
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        publisher: { '@id': PERSON_ID },
      },
      buildPerson(data),
      ...(data.publications || []).map(buildScholarlyArticle),
    ],
  }
}

export function buildBlogPostingSchema(blog) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blog.title,
    ...(blog.coverImage && { image: blog.coverImage }),
    datePublished: blog.createdAt,
    dateModified: blog.updatedAt || blog.createdAt,
    description: stripHtml(blog.content).slice(0, 160),
    mainEntityOfPage: `${SITE_URL}/blog/${blog.slug}`,
    author: { '@type': 'Person', '@id': PERSON_ID, name: SITE_NAME, url: SITE_URL },
  }
}
