import { useEffect, useMemo, useState } from 'react'
import { Loader2 } from 'lucide-react'
import AboutSection from '../../components/public/AboutSection'
import ServicesSection from '../../components/public/ServicesSection'
import ProjectsSection from '../../components/public/ProjectsSection'
import ExperienceSection from '../../components/public/ExperienceSection'
import CredentialsSection from '../../components/public/CredentialsSection'
import PublicationsSection from '../../components/public/PublicationsSection'
import GallerySection from '../../components/public/GallerySection'
import TestimonialsSection from '../../components/public/TestimonialsSection'
import BlogPreviewSection from '../../components/public/BlogPreviewSection'
import ContactSection from '../../components/public/ContactSection'
import { fetchHomeData } from '../../services/homeData'
import { useSectionVisibility } from '../../context/SectionVisibilityContext'
import usePageMeta from '../../hooks/usePageMeta'
import useJsonLd from '../../hooks/useJsonLd'
import { getInitialData } from '../../prerender/initialData'
import { homeMeta } from '../../seo/pageMeta'
import { buildHomeSchema } from '../../seo/schema'

export default function HomePage() {
  const sections = useSectionVisibility()
  // Start from the content baked into the HTML at build time (if any) so the
  // page renders instantly and matches the prebuilt markup, then refresh it.
  const [data, setData] = useState(() => getInitialData()?.home || null)
  const [loading, setLoading] = useState(() => !getInitialData()?.home)

  useEffect(() => {
    let cancelled = false
    fetchHomeData().then((fresh) => {
      if (cancelled) return
      // If the API couldn't be reached, keep the prebuilt content rather than
      // replacing it with empty sections.
      setData((prev) => (fresh.about || !prev ? fresh : prev))
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const about = data?.about
  const credentials = sections.credentials ? data?.credentials || [] : []
  const featuredCredentials = credentials.filter((c) => c.featured)
  const publications = sections.publications ? data?.publications || [] : []
  const featuredPublications = publications.filter((p) => p.featured)

  usePageMeta(homeMeta(about))

  const schema = useMemo(
    () =>
      data
        ? buildHomeSchema({
            about: data.about,
            credentials: sections.credentials ? data.credentials : [],
            experience: sections.experience ? data.experience : [],
            publications: sections.publications ? data.publications : [],
          })
        : null,
    [data, sections.credentials, sections.experience, sections.publications]
  )
  useJsonLd(schema)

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
      {sections.about && (
        <AboutSection
          about={data.about}
          featuredCredentials={featuredCredentials}
          featuredPublications={featuredPublications}
        />
      )}
      {sections.experience && <ExperienceSection experience={data.experience} />}
      {sections.publications && <PublicationsSection publications={data.publications} />}
      {sections.services && <ServicesSection services={data.services} />}
      {sections.projects && <ProjectsSection projects={data.projects} />}
      {sections.credentials && <CredentialsSection credentials={data.credentials} />}
      {sections.gallery && <GallerySection gallery={data.gallery} />}
      {sections.testimonials && <TestimonialsSection testimonials={data.testimonials} />}
      {sections.blogs && <BlogPreviewSection blogs={data.blogs} />}
      <ContactSection />
    </>
  )
}
