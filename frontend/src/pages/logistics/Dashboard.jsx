import { Outlet } from 'react-router-dom'
import Layout from '../../components/Layout'
import DashboardIcon from '@mui/icons-material/Dashboard'
import ListAltIcon from '@mui/icons-material/ListAlt'

const LogisticsDashboard = () => {
  const menuItems = [
    { path: '/logistics', label: 'Dashboard', icon: <DashboardIcon /> },
    { path: '/logistics/trips', label: 'Pending Trips', icon: <ListAltIcon /> },
  ]

  return (
    <Layout menuItems={menuItems} title="Logistics Dashboard">
      <Outlet />
    </Layout>
  )
}

export default LogisticsDashboard

