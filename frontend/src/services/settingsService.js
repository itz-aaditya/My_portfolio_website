import api from './api'

export const getSettings = async () => {
  const { data } = await api.get('/settings')
  return data.sections
}

export const setSectionVisibility = async (section, enabled) => {
  const { data } = await api.patch(`/settings/${section}`, { enabled })
  return data.sections
}
