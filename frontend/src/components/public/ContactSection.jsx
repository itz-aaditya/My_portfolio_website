import { useState } from 'react'
import { Loader2, Mail, MapPin, MessageSquare, Send, CheckCircle2 } from 'lucide-react'
import { submitContact } from '../../services/contactService'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'
import Highlight from './Highlight'

const initialForm = { name: '', email: '', phone: '', subject: '', message: '' }

const fieldClass =
  'w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground placeholder:text-muted transition focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10'

export default function ContactSection() {
  const [form, setForm] = useState(initialForm)
  const [status, setStatus] = useState('idle') // idle | submitting | success | error
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('submitting')
    setError('')
    try {
      await submitContact(form)
      setStatus('success')
      setForm(initialForm)
    } catch (err) {
      setStatus('error')
      setError(err.response?.data?.message || 'Something went wrong. Please try again.')
    }
  }

  return (
    <section id="contact" className="relative scroll-mt-20 border-t border-border/80 px-6 py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-14 md:grid-cols-5">
        <Reveal className="md:col-span-2">
          <SectionHeading
            eyebrow="Get In Touch"
            title="Let's build something together"
            description={
              <>
                Have a <Highlight>project in mind</Highlight>, a question, or just want to say hi?
                Send a message and I'll get back to you soon.
              </>
            }
          />

          <div className="mt-10 space-y-5">
            <div className="flex items-center gap-3 text-foreground">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                <Mail className="h-4 w-4" />
              </span>
              <span className="text-sm">Response within 1–2 business days</span>
            </div>
            <div className="flex items-center gap-3 text-foreground">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                <MessageSquare className="h-4 w-4" />
              </span>
              <span className="text-sm">Open to freelance & full-time opportunities</span>
            </div>
            <div className="flex items-center gap-3 text-foreground">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                <MapPin className="h-4 w-4" />
              </span>
              <span className="text-sm">Working remotely, worldwide</span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={100} className="md:col-span-3">
          {status === 'success' ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-10 text-center">
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
              <p className="font-display text-lg font-semibold text-emerald-300">Message sent!</p>
              <p className="text-sm text-muted">Thanks for reaching out — I'll be in touch soon.</p>
              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="mt-2 text-sm font-medium text-emerald-600 underline underline-offset-2"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-border bg-surface/40 p-6 sm:p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Your name"
                  className={fieldClass}
                />
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="Your email"
                  className={fieldClass}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Phone (optional)"
                  className={fieldClass}
                />
                <input
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Subject (optional)"
                  className={fieldClass}
                />
              </div>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                required
                rows={5}
                placeholder="Tell me about your project..."
                className={fieldClass}
              />

              {status === 'error' && (
                <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-600">{error}</p>
              )}

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-semibold text-background transition hover:-translate-y-0.5 hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {status === 'submitting' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Send Message
              </button>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  )
}
