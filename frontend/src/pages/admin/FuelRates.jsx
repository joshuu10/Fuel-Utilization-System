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
import SettingsIcon from '@mui/icons-material/Settings'
import PageHeader from '../../components/PageHeader'
import api from '../../api/axios'

const FuelRates = () => {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const queryClient = useQueryClient()
  const theme = useTheme()

  const { data, isLoading } = useQuery({
    queryKey: ['fuelRates'],
    queryFn: () => api.get('/api/admin/fuel-rates').then(res => res.data),
  })

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/api/admin/fuel-rates', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['fuelRates'])
      queryClient.invalidateQueries(['activeRate'])
      setOpen(false)
      setSnackbar({ open: true, message: 'Fuel rate created successfully', severity: 'success' })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/api/admin/fuel-rates/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['fuelRates'])
      queryClient.invalidateQueries(['activeRate'])
      setOpen(false)
      setEditing(null)
      setSnackbar({ open: true, message: 'Fuel rate updated successfully', severity: 'success' })
    },
  })

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'with_load_rate_l_per_km',
      headerName: 'With Load',
      width: 150,
      type: 'number',
      valueFormatter: (params) => `${params.value} L/km`,
    },
    {
      field: 'without_load_rate_l_per_km',
      headerName: 'Without Load',
      width: 180,
      type: 'number',
      valueFormatter: (params) => `${params.value} L/km`,
    },
    {
      field: 'effective_from',
      headerName: 'Effective From',
      width: 180,
      valueGetter: (params) => params.value ? new Date(params.value).toLocaleString() : 'N/A',
    },
    {
      field: 'active',
      headerName: 'Status',
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value ? 'Active' : 'Inactive'}
          size="small"
          color={params.value ? 'success' : 'default'}
          sx={{ fontWeight: 600 }}
        />
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 100,
      sortable: false,
      renderCell: (params) => (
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
      ),
    },
  ]

  const handleEdit = (row) => {
    setEditing(row)
    setOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const data = {
      with_load_rate_l_per_km: parseFloat(formData.get('with_load_rate_l_per_km')),
      without_load_rate_l_per_km: parseFloat(formData.get('without_load_rate_l_per_km')),
      effective_from: formData.get('effective_from'),
      active: formData.get('active') === 'true',
    }

    if (editing) {
      updateMutation.mutate({ id: editing.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  return (
    <Box>
      <PageHeader
        title="Fuel Rates Configuration"
        subtitle="Configure fuel consumption rates for calculations"
        icon={SettingsIcon}
        gradient={false}
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => { setEditing(null); setOpen(true) }}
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
            Add Fuel Rate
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
            {editing ? 'Edit Fuel Rate' : 'Add New Fuel Rate'}
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
              Only one rate can be active at a time. Creating a new active rate will deactivate the previous one.
            </Alert>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="with_load_rate_l_per_km"
                  label="With Load Rate (L/km)"
                  type="number"
                  step="0.01"
                  required
                  defaultValue={editing?.with_load_rate_l_per_km || ''}
                  helperText="Fuel consumption per km with load"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="without_load_rate_l_per_km"
                  label="Without Load Rate (L/km)"
                  type="number"
                  step="0.01"
                  required
                  defaultValue={editing?.without_load_rate_l_per_km || ''}
                  helperText="Fuel consumption per km without load"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  name="effective_from"
                  label="Effective From"
                  type="datetime-local"
                  required
                  InputLabelProps={{ shrink: true }}
                  defaultValue={editing?.effective_from ? new Date(editing.effective_from).toISOString().slice(0, 16) : ''}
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

export default FuelRates
