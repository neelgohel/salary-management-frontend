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

function EmployeeLayout() {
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

  if (employee?.is_full_admin === true) {
    return <Navigate to="/employees" replace />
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

  function retryCurrentEmployee() {
    reloadCurrentEmployee().catch(requestError => {
      showToast(
        requestError?.message || 'Unable to load your employee record.',
        'error',
      )
    })
  }

  return (
    <div className="employee-layout">
      <header className="employee-header">
        <Text className="app-brand" size={500} weight="bold">
          SM
        </Text>
        <div className="employee-header__actions">
          {username && (
            <Text className="employee-header__greeting">
              Hello, {username}
            </Text>
          )}
          <Button appearance="subtle" onClick={handleLogout} type="button">
            Log Out
          </Button>
        </div>
      </header>
      <div className="employee-body">
        <aside className="employee-sidebar">
          <nav className="sidebar-nav" aria-label="Primary navigation">
            <NavLink
              to="/me"
              end
              className={({ isActive }) =>
                isActive ? 'sidebar-link is-active' : 'sidebar-link'
              }
            >
              Me
            </NavLink>
          </nav>
        </aside>
        <main className="employee-main">
          {!employee || employee.id == null ? (
            <CurrentEmployeeStatus
              status={
                employee && employee.id == null
                  ? 'failed'
                  : currentEmployeeStatus
              }
              message={
                employee && employee.id == null
                  ? 'The current employee record does not include an ID.'
                  : undefined
              }
              onRetry={retryCurrentEmployee}
            />
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  )
}

export default EmployeeLayout
