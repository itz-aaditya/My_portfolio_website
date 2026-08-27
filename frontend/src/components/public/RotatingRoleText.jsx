import { useEffect, useRef, useState } from 'react'

const DEFAULT_ROLES = ['Full-Stack Developer', 'AI Engineer', 'ML Engineer', 'UI/UX Enthusiast']

const TYPE_MS = [60, 80]
const DELETE_MS = [30, 40]
const PAUSE_MS = 1750
const NEXT_ROLE_DELAY_MS = 300

const randomBetween = ([min, max]) => Math.floor(Math.random() * (max - min + 1)) + min

/**
 * Hand-rolled typewriter effect (no library): types each role character by
 * character, pauses, deletes it, then moves to the next — looping forever.
 * Falls back to a static first role when prefers-reduced-motion is set.
 */
export default function RotatingRoleText({ roles = DEFAULT_ROLES, prefix = "I'm a " }) {
  const [text, setText] = useState('')
  const [reducedMotion, setReducedMotion] = useState(false)
  const timeoutRef = useRef(null)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const handler = (e) => setReducedMotion(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  useEffect(() => {
    if (reducedMotion || roles.length === 0) {
      setText(roles[0] || '')
      return undefined
    }

    let cancelled = false

    const step = (roleIndex, charIndex, phase) => {
      if (cancelled) return
      const role = roles[roleIndex % roles.length]

      if (phase === 'typing') {
        setText(role.slice(0, charIndex))
        if (charIndex < role.length) {
          timeoutRef.current = setTimeout(
            () => step(roleIndex, charIndex + 1, 'typing'),
            randomBetween(TYPE_MS)
          )
        } else {
          timeoutRef.current = setTimeout(() => step(roleIndex, charIndex, 'deleting'), PAUSE_MS)
        }
        return
      }

      // phase === 'deleting'
      setText(role.slice(0, charIndex))
      if (charIndex > 0) {
        timeoutRef.current = setTimeout(
          () => step(roleIndex, charIndex - 1, 'deleting'),
          randomBetween(DELETE_MS)
        )
      } else {
        timeoutRef.current = setTimeout(
          () => step(roleIndex + 1, 0, 'typing'),
          NEXT_ROLE_DELAY_MS
        )
      }
    }

    step(0, 0, 'typing')

    return () => {
      cancelled = true
      clearTimeout(timeoutRef.current)
    }
  }, [reducedMotion, roles])

  return (
    <p className="font-mono text-base text-muted sm:text-lg">
      {prefix}
      <span className="text-accent">{text}</span>
      <span
        aria-hidden="true"
        className={`ml-0.5 text-accent ${reducedMotion ? '' : 'animate-blink'}`}
      >
        |
      </span>
    </p>
  )
}
