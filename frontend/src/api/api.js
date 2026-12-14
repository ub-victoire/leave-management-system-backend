import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
})

export function readError(error) {
  if (error.response) {
    const body = error.response.data
    const message = typeof body === 'string' ? body : body?.message || JSON.stringify(body)
    return `${error.response.status}: ${message}`
  }

  return 'Cannot reach the server. Is Spring Boot running?'
}

export function readMessage(data) {
  if (typeof data === 'string') return data
  if (data?.message) return data.message
  if (typeof data === 'undefined') return 'The server returned no message.'
  return JSON.stringify(data)
}

export default api
