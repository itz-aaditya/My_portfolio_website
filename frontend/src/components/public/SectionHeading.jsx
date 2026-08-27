export default function SectionHeading({ eyebrow, title, description, align = 'left', level = 2 }) {
  const isCenter = align === 'center'
  const Heading = level === 1 ? 'h1' : 'h2'

  return (
    <div className={isCenter ? 'mx-auto max-w-2xl text-center' : ''}>
      <p className="font-mono inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-accent">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        {eyebrow}
      </p>
      <Heading className="font-display mt-3 text-3xl font-bold text-foreground sm:text-4xl">
        {title}
      </Heading>
      {description && <p className="mt-4 text-base leading-relaxed text-muted">{description}</p>}
    </div>
  )
}
