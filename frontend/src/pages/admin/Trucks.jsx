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
  Chip,
  IconButton,
  Tooltip,
  useTheme,
  alpha,
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import PageHeader from '../../components/PageHeader'
import GoogleMapsLocationPicker from '../../components/GoogleMapsLocationPicker'
import { trucksApi } from '../../api/trucks'

const Trucks = () => {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const [locationData, setLocationData] = useState({ lat: null, lng: null, address: '' })
  const queryClient = useQueryClient()
  const theme = useTheme()

  const { data, isLoading } = useQuery({
    queryKey: ['trucks'],
    queryFn: () => trucksApi.list().then(res => res.data),
  })

  const createMutation = useMutation({
    mutationFn: (data) => trucksApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['trucks'])
      setOpen(false)
      setSnackbar({ open: true, message: 'Truck created successfully', severity: 'success' })
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error creating truck', severity: 'error' })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => trucksApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['trucks'])
      setOpen(false)
      setEditing(null)
      setSnackbar({ open: true, message: 'Truck updated successfully', severity: 'success' })
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error updating truck', severity: 'error' })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => trucksApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['trucks'])
      setSnackbar({ open: true, message: 'Truck deleted successfully', severity: 'success' })
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error deleting truck', severity: 'error' })
    },
  })

  const getStatusColor = (status) => {
    const colors = {
      FREE: 'success',
      ON_ROUTE: 'primary',
      IN_SERVICE: 'warning',
    }
    return colors[status] || 'default'
  }

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'plate_no',
      headerName: 'Plate Number',
      width: 150,
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={600}>
          {params.value}
        </Typography>
      ),
    },
    { field: 'model', headerName: 'Model', width: 200 },
    {
      field: 'status',
      headerName: 'Status',
      width: 130,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={getStatusColor(params.value)}
          size="small"
          sx={{ fontWeight: 600 }}
        />
      ),
    },
    { field: 'current_location_text', headerName: 'Location', width: 200 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title="Edit">
            <IconButton
              size="small"
              onClick={() => handleEdit(params.row)}
              sx={{
                color: theme.palette.primary.main,
                '&:hover': {
                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                },
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton
              size="small"
              onClick={() => handleDelete(params.row.id)}
              sx={{
                color: theme.palette.error.main,
                '&:hover': {
                  backgroundColor: alpha(theme.palette.error.main, 0.1),
                },
              }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ]

  const handleEdit = (row) => {
    setEditing(row)
    setLocationData({
      lat: row.current_lat || null,
      lng: row.current_lng || null,
      address: row.current_location_text || '',
    })
    setOpen(true)
  }

  const handleLocationSelect = (location) => {
    setLocationData({
      lat: location.lat,
      lng: location.lng,
      address: location.address,
    })
  }

  const handleLocationTextChange = (e) => {
    setLocationData((prev) => ({
      ...prev,
      address: e.target.value,
    }))
  }

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this truck?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const data = {
      plate_no: formData.get('plate_no'),
      model: formData.get('model'),
      status: formData.get('status'),
      current_lat: locationData.lat || parseFloat(formData.get('current_lat') || 0) || null,
      current_lng: locationData.lng || parseFloat(formData.get('current_lng') || 0) || null,
      current_location_text: locationData.address || formData.get('current_location_text') || null,
    }

    if (editing) {
      updateMutation.mutate({ id: editing.id, data })
    } else {
      createMutation.mutate(data)
    }
    
    // Reset location data after submit
    setLocationData({ lat: null, lng: null, address: '' })
  }

  return (
    <Box>
      <PageHeader
        title="Trucks Management"
        subtitle="Manage your fleet of trucks"
        icon={LocalShippingIcon}
        gradient={false}
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditing(null)
              setLocationData({ lat: null, lng: null, address: '' })
              setOpen(true)
            }}
            sx={{
              fontWeight: 600,
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                transform: 'translateY(-2px)',
                boxShadow: '0 10px 25px -5px rgba(99, 102, 241, 0.4)',
              },
              transition: 'all 0.3s ease-in-out',
            }}
          >
            Add Truck
          </Button>
        }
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
            '& .MuiDataGrid-footerContainer': {
              borderTop: '1px solid #e2e8f0',
            },
          }}
        />
      </Card>

      <Dialog
        open={open}
        onClose={() => {
          setOpen(false)
          setEditing(null)
          setLocationData({ lat: null, lng: null, address: '' })
        }}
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
            {editing ? 'Edit Truck' : 'Add New Truck'}
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <TextField
              margin="normal"
              name="plate_no"
              label="Plate Number"
              fullWidth
              required
              defaultValue={editing?.plate_no || ''}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="normal"
              name="model"
              label="Model"
              fullWidth
              defaultValue={editing?.model || ''}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="normal"
              name="status"
              label="Status"
              fullWidth
              required
              select
              defaultValue={editing?.status || 'FREE'}
              sx={{ mb: 2 }}
            >
              <MenuItem value="FREE">FREE</MenuItem>
              <MenuItem value="ON_ROUTE">ON_ROUTE</MenuItem>
              <MenuItem value="IN_SERVICE">IN_SERVICE</MenuItem>
            </TextField>
            <Box sx={{ mb: 2 }}>
              <GoogleMapsLocationPicker
                label="Current Location"
                name="current_location_text"
                value={locationData.address || editing?.current_location_text || ''}
                defaultValue={editing?.current_location_text || ''}
                onChange={handleLocationTextChange}
                onLocationSelect={handleLocationSelect}
                placeholder="Search for truck's current location..."
              />
            </Box>
            <TextField
              margin="normal"
              name="current_lat"
              label="Latitude"
              type="number"
              fullWidth
              value={locationData.lat !== null ? locationData.lat : (editing?.current_lat || '')}
              onChange={(e) => setLocationData((prev) => ({ ...prev, lat: parseFloat(e.target.value) || null }))}
              helperText="Auto-filled from Google Maps selection"
              sx={{ mb: 2 }}
            />
            <TextField
              margin="normal"
              name="current_lng"
              label="Longitude"
              type="number"
              fullWidth
              value={locationData.lng !== null ? locationData.lng : (editing?.current_lng || '')}
              onChange={(e) => setLocationData((prev) => ({ ...prev, lng: parseFloat(e.target.value) || null }))}
              helperText="Auto-filled from Google Maps selection"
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
              onClick={() => { setOpen(false); setEditing(null) }}
              sx={{ fontWeight: 600 }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={createMutation.isPending || updateMutation.isPending}
              sx={{ fontWeight: 600 }}
            >
              {editing ? 'Update' : 'Create'}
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

export default Trucks
