import { Link } from 'react-router-dom'
import { ArrowRight, Newspaper } from 'lucide-react'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

const stripHtml = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

export default function BlogPreviewSection({ blogs }) {
  const latest = (blogs || []).slice(0, 3)

  return (
    <section id="blog" className="relative scroll-mt-20 border-t border-border/80 px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <Reveal className="flex items-end justify-between">
          <SectionHeading eyebrow="Writing" title="Latest from the blog" />
          {latest.length > 0 && (
            <Link
              to="/blog"
              className="hidden items-center gap-1 text-sm font-medium text-accent hover:text-accent/70 sm:inline-flex"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </Reveal>

        {latest.length === 0 ? (
          <Reveal delay={100} className="mx-auto mt-12 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-14 text-muted">
            <Newspaper className="h-8 w-8" />
            <p className="text-sm">Blog posts will show up here once published.</p>
          </Reveal>
        ) : (
          <>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {latest.map((blog, i) => (
                <Reveal key={blog._id} delay={i * 100}>
                  <Link
                    to={`/blog/${blog.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface/40 transition duration-300 hover:-translate-y-1 hover:border-accent/50"
                  >
                    {blog.coverImage ? (
                      <img
                        src={blog.coverImage}
                        alt={blog.title}
                        className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-44 w-full items-center justify-center bg-surface text-border">
                        <Newspaper className="h-8 w-8" />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-display font-semibold text-foreground">{blog.title}</h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted line-clamp-2">
                        {stripHtml(blog.content)}
                      </p>
                      <p className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent">
                        Read more <ArrowRight className="h-3.5 w-3.5" />
                      </p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>

            <Link
              to="/blog"
              className="mt-8 flex items-center justify-center gap-1 text-sm font-medium text-accent hover:text-accent/70 sm:hidden"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        )}
      </div>
    </section>
  )
}
