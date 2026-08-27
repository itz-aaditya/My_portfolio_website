import { useEffect, useState } from 'react'
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import {
  getServices,
  createService,
  updateService,
  deleteService,
} from '../../services/servicesService'
import ServiceForm from '../../components/admin/ServiceForm'
import SectionToggle from '../../components/admin/SectionToggle'
import { getIcon } from '../../utils/getIcon'

export default function ServicesAdminPage() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState(null) // null | 'create' | serviceId being edited

  const load = () => getServices().then(setServices)

  useEffect(() => {
    load().finally(() => setLoading(false))
  }, [])

  const handleCreate = async (payload) => {
    await createService(payload)
    setMode(null)
    await load()
  }

  const handleUpdate = async (id, payload) => {
    await updateService(id, payload)
    setMode(null)
    await load()
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service?')) return
    await deleteService(id)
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
          <h1 className="font-display text-2xl font-bold text-foreground">Services</h1>
          <p className="mt-1 text-muted">What you offer, shown on the public site.</p>
        </div>
        <div className="flex items-center gap-3">
          <SectionToggle section="services" />
          {mode === null && (
            <button
              type="button"
              onClick={() => setMode('create')}
              className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent/90"
            >
              <Plus className="h-4 w-4" /> Add Service
            </button>
          )}
        </div>
      </div>

      {mode === 'create' && (
        <div className="mt-6">
          <ServiceForm onSubmit={handleCreate} onCancel={() => setMode(null)} submitLabel="Create" />
        </div>
      )}

      <div className="mt-6 space-y-4">
        {services.map((service) => {
          const Icon = getIcon(service.icon)
          return mode === service._id ? (
            <ServiceForm
              key={service._id}
              initialValues={service}
              onSubmit={(payload) => handleUpdate(service._id, payload)}
              onCancel={() => setMode(null)}
              submitLabel="Update"
            />
          ) : (
            <div
              key={service._id}
              className="flex items-start gap-4 rounded-xl border border-border bg-surface/60 p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-foreground">{service.title}</p>
                <p className="mt-1 text-sm text-muted">{service.description}</p>
                {service.tags?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {service.tags.map((tag) => (
                      <span
                        key={tag}
                        className="font-mono rounded-full bg-border px-2 py-0.5 text-xs text-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => setMode(service._id)}
                  className="rounded-lg p-2 text-muted hover:bg-border hover:text-foreground"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(service._id)}
                  className="rounded-lg p-2 text-muted hover:bg-border hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          )
        })}

        {services.length === 0 && mode !== 'create' && (
          <p className="text-muted">No services yet.</p>
        )}
      </div>
    </div>
  )
}
