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
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation'
import PendingIcon from '@mui/icons-material/Pending'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import StatCard from '../../components/StatCard'
import PageHeader from '../../components/PageHeader'
import { tripsApi } from '../../api/trips'
import { fuelOrdersApi } from '../../api/fuelOrders'

const LogisticsDashboardPage = () => {
  const theme = useTheme()

  const { data: pendingTripsData, isLoading: pendingLoading } = useQuery({
    queryKey: ['trips', 'pending'],
    queryFn: () => tripsApi.pending().then(res => res.data),
  })

  const { data: fuelOrdersData, isLoading: fuelOrdersLoading } = useQuery({
    queryKey: ['fuelOrders', 'logistics'],
    queryFn: () => fuelOrdersApi.list().then(res => res.data),
  })

  const { data: allTripsData, isLoading: allTripsLoading } = useQuery({
    queryKey: ['trips', 'logistics'],
    queryFn: () => tripsApi.list().then(res => res.data),
  })

  if (pendingLoading || fuelOrdersLoading || allTripsLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    )
  }

  const pendingTrips = pendingTripsData?.data || []
  const fuelOrders = fuelOrdersData?.data || []
  const allTrips = allTripsData?.data || []

  const issuedOrders = fuelOrders.filter(o => o.status === 'ISSUED')
  const acknowledgedOrders = fuelOrders.filter(o => o.status === 'ACKNOWLEDGED')
  const fuelingAssigned = allTrips.filter(t => t.status === 'FUELING_ASSIGNED')

  // Fuel orders by status
  const fuelOrderStatusData = [
    { name: 'Issued', value: issuedOrders.length },
    { name: 'Acknowledged', value: acknowledgedOrders.length },
    { name: 'Completed', value: fuelOrders.filter(o => o.status === 'COMPLETED').length },
  ]

  return (
    <Box>
      <PageHeader
        title="Logistics Dashboard"
        subtitle="Fuel order management and trip coordination"
        gradient={false}
      />

      <Grid container spacing={3} sx={{ mt: 2 }}>
        {/* Stat Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Pending Trips"
            value={pendingTrips.length}
            icon={PendingIcon}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Fuel Orders Issued"
            value={issuedOrders.length}
            icon={LocalGasStationIcon}
            color="info"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Acknowledged Orders"
            value={acknowledgedOrders.length}
            icon={CheckCircleIcon}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Fueling Assigned"
            value={fuelingAssigned.length}
            icon={AssignmentIcon}
            color="primary"
          />
        </Grid>

        {/* Fuel Orders Status Chart */}
        <Grid item xs={12} md={8}>
          <Card elevation={0} sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Fuel Orders Status
              </Typography>
              {fuelOrderStatusData.some(d => d.value > 0) ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={fuelOrderStatusData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill={theme.palette.primary.main} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                  <Typography color="text.secondary">No fuel orders data available</Typography>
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
                    Total Fuel Orders
                  </Typography>
                  <Chip label={fuelOrders.length} color="primary" size="small" />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Pending Action
                  </Typography>
                  <Chip label={pendingTrips.length} color="warning" size="small" />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Total Trips Handled
                  </Typography>
                  <Chip label={allTrips.length} color="success" size="small" />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Pending Trips */}
        <Grid item xs={12}>
          <Card elevation={0} sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Pending Trips Requiring Fuel Orders
              </Typography>
              {pendingTrips.length > 0 ? (
                <Box sx={{ mt: 2 }}>
                  {pendingTrips.slice(0, 5).map((trip) => (
                    <Box
                      key={trip.id}
                      sx={{
                        p: 2,
                        mb: 1,
                        borderRadius: 2,
                        border: `1px solid ${alpha(theme.palette.warning.main, 0.2)}`,
                        backgroundColor: alpha(theme.palette.warning.main, 0.05),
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
                          {trip.route?.point_a_name || 'N/A'} → {trip.route?.point_b_name || 'N/A'} | 
                          Fuel Required: {trip.fuel_required_liters}L
                        </Typography>
                      </Box>
                      <Chip
                        label={trip.status}
                        color="warning"
                        size="small"
                      />
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography color="text.secondary" sx={{ mt: 2 }}>
                  No pending trips at the moment
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default LogisticsDashboardPage
