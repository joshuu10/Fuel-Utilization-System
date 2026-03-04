import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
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
  useTheme,
  alpha,
} from '@mui/material'
import RouteIcon from '@mui/icons-material/Route'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import PersonIcon from '@mui/icons-material/Person'
import CalculateIcon from '@mui/icons-material/Calculate'
import PageHeader from '../../components/PageHeader'
import { tripsApi } from '../../api/trips'
import api from '../../api/axios'

const AssignTrip = () => {
  const navigate = useNavigate()
  const theme = useTheme()
  const [formData, setFormData] = useState({
    truck_id: '',
    driver_id: '',
    route_id: '',
    load_type: 'WITH_LOAD',
  })

  // Ensure all select values are strings to avoid uncontrolled component warning
  const handleTruckChange = (e) => {
    setFormData({ ...formData, truck_id: String(e.target.value) })
  }

  const handleDriverChange = (e) => {
    setFormData({ ...formData, driver_id: String(e.target.value) })
  }

  const handleRouteChange = (e) => {
    setFormData({ ...formData, route_id: String(e.target.value) })
  }

  const handleLoadTypeChange = (e) => {
    setFormData({ ...formData, load_type: e.target.value })
  }
  const [calculation, setCalculation] = useState(null)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const queryClient = useQueryClient()

  const { data: trucksResponse, isLoading: trucksLoading, error: trucksError } = useQuery({
    queryKey: ['trucks', 'FREE'],
    queryFn: () => api.get('/api/trucks', { params: { status: 'FREE' } }).then(res => res.data),
    retry: 1,
  })

  const { data: driversResponse, isLoading: driversLoading, error: driversError } = useQuery({
    queryKey: ['drivers'],
    queryFn: () => api.get('/api/drivers').then(res => res.data),
    retry: 1,
  })

  const { data: routesResponse, isLoading: routesLoading, error: routesError } = useQuery({
    queryKey: ['routes'],
    queryFn: () => api.get('/api/routes').then(res => res.data),
    retry: 1,
  })

  // Extract data array from paginated response
  const trucks = trucksResponse?.data || []
  const drivers = driversResponse?.data || []
  const routes = routesResponse?.data || []

  const { data: activeRate, error: activeRateError } = useQuery({
    queryKey: ['activeRate'],
    queryFn: () => api.get('/api/fuel-rates/active/current').then(res => res.data),
    retry: 1,
  })

  // Show error alerts if API calls fail (only show the first error)
  useEffect(() => {
    const error = trucksError || driversError || routesError
    if (error) {
      const message = error.response?.status === 403 
        ? 'Access denied. Please ensure you are logged in with the correct role.'
        : error.response?.data?.message || 'Failed to load data. Please check your connection and try again.'
      setSnackbar({ open: true, message, severity: 'error' })
    }
    if (activeRateError && !error) {
      setSnackbar({ open: true, message: 'Failed to load fuel rates. Fuel calculation may not work.', severity: 'warning' })
    }
  }, [trucksError, driversError, routesError, activeRateError])

  // Calculate fuel when route or load type changes
  useEffect(() => {
    if (!formData.route_id || !formData.load_type) {
      setCalculation(null)
      return
    }

    const route = routes.find(r => r.id === parseInt(formData.route_id))
    if (!route || !activeRate) {
      setCalculation(null)
      return
    }

    const rate = formData.load_type === 'WITH_LOAD'
      ? activeRate.with_load_rate_l_per_km
      : activeRate.without_load_rate_l_per_km

    const fuelRequired = route.distance_km * rate

    setCalculation({
      distance: route.distance_km,
      rate,
      fuelRequired: parseFloat(fuelRequired.toFixed(2)),
    })
  }, [formData.route_id, formData.load_type, routes, activeRate])

  const createMutation = useMutation({
    mutationFn: (data) => tripsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['trips'])
      setSnackbar({ open: true, message: 'Trip assigned successfully', severity: 'success' })
      setTimeout(() => navigate('/distribution/trips'), 2000)
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error assigning trip', severity: 'error' })
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    // Convert string IDs to integers for backend
    const submitData = {
      ...formData,
      truck_id: parseInt(formData.truck_id),
      driver_id: parseInt(formData.driver_id),
      route_id: parseInt(formData.route_id),
    }
    createMutation.mutate(submitData)
  }

  return (
    <Box>
      <PageHeader
        title="Assign New Trip"
        subtitle="Create a new trip assignment with automatic fuel calculation"
        icon={RouteIcon}
        gradient={false}
      />
      
      <form onSubmit={handleSubmit}>
        <Card elevation={0} sx={{ mb: 3, borderRadius: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <LocalShippingIcon sx={{ color: theme.palette.primary.main }} />
                  <Typography variant="subtitle2" fontWeight={600} color="text.secondary">
                    SELECT TRUCK
                  </Typography>
                </Box>
                <TextField
                  select
                  fullWidth
                  label="Truck"
                  value={formData.truck_id}
                  onChange={handleTruckChange}
                  required
                  disabled={trucksLoading}
                  helperText={trucksLoading ? 'Loading trucks...' : trucks.length === 0 ? 'No free trucks available' : ''}
                >
                  {trucksLoading ? (
                    <MenuItem disabled value="">
                      Loading...
                    </MenuItem>
                  ) : trucks.length === 0 ? (
                    <MenuItem disabled value="">
                      No free trucks available
                    </MenuItem>
                  ) : (
                    trucks.map((truck) => (
                      <MenuItem key={truck.id} value={String(truck.id)}>
                        {truck.plate_no} - {truck.model || 'N/A'} ({truck.status})
                      </MenuItem>
                    ))
                  )}
                </TextField>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <PersonIcon sx={{ color: theme.palette.primary.main }} />
                  <Typography variant="subtitle2" fontWeight={600} color="text.secondary">
                    SELECT DRIVER
                  </Typography>
                </Box>
                <TextField
                  select
                  fullWidth
                  label="Driver"
                  value={formData.driver_id}
                  onChange={handleDriverChange}
                  required
                  disabled={driversLoading}
                  helperText={driversLoading ? 'Loading drivers...' : drivers.length === 0 ? 'No drivers available' : ''}
                >
                  {driversLoading ? (
                    <MenuItem disabled value="">
                      Loading...
                    </MenuItem>
                  ) : drivers.length === 0 ? (
                    <MenuItem disabled value="">
                      No drivers available
                    </MenuItem>
                  ) : (
                    drivers.map((driver) => (
                      <MenuItem key={driver.id} value={String(driver.id)}>
                        {driver.name} - {driver.license_no}
                      </MenuItem>
                    ))
                  )}
                </TextField>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <RouteIcon sx={{ color: theme.palette.primary.main }} />
                  <Typography variant="subtitle2" fontWeight={600} color="text.secondary">
                    SELECT ROUTE
                  </Typography>
                </Box>
                <TextField
                  select
                  fullWidth
                  label="Route"
                  value={formData.route_id}
                  onChange={handleRouteChange}
                  required
                  disabled={routesLoading}
                  helperText={routesLoading ? 'Loading routes...' : routes.length === 0 ? 'No routes available' : ''}
                >
                  {routesLoading ? (
                    <MenuItem disabled value="">
                      Loading...
                    </MenuItem>
                  ) : routes.length === 0 ? (
                    <MenuItem disabled value="">
                      No routes available
                    </MenuItem>
                  ) : (
                    routes.map((route) => (
                      <MenuItem key={route.id} value={String(route.id)}>
                        {route.name} ({route.point_a_name} → {route.point_b_name}) - {route.distance_km}km
                      </MenuItem>
                    ))
                  )}
                </TextField>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" fontWeight={600} color="text.secondary" sx={{ mb: 1 }}>
                  LOAD TYPE
                </Typography>
                <TextField
                  select
                  fullWidth
                  label="Load Type"
                  value={formData.load_type}
                  onChange={handleLoadTypeChange}
                  required
                >
                  <MenuItem value="WITH_LOAD">With Load</MenuItem>
                  <MenuItem value="WITHOUT_LOAD">Without Load</MenuItem>
                </TextField>
              </Grid>

              {calculation && (
                <Grid item xs={12}>
                  <Card
                    elevation={0}
                    sx={{
                      mt: 2,
                      background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                      color: 'white',
                      borderRadius: 3,
                    }}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <CalculateIcon />
                        <Typography variant="h6" fontWeight={700}>
                          Fuel Calculation
                        </Typography>
                      </Box>
                      <Grid container spacing={3}>
                        <Grid item xs={12} sm={4}>
                          <Typography variant="body2" sx={{ opacity: 0.9, mb: 0.5 }}>
                            Distance
                          </Typography>
                          <Typography variant="h5" fontWeight={700}>
                            {calculation.distance} km
                          </Typography>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <Typography variant="body2" sx={{ opacity: 0.9, mb: 0.5 }}>
                            Rate
                          </Typography>
                          <Typography variant="h5" fontWeight={700}>
                            {calculation.rate} L/km
                          </Typography>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <Typography variant="body2" sx={{ opacity: 0.9, mb: 0.5 }}>
                            Fuel Required
                          </Typography>
                          <Typography variant="h4" fontWeight={700}>
                            {calculation.fuelRequired} L
                          </Typography>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              )}

              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={createMutation.isPending || !calculation}
                  sx={{
                    mt: 2,
                    py: 1.5,
                    fontSize: '1rem',
                    fontWeight: 600,
                    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                    boxShadow: '0 10px 25px -5px rgba(99, 102, 241, 0.4)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                      boxShadow: '0 15px 30px -5px rgba(99, 102, 241, 0.5)',
                      transform: 'translateY(-2px)',
                    },
                    '&:disabled': {
                      background: alpha(theme.palette.primary.main, 0.5),
                    },
                    transition: 'all 0.3s ease-in-out',
                  }}
                >
                  {createMutation.isPending ? (
                    <CircularProgress size={24} sx={{ color: 'white' }} />
                  ) : (
                    'Assign Trip'
                  )}
                </Button>
              </Grid>
            </Grid>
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

export default AssignTrip
