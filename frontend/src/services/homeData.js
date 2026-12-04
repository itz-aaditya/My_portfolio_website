import { getAbout } from './aboutService'
import { getServices } from './servicesService'
import { getProjects } from './projectsService'
import { getExperience } from './experienceService'
import { getCredentials } from './credentialsService'
import { getGallery } from './galleryService'
import { getTestimonials } from './testimonialsService'
import { getBlogs } from './blogService'
import { getPublications } from './publicationsService'

// Everything the homepage shows, fetched in parallel. A failing request
// leaves that section empty instead of breaking the page. Shared by the
// HomePage and the build-time prerender.
export async function fetchHomeData() {
  const results = await Promise.allSettled([
    getAbout(),
    getServices(),
    getProjects(),
    getGallery(),
    getTestimonials(),
    getBlogs(),
    getExperience(),
    getCredentials(),
    getPublications(),
  ])
  const [about, services, projects, gallery, testimonials, blogs, experience, credentials, publications] =
    results.map((r) => (r.status === 'fulfilled' ? r.value : null))

  return {
    about,
    services: services || [],
    projects: projects || [],
    gallery: gallery || [],
    testimonials: testimonials || [],
    blogs: blogs || [],
    experience: experience || [],
    credentials: credentials || [],
    publications: publications || [],
  }
}
