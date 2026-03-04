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
  useTheme,
  alpha,
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import PeopleIcon from '@mui/icons-material/People'
import PageHeader from '../../components/PageHeader'
import { driversApi } from '../../api/drivers'

const Drivers = () => {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const queryClient = useQueryClient()
  const theme = useTheme()

  const { data, isLoading } = useQuery({
    queryKey: ['drivers'],
    queryFn: () => driversApi.list().then(res => res.data),
  })

  const createMutation = useMutation({
    mutationFn: (data) => driversApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['drivers'])
      setOpen(false)
      setSnackbar({ open: true, message: 'Driver created successfully', severity: 'success' })
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error creating driver', severity: 'error' })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => driversApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['drivers'])
      setOpen(false)
      setEditing(null)
      setSnackbar({ open: true, message: 'Driver updated successfully', severity: 'success' })
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error updating driver', severity: 'error' })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => driversApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['drivers'])
      setSnackbar({ open: true, message: 'Driver deleted successfully', severity: 'success' })
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error deleting driver', severity: 'error' })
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
    { field: 'phone', headerName: 'Phone', width: 150 },
    { field: 'license_no', headerName: 'License No', width: 150 },
    { field: 'whatsapp_number', headerName: 'WhatsApp', width: 150 },
    {
      field: 'user',
      headerName: 'User Account',
      width: 200,
      renderCell: (params) => {
        const user = params.row.user
        if (!user) {
          return (
            <Chip label="No account" size="small" color="default" />
          )
        }
        return (
          <Chip
            label={`${user.role}`}
            size="small"
            color="success"
            sx={{ fontWeight: 600 }}
          />
        )
      },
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
    setOpen(true)
  }

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this driver?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const data = {
      name: formData.get('name'),
      phone: formData.get('phone'),
      license_no: formData.get('license_no'),
      whatsapp_number: formData.get('whatsapp_number') || null,
      email: formData.get('email') || null,
      password: formData.get('password') || null,
    }

    // Remove password if empty (don't send empty password on update)
    if (!data.password) {
      delete data.password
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
        title="Drivers Management"
        subtitle="Manage driver accounts and user credentials"
        icon={PeopleIcon}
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
            Add Driver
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
            {editing ? 'Edit Driver' : 'Add New Driver'}
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <TextField
              margin="normal"
              name="name"
              label="Name"
              fullWidth
              required
              defaultValue={editing?.name || ''}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="normal"
              name="phone"
              label="Phone"
              fullWidth
              required
              defaultValue={editing?.phone || ''}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="normal"
              name="license_no"
              label="License Number"
              fullWidth
              required
              defaultValue={editing?.license_no || ''}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="normal"
              name="whatsapp_number"
              label="WhatsApp Number"
              fullWidth
              defaultValue={editing?.whatsapp_number || ''}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="normal"
              name="email"
              label="Email (for login)"
              type="email"
              fullWidth
              defaultValue={editing?.user?.email || ''}
              helperText={editing ? "Leave empty to keep current email" : "Optional - will be used for login"}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="normal"
              name="password"
              label={editing ? "New Password (leave empty to keep current)" : "Password"}
              type="password"
              fullWidth
              helperText={editing ? "Only fill if you want to change the password" : "Default: 'password' if not provided"}
            />
            {editing?.user && (
              <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
                User account exists: {editing.user.email || editing.user.phone} (Role: {editing.user.role})
              </Alert>
            )}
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

export default Drivers
