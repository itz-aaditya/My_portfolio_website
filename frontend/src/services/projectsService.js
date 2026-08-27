import api from './api'

export const getProjects = async () => {
  const { data } = await api.get('/projects')
  return data.projects
}

export const createProject = async (payload) => {
  const { data } = await api.post('/projects', payload)
  return data.project
}

export const updateProject = async (id, payload) => {
  const { data } = await api.put(`/projects/${id}`, payload)
  return data.project
}

export const deleteProject = async (id) => {
  await api.delete(`/projects/${id}`)
}
