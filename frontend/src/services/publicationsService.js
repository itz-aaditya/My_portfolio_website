import api from './api'

export const getPublications = async () => {
  const { data } = await api.get('/publications')
  return data.publications
}

// Looks a DOI up in the public Crossref registry (via our API). Returns form
// values only — nothing is saved until createPublication/updatePublication.
export const lookupDoi = async (doi) => {
  const { data } = await api.get('/publications/doi-lookup', { params: { doi } })
  return data.publication
}

export const createPublication = async (payload) => {
  const { data } = await api.post('/publications', payload)
  return data.publication
}

export const updatePublication = async (id, payload) => {
  const { data } = await api.put(`/publications/${id}`, payload)
  return data.publication
}

export const deletePublication = async (id) => {
  await api.delete(`/publications/${id}`)
}
