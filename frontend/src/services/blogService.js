import api from './api'

export const getBlogs = async () => {
  const { data } = await api.get('/blogs')
  return data.blogs
}

export const getBlogBySlug = async (slug) => {
  const { data } = await api.get(`/blogs/${slug}`)
  return data.blog
}

// No admin "get by id" endpoint exists — callers fall back to filtering getBlogs().
export const getBlogById = async (id) => {
  const blogs = await getBlogs()
  return blogs.find((b) => b._id === id) || null
}

export const createBlog = async (payload) => {
  const { data } = await api.post('/blogs', payload)
  return data.blog
}

export const updateBlog = async (id, payload) => {
  const { data } = await api.put(`/blogs/${id}`, payload)
  return data.blog
}

export const deleteBlog = async (id) => {
  await api.delete(`/blogs/${id}`)
}
