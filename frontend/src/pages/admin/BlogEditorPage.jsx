import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Loader2, Save } from 'lucide-react'
import { getBlogById, createBlog, updateBlog } from '../../services/blogService'
import ImageUploader from '../../components/admin/ImageUploader'
import RichTextEditor from '../../components/admin/RichTextEditor'

const emptyForm = { title: '', content: '', coverImage: '' }

export default function BlogEditorPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isEditing) return

    const stateBlog = location.state?.blog
    if (stateBlog && stateBlog._id === id) {
      setForm({ ...emptyForm, ...stateBlog })
      setLoading(false)
      return
    }

    // Fallback for a hard refresh on the edit URL, where route state is gone.
    getBlogById(id)
      .then((blog) => {
        if (blog) setForm({ ...emptyForm, ...blog })
        else setError('Blog post not found')
      })
      .finally(() => setLoading(false))
  }, [id, isEditing, location.state])

  const updateField = (field, value) => setForm((f) => ({ ...f, [field]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = { title: form.title, content: form.content, coverImage: form.coverImage }
      if (isEditing) {
        await updateBlog(id, payload)
      } else {
        await createBlog(payload)
      }
      navigate('/admin/blogs')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save blog post')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    )
  }

  return (
    <div className="max-w-5xl">
      <h1 className="font-display text-2xl font-bold text-foreground">{isEditing ? 'Edit Blog' : 'New Blog'}</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <ImageUploader
          label="Cover Image"
          value={form.coverImage}
          onChange={(url) => updateField('coverImage', url)}
          folder="my-cms-portfolio/blogs"
        />

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Title</label>
          <input
            required
            value={form.title}
            onChange={(e) => updateField('title', e.target.value)}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Content</label>
          <RichTextEditor value={form.content} onChange={(html) => updateField('content', html)} />
        </div>

        {error && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-600">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-background transition hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {isEditing ? 'Update Post' : 'Publish Post'}
        </button>
      </form>
    </div>
  )
}
