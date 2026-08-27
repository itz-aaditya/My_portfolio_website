import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import usePageMeta from '../../hooks/usePageMeta'

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Applies to every nested admin route — keeps the whole dashboard out of search results.
  usePageMeta({ title: 'Admin | my-cms-portfolio', noindex: true })

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
