import { SITE_NAME, ALTERNATE_NAMES } from '../config/site'

export const PUBLICATION_TYPE_LABELS = {
  'journal-article': 'Journal article',
  'conference-paper': 'Conference paper',
  'book-chapter': 'Book chapter',
  preprint: 'Preprint',
  thesis: 'Thesis',
  other: 'Publication',
}

export const PUBLICATION_STATUS_LABELS = {
  published: 'Published',
  'online-first': 'Online First',
  'in-press': 'In press',
  'under-review': 'Under review',
}

const normalizeName = (name) => name.toLowerCase().replace(/[.\-,]/g, ' ').replace(/\s+/g, ' ').trim()

// Your name as it may appear in an author list (full name and multi-word
// spellings from config/site.js) — used to bold you and link you in
// structured data.
const MY_NAMES = new Set(
  [SITE_NAME, ...ALTERNATE_NAMES].filter((n) => n.trim().includes(' ')).map(normalizeName)
)

export const isMe = (authorName = '') => MY_NAMES.has(normalizeName(authorName))

export const doiUrl = (doi) => (doi ? `https://doi.org/${doi}` : '')
