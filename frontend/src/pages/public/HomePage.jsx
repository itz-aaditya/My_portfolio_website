import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import AboutSection from '../../components/public/AboutSection'
import ServicesSection from '../../components/public/ServicesSection'
import ProjectsSection from '../../components/public/ProjectsSection'
import GallerySection from '../../components/public/GallerySection'
import TestimonialsSection from '../../components/public/TestimonialsSection'
import BlogPreviewSection from '../../components/public/BlogPreviewSection'
import ContactSection from '../../components/public/ContactSection'
import { getAbout } from '../../services/aboutService'
import { getServices } from '../../services/servicesService'
import { getProjects } from '../../services/projectsService'
import { getGallery } from '../../services/galleryService'
import { getTestimonials } from '../../services/testimonialsService'
import { getBlogs } from '../../services/blogService'
import { useSectionVisibility } from '../../context/SectionVisibilityContext'
import usePageMeta from '../../hooks/usePageMeta'
import useJsonLd from '../../hooks/useJsonLd'

const stripHtml = (html) => html?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

export default function HomePage() {
  const sections = useSectionVisibility()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    Promise.allSettled([
      getAbout(),
      getServices(),
      getProjects(),
      getGallery(),
      getTestimonials(),
      getBlogs(),
    ]).then((results) => {
      if (cancelled) return
      const [about, services, projects, gallery, testimonials, blogs] = results.map((r) =>
        r.status === 'fulfilled' ? r.value : null
      )
      setData({
        about,
        services: services || [],
        projects: projects || [],
        gallery: gallery || [],
        testimonials: testimonials || [],
        blogs: blogs || [],
      })
      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [])

  const about = data?.about

  usePageMeta({
    title: about ? `${about.name} — ${about.title}` : 'my-cms-portfolio',
    description:
      (about?.bio && stripHtml(about.bio).slice(0, 160)) ||
      'Full-stack developer portfolio — projects, services, and writing.',
    image: about?.profileImage,
    path: '/',
  })

  useJsonLd(
    about
      ? {
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: about.name,
          jobTitle: about.title,
          description: stripHtml(about.bio),
          image: about.profileImage || undefined,
          url: window.location.origin,
          sameAs: Object.values(about.socialLinks || {}).filter(Boolean),
        }
      : null
  )

  if (loading) {
    return (
      <div className="flex min-h-[92vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    )
  }

  return (
    <>
      <span id="home" className="block h-0 scroll-mt-20" aria-hidden="true" />
      {sections.about && <AboutSection about={data.about} />}
      {sections.services && <ServicesSection services={data.services} />}
      {sections.projects && <ProjectsSection projects={data.projects} />}
      {sections.gallery && <GallerySection gallery={data.gallery} />}
      {sections.testimonials && <TestimonialsSection testimonials={data.testimonials} />}
      {sections.blogs && <BlogPreviewSection blogs={data.blogs} />}
      <ContactSection />
    </>
  )
}
