import api from './axios'

export const reportsApi = {
  truckStatus: () => api.get('/api/reports/truck-status'),
  fuelVariance: (params) => api.get('/api/reports/fuel-variance', { params }),
  costSummary: (params) => api.get('/api/reports/cost-summary', { params }),
  exportCsv: (type, params) => api.get('/api/reports/export/csv', { params: { type, ...params }, responseType: 'blob' }),
}

