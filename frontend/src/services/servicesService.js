import api from './api'

export const getServices = async () => {
  const { data } = await api.get('/services')
  return data.services
}

export const createService = async (payload) => {
  const { data } = await api.post('/services', payload)
  return data.service
}

export const updateService = async (id, payload) => {
  const { data } = await api.put(`/services/${id}`, payload)
  return data.service
}

export const deleteService = async (id) => {
  await api.delete(`/services/${id}`)
}
