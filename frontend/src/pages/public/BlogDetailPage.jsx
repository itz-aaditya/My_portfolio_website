import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { getBlogBySlug } from '../../services/blogService'
import usePageMeta from '../../hooks/usePageMeta'
import useJsonLd from '../../hooks/useJsonLd'

const stripHtml = (html) => html?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

export default function BlogDetailPage() {
  const { slug } = useParams()
  const [blog, setBlog] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    setLoading(true)
    setNotFound(false)
    window.scrollTo({ top: 0 })
    getBlogBySlug(slug)
      .then(setBlog)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [slug])

  usePageMeta({
    title: blog ? `${blog.title} | my-cms-portfolio Blog` : 'Post not found | my-cms-portfolio',
    description: blog ? stripHtml(blog.content).slice(0, 160) : undefined,
    image: blog?.coverImage,
    path: `/blog/${slug}`,
    type: 'article',
    noindex: notFound || !blog,
  })

  useJsonLd(
    blog
      ? {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: blog.title,
          image: blog.coverImage || undefined,
          datePublished: blog.createdAt,
          dateModified: blog.updatedAt || blog.createdAt,
          description: stripHtml(blog.content).slice(0, 160),
          mainEntityOfPage: `${window.location.origin}/blog/${blog.slug}`,
        }
      : null
  )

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
          {new Date(blog.createdAt).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>

        {blog.coverImage && (
          <img
            src={blog.coverImage}
            alt={blog.title}
            className="mt-10 w-full rounded-2xl border border-border object-cover"
          />
        )}

        {/* Content is admin-authored HTML from the TipTap editor, not user-submitted input. */}
        <div className="blog-content mt-10 text-lg" dangerouslySetInnerHTML={{ __html: blog.content }} />
      </div>
    </article>
  )
}
