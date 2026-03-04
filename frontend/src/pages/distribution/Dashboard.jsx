import { Outlet, useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import DashboardIcon from '@mui/icons-material/Dashboard'
import AssignmentIcon from '@mui/icons-material/Assignment'
import ListAltIcon from '@mui/icons-material/ListAlt'

const DistributionDashboard = () => {
  const navigate = useNavigate()

  const menuItems = [
    { path: '/distribution', label: 'Dashboard', icon: <DashboardIcon /> },
    { path: '/distribution/trips', label: 'Trips', icon: <ListAltIcon /> },
    { path: '/distribution/assign', label: 'Assign Trip', icon: <AssignmentIcon /> },
  ]

  return (
    <Layout menuItems={menuItems} title="Distribution Dashboard">
      <Outlet />
    </Layout>
  )
}

export default DistributionDashboard

