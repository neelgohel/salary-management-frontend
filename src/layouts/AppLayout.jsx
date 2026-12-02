import {
  Button,
  Text,
} from '@fluentui/react-components'
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth.js'
import { useToastService } from 'Services/ToastService.jsx'

const sections = [
  { path: '/employees', label: 'Employees' },
  { path: '/countries', label: 'Countries' },
  { path: '/departments', label: 'Departments' },
  { path: '/designations', label: 'Designations' },
]

function AppLayout() {
  const { isAuthenticated, logout } = useAuth()
  const { showToast } = useToastService()
  const navigate = useNavigate()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  async function handleLogout() {
    let state

    try {
      await logout()
      showToast('Logout successful', 'success')
    } catch {
      state = {
        message:
          'You are signed out, but the server could not invalidate the session.',
      }
    }

    navigate('/login', { replace: true, state })
  }

  return (
    <div className="app-layout">
      <header className="app-header">
        <Text className="app-brand" size={500} weight="bold">
          SM
        </Text>
        <Button appearance="subtle" onClick={handleLogout} type="button">
          Log Out
        </Button>
      </header>
      <div className="app-body">
        <aside className="app-sidebar">
          <nav className="sidebar-nav" aria-label="Primary navigation">
            {sections.map(({ path, label }) => (
              <NavLink
                key={path}
                to={path}
                end
                className={({ isActive }) =>
                  isActive ? 'sidebar-link is-active' : 'sidebar-link'
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="page-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
