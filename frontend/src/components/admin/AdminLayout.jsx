import { Suspense, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import Sidebar from './Sidebar'
import Header from './Header'
import usePageMeta from '../../hooks/usePageMeta'
import { SITE_NAME } from '../../config/site'

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Applies to every nested admin route — keeps the whole dashboard out of search results.
  usePageMeta({ title: `Admin | ${SITE_NAME}`, noindex: true })

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* Admin pages load on demand — keep the sidebar/header on screen while they do. */}
          <Suspense
            fallback={
              <div className="flex justify-center py-20">
                <Loader2 className="h-6 w-6 animate-spin text-accent" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
