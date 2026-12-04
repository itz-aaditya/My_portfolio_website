import { useEffect, useState } from 'react'
import { Award, BadgeCheck, ExternalLink, Loader2, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import {
  getCredentials,
  createCredential,
  updateCredential,
  deleteCredential,
} from '../../services/credentialsService'
import CredentialForm from '../../components/admin/CredentialForm'
import SectionToggle from '../../components/admin/SectionToggle'
import { formatMonthYear } from '../../utils/dates'

export default function CredentialsAdminPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState(null) // null | 'create' | id being edited

  const load = () => getCredentials().then(setItems)

  useEffect(() => {
    load().finally(() => setLoading(false))
  }, [])

  const handleCreate = async (payload) => {
    await createCredential(payload)
    setMode(null)
    await load()
  }

  const handleUpdate = async (id, payload) => {
    await updateCredential(id, payload)
    setMode(null)
    await load()
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this license/certification?')) return
    await deleteCredential(id)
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
          <h1 className="font-display text-2xl font-bold text-foreground">Licenses & Certifications</h1>
          <p className="mt-1 text-muted">
            Professional registrations and certificates. Featured ones also appear as a badge in About.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <SectionToggle section="credentials" />
          {mode === null && (
            <button
              type="button"
              onClick={() => setMode('create')}
              className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent/90"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          )}
        </div>
      </div>

      {mode === 'create' && (
        <div className="mt-6">
          <CredentialForm onSubmit={handleCreate} onCancel={() => setMode(null)} submitLabel="Create" />
        </div>
      )}

      <div className="mt-6 space-y-4">
        {items.map((item) => {
          if (mode === item._id) {
            return (
              <CredentialForm
                key={item._id}
                initialValues={item}
                onSubmit={(payload) => handleUpdate(item._id, payload)}
                onCancel={() => setMode(null)}
                submitLabel="Update"
              />
            )
          }
          const Icon = item.kind === 'license' ? BadgeCheck : Award
          return (
            <div
              key={item._id}
              className="flex items-start gap-4 rounded-xl border border-border bg-surface/60 p-5"
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.issuer}
                  className="h-14 w-14 shrink-0 rounded-lg bg-white object-contain p-1"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-border text-muted">
                  <Icon className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-foreground">{item.title}</p>
                  <span className="rounded-full bg-border px-2 py-0.5 text-xs font-medium text-muted">
                    {item.kind === 'license' ? 'License' : 'Certification'}
                  </span>
                  {item.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">
                      <Star className="h-3 w-3 fill-current" /> Featured
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-sm text-foreground">{item.issuer}</p>
                <p className="font-mono mt-1 flex flex-wrap gap-x-3 text-xs text-muted">
                  {item.category && <span>{item.category}</span>}
                  {item.credentialId && (
                    <span>
                      {item.kind === 'license' ? 'Reg. No.' : 'ID'} {item.credentialId}
                    </span>
                  )}
                  {item.issueDate && <span>{formatMonthYear(item.issueDate)}</span>}
                </p>
                {item.verifyUrl && (
                  <a
                    href={item.verifyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs text-accent hover:text-accent/70"
                  >
                    <ExternalLink className="h-3 w-3" /> Verify
                  </a>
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
        })}

        {items.length === 0 && mode !== 'create' && (
          <p className="text-muted">No licenses or certifications added yet.</p>
        )}
      </div>
    </div>
  )
}
