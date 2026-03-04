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
  Typography,
  Chip,
  IconButton,
  Tooltip,
  Grid,
  useTheme,
  alpha,
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation'
import PageHeader from '../../components/PageHeader'
import GoogleMapsLocationPicker from '../../components/GoogleMapsLocationPicker'
import { fuelPointsApi } from '../../api/fuelPoints'

const FuelPoints = () => {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const [locationData, setLocationData] = useState({ lat: null, lng: null, address: '' })
  const queryClient = useQueryClient()
  const theme = useTheme()

  const { data, isLoading } = useQuery({
    queryKey: ['fuelPoints'],
    queryFn: () => fuelPointsApi.list().then(res => res.data),
  })

  const createMutation = useMutation({
    mutationFn: (data) => fuelPointsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['fuelPoints'])
      setOpen(false)
      setSnackbar({ open: true, message: 'Fuel point created successfully', severity: 'success' })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => fuelPointsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['fuelPoints'])
      setOpen(false)
      setEditing(null)
      setSnackbar({ open: true, message: 'Fuel point updated successfully', severity: 'success' })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => fuelPointsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['fuelPoints'])
      setSnackbar({ open: true, message: 'Fuel point deleted successfully', severity: 'success' })
    },
  })

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'name',
      headerName: 'Name',
      width: 200,
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={600}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'type',
      headerName: 'Type',
      width: 150,
      renderCell: (params) => (
        <Chip
          label={params.value?.replace('_', ' ')}
          size="small"
          color={params.value === 'FUEL_STATION' ? 'primary' : 'default'}
        />
      ),
    },
    { field: 'address', headerName: 'Address', width: 250 },
    {
      field: 'active',
      headerName: 'Status',
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value ? 'Active' : 'Inactive'}
          size="small"
          color={params.value ? 'success' : 'default'}
        />
      ),
    },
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
      lat: row.lat || null,
      lng: row.lng || null,
      address: row.address || '',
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

  const handleAddressChange = (e) => {
    setLocationData((prev) => ({
      ...prev,
      address: e.target.value,
    }))
  }

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this fuel point?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const data = {
      name: formData.get('name'),
      type: formData.get('type'),
      lat: locationData.lat || parseFloat(formData.get('lat') || 0),
      lng: locationData.lng || parseFloat(formData.get('lng') || 0),
      address: locationData.address || formData.get('address') || null,
      email: formData.get('email') || null,
      contact_phone: formData.get('contact_phone') || null,
      description: formData.get('description') || null,
      active: formData.get('active') === 'true',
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
        title="Fuel Points Management"
        subtitle="Manage fuel stations and substations"
        icon={LocalGasStationIcon}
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
            Add Fuel Point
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
          }}
        />
      </Card>

      <Dialog
        open={open}
        onClose={() => { setOpen(false); setEditing(null) }}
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
            {editing ? 'Edit Fuel Point' : 'Add New Fuel Point'}
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="name"
                  label="Name"
                  required
                  defaultValue={editing?.name || ''}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="type"
                  label="Type"
                  required
                  select
                  defaultValue={editing?.type || 'FUEL_STATION'}
                >
                  <MenuItem value="FUEL_STATION">Fuel Station</MenuItem>
                  <MenuItem value="SUBSTATION">Substation</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <GoogleMapsLocationPicker
                  label="Location"
                  name="address"
                  value={locationData.address || editing?.address || ''}
                  defaultValue={editing?.address || ''}
                  onChange={handleAddressChange}
                  onLocationSelect={handleLocationSelect}
                  required
                  placeholder="Search for fuel station location..."
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="lat"
                  label="Latitude"
                  type="number"
                  required
                  value={locationData.lat !== null ? locationData.lat : (editing?.lat || '')}
                  onChange={(e) => setLocationData((prev) => ({ ...prev, lat: parseFloat(e.target.value) || null }))}
                  helperText="Auto-filled from Google Maps selection"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="lng"
                  label="Longitude"
                  type="number"
                  required
                  value={locationData.lng !== null ? locationData.lng : (editing?.lng || '')}
                  onChange={(e) => setLocationData((prev) => ({ ...prev, lng: parseFloat(e.target.value) || null }))}
                  helperText="Auto-filled from Google Maps selection"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="email"
                  label="Email"
                  type="email"
                  defaultValue={editing?.email || ''}
                  helperText="For email notifications"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="contact_phone"
                  label="Contact Phone"
                  defaultValue={editing?.contact_phone || ''}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  name="description"
                  label="Description"
                  multiline
                  rows={2}
                  defaultValue={editing?.description || ''}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  name="active"
                  label="Status"
                  select
                  defaultValue={editing?.active !== false ? 'true' : 'false'}
                >
                  <MenuItem value="true">Active</MenuItem>
                  <MenuItem value="false">Inactive</MenuItem>
                </TextField>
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
              onClick={() => {
                setOpen(false)
                setEditing(null)
                setLocationData({ lat: null, lng: null, address: '' })
              }}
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

export default FuelPoints
