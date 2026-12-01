import { useState } from 'react'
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
} from '@fluentui/react-components'

export default function DepartmentModal({
  isOpen = false,
  department = null,
  onSubmit,
  onClose,
}) {
  const [name, setName] = useState(department?.name ?? '')
  const isEditing = Boolean(department)

  const handleSubmit = async event => {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) return

    await onSubmit?.({ name: trimmedName })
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
              {isEditing ? 'Edit Department' : 'Add Department'}
            </DialogTitle>
            <DialogContent>
              <Field label="Name" required>
                <Input
                  autoFocus
                  value={name}
                  onChange={(_, data) => setName(data.value)}
                  placeholder="Enter department name"
                />
              </Field>
            </DialogContent>
            <DialogActions>
              <Button type="button" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                appearance="primary"
                disabled={!name.trim()}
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
