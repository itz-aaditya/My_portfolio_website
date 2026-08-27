import api from './api'

export const getTestimonials = async () => {
  const { data } = await api.get('/testimonials')
  return data.testimonials
}

export const createTestimonial = async (payload) => {
  const { data } = await api.post('/testimonials', payload)
  return data.testimonial
}

export const updateTestimonial = async (id, payload) => {
  const { data } = await api.put(`/testimonials/${id}`, payload)
  return data.testimonial
}

export const deleteTestimonial = async (id) => {
  await api.delete(`/testimonials/${id}`)
}
