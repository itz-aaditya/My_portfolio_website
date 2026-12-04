import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  UserRound,
  Briefcase,
  FolderGit2,
  BriefcaseBusiness,
  BadgeCheck,
  BookOpen,
  Image,
  Newspaper,
  MessageSquareQuote,
  Mail,
  Users,
  ScrollText,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { SITE_NAME } from '../../config/site'

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/about', label: 'About', icon: UserRound, permission: 'about' },
  { to: '/admin/experience', label: 'Experience', icon: BriefcaseBusiness, permission: 'experience' },
  { to: '/admin/credentials', label: 'Licenses & Certs', icon: BadgeCheck, permission: 'credentials' },
  { to: '/admin/publications', label: 'Publications', icon: BookOpen, permission: 'publications' },
  { to: '/admin/services', label: 'Services', icon: Briefcase, permission: 'services' },
  { to: '/admin/projects', label: 'Projects', icon: FolderGit2, permission: 'projects' },
  { to: '/admin/gallery', label: 'Gallery', icon: Image, permission: 'gallery' },
  { to: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote, permission: 'testimonials' },
  { to: '/admin/blogs', label: 'Blogs', icon: Newspaper, permission: 'blogs' },
  { to: '/admin/contacts', label: 'Contacts', icon: Mail, permission: 'contacts' },
  { to: '/admin/users', label: 'Manage Admins', icon: Users, role: 'superadmin' },
  { to: '/admin/logs', label: 'Activity Logs', icon: ScrollText, role: 'superadmin' },
]

function SidebarContent({ onNavigate }) {
  const { hasPermission, isSuperAdmin } = useAuth()

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (item.role === 'superadmin') return isSuperAdmin
    if (item.permission) return hasPermission(item.permission)
    return true
  })

  return (
    <nav className="flex-1 space-y-1 p-3">
      {visibleItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              isActive
                ? 'bg-accent text-background'
                : 'text-muted hover:bg-border hover:text-foreground'
            }`
          }
        >
          <item.icon className="h-4 w-4" />
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Desktop: static sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-surface/40 md:flex">
        <div className="flex h-16 items-center border-b border-border px-6">
          <span className="font-display text-sm font-bold tracking-tight text-foreground">
            {SITE_NAME}
          </span>
        </div>
        <SidebarContent />
      </aside>

      {/* Mobile: slide-in drawer */}
      <div
        className={`fixed inset-0 z-50 md:hidden ${open ? '' : 'pointer-events-none'}`}
        aria-hidden={!open}
      >
        <div
          onClick={onClose}
          className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <aside
          className={`absolute inset-y-0 left-0 flex w-72 max-w-[80vw] flex-col border-r border-border bg-background shadow-2xl transition-transform duration-300 ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-16 items-center justify-between border-b border-border px-6">
            <span className="font-display text-sm font-bold tracking-tight text-foreground">
              {SITE_NAME}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-muted hover:bg-border hover:text-foreground"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <SidebarContent onNavigate={onClose} />
        </aside>
      </div>
    </>
  )
}
