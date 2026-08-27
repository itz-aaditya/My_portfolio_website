import api from './api'

export const login = async (email, password) => {
  const { data } = await api.post('/auth/login', { email, password })
  return data.user
}

export const logout = async () => {
  await api.post('/auth/logout')
}

export const getMe = async () => {
  const { data } = await api.get('/auth/me')
  return data.user
}
