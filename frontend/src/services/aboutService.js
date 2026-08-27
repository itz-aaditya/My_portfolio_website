import api from './api'

export const getAbout = async () => {
  const { data } = await api.get('/about')
  return data.about
}

export const saveAbout = async (payload) => {
  const { data } = await api.put('/about', payload)
  return data.about
}
