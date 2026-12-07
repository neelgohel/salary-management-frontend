import { useEffect, useState } from 'react'
import {
  Button,
  Combobox,
  Field,
  Input,
  Option,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
} from '@fluentui/react-components'
import { ReceiptMoneyRegular } from '@fluentui/react-icons'
import { useNavigate } from 'react-router'
import Api from 'Services/Api'
import Routes from 'Services/Routes'
import { useToastService } from 'Services/ToastService.jsx'
import useServerPaginatedList, {
  DEFAULT_PAGE_SIZE as PAGE_SIZE,
  getApiErrorMessage,
} from 'Hooks/useServerPaginatedList.js'
import './EmployeeList.css'

function getEmployeeName(employee) {
  const name = employee?.name ?? employee?.full_name
  if (typeof name === 'string' && name.trim()) return name.trim()

  return [employee?.first_name, employee?.last_name]
    .filter(value => typeof value === 'string' && value.trim())
    .join(' ')
}

function getRelatedName(employee, relation, ...nameFields) {
  const value = employee?.[relation]
  if (typeof value === 'string') return value
  if (!value || typeof value !== 'object') return ''

  for (const field of nameFields) {
    if (typeof value[field] === 'string' && value[field].trim()) {
      return value[field].trim()
    }
  }

  return ''
}

function getOptionLabel(option, ...labelFields) {
  for (const field of labelFields) {
    if (typeof option?.[field] === 'string' && option[field].trim()) {
      return option[field].trim()
    }
  }

  return ''
}

async function fetchFilterOptions(searchDesignation, searchCountry) {
  // const [departmentResponse, designationResponse, countryResponse] =
  const [designationResponse, countryResponse] =
    await Promise.all([
      // Api.get(Routes.departments.base),
      Api.get(`${Routes.designations.base}?search=${searchDesignation}`),
      Api.get(`${Routes.countries.base}?search=${searchCountry}`),
    ])
  const getRecords = response =>
    Array.isArray(response) ? response : response?.data
  const resources = {
    // departments: getRecords(departmentResponse),
    designations: getRecords(designationResponse),
    countries: getRecords(countryResponse),
  }

  for (const [resource, records] of Object.entries(resources)) {
    if (!Array.isArray(records)) {
      throw new Error(`The ${resource} response must be an array.`)
    }
  }

  return resources
}

export default function EmployeeList() {
  const navigate = useNavigate()
  // const [departments, setDepartments] = useState([])
  const [designations, setDesignations] = useState([])
  const [searchDesignation, setSearchDesignation] = useState('')
  const [countries, setCountries] = useState([])
  const [searchCountry, setSearchCountry] = useState('')
  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [designationFilter, setDesignationFilter] = useState('')
  const [countryFilter, setCountryFilter] = useState('')
  const [pageInput, setPageInput] = useState('1')
  const [retryOptionsCount, setRetryOptionsCount] = useState(0)
  const [optionsError, setOptionsError] = useState('')
  const { showToast } = useToastService()
  const {
    records: employees,
    currentPage,
    setCurrentPage,
    totalCount,
    pageCount,
    hasNextPage,
    isLoading,
    error: loadError,
    reload: retryLoadingEmployees,
  } = useServerPaginatedList({
    url: Routes.employees.base,
    filters: {
      search,
      department_id: departmentFilter,
      designation_id: designationFilter,
      country_id: countryFilter,
    },
    pageSize: PAGE_SIZE,
    onError: showToast,
  })

  useEffect(() => {
    let isCurrent = true

    fetchFilterOptions(searchDesignation, searchCountry)
      .then(resources => {
        if (!isCurrent) return
        // setDepartments(resources.departments)
        setDesignations(resources.designations)
        setCountries(resources.countries)
        setOptionsError('')
      })
      .catch(error => {
        if (!isCurrent) return
        const message = getApiErrorMessage(error)
        setOptionsError(message)
        showToast(message, 'error')
      })

    return () => {
      isCurrent = false
    }
  }, [retryOptionsCount, showToast, searchCountry, searchDesignation])

  const firstEmployee = employees.length
    ? (currentPage - 1) * PAGE_SIZE + 1
    : 0
  const lastEmployee = employees.length
    ? firstEmployee + employees.length - 1
    : 0

  const updateFilter = setter => value => {
    setter(value)
    setCurrentPage(1)
    setPageInput('1')
  }

  const changePage = page => {
    if (page === currentPage) return
    setCurrentPage(page)
    setPageInput(String(page))
  }

  const commitPageInput = () => {
    const enteredPage = Number(pageInput)
    if (!Number.isInteger(enteredPage) || enteredPage < 1) {
      setPageInput(String(currentPage))
      return
    }

    const page =
      pageCount === null
        ? enteredPage
        : Math.min(enteredPage, Math.max(pageCount, 1))
    setPageInput(String(page))
    changePage(page)
  }

  const retryLoadingFilterOptions = () => {
    setOptionsError('')
    setRetryOptionsCount(count => count + 1)
  }

  return (
    <section className="employee-list">
      <header className="employee-list__header">
        <div>
          <h1>Employees</h1>
        </div>
        <Button appearance="primary" onClick={() => navigate('/employees/new')}>
          Add Employee
        </Button>
      </header>

      <div className="employee-list__filters">
        <Field label="Search employees">
          <Input
            type="search"
            value={search}
            onChange={(_, data) => updateFilter(setSearch)(data.value)}
            placeholder="Search by name, email..."
          />
        </Field>
        {/* <Field label="Department">
          <Select
            value={departmentFilter}
            onChange={(_, data) =>
              updateFilter(setDepartmentFilter)(data.value)
            }
          >
            <option value="">All departments</option>
            {departments.map(department => (
              <option key={department.id} value={String(department.id)}>
                {getOptionLabel(department, 'name')}
              </option>
            ))}
          </Select>
        </Field> */}
        <Field label="Current designation">
          <Combobox
            clearable
            placeholder="Search by designation"
            value={searchDesignation}
            onChange={(e) => setSearchDesignation(e.target.value)}
            selectedOptions={designationFilter ? [designationFilter] : []}
            onOptionSelect={(_, data) => {
              const value = data.optionValue ?? ''
              updateFilter(setDesignationFilter)(value)
              setSearchDesignation(value ? data.optionText ?? '' : '')
            }}
          >
            <Option value="">All designations</Option>
            {designations.map(designation => (
              <Option key={designation.id} value={String(designation.id)}>
                {getOptionLabel(designation, 'title', 'name')}
              </Option>
            ))}
          </Combobox>
        </Field>
        <Field label="Country">
          <Combobox
            clearable
            placeholder="Search by county"
            value={searchCountry}
            onChange={(e) => setSearchCountry(e.target.value)}
            selectedOptions={countryFilter ? [countryFilter] : []}
            onOptionSelect={(_, data) => {
              const value = data.optionValue ?? ''
              updateFilter(setCountryFilter)(value)
              setSearchCountry(value ? data.optionText ?? '' : '')
            }}
          >
            {countries.map(country => (
              <Option key={country.id} value={String(country.id)}>
                {getOptionLabel(country, 'name')}
              </Option>
            ))}
          </Combobox>
        </Field>
      </div>

      {optionsError && (
        <div className="employee-list__status" role="alert">
          <Text>Could not load filter options: {optionsError}</Text>
          <Button onClick={retryLoadingFilterOptions}>Retry filters</Button>
        </div>
      )}

      {isLoading ? (
        <div className="employee-list__status">
          <Spinner label="Loading employees..." />
        </div>
      ) : loadError ? (
        <div className="employee-list__status" role="alert">
          <Text>{loadError}</Text>
          <Button onClick={retryLoadingEmployees}>Retry</Button>
        </div>
      ) : (
        <>
          <div className="employee-list__table-wrap">
            <Table aria-label="Employees">
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Name</TableHeaderCell>
                  <TableHeaderCell>Email</TableHeaderCell>
                  <TableHeaderCell>Current Designation</TableHeaderCell>
                  <TableHeaderCell>Country</TableHeaderCell>
                  <TableHeaderCell>Actions</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5}>
                      No employees match the current search and filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  employees.map((employee, index) => (
                    <TableRow
                      key={employee.id ?? `${employee.email}-${index}`}
                    >
                      <TableCell>{getEmployeeName(employee) || '-'}</TableCell>
                      <TableCell>{employee.email || '-'}</TableCell>
                      <TableCell>
                        {getRelatedName(
                          employee,
                          'current_designation',
                          'title',
                          'name',
                        ) ||
                          employee.current_designation_title ||
                          '-'}
                      </TableCell>
                      <TableCell>
                        {getRelatedName(employee, 'country', 'name') || '-'}
                      </TableCell>
                      <TableCell>
                        <Button
                          appearance="subtle"
                          aria-label={`Paydetails for ${getEmployeeName(employee) || 'employee'}`}
                          title="Paydetails"
                          icon={<ReceiptMoneyRegular />}
                          disabled={employee.id == null}
                          onClick={() =>
                            navigate(
                              `/employees/${encodeURIComponent(employee.id)}/pay_details`,
                            )
                          }
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <footer className="employee-list__pagination">
            <Text>
              Showing {firstEmployee}-{lastEmployee}
              {totalCount === null
                ? ' employees'
                : ` of ${totalCount} employees`}
            </Text>
            <div className="employee-list__pagination-actions">
              <Button
                disabled={currentPage <= 1}
                onClick={() => changePage(currentPage - 1)}
              >
                Previous
              </Button>
              <Text>Page</Text>
              <Input
                aria-label="Current page"
                className="employee-list__page-input"
                type="number"
                min={1}
                max={pageCount === null ? undefined : Math.max(pageCount, 1)}
                value={pageInput}
                onChange={(_, data) => setPageInput(data.value)}
                onBlur={commitPageInput}
                onKeyDown={event => {
                  if (event.key === 'Enter') event.currentTarget.blur()
                }}
              />
              {pageCount === null ? null : (
                <Text>of {Math.max(pageCount, 1)}</Text>
              )}
              <Button
                disabled={!hasNextPage}
                onClick={() => changePage(currentPage + 1)}
              >
                Next
              </Button>
            </div>
          </footer>
        </>
      )}
    </section>
  )
}
