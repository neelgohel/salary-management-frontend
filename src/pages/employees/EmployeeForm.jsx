import { useEffect, useState } from 'react'
import {
  Button,
  Combobox,
  Field,
  Input,
  Option,
  Radio,
  RadioGroup,
} from '@fluentui/react-components'
import { DatePicker } from '@fluentui/react-datepicker-compat'
import Api from 'Services/Api'
import Routes from 'Services/Routes'
import { getApiErrorMessage } from '../../hooks/useServerPaginatedList.js'
import './EmployeeForm.css'

const EMPTY_EMPLOYEE = {
  employee_code: '',
  first_name: '',
  last_name: '',
  personal_email: '',
  email: '',
  country_id: '',
  date_of_joining: '',
  date_of_exit: '',
  status: 'active',
  mobile: '',
}

function getInitialEmployee(values = {}) {
  return {
    employee_code: values.employee_code ?? '',
    first_name: values.first_name ?? '',
    last_name: values.last_name ?? '',
    personal_email: values.personal_email ?? '',
    email: values.email ?? '',
    country_id: values.country_id ?? values.country?.id ?? '',
    date_of_joining: values.date_of_joining ?? '',
    date_of_exit: values.date_of_exit ?? '',
    status: values.status ?? 'active',
    mobile: values.mobile ?? '',
  }
}

function getRecords(response, resourceName) {
  const records = Array.isArray(response) ? response : response?.data
  if (!Array.isArray(records)) {
    throw new Error(`The ${resourceName} response must be an array.`)
  }

  return records
}

function getOptionLabel(option, ...fields) {
  for (const field of fields) {
    if (typeof option?.[field] === 'string' && option[field].trim()) {
      return option[field].trim()
    }
  }

  return ''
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

function EmployeeFormFields({
  initialValues = EMPTY_EMPLOYEE,
  onSubmit,
  onCancel,
  title = 'Employee',
  submitLabel = 'Save Employee',
}) {
  const [employee, setEmployee] = useState(() => getInitialEmployee(initialValues))
  const [countrySearch, setCountrySearch] = useState('')
  const [countries, setCountries] = useState([])
  const [optionsError, setOptionsError] = useState('')
  const [isLoadingOptions, setIsLoadingOptions] = useState(true)
  const [retryCount, setRetryCount] = useState(0)
  const [validationMessage, setValidationMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    let isCurrent = true

    async function loadOptions() {
      setIsLoadingOptions(true)
      setOptionsError('')

      try {
        const countryResponse = await Api.get(
          `${Routes.countries.base}?search=${countrySearch}`,
          { signal: controller.signal },
        )
        const countryRecords = getRecords(countryResponse, 'countries')

        if (!isCurrent) return
        setCountries(countryRecords)
      } catch (error) {
        if (!isCurrent || controller.signal.aborted) return
        setOptionsError(getApiErrorMessage(error))
      } finally {
        if (isCurrent) setIsLoadingOptions(false)
      }
    }

    loadOptions()

    return () => {
      isCurrent = false
      controller.abort()
    }
  }, [retryCount, countrySearch])

  const updateEmployee = (field, value) => {
    setEmployee(current => ({ ...current, [field]: value }))
    setValidationMessage('')
  }

  const updateJoiningDate = date => {
    const joiningDate = parseDate(date)
    setEmployee(current => {
      const exitDate = parseDate(current.date_of_exit)
      return {
        ...current,
        date_of_joining: serializeDate(date),
        date_of_exit:
          joiningDate && exitDate && exitDate < joiningDate
            ? ''
            : current.date_of_exit,
      }
    })
    setValidationMessage('')
  }

  const handleSubmit = async event => {
    event.preventDefault()
    if (!employee.country_id) {
      setValidationMessage('Select a country from the list.')
      return
    }

    const joiningDate = parseDate(employee.date_of_joining)
    const exitDate = parseDate(employee.date_of_exit)
    
    if (joiningDate && exitDate && exitDate < joiningDate) {
      setValidationMessage(
        'Select an exit date on or after the date of joining.',
      )
      return
    }

    setValidationMessage('')
    setIsSubmitting(true)

    try {
      const employeeFields = Object.fromEntries(
        Object.keys(EMPTY_EMPLOYEE).map(field => [field, employee[field]]),
      )
      await onSubmit?.(employeeFields)
    } finally {
      setIsSubmitting(false)
    }
  }

  const selectedCountryLabel =
    countries.find(country => String(country.id) === String(employee.country_id))
      ?.name ?? ''

  return (
    <section className="employee-form">
      <header className="employee-form__header">
        <h1>{title}</h1>
      </header>
      {optionsError && (
        <div className="employee-form__status employee-form__status--error" role="alert">
          <span>Could not load form options: {optionsError}</span>
          <Button
            type="button"
            onClick={() => setRetryCount(count => count + 1)}
          >
            Retry
          </Button>
        </div>
      )}

      <form className="employee-form__body" onSubmit={handleSubmit}>
        <div className="employee-form__fields">
          <Field label="Employee code" required>
            <Input
              autoComplete="off"
              required
              value={employee.employee_code}
              onChange={(_, data) => updateEmployee('employee_code', data.value)}
            />
          </Field>
          <Field label="First name" required>
            <Input
              autoComplete="given-name"
              required
              value={employee.first_name}
              onChange={(_, data) => updateEmployee('first_name', data.value)}
            />
          </Field>
          <Field label="Last name" required>
            <Input
              autoComplete="family-name"
              required
              value={employee.last_name}
              onChange={(_, data) => updateEmployee('last_name', data.value)}
            />
          </Field>
          <Field label="Personal email" required>
            <Input
              autoComplete="email"
              type="email"
              required
              value={employee.personal_email}
              onChange={(_, data) =>
                updateEmployee('personal_email', data.value)
              }
            />
          </Field>
          <Field label="Email" required>
            <Input
              autoComplete="work email"
              type="email"
              required
              value={employee.email}
              onChange={(_, data) => updateEmployee('email', data.value)}
            />
          </Field>
          <Field label="Country" required>
            <Combobox
              required
              placeholder="Select a country"
              value={countrySearch || selectedCountryLabel}
              selectedOptions={
                employee.country_id ? [String(employee.country_id)] : []
              }
              onOptionSelect={(_, data) => {
                setEmployee(current => ({
                  ...current,
                  country_id: data.optionValue ?? '',
                }))
                setValidationMessage('')
              }}
              onChange={event => {
                setCountrySearch(event.target.value)
                setValidationMessage('')
              }}
            >
              {countries.map(country => (
                <Option key={country.id} value={String(country.id)}>
                  {getOptionLabel(country, 'name')}
                </Option>
              ))}
            </Combobox>
          </Field>
          <Field label="Date of joining" required>
            <DatePicker
              required
              placeholder="Select joining date"
              value={parseDate(employee.date_of_joining)}
              onSelectDate={updateJoiningDate}
            />
          </Field>
          <Field label="Date of exit">
            <DatePicker
              minDate={parseDate(employee.date_of_joining) ?? undefined}
              placeholder="Select exit date"
              value={parseDate(employee.date_of_exit)}
              onSelectDate={date =>
                updateEmployee('date_of_exit', serializeDate(date))
              }
            />
          </Field>
          <Field label="Status" required>
            <RadioGroup
              layout="horizontal"
              value={employee.status}
              onChange={(_, data) => updateEmployee('status', data.value)}
            >
              <Radio value="active" label="Active" />
              <Radio value="terminated" label="Terminated" />
            </RadioGroup>
          </Field>
          <Field label="Mobile" required>
            <Input
              autoComplete="tel"
              type="tel"
              required
              value={employee.mobile}
              onChange={(_, data) => updateEmployee('mobile', data.value)}
            />
          </Field>
        </div>

        {validationMessage && (
          <p className="employee-form__validation" role="alert">
            {validationMessage}
          </p>
        )}

        <footer className="employee-form__actions">
          {onCancel && (
            <Button type="button" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </Button>
          )}
          <Button
            appearance="primary"
            type="submit"
            disabled={isSubmitting || isLoadingOptions || Boolean(optionsError)}
          >
            {isSubmitting ? 'Saving...' : submitLabel}
          </Button>
        </footer>
      </form>
    </section>
  )
}

export default function EmployeeForm(props) {
  const initialValuesKey = JSON.stringify(props.initialValues ?? EMPTY_EMPLOYEE)
  return <EmployeeFormFields key={initialValuesKey} {...props} />
}
