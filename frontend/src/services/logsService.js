import api from './api'

// filters: { action, resource, user, from, to }
export const getLogs = async (limit = 100, filters = {}) => {
  const { data } = await api.get('/logs', { params: { limit, ...filters } })
  return data.logs
}

export const deleteLog = async (id) => {
  await api.delete(`/logs/${id}`)
}

// Pass an array of ids to delete just those, or omit to clear everything.
export const deleteLogs = async (ids) => {
  const { data } = await api.delete('/logs', { data: ids ? { ids } : undefined })
  return data.message
}
