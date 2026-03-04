import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Box,
  Button,
  TextField,
  MenuItem,
  Card,
  CardContent,
  Typography,
  Alert,
  Snackbar,
  CircularProgress,
  Grid,
} from '@mui/material'
import { routeChangesApi } from '../../api/routeChanges'
import { routesApi } from '../../api/routes'
import { tripsApi } from '../../api/trips'
import PageHeader from '../../components/PageHeader'
import SwapHorizIcon from '@mui/icons-material/SwapHoriz'
import { useTheme, alpha } from '@mui/material'

const RouteChangeRequest = () => {
  const theme = useTheme()
  const { tripId } = useParams()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    new_route_id: '',
    reason: '',
    priority: 'MED',
  })
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const queryClient = useQueryClient()

  const { data: trip, isLoading: tripLoading } = useQuery({
    queryKey: ['trip', tripId],
    queryFn: () => tripsApi.get(tripId).then(res => res.data),
    enabled: !!tripId,
  })

  const { data: routes } = useQuery({
    queryKey: ['routes'],
    queryFn: () => routesApi.list().then(res => res.data),
  })

  const createMutation = useMutation({
    mutationFn: (data) => routeChangesApi.request(tripId, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['route-changes'])
      queryClient.invalidateQueries(['trip', tripId])
      setSnackbar({ open: true, message: 'Route change request submitted successfully', severity: 'success' })
      setTimeout(() => navigate('/distribution/trips'), 2000)
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error submitting route change request', severity: 'error' })
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    createMutation.mutate(formData)
  }

  if (tripLoading) {
    return <CircularProgress />
  }

  if (!trip) {
    return <Alert severity="error">Trip not found</Alert>
  }

  return (
    <Box>
      <PageHeader
        title="Request Route Change"
        subtitle="Submit a route change request for approval"
        icon={SwapHorizIcon}
        gradient={false}
      />
      
      <Card elevation={0} sx={{ mb: 3, borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Current Trip Details</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography><strong>Truck:</strong> {trip.truck?.plate_no}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography><strong>Driver:</strong> {trip.driver?.name}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography><strong>Current Route:</strong> {trip.route?.name}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography><strong>Distance:</strong> {trip.distance_km_snapshot} km</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography><strong>Fuel Required:</strong> {trip.fuel_required_liters} L</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography><strong>Status:</strong> {trip.status}</Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit}>
        <Card elevation={0} sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <TextField
              select
              fullWidth
              label="New Route"
              value={formData.new_route_id}
              onChange={(e) => setFormData({ ...formData, new_route_id: e.target.value })}
              required
              sx={{ mb: 2 }}
            >
              {routes?.data?.filter(r => r.id !== trip.route_id).map((route) => (
                <MenuItem key={route.id} value={route.id}>
                  {route.name} ({route.point_a_name} → {route.point_b_name}) - {route.distance_km}km
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth
              label="Priority"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              required
              sx={{ mb: 2 }}
            >
              <MenuItem value="LOW">Low</MenuItem>
              <MenuItem value="MED">Medium</MenuItem>
              <MenuItem value="HIGH">High</MenuItem>
              <MenuItem value="CRITICAL">Critical</MenuItem>
            </TextField>

            <TextField
              fullWidth
              label="Reason for Route Change"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              required
              multiline
              rows={4}
              helperText="Please provide a detailed reason for the route change (minimum 10 characters)"
              sx={{ mb: 2 }}
            />

            <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
              <Button
                variant="outlined"
                onClick={() => navigate('/distribution/trips')}
                sx={{ fontWeight: 600 }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={createMutation.isPending || !formData.new_route_id || !formData.reason}
                sx={{
                  fontWeight: 600,
                  background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                    transform: 'translateY(-2px)',
                  },
                  transition: 'all 0.3s ease-in-out',
                }}
              >
                {createMutation.isPending ? <CircularProgress size={24} sx={{ color: 'white' }} /> : 'Submit Request'}
              </Button>
            </Box>
          </CardContent>
        </Card>
      </form>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          sx={{
            borderRadius: 2,
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default RouteChangeRequest
