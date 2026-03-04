import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  MenuItem,
  useTheme,
  alpha,
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import DownloadIcon from '@mui/icons-material/Download'
import AssessmentIcon from '@mui/icons-material/Assessment'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import { reportsApi } from '../../api/reports'

const Reports = () => {
  const [period, setPeriod] = useState('daily')
  const theme = useTheme()

  const { data: truckStatus } = useQuery({
    queryKey: ['truckStatus'],
    queryFn: () => reportsApi.truckStatus().then(res => res.data),
  })

  const { data: costSummary } = useQuery({
    queryKey: ['costSummary', period],
    queryFn: () => reportsApi.costSummary({ period }).then(res => res.data),
  })

  const handleExport = (type) => {
    reportsApi.exportCsv(type, { period })
      .then((response) => {
        const url = window.URL.createObjectURL(new Blob([response.data]))
        const link = document.createElement('a')
        link.href = url
        link.setAttribute('download', `${type}_report_${new Date().toISOString().split('T')[0]}.csv`)
        document.body.appendChild(link)
        link.click()
        link.remove()
      })
  }

  const costColumns = [
    {
      field: 'period',
      headerName: 'Period',
      width: 200,
      valueGetter: (params) => {
        const row = params.row
        return period === 'daily' ? row.date :
               period === 'weekly' ? `Week ${row.week}, ${row.year}` :
               `${row.month}/${row.year}`
      },
    },
    {
      field: 'total_cost',
      headerName: 'Total Cost',
      width: 150,
      type: 'number',
      valueFormatter: (params) => `$${params.value?.toFixed(2) || '0.00'}`,
    },
    {
      field: 'total_liters',
      headerName: 'Total Liters',
      width: 150,
      type: 'number',
      valueFormatter: (params) => `${params.value?.toFixed(2) || '0.00'} L`,
    },
    {
      field: 'count',
      headerName: 'Transactions',
      width: 130,
      type: 'number',
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Reports & Analytics"
        subtitle="View comprehensive reports and export data"
        icon={AssessmentIcon}
        gradient={false}
        action={
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              startIcon={<DownloadIcon />}
              onClick={() => handleExport('variance')}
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
              Export Variance
            </Button>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={() => handleExport('cost')}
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
              Export Cost
            </Button>
          </Box>
        }
      />
      
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Free Trucks"
            value={truckStatus?.FREE || 0}
            icon={LocalShippingIcon}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="On Route"
            value={truckStatus?.ON_ROUTE || 0}
            icon={LocalShippingIcon}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="In Service"
            value={truckStatus?.IN_SERVICE || 0}
            icon={LocalShippingIcon}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Trucks"
            value={truckStatus?.total || 0}
            icon={LocalShippingIcon}
            color="info"
          />
        </Grid>
      </Grid>

      <Card elevation={0} sx={{ mb: 3, borderRadius: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5" fontWeight={600}>
              Cost Summary
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                select
                label="Period"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                sx={{ minWidth: 150 }}
                size="small"
              >
                <MenuItem value="daily">Daily</MenuItem>
                <MenuItem value="weekly">Weekly</MenuItem>
                <MenuItem value="monthly">Monthly</MenuItem>
              </TextField>
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={() => handleExport('cost')}
                sx={{ fontWeight: 600 }}
              >
                Export
              </Button>
            </Box>
          </Box>

          <DataGrid
            rows={costSummary?.data || []}
            columns={costColumns}
            loading={!costSummary}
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
        </CardContent>
      </Card>

    </Box>
  )
}

export default Reports
