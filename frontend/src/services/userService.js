import api from './api'

export const getUsers = async () => {
  const { data } = await api.get('/users')
  return data.users
}

export const createSubAdmin = async (payload) => {
  const { data } = await api.post('/users', payload)
  return data.user
}

export const toggleUserActive = async (id) => {
  const { data } = await api.patch(`/users/${id}/toggle-active`)
  return data.user
}

export const resetUserPassword = async (id, newPassword) => {
  const { data } = await api.patch(`/users/${id}/reset-password`, { newPassword })
  return data.message
}
