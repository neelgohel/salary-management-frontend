import { useEffect, useState } from 'react'
import Api from 'Services/Api'
import Routes from 'Services/Routes'
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from '@fluentui/react-components'
import { EditRegular } from '@fluentui/react-icons'
import { useToastService } from 'Services/ToastService.jsx'
import DepartmentModal from './departmentModal.jsx'

function getErrorMessage(error) {
  const message = error?.response?.data?.message
  if (Array.isArray(message)) return message.join(', ')
  if (typeof message === 'string') return message
  return error?.message || 'An unexpected error occurred.'
}

export default function DepartmentList() {
  const [departments, setDepartments] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalDepartment, setModalDepartment] = useState(null)
  const { showToast } = useToastService()

  useEffect(() => {
    Api.get(Routes.departments.base)
      .then(response => setDepartments(response.data))
      .catch(error => showToast(getErrorMessage(error), 'error'))
  }, [showToast])

  const clearModal = () => {
    setModalDepartment(null)
    setIsModalOpen(false)
  }

  const updateDepartment = async (departmentId, updatedData) => {
    try {
      await Api.put(`${Routes.departments.base}/${departmentId}`, updatedData)
      setDepartments(previous =>
        previous.map(department =>
          department.id === departmentId
            ? { ...department, ...updatedData }
            : department,
        ),
      )
      clearModal()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  const addDepartment = async newDepartmentData => {
    try {
      const response = await Api.post(Routes.departments.base, newDepartmentData)
      setDepartments(previous => [...previous, response.data])
      clearModal()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  const openModal = (department = null) => {
    setModalDepartment(department)
    setIsModalOpen(true)
  }

  return (
    <>
      <h1>Departments</h1>
      <Button onClick={() => openModal()}>Add Department</Button>
      <Table aria-label="Departments">
        <TableHeader>
          <TableRow>
            <TableHeaderCell>ID</TableHeaderCell>
            <TableHeaderCell>Name</TableHeaderCell>
            <TableHeaderCell>Actions</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {departments.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3}>No departments found.</TableCell>
            </TableRow>
          ) : (
            departments.map(department => (
              <TableRow key={department.id}>
                <TableCell>{department.id}</TableCell>
                <TableCell>{department.name}</TableCell>
                <TableCell>
                  <Button
                    aria-label={`Edit ${department.name}`}
                    appearance="subtle"
                    onClick={() => openModal(department)}
                    icon={<EditRegular />}
                  />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      {isModalOpen && (
        <DepartmentModal
          isOpen
          onSubmit={departmentData =>
            modalDepartment
              ? updateDepartment(modalDepartment.id, departmentData)
              : addDepartment(departmentData)
          }
          department={modalDepartment}
          onClose={clearModal}
        />
      )}
    </>
  )
}
