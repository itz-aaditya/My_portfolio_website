import { useState } from 'react'
import { Loader2, Save, X } from 'lucide-react'
import ImageUploader from './ImageUploader'
import TagInput from './TagInput'
import { TECH_TAG_SUGGESTIONS } from '../../utils/tagSuggestions'

const emptyForm = {
  title: '',
  description: '',
  image: '',
  techStack: [],
  liveUrl: '',
  githubUrl: '',
  featured: false,
}

export default function ProjectForm({ initialValues, onSubmit, onCancel, submitLabel = 'Save' }) {
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    ...initialValues,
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
        title: form.title,
        description: form.description,
        image: form.image,
        liveUrl: form.liveUrl,
        githubUrl: form.githubUrl,
        featured: form.featured,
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
        label="Image"
        value={form.image}
        onChange={(url) => updateField('image', url)}
        folder="my-cms-portfolio/projects"
      />

      <div>
        <label className="mb-1.5 block text-sm font-medium text-foreground">Title</label>
        <input
          required
          value={form.title}
          onChange={(e) => updateField('title', e.target.value)}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
        />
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Live URL</label>
          <input
            type="url"
            value={form.liveUrl}
            onChange={(e) => updateField('liveUrl', e.target.value)}
            placeholder="https://your-project.com"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">GitHub URL</label>
          <input
            type="url"
            value={form.githubUrl}
            onChange={(e) => updateField('githubUrl', e.target.value)}
            placeholder="https://github.com/you/project"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-foreground">Tech Stack</label>
        <TagInput
          value={form.techStack}
          onChange={(techStack) => updateField('techStack', techStack)}
          suggestions={TECH_TAG_SUGGESTIONS}
          placeholder="Add a technology and press Enter"
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={form.featured}
          onChange={(e) => updateField('featured', e.target.checked)}
          className="h-4 w-4 rounded border-border bg-background accent-accent focus:ring-accent"
        />
        Featured (shown first, highlighted on the public site)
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
