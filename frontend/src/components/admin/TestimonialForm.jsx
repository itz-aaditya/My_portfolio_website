import { useState } from 'react'
import { Loader2, Save, X } from 'lucide-react'
import ImageUploader from './ImageUploader'
import StarRatingInput from './StarRatingInput'

const emptyForm = { name: '', role: '', quote: '', avatar: '', rating: 5 }

export default function TestimonialForm({ initialValues, onSubmit, onCancel, submitLabel = 'Save' }) {
  const [form, setForm] = useState(() => ({ ...emptyForm, ...initialValues }))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const updateField = (field, value) => setForm((f) => ({ ...f, [field]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await onSubmit(form)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border bg-surface/60 p-5">
      <ImageUploader
        label="Avatar"
        value={form.avatar}
        onChange={(url) => updateField('avatar', url)}
        folder="my-cms-portfolio/testimonials"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            Role <span className="text-muted">(optional)</span>
          </label>
          <input
            value={form.role}
            onChange={(e) => updateField('role', e.target.value)}
            placeholder="e.g. CEO, Acme Inc."
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-foreground">Quote</label>
        <textarea
          required
          rows={4}
          value={form.quote}
          onChange={(e) => updateField('quote', e.target.value)}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
        />
      </div>

      <StarRatingInput label="Rating" value={form.rating} onChange={(n) => updateField('rating', n)} />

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
