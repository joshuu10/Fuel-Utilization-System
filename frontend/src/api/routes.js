import api from './axios'

export const routesApi = {
  list: (params) => api.get('/api/admin/routes', { params }),
  create: (data) => api.post('/api/admin/routes', data),
  get: (id) => api.get(`/api/admin/routes/${id}`),
  update: (id, data) => api.put(`/api/admin/routes/${id}`, data),
  delete: (id) => api.delete(`/api/admin/routes/${id}`),
}

