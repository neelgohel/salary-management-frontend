import axios from 'axios'
import {
  clearAccessToken,
  getAccessToken,
  getAuthorizationHeader,
} from './authToken.js'

const apiClient = axios.create({
  baseURL: import.meta.env.API_BASE_URL + '/api/v1',
})

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken()

  if (token) {
    config.headers.set('Authorization', getAuthorizationHeader(token))
    config = { ...config, includeResponseHeaders: false }
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => {
    if(response.config.includeResponseHeaders){
      return response
    } else {
      return response.data
    }
  },
  (error) => {
    if (error.response?.status === 401) {
      clearAccessToken()

      if (window.location.pathname !== '/login') {
        window.location.assign('/login')
      }
    } else if (error.response?.status === 403) {
      if (window.location.pathname !== '/me') {
        window.location.assign('/me')
      }
    }

    return Promise.reject(error)
  },
)

const Api = {
  get: (url, config) => apiClient.get(url, config),
  post: (url, data, config) => apiClient.post(url, data, config),
  put: (url, data, config) => apiClient.put(url, data, config),
  delete: (url, config) => apiClient.delete(url, config),
  post_with_headers: (url, data, config) => apiClient.post(url, data, { ...config, includeResponseHeaders: true }),
}

export default Api
