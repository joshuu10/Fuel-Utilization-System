import { Outlet, useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import DashboardIcon from '@mui/icons-material/Dashboard'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import PeopleIcon from '@mui/icons-material/People'
import RouteIcon from '@mui/icons-material/Route'
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation'
import PersonIcon from '@mui/icons-material/Person'
import SettingsIcon from '@mui/icons-material/Settings'
import AssessmentIcon from '@mui/icons-material/Assessment'
import SwapHorizIcon from '@mui/icons-material/SwapHoriz'
import EmailIcon from '@mui/icons-material/Email'

const AdminDashboard = () => {
  const navigate = useNavigate()

  const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: <DashboardIcon /> },
    { path: '/admin/trucks', label: 'Trucks', icon: <LocalShippingIcon /> },
    { path: '/admin/drivers', label: 'Drivers', icon: <PeopleIcon /> },
    { path: '/admin/routes', label: 'Routes', icon: <RouteIcon /> },
    { path: '/admin/fuel-points', label: 'Fuel Points', icon: <LocalGasStationIcon /> },
    { path: '/admin/users', label: 'Users', icon: <PersonIcon /> },
    { path: '/admin/fuel-rates', label: 'Fuel Rates', icon: <SettingsIcon /> },
    { path: '/admin/route-changes', label: 'Route Changes', icon: <SwapHorizIcon /> },
    { path: '/admin/outbox', label: 'Outbox Messages', icon: <EmailIcon /> },
    { path: '/admin/reports', label: 'Reports', icon: <AssessmentIcon /> },
  ]

  return (
    <Layout menuItems={menuItems} title="Admin Dashboard">
      <Outlet />
    </Layout>
  )
}

export default AdminDashboard

