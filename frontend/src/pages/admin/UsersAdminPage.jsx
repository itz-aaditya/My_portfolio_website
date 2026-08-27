import { useEffect, useState } from 'react'
import { Loader2, Plus, Power, KeyRound, X } from 'lucide-react'
import {
  getUsers,
  createSubAdmin,
  toggleUserActive,
  resetUserPassword,
} from '../../services/userService'
import { PERMISSIONS, PERMISSION_LABELS } from '../../utils/permissions'

const emptyForm = { username: '', email: '', password: '', permissions: [] }

export default function UsersAdminPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [resetTarget, setResetTarget] = useState(null) // user being reset

  const load = () => getUsers().then(setUsers)

  useEffect(() => {
    load().finally(() => setLoading(false))
  }, [])

  const togglePermission = (perm) => {
    setForm((f) => ({
      ...f,
      permissions: f.permissions.includes(perm)
        ? f.permissions.filter((p) => p !== perm)
        : [...f.permissions, perm],
    }))
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await createSubAdmin(form)
      setForm(emptyForm)
      setShowCreate(false)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create admin')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (id) => {
    await toggleUserActive(id)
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Manage Admins</h1>
          <p className="mt-1 text-muted">Create sub-admins and control their access.</p>
        </div>
        {!showCreate && (
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent/90"
          >
            <Plus className="h-4 w-4" /> New Admin
          </button>
        )}
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="mt-6 space-y-4 rounded-xl border border-border bg-surface/60 p-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">Username</label>
              <input
                required
                value={form.username}
                onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">Permissions</label>
            <div className="flex flex-wrap gap-4">
              {PERMISSIONS.map((perm) => (
                <label key={perm} className="flex items-center gap-2 text-sm text-foreground">
                  <input
                    type="checkbox"
                    checked={form.permissions.includes(perm)}
                    onChange={() => togglePermission(perm)}
                    className="h-4 w-4 rounded border-border bg-background accent-accent focus:ring-accent"
                  />
                  {PERMISSION_LABELS[perm]}
                </label>
              ))}
            </div>
          </div>

          {error && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-600">{error}</p>}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Create Admin
            </button>
            <button
              type="button"
              onClick={() => {
                setShowCreate(false)
                setForm(emptyForm)
                setError('')
              }}
              className="rounded-lg px-4 py-2 text-sm font-medium text-muted hover:bg-border hover:text-foreground"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 space-y-3">
        {users.map((u) => (
          <div
            key={u.id}
            className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface/60 p-4"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-foreground">{u.username}</p>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    u.role === 'superadmin'
                      ? 'bg-amber-500/10 text-amber-600'
                      : 'bg-accent/10 text-accent'
                  }`}
                >
                  {u.role}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    u.isActive ? 'bg-emerald-500/10 text-emerald-600' : 'bg-border/50 text-muted'
                  }`}
                >
                  {u.isActive ? 'active' : 'inactive'}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-muted">{u.email}</p>
              {u.permissions?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {u.permissions.map((p) => (
                    <span key={p} className="font-mono rounded-full bg-border px-2 py-0.5 text-xs text-muted">
                      {PERMISSION_LABELS[p]}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {u.role !== 'superadmin' && (
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => setResetTarget(u)}
                  title="Reset password"
                  className="rounded-lg p-2 text-muted hover:bg-border hover:text-foreground"
                >
                  <KeyRound className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleActive(u.id)}
                  title={u.isActive ? 'Deactivate' : 'Activate'}
                  className={`rounded-lg p-2 hover:bg-border ${
                    u.isActive ? 'text-muted hover:text-rose-600' : 'text-muted hover:text-emerald-600'
                  }`}
                >
                  <Power className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {resetTarget && (
        <ResetPasswordModal user={resetTarget} onClose={() => setResetTarget(null)} />
      )}
    </div>
  )
}

function ResetPasswordModal({ user, onClose }) {
  const [password, setPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await resetUserPassword(user.id, password)
      setDone(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-6">
      <div className="w-full max-w-sm rounded-xl border border-border bg-surface p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Reset password for {user.username}</h2>
          <button type="button" onClick={onClose} className="text-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>

        {done ? (
          <div className="mt-4">
            <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-600">
              Password updated.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 w-full rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent/90"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <input
              type="password"
              required
              minLength={6}
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
            />
            {error && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-600">{error}</p>}
            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              Reset Password
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
