import { useNavigate } from 'react-router'
import Api from 'Services/Api'
import Routes from 'Services/Routes'
import { useToastService } from 'Services/ToastService.jsx'
import { getApiErrorMessage } from 'Hooks/useServerPaginatedList.js'
import EmployeeForm from './EmployeeForm.jsx'

export default function NewEmployeePage() {
  const navigate = useNavigate()
  const { showToast } = useToastService()

  const createEmployee = async employeeData => {
    try {
      await Api.post(Routes.employees.base, {employee: employeeData})
      showToast('Employee created successfully.', 'success')
      navigate('/employees', { replace: true })
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error')
    }
  }

  return (
    <EmployeeForm
      title="Add Employee"
      submitLabel="Create Employee"
      onSubmit={createEmployee}
      onCancel={() => navigate('/employees')}
    />
  )
}
