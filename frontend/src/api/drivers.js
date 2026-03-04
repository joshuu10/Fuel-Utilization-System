import api from './axios'

export const driversApi = {
  list: (params) => api.get('/api/admin/drivers', { params }),
  create: (data) => api.post('/api/admin/drivers', data),
  get: (id) => api.get(`/api/admin/drivers/${id}`),
  update: (id, data) => api.put(`/api/admin/drivers/${id}`, data),
  delete: (id) => api.delete(`/api/admin/drivers/${id}`),
}

