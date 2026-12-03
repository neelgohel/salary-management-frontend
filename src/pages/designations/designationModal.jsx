import { useState, useEffect } from 'react'
import Api from 'Services/Api'
import Routes from 'Services/Routes'
import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  Field,
  Input,
  Select,
} from '@fluentui/react-components'
import { useToastService } from 'Services/ToastService.jsx'
import { getApiErrorMessage } from '../../hooks/useServerPaginatedList.js'

export default function DesignationModal({
  isOpen = false,
  designation = null,
  onSubmit,
  onClose,
}) {
  const [title, setTitle] = useState(designation?.title ?? '')
  const [departmentId, setDepartmentId] = useState(designation?.department_id ?? '')
  const [departments, setDepartments] = useState([])
  const isEditing = Boolean(designation)
  const { showToast } = useToastService()

  useEffect(() => {
    let isCurrent = true

    Api.get(Routes.departments.base)
      .then(response => {
        const records = Array.isArray(response) ? response : response?.data
        if (!Array.isArray(records)) {
          throw new Error('The departments response must be an array.')
        }
        if (isCurrent) setDepartments(records)
      })
      .catch(error => {
        if (isCurrent) showToast(getApiErrorMessage(error), 'error')
      })

    return () => {
      isCurrent = false
    }
  }, [showToast])

  const handleSubmit = async event => {
    event.preventDefault()
    const trimmedTitle = title.trim()
    const selectedDepartmentId = Number(departmentId)
    if (
      !trimmedTitle ||
      departmentId === '' ||
      !Number.isInteger(selectedDepartmentId)
    ) {
      return
    }

    await onSubmit?.({
      title: trimmedTitle,
      department_id: selectedDepartmentId,
    })
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(_, data) => {
        if (!data.open) onClose?.()
      }}
    >
      <DialogSurface>
        <form onSubmit={handleSubmit}>
          <DialogBody>
            <DialogTitle>
              {isEditing ? 'Edit Designation' : 'Add Designation'}
            </DialogTitle>
            <DialogContent>
              <Field label="Title" required>
                <Input
                  autoFocus
                  value={title}
                  onChange={(_, data) => setTitle(data.value)}
                  placeholder="Enter designation title"
                />
              </Field>
              <Field label="Department" required>
                <Select
                  placeholder="Select a department"
                  value={String(departmentId)}
                  onChange={(_, data) => setDepartmentId(Number(data.value))}
                >
                  {departments.map(dept => (
                    <option key={dept.id} value={String(dept.id)}>
                      {dept.name}
                    </option>
                  ))}
                </Select>
              </Field>
            </DialogContent>
            <DialogActions>
              <Button type="button" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                appearance="primary"
                disabled={!title.trim() || !departmentId}
              >
                {isEditing ? 'Save' : 'Add'}
              </Button>
            </DialogActions>
          </DialogBody>
        </form>
      </DialogSurface>
    </Dialog>
  )
}
