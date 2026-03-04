import api from './axios'

export const fuelPointsApi = {
  list: (params) => api.get('/api/admin/fuel-points', { params }),
  create: (data) => api.post('/api/admin/fuel-points', data),
  get: (id) => api.get(`/api/admin/fuel-points/${id}`),
  update: (id, data) => api.put(`/api/admin/fuel-points/${id}`, data),
  delete: (id) => api.delete(`/api/admin/fuel-points/${id}`),
  nearest: (lat, lng, limit = 10) => api.get('/api/fuel-points/nearest', { params: { lat, lng, limit } }),
}

