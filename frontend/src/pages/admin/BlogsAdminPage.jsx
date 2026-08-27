import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { getBlogs, deleteBlog } from '../../services/blogService'
import SectionToggle from '../../components/admin/SectionToggle'

export default function BlogsAdminPage() {
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)

  const load = () => getBlogs().then(setBlogs)

  useEffect(() => {
    load().finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this blog post?')) return
    await deleteBlog(id)
    await load()
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    )
  }

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Blogs</h1>
          <p className="mt-1 text-muted">Write and publish posts.</p>
        </div>
        <div className="flex items-center gap-3">
          <SectionToggle section="blogs" />
          <Link
            to="/admin/blogs/new"
            className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent/90"
          >
            <Plus className="h-4 w-4" /> New Blog
          </Link>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {blogs.map((blog) => (
          <div
            key={blog._id}
            className="flex items-center gap-4 rounded-xl border border-border bg-surface/60 p-4"
          >
            {blog.coverImage && (
              <img
                src={blog.coverImage}
                alt={blog.title}
                className="h-14 w-14 shrink-0 rounded-lg object-cover"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-foreground">{blog.title}</p>
              <p className="truncate text-xs text-muted">/{blog.slug}</p>
            </div>
            <div className="flex shrink-0 gap-1">
              <Link
                to={`/admin/blogs/${blog._id}/edit`}
                state={{ blog }}
                className="rounded-lg p-2 text-muted hover:bg-border hover:text-foreground"
              >
                <Pencil className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(blog._id)}
                className="rounded-lg p-2 text-muted hover:bg-border hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}

        {blogs.length === 0 && <p className="text-muted">No blog posts yet.</p>}
      </div>
    </div>
  )
}
