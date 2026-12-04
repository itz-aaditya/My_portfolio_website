import { useState } from 'react'
import { Loader2, Save, X } from 'lucide-react'
import ImageUploader from './ImageUploader'
import TagInput from './TagInput'
import { TECH_TAG_SUGGESTIONS } from '../../utils/tagSuggestions'
import { EMPLOYMENT_TYPE_LABELS, toMonthInput } from '../../utils/dates'

const inputClass =
  'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none'
const labelClass = 'mb-1.5 block text-sm font-medium text-foreground'

const emptyForm = {
  role: '',
  organization: '',
  organizationUrl: '',
  logo: '',
  employmentType: 'internship',
  location: '',
  startDate: '',
  endDate: '',
  current: false,
  highlightsText: '',
  techStack: [],
}

export default function ExperienceForm({ initialValues, onSubmit, onCancel, submitLabel = 'Save' }) {
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    ...initialValues,
    startDate: toMonthInput(initialValues?.startDate),
    endDate: toMonthInput(initialValues?.endDate),
    // Edited as one bullet per line, stored as an array.
    highlightsText: (initialValues?.highlights || []).join('\n'),
    techStack: initialValues?.techStack || [],
  }))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const updateField = (field, value) => setForm((f) => ({ ...f, [field]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await onSubmit({
        role: form.role,
        organization: form.organization,
        organizationUrl: form.organizationUrl,
        logo: form.logo,
        employmentType: form.employmentType,
        location: form.location,
        startDate: form.startDate,
        endDate: form.current ? '' : form.endDate,
        current: form.current,
        highlights: form.highlightsText
          .split('\n')
          .map((line) => line.replace(/^\s*[-•*]\s*/, '').trim())
          .filter(Boolean),
        techStack: form.techStack,
      })
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border bg-surface/60 p-5">
      <ImageUploader
        label="Organization logo (optional)"
        value={form.logo}
        onChange={(url) => updateField('logo', url)}
        folder="my-cms-portfolio/experience"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Role / Position</label>
          <input
            required
            value={form.role}
            onChange={(e) => updateField('role', e.target.value)}
            placeholder="Software Engineering Intern"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Type</label>
          <select
            value={form.employmentType}
            onChange={(e) => updateField('employmentType', e.target.value)}
            className={inputClass}
          >
            {Object.entries(EMPLOYMENT_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Organization</label>
          <input
            required
            value={form.organization}
            onChange={(e) => updateField('organization', e.target.value)}
            placeholder="Company name"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Organization website (optional)</label>
          <input
            type="url"
            value={form.organizationUrl}
            onChange={(e) => updateField('organizationUrl', e.target.value)}
            placeholder="https://company.com"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Location (optional)</label>
        <input
          value={form.location}
          onChange={(e) => updateField('location', e.target.value)}
          placeholder="Kathmandu, Nepal · Remote"
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Start month</label>
          <input
            required
            type="month"
            value={form.startDate}
            onChange={(e) => updateField('startDate', e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>End month</label>
          <input
            type="month"
            value={form.current ? '' : form.endDate}
            min={form.startDate || undefined}
            disabled={form.current}
            onChange={(e) => updateField('endDate', e.target.value)}
            className={`${inputClass} disabled:opacity-50`}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={form.current}
          onChange={(e) => updateField('current', e.target.checked)}
          className="h-4 w-4 rounded border-border bg-background accent-accent focus:ring-accent"
        />
        I currently work here (shown as "Present")
      </label>

      <div>
        <label className={labelClass}>What you did — one point per line</label>
        <textarea
          rows={5}
          value={form.highlightsText}
          onChange={(e) => updateField('highlightsText', e.target.value)}
          placeholder={'Built a REST API with Node.js and MongoDB serving 2k daily users\nCut page load time by 40% by ...'}
          className={inputClass}
        />
        <p className="mt-1 text-xs text-muted">Start with an action verb and include a result or number where you can.</p>
      </div>

      <div>
        <label className={labelClass}>Technologies used</label>
        <TagInput
          value={form.techStack}
          onChange={(techStack) => updateField('techStack', techStack)}
          suggestions={TECH_TAG_SUGGESTIONS}
          placeholder="Add a technology and press Enter"
        />
      </div>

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
