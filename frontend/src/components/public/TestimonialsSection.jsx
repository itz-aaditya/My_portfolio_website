import { MessageSquareQuote, Star, User } from 'lucide-react'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'
import Highlight from './Highlight'

export default function TestimonialsSection({ testimonials }) {
  return (
    <section
      id="testimonials"
      className="relative scroll-mt-20 border-t border-border/80 px-6 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            eyebrow="Testimonials"
            title="What people say"
            description={
              <>
                Feedback from people I've <Highlight>worked with</Highlight>.
              </>
            }
          />
        </Reveal>

        {!testimonials?.length ? (
          <Reveal
            delay={100}
            className="mx-auto mt-12 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-14 text-muted"
          >
            <MessageSquareQuote className="h-8 w-8" />
            <p className="text-sm">Testimonials will appear here once added in the admin dashboard.</p>
          </Reveal>
        ) : (
          <>
            <div className="scrollbar-hide mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:pb-0 lg:grid-cols-3">
              {testimonials.map((t, i) => (
                <Reveal
                  key={t._id}
                  delay={i * 80}
                  className="w-[82%] max-w-sm shrink-0 snap-center sm:w-auto sm:max-w-none sm:shrink"
                >
                  <div className="flex h-full flex-col rounded-2xl border border-border bg-surface/40 p-6">
                    <MessageSquareQuote className="h-6 w-6 text-accent/40" />
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">"{t.quote}"</p>

                    <div className="mt-5 flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-3.5 w-3.5 ${
                            n <= t.rating ? 'fill-accent text-accent' : 'text-border'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
                      {t.avatar ? (
                        <img
                          src={t.avatar}
                          alt={t.name}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10 text-accent">
                          <User className="h-4 w-4" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{t.name}</p>
                        {t.role && <p className="truncate text-xs text-muted">{t.role}</p>}
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
            {testimonials.length > 1 && (
              <p className="mt-3 text-center text-xs text-muted sm:hidden">
                Swipe to see more →
              </p>
            )}
          </>
        )}
      </div>
    </section>
  )
}
