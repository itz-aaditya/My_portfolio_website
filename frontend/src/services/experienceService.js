import api from './api'

export const getExperience = async () => {
  const { data } = await api.get('/experience')
  return data.experience
}

export const createExperience = async (payload) => {
  const { data } = await api.post('/experience', payload)
  return data.item
}

export const updateExperience = async (id, payload) => {
  const { data } = await api.put(`/experience/${id}`, payload)
  return data.item
}

export const deleteExperience = async (id) => {
  await api.delete(`/experience/${id}`)
}
