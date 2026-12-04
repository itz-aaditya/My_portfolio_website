import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import ProtectedRoute from './ProtectedRoute'

import PublicLayout from '../components/public/PublicLayout'
import HomePage from '../pages/public/HomePage'
import BlogListPage from '../pages/public/BlogListPage'
import BlogDetailPage from '../pages/public/BlogDetailPage'
import NotFoundPage from '../pages/public/NotFoundPage'

// The admin panel (and its heavy rich-text editor) is split into separate
// chunks that only download when someone opens /admin — public visitors
// never pay for it.
const LoginPage = lazy(() => import('../pages/admin/LoginPage'))
const AdminLayout = lazy(() => import('../components/admin/AdminLayout'))
const DashboardPage = lazy(() => import('../pages/admin/DashboardPage'))
const AboutAdminPage = lazy(() => import('../pages/admin/AboutAdminPage'))
const ServicesAdminPage = lazy(() => import('../pages/admin/ServicesAdminPage'))
const ProjectsAdminPage = lazy(() => import('../pages/admin/ProjectsAdminPage'))
const ExperienceAdminPage = lazy(() => import('../pages/admin/ExperienceAdminPage'))
const CredentialsAdminPage = lazy(() => import('../pages/admin/CredentialsAdminPage'))
const PublicationsAdminPage = lazy(() => import('../pages/admin/PublicationsAdminPage'))
const GalleryAdminPage = lazy(() => import('../pages/admin/GalleryAdminPage'))
const TestimonialsAdminPage = lazy(() => import('../pages/admin/TestimonialsAdminPage'))
const BlogsAdminPage = lazy(() => import('../pages/admin/BlogsAdminPage'))
const BlogEditorPage = lazy(() => import('../pages/admin/BlogEditorPage'))
const ContactsAdminPage = lazy(() => import('../pages/admin/ContactsAdminPage'))
const UsersAdminPage = lazy(() => import('../pages/admin/UsersAdminPage'))
const LogsAdminPage = lazy(() => import('../pages/admin/LogsAdminPage'))

const PageLoader = () => (
  <div className="flex min-h-screen items-center justify-center bg-background">
    <Loader2 className="h-8 w-8 animate-spin text-accent" />
  </div>
)

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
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

          <Route element={<ProtectedRoute permission="experience" />}>
            <Route path="experience" element={<ExperienceAdminPage />} />
          </Route>

          <Route element={<ProtectedRoute permission="credentials" />}>
            <Route path="credentials" element={<CredentialsAdminPage />} />
          </Route>

          <Route element={<ProtectedRoute permission="publications" />}>
            <Route path="publications" element={<PublicationsAdminPage />} />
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
    </Suspense>
  )
}
