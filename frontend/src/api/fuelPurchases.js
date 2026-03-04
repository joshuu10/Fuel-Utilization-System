import api from './axios'

export const fuelPurchasesApi = {
  list: (params) => api.get('/api/fuel-purchases', { params }),
  create: (fuelOrderId, data) => api.post(`/api/fuel-orders/${fuelOrderId}/purchase`, data),
}

