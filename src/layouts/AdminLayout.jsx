import {
  Button,
  Text,
} from '@fluentui/react-components'
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth.js'
import {
  getCurrentEmployeeName,
  getCurrentEmployeeRecord,
} from 'Services/currentEmployee.js'
import { useToastService } from 'Services/ToastService.jsx'
import CurrentEmployeeStatus from './CurrentEmployeeStatus.jsx'

const sections = [
  { path: '/employees', label: 'Employees' },
  { path: '/countries', label: 'Countries' },
  { path: '/departments', label: 'Departments' },
  { path: '/designations', label: 'Designations' },
]

function AdminLayout() {
  const {
    currentEmployee,
    currentEmployeeStatus,
    isAuthenticated,
    logout,
    reloadCurrentEmployee,
  } = useAuth()
  const { showToast } = useToastService()
  const navigate = useNavigate()
  const employee = getCurrentEmployeeRecord(currentEmployee)
  const username = getCurrentEmployeeName(currentEmployee)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  function retryCurrentEmployee() {
    reloadCurrentEmployee().catch(requestError => {
      showToast(
        requestError?.message || 'Unable to load your employee record.',
        'error',
      )
    })
  }

  if (!employee) {
    return (
      <CurrentEmployeeStatus
        status={currentEmployeeStatus}
        onRetry={retryCurrentEmployee}
      />
    )
  }

  if (employee.is_full_admin === false) {
    return <Navigate to="/me" replace />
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
    <div className="admin-layout">
      <header className="admin-header">
        <Text className="app-brand" size={500} weight="bold">
          SM
        </Text>
        <div className="admin-header__actions">
          {username && (
            <Text className="admin-header__greeting">
              Hello, {username}
            </Text>
          )}
          <Button appearance="subtle" onClick={handleLogout} type="button">
            Log Out
          </Button>
        </div>
      </header>
      <div className="admin-body">
        <aside className="admin-sidebar">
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

export default AdminLayout
