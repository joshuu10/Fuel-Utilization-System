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
  Chip,
  TextField,
  MenuItem,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { outboxApi } from '../../api/outbox'
import RefreshIcon from '@mui/icons-material/Refresh'
import EmailIcon from '@mui/icons-material/Email'
import PageHeader from '../../components/PageHeader'
import { useTheme, alpha } from '@mui/material'

const OutboxMessages = () => {
  const theme = useTheme()
  const [filters, setFilters] = useState({
    status: '',
    channel: '',
  })
  const [selectedMessage, setSelectedMessage] = useState(null)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const queryClient = useQueryClient()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['outbox', filters],
    queryFn: () => outboxApi.list(filters).then(res => res.data),
  })

  const retryMutation = useMutation({
    mutationFn: (id) => outboxApi.retry(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['outbox'])
      setSnackbar({ open: true, message: 'Message queued for retry', severity: 'success' })
    },
    onError: (error) => {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Error retrying message', severity: 'error' })
    },
  })

  const getStatusColor = (status) => {
    switch (status) {
      case 'SENT': return 'success'
      case 'FAILED': return 'error'
      case 'QUEUED': return 'info'
      case 'PENDING': return 'warning'
      default: return 'default'
    }
  }

  const getChannelIcon = (channel) => {
    return channel === 'SMS' ? '📱' : '💬'
  }

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'channel',
      headerName: 'Channel',
      width: 100,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <span>{getChannelIcon(params.value)}</span>
          <span>{params.value}</span>
        </Box>
      ),
    },
    {
      field: 'to',
      headerName: 'To',
      width: 150,
    },
    {
      field: 'message',
      headerName: 'Message',
      width: 300,
      renderCell: (params) => (
        <Typography
          variant="body2"
          sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            maxWidth: 300,
          }}
          title={params.value}
        >
          {params.value}
        </Typography>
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
      field: 'sent_at',
      headerName: 'Sent At',
      width: 180,
      valueGetter: (params) => params.value ? new Date(params.value).toLocaleString() : 'N/A',
    },
    {
      field: 'created_at',
      headerName: 'Created At',
      width: 180,
      valueGetter: (params) => params.value ? new Date(params.value).toLocaleString() : 'N/A',
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      sortable: false,
      renderCell: (params) => {
        if (params.row.status !== 'FAILED' && params.row.status !== 'QUEUED') return null
        return (
          <Button
            size="small"
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => retryMutation.mutate(params.row.id)}
            disabled={retryMutation.isPending}
          >
            Retry
          </Button>
        )
      },
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Outbox Messages"
        subtitle="Monitor and manage notification messages"
        icon={EmailIcon}
        gradient={false}
        action={
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => refetch()}
            sx={{
              fontWeight: 600,
              borderColor: theme.palette.primary.main,
              color: theme.palette.primary.main,
              '&:hover': {
                borderColor: theme.palette.primary.dark,
                backgroundColor: alpha(theme.palette.primary.main, 0.04),
                borderWidth: 2,
              },
              transition: 'all 0.3s ease-in-out',
            }}
          >
            Refresh
          </Button>
        }
      />

      <Card elevation={0} sx={{ mb: 3, borderRadius: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <TextField
                select
                fullWidth
                label="Status"
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="QUEUED">Queued</MenuItem>
                <MenuItem value="PENDING">Pending</MenuItem>
                <MenuItem value="SENT">Sent</MenuItem>
                <MenuItem value="FAILED">Failed</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                select
                fullWidth
                label="Channel"
                value={filters.channel}
                onChange={(e) => setFilters({ ...filters, channel: e.target.value })}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="SMS">SMS</MenuItem>
                <MenuItem value="WHATSAPP">WhatsApp</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => setFilters({ status: '', channel: '' })}
                sx={{ height: '56px' }}
              >
                Clear Filters
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card elevation={0} sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <DataGrid
          rows={data?.data || []}
          columns={columns}
          loading={isLoading}
          pageSize={10}
          rowsPerPageOptions={[10, 25, 50]}
          autoHeight
          disableSelectionOnClick
          onRowClick={(params) => setSelectedMessage(params.row)}
          sx={{
            border: 'none',
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: '#f8fafc',
              borderBottom: '2px solid #e2e8f0',
              fontWeight: 600,
              fontSize: '0.875rem',
            },
            '& .MuiDataGrid-row': {
              cursor: 'pointer',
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

      {/* Message Details Dialog */}
      <Dialog
        open={!!selectedMessage}
        onClose={() => setSelectedMessage(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle
          sx={{
            pb: 2,
            borderBottom: '1px solid #e2e8f0',
            fontWeight: 600,
            fontSize: '1.5rem',
          }}
        >
          Message Details
        </DialogTitle>
        <DialogContent>
          {selectedMessage && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <Typography><strong>ID:</strong> {selectedMessage.id}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography><strong>Channel:</strong> {selectedMessage.channel}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography><strong>To:</strong> {selectedMessage.to}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography><strong>Status:</strong> <Chip label={selectedMessage.status} color={getStatusColor(selectedMessage.status)} size="small" /></Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography><strong>Created At:</strong> {selectedMessage.created_at ? new Date(selectedMessage.created_at).toLocaleString() : 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography><strong>Sent At:</strong> {selectedMessage.sent_at ? new Date(selectedMessage.sent_at).toLocaleString() : 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography><strong>Message:</strong></Typography>
                <Card sx={{ mt: 1, p: 2, bgcolor: 'grey.100' }}>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {selectedMessage.message}
                  </Typography>
                </Card>
              </Grid>
              {selectedMessage.error && (
                <Grid item xs={12}>
                  <Alert severity="error">
                    <Typography><strong>Error:</strong></Typography>
                    <Typography variant="body2">{selectedMessage.error}</Typography>
                  </Alert>
                </Grid>
              )}
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          {selectedMessage && (selectedMessage.status === 'FAILED' || selectedMessage.status === 'QUEUED') && (
            <Button
              variant="contained"
              startIcon={<RefreshIcon />}
              onClick={() => {
                retryMutation.mutate(selectedMessage.id)
                setSelectedMessage(null)
              }}
              disabled={retryMutation.isPending}
            >
              Retry
            </Button>
          )}
          <Button onClick={() => setSelectedMessage(null)}>Close</Button>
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

export default OutboxMessages
