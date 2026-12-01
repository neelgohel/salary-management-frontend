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

export default function DesignationModal({
  isOpen = false,
  designation = null,
  onSubmit,
  onClose,
}) {
  const [title, setTitle] = useState(designation?.title ?? '')
  const isEditing = Boolean(designation)

  const handleSubmit = async event => {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) return

    await onSubmit?.({ title: trimmedTitle })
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
