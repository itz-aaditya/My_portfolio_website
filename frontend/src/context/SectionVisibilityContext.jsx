import { createContext, useContext, useEffect, useState } from 'react'
import { getSettings } from '../services/settingsService'

const DEFAULT_SECTIONS = {
  about: true,
  services: true,
  projects: true,
  gallery: true,
  blogs: true,
  testimonials: true,
}

const SectionVisibilityContext = createContext(DEFAULT_SECTIONS)

// Shared by Navbar and the homepage so a section hidden by an admin disappears
// from both the nav links and the page content, fetched once per page load.
// Defaults to everything visible so nothing flashes hidden before the fetch resolves.
export function SectionVisibilityProvider({ children }) {
  const [sections, setSections] = useState(DEFAULT_SECTIONS)

  useEffect(() => {
    getSettings()
      .then((s) => setSections({ ...DEFAULT_SECTIONS, ...s }))
      .catch(() => {})
  }, [])

  return (
    <SectionVisibilityContext.Provider value={sections}>
      {children}
    </SectionVisibilityContext.Provider>
  )
}

export const useSectionVisibility = () => useContext(SectionVisibilityContext)
