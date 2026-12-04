import { useState } from 'react'
import { Loader2, Save, X } from 'lucide-react'
import ImageUploader from './ImageUploader'
import { toDateInput } from '../../utils/dates'

const inputClass =
  'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none'
const labelClass = 'mb-1.5 block text-sm font-medium text-foreground'

const emptyForm = {
  kind: 'license',
  title: '',
  issuer: '',
  category: '',
  credentialId: '',
  issueDate: '',
  expiryDate: '',
  verifyUrl: '',
  image: '',
  featured: false,
}

export default function CredentialForm({ initialValues, onSubmit, onCancel, submitLabel = 'Save' }) {
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    ...initialValues,
    issueDate: toDateInput(initialValues?.issueDate),
    expiryDate: toDateInput(initialValues?.expiryDate),
  }))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const updateField = (field, value) => setForm((f) => ({ ...f, [field]: value }))
  const isLicense = form.kind === 'license'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await onSubmit({
        kind: form.kind,
        title: form.title,
        issuer: form.issuer,
        category: form.category,
        credentialId: form.credentialId,
        issueDate: form.issueDate,
        expiryDate: form.expiryDate,
        verifyUrl: form.verifyUrl,
        image: form.image,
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
      <ImageUploader
        label="Issuer logo or badge (optional — not a scan of the certificate)"
        value={form.image}
        onChange={(url) => updateField('image', url)}
        folder="my-cms-portfolio/credentials"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Kind</label>
          <select
            value={form.kind}
            onChange={(e) => updateField('kind', e.target.value)}
            className={inputClass}
          >
            <option value="license">Professional license / registration</option>
            <option value="certification">Certification / course</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Title</label>
          <input
            required
            value={form.title}
            onChange={(e) => updateField('title', e.target.value)}
            placeholder={isLicense ? 'Registered Engineer' : 'AWS Certified Cloud Practitioner'}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Issued by</label>
          <input
            required
            value={form.issuer}
            onChange={(e) => updateField('issuer', e.target.value)}
            placeholder={isLicense ? 'Nepal Engineering Council' : 'Amazon Web Services'}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Category / discipline (optional)</label>
          <input
            value={form.category}
            onChange={(e) => updateField('category', e.target.value)}
            placeholder="Exactly as written on the certificate"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>
            {isLicense ? 'Registration number (optional)' : 'Credential ID (optional)'}
          </label>
          <input
            value={form.credentialId}
            onChange={(e) => updateField('credentialId', e.target.value)}
            className={inputClass}
          />
          <p className="mt-1 text-xs text-muted">Shown publicly. Leave blank to keep it private.</p>
        </div>
        <div>
          <label className={labelClass}>Verification link (optional)</label>
          <input
            type="url"
            value={form.verifyUrl}
            onChange={(e) => updateField('verifyUrl', e.target.value)}
            placeholder="https://… public register or credential page"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>{isLicense ? 'Registered on' : 'Issued on'} (optional)</label>
          <input
            type="date"
            value={form.issueDate}
            onChange={(e) => updateField('issueDate', e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Expires on (optional)</label>
          <input
            type="date"
            value={form.expiryDate}
            min={form.issueDate || undefined}
            onChange={(e) => updateField('expiryDate', e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={form.featured}
          onChange={(e) => updateField('featured', e.target.checked)}
          className="h-4 w-4 rounded border-border bg-background accent-accent focus:ring-accent"
        />
        Featured — also show as a badge under your name in the About section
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
