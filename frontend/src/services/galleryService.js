import api from './api'

export const getGallery = async (category) => {
  const { data } = await api.get('/gallery', { params: category ? { category } : undefined })
  return data.gallery
}

export const createGalleryItem = async (payload) => {
  const { data } = await api.post('/gallery', payload)
  return data.item
}

export const deleteGalleryItem = async (id) => {
  await api.delete(`/gallery/${id}`)
}
