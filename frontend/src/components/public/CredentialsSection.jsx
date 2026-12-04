import { Award, BadgeCheck, ExternalLink } from 'lucide-react'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'
import Highlight from './Highlight'
import { formatMonthYear } from '../../utils/dates'

export default function CredentialsSection({ credentials }) {
  if (!credentials?.length) return null

  return (
    <section id="credentials" className="relative scroll-mt-20 border-t border-border/80 px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            eyebrow="Credentials"
            title="Licenses & Certifications"
            description={
              <>
                <Highlight>Professional registrations</Highlight> and certifications I hold.
              </>
            }
          />
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {credentials.map((item, i) => {
            const isLicense = item.kind === 'license'
            const Icon = isLicense ? BadgeCheck : Award
            return (
              <Reveal key={item._id} delay={i * 80}>
                <div
                  className={`flex h-full flex-col rounded-2xl border bg-surface/40 p-6 transition duration-300 hover:-translate-y-1 ${
                    item.featured ? 'border-accent/40' : 'border-border hover:border-accent/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.issuer}
                        className="h-12 w-12 rounded-xl bg-white object-contain p-1.5"
                      />
                    ) : (
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                        <Icon className="h-6 w-6" />
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        isLicense ? 'bg-accent text-background' : 'bg-border text-muted'
                      }`}
                    >
                      {isLicense ? 'License' : 'Certification'}
                    </span>
                  </div>

                  <h3 className="font-display mt-5 font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-1 text-sm font-medium text-foreground/80">{item.issuer}</p>
                  {item.category && <p className="mt-1 text-sm text-muted">{item.category}</p>}

                  <dl className="font-mono mt-4 flex-1 space-y-1 text-xs text-muted">
                    {item.credentialId && (
                      <div className="flex gap-1.5">
                        <dt>{isLicense ? 'Reg. No.' : 'Credential ID'}:</dt>
                        <dd className="text-foreground">{item.credentialId}</dd>
                      </div>
                    )}
                    {item.issueDate && (
                      <div className="flex gap-1.5">
                        <dt>{isLicense ? 'Registered' : 'Issued'}:</dt>
                        <dd>{formatMonthYear(item.issueDate)}</dd>
                      </div>
                    )}
                    {item.expiryDate && (
                      <div className="flex gap-1.5">
                        <dt>Valid until:</dt>
                        <dd>{formatMonthYear(item.expiryDate)}</dd>
                      </div>
                    )}
                  </dl>

                  {item.verifyUrl && (
                    <a
                      href={item.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-5 inline-flex items-center gap-1.5 border-t border-border pt-4 text-sm font-medium text-accent hover:text-accent/70"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Verify
                    </a>
                  )}
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
