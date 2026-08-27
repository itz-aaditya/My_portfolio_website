import * as LucideIcons from 'lucide-react'

// Services store their icon as a lucide-react component name string (e.g. "Code").
// Falls back to a generic icon if the stored name doesn't match a real export.
export const getIcon = (name) => LucideIcons[name] || LucideIcons.Sparkles
