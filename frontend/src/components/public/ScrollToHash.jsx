import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// React Router doesn't scroll to an in-page #hash on navigation by default —
// this restores that behavior for links like "/#services" from other pages.
export default function ScrollToHash() {
  const { hash, pathname } = useLocation()

  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash)
      if (el) {
        requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth' }))
        return
      }
    }
    window.scrollTo({ top: 0 })
  }, [hash, pathname])

  return null
}
