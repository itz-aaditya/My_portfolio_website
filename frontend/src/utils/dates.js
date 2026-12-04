// Dates for experience/credentials are stored as UTC midnight (e.g. "2024-06"
// becomes 2024-06-01T00:00Z). Formatting in UTC keeps them from shifting to the
// previous day/month for visitors in time zones behind UTC.

export const formatMonthYear = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    : ''

// "Jun 2024 – Present", "Jun 2024 – Dec 2024", or just "Jun 2024".
export const formatDateRange = (start, end, current) => {
  const from = formatMonthYear(start)
  if (current) return `${from} – Present`
  if (end) return `${from} – ${formatMonthYear(end)}`
  return from
}

// "6 mos", "1 yr 3 mos". Counts both the start and end month, the way most
// CVs do (Jun–Aug = 3 months).
export const formatDuration = (start, end, current) => {
  if (!start || (!end && !current)) return ''
  const s = new Date(start)
  const e = current ? new Date() : new Date(end)
  const months =
    (e.getUTCFullYear() - s.getUTCFullYear()) * 12 + (e.getUTCMonth() - s.getUTCMonth()) + 1
  if (months < 1) return ''
  const years = Math.floor(months / 12)
  const rest = months % 12
  const parts = []
  if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`)
  if (rest) parts.push(`${rest} mo${rest > 1 ? 's' : ''}`)
  return parts.join(' ')
}

// Blog post dates, e.g. "December 4, 2026". A fixed locale and time zone
// (rather than the visitor's) so the build-time HTML and the browser render
// produce identical text — required for hydration.
export const formatLongDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'Asia/Kathmandu',
      })
    : ''

// Values for <input type="month"> / <input type="date"> from a stored ISO date.
export const toMonthInput = (value) => (value ? String(value).slice(0, 7) : '')
export const toDateInput = (value) => (value ? String(value).slice(0, 10) : '')

export const EMPLOYMENT_TYPE_LABELS = {
  internship: 'Internship',
  'full-time': 'Full-time',
  'part-time': 'Part-time',
  contract: 'Contract',
  freelance: 'Freelance',
  volunteer: 'Volunteer',
}
