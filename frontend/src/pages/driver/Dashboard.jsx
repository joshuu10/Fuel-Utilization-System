import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Snackbar,
  Chip,
  Grid,
  Divider,
  useTheme,
  alpha,
  CircularProgress,
} from '@mui/material'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import RouteIcon from '@mui/icons-material/Route'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import Layout from '../../components/Layout'
import StatCard from '../../components/StatCard'
import { driverApi } from '../../api/driver'
import { tripsApi } from '../../api/trips'

const DriverDashboard = () => {
  const [open, setOpen] = useState(false)
  const [updateType, setUpdateType] = useState('')
  const [message, setMessage] = useState('')
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const queryClient = useQueryClient()
  const theme = useTheme()

  const { data: trip, isLoading } = useQuery({
    queryKey: ['driver', 'currentTrip'],
    queryFn: () => driverApi.currentTrip().then(res => res.data),
    refetchInterval: 30000,
  })

  const { data: tripHistory, isLoading: historyLoading } = useQuery({
    queryKey: ['driver', 'tripHistory'],
    queryFn: () => tripsApi.list().then(res => res.data),
    enabled: !!trip,
  })

  const updateMutation = useMutation({
    mutationFn: ({ tripId, data }) => driverApi.updateStatus(tripId, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['driver', 'currentTrip'])
      setOpen(false)
      setUpdateType('')
      setMessage('')
      setSnackbar({ open: true, message: 'Status updated successfully', severity: 'success' })
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error updating status', severity: 'error' })
    },
  })

  const handleUpdate = (type) => {
    setUpdateType(type)
    setOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!trip) return

    updateMutation.mutate({
      tripId: trip.id,
      data: {
        update_type: updateType,
        message: message,
      },
    })
  }

  const menuItems = [
    { path: '/driver', label: 'Dashboard', icon: <RouteIcon /> },
  ]

  const renderContent = () => {
    if (isLoading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <CircularProgress />
        </Box>
      )
    }

    if (!trip) {
      return (
        <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
          <Card
            elevation={0}
            sx={{
              borderRadius: 3,
              textAlign: 'center',
              py: 6,
              border: '2px dashed #e2e8f0',
            }}
          >
            <CardContent>
              <LocalShippingIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h5" fontWeight={600} gutterBottom>
                No Active Trip
              </Typography>
              <Typography color="text.secondary">
                You don't have any active trip assignments at the moment.
              </Typography>
            </CardContent>
          </Card>
        </Box>
      )
    }

    const trips = tripHistory?.data || []
    const completedTrips = trips.filter(t => t.status === 'COMPLETED')
    const totalTrips = trips.length

    return (
      <>
        <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
          {/* Stat Cards */}
          {totalTrips > 0 && (
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={4}>
                <StatCard
                  title="Total Trips"
                  value={totalTrips}
                  icon={RouteIcon}
                  color="primary"
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <StatCard
                  title="Completed"
                  value={completedTrips.length}
                  icon={CheckCircleIcon}
                  color="success"
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <StatCard
                  title="Fuel Required"
                  value={`${trip.fuel_required_liters}L`}
                  icon={LocalGasStationIcon}
                  color="info"
                />
              </Grid>
            </Grid>
          )}

          <Card
            elevation={0}
            sx={{
              mb: 3,
              borderRadius: 3,
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              color: 'white',
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    backgroundColor: alpha('#ffffff', 0.2),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <RouteIcon sx={{ fontSize: 40 }} />
                </Box>
                <Box>
                  <Typography variant="h4" fontWeight={700} gutterBottom>
                    Trip #{trip.id}
                  </Typography>
                  <Chip
                    label={trip.status}
                    sx={{
                      backgroundColor: 'white',
                      color: theme.palette.primary.main,
                      fontWeight: 600,
                    }}
                  />
                </Box>
              </Box>
            </CardContent>
          </Card>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card elevation={0} sx={{ borderRadius: 3, height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={600} gutterBottom sx={{ mb: 3 }}>
                    Trip Details
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <RouteIcon sx={{ color: theme.palette.primary.main }} />
                        <Typography variant="body2" color="text.secondary" fontWeight={600}>
                          ROUTE
                        </Typography>
                      </Box>
                      <Typography variant="h6" fontWeight={600}>
                        {trip.route?.point_a_name} → {trip.route?.point_b_name}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary" fontWeight={600}>
                        Distance
                      </Typography>
                      <Typography variant="h6" fontWeight={700} color="primary">
                        {trip.distance_km_snapshot} km
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary" fontWeight={600}>
                        Load Type
                      </Typography>
                      <Typography variant="h6" fontWeight={600}>
                        {trip.load_type.replace('_', ' ')}
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Divider sx={{ my: 1 }} />
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary" fontWeight={600}>
                        Fuel Required
                      </Typography>
                      <Typography variant="h4" fontWeight={700} sx={{ color: theme.palette.success.main }}>
                        {trip.fuel_required_liters} L
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {trip.fuel_order && (
              <Grid item xs={12} md={6}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    height: '100%',
                    border: `2px solid ${alpha(theme.palette.warning.main, 0.3)}`,
                    backgroundColor: alpha(theme.palette.warning.main, 0.05),
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                      <LocalGasStationIcon sx={{ color: theme.palette.warning.main, fontSize: 28 }} />
                      <Typography variant="h6" fontWeight={600}>
                        Fueling Instructions
                      </Typography>
                    </Box>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary" fontWeight={600}>
                          Station Name
                        </Typography>
                        <Typography variant="body1" fontWeight={600}>
                          {trip.fuel_order.fuel_point?.name}
                        </Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary" fontWeight={600}>
                          Address
                        </Typography>
                        <Typography variant="body1">
                          {trip.fuel_order.fuel_point?.address || 'N/A'}
                        </Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Divider sx={{ my: 1 }} />
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary" fontWeight={600}>
                          Liters to Fill
                        </Typography>
                        <Typography variant="h4" fontWeight={700} color="warning.main">
                          {trip.fuel_order.liters_authorized} L
                        </Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            )}

            <Grid item xs={12}>
              <Card elevation={0} sx={{ borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={600} gutterBottom sx={{ mb: 3 }}>
                    Update Trip Status
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6} md={3}>
                      <Button
                        fullWidth
                        variant="outlined"
                        size="large"
                        startIcon={<LocationOnIcon />}
                        onClick={() => handleUpdate('ARRIVED_STATION')}
                        disabled={trip.status === 'COMPLETED'}
                        sx={{
                          py: 2,
                          fontWeight: 600,
                          borderWidth: 2,
                          '&:hover': {
                            borderWidth: 2,
                            transform: 'translateY(-2px)',
                          },
                          transition: 'all 0.2s ease-in-out',
                        }}
                      >
                        Arrived at Station
                      </Button>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Button
                        fullWidth
                        variant="outlined"
                        size="large"
                        startIcon={<LocalGasStationIcon />}
                        onClick={() => handleUpdate('REFUELED')}
                        disabled={trip.status === 'COMPLETED'}
                        sx={{
                          py: 2,
                          fontWeight: 600,
                          borderWidth: 2,
                          '&:hover': {
                            borderWidth: 2,
                            transform: 'translateY(-2px)',
                          },
                          transition: 'all 0.2s ease-in-out',
                        }}
                      >
                        Refueled
                      </Button>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Button
                        fullWidth
                        variant="outlined"
                        size="large"
                        startIcon={<LocationOnIcon />}
                        onClick={() => handleUpdate('CHECKPOINT')}
                        disabled={trip.status === 'COMPLETED'}
                        sx={{
                          py: 2,
                          fontWeight: 600,
                          borderWidth: 2,
                          '&:hover': {
                            borderWidth: 2,
                            transform: 'translateY(-2px)',
                          },
                          transition: 'all 0.2s ease-in-out',
                        }}
                      >
                        Checkpoint
                      </Button>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Button
                        fullWidth
                        variant="contained"
                        color="success"
                        size="large"
                        startIcon={<CheckCircleIcon />}
                        onClick={() => handleUpdate('ARRIVED_DESTINATION')}
                        disabled={trip.status === 'COMPLETED'}
                        sx={{
                          py: 2,
                          fontWeight: 600,
                          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 10px 25px -5px rgba(16, 185, 129, 0.4)',
                          },
                          transition: 'all 0.3s ease-in-out',
                        }}
                      >
                        Arrived at Destination
                      </Button>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>

        <Dialog
          open={open}
          onClose={() => { setOpen(false); setUpdateType(''); setMessage('') }}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3,
            },
          }}
        >
          <form onSubmit={handleSubmit}>
            <DialogTitle
              sx={{
                pb: 2,
                borderBottom: '1px solid #e2e8f0',
                fontWeight: 600,
                fontSize: '1.5rem',
              }}
            >
              Update Trip Status
            </DialogTitle>
            <DialogContent sx={{ pt: 3 }}>
              <TextField
                fullWidth
                label="Message (Optional)"
                multiline
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Add any notes or updates about your trip..."
              />
            </DialogContent>
            <DialogActions
              sx={{
                px: 3,
                py: 2,
                borderTop: '1px solid #e2e8f0',
              }}
            >
              <Button
                onClick={() => { setOpen(false); setUpdateType(''); setMessage('') }}
                sx={{ fontWeight: 600 }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={updateMutation.isPending}
                sx={{ fontWeight: 600 }}
              >
                Submit Update
              </Button>
            </DialogActions>
          </form>
        </Dialog>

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
      </>
    )
  }

  return (
    <Layout menuItems={menuItems} title="Driver Dashboard">
      {renderContent()}
    </Layout>
  )
}

export default DriverDashboard
