// Wraps a word or phrase in the accent color for tasteful emphasis in static
// copy — not for arbitrary CMS text, just the handful of words we choose to
// call out in our own section headings/descriptions.
export default function Highlight({ children }) {
  return <span className="text-accent">{children}</span>
}
