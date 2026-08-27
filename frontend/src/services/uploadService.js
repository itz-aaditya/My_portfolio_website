import api from './api'

// Uploads a file straight to Cloudinary using a short-lived signature from our
// own backend, so the Cloudinary API secret never reaches the browser.
export const uploadToCloudinary = async (file, folder = 'my-cms-portfolio') => {
  const { data: sig } = await api.post('/upload/signature', { folder })

  const formData = new FormData()
  formData.append('file', file)
  formData.append('api_key', sig.apiKey)
  formData.append('timestamp', sig.timestamp)
  formData.append('signature', sig.signature)
  formData.append('folder', sig.folder)

  const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`, {
    method: 'POST',
    body: formData,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error?.message || 'Image upload failed')
  }

  const uploaded = await res.json()
  return uploaded.secure_url
}
