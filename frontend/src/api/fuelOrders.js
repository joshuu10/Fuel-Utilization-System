import api from './axios'

export const fuelOrdersApi = {
  list: (params) => api.get('/api/fuel-orders', { params }),
  create: (tripId, data) => api.post(`/api/trips/${tripId}/fuel-order`, data),
  issued: () => api.get('/api/fuel-orders/issued'),
}

