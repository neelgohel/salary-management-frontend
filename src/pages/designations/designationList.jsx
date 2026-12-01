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
import DesignationModal from './designationModal.jsx'

function getErrorMessage(error) {
  const message = error?.response?.data?.message
  if (Array.isArray(message)) return message.join(', ')
  if (typeof message === 'string') return message
  return error?.message || 'An unexpected error occurred.'
}

export default function DesignationList() {
  const [designations, setDesignations] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalDesignation, setModalDesignation] = useState(null)
  const { showToast } = useToastService()

  useEffect(() => {
    Api.get(Routes.designations.base)
      .then(response => setDesignations(response.data))
      .catch(error => showToast(getErrorMessage(error), 'error'))
  }, [showToast])

  const clearModal = () => {
    setModalDesignation(null)
    setIsModalOpen(false)
  }

  const updateDesignation = async (designationId, updatedData) => {
    try {
      await Api.put(`${Routes.designations.base}/${designationId}`, updatedData)
      setDesignations(previous =>
        previous.map(designation =>
          designation.id === designationId
            ? { ...designation, ...updatedData }
            : designation,
        ),
      )
      clearModal()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  const addDesignation = async newDesignationData => {
    try {
      const response = await Api.post(
        Routes.designations.base,
        newDesignationData,
      )
      setDesignations(previous => [...previous, response.data])
      clearModal()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  const openModal = (designation = null) => {
    setModalDesignation(designation)
    setIsModalOpen(true)
  }

  return (
    <>
      <h1>Designations</h1>
      <Button onClick={() => openModal()}>Add Designation</Button>
      <Table aria-label="Designations">
        <TableHeader>
          <TableRow>
            <TableHeaderCell>ID</TableHeaderCell>
            <TableHeaderCell>Title</TableHeaderCell>
            <TableHeaderCell>Department</TableHeaderCell>
            <TableHeaderCell>Actions</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {designations.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4}>No designations found.</TableCell>
            </TableRow>
          ) : (
            designations.map(designation => (
              <TableRow key={designation.id}>
                <TableCell>{designation.id}</TableCell>
                <TableCell>{designation.title}</TableCell>
                <TableCell>{designation.department?.name}</TableCell>
                <TableCell>
                  <Button
                    aria-label={`Edit ${designation.title}`}
                    appearance="subtle"
                    onClick={() => openModal(designation)}
                    icon={<EditRegular />}
                  />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      {isModalOpen && (
        <DesignationModal
          isOpen
          onSubmit={designationData =>
            modalDesignation
              ? updateDesignation(modalDesignation.id, designationData)
              : addDesignation(designationData)
          }
          designation={modalDesignation}
          onClose={clearModal}
        />
      )}
    </>
  )
}
