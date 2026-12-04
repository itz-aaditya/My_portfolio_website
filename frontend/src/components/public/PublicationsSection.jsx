import { BookOpen, ExternalLink } from 'lucide-react'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'
import Highlight from './Highlight'
import AuthorList from './AuthorList'
import { PUBLICATION_STATUS_LABELS, PUBLICATION_TYPE_LABELS, doiUrl } from '../../utils/publications'
import { formatMonthYear } from '../../utils/dates'

export default function PublicationsSection({ publications }) {
  if (!publications?.length) return null

  return (
    <section id="publications" className="relative scroll-mt-20 border-t border-border/80 px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-4xl">
        <Reveal>
          <SectionHeading
            eyebrow="Research"
            title="Publications"
            description={
              <>
                <Highlight>Peer-reviewed research</Highlight> I've co-authored.
              </>
            }
          />
        </Reveal>

        <div className="mt-12 space-y-6">
          {publications.map((item, i) => {
            const link = item.url || doiUrl(item.doi)
            const isPeerReviewed = ['journal-article', 'conference-paper', 'book-chapter'].includes(item.pubType)
            const citation = [
              item.volume && `Vol. ${item.volume}${item.issue ? `(${item.issue})` : ''}`,
              item.pages && `pp. ${item.pages}`,
            ].filter(Boolean)

            return (
              <Reveal key={item._id} delay={i * 80}>
                <article
                  className={`rounded-2xl border bg-surface/40 p-6 transition duration-300 hover:border-accent/50 ${
                    item.featured ? 'border-accent/40' : 'border-border'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
                      <BookOpen className="h-4 w-4" />
                    </span>
                    <span className="rounded-full bg-border px-2.5 py-0.5 text-xs font-medium text-muted">
                      {PUBLICATION_TYPE_LABELS[item.pubType] || 'Publication'}
                    </span>
                    {isPeerReviewed && item.status !== 'under-review' && (
                      <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-medium text-accent">
                        Peer-reviewed
                      </span>
                    )}
                    {item.status && item.status !== 'published' && (
                      <span className="rounded-full bg-border px-2.5 py-0.5 text-xs font-medium text-muted">
                        {PUBLICATION_STATUS_LABELS[item.status]}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display mt-4 text-lg font-semibold leading-snug text-foreground">
                    {link ? (
                      <a href={link} target="_blank" rel="noreferrer" className="hover:text-accent">
                        {item.title}
                      </a>
                    ) : (
                      item.title
                    )}
                  </h3>

                  <AuthorList authors={item.authors} className="mt-2 text-sm text-muted" />

                  <p className="font-mono mt-2 text-xs text-muted">
                    {[
                      item.venue && <em key="v" className="not-italic text-foreground/80">{item.venue}</em>,
                      item.publisher,
                      item.publishedDate && formatMonthYear(item.publishedDate),
                      ...citation,
                    ]
                      .filter(Boolean)
                      .reduce((acc, part, j) => (j ? [...acc, ' · ', part] : [part]), [])}
                  </p>

                  {item.summary && <p className="mt-4 text-sm leading-relaxed text-muted">{item.summary}</p>}

                  {item.contribution && (
                    <p className="mt-3 text-sm text-muted">
                      <span className="font-semibold text-foreground">My contribution: </span>
                      {item.contribution}
                    </p>
                  )}

                  {(item.doi || link) && (
                    <div className="mt-5 flex flex-wrap gap-4 border-t border-border pt-4">
                      {link && (
                        <a
                          href={link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent/70"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Read paper
                        </a>
                      )}
                      {item.doi && (
                        <span className="font-mono self-center text-xs text-muted">DOI: {item.doi}</span>
                      )}
                    </div>
                  )}
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
