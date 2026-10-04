import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

export const api = axios.create({ baseURL, timeout: 10000 })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('wastematch_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error?.response && (error?.code === 'ERR_NETWORK' || error?.message === 'Network Error')) {
      return Promise.reject(
        new Error(`Cannot reach the WasteMatch API at ${baseURL}. Start the backend and try again.`)
      )
    }

    if (error?.code === 'ECONNABORTED') {
      return Promise.reject(new Error(`The WasteMatch API at ${baseURL} did not respond in time. Check the connection and try again.`))
    }

    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Something went wrong. Please try again.'
    return Promise.reject(new Error(message))
  }
)
