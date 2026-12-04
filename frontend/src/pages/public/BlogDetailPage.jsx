import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { getBlogBySlug } from '../../services/blogService'
import usePageMeta from '../../hooks/usePageMeta'
import useJsonLd from '../../hooks/useJsonLd'
import { getInitialData } from '../../prerender/initialData'
import { blogPostMeta } from '../../seo/pageMeta'
import { buildBlogPostingSchema } from '../../seo/schema'
import { formatLongDate } from '../../utils/dates'

export default function BlogDetailPage() {
  const { slug } = useParams()
  // Use the post baked into the HTML at build time when it's this one.
  const prebuilt = getInitialData()?.blog
  const initialBlog = prebuilt && prebuilt.slug === slug ? prebuilt : null
  const [blog, setBlog] = useState(initialBlog)
  const [loading, setLoading] = useState(!initialBlog)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    // When moving between posts, reset to this post's prebuilt copy (or a
    // loading state) so the previous post never shows under the new URL.
    setBlog(initialBlog)
    setLoading(!initialBlog)
    setNotFound(false)
    window.scrollTo({ top: 0 })
    getBlogBySlug(slug)
      .then(setBlog)
      // Only a real 404 means the post is gone; on network errors keep any prebuilt copy.
      .catch((err) => setNotFound(err.response?.status === 404 || !initialBlog))
      .finally(() => setLoading(false))
  }, [slug, initialBlog])

  usePageMeta({ ...blogPostMeta(blog, slug), noindex: notFound || !blog })

  const schema = useMemo(() => (blog ? buildBlogPostingSchema(blog) : null), [blog])
  useJsonLd(schema)

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    )
  }

  if (notFound || !blog) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-28 text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">Post not found</h1>
        <Link
          to="/blog"
          className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-background hover:bg-accent/90"
        >
          <ArrowLeft className="h-4 w-4" /> Back to blog
        </Link>
      </div>
    )
  }

  return (
    <article className="px-6 py-20 sm:py-28">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent/70"
        >
          <ArrowLeft className="h-4 w-4" /> Back to blog
        </Link>

        <h1 className="font-display mt-6 text-3xl font-bold leading-tight text-foreground sm:text-5xl">
          {blog.title}
        </h1>
        <p className="font-mono mt-4 text-sm text-muted">
          {formatLongDate(blog.createdAt)}
        </p>

        {blog.coverImage && (
          <img
            src={blog.coverImage}
            alt={blog.title}
            className="mt-10 w-full rounded-2xl border border-border object-cover"
          />
        )}

        {/* Sanitized server-side against an allow-list (backend/src/utils/html.js) on
            save and again when served, so no script or event handler can reach here. */}
        <div className="blog-content mt-10 text-lg" dangerouslySetInnerHTML={{ __html: blog.content }} />
      </div>
    </article>
  )
}
