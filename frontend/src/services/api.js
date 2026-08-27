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

export default api
