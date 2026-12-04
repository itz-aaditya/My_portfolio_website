import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUp, ChevronRight } from 'lucide-react'
import { getAbout } from '../../services/aboutService'
import { getServices } from '../../services/servicesService'
import { useSectionVisibility } from '../../context/SectionVisibilityContext'
import BrandIcon from './BrandIcon'
import { getInitialData } from '../../prerender/initialData'
import { SITE_NAME } from '../../config/site'

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/#about', section: 'about' },
  { label: 'Experience', to: '/#experience', section: 'experience' },
  { label: 'Publications', to: '/#publications', section: 'publications' },
  { label: 'Services', to: '/#services', section: 'services' },
  { label: 'Projects', to: '/#projects', section: 'projects' },
  { label: 'Licenses & Certifications', to: '/#credentials', section: 'credentials' },
  { label: 'Gallery', to: '/#gallery', section: 'gallery' },
  { label: 'Testimonials', to: '/#testimonials', section: 'testimonials' },
  { label: 'Blog', to: '/blog', section: 'blogs' },
  { label: 'Contact', to: '/#contact' },
]

export default function Footer() {
  const sections = useSectionVisibility()
  const [about, setAbout] = useState(() => getInitialData()?.footer?.about || null)
  const [services, setServices] = useState(() => getInitialData()?.footer?.services || [])

  useEffect(() => {
    getAbout()
      .then(setAbout)
      .catch(() => {})
    getServices()
      .then(setServices)
      .catch(() => {})
  }, [])

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  const visibleLinks = QUICK_LINKS.filter((l) => !l.section || sections[l.section])
  const socialEntries = Object.entries(about?.socialLinks || {}).filter(([, url]) => url)
  const location = about?.infoCards?.find((c) => /location/i.test(c.label))?.value
  const [firstName, ...rest] = (about?.name || SITE_NAME).split(' ')
  const lastName = rest.join(' ')
  const showServicesColumn = sections.services && services.length > 0

  return (
    <footer className="relative overflow-hidden border-t border-border bg-background px-6 pb-8 pt-20">
      <div className="bg-blob left-1/2 top-0 h-72 w-72 -translate-x-1/2 bg-accent/10" />

      <div
        className={`relative mx-auto grid max-w-7xl gap-6 ${
          showServicesColumn ? 'md:grid-cols-3' : 'md:grid-cols-2'
        }`}
      >
        {/* Brand */}
        <div className="rounded-2xl border border-border bg-surface p-8">
          <p className="font-display text-2xl font-bold text-foreground">
            {firstName} {lastName && <span className="text-accent">{lastName}</span>}
          </p>
          {about?.bio && (
            <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-muted">{about.bio}</p>
          )}

          {socialEntries.length > 0 && (
            <div className="mt-6 flex gap-2">
              {socialEntries.map(([platform, url]) => (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted transition hover:border-accent hover:text-accent"
                  aria-label={platform}
                >
                  <BrandIcon platform={platform} className="h-4 w-4" />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Quick links */}
        <div className="rounded-2xl border border-border bg-surface p-8">
          <p className="font-mono text-sm font-bold uppercase tracking-wider text-foreground">
            Quick Links
          </p>
          <span className="mt-2 block h-0.5 w-8 bg-accent" />
          <ul className="mt-5 space-y-3">
            {visibleLinks.map((link) => (
              <li key={link.label}>
                <Link
                  to={link.to}
                  className="flex items-center gap-1.5 text-sm text-muted transition hover:text-accent"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Services */}
        {showServicesColumn && (
          <div className="rounded-2xl border border-border bg-surface p-8">
            <p className="font-mono text-sm font-bold uppercase tracking-wider text-foreground">
              Services
            </p>
            <span className="mt-2 block h-0.5 w-8 bg-accent" />
            <ul className="mt-5 space-y-3">
              {services.slice(0, 6).map((service) => (
                <li key={service._id}>
                  <Link
                    to="/#services"
                    className="flex items-center gap-1.5 text-sm text-muted transition hover:text-accent"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="relative mx-auto mt-10 flex max-w-7xl flex-col items-center gap-4 border-t border-border pt-6 sm:flex-row sm:justify-between">
        <p className="text-sm text-muted">
          © <span suppressHydrationWarning>{new Date().getFullYear()}</span>{' '}
          <span className="text-accent">{about?.name || SITE_NAME}</span>. All rights reserved.
          {location && (
            <>
              {' '}
              | <span className="text-accent">{location}</span>
            </>
          )}
        </p>
        <button
          type="button"
          onClick={scrollToTop}
          className="flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-xs font-medium text-muted transition hover:border-accent hover:text-accent"
        >
          Back to top
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
      </div>
    </footer>
  )
}
