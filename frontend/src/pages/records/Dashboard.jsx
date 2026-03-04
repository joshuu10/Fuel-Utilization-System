import { Outlet } from 'react-router-dom'
import Layout from '../../components/Layout'
import DashboardIcon from '@mui/icons-material/Dashboard'
import AssignmentIcon from '@mui/icons-material/Assignment'
import ReceiptIcon from '@mui/icons-material/Receipt'

const RecordsDashboard = () => {
  const menuItems = [
    { path: '/records', label: 'Dashboard', icon: <DashboardIcon /> },
    { path: '/records/fuel-orders', label: 'Fuel Orders', icon: <AssignmentIcon /> },
    { path: '/records/purchases', label: 'Purchases', icon: <ReceiptIcon /> },
  ]

  return (
    <Layout menuItems={menuItems} title="Records Management Dashboard">
      <Outlet />
    </Layout>
  )
}

export default RecordsDashboard

