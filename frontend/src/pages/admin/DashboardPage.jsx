import { Link } from 'react-router-dom'
import {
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
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const SECTIONS = [
  { to: '/admin/about', label: 'About', icon: UserRound, permission: 'about', desc: 'Manage your bio and profile info' },
  { to: '/admin/experience', label: 'Experience', icon: BriefcaseBusiness, permission: 'experience', desc: 'Jobs and internships timeline' },
  { to: '/admin/credentials', label: 'Licenses & Certifications', icon: BadgeCheck, permission: 'credentials', desc: 'Professional registrations and certificates' },
  { to: '/admin/publications', label: 'Publications', icon: BookOpen, permission: 'publications', desc: 'Research papers — fill from a DOI' },
  { to: '/admin/services', label: 'Services', icon: Briefcase, permission: 'services', desc: 'Manage offered services' },
  { to: '/admin/projects', label: 'Projects', icon: FolderGit2, permission: 'projects', desc: 'Showcase your featured work' },
  { to: '/admin/gallery', label: 'Gallery', icon: Image, permission: 'gallery', desc: 'Manage portfolio images' },
  { to: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote, permission: 'testimonials', desc: 'What people say about you' },
  { to: '/admin/blogs', label: 'Blogs', icon: Newspaper, permission: 'blogs', desc: 'Write and publish posts' },
  { to: '/admin/contacts', label: 'Contacts', icon: Mail, permission: 'contacts', desc: 'Read visitor messages' },
  { to: '/admin/users', label: 'Manage Admins', icon: Users, role: 'superadmin', desc: 'Create and manage sub-admins' },
  { to: '/admin/logs', label: 'Activity Logs', icon: ScrollText, role: 'superadmin', desc: 'Review admin activity' },
]

export default function DashboardPage() {
  const { user, hasPermission, isSuperAdmin } = useAuth()

  const visibleSections = SECTIONS.filter((s) => {
    if (s.role === 'superadmin') return isSuperAdmin
    return hasPermission(s.permission)
  })

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground">Welcome back, {user?.username}</h1>
      <p className="mt-1 text-muted">Here's what you can manage.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleSections.map((s) => (
          <Link
            key={s.to}
            to={s.to}
            className="rounded-xl border border-border bg-surface/60 p-5 transition hover:border-accent/50"
          >
            <s.icon className="h-6 w-6 text-accent" />
            <p className="mt-3 font-semibold text-foreground">{s.label}</p>
            <p className="mt-1 text-sm text-muted">{s.desc}</p>
          </Link>
        ))}
      </div>

      {visibleSections.length === 0 && (
        <p className="mt-10 text-muted">
          You don't have any permissions assigned yet. Contact your super admin.
        </p>
      )}
    </div>
  )
}
