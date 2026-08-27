import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'

import PublicLayout from '../components/public/PublicLayout'
import HomePage from '../pages/public/HomePage'
import BlogListPage from '../pages/public/BlogListPage'
import BlogDetailPage from '../pages/public/BlogDetailPage'
import NotFoundPage from '../pages/public/NotFoundPage'

import LoginPage from '../pages/admin/LoginPage'
import AdminLayout from '../components/admin/AdminLayout'
import DashboardPage from '../pages/admin/DashboardPage'
import AboutAdminPage from '../pages/admin/AboutAdminPage'
import ServicesAdminPage from '../pages/admin/ServicesAdminPage'
import ProjectsAdminPage from '../pages/admin/ProjectsAdminPage'
import GalleryAdminPage from '../pages/admin/GalleryAdminPage'
import TestimonialsAdminPage from '../pages/admin/TestimonialsAdminPage'
import BlogsAdminPage from '../pages/admin/BlogsAdminPage'
import BlogEditorPage from '../pages/admin/BlogEditorPage'
import ContactsAdminPage from '../pages/admin/ContactsAdminPage'
import UsersAdminPage from '../pages/admin/UsersAdminPage'
import LogsAdminPage from '../pages/admin/LogsAdminPage'

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public site */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/blog" element={<BlogListPage />} />
        <Route path="/blog/:slug" element={<BlogDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Admin auth */}
      <Route path="/admin/login" element={<LoginPage />} />

      {/* Admin dashboard — everything below requires a logged-in, active user */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />

        <Route element={<ProtectedRoute permission="about" />}>
          <Route path="about" element={<AboutAdminPage />} />
        </Route>

        <Route element={<ProtectedRoute permission="services" />}>
          <Route path="services" element={<ServicesAdminPage />} />
        </Route>

        <Route element={<ProtectedRoute permission="projects" />}>
          <Route path="projects" element={<ProjectsAdminPage />} />
        </Route>

        <Route element={<ProtectedRoute permission="gallery" />}>
          <Route path="gallery" element={<GalleryAdminPage />} />
        </Route>

        <Route element={<ProtectedRoute permission="testimonials" />}>
          <Route path="testimonials" element={<TestimonialsAdminPage />} />
        </Route>

        <Route element={<ProtectedRoute permission="blogs" />}>
          <Route path="blogs" element={<BlogsAdminPage />} />
          <Route path="blogs/new" element={<BlogEditorPage />} />
          <Route path="blogs/:id/edit" element={<BlogEditorPage />} />
        </Route>

        <Route element={<ProtectedRoute permission="contacts" />}>
          <Route path="contacts" element={<ContactsAdminPage />} />
        </Route>

        <Route element={<ProtectedRoute role="superadmin" />}>
          <Route path="users" element={<UsersAdminPage />} />
          <Route path="logs" element={<LogsAdminPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage homeLink="/admin" />} />
      </Route>
    </Routes>
  )
}
