import api from './api'

export const submitContact = async (payload) => {
  const { data } = await api.post('/contact', payload)
  return data.contact
}

export const getContacts = async (isRead) => {
  const { data } = await api.get('/contact', {
    params: isRead === undefined ? undefined : { isRead },
  })
  return data.contacts
}

export const markContactRead = async (id, isRead = true) => {
  const { data } = await api.patch(`/contact/${id}/read`, { isRead })
  return data.contact
}

export const deleteContact = async (id) => {
  await api.delete(`/contact/${id}`)
}
