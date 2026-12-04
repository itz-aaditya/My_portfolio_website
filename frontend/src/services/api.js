import axios from 'axios'

// In dev, "/api" is proxied to the backend by vite.config.js.
// In production, set VITE_API_URL to the deployed API origin.
const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api'

const api = axios.create({
  baseURL,
  withCredentials: true, // send httpOnly auth cookies
  headers: { 'Content-Type': 'application/json' },
})

// Required by the backend's CSRF guard on every request that changes data —
// a cross-site HTML form can't set custom headers, so it can't forge this.
// Not added to GETs: on a cross-origin API a custom header forces an extra
// CORS preflight round trip before every page-load request.
api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toLowerCase()
  if (method !== 'get' && method !== 'head') {
    config.headers.set('X-Requested-With', 'XMLHttpRequest')
  }
  return config
})

export default api
