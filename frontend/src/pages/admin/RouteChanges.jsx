import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Alert,
  Snackbar,
  CircularProgress,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Tabs,
  Tab,
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { routeChangesApi } from '../../api/routeChanges'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import SwapHorizIcon from '@mui/icons-material/SwapHoriz'
import PageHeader from '../../components/PageHeader'
import { useTheme, alpha } from '@mui/material'

const RouteChanges = () => {
  const theme = useTheme()
  const [tab, setTab] = useState(0)
  const [approveDialog, setApproveDialog] = useState(null)
  const [rejectDialog, setRejectDialog] = useState(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const queryClient = useQueryClient()

  const { data: pendingData, isLoading: pendingLoading } = useQuery({
    queryKey: ['route-changes', 'pending'],
    queryFn: () => routeChangesApi.pending().then(res => res.data),
    enabled: tab === 0,
  })

  const { data: allData, isLoading: allLoading } = useQuery({
    queryKey: ['route-changes', 'all'],
    queryFn: () => routeChangesApi.list().then(res => res.data),
    enabled: tab === 1,
  })

  const approveMutation = useMutation({
    mutationFn: (id) => routeChangesApi.approve(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['route-changes'])
      queryClient.invalidateQueries(['trips'])
      setApproveDialog(null)
      setSnackbar({ open: true, message: 'Route change approved successfully', severity: 'success' })
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error approving route change', severity: 'error' })
    },
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => routeChangesApi.reject(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries(['route-changes'])
      setRejectDialog(null)
      setRejectionReason('')
      setSnackbar({ open: true, message: 'Route change rejected', severity: 'success' })
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error rejecting route change', severity: 'error' })
    },
  })

  const handleApprove = (routeChange) => {
    setApproveDialog(routeChange)
  }

  const handleReject = (routeChange) => {
    setRejectDialog(routeChange)
  }

  const confirmApprove = () => {
    approveMutation.mutate(approveDialog.id)
  }

  const confirmReject = () => {
    if (!rejectionReason || rejectionReason.length < 10) {
      setSnackbar({ open: true, message: 'Rejection reason must be at least 10 characters', severity: 'error' })
      return
    }
    rejectMutation.mutate({ id: rejectDialog.id, reason: rejectionReason })
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'CRITICAL': return 'error'
      case 'HIGH': return 'warning'
      case 'MED': return 'info'
      case 'LOW': return 'default'
      default: return 'default'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'APPROVED': return 'success'
      case 'REJECTED': return 'error'
      case 'PENDING': return 'warning'
      default: return 'default'
    }
  }

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'trip',
      headerName: 'Trip',
      width: 120,
      valueGetter: (params) => `#${params.row.trip?.id || 'N/A'}`,
    },
    {
      field: 'truck',
      headerName: 'Truck',
      width: 120,
      valueGetter: (params) => params.row.trip?.truck?.plate_no || 'N/A',
    },
    {
      field: 'old_route',
      headerName: 'Old Route',
      width: 200,
      valueGetter: (params) => params.row.old_route?.name || 'N/A',
    },
    {
      field: 'new_route',
      headerName: 'New Route',
      width: 200,
      valueGetter: (params) => params.row.new_route?.name || 'N/A',
    },
    {
      field: 'priority',
      headerName: 'Priority',
      width: 120,
      renderCell: (params) => (
        <Chip label={params.value} color={getPriorityColor(params.value)} size="small" />
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <Chip label={params.value} color={getStatusColor(params.value)} size="small" />
      ),
    },
    {
      field: 'requested_by',
      headerName: 'Requested By',
      width: 150,
      valueGetter: (params) => params.row.requested_by?.name || 'N/A',
    },
    {
      field: 'requested_at',
      headerName: 'Requested At',
      width: 180,
      valueGetter: (params) => params.value ? new Date(params.value).toLocaleString() : 'N/A',
    },
  ]

  const actionColumns = [
    ...columns,
    {
      field: 'actions',
      headerName: 'Actions',
      width: 200,
      sortable: false,
      renderCell: (params) => {
        if (params.row.status !== 'PENDING') return null
        return (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              size="small"
              variant="contained"
              color="success"
              startIcon={<CheckCircleIcon />}
              onClick={() => handleApprove(params.row)}
            >
              Approve
            </Button>
            <Button
              size="small"
              variant="contained"
              color="error"
              startIcon={<CancelIcon />}
              onClick={() => handleReject(params.row)}
            >
              Reject
            </Button>
          </Box>
        )
      },
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Route Changes Management"
        subtitle="Review and approve route change requests"
        icon={SwapHorizIcon}
        gradient={false}
      />

      <Card elevation={0} sx={{ mb: 3, borderRadius: 3 }}>
        <Tabs
          value={tab}
          onChange={(e, newValue) => setTab(newValue)}
          sx={{
            borderBottom: '1px solid #e2e8f0',
            '& .MuiTab-root': {
              fontWeight: 600,
              textTransform: 'none',
              fontSize: '1rem',
            },
          }}
        >
          <Tab label="Pending Approvals" />
          <Tab label="All Route Changes" />
        </Tabs>
      </Card>

      {tab === 0 && (
        <Card elevation={0} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <DataGrid
            rows={pendingData?.data || []}
            columns={actionColumns}
            loading={pendingLoading}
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
      )}

      {tab === 1 && (
        <Card elevation={0} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <DataGrid
            rows={allData?.data || []}
            columns={columns}
            loading={allLoading}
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
      )}

      {/* Approve Dialog */}
      <Dialog
        open={!!approveDialog}
        onClose={() => setApproveDialog(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle>Approve Route Change</DialogTitle>
        <DialogContent>
          {approveDialog && (
            <Box>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={6}>
                  <Typography><strong>Trip ID:</strong> {approveDialog.trip?.id}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography><strong>Truck:</strong> {approveDialog.trip?.truck?.plate_no}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography><strong>Old Route:</strong> {approveDialog.old_route?.name}</Typography>
                  <Typography variant="body2">Distance: {approveDialog.old_distance_km} km</Typography>
                  <Typography variant="body2">Fuel: {approveDialog.old_fuel_required_liters} L</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography><strong>New Route:</strong> {approveDialog.new_route?.name}</Typography>
                  <Typography variant="body2">Distance: {approveDialog.new_distance_km || 'TBD'} km</Typography>
                  <Typography variant="body2">Fuel: {approveDialog.new_fuel_required_liters || 'TBD'} L</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography><strong>Reason:</strong></Typography>
                  <Typography variant="body2">{approveDialog.reason}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography><strong>Priority:</strong> <Chip label={approveDialog.priority} color={getPriorityColor(approveDialog.priority)} size="small" /></Typography>
                </Grid>
              </Grid>
              <Alert severity="info" sx={{ mt: 2 }}>
                Approving this route change will update the trip with the new route and recalculate fuel requirements.
              </Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setApproveDialog(null)}>Cancel</Button>
          <Button
            variant="contained"
            color="success"
            onClick={confirmApprove}
            disabled={approveMutation.isPending}
          >
            {approveMutation.isPending ? <CircularProgress size={24} /> : 'Approve'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog
        open={!!rejectDialog}
        onClose={() => setRejectDialog(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle>Reject Route Change</DialogTitle>
        <DialogContent>
          {rejectDialog && (
            <Box>
              <Typography gutterBottom><strong>Reason for rejection:</strong></Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                helperText="Please provide a reason for rejection (minimum 10 characters)"
                sx={{ mt: 1 }}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setRejectDialog(null); setRejectionReason('') }}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={confirmReject}
            disabled={rejectMutation.isPending || !rejectionReason || rejectionReason.length < 10}
          >
            {rejectMutation.isPending ? <CircularProgress size={24} /> : 'Reject'}
          </Button>
        </DialogActions>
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

export default RouteChanges
