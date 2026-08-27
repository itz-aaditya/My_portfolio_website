import { Briefcase } from 'lucide-react'
import { getIcon } from '../../utils/getIcon'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'
import Highlight from './Highlight'

export default function ServicesSection({ services }) {
  return (
    <section id="services" className="relative scroll-mt-20 border-t border-border/80 px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            eyebrow="What I Do"
            title="Services"
            description={
              <>
                A quick look at how I can help bring your <Highlight>project</Highlight> to life.
              </>
            }
          />
        </Reveal>

        {!services?.length ? (
          <Reveal delay={100} className="mx-auto mt-12 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-14 text-muted">
            <Briefcase className="h-8 w-8" />
            <p className="text-sm">Services will be listed here once added in the admin dashboard.</p>
          </Reveal>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, i) => {
              const Icon = getIcon(service.icon)
              return (
                <Reveal key={service._id} delay={i * 80}>
                  <div className="group relative h-full overflow-hidden rounded-2xl border border-border bg-surface/40 p-6 transition duration-300 hover:-translate-y-1 hover:border-accent/50 hover:bg-surface">
                    <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-accent/0 blur-2xl transition duration-300 group-hover:bg-accent/20" />

                    {service.image && (
                      <img
                        src={service.image}
                        alt={service.title}
                        className="relative mb-4 h-36 w-full rounded-xl object-cover"
                      />
                    )}
                    <div className="relative mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent transition group-hover:bg-accent/90 group-hover:text-foreground">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display relative text-lg font-semibold text-foreground">
                      {service.title}
                    </h3>
                    <p className="relative mt-2 text-sm leading-relaxed text-muted">
                      {service.description}
                    </p>
                    {service.tags?.length > 0 && (
                      <div className="relative mt-4 flex flex-wrap gap-2">
                        {service.tags.map((tag) => (
                          <span
                            key={tag}
                            className="font-mono rounded-full bg-border px-2.5 py-1 text-xs text-muted"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </Reveal>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
