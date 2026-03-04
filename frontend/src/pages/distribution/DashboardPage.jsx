import { useQuery } from '@tanstack/react-query'
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  useTheme,
  alpha,
  Chip,
} from '@mui/material'
import AssignmentIcon from '@mui/icons-material/Assignment'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import RouteIcon from '@mui/icons-material/Route'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import StatCard from '../../components/StatCard'
import PageHeader from '../../components/PageHeader'
import { tripsApi } from '../../api/trips'
import api from '../../api/axios'

const DistributionDashboardPage = () => {
  const theme = useTheme()

  const { data: tripsData, isLoading: tripsLoading } = useQuery({
    queryKey: ['trips', 'distribution'],
    queryFn: () => tripsApi.list().then(res => res.data),
  })

  const { data: trucksData, isLoading: trucksLoading } = useQuery({
    queryKey: ['trucks', 'distribution'],
    queryFn: () => api.get('/api/trucks', { params: { status: 'FREE' } }).then(res => res.data),
  })

  const { data: driversData, isLoading: driversLoading } = useQuery({
    queryKey: ['drivers', 'distribution'],
    queryFn: () => api.get('/api/drivers').then(res => res.data),
  })

  const { data: routesData, isLoading: routesLoading } = useQuery({
    queryKey: ['routes', 'distribution'],
    queryFn: () => api.get('/api/routes').then(res => res.data),
  })

  if (tripsLoading || trucksLoading || driversLoading || routesLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    )
  }

  const trips = tripsData?.data || []
  const trucks = trucksData?.data || trucksData || []
  const drivers = driversData?.data || driversData || []
  const routes = routesData?.data || routesData || []

  const activeTrips = trips.filter(t => ['PENDING_LOGISTICS', 'FUELING_ASSIGNED', 'IN_TRANSIT'].includes(t.status))
  const completedTrips = trips.filter(t => t.status === 'COMPLETED')
  const pendingTrips = trips.filter(t => t.status === 'PENDING_LOGISTICS')

  // Trip status distribution for chart
  const tripStatusData = [
    { name: 'Pending', value: trips.filter(t => t.status === 'PENDING_LOGISTICS').length },
    { name: 'Fueling', value: trips.filter(t => t.status === 'FUELING_ASSIGNED').length },
    { name: 'In Transit', value: trips.filter(t => t.status === 'IN_TRANSIT').length },
    { name: 'Completed', value: completedTrips.length },
  ]

  return (
    <Box>
      <PageHeader
        title="Distribution Dashboard"
        subtitle="Trip assignments and fleet availability"
        gradient={false}
      />

      <Grid container spacing={3} sx={{ mt: 2 }}>
        {/* Stat Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Available Trucks"
            value={trucks.length}
            icon={LocalShippingIcon}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Trips"
            value={activeTrips.length}
            icon={RouteIcon}
            color="info"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Pending Assignments"
            value={pendingTrips.length}
            icon={AssignmentIcon}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Completed Today"
            value={completedTrips.filter(t => {
              const completedDate = new Date(t.updated_at || t.created_at)
              const today = new Date()
              return completedDate.toDateString() === today.toDateString()
            }).length}
            icon={CheckCircleIcon}
            color="primary"
          />
        </Grid>

        {/* Trip Status Chart */}
        <Grid item xs={12} md={8}>
          <Card elevation={0} sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Trip Status Distribution
              </Typography>
              {tripStatusData.some(d => d.value > 0) ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={tripStatusData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill={theme.palette.primary.main} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                  <Typography color="text.secondary">No trips data available</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Stats */}
        <Grid item xs={12} md={4}>
          <Card elevation={0} sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Quick Stats
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Total Drivers
                  </Typography>
                  <Chip label={drivers.length} color="primary" size="small" />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Total Routes
                  </Typography>
                  <Chip label={routes.length} color="info" size="small" />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Total Trips
                  </Typography>
                  <Chip label={trips.length} color="success" size="small" />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Active Trips */}
        <Grid item xs={12}>
          <Card elevation={0} sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Recent Active Trips
              </Typography>
              {activeTrips.length > 0 ? (
                <Box sx={{ mt: 2 }}>
                  {activeTrips.slice(0, 5).map((trip) => (
                    <Box
                      key={trip.id}
                      sx={{
                        p: 2,
                        mb: 1,
                        borderRadius: 2,
                        border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                        backgroundColor: alpha(theme.palette.primary.main, 0.05),
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Box>
                        <Typography variant="body1" fontWeight={600}>
                          Trip #{trip.id} - {trip.truck?.plate_no || 'N/A'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {trip.route?.point_a_name || 'N/A'} → {trip.route?.point_b_name || 'N/A'}
                        </Typography>
                      </Box>
                      <Chip
                        label={trip.status}
                        color={
                          trip.status === 'COMPLETED' ? 'success' :
                          trip.status === 'IN_TRANSIT' ? 'info' :
                          trip.status === 'PENDING_LOGISTICS' ? 'warning' : 'default'
                        }
                        size="small"
                      />
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography color="text.secondary" sx={{ mt: 2 }}>
                  No active trips at the moment
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default DistributionDashboardPage
