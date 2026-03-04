import api from './axios'

export const driverApi = {
  currentTrip: () => api.get('/api/driver/trips/current'),
  updateStatus: (tripId, data) => api.post(`/api/driver/trips/${tripId}/updates`, data),
}

