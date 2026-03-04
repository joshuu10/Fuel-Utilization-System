import api from './axios'

export const tripsApi = {
  list: (params) => api.get('/api/trips', { params }),
  create: (data) => api.post('/api/trips', data),
  get: (id) => api.get(`/api/trips/${id}`),
  updateStatus: (id, status) => api.patch(`/api/trips/${id}/status`, { status }),
  pending: () => api.get('/api/trips/pending'),
}

