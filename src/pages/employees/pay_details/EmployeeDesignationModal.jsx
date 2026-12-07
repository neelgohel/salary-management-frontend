import { useEffect, useState } from 'react'
import {
  Button,
  Checkbox,
  Combobox,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  Field,
  Input,
  Option,
  Spinner,
  Text,
} from '@fluentui/react-components'
import { DatePicker } from '@fluentui/react-datepicker-compat'
import Api from 'Services/Api'
import Routes from 'Services/Routes'
import { getApiErrorMessage } from 'Hooks/useServerPaginatedList.js'

function getRecords(response) {
  const records = Array.isArray(response) ? response : response?.data
  if (!Array.isArray(records)) {
    throw new Error('The designations response must be an array.')
  }

  return records
}

function getDesignationLabel(designation) {
  return designation?.title || designation?.name || ''
}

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

export default function EmployeeDesignationModal({
  isOpen,
  employeeDesignation = null,
  onSubmit,
  onClose,
}) {
  const [designationId, setDesignationId] = useState(
    employeeDesignation?.designation_id ??
      employeeDesignation?.designation?.id ??
      '',
  )
  const [designationSearch, setDesignationSearch] = useState(
    getDesignationLabel(employeeDesignation?.designation),
  )
  const [fromDate, setFromDate] = useState(employeeDesignation?.from_date ?? '')
  const [toDate, setToDate] = useState(employeeDesignation?.to_date ?? '')
  const [isCurrent, setIsCurrent] = useState(
    Boolean(employeeDesignation?.is_current) && !employeeDesignation?.to_date,
  )
  const [ctc, setCtc] = useState(employeeDesignation?.ctc ?? '')
  const [designations, setDesignations] = useState([])
  const [isLoadingDesignations, setIsLoadingDesignations] = useState(true)
  const [designationsError, setDesignationsError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [validationMessage, setValidationMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isEditing = Boolean(employeeDesignation)

  useEffect(() => {
    const controller = new AbortController()
    let isCurrent = true

    async function loadDesignations() {
      setIsLoadingDesignations(true)
      setDesignationsError('')

      try {
        const response = await Api.get(Routes.designations.base, {
          signal: controller.signal,
        })
        const records = getRecords(response)
        if (isCurrent) setDesignations(records)
      } catch (error) {
        if (!isCurrent || controller.signal.aborted) return
        setDesignationsError(getApiErrorMessage(error))
      } finally {
        if (isCurrent) setIsLoadingDesignations(false)
      }
    }

    loadDesignations()

    return () => {
      isCurrent = false
      controller.abort()
    }
  }, [retryCount])

  const handleSubmit = async event => {
    event.preventDefault()
    const parsedFromDate = parseDate(fromDate)
    const parsedToDate = parseDate(toDate)
    const numericCtc = Number(ctc)

    if (
      !designationId ||
      !parsedFromDate ||
      (toDate && !parsedToDate) ||
      (parsedFromDate && parsedToDate && parsedToDate < parsedFromDate) ||
      (!parsedToDate && !isCurrent) ||
      ctc === '' ||
      !Number.isFinite(numericCtc) ||
      numericCtc < 0
    ) {
      setValidationMessage(
        'Select a designation and valid dates, and enter a non-negative CTC.',
      )
      return
    }

    setValidationMessage('')
    setIsSubmitting(true)
    try {
      await onSubmit?.({
        designation_id: Number(designationId),
        from_date: serializeDate(parsedFromDate),
        to_date: parsedToDate ? serializeDate(parsedToDate) : null,
        ctc: numericCtc,
        is_current: isCurrent,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const selectedDesignation = designations.find(
    designation => String(designation.id) === String(designationId),
  )
  const selectedDesignationLabel = getDesignationLabel(selectedDesignation)

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(_, data) => {
        if (!data.open) onClose?.()
      }}
    >
      <DialogSurface className="designation-history-dialog__surface">
        <form
          className="designation-history-dialog__form"
          onSubmit={handleSubmit}
        >
          <DialogBody>
            <DialogTitle>
              {isEditing ? 'Edit Designation History' : 'Add Designation'}
            </DialogTitle>
            <DialogContent className="designation-history-dialog__content">
              {isLoadingDesignations ? (
                <Spinner label="Loading designations..." />
              ) : designationsError ? (
                <div className="designation-history-dialog__error" role="alert">
                  <Text>Could not load designations: {designationsError}</Text>
                  <Button
                    type="button"
                    onClick={() => setRetryCount(count => count + 1)}
                  >
                    Retry
                  </Button>
                </div>
              ) : (
                <>
                  <Field label="Designation" required>
                    <Combobox
                      required
                      placeholder="Select a designation"
                      value={designationSearch || selectedDesignationLabel}
                      selectedOptions={
                        designationId ? [String(designationId)] : []
                      }
                      onOptionSelect={(_, data) => {
                        const selected = designations.find(
                          option => String(option.id) === String(data.optionValue),
                        )
                        setDesignationId(data.optionValue ?? '')
                        setDesignationSearch(
                          data.optionText ?? getDesignationLabel(selected),
                        )
                        setValidationMessage('')
                      }}
                      onChange={event => {
                        setDesignationSearch(event.target.value)
                        setDesignationId('')
                        setValidationMessage('')
                      }}
                    >
                      {designations.map(designation => (
                        <Option
                          key={designation.id}
                          value={String(designation.id)}
                        >
                          {getDesignationLabel(designation)}
                        </Option>
                      ))}
                    </Combobox>
                  </Field>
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
                  <Field label="To date">
                    <DatePicker
                      disabled={isCurrent}
                      minDate={parseDate(fromDate) ?? undefined}
                      placeholder="Select end date"
                      value={parseDate(toDate)}
                      onSelectDate={date => {
                        setToDate(serializeDate(date))
                        if (date) setIsCurrent(false)
                        setValidationMessage('')
                      }}
                    />
                  </Field>
                  <Field label="Current">
                    <Checkbox
                      checked={isCurrent}
                      onChange={(_, data) => {
                        const checked = data.checked === true
                        setIsCurrent(checked)
                        if (checked) setToDate('')
                        setValidationMessage('')
                      }}
                    />
                  </Field>
                  <Field label="CTC" required>
                    <Input
                      type="number"
                      min="0"
                      step="any"
                      required
                      value={String(ctc)}
                      onChange={(_, data) => {
                        setCtc(data.value)
                        setValidationMessage('')
                      }}
                    />
                  </Field>
                </>
              )}
              {validationMessage && (
                <Text
                  className="designation-history-dialog__validation"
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
                disabled={
                  isLoadingDesignations ||
                  Boolean(designationsError) ||
                  isSubmitting
                }
              >
                {isSubmitting ? 'Saving...' : isEditing ? 'Save' : 'Add'}
              </Button>
            </DialogActions>
          </DialogBody>
        </form>
      </DialogSurface>
    </Dialog>
  )
}
