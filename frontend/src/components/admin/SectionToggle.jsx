import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { getSettings, setSectionVisibility } from '../../services/settingsService'

// A switch admins use to show/hide an entire content section on the public
// site. Gated server-side by the same permission as the page it sits on, so
// a scoped sub-admin can only flip the section(s) they're already allowed to manage.
export default function SectionToggle({ section, label }) {
  const [enabled, setEnabled] = useState(true)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getSettings()
      .then((s) => setEnabled(s[section] ?? true))
      .finally(() => setLoading(false))
  }, [section])

  const handleToggle = async () => {
    const next = !enabled
    setSaving(true)
    setEnabled(next) // optimistic
    try {
      const sections = await setSectionVisibility(section, next)
      setEnabled(sections[section])
    } catch {
      setEnabled(!next) // revert on failure
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <Loader2 className="h-4 w-4 animate-spin text-muted" />
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-2.5">
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={handleToggle}
        disabled={saving}
        className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-60 ${
          enabled ? 'bg-accent' : 'bg-border'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
            enabled ? 'left-[22px]' : 'left-0.5'
          }`}
        />
      </button>
      <div className="text-sm">
        <p className="font-medium text-foreground">{label || 'Visible on website'}</p>
        <p className="text-xs text-muted">
          {enabled ? 'Shown to visitors' : 'Hidden from visitors'}
        </p>
      </div>
    </div>
  )
}
