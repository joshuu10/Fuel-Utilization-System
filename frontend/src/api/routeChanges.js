import api from './axios'

export const routeChangesApi = {
  list: (params) => api.get('/api/route-changes', { params }),
  pending: () => api.get('/api/route-changes/pending'),
  get: (id) => api.get(`/api/route-changes/${id}`),
  request: (tripId, data) => api.post(`/api/trips/${tripId}/route-change-request`, data),
  approve: (id) => api.post(`/api/route-changes/${id}/approve`),
  reject: (id, reason) => api.post(`/api/route-changes/${id}/reject`, { rejection_reason: reason }),
}
