import { useState } from 'react'
import { ICON_OPTIONS } from '../../utils/iconOptions'
import { getIcon } from '../../utils/getIcon'

const CUSTOM = '__custom__'

// Dropdown of common lucide-react icon names, with a live preview and a
// "Custom..." escape hatch for anything not in the curated list.
export default function IconPicker({ value, onChange, label }) {
  const isCustomValue = Boolean(value) && !ICON_OPTIONS.includes(value)
  const [customMode, setCustomMode] = useState(isCustomValue)

  const Preview = getIcon(value)

  const handleSelect = (e) => {
    const next = e.target.value
    if (next === CUSTOM) {
      setCustomMode(true)
      onChange('')
      return
    }
    onChange(next)
  }

  return (
    <div>
      {label && <label className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>}
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
          <Preview className="h-4 w-4" />
        </span>

        {customMode ? (
          <div className="flex flex-1 items-center gap-2">
            <input
              autoFocus
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Icon name, e.g. Code"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setCustomMode(false)
                onChange('')
              }}
              className="shrink-0 text-xs font-medium text-muted hover:text-foreground"
            >
              Choose from list
            </button>
          </div>
        ) : (
          <select
            value={ICON_OPTIONS.includes(value) ? value : ''}
            onChange={handleSelect}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          >
            <option value="">No icon</option>
            {ICON_OPTIONS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
            <option value={CUSTOM}>Custom…</option>
          </select>
        )}
      </div>
      {customMode && (
        <p className="mt-1.5 text-xs text-muted">
          Browse names at{' '}
          <a
            href="https://lucide.dev/icons"
            target="_blank"
            rel="noreferrer"
            className="text-accent underline underline-offset-2"
          >
            lucide.dev/icons
          </a>
        </p>
      )}
    </div>
  )
}
