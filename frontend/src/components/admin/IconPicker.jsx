import { ICON_OPTIONS } from '../../utils/iconOptions'
import { ICONS } from '../../utils/getIcon'

// Dropdown of the icons available on the public site, with a live preview.
// The list lives in utils/getIcon.js — add an icon there to offer it here.
export default function IconPicker({ value, onChange, label }) {
  const Preview = ICONS[value]
  const isUnavailable = Boolean(value) && !Preview

  return (
    <div>
      {label && <label className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>}
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
          {Preview && <Preview className="h-4 w-4" />}
        </span>

        <select
          value={Preview ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
        >
          <option value="">No icon</option>
          {ICON_OPTIONS.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>
      {isUnavailable && (
        <p className="mt-1.5 text-xs text-amber-600">
          The saved icon "{value}" isn't available any more. Pick one from the list.
        </p>
      )}
    </div>
  )
}
