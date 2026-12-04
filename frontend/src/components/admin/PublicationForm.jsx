import { useState } from 'react'
import { Loader2, Save, Wand2, X } from 'lucide-react'
import { lookupDoi } from '../../services/publicationsService'
import { PUBLICATION_STATUS_LABELS, PUBLICATION_TYPE_LABELS, isMe } from '../../utils/publications'
import { toDateInput } from '../../utils/dates'

const inputClass =
  'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none'
const labelClass = 'mb-1.5 block text-sm font-medium text-foreground'

const emptyForm = {
  title: '',
  authorsText: '',
  venue: '',
  publisher: '',
  pubType: 'journal-article',
  status: 'published',
  publishedDate: '',
  volume: '',
  issue: '',
  pages: '',
  doi: '',
  url: '',
  summary: '',
  contribution: '',
  featured: false,
}

const toForm = (values = {}) => ({
  ...emptyForm,
  ...values,
  // Edited as one author per line, stored as an array.
  authorsText: (values.authors || []).join('\n'),
  publishedDate: toDateInput(values.publishedDate),
})

export default function PublicationForm({ initialValues, onSubmit, onCancel, submitLabel = 'Save' }) {
  const [form, setForm] = useState(() => toForm(initialValues))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [lookingUp, setLookingUp] = useState(false)
  const [lookupMessage, setLookupMessage] = useState('')

  const updateField = (field, value) => setForm((f) => ({ ...f, [field]: value }))
  const authors = form.authorsText.split('\n').map((a) => a.trim()).filter(Boolean)
  const youAreListed = authors.some(isMe)

  // Fills the paper's details from the DOI registry. Keeps your own text
  // (summary, contribution, featured) untouched.
  const handleLookup = async () => {
    if (!form.doi.trim()) {
      setLookupMessage('Enter a DOI first.')
      return
    }
    setLookingUp(true)
    setLookupMessage('')
    setError('')
    try {
      const found = await lookupDoi(form.doi)
      setForm((f) => ({
        ...toForm({ ...f, ...found }),
        summary: f.summary,
        contribution: f.contribution,
        featured: f.featured,
      }))
      setLookupMessage('Filled from the DOI registry — check the details, add your summary, then save.')
    } catch (err) {
      setLookupMessage(err.response?.data?.message || 'Lookup failed — fill the fields in by hand.')
    } finally {
      setLookingUp(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await onSubmit({
        title: form.title,
        authors,
        venue: form.venue,
        publisher: form.publisher,
        pubType: form.pubType,
        status: form.status,
        publishedDate: form.publishedDate,
        volume: form.volume,
        issue: form.issue,
        pages: form.pages,
        doi: form.doi,
        url: form.url,
        summary: form.summary,
        contribution: form.contribution,
        featured: form.featured,
      })
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border bg-surface/60 p-5">
      <div className="rounded-lg border border-accent/30 bg-accent/5 p-4">
        <label className={labelClass}>DOI</label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={form.doi}
            onChange={(e) => updateField('doi', e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleLookup()
              }
            }}
            placeholder="10.1007/s12597-026-01293-w  or  https://doi.org/…"
            className={inputClass}
          />
          <button
            type="button"
            onClick={handleLookup}
            disabled={lookingUp}
            className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent/90 disabled:opacity-60"
          >
            {lookingUp ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
            Fill from DOI
          </button>
        </div>
        <p className="mt-1.5 text-xs text-muted">
          {lookupMessage || 'Paste the DOI to fill in the title, authors, journal and date automatically.'}
        </p>
      </div>

      <div>
        <label className={labelClass}>Title</label>
        <input required value={form.title} onChange={(e) => updateField('title', e.target.value)} className={inputClass} />
      </div>

      <div>
        <label className={labelClass}>Authors — one per line, in the order on the paper</label>
        <textarea
          required
          rows={4}
          value={form.authorsText}
          onChange={(e) => updateField('authorsText', e.target.value)}
          className={inputClass}
        />
        <p className={`mt-1 text-xs ${authors.length && !youAreListed ? 'text-amber-600' : 'text-muted'}`}>
          {authors.length === 0
            ? 'Your name will be shown in bold.'
            : youAreListed
              ? 'Your name was found and will be shown in bold.'
              : "Your name wasn't recognised in this list — check the spelling (names come from config/site.js)."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Journal / conference</label>
          <input value={form.venue} onChange={(e) => updateField('venue', e.target.value)} placeholder="OPSEARCH" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Publisher</label>
          <input value={form.publisher} onChange={(e) => updateField('publisher', e.target.value)} placeholder="Springer" className={inputClass} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass}>Type</label>
          <select value={form.pubType} onChange={(e) => updateField('pubType', e.target.value)} className={inputClass}>
            {Object.entries(PUBLICATION_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Status</label>
          <select value={form.status} onChange={(e) => updateField('status', e.target.value)} className={inputClass}>
            {Object.entries(PUBLICATION_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Published on</label>
          <input type="date" value={form.publishedDate} onChange={(e) => updateField('publishedDate', e.target.value)} className={inputClass} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass}>Volume</label>
          <input value={form.volume} onChange={(e) => updateField('volume', e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Issue</label>
          <input value={form.issue} onChange={(e) => updateField('issue', e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Pages</label>
          <input value={form.pages} onChange={(e) => updateField('pages', e.target.value)} className={inputClass} />
        </div>
      </div>

      <div>
        <label className={labelClass}>Paper link</label>
        <input type="url" value={form.url} onChange={(e) => updateField('url', e.target.value)} placeholder="https://doi.org/…" className={inputClass} />
      </div>

      <div>
        <label className={labelClass}>Summary — 1–2 sentences in your own words</label>
        <textarea
          rows={3}
          value={form.summary}
          onChange={(e) => updateField('summary', e.target.value)}
          className={inputClass}
        />
        <p className="mt-1 text-xs text-muted">Don't paste the publisher's abstract — it's their copyrighted text.</p>
      </div>

      <div>
        <label className={labelClass}>Your contribution (optional)</label>
        <input
          value={form.contribution}
          onChange={(e) => updateField('contribution', e.target.value)}
          placeholder="e.g. Implemented and benchmarked the swarm-based schedulers"
          className={inputClass}
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={form.featured}
          onChange={(e) => updateField('featured', e.target.checked)}
          className="h-4 w-4 rounded border-border bg-background accent-accent focus:ring-accent"
        />
        Featured — also show a "Published researcher" badge under your name in About
      </label>

      {error && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-600">{error}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background transition hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-muted hover:bg-border hover:text-foreground"
          >
            <X className="h-4 w-4" /> Cancel
          </button>
        )}
      </div>
    </form>
  )
}
