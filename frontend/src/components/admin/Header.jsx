import { useNavigate } from 'react-router-dom'
import { LogOut, Menu, ShieldCheck, ShieldHalf } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import ThemeToggle from '../shared/ThemeToggle'

export default function Header({ onMenuClick }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/admin/login', { replace: true })
  }

  const isSuperAdmin = user?.role === 'superadmin'

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-foreground hover:bg-border md:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{user?.username}</p>
          <p className="hidden truncate text-xs text-muted sm:block">{user?.email}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <ThemeToggle />
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold sm:px-3 ${
            isSuperAdmin ? 'bg-amber-500/10 text-amber-600' : 'bg-accent/10 text-accent'
          }`}
        >
          {isSuperAdmin ? (
            <ShieldCheck className="h-3.5 w-3.5" />
          ) : (
            <ShieldHalf className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">{isSuperAdmin ? 'Super Admin' : 'Admin'}</span>
        </span>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-muted transition hover:bg-border hover:text-foreground sm:px-3"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  )
}
