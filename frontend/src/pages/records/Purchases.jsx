import { useQuery } from '@tanstack/react-query'
import { Box, Card, Typography, Chip, useTheme, alpha } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import ReceiptIcon from '@mui/icons-material/Receipt'
import PageHeader from '../../components/PageHeader'
import { fuelPurchasesApi } from '../../api/fuelPurchases'

const Purchases = () => {
  const theme = useTheme()
  const { data, isLoading } = useQuery({
    queryKey: ['fuelPurchases'],
    queryFn: () => fuelPurchasesApi.list().then(res => res.data),
  })

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'trip.truck.plate_no',
      headerName: 'Truck',
      width: 120,
      valueGetter: (params) => params.row.fuel_order?.trip?.truck?.plate_no,
      renderCell: (params) => (
        <Box sx={{ fontWeight: 600 }}>{params.value}</Box>
      ),
    },
    {
      field: 'trip.driver.name',
      headerName: 'Driver',
      width: 150,
      valueGetter: (params) => params.row.fuel_order?.trip?.driver?.name,
    },
    {
      field: 'fuel_point.name',
      headerName: 'Fuel Point',
      width: 150,
      valueGetter: (params) => params.row.fuel_order?.fuel_point?.name,
    },
    {
      field: 'liters_purchased',
      headerName: 'Purchased',
      width: 130,
      type: 'number',
      valueFormatter: (params) => `${params.value} L`,
    },
    {
      field: 'price_per_liter',
      headerName: 'Price/L',
      width: 100,
      type: 'number',
      valueFormatter: (params) => `$${params.value?.toFixed(2)}`,
    },
    {
      field: 'total_cost',
      headerName: 'Total Cost',
      width: 120,
      type: 'number',
      valueFormatter: (params) => `$${params.value?.toFixed(2)}`,
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={600} color="primary">
          ${params.value?.toFixed(2)}
        </Typography>
      ),
    },
    {
      field: 'is_exception',
      headerName: 'Exception',
      width: 120,
      renderCell: (params) => {
        if (!params.value) return null
        return (
          <Chip
            label="Exception"
            size="small"
            color="warning"
            sx={{ fontWeight: 600 }}
          />
        )
      },
    },
    {
      field: 'purchased_at',
      headerName: 'Purchase Date',
      width: 180,
      valueGetter: (params) => params.value ? new Date(params.value).toLocaleString() : 'N/A',
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Fuel Purchases"
        subtitle="View all recorded fuel purchases"
        icon={ReceiptIcon}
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
    </Box>
  )
}

export default Purchases
