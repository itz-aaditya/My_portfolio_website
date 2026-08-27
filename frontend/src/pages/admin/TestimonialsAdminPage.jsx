import { useEffect, useState } from 'react'
import { Loader2, Pencil, Plus, Star, Trash2, User } from 'lucide-react'
import {
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from '../../services/testimonialsService'
import TestimonialForm from '../../components/admin/TestimonialForm'
import SectionToggle from '../../components/admin/SectionToggle'

export default function TestimonialsAdminPage() {
  const [testimonials, setTestimonials] = useState([])
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState(null) // null | 'create' | testimonialId being edited

  const load = () => getTestimonials().then(setTestimonials)

  useEffect(() => {
    load().finally(() => setLoading(false))
  }, [])

  const handleCreate = async (payload) => {
    await createTestimonial(payload)
    setMode(null)
    await load()
  }

  const handleUpdate = async (id, payload) => {
    await updateTestimonial(id, payload)
    setMode(null)
    await load()
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this testimonial?')) return
    await deleteTestimonial(id)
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
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Testimonials</h1>
          <p className="mt-1 text-muted">What people say about you.</p>
        </div>
        <div className="flex items-center gap-3">
          <SectionToggle section="testimonials" />
          {mode === null && (
            <button
              type="button"
              onClick={() => setMode('create')}
              className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent/90"
            >
              <Plus className="h-4 w-4" /> Add Testimonial
            </button>
          )}
        </div>
      </div>

      {mode === 'create' && (
        <div className="mt-6">
          <TestimonialForm onSubmit={handleCreate} onCancel={() => setMode(null)} submitLabel="Create" />
        </div>
      )}

      <div className="mt-6 space-y-4">
        {testimonials.map((t) =>
          mode === t._id ? (
            <TestimonialForm
              key={t._id}
              initialValues={t}
              onSubmit={(payload) => handleUpdate(t._id, payload)}
              onCancel={() => setMode(null)}
              submitLabel="Update"
            />
          ) : (
            <div
              key={t._id}
              className="flex items-start gap-4 rounded-xl border border-border bg-surface/60 p-5"
            >
              {t.avatar ? (
                <img src={t.avatar} alt={t.name} className="h-12 w-12 shrink-0 rounded-full object-cover" />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-border text-muted">
                  <User className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-foreground">{t.name}</p>
                  {t.role && <span className="text-sm text-muted">· {t.role}</span>}
                </div>
                <div className="mt-1 flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`h-3.5 w-3.5 ${n <= t.rating ? 'fill-accent text-accent' : 'text-border'}`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-sm italic text-muted">"{t.quote}"</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => setMode(t._id)}
                  className="rounded-lg p-2 text-muted hover:bg-border hover:text-foreground"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(t._id)}
                  className="rounded-lg p-2 text-muted hover:bg-border hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          )
        )}

        {testimonials.length === 0 && mode !== 'create' && (
          <p className="text-muted">No testimonials yet.</p>
        )}
      </div>
    </div>
  )
}
