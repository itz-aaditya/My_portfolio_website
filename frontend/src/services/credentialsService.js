import api from './api'

export const getCredentials = async () => {
  const { data } = await api.get('/credentials')
  return data.credentials
}

export const createCredential = async (payload) => {
  const { data } = await api.post('/credentials', payload)
  return data.credential
}

export const updateCredential = async (id, payload) => {
  const { data } = await api.put(`/credentials/${id}`, payload)
  return data.credential
}

export const deleteCredential = async (id) => {
  await api.delete(`/credentials/${id}`)
}
