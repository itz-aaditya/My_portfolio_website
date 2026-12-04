import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { useSectionVisibility } from '../../context/SectionVisibilityContext'
import ThemeToggle from '../shared/ThemeToggle'
import { SITE_NAME, SITE_INITIALS } from '../../config/site'

const NAV_LINKS = [
  { label: 'Home', to: '/#home' },
  { label: 'About', to: '/#about', section: 'about' },
  { label: 'Experience', to: '/#experience', section: 'experience' },
  { label: 'Services', to: '/#services', section: 'services' },
  { label: 'Projects', to: '/#projects', section: 'projects' },
  { label: 'Gallery', to: '/#gallery', section: 'gallery' },
  { label: 'Testimonials', to: '/#testimonials', section: 'testimonials' },
  { label: 'Blog', to: '/blog', section: 'blogs' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const sections = useSectionVisibility()
  const visibleLinks = NAV_LINKS.filter((link) => !link.section || sections[link.section])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-border/80 bg-background/85 shadow-lg shadow-black/20 backdrop-blur-lg'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/#home" className="font-display flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-highlight text-xs font-bold tracking-wide text-white">
            {SITE_INITIALS}
          </span>
          {SITE_NAME}
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {visibleLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="rounded-full px-4 py-2 text-sm font-medium text-foreground transition hover:bg-border hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          <Link
            to="/#contact"
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-background transition hover:bg-accent/90"
          >
            Let's talk
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg p-2 text-foreground hover:bg-border"
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <div
        className={`grid overflow-hidden transition-all duration-300 md:hidden ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="min-h-0 border-t border-border bg-background/95 px-6 py-4 backdrop-blur-lg">
          <div className="flex flex-col gap-1">
            {visibleLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-base font-medium text-foreground hover:bg-border"
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/#contact"
              onClick={() => setOpen(false)}
              className="mt-2 flex items-center justify-center gap-1.5 rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-background"
            >
              Let's talk
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
