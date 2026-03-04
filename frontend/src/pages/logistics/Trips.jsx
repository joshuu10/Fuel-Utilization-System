import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  Snackbar,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  useTheme,
  alpha,
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation'
import SendIcon from '@mui/icons-material/Send'
import PageHeader from '../../components/PageHeader'
import { tripsApi } from '../../api/trips'
import { fuelOrdersApi } from '../../api/fuelOrders'
import { fuelPointsApi } from '../../api/fuelPoints'

const LogisticsTrips = () => {
  const [selectedTrip, setSelectedTrip] = useState(null)
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({ fuel_point_id: '', liters_authorized: '', message_channel: 'SMS' })
  const [nearestPoints, setNearestPoints] = useState([])
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const queryClient = useQueryClient()
  const theme = useTheme()

  const { data, isLoading } = useQuery({
    queryKey: ['trips', 'pending'],
    queryFn: () => tripsApi.pending().then(res => res.data),
  })

  const { data: fuelPoints } = useQuery({
    queryKey: ['fuelPoints'],
    queryFn: () => fuelPointsApi.list().then(res => res.data),
  })

  const handleCreateFuelOrder = (trip) => {
    setSelectedTrip(trip)
    
    // Find nearest fuel points
    if (trip.truck?.current_lat && trip.truck?.current_lng) {
      fuelPointsApi.nearest(trip.truck.current_lat, trip.truck.current_lng)
        .then(res => setNearestPoints(res.data))
    }
    
    setFormData({
      fuel_point_id: '',
      liters_authorized: trip.fuel_required_liters,
      message_channel: 'SMS',
    })
    setOpen(true)
  }

  const createMutation = useMutation({
    mutationFn: ({ tripId, data }) => fuelOrdersApi.create(tripId, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['trips'])
      queryClient.invalidateQueries(['fuelOrders'])
      setOpen(false)
      setSelectedTrip(null)
      setSnackbar({ open: true, message: 'Fuel order created and message sent', severity: 'success' })
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error creating fuel order', severity: 'error' })
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    createMutation.mutate({ tripId: selectedTrip.id, data: formData })
  }

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'truck.plate_no',
      headerName: 'Truck',
      width: 120,
      valueGetter: (params) => params.row.truck?.plate_no,
      renderCell: (params) => (
        <Box sx={{ fontWeight: 600 }}>{params.value}</Box>
      ),
    },
    {
      field: 'driver.name',
      headerName: 'Driver',
      width: 150,
      valueGetter: (params) => params.row.driver?.name,
    },
    {
      field: 'route.name',
      headerName: 'Route',
      width: 200,
      valueGetter: (params) => params.row.route?.name,
    },
    {
      field: 'fuel_required_liters',
      headerName: 'Fuel Required',
      width: 150,
      type: 'number',
      valueFormatter: (params) => `${params.value} L`,
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      renderCell: (params) => (
        <Button
          size="small"
          variant="contained"
          startIcon={<LocalGasStationIcon />}
          onClick={() => handleCreateFuelOrder(params.row)}
          sx={{ fontWeight: 600 }}
        >
          Assign Fuel
        </Button>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Pending Trips"
        subtitle="Create fuel orders for pending trips"
        icon={LocalGasStationIcon}
        gradient={false}
      />
      
      <Card elevation={0} sx={{ borderRadius: 3, overflow: 'hidden', mb: 3 }}>
        <DataGrid
          rows={data?.data || []}
          columns={columns}
          loading={isLoading}
          pageSize={10}
          rowsPerPageOptions={[10, 25, 50]}
          autoHeight
          disableSelectionOnClick
          sx={{
            border: 'none',
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: '#f8fafc',
              borderBottom: '2px solid #e2e8f0',
              fontWeight: 600,
              fontSize: '0.875rem',
            },
            '& .MuiDataGrid-row': {
              '&:hover': {
                backgroundColor: alpha(theme.palette.primary.main, 0.04),
              },
            },
            '& .MuiDataGrid-cell': {
              borderBottom: '1px solid #e2e8f0',
            },
          }}
        />
      </Card>

      <Dialog
        open={open}
        onClose={() => { setOpen(false); setSelectedTrip(null) }}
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
            Create Fuel Order
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            {selectedTrip && (
              <Card
                elevation={0}
                sx={{
                  mb: 3,
                  border: '1px solid #e2e8f0',
                  borderRadius: 2,
                }}
              >
                <CardContent>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                    Trip Details
                  </Typography>
                  <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Truck
                      </Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {selectedTrip.truck?.plate_no}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Driver
                      </Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {selectedTrip.driver?.name}
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary">
                        Route
                      </Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {selectedTrip.route?.name}
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary">
                        Fuel Required
                      </Typography>
                      <Typography variant="h6" fontWeight={700} color="primary">
                        {selectedTrip.fuel_required_liters} L
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            )}

            {nearestPoints.length > 0 && (
              <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                  Nearest Fuel Points:
                </Typography>
                {nearestPoints.slice(0, 3).map((item, idx) => (
                  <Typography key={idx} variant="body2">
                    • {item.fuel_point.name} - {item.distance_km.toFixed(2)}km away
                  </Typography>
                ))}
              </Alert>
            )}

            <TextField
              select
              fullWidth
              label="Fuel Point"
              value={formData.fuel_point_id}
              onChange={(e) => setFormData({ ...formData, fuel_point_id: e.target.value })}
              required
              sx={{ mb: 2 }}
            >
              {fuelPoints?.data?.filter(fp => fp.active).map((point) => (
                <MenuItem key={point.id} value={point.id}>
                  {point.name} ({point.type})
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth
              label="Liters Authorized"
              type="number"
              value={formData.liters_authorized}
              onChange={(e) => setFormData({ ...formData, liters_authorized: e.target.value })}
              required
              sx={{ mb: 2 }}
            />

            <TextField
              select
              fullWidth
              label="Message Channel"
              value={formData.message_channel}
              onChange={(e) => setFormData({ ...formData, message_channel: e.target.value })}
              required
            >
              <MenuItem value="SMS">SMS</MenuItem>
              <MenuItem value="WHATSAPP">WhatsApp</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions
            sx={{
              px: 3,
              py: 2,
              borderTop: '1px solid #e2e8f0',
            }}
          >
            <Button
              onClick={() => { setOpen(false); setSelectedTrip(null) }}
              sx={{ fontWeight: 600 }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              startIcon={<SendIcon />}
              disabled={createMutation.isPending}
              sx={{ fontWeight: 600 }}
            >
              Send Instruction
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
    </Box>
  )
}

export default LogisticsTrips
