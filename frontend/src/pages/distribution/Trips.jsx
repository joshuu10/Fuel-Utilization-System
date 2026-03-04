import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Box, Button, Chip, Card, useTheme, alpha, IconButton, Tooltip } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import SwapHorizIcon from '@mui/icons-material/SwapHoriz'
import VisibilityIcon from '@mui/icons-material/Visibility'
import ListAltIcon from '@mui/icons-material/ListAlt'
import PageHeader from '../../components/PageHeader'
import { tripsApi } from '../../api/trips'

const Trips = () => {
  const navigate = useNavigate()
  const theme = useTheme()
  const { data, isLoading } = useQuery({
    queryKey: ['trips'],
    queryFn: () => tripsApi.list().then(res => res.data),
  })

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
    { field: 'load_type', headerName: 'Load Type', width: 120 },
    {
      field: 'fuel_required_liters',
      headerName: 'Fuel Required',
      width: 150,
      type: 'number',
      valueFormatter: (params) => `${params.value} L`,
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 150,
      renderCell: (params) => {
        const colors = {
          PENDING_LOGISTICS: 'warning',
          FUELING_ASSIGNED: 'info',
          IN_TRANSIT: 'primary',
          COMPLETED: 'success',
          CANCELLED: 'error',
        }
        return (
          <Chip
            label={params.value}
            color={colors[params.value] || 'default'}
            size="small"
            sx={{ fontWeight: 600 }}
          />
        )
      },
    },
    {
      field: 'assigned_at',
      headerName: 'Assigned At',
      width: 180,
      valueGetter: (params) => params.value ? new Date(params.value).toLocaleString() : 'N/A',
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 220,
      sortable: false,
      renderCell: (params) => {
        const canRequestChange = ['PENDING_LOGISTICS', 'FUELING_ASSIGNED'].includes(params.row.status)
        return (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="View Details">
              <IconButton
                size="small"
                onClick={() => navigate(`/distribution/trips/${params.row.id}`)}
                sx={{
                  color: theme.palette.primary.main,
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.1),
                  },
                }}
              >
                <VisibilityIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Button
              size="small"
              variant="outlined"
              startIcon={<SwapHorizIcon />}
              onClick={() => navigate(`/distribution/trips/${params.row.id}/route-change`)}
              disabled={!canRequestChange}
              sx={{ fontWeight: 600 }}
            >
              Route Change
            </Button>
          </Box>
        )
      },
    },
  ]

  return (
    <Box>
      <PageHeader
        title="My Trips"
        subtitle="View and manage your assigned trips"
        icon={ListAltIcon}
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
            '& .MuiDataGrid-footerContainer': {
              borderTop: '1px solid #e2e8f0',
            },
          }}
        />
      </Card>
    </Box>
  )
}

export default Trips
