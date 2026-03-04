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
import ReceiptIcon from '@mui/icons-material/Receipt'
import WarningIcon from '@mui/icons-material/Warning'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import StatCard from '../../components/StatCard'
import PageHeader from '../../components/PageHeader'
import { fuelOrdersApi } from '../../api/fuelOrders'
import { fuelPurchasesApi } from '../../api/fuelPurchases'

const RecordsDashboardPage = () => {
  const theme = useTheme()

  const { data: fuelOrdersData, isLoading: fuelOrdersLoading } = useQuery({
    queryKey: ['fuelOrders', 'issued'],
    queryFn: () => fuelOrdersApi.issued().then(res => res.data),
  })

  const { data: purchasesData, isLoading: purchasesLoading } = useQuery({
    queryKey: ['fuelPurchases', 'records'],
    queryFn: () => fuelPurchasesApi.list().then(res => res.data),
  })

  if (fuelOrdersLoading || purchasesLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    )
  }

  const fuelOrders = fuelOrdersData?.data || []
  const purchases = purchasesData?.data || []

  const pendingPurchases = fuelOrders.filter(o => !o.fuel_purchase)
  const recordedPurchases = purchases.length
  const exceptions = purchases.filter(p => p.is_exception)

  // Prepare purchase trend data (last 7 days)
  const today = new Date()
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today)
    date.setDate(date.getDate() - (6 - i))
    return date.toISOString().split('T')[0]
  })

  const purchaseTrendData = last7Days.map(date => {
    const dayPurchases = purchases.filter(p => {
      const purchaseDate = new Date(p.purchased_at || p.created_at).toISOString().split('T')[0]
      return purchaseDate === date
    })
    return {
      date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      count: dayPurchases.length,
      totalCost: dayPurchases.reduce((sum, p) => sum + parseFloat(p.total_cost || 0), 0),
    }
  })

  // Variance analysis
  const varianceData = purchases.slice(0, 10).map(p => ({
    id: p.id,
    variance: parseFloat(p.variance || 0),
    variancePercent: parseFloat(p.variance_percent || 0),
  }))

  return (
    <Box>
      <PageHeader
        title="Records Dashboard"
        subtitle="Fuel purchase tracking and variance analysis"
        gradient={false}
      />

      <Grid container spacing={3} sx={{ mt: 2 }}>
        {/* Stat Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Pending Purchases"
            value={pendingPurchases.length}
            icon={AssignmentIcon}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Recorded Purchases"
            value={recordedPurchases}
            icon={ReceiptIcon}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Exceptions"
            value={exceptions.length}
            icon={WarningIcon}
            color="error"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Cost"
            value={`$${purchases.reduce((sum, p) => sum + parseFloat(p.total_cost || 0), 0).toFixed(2)}`}
            icon={CheckCircleIcon}
            color="primary"
          />
        </Grid>

        {/* Purchase Trend Chart */}
        <Grid item xs={12} md={8}>
          <Card elevation={0} sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Purchase Activity (Last 7 Days)
              </Typography>
              {purchaseTrendData.some(d => d.count > 0 || d.totalCost > 0) ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={purchaseTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="count" stroke={theme.palette.primary.main} strokeWidth={2} name="Purchases" />
                    <Line yAxisId="right" type="monotone" dataKey="totalCost" stroke={theme.palette.success.main} strokeWidth={2} name="Total Cost ($)" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                  <Typography color="text.secondary">No purchase data available</Typography>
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
                    Total Liters
                  </Typography>
                  <Chip label={`${purchases.reduce((sum, p) => sum + parseFloat(p.liters_purchased || 0), 0).toFixed(2)}L`} color="primary" size="small" />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Avg Variance
                  </Typography>
                  <Chip 
                    label={`${purchases.length > 0 ? (purchases.reduce((sum, p) => sum + Math.abs(parseFloat(p.variance_percent || 0)), 0) / purchases.length).toFixed(1) : 0}%`} 
                    color="info" 
                    size="small" 
                  />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Fuel Orders
                  </Typography>
                  <Chip label={fuelOrders.length} color="success" size="small" />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Pending Purchases */}
        <Grid item xs={12}>
          <Card elevation={0} sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Pending Purchase Records
              </Typography>
              {pendingPurchases.length > 0 ? (
                <Box sx={{ mt: 2 }}>
                  {pendingPurchases.slice(0, 5).map((order) => (
                    <Box
                      key={order.id}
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
                          Order #{order.id} - {order.trip?.truck?.plate_no || 'N/A'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {order.fuel_point?.name || 'N/A'} | 
                          Authorized: {order.liters_authorized}L | 
                          Issued: {new Date(order.created_at).toLocaleDateString()}
                        </Typography>
                      </Box>
                      <Chip
                        label="Pending"
                        color="warning"
                        size="small"
                      />
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography color="text.secondary" sx={{ mt: 2 }}>
                  All fuel orders have been recorded
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default RecordsDashboardPage
