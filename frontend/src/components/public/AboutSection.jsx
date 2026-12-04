import { Link } from 'react-router-dom'
import { BadgeCheck, BookOpen, Download, Send, UserRound } from 'lucide-react'
import { getIcon } from '../../utils/getIcon'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'
import RotatingRoleText from './RotatingRoleText'

export default function AboutSection({ about, featuredCredentials = [], featuredPublications = [] }) {
  return (
    <section id="about" className="relative scroll-mt-20 px-6 pb-24 pt-16 sm:pb-32 sm:pt-24">
      <div className="bg-blob left-1/2 top-0 h-[28rem] w-[28rem] -translate-x-1/2 bg-accent/10" />

      <div className="relative mx-auto max-w-7xl">
        {!about ? (
          <Reveal className="text-center">
            <SectionHeading eyebrow="About Me" title="Coming soon" align="center" level={1} />
            <div className="mx-auto mt-10 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-14 text-muted">
              <UserRound className="h-8 w-8" />
              <p className="text-sm">
                This section will introduce me once it's set up in the admin dashboard.
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="grid gap-14 md:grid-cols-2 md:items-start">
            <Reveal className="relative mx-auto w-full max-w-md">
              {about.profileImage ? (
                <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-xl shadow-black/5">
                  <img
                    src={about.profileImage}
                    alt={about.name}
                    className="aspect-[4/5] w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex aspect-[4/5] w-full items-center justify-center rounded-3xl border border-dashed border-border text-muted">
                  No image
                </div>
              )}

              {about.stats?.[0] && (
                <div className="absolute -bottom-6 -right-4 rounded-2xl bg-accent px-6 py-4 text-center text-background shadow-lg shadow-accent/30 sm:-right-8">
                  <p className="font-display text-2xl font-extrabold leading-none">
                    {about.stats[0].value}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide">
                    {about.stats[0].label}
                  </p>
                </div>
              )}
            </Reveal>

            <Reveal delay={100}>
              <SectionHeading eyebrow="About Me" title={about.name} level={1} />
              <div className="mt-2">
                <RotatingRoleText />
              </div>

              {(featuredCredentials.length > 0 || featuredPublications.length > 0) && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {featuredCredentials.map((c) => {
                    const badge = (
                      <>
                        <BadgeCheck className="h-4 w-4 shrink-0" />
                        <span>
                          {c.title}
                          <span className="font-normal text-muted"> · {c.issuer}</span>
                        </span>
                      </>
                    )
                    const className =
                      'inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3.5 py-1.5 text-sm font-semibold text-accent'
                    return c.verifyUrl ? (
                      <a
                        key={c._id}
                        href={c.verifyUrl}
                        target="_blank"
                        rel="noreferrer"
                        title="Verify this credential"
                        className={`${className} transition hover:bg-accent/20`}
                      >
                        {badge}
                      </a>
                    ) : (
                      <Link key={c._id} to="/#credentials" className={className}>
                        {badge}
                      </Link>
                    )
                  })}
                  {featuredPublications.map((p) => (
                    <Link
                      key={p._id}
                      to="/#publications"
                      title={p.title}
                      className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3.5 py-1.5 text-sm font-semibold text-accent transition hover:bg-accent/20"
                    >
                      <BookOpen className="h-4 w-4 shrink-0" />
                      <span>
                        Published researcher
                        {p.venue && <span className="font-normal text-muted"> · {p.venue}</span>}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
              <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-muted">
                {about.bio}
              </p>

              {about.tags?.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {about.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono rounded-full bg-accent/10 px-3.5 py-1.5 text-sm font-medium text-accent"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {about.infoCards?.length > 0 && (
                <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {about.infoCards.map((card) => {
                    const Icon = getIcon(card.icon)
                    return (
                      <div
                        key={card.label}
                        className="flex items-center gap-3 rounded-xl bg-surface p-4"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-background">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                            {card.label}
                          </p>
                          <p className="truncate text-sm font-semibold text-foreground">{card.value}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {about.stats?.length > 0 && (
                <div className="mt-6 grid grid-cols-3 gap-3">
                  {about.stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl bg-accent/5 py-4 text-center"
                    >
                      <p className="font-display text-xl font-extrabold text-accent sm:text-2xl">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-xs text-muted">{stat.label}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/#contact"
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-background shadow-lg shadow-accent/20 transition hover:-translate-y-0.5 hover:bg-accent/90"
                >
                  <Send className="h-4 w-4" /> Hire Me
                </Link>
                {about.resumeUrl && (
                  <a
                    href={about.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-accent px-6 py-3 text-sm font-semibold text-accent transition hover:-translate-y-0.5 hover:bg-accent/10"
                  >
                    <Download className="h-4 w-4" /> Download CV
                  </a>
                )}
              </div>
            </Reveal>
          </div>
        )}
      </div>
    </section>
  )
}
