import { useEffect } from 'react'

const SCRIPT_ID = 'json-ld-structured-data'

/**
 * Injects a single schema.org JSON-LD <script> tag for the current page.
 * Pass null/undefined to remove it (e.g. while data is still loading).
 */
export default function useJsonLd(data) {
  useEffect(() => {
    const existing = document.getElementById(SCRIPT_ID)
    if (existing) existing.remove()

    if (!data) return undefined

    const script = document.createElement('script')
    script.id = SCRIPT_ID
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify(data)
    document.head.appendChild(script)

    return () => {
      document.getElementById(SCRIPT_ID)?.remove()
    }
  }, [data])
}
