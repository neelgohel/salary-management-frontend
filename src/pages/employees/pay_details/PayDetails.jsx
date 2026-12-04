import { useEffect, useState } from 'react'
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  Button,
  Spinner,
  Text,
} from '@fluentui/react-components'
import { useParams } from 'react-router'
import Api from 'Services/Api'
import Routes from 'Services/Routes'
import { getApiErrorMessage } from '../../../hooks/useServerPaginatedList.js'
import DesignationHistory from './DesignationHistory.jsx'
import Payslips from './Payslips.jsx'
import './Payslips.css'

function getEmployee(response) {
  const employee =
    response?.data?.employee ??
    response?.employee ??
    response?.data ??
    response
  if (!employee || typeof employee !== 'object' || Array.isArray(employee)) {
    throw new Error('The employee response must contain an employee record.')
  }

  return employee
}

function getEmployeeName(employee) {
  const name = employee?.name ?? employee?.full_name
  if (typeof name === 'string' && name.trim()) return name.trim()

  const parts = [employee?.first_name, employee?.last_name].filter(
    value => typeof value === 'string' && value.trim(),
  )
  return parts.join(' ') || '-'
}

function getEmployeeCountry(employee) {
  const country = employee?.country
  if (typeof country === 'string' && country.trim()) return country.trim()
  return country?.name || '-'
}

function getCurrentDesignation(employee) {
  const designation = employee?.current_designation
  if (typeof designation === 'string' && designation.trim()) {
    return designation.trim()
  }

  return (
    designation?.title ||
    designation?.name ||
    employee?.current_designation_title ||
    employee?.current_designation_name ||
    '-'
  )
}

function EmployeeDetails({ employee }) {
  const details = [
    ['Name', getEmployeeName(employee)],
    ['Employee Code', employee?.employee_code || employee?.code || '-'],
    ['Email', employee?.email || '-'],
    [
      'Joining Date',
      employee?.joining_date || employee?.date_of_joining || '-',
    ],
    ['Country', getEmployeeCountry(employee)],
    ['Current Designation', getCurrentDesignation(employee)],
  ]

  return (
    <dl className="pay-details__employee-grid">
      {details.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function PayDetails() {
  const { employeeId } = useParams()
  const [employee, setEmployee] = useState(null)
  const [isEmployeeLoading, setIsEmployeeLoading] = useState(true)
  const [employeeError, setEmployeeError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let isCurrent = true
    const controller = new AbortController()

    async function loadEmployee() {
      setIsEmployeeLoading(true)
      setEmployeeError('')

      try {
        const response = await Api.get(
          Routes.employees.member(encodeURIComponent(employeeId)),
          { signal: controller.signal },
        )
        const record = getEmployee(response)

        if (isCurrent) setEmployee(record)
      } catch (requestError) {
        if (!isCurrent || controller.signal.aborted) return
        setEmployee(null)
        setEmployeeError(getApiErrorMessage(requestError))
      } finally {
        if (isCurrent) setIsEmployeeLoading(false)
      }
    }

    loadEmployee()

    return () => {
      isCurrent = false
      controller.abort()
    }
  }, [employeeId, retryCount])

  return (
    <section className="pay-details">
      <header className="pay-details__header">
        <h1>Pay Details for {employee?.full_name}</h1>
      </header>
      <Accordion
        className="pay-details__sections"
        collapsible
        multiple
        defaultOpenItems={['payslips']}
      >
        <AccordionItem value="employee-details">
          <AccordionHeader>Employee Details</AccordionHeader>
          <AccordionPanel>
            {isEmployeeLoading ? (
              <div className="pay-details__status">
                <Spinner label="Loading employee details..." />
              </div>
            ) : employeeError ? (
              <div className="pay-details__status" role="alert">
                <Text>{employeeError}</Text>
                <Button onClick={() => setRetryCount(count => count + 1)}>
                  Retry
                </Button>
              </div>
            ) : (
              <EmployeeDetails employee={employee} />
            )}
          </AccordionPanel>
        </AccordionItem>
        <DesignationHistory employeeId={employeeId} />
        <Payslips
          employeeId={employeeId}
          employee={employee}
          currency={employee?.country?.currency}
        />
      </Accordion>
    </section>
  )
}
