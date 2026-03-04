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
} from '@mui/material'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import RouteIcon from '@mui/icons-material/Route'
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation'
import WarningIcon from '@mui/icons-material/Warning'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import PeopleIcon from '@mui/icons-material/People'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts'
import StatCard from '../../components/StatCard'
import PageHeader from '../../components/PageHeader'
import { reportsApi } from '../../api/reports'
import { tripsApi } from '../../api/trips'
import { trucksApi } from '../../api/trucks'
import { fuelOrdersApi } from '../../api/fuelOrders'
import { routeChangesApi } from '../../api/routeChanges'

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6']

const AdminDashboardPage = () => {
  const theme = useTheme()

  // Fetch dashboard data
  const { data: truckStatus, isLoading: truckStatusLoading } = useQuery({
    queryKey: ['truckStatus'],
    queryFn: () => reportsApi.truckStatus().then(res => res.data),
  })

  const { data: tripsData, isLoading: tripsLoading } = useQuery({
    queryKey: ['trips', 'dashboard'],
    queryFn: () => tripsApi.list({ per_page: 100 }).then(res => res.data),
  })

  const { data: trucksData, isLoading: trucksLoading } = useQuery({
    queryKey: ['trucks', 'dashboard'],
    queryFn: () => trucksApi.list().then(res => res.data),
  })

  const { data: costSummary, isLoading: costLoading } = useQuery({
    queryKey: ['costSummary', 'monthly'],
    queryFn: () => reportsApi.costSummary({ period: 'monthly', date_from: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] }).then(res => res.data),
  })

  const { data: exceptions, isLoading: exceptionsLoading } = useQuery({
    queryKey: ['exceptions'],
    queryFn: () => reportsApi.exceptions().then(res => res.data),
  })

  const { data: routeChanges, isLoading: routeChangesLoading } = useQuery({
    queryKey: ['routeChanges', 'summary'],
    queryFn: () => routeChangesApi.list().then(res => res.data),
  })

  const { data: fuelOrders, isLoading: fuelOrdersLoading } = useQuery({
    queryKey: ['fuelOrders', 'dashboard'],
    queryFn: () => fuelOrdersApi.list().then(res => res.data),
  })

  if (truckStatusLoading || tripsLoading || trucksLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    )
  }

  const trips = tripsData?.data || []
  const trucks = trucksData?.data || []
  const activeTrips = trips.filter(t => ['PENDING_LOGISTICS', 'FUELING_ASSIGNED', 'IN_TRANSIT'].includes(t.status))
  const completedTrips = trips.filter(t => t.status === 'COMPLETED')
  const pendingRouteChanges = routeChanges?.data?.filter(rc => rc.status === 'PENDING') || []

  // Prepare truck status chart data
  const truckStatusChartData = truckStatus ? [
    { name: 'Free', value: truckStatus.FREE || 0 },
    { name: 'On Route', value: truckStatus.ON_ROUTE || 0 },
    { name: 'In Service', value: truckStatus.IN_SERVICE || 0 },
  ] : []

  // Prepare cost trend data
  const costTrendData = costSummary?.data?.slice(-6).map(item => ({
    month: item.month ? `Month ${item.month}` : item.date,
    cost: parseFloat(item.total_cost || 0),
    liters: parseFloat(item.total_liters || 0),
  })) || []

  // Prepare trip status distribution
  const tripStatusData = [
    { name: 'Pending', value: trips.filter(t => t.status === 'PENDING_LOGISTICS').length },
    { name: 'Fueling', value: trips.filter(t => t.status === 'FUELING_ASSIGNED').length },
    { name: 'In Transit', value: trips.filter(t => t.status === 'IN_TRANSIT').length },
    { name: 'Completed', value: trips.filter(t => t.status === 'COMPLETED').length },
  ]

  return (
    <Box>
      <PageHeader
        title="Admin Dashboard"
        subtitle="Overview of fleet operations and fuel utilization"
        gradient={false}
      />

      <Grid container spacing={3} sx={{ mt: 2 }}>
        {/* Stat Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Trucks"
            value={truckStatus?.total || 0}
            icon={LocalShippingIcon}
            color="primary"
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
            title="Exceptions"
            value={exceptions?.summary?.total || 0}
            icon={WarningIcon}
            color="error"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Pending Route Changes"
            value={pendingRouteChanges.length}
            icon={TrendingUpIcon}
            color="warning"
          />
        </Grid>

        {/* Truck Status Chart */}
        <Grid item xs={12} md={6}>
          <Card elevation={0} sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Truck Status Distribution
              </Typography>
              {truckStatusChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={truckStatusChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {truckStatusChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                  <Typography color="text.secondary">No data available</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Trip Status Chart */}
        <Grid item xs={12} md={6}>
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

        {/* Cost Trend Chart */}
        <Grid item xs={12}>
          <Card elevation={0} sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Fuel Cost Trend (Last 6 Periods)
              </Typography>
              {costTrendData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={costTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                    <Legend />
                    <Line type="monotone" dataKey="cost" stroke={theme.palette.primary.main} strokeWidth={2} name="Total Cost ($)" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                  <Typography color="text.secondary">No cost data available</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Additional Stats */}
        <Grid item xs={12} md={4}>
          <Card elevation={0} sx={{ borderRadius: 3, background: alpha(theme.palette.success.main, 0.05) }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    backgroundColor: alpha(theme.palette.success.main, 0.1),
                  }}
                >
                  <RouteIcon sx={{ fontSize: 32, color: theme.palette.success.main }} />
                </Box>
                <Box>
                  <Typography variant="h4" fontWeight={700} color="success.main">
                    {completedTrips.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Completed Trips
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card elevation={0} sx={{ borderRadius: 3, background: alpha(theme.palette.info.main, 0.05) }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    backgroundColor: alpha(theme.palette.info.main, 0.1),
                  }}
                >
                  <LocalGasStationIcon sx={{ fontSize: 32, color: theme.palette.info.main }} />
                </Box>
                <Box>
                  <Typography variant="h4" fontWeight={700} color="info.main">
                    {fuelOrders?.data?.length || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Fuel Orders Issued
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card elevation={0} sx={{ borderRadius: 3, background: alpha(theme.palette.warning.main, 0.05) }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    backgroundColor: alpha(theme.palette.warning.main, 0.1),
                  }}
                >
                  <PeopleIcon sx={{ fontSize: 32, color: theme.palette.warning.main }} />
                </Box>
                <Box>
                  <Typography variant="h4" fontWeight={700} color="warning.main">
                    {trucks.filter(t => t.status === 'FREE').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Available Trucks
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default AdminDashboardPage
