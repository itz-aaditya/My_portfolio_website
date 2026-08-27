import { useState } from 'react'
import { Loader2, Save, X } from 'lucide-react'
import ImageUploader from './ImageUploader'
import IconPicker from './IconPicker'
import TagInput from './TagInput'
import { TECH_TAG_SUGGESTIONS } from '../../utils/tagSuggestions'

const emptyForm = { title: '', description: '', icon: '', image: '', tags: [] }

export default function ServiceForm({ initialValues, onSubmit, onCancel, submitLabel = 'Save' }) {
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    ...initialValues,
    tags: initialValues?.tags || [],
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
        title: form.title,
        description: form.description,
        icon: form.icon,
        image: form.image,
        tags: form.tags,
      })
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-border bg-surface/60 p-5"
    >
      <ImageUploader
        label="Image"
        value={form.image}
        onChange={(url) => updateField('image', url)}
        folder="my-cms-portfolio/services"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Title</label>
          <input
            required
            value={form.title}
            onChange={(e) => updateField('title', e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          />
        </div>
        <IconPicker label="Icon" value={form.icon} onChange={(v) => updateField('icon', v)} />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-foreground">Description</label>
        <textarea
          required
          rows={3}
          value={form.description}
          onChange={(e) => updateField('description', e.target.value)}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-foreground">Tags</label>
        <TagInput
          value={form.tags}
          onChange={(tags) => updateField('tags', tags)}
          suggestions={TECH_TAG_SUGGESTIONS}
          placeholder="Add a tag and press Enter"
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
