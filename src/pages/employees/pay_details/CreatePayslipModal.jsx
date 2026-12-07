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
  Text,
} from '@fluentui/react-components'
import { DatePicker } from '@fluentui/react-datepicker-compat'

function parseDate(value) {
  if (!value) return null
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value
  }

  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number)
  if (!year || !month || !day) return null
  return new Date(year, month - 1, day)
}

function serializeDate(value) {
  if (!value) return ''
  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const day = String(value.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function CreatePayslipModal({ onSubmit, onClose }) {
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [lopDays, setLopDays] = useState('')
  const [validationMessage, setValidationMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async event => {
    event.preventDefault()
    const parsedFromDate = parseDate(fromDate)
    const parsedToDate = parseDate(toDate)
    const numericLopDays = Number(lopDays)

    if (
      !parsedFromDate ||
      !parsedToDate ||
      parsedToDate < parsedFromDate ||
      lopDays === '' ||
      !Number.isFinite(numericLopDays) ||
      numericLopDays < 0
    ) {
      setValidationMessage(
        'Select a valid date range and enter non-negative LOP days.',
      )
      return
    }

    setValidationMessage('')
    setIsSubmitting(true)
    try {
      await onSubmit?.({
        from_date: serializeDate(parsedFromDate),
        to_date: serializeDate(parsedToDate),
        lop_days: numericLopDays,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(_, data) => {
        if (!data.open) onClose?.()
      }}
    >
      <DialogSurface className="create-payslip-dialog__surface">
        <form className="create-payslip-dialog__form" onSubmit={handleSubmit}>
          <DialogBody>
            <DialogTitle>Create Payslip</DialogTitle>
            <DialogContent className="create-payslip-dialog__content">
              <Field label="From date" required>
                <DatePicker
                  required
                  placeholder="Select start date"
                  value={parseDate(fromDate)}
                  onSelectDate={date => {
                    setFromDate(serializeDate(date))
                    setValidationMessage('')
                  }}
                />
              </Field>
              <Field label="To date" required>
                <DatePicker
                  required
                  minDate={parseDate(fromDate) ?? undefined}
                  placeholder="Select end date"
                  value={parseDate(toDate)}
                  onSelectDate={date => {
                    setToDate(serializeDate(date))
                    setValidationMessage('')
                  }}
                />
              </Field>
              <Field label="LOP days" required>
                <Input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={lopDays}
                  onChange={(_, data) => {
                    setLopDays(data.value)
                    setValidationMessage('')
                  }}
                />
              </Field>
              {validationMessage && (
                <Text
                  className="create-payslip-dialog__validation"
                  role="alert"
                >
                  {validationMessage}
                </Text>
              )}
            </DialogContent>
            <DialogActions>
              <Button type="button" onClick={onClose} disabled={isSubmitting}>
                Close
              </Button>
              <Button
                type="submit"
                appearance="primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Creating...' : 'Create Payslip'}
              </Button>
            </DialogActions>
          </DialogBody>
        </form>
      </DialogSurface>
    </Dialog>
  )
}
