import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Loader2 } from 'lucide-react'

/**
 * Guards admin routes.
 * - No props: requires only a logged-in, active user.
 * - `permission="blogs"`: also requires that permission (superadmin bypasses).
 * - `role="superadmin"`: also requires that exact role.
 * Renders `children` directly if given, otherwise an <Outlet /> for nested routes.
 */
export default function ProtectedRoute({ permission, role, children }) {
  const { user, loading, hasPermission, isSuperAdmin } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />
  }

  if (role === 'superadmin' && !isSuperAdmin) {
    return <Navigate to="/admin" replace />
  }

  if (permission && !hasPermission(permission)) {
    return <Navigate to="/admin" replace />
  }

  return children ?? <Outlet />
}
