import api from './axios'

export const outboxApi = {
  list: (params) => api.get('/api/outbox/messages', { params }),
  get: (id) => api.get(`/api/outbox/messages/${id}`),
  retry: (id) => api.post(`/api/outbox/messages/${id}/retry`),
}
