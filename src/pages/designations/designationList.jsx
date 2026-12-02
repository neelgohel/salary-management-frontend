import { useEffect, useState } from 'react'
import Api from 'Services/Api'
import Routes from 'Services/Routes'
import {
  Button,
  Field,
  Input,
  Select,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
} from '@fluentui/react-components'
import { EditRegular } from '@fluentui/react-icons'
import { useToastService } from 'Services/ToastService.jsx'
import useServerPaginatedList, {
  DEFAULT_PAGE_SIZE as PAGE_SIZE,
  getApiErrorMessage,
} from '../../hooks/useServerPaginatedList.js'
import DesignationModal from './designationModal.jsx'

export default function DesignationList() {
  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [departments, setDepartments] = useState([])
  const [departmentsError, setDepartmentsError] = useState('')
  const [isLoadingDepartments, setIsLoadingDepartments] = useState(false)
  const [retryDepartmentsCount, setRetryDepartmentsCount] = useState(0)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalDesignation, setModalDesignation] = useState(null)
  const { showToast } = useToastService()
  const {
    records: designations,
    currentPage,
    setCurrentPage,
    totalCount,
    pageCount,
    hasNextPage,
    isLoading,
    error,
    reload,
  } = useServerPaginatedList({
    url: Routes.designations.base,
    filters: { search, department_id: departmentFilter },
    pageSize: PAGE_SIZE,
    onError: showToast,
  })

  // useEffect(() => {
  //   let isCurrent = true
  //   const controller = new AbortController()

  //   Api.get(Routes.departments.base, { signal: controller.signal })
  //     .then(records => {
  //       if (!Array.isArray(records)) {
  //         throw new Error('The departments response must be an array.')
  //       }
  //       if (!isCurrent) return
  //       setDepartments(records)
  //       setDepartmentsError('')
  //     })
  //     .catch(requestError => {
  //       if (!isCurrent || controller.signal.aborted) return
  //       const message = getApiErrorMessage(requestError)
  //       setDepartmentsError(message)
  //       showToast(message, 'error')
  //     })
  //     .finally(() => {
  //       if (isCurrent) setIsLoadingDepartments(false)
  //     })

  //   return () => {
  //     isCurrent = false
  //     controller.abort()
  //   }
  // }, [retryDepartmentsCount, showToast])

  const clearModal = () => {
    setModalDesignation(null)
    setIsModalOpen(false)
  }

  const updateDesignation = async (designationId, updatedData) => {
    try {
      await Api.put(
        `${Routes.designations.base}/${designationId}`,
        updatedData,
      )
      clearModal()
      reload()
    } catch (requestError) {
      showToast(getApiErrorMessage(requestError), 'error')
    }
  }

  const addDesignation = async newDesignationData => {
    try {
      await Api.post(Routes.designations.base, newDesignationData)
      clearModal()
      reload()
    } catch (requestError) {
      showToast(getApiErrorMessage(requestError), 'error')
    }
  }

  const openModal = (designation = null) => {
    setModalDesignation(designation)
    setIsModalOpen(true)
  }

  const updateSearch = value => {
    setSearch(value)
    setCurrentPage(1)
  }

  const updateDepartmentFilter = value => {
    setDepartmentFilter(value)
    setCurrentPage(1)
  }

  const retryLoadingDepartments = () => {
    setDepartmentsError('')
    setIsLoadingDepartments(true)
    setRetryDepartmentsCount(count => count + 1)
  }

  const changePage = page => {
    if (page < 1 || (pageCount !== null && page > pageCount)) return
    setCurrentPage(page)
  }

  const firstDesignation = designations.length
    ? (currentPage - 1) * PAGE_SIZE + 1
    : 0
  const lastDesignation = designations.length
    ? firstDesignation + designations.length - 1
    : 0

  return (
    <>
      <h1>Designations</h1>
      <Button onClick={() => openModal()}>Add Designation</Button>
      <div>
        {isLoadingDepartments && (
          <Spinner size="tiny" label="Loading departments..." />
        )}
        <Field label="Search designations">
          <Input
            type="search"
            value={search}
            onChange={(_, data) => updateSearch(data.value)}
            placeholder="Search designations..."
          />
        </Field>
        {/* <Field label="Department">
          <Select
            value={departmentFilter}
            disabled={isLoadingDepartments}
            onChange={(_, data) => updateDepartmentFilter(data.value)}
          >
            <option value="">All departments</option>
            {departments.map(department => (
              <option key={department.id} value={String(department.id)}>
                {department.name}
              </option>
            ))}
          </Select>
        </Field> */}
      </div>
      {/* {departmentsError && (
        <div role="alert">
          <Text>Could not load department options: {departmentsError}</Text>
          <Button onClick={retryLoadingDepartments}>Retry departments</Button>
        </div>
      )} */}
      {isLoading ? (
        <div role="status">
          <Spinner label="Loading designations..." />
        </div>
      ) : error ? (
        <div role="alert">
          <Text>{error}</Text>
          <Button onClick={reload}>Retry</Button>
        </div>
      ) : (
        <>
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
                  <TableCell colSpan={4}>
                    No designations match the current search and filters.
                  </TableCell>
                </TableRow>
              ) : (
                designations.map(designation => (
                  <TableRow key={designation.id}>
                    <TableCell>{designation.id}</TableCell>
                    <TableCell>{designation.title}</TableCell>
                    <TableCell>{designation.department?.name || '-'}</TableCell>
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
          <footer>
            <Text>
              Showing {firstDesignation}-{lastDesignation}
              {totalCount === null
                ? ' designations'
                : ` of ${totalCount} designations`}
            </Text>
            <Button
              disabled={currentPage <= 1}
              onClick={() => changePage(currentPage - 1)}
            >
              Previous
            </Button>
            <Text>
              Page {currentPage}
              {pageCount === null ? '' : ` of ${Math.max(pageCount, 1)}`}
            </Text>
            <Button
              disabled={!hasNextPage}
              onClick={() => changePage(currentPage + 1)}
            >
              Next
            </Button>
          </footer>
        </>
      )}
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
