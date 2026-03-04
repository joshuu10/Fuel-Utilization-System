import { useState, useEffect } from 'react'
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
  IconButton,
  Tooltip,
  Grid,
  useTheme,
  alpha,
  InputAdornment,
  Chip,
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import RouteIcon from '@mui/icons-material/Route'
import PageHeader from '../../components/PageHeader'
import GoogleMapsLocationPicker from '../../components/GoogleMapsLocationPicker'
import { routesApi } from '../../api/routes'

const Routes = () => {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const [pointALocation, setPointALocation] = useState({ lat: null, lng: null, address: '', name: '' })
  const [pointBLocation, setPointBLocation] = useState({ lat: null, lng: null, address: '', name: '' })
  const [calculatedDistance, setCalculatedDistance] = useState(null)
  const queryClient = useQueryClient()
  const theme = useTheme()

  const { data, isLoading } = useQuery({
    queryKey: ['routes'],
    queryFn: () => routesApi.list().then(res => res.data),
  })

  const createMutation = useMutation({
    mutationFn: (data) => routesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['routes'])
      setOpen(false)
      setSnackbar({ open: true, message: 'Route created successfully', severity: 'success' })
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error creating route', severity: 'error' })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => routesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['routes'])
      setOpen(false)
      setEditing(null)
      setSnackbar({ open: true, message: 'Route updated successfully', severity: 'success' })
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error updating route', severity: 'error' })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => routesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['routes'])
      setSnackbar({ open: true, message: 'Route deleted successfully', severity: 'success' })
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error deleting route', severity: 'error' })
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
    { field: 'code', headerName: 'Code', width: 150 },
    { field: 'point_a_name', headerName: 'Point A', width: 200 },
    { field: 'point_b_name', headerName: 'Point B', width: 200 },
    {
      field: 'distance_km',
      headerName: 'Distance',
      width: 130,
      type: 'number',
      valueFormatter: (params) => `${params.value} km`,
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

  // Calculate distance using Haversine formula
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    if (!lat1 || !lng1 || !lat2 || !lng2) return 0

    const R = 6371 // Earth's radius in kilometers
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLng = ((lng2 - lng1) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    const distance = R * c

    return parseFloat(distance.toFixed(2))
  }

  const handleEdit = (row) => {
    setEditing(row)
    setPointALocation({
      lat: row.point_a_lat || null,
      lng: row.point_a_lng || null,
      address: '',
      name: row.point_a_name || '',
    })
    setPointBLocation({
      lat: row.point_b_lat || null,
      lng: row.point_b_lng || null,
      address: '',
      name: row.point_b_name || '',
    })
    setOpen(true)
  }

  const handlePointASelect = (location) => {
    const newPointA = {
      lat: location.lat,
      lng: location.lng,
      address: location.address,
      name: location.name || location.address.split(',')[0] || '',
    }
    setPointALocation(newPointA)
    
    // Auto-calculate distance if Point B is already selected
    if (pointBLocation.lat && pointBLocation.lng) {
      const distance = calculateDistance(location.lat, location.lng, pointBLocation.lat, pointBLocation.lng)
      setCalculatedDistance(distance)
    }
  }

  const handlePointBSelect = (location) => {
    const newPointB = {
      lat: location.lat,
      lng: location.lng,
      address: location.address,
      name: location.name || location.address.split(',')[0] || '',
    }
    setPointBLocation(newPointB)
    
    // Auto-calculate distance if Point A is already selected
    if (pointALocation.lat && pointALocation.lng) {
      const distance = calculateDistance(pointALocation.lat, pointALocation.lng, location.lat, location.lng)
      setCalculatedDistance(distance)
    }
  }

  // Auto-calculate distance when both points are selected
  useEffect(() => {
    if (pointALocation.lat && pointALocation.lng && pointBLocation.lat && pointBLocation.lng) {
      const distance = calculateDistance(
        pointALocation.lat,
        pointALocation.lng,
        pointBLocation.lat,
        pointBLocation.lng
      )
      setCalculatedDistance(distance)
    } else {
      setCalculatedDistance(null)
    }
  }, [pointALocation.lat, pointALocation.lng, pointBLocation.lat, pointBLocation.lng])

  const handlePointANameChange = (e) => {
    setPointALocation((prev) => ({
      ...prev,
      name: e.target.value,
    }))
  }

  const handlePointBNameChange = (e) => {
    setPointBLocation((prev) => ({
      ...prev,
      name: e.target.value,
    }))
  }

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this route?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    
    // Use calculated distance if available, otherwise use form input
    const finalDistance = calculatedDistance || parseFloat(formData.get('distance_km') || 0)
    
    const data = {
      name: formData.get('name'),
      code: formData.get('code') || null,
      point_a_name: pointALocation.name || formData.get('point_a_name'),
      point_a_lat: pointALocation.lat || parseFloat(formData.get('point_a_lat') || 0),
      point_a_lng: pointALocation.lng || parseFloat(formData.get('point_a_lng') || 0),
      point_b_name: pointBLocation.name || formData.get('point_b_name'),
      point_b_lat: pointBLocation.lat || parseFloat(formData.get('point_b_lat') || 0),
      point_b_lng: pointBLocation.lng || parseFloat(formData.get('point_b_lng') || 0),
      distance_km: finalDistance,
    }

    if (editing) {
      updateMutation.mutate({ id: editing.id, data })
    } else {
      createMutation.mutate(data)
    }
    
    // Reset location data after submit
    setPointALocation({ lat: null, lng: null, address: '', name: '' })
    setPointBLocation({ lat: null, lng: null, address: '', name: '' })
    setCalculatedDistance(null)
  }

  return (
    <Box>
      <PageHeader
        title="Routes Management"
        subtitle="Manage routes and distances for fuel calculation"
        icon={RouteIcon}
        gradient={false}
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditing(null)
              setPointALocation({ lat: null, lng: null, address: '', name: '' })
              setPointBLocation({ lat: null, lng: null, address: '', name: '' })
              setCalculatedDistance(null)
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
            Add Route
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
        onClose={() => {
          setOpen(false)
          setEditing(null)
          setPointALocation({ lat: null, lng: null, address: '', name: '' })
          setPointBLocation({ lat: null, lng: null, address: '', name: '' })
          setCalculatedDistance(null)
        }}
        maxWidth="md"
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
            {editing ? 'Edit Route' : 'Add New Route'}
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="name"
                  label="Route Name"
                  required
                  defaultValue={editing?.name || ''}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="code"
                  label="Route Code"
                  defaultValue={editing?.code || ''}
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1, mt: 1 }}>
                  Point A (Origin)
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <GoogleMapsLocationPicker
                  label="Point A Location"
                  name="point_a_address"
                  value={pointALocation.address}
                  defaultValue=""
                  onChange={(e) => setPointALocation((prev) => ({ ...prev, address: e.target.value }))}
                  onLocationSelect={handlePointASelect}
                  required
                  placeholder="Search for Point A location..."
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  name="point_a_name"
                  label="Point A Name"
                  required
                  value={pointALocation.name || editing?.point_a_name || ''}
                  onChange={handlePointANameChange}
                  helperText="Auto-filled from Google Maps, or enter custom name"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="point_a_lat"
                  label="Latitude"
                  type="number"
                  required
                  value={pointALocation.lat !== null ? pointALocation.lat : (editing?.point_a_lat || '')}
                  onChange={(e) => setPointALocation((prev) => ({ ...prev, lat: parseFloat(e.target.value) || null }))}
                  helperText="Auto-filled from Google Maps"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="point_a_lng"
                  label="Longitude"
                  type="number"
                  required
                  value={pointALocation.lng !== null ? pointALocation.lng : (editing?.point_a_lng || '')}
                  onChange={(e) => setPointALocation((prev) => ({ ...prev, lng: parseFloat(e.target.value) || null }))}
                  helperText="Auto-filled from Google Maps"
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1, mt: 1 }}>
                  Point B (Destination)
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <GoogleMapsLocationPicker
                  label="Point B Location"
                  name="point_b_address"
                  value={pointBLocation.address}
                  defaultValue=""
                  onChange={(e) => setPointBLocation((prev) => ({ ...prev, address: e.target.value }))}
                  onLocationSelect={handlePointBSelect}
                  required
                  placeholder="Search for Point B location..."
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  name="point_b_name"
                  label="Point B Name"
                  required
                  value={pointBLocation.name || editing?.point_b_name || ''}
                  onChange={handlePointBNameChange}
                  helperText="Auto-filled from Google Maps, or enter custom name"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="point_b_lat"
                  label="Latitude"
                  type="number"
                  required
                  value={pointBLocation.lat !== null ? pointBLocation.lat : (editing?.point_b_lat || '')}
                  onChange={(e) => setPointBLocation((prev) => ({ ...prev, lat: parseFloat(e.target.value) || null }))}
                  helperText="Auto-filled from Google Maps"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="point_b_lng"
                  label="Longitude"
                  type="number"
                  required
                  value={pointBLocation.lng !== null ? pointBLocation.lng : (editing?.point_b_lng || '')}
                  onChange={(e) => setPointBLocation((prev) => ({ ...prev, lng: parseFloat(e.target.value) || null }))}
                  helperText="Auto-filled from Google Maps"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  name="distance_km"
                  label="Distance (km)"
                  type="number"
                  required
                  value={calculatedDistance !== null ? calculatedDistance : (editing?.distance_km || '')}
                  onChange={(e) => setCalculatedDistance(parseFloat(e.target.value) || null)}
                  helperText={
                    calculatedDistance !== null
                      ? `✓ Auto-calculated: ${calculatedDistance} km (straight line distance)`
                      : 'Distance will be auto-calculated when both points are selected, or enter manually'
                  }
                  InputProps={{
                    endAdornment: calculatedDistance !== null && (
                      <InputAdornment position="end">
                        <Chip
                          label="Auto"
                          size="small"
                          color="success"
                          sx={{ fontSize: '0.7rem', height: 20 }}
                        />
                      </InputAdornment>
                    ),
                  }}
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

export default Routes
