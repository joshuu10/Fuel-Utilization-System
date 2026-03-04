import api from './axios'

export const authApi = {
  // Get CSRF cookie first (required for Sanctum SPA)
  getCsrfCookie: () => api.get('/sanctum/csrf-cookie'),
  login: async (credentials) => {
    // Get CSRF cookie before login
    await api.get('/sanctum/csrf-cookie')
    return api.post('/api/auth/login', credentials)
  },
  logout: () => api.post('/api/auth/logout'),
  me: () => api.get('/api/auth/me'),
}

