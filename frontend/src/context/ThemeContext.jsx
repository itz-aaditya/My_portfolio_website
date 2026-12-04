import { createContext, useCallback, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext(null)

const isBrowser = typeof window !== 'undefined'

const getSystemPreference = () =>
  isBrowser && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

const getStoredTheme = () => {
  if (!isBrowser) return null
  try {
    const stored = localStorage.getItem('theme')
    return stored === 'light' || stored === 'dark' ? stored : null
  } catch {
    return null
  }
}

// Tracks the resolved theme (light/dark) for UI (e.g. which icon to show),
// while `explicit` tracks whether the visitor has overridden the system
// preference — the index.html inline script already applied the stored
// choice before first paint, so this just keeps React state in sync with it.
export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => getStoredTheme() || getSystemPreference())
  const [explicit, setExplicit] = useState(() => getStoredTheme() !== null)

  useEffect(() => {
    if (explicit) {
      document.documentElement.setAttribute('data-theme', theme)
    } else {
      document.documentElement.removeAttribute('data-theme')
    }
  }, [theme, explicit])

  useEffect(() => {
    if (explicit) return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (e) => setThemeState(e.matches ? 'dark' : 'light')
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [explicit])

  const setTheme = useCallback((next) => {
    setThemeState(next)
    setExplicit(true)
    try {
      localStorage.setItem('theme', next)
    } catch {
      // ignore (private browsing, storage disabled, etc.)
    }
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }, [theme, setTheme])

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider')
  return ctx
}
