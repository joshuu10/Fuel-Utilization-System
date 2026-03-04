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
  Alert,
  Snackbar,
  Card,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  Grid,
  useTheme,
  alpha,
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import ReceiptIcon from '@mui/icons-material/Receipt'
import EditIcon from '@mui/icons-material/Edit'
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation'
import PageHeader from '../../components/PageHeader'
import { fuelOrdersApi } from '../../api/fuelOrders'
import { fuelPurchasesApi } from '../../api/fuelPurchases'

const FuelOrders = () => {
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    liters_purchased: '',
    price_per_liter: '',
    purchased_at: new Date().toISOString().slice(0, 16),
    receipt_ref: '',
  })
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const queryClient = useQueryClient()
  const theme = useTheme()

  const { data, isLoading } = useQuery({
    queryKey: ['fuelOrders', 'issued'],
    queryFn: () => fuelOrdersApi.issued().then(res => res.data),
  })

  const createMutation = useMutation({
    mutationFn: ({ orderId, data }) => fuelPurchasesApi.create(orderId, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['fuelOrders'])
      queryClient.invalidateQueries(['fuelPurchases'])
      setOpen(false)
      setSelectedOrder(null)
      setSnackbar({ open: true, message: 'Fuel purchase recorded successfully', severity: 'success' })
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error recording purchase', severity: 'error' })
    },
  })

  const handleRecordPurchase = (order) => {
    setSelectedOrder(order)
    setFormData({
      liters_purchased: order.liters_authorized,
      price_per_liter: '',
      purchased_at: new Date().toISOString().slice(0, 16),
      receipt_ref: '',
    })
    setOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    createMutation.mutate({
      orderId: selectedOrder.id,
      data: {
        ...formData,
        liters_purchased: parseFloat(formData.liters_purchased),
        price_per_liter: parseFloat(formData.price_per_liter),
      },
    })
  }

  const getStatusColor = (status) => {
    const colors = {
      ISSUED: 'info',
      ACKNOWLEDGED: 'primary',
      FUELED: 'success',
      SUPERSEDED: 'default',
    }
    return colors[status] || 'default'
  }

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'trip.truck.plate_no',
      headerName: 'Truck',
      width: 120,
      valueGetter: (params) => params.row.trip?.truck?.plate_no,
      renderCell: (params) => (
        <Box sx={{ fontWeight: 600 }}>{params.value}</Box>
      ),
    },
    {
      field: 'trip.driver.name',
      headerName: 'Driver',
      width: 150,
      valueGetter: (params) => params.row.trip?.driver?.name,
    },
    {
      field: 'fuel_point.name',
      headerName: 'Fuel Point',
      width: 150,
      valueGetter: (params) => params.row.fuel_point?.name,
    },
    {
      field: 'liters_authorized',
      headerName: 'Authorized',
      width: 130,
      type: 'number',
      valueFormatter: (params) => `${params.value} L`,
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={getStatusColor(params.value)}
          size="small"
          sx={{ fontWeight: 600 }}
        />
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 180,
      sortable: false,
      renderCell: (params) => (
        <Button
          size="small"
          variant="contained"
          startIcon={<ReceiptIcon />}
          onClick={() => handleRecordPurchase(params.row)}
          disabled={params.row.status === 'FUELED'}
          sx={{ fontWeight: 600 }}
        >
          Record Purchase
        </Button>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Issued Fuel Orders"
        subtitle="Record fuel purchases for issued orders"
        icon={LocalGasStationIcon}
        gradient={false}
      />
      
      <Card elevation={0} sx={{ borderRadius: 3, overflow: 'hidden' }}>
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
        onClose={() => { setOpen(false); setSelectedOrder(null) }}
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
            Record Fuel Purchase
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            {selectedOrder && (
              <Alert
                severity="info"
                sx={{
                  mb: 3,
                  borderRadius: 2,
                  backgroundColor: alpha(theme.palette.info.main, 0.1),
                }}
              >
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                  Authorized Amount
                </Typography>
                <Typography variant="h5" fontWeight={700} color="primary">
                  {selectedOrder.liters_authorized} L
                </Typography>
              </Alert>
            )}

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Liters Purchased"
                  type="number"
                  step="0.01"
                  value={formData.liters_purchased}
                  onChange={(e) => setFormData({ ...formData, liters_purchased: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Price per Liter"
                  type="number"
                  step="0.01"
                  value={formData.price_per_liter}
                  onChange={(e) => setFormData({ ...formData, price_per_liter: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Purchase Time"
                  type="datetime-local"
                  value={formData.purchased_at}
                  onChange={(e) => setFormData({ ...formData, purchased_at: e.target.value })}
                  required
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Receipt Reference"
                  value={formData.receipt_ref}
                  onChange={(e) => setFormData({ ...formData, receipt_ref: e.target.value })}
                  helperText="Receipt reference helps with audit trail"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions
            sx={{
              px: 3,
              py: 2,
              borderTop: '1px solid #e2e8f0',
            }}
          >
            <Button
              onClick={() => { setOpen(false); setSelectedOrder(null) }}
              sx={{ fontWeight: 600 }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={createMutation.isPending}
              sx={{ fontWeight: 600 }}
            >
              Record Purchase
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

export default FuelOrders
