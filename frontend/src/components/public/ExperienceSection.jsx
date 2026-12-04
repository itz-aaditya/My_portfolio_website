import { Briefcase, ExternalLink, MapPin } from 'lucide-react'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'
import Highlight from './Highlight'
import { EMPLOYMENT_TYPE_LABELS, formatDateRange, formatDuration } from '../../utils/dates'

export default function ExperienceSection({ experience }) {
  // Nothing to show yet — skip the section entirely rather than render an empty
  // timeline, since "no experience" is not something to advertise.
  if (!experience?.length) return null

  return (
    <section id="experience" className="relative scroll-mt-20 border-t border-border/80 px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-4xl">
        <Reveal>
          <SectionHeading
            eyebrow="Career"
            title="Experience"
            description={
              <>
                Where I've worked and what I <Highlight>built and shipped</Highlight> there.
              </>
            }
          />
        </Reveal>

        <ol className="relative mt-12 space-y-8 border-l border-border pl-8 sm:pl-10">
          {experience.map((item, i) => {
            const duration = formatDuration(item.startDate, item.endDate, item.current)
            return (
              <Reveal as="li" key={item._id} delay={i * 80} className="relative">
                {/* Timeline dot, centred on the vertical line */}
                <span
                  className={`absolute -left-[41px] top-6 flex h-4 w-4 items-center justify-center rounded-full border-2 sm:-left-[49px] ${
                    item.current ? 'border-accent bg-accent' : 'border-accent bg-background'
                  }`}
                  aria-hidden="true"
                />

                <div className="rounded-2xl border border-border bg-surface/40 p-6 transition duration-300 hover:border-accent/50">
                  <div className="flex items-start gap-4">
                    {item.logo ? (
                      <img
                        src={item.logo}
                        alt={item.organization}
                        className="h-12 w-12 shrink-0 rounded-xl bg-white object-contain p-1.5"
                      />
                    ) : (
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                        <Briefcase className="h-5 w-5" />
                      </span>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display font-semibold text-foreground">{item.role}</h3>
                        <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-medium text-accent">
                          {EMPLOYMENT_TYPE_LABELS[item.employmentType] || item.employmentType}
                        </span>
                      </div>

                      <p className="mt-1 text-sm font-medium text-foreground">
                        {item.organizationUrl ? (
                          <a
                            href={item.organizationUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 hover:text-accent"
                          >
                            {item.organization}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          item.organization
                        )}
                      </p>

                      <p className="font-mono mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        {/* "Present" durations depend on today's date, so they can differ
                            slightly between build time and the visitor's browser. */}
                        <span suppressHydrationWarning>
                          {formatDateRange(item.startDate, item.endDate, item.current)}
                          {duration && ` · ${duration}`}
                        </span>
                        {item.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {item.location}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {item.highlights?.length > 0 && (
                    <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted">
                      {item.highlights.map((point, j) => (
                        <li key={j} className="flex gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {item.techStack?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {item.techStack.map((tech) => (
                        <span key={tech} className="font-mono rounded-full bg-border px-2.5 py-1 text-xs text-muted">
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Reveal>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
