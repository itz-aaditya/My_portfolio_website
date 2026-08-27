import { useEffect, useState } from 'react'
import { Loader2, Plus, Trash2 } from 'lucide-react'
import { getGallery, createGalleryItem, deleteGalleryItem } from '../../services/galleryService'
import ImageUploader from '../../components/admin/ImageUploader'
import SectionToggle from '../../components/admin/SectionToggle'

const emptyForm = { title: '', category: '', imageUrl: '' }

export default function GalleryAdminPage() {
  const [gallery, setGallery] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const load = () => getGallery().then(setGallery)

  useEffect(() => {
    load().finally(() => setLoading(false))
  }, [])

  const updateField = (field, value) => setForm((f) => ({ ...f, [field]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await createGalleryItem(form)
      setForm(emptyForm)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add item')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this gallery item?')) return
    await deleteGalleryItem(id)
    await load()
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    )
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Gallery</h1>
          <p className="mt-1 text-muted">Portfolio images shown on the public site.</p>
        </div>
        <SectionToggle section="gallery" />
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 max-w-xl space-y-4 rounded-xl border border-border bg-surface/60 p-5"
      >
        <ImageUploader
          label="Image"
          value={form.imageUrl}
          onChange={(url) => updateField('imageUrl', url)}
          folder="my-cms-portfolio/gallery"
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
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Category</label>
            <input
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              placeholder="general"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        {error && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-600">{error}</p>}

        <button
          type="submit"
          disabled={saving || !form.imageUrl}
          className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background transition hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Add to Gallery
        </button>
      </form>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {gallery.map((item) => (
          <div key={item._id} className="group relative overflow-hidden rounded-xl border border-border">
            <img src={item.imageUrl} alt={item.title} className="aspect-square w-full object-cover" />
            <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/80 via-transparent to-transparent p-3 opacity-0 transition group-hover:opacity-100">
              <button
                type="button"
                onClick={() => handleDelete(item._id)}
                className="ml-auto rounded-full bg-rose-600/90 p-1.5 text-foreground hover:bg-rose-500"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <div>
                <p className="text-sm font-medium text-foreground">{item.title}</p>
                <p className="text-xs text-foreground">{item.category}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {gallery.length === 0 && <p className="mt-8 text-muted">No gallery items yet.</p>}
    </div>
  )
}
