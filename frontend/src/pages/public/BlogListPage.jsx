import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, Newspaper } from 'lucide-react'
import { getBlogs } from '../../services/blogService'
import Reveal from '../../components/public/Reveal'
import usePageMeta from '../../hooks/usePageMeta'
import { getInitialData } from '../../prerender/initialData'
import { blogListMeta } from '../../seo/pageMeta'
import { formatLongDate } from '../../utils/dates'

const stripHtml = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

export default function BlogListPage() {
  const [blogs, setBlogs] = useState(() => getInitialData()?.blogs || [])
  const [loading, setLoading] = useState(() => !getInitialData()?.blogs)

  useEffect(() => {
    getBlogs()
      .then(setBlogs)
      .catch(() => {}) // keep the prebuilt/empty list if the API is unreachable
      .finally(() => setLoading(false))
  }, [])

  usePageMeta(blogListMeta())

  return (
    <div className="relative px-6 py-20 sm:py-28">
      <div className="bg-blob left-1/2 top-0 h-96 w-96 -translate-x-1/2 bg-accent/10" />

      <div className="relative mx-auto max-w-4xl">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          <span className="h-px w-6 bg-accent" />
          Writing
        </p>
        <h1 className="font-display mt-3 text-4xl font-bold text-foreground sm:text-5xl">Blog</h1>
        <p className="mt-3 text-muted">Thoughts, updates, and write-ups.</p>

        {loading ? (
          <div className="mt-20 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-accent" />
          </div>
        ) : blogs.length === 0 ? (
          <div className="mx-auto mt-16 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-16 text-muted">
            <Newspaper className="h-8 w-8" />
            <p className="text-sm">No posts yet — check back soon.</p>
          </div>
        ) : (
          <div className="mt-12 space-y-5">
            {blogs.map((blog, i) => (
              <Reveal key={blog._id} delay={Math.min(i, 5) * 60}>
                <Link
                  to={`/blog/${blog.slug}`}
                  className="group flex flex-col gap-5 rounded-2xl border border-border bg-surface/40 p-5 transition duration-300 hover:-translate-y-0.5 hover:border-accent/50 sm:flex-row"
                >
                  {blog.coverImage ? (
                    <img
                      src={blog.coverImage}
                      alt={blog.title}
                      className="h-44 w-full rounded-xl object-cover transition duration-500 group-hover:scale-[1.02] sm:h-32 sm:w-48 sm:shrink-0"
                    />
                  ) : (
                    <div className="flex h-44 w-full shrink-0 items-center justify-center rounded-xl bg-surface text-border sm:h-32 sm:w-48">
                      <Newspaper className="h-8 w-8" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h2 className="font-display font-semibold text-foreground">{blog.title}</h2>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                      {stripHtml(blog.content)}
                    </p>
                    <p className="font-mono mt-3 text-xs text-muted">
                      {formatLongDate(blog.createdAt)}
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
