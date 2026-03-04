import api from './axios'

export const trucksApi = {
  list: (params) => api.get('/api/admin/trucks', { params }),
  create: (data) => api.post('/api/admin/trucks', data),
  get: (id) => api.get(`/api/admin/trucks/${id}`),
  update: (id, data) => api.put(`/api/admin/trucks/${id}`, data),
  delete: (id) => api.delete(`/api/admin/trucks/${id}`),
}

