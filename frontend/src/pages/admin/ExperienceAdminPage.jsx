import { useEffect, useState } from 'react'
import { Briefcase, Loader2, MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import {
  getExperience,
  createExperience,
  updateExperience,
  deleteExperience,
} from '../../services/experienceService'
import ExperienceForm from '../../components/admin/ExperienceForm'
import SectionToggle from '../../components/admin/SectionToggle'
import { EMPLOYMENT_TYPE_LABELS, formatDateRange } from '../../utils/dates'

export default function ExperienceAdminPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState(null) // null | 'create' | id being edited

  const load = () => getExperience().then(setItems)

  useEffect(() => {
    load().finally(() => setLoading(false))
  }, [])

  const handleCreate = async (payload) => {
    await createExperience(payload)
    setMode(null)
    await load()
  }

  const handleUpdate = async (id, payload) => {
    await updateExperience(id, payload)
    setMode(null)
    await load()
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this experience entry?')) return
    await deleteExperience(id)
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
          <h1 className="font-display text-2xl font-bold text-foreground">Experience</h1>
          <p className="mt-1 text-muted">Jobs and internships, shown as a timeline (newest first).</p>
        </div>
        <div className="flex items-center gap-3">
          <SectionToggle section="experience" />
          {mode === null && (
            <button
              type="button"
              onClick={() => setMode('create')}
              className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent/90"
            >
              <Plus className="h-4 w-4" /> Add Experience
            </button>
          )}
        </div>
      </div>

      {mode === 'create' && (
        <div className="mt-6">
          <ExperienceForm onSubmit={handleCreate} onCancel={() => setMode(null)} submitLabel="Create" />
        </div>
      )}

      <div className="mt-6 space-y-4">
        {items.map((item) =>
          mode === item._id ? (
            <ExperienceForm
              key={item._id}
              initialValues={item}
              onSubmit={(payload) => handleUpdate(item._id, payload)}
              onCancel={() => setMode(null)}
              submitLabel="Update"
            />
          ) : (
            <div
              key={item._id}
              className="flex items-start gap-4 rounded-xl border border-border bg-surface/60 p-5"
            >
              {item.logo ? (
                <img
                  src={item.logo}
                  alt={item.organization}
                  className="h-14 w-14 shrink-0 rounded-lg bg-white object-contain p-1"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-border text-muted">
                  <Briefcase className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-foreground">{item.role}</p>
                  <span className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">
                    {EMPLOYMENT_TYPE_LABELS[item.employmentType] || item.employmentType}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-foreground">{item.organization}</p>
                <p className="font-mono mt-1 flex flex-wrap items-center gap-x-3 text-xs text-muted">
                  <span>{formatDateRange(item.startDate, item.endDate, item.current)}</span>
                  {item.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {item.location}
                    </span>
                  )}
                </p>
                {item.highlights?.length > 0 && (
                  <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm text-muted">
                    {item.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => setMode(item._id)}
                  aria-label="Edit"
                  className="rounded-lg p-2 text-muted hover:bg-border hover:text-foreground"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id)}
                  aria-label="Delete"
                  className="rounded-lg p-2 text-muted hover:bg-border hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          )
        )}

        {items.length === 0 && mode !== 'create' && (
          <p className="text-muted">No experience added yet.</p>
        )}
      </div>
    </div>
  )
}
