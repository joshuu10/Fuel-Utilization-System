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
import PersonIcon from '@mui/icons-material/Person'
import PageHeader from '../../components/PageHeader'
import api from '../../api/axios'

const Users = () => {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const queryClient = useQueryClient()
  const theme = useTheme()

  const { data, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/api/admin/users').then(res => res.data),
  })

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/api/admin/users', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['users'])
      setOpen(false)
      setSnackbar({ open: true, message: 'User created successfully', severity: 'success' })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/api/admin/users/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['users'])
      setOpen(false)
      setEditing(null)
      setSnackbar({ open: true, message: 'User updated successfully', severity: 'success' })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/admin/users/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['users'])
      setSnackbar({ open: true, message: 'User deleted successfully', severity: 'success' })
    },
  })

  const getRoleColor = (role) => {
    const colors = {
      ADMIN: 'error',
      DISTRIBUTION: 'primary',
      LOGISTICS: 'info',
      RECORDS: 'warning',
      DRIVER: 'success',
    }
    return colors[role] || 'default'
  }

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
    { field: 'email', headerName: 'Email', width: 200 },
    {
      field: 'role',
      headerName: 'Role',
      width: 150,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={getRoleColor(params.value)}
          size="small"
          sx={{ fontWeight: 600 }}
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
    setOpen(true)
  }

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const data = {
      name: formData.get('name'),
      phone: formData.get('phone'),
      email: formData.get('email') || null,
      role: formData.get('role'),
      password: formData.get('password') || undefined,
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
        title="Users Management"
        subtitle="Manage system users and their roles"
        icon={PersonIcon}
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
            Add User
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
            {editing ? 'Edit User' : 'Add New User'}
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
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
                  name="phone"
                  label="Phone"
                  required
                  defaultValue={editing?.phone || ''}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="email"
                  label="Email"
                  type="email"
                  defaultValue={editing?.email || ''}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  name="role"
                  label="Role"
                  required
                  select
                  defaultValue={editing?.role || 'DRIVER'}
                >
                  <MenuItem value="ADMIN">Admin</MenuItem>
                  <MenuItem value="DISTRIBUTION">Distribution</MenuItem>
                  <MenuItem value="LOGISTICS">Logistics</MenuItem>
                  <MenuItem value="RECORDS">Records</MenuItem>
                  <MenuItem value="DRIVER">Driver</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  name="password"
                  label={editing ? 'New Password (leave blank to keep current)' : 'Password'}
                  type="password"
                  required={!editing}
                  helperText={editing ? 'Only fill if you want to change the password' : ''}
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

export default Users
