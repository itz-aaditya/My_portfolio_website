import { useEffect, useState } from 'react'
import { LogIn, Loader2, Pencil, Plus, RefreshCw, ToggleLeft, Trash2, X } from 'lucide-react'
import { getLogs, deleteLog, deleteLogs } from '../../services/logsService'

const ACTION_META = {
  login: { icon: LogIn, className: 'bg-border text-muted' },
  create: { icon: Plus, className: 'bg-emerald-500/10 text-emerald-600' },
  update: { icon: Pencil, className: 'bg-accent/10 text-accent' },
  delete: { icon: Trash2, className: 'bg-rose-500/10 text-rose-600' },
  toggle: { icon: ToggleLeft, className: 'bg-amber-500/10 text-amber-600' },
}

const ACTIONS = ['login', 'create', 'update', 'delete', 'toggle']

const RESOURCE_LABELS = {
  auth: 'Auth',
  about: 'About',
  service: 'Services',
  project: 'Projects',
  experience: 'Experience',
  credential: 'Credentials',
  publication: 'Publications',
  gallery: 'Gallery',
  testimonial: 'Testimonials',
  blog: 'Blogs',
  user: 'Admins',
  settings: 'Settings',
  logs: 'Logs',
}

const RESOURCES = Object.keys(RESOURCE_LABELS)

const emptyFilters = { action: '', resource: '', user: '', from: '', to: '' }

export default function LogsAdminPage() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [filters, setFilters] = useState(emptyFilters)
  const [selected, setSelected] = useState(new Set())
  const [busy, setBusy] = useState(false)

  const activeFilters = Object.fromEntries(Object.entries(filters).filter(([, v]) => v))

  const load = (silent = false) => {
    if (silent) setRefreshing(true)
    return getLogs(150, activeFilters)
      .then((data) => {
        setLogs(data)
        setSelected(new Set())
      })
      .finally(() => {
        setLoading(false)
        setRefreshing(false)
      })
  }

  useEffect(() => {
    const timeout = setTimeout(() => load(true), 300) // debounce text/date inputs
    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.action, filters.resource, filters.user, filters.from, filters.to])

  const updateFilter = (field, value) => setFilters((f) => ({ ...f, [field]: value }))
  const clearFilters = () => setFilters(emptyFilters)
  const hasActiveFilters = Object.values(filters).some(Boolean)

  const toggleSelected = (id) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleSelectAllVisible = () => {
    setSelected((prev) => {
      const allSelected = logs.every((l) => prev.has(l._id))
      if (allSelected) return new Set()
      return new Set(logs.map((l) => l._id))
    })
  }

  const handleDeleteOne = async (id) => {
    if (!window.confirm('Delete this log entry?')) return
    setBusy(true)
    try {
      await deleteLog(id)
      await load()
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Delete ${selected.size} selected log entr${selected.size === 1 ? 'y' : 'ies'}?`)) return
    setBusy(true)
    try {
      await deleteLogs([...selected])
      await load()
    } finally {
      setBusy(false)
    }
  }

  const handleClearAll = async () => {
    if (!window.confirm('Clear ALL activity logs? This cannot be undone.')) return
    setBusy(true)
    try {
      await deleteLogs()
      await load()
    } finally {
      setBusy(false)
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
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Activity Logs</h1>
          <p className="mt-1 text-muted">A record of admin actions across the site.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {selected.size > 0 && (
            <button
              type="button"
              onClick={handleDeleteSelected}
              disabled={busy}
              className="flex items-center gap-2 rounded-lg border border-rose-500/30 px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-60"
            >
              <Trash2 className="h-4 w-4" />
              Delete selected ({selected.size})
            </button>
          )}
          <button
            type="button"
            onClick={handleClearAll}
            disabled={busy || logs.length === 0}
            className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted transition hover:border-rose-500/50 hover:text-rose-600 disabled:opacity-60"
          >
            <X className="h-4 w-4" />
            Clear all
          </button>
          <button
            type="button"
            onClick={() => load(true)}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted transition hover:border-accent hover:text-accent disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-5 rounded-xl border border-border bg-surface/60 p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={filters.action}
            onChange={(e) => updateFilter('action', e.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          >
            <option value="">All actions</option>
            {ACTIONS.map((a) => (
              <option key={a} value={a}>
                {a[0].toUpperCase() + a.slice(1)}
              </option>
            ))}
          </select>

          <select
            value={filters.resource}
            onChange={(e) => updateFilter('resource', e.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          >
            <option value="">All sections</option>
            {RESOURCES.map((r) => (
              <option key={r} value={r}>
                {RESOURCE_LABELS[r]}
              </option>
            ))}
          </select>

          <input
            value={filters.user}
            onChange={(e) => updateFilter('user', e.target.value)}
            placeholder="Filter by admin username"
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          />

          <input
            type="date"
            value={filters.from}
            onChange={(e) => updateFilter('from', e.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
            aria-label="From date"
          />

          <input
            type="date"
            value={filters.to}
            onChange={(e) => updateFilter('to', e.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
            aria-label="To date"
          />
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="mt-3 flex items-center gap-1 text-xs font-medium text-accent hover:text-accent/70"
          >
            <X className="h-3.5 w-3.5" /> Clear filters
          </button>
        )}
      </div>

      {logs.length > 0 && (
        <button
          type="button"
          onClick={toggleSelectAllVisible}
          className="mt-4 text-xs font-medium text-accent hover:text-accent/70"
        >
          {logs.every((l) => selected.has(l._id)) ? 'Deselect all' : 'Select all'}
        </button>
      )}

      <div className="mt-3 space-y-2">
        {logs.map((log) => {
          const meta = ACTION_META[log.action] || ACTION_META.update
          const Icon = meta.icon
          const isSelected = selected.has(log._id)
          return (
            <div
              key={log._id}
              className={`flex items-start gap-3 rounded-xl border p-4 transition ${
                isSelected ? 'border-accent bg-accent/5' : 'border-border bg-surface/60'
              }`}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggleSelected(log._id)}
                className="mt-1.5 h-4 w-4 shrink-0 rounded border-border bg-background accent-accent focus:ring-accent"
              />
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.className}`}>
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-foreground">{log.summary}</p>
                <p className="font-mono mt-1 text-xs text-muted">
                  {log.username} · {RESOURCE_LABELS[log.resource] || log.resource} ·{' '}
                  {new Date(log.createdAt).toLocaleString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteOne(log._id)}
                disabled={busy}
                className="shrink-0 rounded-lg p-1.5 text-muted hover:bg-border hover:text-rose-600 disabled:opacity-60"
                aria-label="Delete log entry"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )
        })}

        {logs.length === 0 && (
          <p className="text-muted">
            {hasActiveFilters ? 'No activity matches these filters.' : 'No activity recorded yet.'}
          </p>
        )}
      </div>
    </div>
  )
}
