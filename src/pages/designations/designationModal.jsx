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
  Option,
} from '@fluentui/react-components'
import { useToastService } from 'Services/ToastService.jsx'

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
    Api.get(Routes.departments.base)
      .then(response => setDepartments(response.data))
      .catch(error => showToast(getErrorMessage(error), 'error'))
  }, [showToast])

  const handleSubmit = async event => {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) return

    await onSubmit?.({ title: trimmedTitle, department_id: departmentId, department: departments.find(dept => dept.id === departmentId) })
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
                  value={departmentId}
                  onChange={(_, data) => setDepartmentId(Number(data.value))}
                >
                  {departments.map(dept => (
                    <option key={dept.id} value={dept.id}>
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
                
                disabled={!title.trim()}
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
